#!/usr/bin/env node
/* =============================================================
   실제 브라우저로 사이트를 끝까지 눌러 보는 자동 점검
     node tools/e2e.js                    ← public/ 를 직접 띄워서 검사
     node tools/e2e.js https://…          ← 배포된 주소를 검사
     CHROME_PATH=/path/to/chrome node tools/e2e.js

   한국어 · 영어로 한 번씩 질문 7개 → 결과 → 시그니처 → 주문 화면 → 메뉴 →
   결과 이미지 → 다시 하기 까지 가면서, 아래가 하나라도 어긋나면 종료 코드 1.
     · 스크립트 오류 / 404
     · 보기 순서가 섞이는지
     · 결과 제목이 한 가지 죄이고, 시그니처 술과 같은 죄인지
     · 폰 뒤로가기가 앱 안의 한 단계씩 돌아가는지
     · 가격(16,000원)과 바텐더 화면, 메뉴, 다시 하기
   --shots <폴더> 를 주면 단계별 화면을 저장합니다.
   ============================================================= */
'use strict';
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const args = process.argv.slice(2);
const SHOTS = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
const TARGET = args.find((a) => /^https?:/.test(a));
const PUBLIC = path.join(__dirname, '..', 'public');
const PROMO = path.join(__dirname, '..', 'promo');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png' };
const BEACONS = [];   // 로컬 서버가 받은 /api/track 기록 (실제 서버 대신)
let TIE_ORDER = ['색', '식', '탐', '나', '분', '질', '교'];   // 로컬 서버가 내려 주는 동점 순서 (GET /api/track?order=1). null 이면 순서 없음
const ORDER_CALLS = [];
// 로컬 서버의 /api/menu (사장님 고침). 실제 서버의 검사는 tools/test-api.js 가 한다.
const ADMIN_KEY = 'test-key';
let LIVE = { v: 0, at: null, data: null };
const ADMIN_POSTS = [];
const PHOTOS = {};   // 로컬 서버가 받은 메뉴 사진 (/api/menu 의 action "photo" → /api/photo?id=…)
const photoReply = (req, res) => {
  const id = new URL(req.url, 'http://x').searchParams.get('id'), p = PHOTOS[id];
  if (!p) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': p.type, 'Access-Control-Allow-Origin': '*' }); res.end(p.buf);
};
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      if (req.url.split('?')[0] === '/api/menu') {
        let body = '';
        req.on('data', (c) => { body += c; });
        req.on('end', () => {
          const json = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
          if (req.method === 'GET') return json(200, LIVE);
          if (req.headers['x-admin-key'] !== ADMIN_KEY) return json(401, { error: 'wrong-password' });
          let d = {}; try { d = JSON.parse(body); } catch (e) { return json(400, {}); }
          ADMIN_POSTS.push(d);
          if (d.action === 'photo') {
            const buf = Buffer.from(String(d.data || ''), 'base64'), id = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
            PHOTOS[id] = { type: d.type, buf };
            return json(200, { ok: true, photo: 'api/photo?id=' + id });
          }
          if (d.action === 'save') LIVE = { v: LIVE.v + 1, at: new Date().toISOString(), data: d.data };
          return json(200, Object.assign({ ok: true }, LIVE));
        });
        return;
      }
      if (req.url.split('?')[0] === '/api/photo') return photoReply(req, res);
      if (req.url.split('?')[0] === '/api/track') {
        let body = '';
        req.on('data', (c) => { body += c; });
        req.on('end', () => {
          if (req.method === 'POST') { try { BEACONS.push({ ct: req.headers['content-type'] || '', body: JSON.parse(body) }); } catch (e) { BEACONS.push({ bad: true }); } }
          const wantsOrder = req.method === 'GET' && /[?&]order=1/.test(req.url);
          if (wantsOrder) ORDER_CALLS.push(req.url);
          res.writeHead(req.method === 'POST' ? 204 : 200, { 'Content-Type': 'application/json' });
          res.end(req.method === 'POST' ? '' : wantsOrder ? JSON.stringify({ order: TIE_ORDER }) : '{"db":false}');
        });
        return;
      }
      const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
      const root = rel.startsWith('promo/') ? PROMO : PUBLIC;   // 1층 배너 홍보 사이트는 저장소의 promo/
      const file = path.join(root, rel.startsWith('promo/') ? rel.slice(6) : rel);
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

const fails = [];
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ✓' : '  ✗'} ${what}${!ok && detail !== undefined ? '  → ' + JSON.stringify(detail) : ''}`);
  if (!ok) fails.push(what);
};
let shotNo = 0;
async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, `${String(++shotNo).padStart(2, '0')}-${name}.png`) });
}

async function answerAll(page) {
  for (let guard = 0; guard < 40; guard++) {
    if (await page.$('#results.active')) return true;
    const before = await page.evaluate(() => index);
    const opts = await page.$$('#choices .choice');
    if (!opts.length) { await page.waitForTimeout(150); continue; }
    await opts[Math.floor(Math.random() * opts.length)].click().catch(() => {});
    await page.waitForFunction((b) => index !== b || document.querySelector('#results.active'), before, { timeout: 6000 }).catch(() => {});
    await page.waitForFunction(() => !advancing, null, { timeout: 6000 }).catch(() => {});
  }
  return !!(await page.$('#results.active'));
}
const screen = (page) => page.evaluate(() => document.body.dataset.dsScreen);
// 영어 화면에 남은 한글 (보이는 글자 + 화면낭독기가 읽는 aria-label · alt). allow = 일부러 한글인 곳의 선택자
const leftoverKorean = (page, allow) => page.evaluate((allowSel) => {
  const HAN = /[가-힣]/, out = [];
  const vis = (e) => { if (!e || !e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.01; };
  const ok = (e) => allowSel && e.closest(allowSel);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const e = n.parentElement, s = n.nodeValue.trim();
    if (s && HAN.test(s) && e && !/^(SCRIPT|STYLE)$/.test(e.tagName) && vis(e) && !ok(e)) out.push(s.slice(0, 30));
  }
  document.querySelectorAll('[aria-label],[alt],[title]').forEach((e) => ['aria-label', 'alt', 'title'].forEach((a) => {
    const v = e.getAttribute(a); if (v && HAN.test(v) && vis(e) && !ok(e)) out.push(a + '=' + v.slice(0, 30)); }));
  return out;
}, allow || '');
const KO_OK = '#dsLang, .ds-order-ko';   // 언어 전환 버튼(한국어), 바텐더에게 보여 주는 화면의 한글 술 이름
async function englishOnly(page, lang, where) {
  if (lang !== 'en') return;
  const left = await leftoverKorean(page, KO_OK);
  check(left.length === 0, `외국어 화면에 한글이 남지 않음 (${where})`, left.slice(0, 6));
}

async function run(browser, base, lang) {
  console.log(`\n■ ${lang === 'en' ? 'English' : '한국어'}`);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: lang === 'en' ? 'en-US' : 'ko-KR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  check(await page.evaluate(() => !!window.DS_ENHANCE), '개선 레이어가 붙음');
  check(await page.evaluate(() => document.documentElement.lang) === lang, `브라우저 언어대로 시작 (${lang})`);
  const startText = await page.textContent('#start');
  check(lang === 'en' ? startText === 'Tap to begin' : startText === '클릭해주세요', '표지 버튼 문구', startText);
  check(await page.isVisible('#dsMenuBtn'), '표지에 MENU 버튼');
  await shot(page, lang + '-cover');

  // 표지의 MENU 는 퀴즈를 시작시키지 않아야 한다
  await page.click('#dsMenuBtn');
  await page.waitForTimeout(350);
  check(await page.isVisible('#dsMenu'), '표지에서 메뉴 열림');
  check(await screen(page) === 'cover', '메뉴를 눌러도 퀴즈가 시작되지 않음', await screen(page));
  await page.goBack();
  await page.waitForTimeout(350);
  check(!(await page.$('#dsMenu')), '폰 뒤로가기로 메뉴 닫힘');

  // 시작
  await page.click('#start');
  await page.waitForSelector('#quiz.active', { timeout: 8000 });
  await page.waitForFunction(() => !coverTransitionBusy, null, { timeout: 8000 });
  const shuffled = await page.evaluate(() => QUESTIONS.some((q) => q.a.some((o, j) => o._id.split('-')[1] !== String(j))));
  check(shuffled, '보기 순서가 섞임');
  const qText = await page.textContent('#questionText');
  check(lang === 'en' ? /^[\x00-\x7F‘’“”…—–·]+$/.test(qText) : /[가-힣]/.test(qText), '질문 문구 언어', qText);
  await shot(page, lang + '-q1');
  await englishOnly(page, lang, '질문');

  // 2문항 답한 뒤 폰 뒤로가기 → 2번 문항
  for (let i = 0; i < 2; i++) {
    const before = await page.evaluate(() => index);
    await (await page.$$('#choices .choice'))[i].click();
    await page.waitForFunction((b) => index !== b, before, { timeout: 6000 });
    await page.waitForFunction(() => !advancing, null, { timeout: 6000 }).catch(() => {});
  }
  check(await page.evaluate(() => index) === 2, '3번 문항 도착');
  await page.goBack();
  await page.waitForFunction(() => index === 1, null, { timeout: 6000 }).catch(() => {});
  check(await page.evaluate(() => index) === 1 && await screen(page) === 'quiz', '폰 뒤로가기 → 2번 문항', await page.evaluate(() => index));

  check(await answerAll(page), '7문항 끝까지 → 결과');
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const ranked = calculate();
    return { title: document.getElementById('resultTitle').textContent, top: ranked[0].name, k: ranked[0].k };
  });
  check(!r.title.includes('·') && r.title === r.top, '결과 제목 = 1위 한 가지', r);
  await shot(page, lang + '-result');
  await englishOnly(page, lang, '결과');
  // 그래프 이름표가 카드 밖으로 나가 잘리지 않는지 (영어 Gluttony 가 가장 길다)
  const radar = await page.evaluate(() => {
    const card = document.querySelector('.radar-card').getBoundingClientRect();
    return [...document.querySelectorAll('#radarSvg text')].map((t) => { const r = t.getBoundingClientRect(); return { t: t.textContent, in: r.left >= card.left + 2 && r.right <= card.right - 2 && r.width > 4 }; });
  });
  check(radar.length === 7 && radar.every((x) => x.in), '그래프의 일곱 이름표가 잘리지 않음', radar.filter((x) => !x.in));
  if (lang === 'en') check(await page.title() === 'DEADLY SINS · Seven Deadly Sins Quiz', '영어일 때 탭 제목도 영어', await page.title());

  // 결과 → 폰 뒤로가기 → 7번 문항 → 다시 답 → 결과
  await page.goBack();
  await page.waitForSelector('#quiz.active', { timeout: 6000 }).catch(() => {});
  check(await screen(page) === 'quiz' && await page.evaluate(() => index === QUESTIONS.length - 1), '결과에서 폰 뒤로가기 → 7번 문항');
  check(await answerAll(page), '다시 답하면 결과로');
  await page.waitForTimeout(400);

  // 시그니처
  await page.click('#toDesire');
  await page.waitForSelector('#signatureNameReveal.visible', { timeout: 20000 });
  await page.waitForTimeout(700);
  const sig = await page.evaluate(() => ({
    k: calculate()[0].k,
    title: document.getElementById('resultTitle').textContent,
    en: document.getElementById('signatureNameEn').textContent,
    intro: getComputedStyle(document.querySelector('.signature-intro')).visibility,
    extra: document.querySelector('.ds-extra').textContent,
    label: (document.querySelector('#signatureTrait .trait-label') || {}).textContent,
    glassTop: Math.round(document.querySelector('.signature-glass-crop').getBoundingClientRect().top)
  }));
  check(sig.en === SIGNATURE_EN[sig.k], '시그니처 술 = 결과의 죄', sig);
  check(sig.intro === 'hidden', '이름 화면 뒤로 제목이 비치지 않음', sig.intro);
  check(sig.glassTop >= 0, '시그니처 화면 위쪽이 잘리지 않음', sig.glassTop);
  check(lang === 'en' ? sig.extra.includes('16,000 KRW') : sig.extra.includes('16,000원'), '가격 16,000원 표시');
  check(lang === 'en' ? sig.label === 'Love' : sig.label === '연애 성향', '성향 라벨 언어', sig.label);
  await shot(page, lang + '-signature');
  await englishOnly(page, lang, '시그니처');
  const shareBtn = await page.evaluate(() => {
    const b = document.querySelector('.ds-share-top'); if (!b) return null;
    const r = b.getBoundingClientRect(); return { text: b.textContent, bottom: Math.round(r.bottom), vh: innerHeight };
  });
  check(shareBtn && (lang === 'en' ? shareBtn.text === 'Share' : shareBtn.text === '공유하기') && shareBtn.bottom <= shareBtn.vh,
    '칵테일 이름 바로 아래 공유 버튼 (스크롤 없이 보임)', shareBtn);
  const canScroll = await page.evaluate(() => {
    const h = document.getElementById('signatureNameReveal');
    h.scrollTop = h.scrollHeight;
    const last = document.querySelector('.ds-actions').getBoundingClientRect();
    return last.bottom <= window.innerHeight + 1 && last.top >= 0;
  });
  check(canScroll, '아래 버튼까지 스크롤로 닿음');
  await shot(page, lang + '-signature-bottom');

  // 바텐더 화면
  await page.click('[data-ds="order"]');
  await page.waitForSelector('#dsOrder.open', { timeout: 3000 });
  await page.waitForTimeout(400);
  const order = await page.textContent('#dsOrder');
  check(order.includes(sig.en) && order.includes('16,000'), '바텐더 화면에 술 이름과 가격', order.slice(0, 120));
  await shot(page, lang + '-order');
  await englishOnly(page, lang, '바텐더 화면');
  check(/[가-힣]/.test(await page.textContent('#dsOrder .ds-order-ko')), '바텐더 화면에는 언어와 상관없이 한글 술 이름');
  await page.goBack();
  await page.waitForTimeout(400);
  check(!(await page.$('#dsOrder')) && await screen(page) === 'signature', '폰 뒤로가기 → 바텐더 화면만 닫힘');

  // 메뉴
  await page.click('.ds-actions [data-ds="menu"]');
  await page.waitForSelector('#dsMenu.open', { timeout: 3000 });
  await page.waitForTimeout(400);
  const menu = await page.evaluate(() => ({
    mine: document.querySelectorAll('#dsMenu .mine').length,
    sig: document.querySelectorAll('#dsMenu .ds-sig').length,
    rows: document.querySelectorAll('#dsMenu .ds-row').length
  }));
  check(menu.sig === 7 && menu.mine >= 1 && menu.rows > 20, '메뉴: 일곱 잔 + 내 죄 표시 + 전체 품목', menu);
  const syms = await page.evaluate(() => [...document.querySelectorAll('#dsMenu .ds-sig .ds-sym')].map((i) => i.complete && i.naturalWidth));
  check(syms.length === 7 && syms.every((w) => w > 0), '일곱 잔 이름 옆에 상징 아이콘', syms);
  // 자유 이용 사진의 출처는 메뉴판 맨 아래 '사진 출처' 한곳에 (접힌 채로)
  const credits = await page.evaluate(() => {
    const c = document.querySelector('#dsMenu details.ds-credits');
    const m = DS_DATA.menu, ids = new Set([].concat(...m.whisky.map((w) => w.items), m.final.items, m.cocktails, m.bites, m.beverages).map((x) => x.id));
    const expected = Object.entries(DS_DATA.details).filter(([id, d]) => ids.has(id) && d.photo && d.photoCredit).length;   // 메뉴에서 내린 병의 상세는 세지 않는다
    return { open: c && c.open, n: c ? c.querySelectorAll('li a[href^="https://commons.wikimedia.org/"]').length : 0, expected };
  });
  check(credits.open === false && credits.n === credits.expected && credits.n > 0, '사진 출처: 메뉴판 맨 아래에 접혀 있음', credits);
  // 줄은 화면에 들어올 때 떠오르는데, 끝까지 내리면 하나도 빠짐없이 나타나야 한다
  const unrevealed = await page.evaluate(async () => {
    const m = document.getElementById('dsMenu');
    for (let y = 0; y <= m.scrollHeight; y += 250) { m.scrollTop = y; await new Promise((r) => setTimeout(r, 40)); }
    await new Promise((r) => setTimeout(r, 250));
    const left = m.querySelectorAll('.ds-reveal:not(.ds-in)').length;
    m.scrollTop = 0;
    return left;
  });
  check(unrevealed === 0, '메뉴판을 끝까지 내리면 모든 줄이 나타남', unrevealed);
  const sigDesc = await page.evaluate(() => [...document.querySelectorAll('#dsMenu .ds-sig')].map((r) =>
    [(r.querySelector('small:not(.ds-row-desc)') || {}).textContent || '', ((r.querySelector('.ds-row-desc') || {}).textContent || '').length]));
  check(sigDesc.length === 7 && sigDesc.every(([style, n]) => style && n > 15), '일곱 잔: 맛 한마디 + 한 줄 설명', sigDesc);
  await shot(page, lang + '-menu');
  await englishOnly(page, lang, '메뉴판');
  if (lang === 'en') {
    const first = await page.evaluate(() => document.querySelector('#dsMenu .ds-sig .ds-row-name').childNodes[0].textContent.trim());
    check(first === 'PRIDE', '영어 메뉴판: 일곱 잔 이름이 겹쳐 적히지 않음 (PRIDE)', first);
  }

  // 메뉴 항목 누르기 → 상세 → 폰 뒤로가기는 상세만 닫음
  const taps = await page.evaluate(() => document.querySelectorAll('#dsMenu button.ds-tap').length);
  check(taps >= 7 + 24, '누를 수 있는 항목 (시그니처 7 + 설명 있는 24)', taps);
  await page.click('#dsMenu button[data-id="macallan-18"]');
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  await page.waitForTimeout(400);
  const item = await page.evaluate(() => ({
    strength: [...document.querySelectorAll('#dsItem .ds-notes dd')].map((x) => x.textContent).find((x) => /●/.test(x)),
    en: (document.querySelector('#dsItem .ds-item-en') || {}).textContent,
    chips: [...document.querySelectorAll('#dsItem .ds-chips li')].map((x) => x.textContent),
    about: ((document.querySelector('#dsItem .ds-about') || {}).textContent || '').length,
    prices: [...document.querySelectorAll('#dsItem .ds-prices b')].map((x) => x.textContent)
  }));
  check(item.en === 'Macallan 18 Sherry' && item.chips.includes('43%') && item.about > 10 && item.strength === '●●●●○' &&
    item.prices.length === 2 && item.prices.every((p) => /\d/.test(p)), '위스키 상세: 이름 · 도수 · 설명 · 강도(●●●●○) · 글라스/보틀 가격', item);
  await shot(page, lang + '-menu-item');

  // 이 술에 대해 알아보기 → 펼침 / 다시 누르면 접힘
  await page.click('#dsItem [data-ds="more"]');
  await page.waitForSelector('#dsItem .ds-story .ds-layers li', { timeout: 5000 });
  await page.waitForTimeout(500);
  const story = await page.evaluate(() => ({
    layers: document.querySelectorAll('#dsItem .ds-layers li').length,
    text: document.querySelector('#dsItem .ds-story').textContent.length,
    expanded: document.querySelector('#dsItem [data-ds="more"]').getAttribute('aria-expanded')
  }));
  check(story.layers === 4 && story.text > 150 && story.expanded === 'true', '알아보기: 이야기 · 맛의 흐름 4단계 · 마시는 법', story);
  await shot(page, lang + '-menu-item-story');
  await englishOnly(page, lang, '메뉴 상세 · 이야기');
  await page.click('#dsItem [data-ds="more"]');
  check(await page.evaluate(() => document.querySelector('#dsItem .ds-story').hidden), '다시 누르면 접힘');
  await page.goBack();
  await page.waitForTimeout(400);
  check(!(await page.$('#dsItem')) && !!(await page.$('#dsMenu.open')), '폰 뒤로가기 → 상세만 닫히고 메뉴는 그대로');
  // 이야기를 아직 쓰지 않은 술(2026-12-14 새로 들인 셰리 위스키)은 '알아보기' 버튼이 없다 (누르면 오류가 나던 것)
  await page.click('#dsMenu button[data-id="ardbeg-uigeadail"]');
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  const fresh = await page.evaluate(() => ({ more: !!document.querySelector('#dsItem [data-ds="more"]'), en: (document.querySelector('#dsItem .ds-item-en') || {}).textContent,
    strength: [...document.querySelectorAll('#dsItem .ds-notes dd')].map((x) => x.textContent).find((x) => /●/.test(x)) }));
  check(!fresh.more && fresh.en === 'Ardbeg Uigeadail' && fresh.strength === '●●●●●', '새 셰리 위스키: 강도 줄은 보이고, 이야기가 없으니 알아보기 버튼은 없음', fresh);
  await page.goBack();
  await page.waitForTimeout(400);
  await page.click('#dsMenu button[data-id^="sig:"]');
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  const sigItem = await page.evaluate(() => ({
    ink: !!document.querySelector('#dsItem .ds-photo-ink img'),
    style: (document.querySelector('#dsItem .ds-chips li') || {}).textContent,
    about: ((document.querySelector('#dsItem .ds-about') || {}).textContent || '').length
  }));
  check(sigItem.ink && sigItem.style && sigItem.about > 15, '시그니처 상세: 잉크 그림 · 맛 한마디 · 설명', sigItem);
  await page.click('#dsItem [data-ds="close"]');
  await page.waitForTimeout(400);
  check(!(await page.$('#dsItem')), '상세 닫기 버튼');

  check(await page.evaluate(() => [...document.querySelectorAll('#dsMenu .ds-new')].map((b) => b.closest('[data-id]').getAttribute('data-id')).join()) === 'cheesecake,basil-cheese-mini-pizza',
    '새 메뉴(치즈케이크 · 바질 치즈 미니피자)에 NEW 표시');
  // 안주: 매장 사진(꽉 찬 장면) + 구성 + 가격, 위스키용 안내 문구는 없음
  await page.click('#dsMenu button[data-id="cherry-yogurt-pudding"]');
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  await page.waitForFunction(() => { const i = document.querySelector('#dsItem .ds-photo-scene img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 });
  const bite = await page.evaluate(() => ({
    w: document.querySelector('#dsItem .ds-photo-scene img').naturalWidth,
    notes: document.querySelectorAll('#dsItem .ds-notes dd').length,
    price: (document.querySelector('#dsItem .ds-prices b') || {}).textContent,
    note: !!document.querySelector('#dsItem .ds-note'),
    more: !!document.querySelector('#dsItem [data-ds="more"]')
  }));
  check(bite.w === 900 && bite.notes === 1 && /\d/.test(bite.price || '') && !bite.note && !bite.more, '안주 상세: 사진 · 구성 · 가격', bite);
  await page.click('#dsItem [data-ds="close"]');
  await page.waitForTimeout(400);

  // 음료: 사진 · 가격, 적을 맛 정보가 없으니 빈 상자도 없음
  await page.click('#dsMenu button[data-id="coke-zero"]');
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  await page.waitForFunction(() => { const i = document.querySelector('#dsItem .ds-photo img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 });
  const drink = await page.evaluate(() => ({
    notes: document.querySelectorAll('#dsItem .ds-notes').length,
    credit: !!document.querySelector('#dsItem .ds-credit'),
    price: (document.querySelector('#dsItem .ds-prices b') || {}).textContent
  }));
  check(drink.notes === 0 && !drink.credit && /\d/.test(drink.price || ''), '음료 상세: 사진 · 가격, 출처 줄 · 빈 상자 없음', drink);
  await page.click('#dsItem [data-ds="close"]');
  await page.waitForTimeout(400);

  await page.click('#dsMenu [data-ds="close"]');
  await page.waitForTimeout(400);
  check(!(await page.$('#dsMenu')), '메뉴 닫기 버튼');

  // 결과 이미지
  const img = await page.evaluate(async (k) => {
    const blob = await window.DS_makeShareImage(k);
    const bmp = await createImageBitmap(blob);
    return { size: blob.size, w: bmp.width, h: bmp.height };
  }, sig.k);
  check(img.w === 1080 && img.h === 1920 && img.size > 40000, '결과 이미지 1080×1920 생성', img);
  if (SHOTS) {
    const data = await page.evaluate(async (k) => {
      const blob = await window.DS_makeShareImage(k);
      return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
    }, sig.k);
    fs.writeFileSync(path.join(SHOTS, `share-${lang}.png`), Buffer.from(data.split(',')[1], 'base64'));
  }

  // 공유하기: 폰 공유 창이 있으면 이미지 + 테스트 링크를 넘기고, 없으면 길게 눌러 저장하는 이미지 화면
  await page.evaluate(() => {
    window.__shared = null;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: (d) => {
      window.__shared = { files: d.files.length, type: d.files[0].type, size: d.files[0].size, text: d.text }; return Promise.resolve();
    } });
  });
  await page.click('.ds-share-top');
  await page.waitForFunction(() => window.__shared, null, { timeout: 8000 }).catch(() => {});
  const shared = await page.evaluate(() => window.__shared);
  check(shared && shared.files === 1 && shared.type === 'image/png' && shared.size > 40000 && shared.text.includes(new URL(base).origin),
    '공유하기 → 폰 공유 창에 결과 이미지 + 테스트 링크', shared);
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: undefined }); });
  await page.click('.ds-share-top');
  const sheet = await page.waitForFunction(() => {
    const i = document.querySelector('#dsShare.open .ds-share-img'); return i && i.complete && i.naturalWidth === 1080;
  }, null, { timeout: 8000 }).then(() => true, () => false);
  check(sheet, '공유 창이 없는 곳 → 이미지 화면 (길게 눌러 저장)');
  await page.goBack(); await page.waitForTimeout(400);
  check(!(await page.$('#dsShare')) && await screen(page) === 'signature', '폰 뒤로가기 → 이미지 화면만 닫힘');

  // 다시 하기
  await page.click('[data-ds="restart"]');
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => ({ s: document.body.dataset.dsScreen, fresh: answers.every((a) => a === null), i: index }));
  check(after.s === 'cover' && after.fresh && after.i === 0, '다시 하기 → 표지, 답 초기화', after);
  await page.click('#start');
  await page.waitForSelector('#quiz.active', { timeout: 8000 });
  check(await page.evaluate(() => index) === 0, '다시 시작하면 1번 문항부터');

  // 언어 바꾸기 (표지에서)
  await page.goBack();
  await page.waitForTimeout(500);
  if (await screen(page) === 'cover') {
    const other = lang === 'en' ? 'ko' : 'en';
    await page.click(`#dsLang [data-lang="${other}"]`);
    await page.waitForTimeout(200);
    check(await page.evaluate(() => document.documentElement.lang) === other, `언어 전환 → ${other}`);
    const pills = await page.evaluate(() => [...document.querySelectorAll('#dsLang [data-lang]')].map((b) => b.dataset.lang + (b.classList.contains('on') ? '*' : '')).join(' '));
    check(pills === (other === 'ko' ? 'ko* en zh ja' : 'ko en* zh ja'), '언어 고르기 네 칸 (한국어 · EN · 中文 · 日本語), 지금 언어만 켜짐', pills);
    const top = await page.evaluate(() => { const r = document.querySelector('.ds-top').getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), w: innerWidth }; });
    check(top.left >= 8 && top.right <= top.w, '표지 위쪽 단추(MENU · 언어 네 칸)가 화면 안에 들어옴', top);
  } else check(false, '퀴즈 1번에서 폰 뒤로가기 → 표지', await screen(page));

  // 메뉴판 전용 링크: #menu, #menu/<id>
  await page.goto('about:blank');
  await page.goto(base + '#menu/old-fashioned', { waitUntil: 'networkidle' });
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  const deep = await page.evaluate(() => ({ menu: !!document.querySelector('#dsMenu'), en: document.querySelector('#dsItem .ds-item-en').textContent, hash: location.hash }));
  check(deep.menu && deep.en === 'Old Fashioned' && deep.hash === '', '#menu/old-fashioned → 메뉴 + 올드패션드 상세가 바로 열림', deep);
  await page.goBack(); await page.waitForTimeout(300);
  await page.goBack(); await page.waitForTimeout(300);
  check(!(await page.$('#dsMenu')) && await screen(page) === 'cover', '뒤로가기 두 번 → 표지');
  await page.goto('about:blank');
  await page.goto(base + '#menu/sig:교', { waitUntil: 'networkidle' });
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  check(await page.evaluate(() => !!document.querySelector('#dsItem .ds-photo-ink')), '#menu/sig:교 (한글 주소) → 교만 상세');
  await page.goBack(); await page.waitForTimeout(300);
  await page.goBack(); await page.waitForTimeout(300);
  await page.evaluate(() => { location.hash = '#menu'; });
  await page.waitForSelector('#dsMenu.open', { timeout: 3000 });
  check(true, '페이지 안에서 #menu 로 바뀌어도 메뉴가 열림');
  await page.goBack(); await page.waitForTimeout(300);

  check(errors.length === 0, '스크립트 오류 · 404 없음', errors);
  await ctx.close();
}

/* 화면 크기별: 가로 넘침 없이, 질문 보기가 화면 안에 들어오고, 마지막 버튼까지 스크롤로 닿는지.
   (크로미움으로 크기만 흉내 낸 것이라 실제 아이폰 사파리를 대신하지는 못함) */
const DEVICES = [
  ['iPhone SE', 375, 667, 2], ['iPhone 13/14', 390, 844, 3], ['iPhone 15 Pro Max', 430, 932, 3],
  ['Galaxy S 계열', 360, 780, 3], ['작은 안드로이드', 360, 640, 2]
];
async function sizes(browser, base) {
  console.log('\n■ 화면 크기별');
  for (const [name, width, height, dpr] of DEVICES) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, locale: 'ko-KR' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.tap('#start');
    await page.waitForSelector('#quiz.active', { timeout: 8000 });
    await page.waitForFunction(() => !coverTransitionBusy, null, { timeout: 8000 });
    // 가장 긴 문항에서 보기 4개가 다 보이는지 (스크롤 영역 안에서라도)
    const quiz = await page.evaluate(() => {
      let worst = 0;
      for (let i = 0; i < QUESTIONS.length; i++) {
        index = i; renderQuestion();
        const sc = document.getElementById('questionScroll');
        sc.scrollTop = sc.scrollHeight;
        const last = [...document.querySelectorAll('#choices .choice')].pop().getBoundingClientRect();
        const box = sc.getBoundingClientRect();
        worst = Math.max(worst, last.bottom - box.bottom);
      }
      index = 0; renderQuestion();
      return { worst: Math.round(worst), wide: document.documentElement.scrollWidth > innerWidth };
    });
    await page.evaluate(() => { answers = answers.map(() => 0); renderResults(); });
    await page.waitForTimeout(300);
    await page.tap('#toDesire');
    await page.waitForSelector('#signatureNameReveal.visible', { timeout: 20000 });
    await page.waitForTimeout(500);
    const sig = await page.evaluate(() => {
      const h = document.getElementById('signatureNameReveal');
      h.scrollTop = h.scrollHeight;
      const a = document.querySelector('.ds-actions').getBoundingClientRect();
      const g = document.querySelector('.signature-glass-crop').getBoundingClientRect();
      h.scrollTop = 0;
      const g0 = document.querySelector('.signature-glass-crop').getBoundingClientRect();
      const sh = document.querySelector('.ds-share-top').getBoundingClientRect();
      return { reach: a.bottom <= innerHeight + 1, glassTop: Math.round(g0.top), shareBottom: Math.round(sh.bottom), vh: innerHeight,
        wide: document.documentElement.scrollWidth > innerWidth || a.right > innerWidth };
    });
    // 공유 버튼은 작은 폰에서도 스크롤 없이 첫 화면 안에
    check(!quiz.wide && quiz.worst <= 1 && sig.reach && !sig.wide && sig.glassTop >= 0 && sig.shareBottom <= sig.vh && !errors.length,
      `${name} ${width}×${height}`, { quiz, sig, errors });
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `size-${width}x${height}.png`) });
    await ctx.close();
  }
}

/* 설문 v2: quiz.js 의 문항이 나오는지, 채점(선택지 하나 = 죄 하나)과 동점 규칙(서버가 알려 준 "덜 나온 죄" 순서)이 맞는지 */
async function quizV2(browser, base) {
  console.log('\n■ 설문 v2 (문항 · 채점 · 동점)');
  const NAMES = { 교: '교만', 질: '질투', 분: '분노', 나: '나태', 탐: '탐욕', 식: '탐식', 색: '색욕' };
  const fresh = async (locale) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: locale || 'ko-KR' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    await page.goto(base, { waitUntil: 'networkidle' });
    return { ctx, page, errors };
  };
  const begin = async (page) => {
    await page.click('#start');
    await page.waitForSelector('#quiz.active', { timeout: 8000 });
    await page.waitForFunction(() => !coverTransitionBusy, null, { timeout: 8000 });
    await page.waitForTimeout(250);   // 동점 순서를 받아 올 시간
  };
  // 문항마다 그 죄의 답을 고른 것으로 하고 결과 화면을 연다
  const pick = (page, sins) => page.evaluate((want) => {
    answers = QUESTIONS.map((q, i) => q.a.findIndex((o) => o.sin === want[i]));
    if (answers.includes(-1)) return { bad: answers };
    renderResults();
    const r = DS_ENHANCE.calculate();
    return { title: document.getElementById('resultTitle').textContent, top: r[0].k, pts: r.map((x) => x.k + x.points / 3).join(' '), tie: DS_ENHANCE.tie(),
      meter: [...document.querySelectorAll('#scoreCard .meter-row')].map((row) => row.querySelector('.meter-name').textContent + row.querySelectorAll('.hepta.filled').length).join(' ') };
  }, sins);

  TIE_ORDER = ['색', '식', '탐', '나', '분', '질', '교']; ORDER_CALLS.length = 0; BEACONS.length = 0;
  const a = await fresh();
  const quiz = await a.page.evaluate(() => ({
    v: DS_ENHANCE.quiz,
    same: JSON.stringify(QUESTIONS.map((q) => q._ko)) === JSON.stringify(DS_QUIZ.questions.map((q) => q.q.ko)),
    first: document.getElementById('questionText').textContent,
    opts: QUESTIONS.every((q) => q.a.length === 4 && q.a.every((o) => o.points === o.sin + '3')),
    en: QUESTIONS.every((q) => q._t.en && q._t.en !== q._ko && q.a.every((o) => o._t.en && o._t.en !== o._ko)),
    zh: QUESTIONS.every((q) => q._t.zh && !/[가-힣]/.test(q._t.zh) && q.a.every((o) => o._t.zh && !/[가-힣]/.test(o._t.zh)))
  }));
  check(quiz.v === 'v2' && quiz.same && quiz.opts && quiz.first === '식당에서 나보다 늦게 온 옆 테이블 음식이 먼저 나왔다.',
    '문항은 quiz.js (v2) 의 것 · 처음 그려진 1번도 새 문항', quiz);
  check(quiz.en, '모든 문항 · 선택지에 영어 문구');
  await begin(a.page);
  check(ORDER_CALLS.length === 1 && /quiz=v2/.test(ORDER_CALLS[0]), '시작할 때 동점 순서를 받아 옴', ORDER_CALLS);
  // 분노를 네 번: 압도적 1위
  const clear = await pick(a.page, ['분', '교', '색', '분', '교', '분', '분']);
  check(clear.top === '분' && clear.title === NAMES['분'] && /분4/.test(clear.pts) && /분노7/.test(clear.meter) && /교만4/.test(clear.meter),
    '선택지 하나 = 죄 하나 = 1점 (분노 4번 → 분노, 눈금 7칸 · 교만 2번 → 4칸)', clear);
  await a.ctx.close();

  // 동점: 분노 2 · 교만 2 · 색욕 2 · 탐식 1 → 서버 순서(색 … 분 … 교)에서 가장 앞선 색욕
  BEACONS.length = 0;
  const b = await fresh();
  await begin(b.page);
  const tied = await pick(b.page, ['분', '교', '색', '분', '교', '색', '식']);
  await b.page.waitForTimeout(300);
  const sentTie = (BEACONS.filter((x) => x.body && x.body.type === 'result').pop() || {}).body || {};
  check(tied.top === '색' && tied.title === NAMES['색'] && tied.tie.by === 'recent' && tied.tie.frozen === true, '동점이면 서버가 알려 준 순서에서 앞선 죄 (최근에 덜 나온 죄)', tied);
  check(sentTie.sin === '색욕' && sentTie.tie === true && sentTie.tieBy === 'recent' && sentTie.picks === 'Q1분 Q2교 Q3색 Q4분 Q5교 Q6색 Q7식' && /^색욕 2 · /.test(sentTie.points || ''),
    '동점 결과 기록: 동점 표시 · 가른 방식 · 죄별 고른 횟수', sentTie);
  // 결과를 본 뒤에는 서버 순서가 바뀌어도 그 세션의 결과는 그대로 (결과 화면 · 시그니처 · 공유 이미지가 같은 죄)
  TIE_ORDER = ['교', '분', '질', '나', '탐', '식', '색'];
  await b.page.click('#toDesire');
  await b.page.waitForSelector('#signatureNameReveal.visible', { timeout: 20000 });
  const sig = await b.page.evaluate(() => ({ en: document.getElementById('signatureNameEn').textContent, top: DS_ENHANCE.calculate()[0].k }));
  check(sig.top === '색' && sig.en === 'LUST', '결과를 본 뒤에는 순서가 바뀌어도 그 세션의 죄는 그대로 (시그니처 = 결과)', sig);
  // 다시 하기 → 새 세션은 새 순서를 받는다. 순서에서 꼴찌여도 더 많이 고른 죄가 이긴다
  await b.page.click('[data-ds="restart"]');
  await b.page.waitForSelector('#cover.active', { timeout: 8000 });
  await b.page.waitForTimeout(400);
  await begin(b.page);
  const again = await pick(b.page, ['분', '교', '색', '분', '교', '색', '식']);
  check(again.top === '교' && again.tie.by === 'recent', '다시 하면 새 순서를 받음 (같은 답 · 바뀐 순서 → 교만)', again);
  TIE_ORDER = ['교', '질', '분', '나', '탐', '식', '색'];
  await b.ctx.close();
  const c2 = await fresh();
  await begin(c2.page);
  const lead = await pick(c2.page, ['질', '식', '색', '식', '색', '색', '분']);
  check(lead.top === '색' && /색3/.test(lead.pts), '순서에서 꼴찌인 죄도 더 많이 고르면 결과 (색욕 3번 > 탐식 2번)', lead);
  await c2.ctx.close();

  // 끝까지 직접 눌러서: 마지막 문항 전에 순서를 한 번 더 받고, 오류 없이 결과까지
  ORDER_CALLS.length = 0;
  const d = await fresh();
  await begin(d.page);
  const done = await answerAll(d.page);
  check(done && ORDER_CALLS.length === 2, '직접 눌러 끝까지 · 끝에서 두 번째 답에서 순서를 한 번 더 받음', ORDER_CALLS.length);
  check(d.errors.length === 0, '새 설문 스크립트 오류 없음', d.errors);
  await d.ctx.close();

  // 서버가 순서를 못 주면(오프라인 · DB 없음) 무작위로 가르되, 동점인 죄 중에서만
  TIE_ORDER = null;
  const e = await fresh();
  await begin(e.page);
  const off = await pick(e.page, ['분', '교', '색', '분', '교', '색', '식']);
  check(['분', '교', '색'].includes(off.top) && off.tie.by === 'random', '순서를 못 받으면 동점인 죄 중 무작위', off);
  await e.ctx.close();
  TIE_ORDER = ['색', '식', '탐', '나', '분', '질', '교'];

  // quiz.js 를 못 받으면 개선 레이어 없이 원본 그대로 (기록도 안 함)
  BEACONS.length = 0;
  const ctx = await browser.newContext({ locale: 'ko-KR' });
  const p = await ctx.newPage();
  await p.route('**/quiz.js', (route) => route.abort());
  await p.goto(base, { waitUntil: 'networkidle' });
  check(await p.evaluate(() => !window.DS_ENHANCE && QUESTIONS.length === 7), 'quiz.js 가 없으면 원본 그대로 (개선 레이어 건너뜀)');
  await ctx.close();
}

/* 결과 기록: 사이트가 /api/track 으로 보내는 내용이 맞는지 (로컬 서버가 대신 받음) */
async function collect(browser, base) {
  console.log('\n■ 결과 기록 (/api/track)');
  BEACONS.length = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  check(await page.evaluate(() => DS_ENHANCE.collect), '기본값: 기록 켜짐');
  await page.click('#start');
  await page.waitForSelector('#quiz.active', { timeout: 8000 });
  await page.waitForFunction(() => !coverTransitionBusy, null, { timeout: 8000 });
  // 2문항 답한 뒤 다른 앱으로 넘어감 → 3번 문항에서 떠났다는 기록
  for (let i = 0; i < 2; i++) {
    const before = await page.evaluate(() => index);
    await (await page.$$('#choices .choice'))[0].click();
    await page.waitForFunction((b) => index !== b, before, { timeout: 6000 });
    await page.waitForFunction(() => !advancing, null, { timeout: 6000 }).catch(() => {});
  }
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    document.dispatchEvent(new Event('visibilitychange'));   // 같은 문항에서 두 번 떠도 한 번만
    delete document.visibilityState;
  });
  await page.waitForTimeout(300);
  const quits = BEACONS.filter((x) => x.body && x.body.type === 'quit').map((x) => x.body);
  check(quits.length === 1 && quits[0].q === 3 && quits[0].answered === 2, '퀴즈 도중 떠나면 몇 번 문항이었는지 기록', quits);
  await answerAll(page);
  await page.click('#toDesire');
  await page.waitForSelector('#signatureNameReveal.visible', { timeout: 20000 });
  await page.waitForTimeout(600);
  const sent = BEACONS.slice();
  const types = sent.map((x) => x.body && x.body.type);
  const result = (sent.find((x) => x.body && x.body.type === 'result') || {}).body || {};
  const sig = (sent.find((x) => x.body && x.body.type === 'signature') || {}).body || {};
  const SINS_KO = ['교만', '질투', '분노', '나태', '탐욕', '탐식', '색욕'];
  check(['start', 'result', 'signature'].every((t) => types.includes(t)), '시작 · 결과 · 시그니처를 보냄', types);
  check(SINS_KO.includes(result.sin) && result.sin === sig.sin, '결과의 죄 = 시그니처의 죄 (한국어 이름)', [result.sin, sig.sin]);
  check(/^(Q\d[교질분나탐식색] ?){7}$/.test(result.picks || '') && result.quiz === 'v2' && sent.every((x) => x.body.quiz === 'v2'),
    '고른 선택지 7개를 죄 이름으로 (Q1분 …) · 모든 기록에 설문 버전', [result.picks, result.quiz]);
  check(sent.every((x) => !x.bad && x.body.sid === sent[0].body.sid), '한 세션은 같은 세션 값');
  await ctx.close();

  // data.js 에서 끄면 아무것도 안 보냄
  BEACONS.length = 0;
  const ctx2 = await browser.newContext({ locale: 'ko-KR' });
  const p2 = await ctx2.newPage();
  await p2.route('**/data.js', async (route) => {
    const r = await route.fetch();
    route.fulfill({ response: r, body: (await r.text()).replace(/("?collect"?\s*:\s*\{\s*"?enabled"?\s*:\s*)true/, '$1false') });
  });
  await p2.goto(base, { waitUntil: 'networkidle' });
  await p2.click('#start');
  await p2.waitForTimeout(600);
  check(!(await p2.evaluate(() => DS_ENHANCE.collect)) && BEACONS.length === 0, 'enabled:false 면 아무것도 안 보냄', BEACONS.length);
  await ctx2.close();
}

/* 사장님 메뉴 관리: /admin 에서 고친 것이 손님 메뉴판에 그대로 보이는지 */
async function admin(browser, base) {
  console.log('\n■ 메뉴 관리 (/admin)');
  LIVE = { v: 0, at: null, data: null }; ADMIN_POSTS.length = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('dialog', (d) => d.accept());
  await page.goto(base + 'admin.html', { waitUntil: 'networkidle' });
  await page.fill('#pw', 'nope'); await page.click('#login button');
  await page.waitForFunction(() => /틀렸/.test(document.getElementById('loginMsg').textContent), null, { timeout: 5000 }).catch(() => {});
  check(/틀렸/.test(await page.textContent('#loginMsg')) && await page.isHidden('#editor'), '틀린 비밀번호 → 들어가지 못함');
  await page.fill('#pw', ADMIN_KEY); await page.click('#login button');
  await page.waitForSelector('#editor:not([hidden])', { timeout: 5000 });
  check(await page.isDisabled('#save'), '들어가면 편집 화면, 바꾼 게 없으면 저장 버튼 꺼짐');

  // 아드벡 우거다일 품절 · 콜라제로 3,500원 · 소다워터 숨김 · 치즈케이크 NEW 끄기 · 교만 품절 · 시그니처 17,000 · 안주에 새 메뉴
  const card = (ko) => page.locator('.card.row', { has: page.locator('.name', { hasText: ko }) }).first();
  await card('아드벡 우거다일').locator('.tg-sold').click();
  await card('콜라제로').locator('[data-f="p"]').fill('3500');
  await card('소다워터').locator('.tg', { hasText: '숨김' }).click();
  await card('치즈케이크').locator('.tg', { hasText: 'NEW' }).click();
  await card('PRIDE').locator('.tg-sold').click();
  await page.fill('[data-f="sigPrice"]', '17000');
  await page.click('.add:has-text("안주에 새 메뉴 추가")');
  const added = page.locator('.card.is-added').last();
  await added.locator('[data-f="ko"]').fill('<b>나쵸</b>');
  await added.locator('[data-f="en"]').fill('Nachos');
  await added.locator('[data-f="p"]').fill('9000');
  await added.locator('[data-f="about"]').fill('치즈를 듬뿍 올린 나쵸.');
  check(!(await page.isDisabled('#save')), '바꾸면 저장 버튼 켜짐');
  await page.click('#save');
  await page.waitForFunction(() => /저장했어요/.test(document.getElementById('barMsg').textContent), null, { timeout: 5000 }).catch(() => {});
  const saved = (ADMIN_POSTS.filter((p) => p.action === 'save').pop() || {}).data || {};
  check(saved.signaturePrice === 17000 && saved.items && saved.items['ardbeg-uigeadail'].soldOut === true && saved.items['coke-zero'].p === '3,500' &&
    saved.items['soda-water'].hidden === true && saved.items.cheesecake.new === false && saved.items['sig:교'].soldOut === true &&
    !saved.items['kilchoman-sanaig'], '저장: 기본과 다른 점만 보냄', saved);
  check(Array.isArray(saved.extra) && saved.extra.length === 1 && saved.extra[0].section === 'bites' && saved.extra[0].p === '9,000' &&
    saved.extra[0].new === true && /^x-[a-z0-9]{4,12}$/.test(saved.extra[0].id), '새 메뉴: 구역 · 가격 · NEW', saved.extra);
  check(/저장했어요/.test(await page.textContent('#barMsg')) && await page.isDisabled('#save'), '저장하면 안내 + 저장 버튼 꺼짐');

  // 손님 메뉴판
  const g = await ctx.newPage();
  g.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  await g.goto(base + '#menu', { waitUntil: 'networkidle' });
  await g.waitForSelector('#dsMenu.open', { timeout: 5000 });
  const m = await g.evaluate(() => {
    const row = (id) => document.querySelector('#dsMenu [data-id="' + id + '"]');
    const price = (id) => (row(id) ? row(id).querySelector('.ds-row-price').textContent : null);
    const nachos = [...document.querySelectorAll('#dsMenu .ds-row')].find((r) => r.textContent.includes('나쵸'));
    return {
      lagavulin: price('ardbeg-uigeadail'), lagSold: row('ardbeg-uigeadail').classList.contains('ds-soldout'),
      coke: price('coke-zero'), soda: !!row('soda-water'), cheeseNew: !!row('cheesecake').querySelector('.ds-new'),
      pride: price('sig:교'), sigNote: document.querySelector('#dsMenu .ds-note').textContent,
      nachos: nachos ? { html: nachos.querySelector('.ds-row-name').innerHTML, price: nachos.querySelector('.ds-row-price').textContent, id: nachos.getAttribute('data-id') } : null
    };
  });
  check(m.lagavulin === '품절' && m.lagSold, '손님 메뉴판: 품절 표시', m);
  check(m.coke === '3,500' && !m.soda && !m.cheeseNew, '손님 메뉴판: 가격 · 숨김 · NEW 끄기', m);
  check(m.pride === '품절' && m.sigNote.includes('17,000'), '손님 메뉴판: 시그니처 품절 · 가격', m);
  check(m.nachos && m.nachos.html.includes('&lt;b&gt;나쵸&lt;/b&gt;') && m.nachos.html.includes('ds-new') && m.nachos.price === '9,000' && m.nachos.id,
    '손님 메뉴판: 새 메뉴 (글자는 이스케이프)', m.nachos);
  if (m.nachos && m.nachos.id) {
    await g.click('#dsMenu [data-id="' + m.nachos.id + '"]');
    await g.waitForSelector('#dsItem.open', { timeout: 3000 });
    const it = await g.evaluate(() => ({ about: document.querySelector('#dsItem .ds-about').textContent, more: !!document.querySelector('#dsItem [data-ds="more"]') }));
    check(it.about === '치즈를 듬뿍 올린 나쵸.' && !it.more, '새 메뉴를 누르면 설명', it);
  }

  // 되돌리기 요청 · 나가기
  await page.click('#undo');
  await page.waitForTimeout(400);
  check(ADMIN_POSTS.some((p) => p.action === 'undo'), '직전 저장으로 되돌리기 요청');
  await page.click('#logout');
  check(await page.isVisible('#login') && await page.evaluate(() => sessionStorage.getItem('ds_admin_key')) === null, '나가기 → 비밀번호 잊음');
  check(errors.length === 0, '관리 · 손님 화면 스크립트 오류 없음', errors);
  await ctx.close();
  LIVE = { v: 0, at: null, data: null };
}

/* 사장님이 /admin 에서 메뉴 사진을 올리고 이름 · 설명을 고치면 손님 메뉴판(테이블 QR) · 1층 배너 사이트에 나오는지 */
async function adminPhotos(browser, base) {
  console.log('\n■ 메뉴 사진 · 이름 · 설명 고치기 (/admin)');
  LIVE = { v: 0, at: null, data: null }; ADMIN_POSTS.length = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('dialog', (d) => d.accept());
  await page.goto(base + 'admin.html', { waitUntil: 'networkidle' });
  await page.fill('#pw', ADMIN_KEY); await page.click('#login button');
  await page.waitForSelector('#editor:not([hidden])', { timeout: 5000 });
  const card = (ko) => page.locator('.card.row', { has: page.locator('.name', { hasText: ko }) }).first();
  const cracker = card('크래커');
  const before = await cracker.evaluate((c) => ({ thumb: (c.querySelector('.thumb img') || {}).src || '', open: c.querySelector('details.edit').open,
    pizza: !!document.querySelector('.card.row .thumb img[src$="basil-cheese-mini-pizza.webp"]') }));
  check(/img\/menu\/cracker\.webp$/.test(before.thumb) && !before.open && before.pizza, '메뉴 카드에 지금 사진 (바질 치즈 미니피자도) · 고치기 칸은 접혀 있음', before);
  // 사진 바꾸기: 세로로 긴 사진을 골라도 정사각형으로 잘라 올린다
  await cracker.locator('details.edit summary').click();
  const chooser = page.waitForEvent('filechooser');
  await cracker.locator('[data-act="photo"]').click();
  await (await chooser).setFiles(path.join(__dirname, '..', 'photos', 'src', 'basil-cheese-mini-pizza.webp'));
  await page.waitForFunction(() => /사진을 올렸어요/.test(document.getElementById('barMsg').textContent), null, { timeout: 8000 }).catch(() => {});
  const upload = ADMIN_POSTS.filter((p) => p.action === 'photo').pop() || {};
  const sent = upload.data ? await page.evaluate(async ([type, b64]) => { const b = await (await fetch('data:' + type + ';base64,' + b64)).blob(); const bmp = await createImageBitmap(b); return { w: bmp.width, h: bmp.height, kb: Math.round(b.size / 1024) }; }, [upload.type, upload.data]) : null;
  check(sent && sent.w === 900 && sent.h === 900 && sent.kb < 600 && /^image\/(webp|jpeg)$/.test(upload.type), '고른 사진은 900×900 으로 줄여서 올림', [upload.type, sent]);
  const after = await cracker.evaluate((c) => { const i = c.querySelector('.ph-img img'); return { src: i && i.getAttribute('src'), w: i && i.naturalWidth, thumb: c.querySelector('.thumb img').getAttribute('src'),
    reset: (c.querySelector('[data-act="photo-reset"]') || {}).textContent, msg: document.getElementById('barMsg').textContent, save: !document.getElementById('save').disabled }; });
  check(/^api\/photo\?id=[0-9a-f]{16}$/.test(after.src) && after.thumb === after.src && after.reset === '원래 사진으로' && /저장하기를 눌러야/.test(after.msg) && after.save,
    '올린 사진이 카드에 바로 보임 · "원래 사진으로" · 저장해야 반영된다는 안내', after);
  const photo = after.src;
  // 이름 · 설명 고치기
  await cracker.locator('[data-f="ko"]').fill('트러플 크래커 플레이트');
  await cracker.locator('[data-f="about"]').fill('트러플 크래커에 블루베리 크림. 둘이 나눠 먹기 좋아요.');
  check(await cracker.locator('.name-ko').textContent() === '트러플 크래커 플레이트', '이름을 고치면 카드 제목도 바로 바뀜');
  // 이름을 비우면 저장하지 않음
  const pizza = page.locator('.card.row[data-id="basil-cheese-mini-pizza"]');
  await pizza.locator('details.edit summary').click();
  await pizza.locator('[data-f="ko"]').fill('');
  await page.click('#save'); await page.waitForTimeout(200);
  check(/이름을 비울 수 없어요/.test(await page.textContent('#barMsg')) && !ADMIN_POSTS.some((p) => p.action === 'save'), '메뉴 이름을 비우면 저장하지 않고 알려 줌', await page.textContent('#barMsg'));
  await pizza.locator('[data-f="ko"]').fill('바질 치즈 미니피자');
  await pizza.locator('[data-f="p"]').fill('12000');
  // 새 메뉴에도 사진
  await page.click('.add:has-text("안주에 새 메뉴 추가")');
  const added = page.locator('.card.is-added').last();
  await added.locator('[data-f="ko"]').fill('감자튀김');
  const chooser2 = page.waitForEvent('filechooser');
  await added.locator('[data-act="photo"]').click();
  await (await chooser2).setFiles(path.join(__dirname, '..', 'public', 'img', 'menu', 'cheesecake.webp'));
  await page.waitForFunction(() => document.querySelectorAll('.card.is-added .ph-img img[src^="api/photo"]').length === 1, null, { timeout: 8000 }).catch(() => {});
  await page.click('#save');
  await page.waitForFunction(() => /저장했어요/.test(document.getElementById('barMsg').textContent), null, { timeout: 5000 }).catch(() => {});
  const saved = (ADMIN_POSTS.filter((p) => p.action === 'save').pop() || {}).data || {};
  check(JSON.stringify((saved.items || {}).cracker) === JSON.stringify({ ko: '트러플 크래커 플레이트', about: '트러플 크래커에 블루베리 크림. 둘이 나눠 먹기 좋아요.', photo }) &&
    JSON.stringify((saved.items || {})['basil-cheese-mini-pizza']) === JSON.stringify({ p: '12,000' }),
    '저장: 고친 이름 · 설명 · 사진만 (안 고친 메뉴는 보내지 않음)', saved.items);
  check(Array.isArray(saved.extra) && saved.extra[0] && /^api\/photo\?id=[0-9a-f]{16}$/.test(saved.extra[0].photo) && saved.extra[0].photo !== photo, '새 메뉴의 사진도 저장', saved.extra);
  const reopened = await page.evaluate(() => { const c = [...document.querySelectorAll('.card.row')].find((x) => /트러플 크래커 플레이트/.test(x.textContent)); return { open: c.querySelector('details.edit').open, src: c.querySelector('.ph-img img').getAttribute('src') }; });
  check(reopened.open && reopened.src === photo, '저장 뒤 다시 그려도 펼친 칸 · 사진 그대로', reopened);
  // 원래 사진으로 되돌리기 (저장 전 화면)
  await cracker.locator('[data-act="photo-reset"]').click();
  check(/img\/menu\/cracker\.webp$/.test(await cracker.locator('.ph-img img').getAttribute('src')), '"원래 사진으로" → data.js 사진');
  check(errors.length === 0, '관리 화면 스크립트 오류 없음', errors);
  await ctx.close();

  // 손님 메뉴판 (테이블 QR): 한국어는 고친 이름 · 설명 · 사진, 영어는 원래 번역 + 새 사진
  const guest = async (locale) => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale });
    const g = await c.newPage();
    const errs = [];
    g.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
    g.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await g.goto(base + '#menu', { waitUntil: 'networkidle' });
    await g.waitForSelector('#dsMenu.open', { timeout: 5000 });
    const list = await g.evaluate(() => {
      const row = (id) => document.querySelector('#dsMenu [data-id="' + id + '"]');
      const im = (id) => { const i = row(id) && row(id).querySelector('img.ds-thumb'); return i ? { src: i.getAttribute('src'), scene: i.classList.contains('ds-thumb-scene') } : null; };
      const fries = [...document.querySelectorAll('#dsMenu .ds-row')].find((r) => r.textContent.includes('감자튀김'));
      return { name: row('cracker').querySelector('.ds-row-name').childNodes[0].textContent, thumb: im('cracker'),
        pizza: { thumb: im('basil-cheese-mini-pizza'), price: row('basil-cheese-mini-pizza').querySelector('.ds-row-price').textContent, isNew: !!row('basil-cheese-mini-pizza').querySelector('.ds-new') },
        fries: fries ? (fries.querySelector('img.ds-thumb') || {}).getAttribute && fries.querySelector('img.ds-thumb').getAttribute('src') : null };
    });
    await g.click('#dsMenu [data-id="cracker"]');
    await g.waitForSelector('#dsItem.open', { timeout: 3000 });
    await g.waitForTimeout(300);
    const item = await g.evaluate(() => { const i = document.querySelector('#dsItem .ds-photo img'); return { about: (document.querySelector('#dsItem .ds-about') || {}).textContent, src: i && i.getAttribute('src'), w: i && i.naturalWidth,
      scene: !!document.querySelector('#dsItem .ds-photo-scene') }; });
    await c.close();
    return { list, item, errs };
  };
  const ko = await guest('ko-KR');
  check(ko.list.name === '트러플 크래커 플레이트' && ko.list.thumb && ko.list.thumb.src === photo && ko.list.thumb.scene, '손님 메뉴판(한국어): 고친 이름 · 올린 사진(꽉 차게)', ko.list);
  check(ko.item.about === '트러플 크래커에 블루베리 크림. 둘이 나눠 먹기 좋아요.' && ko.item.src === photo && ko.item.w === 900 && ko.item.scene, '상세: 고친 설명 · 올린 사진이 실제로 열림', ko.item);
  check(ko.list.pizza.thumb && /basil-cheese-mini-pizza\.webp$/.test(ko.list.pizza.thumb.src) && ko.list.pizza.price === '12,000' && ko.list.pizza.isNew, '바질 치즈 미니피자: 사진 · 가격 · NEW', ko.list.pizza);
  check(/^api\/photo\?id=/.test(ko.list.fries || ''), '새 메뉴(감자튀김)도 올린 사진', ko.list.fries);
  check(ko.errs.length === 0, '손님 화면 오류 · 404 없음', ko.errs);
  const en = await guest('en-US');
  check(en.list.name === 'Crackers' && en.list.thumb.src === photo && /^Truffle crackers to spread/.test(en.item.about), '영어 화면: 이름 · 설명은 원래 번역, 사진은 새 사진', [en.list.name, en.item.about]);

  // 1층 배너 사이트 메뉴
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  await c.route(PROMO_BASE + '**', async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/api/track') return route.fulfill({ status: 204, body: '' });
    if (u.pathname === '/api/menu') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(LIVE) });
    if (u.pathname === '/api/photo') { const ph = PHOTOS[u.searchParams.get('id')]; return ph ? route.fulfill({ status: 200, contentType: ph.type, body: ph.buf }) : route.fulfill({ status: 404, body: '' }); }
    const file = path.join(PUBLIC, decodeURIComponent(u.pathname));
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  const p = await c.newPage();
  await p.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => { const i = document.querySelector('#m-cracker img'); return i && /api\/photo/.test(i.src); }, null, { timeout: 5000 }).catch(() => {});
  await p.evaluate(() => document.getElementById('m-cracker').scrollIntoView());
  await p.waitForFunction(() => { const i = document.querySelector('#m-cracker img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
  const pr = await p.evaluate(() => { const b = document.getElementById('m-cracker'), i = b && b.querySelector('img'); return { src: i && i.src, w: i && i.naturalWidth, scene: b && b.classList.contains('is-scene'), name: b && b.textContent,
    bites: document.querySelectorAll('#cat-bites .lb-item').length }; });
  check(pr.src === PROMO_BASE + photo && pr.w === 900 && pr.scene && /트러플 크래커 플레이트/.test(pr.name) && pr.bites === 5, '배너 사이트 메뉴: 올린 사진 · 고친 이름 · 안주 5개(미니피자 · 새 메뉴 포함)', pr);
  await c.close();
  LIVE = { v: 0, at: null, data: null };
}

/* 사장님이 /admin 에서 이미 있는 메뉴와 같은 이름의 새 메뉴를 넣었을 때 (2026-12-01 실제 저장 내용 그대로):
   손님 화면에는 한 번만 나오고, 관리 화면은 들어오자마자 하나로 합쳐 두고 "저장하면 정리돼요" 라고 알려 준다.
   새로 칸을 만들어 이미 있는 이름을 적으면 그 칸을 지우라고 알려 주며 지우기 전엔 저장하지 않는다 */
async function duplicateMenu(browser, base) {
  console.log('\n■ 같은 이름의 새 메뉴 (바질 치즈 미니피자 두 번)');
  const REAL = { extra: [{ p: '12,000', en: 'Non-Alcohol Highball', id: 'x-z7tz4pv', ko: '논알콜 하이볼', section: 'cocktails' },
    { p: '8,000', en: 'Basil Cheese Mini Pizza', id: 'x-dejw56n', ko: '바질 치즈 미니피자', new: true, about: { ko: '바질페스토 · 모짜렐라 · 체다 · 고다 · 탈레지오' }, section: 'bites' }],
    items: { cheesecake: { new: false }, 'octomore-16-3': { g: '77,000' } } };
  LIVE = { v: 7, at: new Date().toISOString(), data: REAL }; ADMIN_POSTS.length = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  const g = await ctx.newPage();
  await g.goto(base + '#menu', { waitUntil: 'networkidle' });
  await g.waitForSelector('#dsMenu.open', { timeout: 5000 });
  const m = await g.evaluate(() => {
    const rows = [...document.querySelectorAll('#dsMenu .ds-row')];
    const pizza = rows.filter((r) => /바질 치즈 미니피자/.test(r.textContent));
    const hb = rows.find((r) => /논알콜 하이볼/.test(r.textContent));
    return { pizzas: pizza.length, price: pizza[0] && pizza[0].querySelector('.ds-row-price').textContent, photo: !!(pizza[0] && pizza[0].querySelector('img.ds-thumb')),
      highball: hb ? hb.querySelector('.ds-row-price').textContent : null };
  });
  check(m.pizzas === 1 && m.price === '8,000' && m.photo && m.highball === '12,000', '손님 메뉴판: 미니피자는 한 번만 (사진 · 8,000원), 새로 넣은 논알콜 하이볼은 그대로', m);
  // 1층 배너 사이트도
  await ctx.route(PROMO_BASE + '**', async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/api/track') return route.fulfill({ status: 204, body: '' });
    if (u.pathname === '/api/menu') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(LIVE) });
    const file = path.join(PUBLIC, decodeURIComponent(u.pathname));
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  const pr = await ctx.newPage();
  await pr.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
  await pr.waitForFunction(() => [...document.querySelectorAll('#cat-cocktails .lb-item')].some((b) => /논알콜 하이볼/.test(b.textContent)), null, { timeout: 5000 }).catch(() => {});
  const pm = await pr.evaluate(() => ({ bites: [...document.querySelectorAll('#cat-bites .lb-item')].map((b) => b.querySelector('.lb-item-name, h4, strong') ? b.querySelector('.lb-item-name, h4, strong').textContent : b.textContent.trim().slice(0, 20)),
    pizzas: [...document.querySelectorAll('#cat-bites .lb-item')].filter((b) => /바질 치즈 미니피자/.test(b.textContent)).length,
    highball: [...document.querySelectorAll('#cat-cocktails .lb-item')].some((b) => /논알콜 하이볼/.test(b.textContent)) }));
  check(pm.pizzas === 1 && pm.highball, '배너 사이트: 미니피자는 한 번만, 논알콜 하이볼은 나옴', pm);
  await ctx.close();
  // 관리 화면
  const a = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  const page = await a.newPage();
  page.on('dialog', (d) => d.accept());
  await page.goto(base + 'admin.html', { waitUntil: 'networkidle' });
  await page.fill('#pw', ADMIN_KEY); await page.click('#login button');
  await page.waitForSelector('#editor:not([hidden])', { timeout: 5000 });
  const first = await page.evaluate(() => ({ bar: document.getElementById('barMsg').textContent, save: !document.getElementById('save').disabled,
    added: [...document.querySelectorAll('.card.is-added [data-f="ko"]')].map((i) => i.value), dups: document.querySelectorAll('.dup').length }));
  check(/겹치던 칸 1개를 하나로 합쳤어요/.test(first.bar) && first.save && JSON.stringify(first.added) === '["논알콜 하이볼"]' && first.dups === 0,
    '관리 화면: 들어가자마자 겹친 미니피자 칸을 기본 메뉴로 합치고 "저장하면 정리" 안내 (저장 버튼 켜짐)', first);
  // 새 칸에 이미 있는 이름을 적으면 빨간 안내 + 저장 막음
  await page.click('.add:has-text("안주에 새 메뉴 추가")');
  await page.locator('.card.is-added').last().locator('[data-f="ko"]').fill('바질 치즈 미니피자');
  await page.locator('.card.row[data-id="ardbeg-uigeadail"] .tg-sold').click();
  await page.click('#save'); await page.waitForTimeout(200);
  check(!ADMIN_POSTS.some((p) => p.action === 'save') && /이미 메뉴에 있어요/.test(await page.textContent('#barMsg')), '겹친 칸을 지우기 전엔 저장하지 않음');
  await page.locator('.card.is-added', { has: page.locator('.dup') }).locator('[data-act="del"]').click();
  await page.waitForTimeout(400);
  await page.click('#save');
  await page.waitForFunction(() => /저장했어요/.test(document.getElementById('barMsg').textContent), null, { timeout: 5000 }).catch(() => {});
  const saved = (ADMIN_POSTS.filter((p) => p.action === 'save').pop() || {}).data || {};
  check(Array.isArray(saved.extra) && saved.extra.length === 1 && saved.extra[0].ko === '논알콜 하이볼' && saved.items && saved.items['ardbeg-uigeadail'].soldOut === true && !saved.items['octomore-16-3'],
    '겹친 칸을 지우고 저장: 논알콜 하이볼 · 바꾼 품절은 저장 · 메뉴에서 내린 옥토모어의 옛 가격은 정리됨', saved);
  await a.close();
  LIVE = { v: 0, at: null, data: null };
}

/* 2026-12-14 셰리 개편: 사장님이 data.js 에 넣기 전에 관리 화면에 먼저 올려 둔 것 (실제 저장 v21 그대로 — 사진 id · 임시 설명만 바꿈):
   옛 술을 숨기고 같은 이름의 새 메뉴 15개 + 기존 술 3개의 설명 칸에 "맛 … / 향 … / 피니시 … / 강도 … — 한 줄".
   data.js 에 같은 술이 들어온 뒤에도 손님 화면은 data.js 그대로 한 번씩 (글렌알라키 15 가 사라지지 않고, 한정 네 병은 한정 칸에),
   관리 화면은 들어오자마자 합쳐 두고 저장 한 번으로 정리된다 */
const SHERRY_V21 = {"info":{"hours":[{"days":[2,3,4],"last":"00:30","open":"19:30","close":"01:00"},{"days":[5],"last":"01:00","open":"19:30","close":"02:00"},{"days":[6],"last":"01:00","open":"18:00","close":"02:00"},{"days":[0],"last":"00:30","open":"18:00","close":"01:00"}],"notice":{"ko":"공휴일 전날 02:00 마감 · 당일 18:00 오픈 (Holiday eve 02:00 / Holiday 18:00)"}},"extra":[{"p":"12,000","en":"Non-Alcohol Highball","id":"x-z7tz4pv","ko":"논알콜 하이볼","section":"cocktails"},{"b":"220,000","g":"14,000","en":"Glenfiddich 12 Sherry Cask","id":"x-s00001","ko":"글렌피딕 12 셰리","section":"whisky:질","photo":"api/photo?id=0000000000000002","about":{"ko":"임시 설명 글렌피딕 12 셰리"}},{"b":"280,000","g":"17,000","en":"Macallan 12 Sherry Oak","id":"x-s00002","ko":"맥캘란 12 셰리","section":"whisky:질","photo":"api/photo?id=0000000000000003","about":{"ko":"임시 설명 맥캘란 12 셰리"}},{"b":"600,000","g":"35,000","en":"Blanton's (last bottles)","id":"x-s00003","ko":"블랑톤 (한정)","section":"whisky:질","photo":"api/photo?id=0000000000000004","about":{"ko":"임시 설명 블랑톤 (한정)"}},{"b":"450,000","g":"28,000","en":"Dalmore 15 (last bottles)","id":"x-s00004","ko":"달모어 15년 (한정)","section":"whisky:질","photo":"api/photo?id=0000000000000005","about":{"ko":"임시 설명 달모어 15년 (한정)"}},{"b":"690,000","g":"39,000","en":"Kavalan Solist Oloroso Sherry","id":"x-s00005","ko":"카발란 솔리스트 셰리","section":"whisky:탐","photo":"api/photo?id=0000000000000006","about":{"ko":"임시 설명 카발란 솔리스트 셰리"}},{"b":"380,000","g":"21,000","en":"Glenfarclas 15","id":"x-s00006","ko":"글렌파클라스 15","section":"whisky:식","photo":"api/photo?id=0000000000000007","about":{"ko":"임시 설명 글렌파클라스 15"}},{"b":"400,000","g":"25,000","en":"GlenAllachie 15","id":"x-s00007","ko":"글렌알라키 15","section":"whisky:식","photo":"api/photo?id=0000000000000008","about":{"ko":"임시 설명 글렌알라키 15"}},{"b":"140,000","g":"10,000","en":"Tamnavulin Sherry Cask","id":"x-s00008","ko":"탐나불린 셰리","section":"whisky:나","photo":"api/photo?id=0000000000000009","about":{"ko":"임시 설명 탐나불린 셰리"}},{"b":"180,000","g":"13,000","en":"Nomad Outland","id":"x-s00009","ko":"노마드 아웃랜드","section":"whisky:나","photo":"api/photo?id=000000000000000a","about":{"ko":"임시 설명 노마드 아웃랜드"}},{"b":"310,000","g":"21,000","en":"Kilchoman Sanaig","id":"x-s00010","ko":"킬호만 사닉","section":"whisky:분","photo":"api/photo?id=000000000000000b","about":{"ko":"임시 설명 킬호만 사닉"}},{"b":"390,000","g":"22,000","en":"Ardbeg Uigeadail","id":"x-s00011","ko":"아드벡 우거다일","section":"whisky:분","photo":"api/photo?id=000000000000000c","about":{"ko":"임시 설명 아드벡 우거다일"}},{"b":"250,000","g":"16,000","en":"Glendronach 12","id":"x-s00012","ko":"글렌드로낙 12","section":"whisky:색","photo":"api/photo?id=000000000000000d","about":{"ko":"임시 설명 글렌드로낙 12"}},{"b":"340,000","g":"19,000","en":"Tamdhu 12","id":"x-s00013","ko":"탐두 12","section":"whisky:색","photo":"api/photo?id=000000000000000e","about":{"ko":"임시 설명 탐두 12"}},{"b":"400,000","g":"25,000","en":"Glenmorangie 16 Nectar d'Or (last bottles)","id":"x-s00014","ko":"글렌모렌지 16 넥타 (한정)","section":"whisky:색","photo":"api/photo?id=000000000000000f","about":{"ko":"임시 설명 글렌모렌지 16 넥타 (한정)"}},{"b":"380,000","g":"24,000","en":"Balvenie 14 Caribbean Cask (last bottles)","id":"x-s00015","ko":"발베니 14 캐리비안 (한정)","section":"whisky:색","photo":"api/photo?id=0000000000000010","about":{"ko":"임시 설명 발베니 14 캐리비안 (한정)"}}],"items":{"coke":{"hidden":true},"blantons":{"hidden":true},"ardbeg-10":{"hidden":true},"dewars-12":{"hidden":true},"cheesecake":{"new":false},"dalmore-15":{"hidden":true},"acqua-panna":{"hidden":true},"macallan-18":{"g":"62,000","about":"맛 진한 셰리·오크 / 향 건과일·진저 / 피니시 길고 풍부한 여운 / 강도 ●●●●○ — 18년 숙성의 우아한 셰리, 기념일에 꺼내는 잔"},"makers-mark":{"hidden":true},"lagavulin-16":{"hidden":true},"octomore-16-3":{"g":"77,000","hidden":true},"glendronach-12":{"hidden":true},"glenallachie-15":{"hidden":true},"woodford-reserve":{"hidden":true},"balvenie-14-caribbean":{"hidden":true},"glenmorangie-nectar-dor":{"hidden":true},"glenfarclas-25":{"about":"맛 다크초콜릿·말린 과일 / 향 견과류·오래된 오크 / 피니시 길고 깊은 여운 / 강도 ●●●●○ — 25년 세월이 빚은 실크 같은 셰리, 천천히 음미할 잔"},"aberlour-abunadh":{"about":"맛 진한 셰리·시나몬 / 향 다크초콜릿·오렌지 / 피니시 강하고 긴 스파이스 / 강도 ●●●●● — 물 한 방울 없이 60도대 원액 그대로 즐기는 진한 셰리"}}};
async function sherryLeftovers(browser, base) {
  console.log('\n■ 셰리 개편 전에 관리 화면에 먼저 올려 둔 메뉴 (12/14 실제 저장)');
  LIVE = { v: 21, at: new Date().toISOString(), data: JSON.parse(JSON.stringify(SHERRY_V21)) }; ADMIN_POSTS.length = 0;
  const sb = { window: {} };
  require('vm').runInNewContext(fs.readFileSync(path.join(PUBLIC, 'data.js'), 'utf8'), sb);
  const M = sb.window.DS_DATA.menu, DET = sb.window.DS_DATA.details;
  const names = [].concat(...M.whisky.map((w) => w.items), M.final.items).map((it) => it.ko);
  const noStrength = [].concat(...M.whisky.map((w) => w.items)).filter((it) => !/^[●○]{5}$/.test((DET[it.id] || {}).strength || '')).map((it) => it.ko);
  check(noStrength.length === 0, 'data.js: 죄별 셰리 14병 모두 강도(●●○○○) 있음', noStrength);
  const limited = M.final.items.map((it) => it.ko);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  const g = await ctx.newPage();
  const photoHits = [];
  g.on('request', (r) => { if (/\/api\/photo/.test(r.url())) photoHits.push(r.url()); });
  await g.goto(base + '#menu', { waitUntil: 'networkidle' });
  await g.waitForSelector('#dsMenu.open', { timeout: 5000 });
  const t = await g.evaluate(() => {
    const groups = [...document.querySelectorAll('#dsMenu .ds-group')].map((gr) => ({ head: gr.querySelector('.ds-group-head').textContent,
      rows: [...gr.querySelectorAll('.ds-row-name')].map((n) => n.childNodes[0].textContent.trim()) }));
    return { groups, whisky: [].concat(...groups.filter((x) => x.rows.length).map((x) => x.rows)) };
  });
  const all = [].concat(...t.groups.map((x) => x.rows));
  const counts = names.map((n) => all.filter((r) => r === n).length);
  const lim = t.groups.find((x) => /^Limited/.test(x.head)) || { rows: [] };
  check(counts.every((c) => c === 1) && names.length === 18, '손님 메뉴판: 위스키 18병이 한 번씩 (글렌알라키 15 포함)', names.filter((n, i) => counts[i] !== 1));
  check(JSON.stringify(lim.rows) === JSON.stringify(limited), '한정 네 병은 한정 칸에', lim);
  check(photoHits.length === 0, '합친 새 메뉴 칸의 사진은 부르지 않음 (data.js 병 사진)', photoHits);
  await g.click('#dsMenu button[data-id="glendronach-12-sherry"]');
  await g.waitForSelector('#dsItem.open', { timeout: 3000 });
  const gd = await g.evaluate(() => ({ about: (document.querySelector('#dsItem .ds-about') || {}).textContent || '',
    notes: [...document.querySelectorAll('#dsItem .ds-notes dd')].map((x) => x.textContent) }));
  check(gd.notes.includes('●●●○○') && gd.about === '꾸덕한 셰리 본연의 깊이가 당기는 두 번째 잔', '글렌드로낙 12: 강도 ●●●○○ · 개편 설명', gd);
  await g.goBack(); await g.waitForTimeout(300);
  await g.click('#dsMenu button[data-id="macallan-18"]');
  await g.waitForSelector('#dsItem.open', { timeout: 3000 });
  const d = await g.evaluate(() => ({ about: (document.querySelector('#dsItem .ds-about') || {}).textContent || '',
    notes: [...document.querySelectorAll('#dsItem .ds-notes dd')].map((x) => x.textContent), price: [...document.querySelectorAll('#dsItem .ds-prices b')].map((x) => x.textContent) }));
  check(d.about === '18년 숙성의 우아한 셰리, 기념일에 꺼내는 잔' && d.notes.includes('●●●●○') && d.price[0] === '62,000원', '맥캘란 18: 임시로 적어 둔 "맛 … / 향 …" 대신 원래 칸 (같은 말 두 번 X)', d);
  await ctx.close();
  // 1층 배너 사이트
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' });
  await c.route(PROMO_BASE + '**', async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/api/track') return route.fulfill({ status: 204, body: '' });
    if (u.pathname === '/api/menu') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(LIVE) });
    const file = path.join(PUBLIC, decodeURIComponent(u.pathname));
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  const pr = await c.newPage();
  await pr.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
  await pr.waitForTimeout(600);
  const pw = await pr.evaluate(() => [...document.querySelectorAll('#cat-whisky .lb-item')].map((b) => b.textContent));
  const pcounts = names.map((n) => pw.filter((x) => x.replace(/\s+/g, '').indexOf(n.replace(/\s+/g, '')) >= 0).length);
  check(pw.length === 18 && pcounts.every((n) => n >= 1), '배너 사이트: 위스키 18병 (겹친 칸 없이, 글렌알라키 15 포함)', { n: pw.length, missing: names.filter((n, i) => !pcounts[i]) });
  await c.close();
  // 관리 화면: 들어가면 합쳐 두고, 저장 한 번으로 정리
  const a = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  const page = await a.newPage();
  page.on('dialog', (x) => x.accept());
  await page.goto(base + 'admin.html', { waitUntil: 'networkidle' });
  await page.fill('#pw', ADMIN_KEY); await page.click('#login button');
  await page.waitForSelector('#editor:not([hidden])', { timeout: 5000 });
  const first = await page.evaluate(() => ({ bar: document.getElementById('barMsg').textContent, save: !document.getElementById('save').disabled,
    added: [...document.querySelectorAll('.card.is-added [data-f="ko"]')].map((i) => i.value),
    hidden: [...document.querySelectorAll('.card.row.is-hidden')].map((x) => x.getAttribute('data-id')) }));
  check(/겹치던 칸 18개를 하나로 합쳤어요/.test(first.bar) && first.save && JSON.stringify(first.added) === '["논알콜 하이볼"]' && first.hidden.length === 0,
    '관리 화면: 겹친 새 메뉴 15칸 + 설명 3칸을 합치고 저장 안내, 숨김 풀림', first);
  await page.click('#save');
  await page.waitForFunction(() => /저장했어요/.test(document.getElementById('barMsg').textContent), null, { timeout: 5000 }).catch(() => {});
  const saved = (ADMIN_POSTS.filter((p) => p.action === 'save').pop() || {}).data || {};
  check(JSON.stringify(saved.extra && saved.extra.map((x) => x.ko)) === '["논알콜 하이볼"]' && JSON.stringify(saved.items) === JSON.stringify({ cheesecake: { new: false } }) &&
    JSON.stringify(saved.info) === JSON.stringify({ notice: SHERRY_V21.info.notice }), '저장: 논알콜 하이볼 · 치즈케이크 NEW 끔 · 공지만 남음 (영업시간은 이제 data.js 기본값과 같아서 빠짐)', saved);
  await a.close();
  LIVE = { v: 0, at: null, data: null };
}

/* 중국어(간체) · 일본어: 폰 언어가 그 언어면 그 언어로 시작하고, 질문 → 결과 → 시그니처 → 메뉴까지 한글이 남지 않아야 한다 */
const ZH = { name: '中文', ko: '중국어', code: 'zh', locale: 'zh-CN', html: 'zh-Hans', start: '点击开始', title: /七宗罪/, font: /PingFang SC/,
  text: /[\u4e00-\u9fff]/, run: /[\u4e00-\u9fff]{8,}/, sins: '傲慢 嫉妒 暴怒 懒惰 贪婪 暴食 色欲', drink: /之酒$/, won: '16,000韩元', love: '恋爱',
  first: 'PRIDE · 傲慢之酒', bite: /芝士蛋糕/, story: /赫雷斯/ };
const JA = { name: '日本語', ko: '일본어', code: 'ja', locale: 'ja-JP', html: 'ja', start: 'タップしてスタート', title: /七つの大罪/, font: /Hiragino Sans/,
  text: /[\u3040-\u30ff]/, run: /[\u3040-\u30ff\u4e00-\u9fff]{8,}/, sins: '傲慢 嫉妬 憤怒 怠惰 強欲 暴食 色欲', drink: /の酒$/, won: '16,000ウォン', love: '恋愛',
  first: 'PRIDE · 傲慢の酒', bite: /チーズケーキ/, story: /ヘレス/ };
async function cjk(browser, base, C) {
  console.log('\n■ ' + C.name);
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, locale: C.locale });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const cover = await page.evaluate(() => ({ lang: document.documentElement.lang, start: document.getElementById('start').textContent, title: document.title,
    on: (document.querySelector('#dsLang .on') || {}).textContent, font: getComputedStyle(document.body).fontFamily }));
  check(cover.lang === C.html && cover.start === C.start && cover.on === C.name && C.title.test(cover.title), `폰 언어가 ${C.ko}면 ${C.ko}로 시작`, cover);
  check(C.font.test(cover.font) && !/Apple SD Gothic/.test(cover.font), `${C.ko} 글꼴을 먼저 찾음 (한글 글꼴이 섞이지 않게)`, cover.font);
  await shot(page, C.code + '-cover');
  await page.click('#start');
  await page.waitForSelector('#quiz.active', { timeout: 8000 });
  await page.waitForFunction(() => !coverTransitionBusy, null, { timeout: 8000 });
  const q = await page.evaluate(() => ({ text: document.getElementById('questionText').textContent, opts: [...document.querySelectorAll('#choices .choice-text')].map((x) => x.textContent),
    wide: [...document.querySelectorAll('#questionText, #choices .choice')].some((e) => e.getBoundingClientRect().right > innerWidth + 1) }));
  check(C.text.test(q.text) && !/[가-힣A-Za-z]{6,}/.test(q.text) && q.opts.length === 4 && q.opts.every((o) => C.text.test(o)) && !q.wide,
    `질문과 선택지가 ${C.ko} · 화면 밖으로 나가지 않음 (띄어쓰기가 없어도 줄이 바뀜)`, q);
  await englishOnly(page, 'en', C.name + ' 질문');
  await shot(page, C.code + '-q1');
  check(await answerAll(page), '7문항 끝까지 → 결과');
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => ({ title: document.getElementById('resultTitle').textContent, k: calculate()[0].k,
    radar: [...document.querySelectorAll('#radarSvg text')].map((t) => t.textContent).join(' ') }));
  check(C.sins.split(' ').includes(r.title) && r.radar === C.sins, `결과 제목 · 그래프 이름표가 ${C.ko}`, r);
  await englishOnly(page, 'en', C.name + ' 결과');
  await shot(page, C.code + '-result');
  await page.click('#toDesire');
  await page.waitForSelector('#signatureNameReveal.visible', { timeout: 20000 });
  await page.waitForTimeout(700);
  const sig = await page.evaluate(() => ({ en: document.getElementById('signatureNameEn').textContent, name: document.getElementById('signatureNameKo').textContent,
    extra: document.querySelector('.ds-extra').textContent, label: (document.querySelector('#signatureTrait .trait-label') || {}).textContent,
    copy: (document.querySelector('#signatureTrait .trait-copy') || {}).textContent,
    wide: [...document.querySelectorAll('#signatureTrait .trait-copy, .ds-extra p, .ds-extra dd')].some((e) => e.getBoundingClientRect().right > innerWidth + 1) }));
  check(sig.en === SIGNATURE_EN[r.k] && C.drink.test(sig.name) && sig.extra.includes(C.won) && sig.label === C.love && C.run.test(sig.copy || '') && !sig.wide,
    `시그니처: 술 이름 · 가격(${C.won}) · 성향이 ${C.ko} · 넘치지 않음`, sig);
  await englishOnly(page, 'en', C.name + ' 시그니처');
  await shot(page, C.code + '-signature');
  const img = await page.evaluate(async (k) => { const b = await window.DS_makeShareImage(k); const bmp = await createImageBitmap(b); return { size: b.size, w: bmp.width, h: bmp.height }; }, r.k);
  check(img.w === 1080 && img.h === 1920 && img.size > 50000, `결과 이미지 생성 (${C.ko})`, img);
  await page.click('.ds-actions [data-ds="menu"]');
  await page.waitForSelector('#dsMenu.open', { timeout: 3000 });
  await page.waitForTimeout(400);
  const menu = await page.evaluate(() => ({ first: document.querySelector('#dsMenu .ds-sig .ds-row-name').childNodes[0].textContent.trim(),
    whisky: (document.querySelector('#dsMenu button[data-id="macallan-18"] .ds-row-name') || {}).textContent,
    bite: (document.querySelector('#dsMenu button[data-id="cheesecake"] .ds-row-name') || {}).textContent }));
  check(menu.first === C.first && /^Macallan 18 Sherry/.test(menu.whisky || '') && C.bite.test(menu.bite || '') && /Cheesecake/.test(menu.bite || ''),
    `메뉴판: 일곱 잔은 ${C.first}, 위스키는 병에 적힌 영어 이름, 안주는 ${C.ko} + 영어`, menu);
  await page.evaluate(async () => { const m = document.getElementById('dsMenu'); for (let y = 0; y <= m.scrollHeight; y += 300) { m.scrollTop = y; await new Promise((r) => setTimeout(r, 30)); } m.scrollTop = 0; });
  await englishOnly(page, 'en', C.name + ' 메뉴판');
  await page.click('#dsMenu button[data-id="macallan-18"]');
  await page.waitForSelector('#dsItem.open', { timeout: 3000 });
  await page.click('#dsItem [data-ds="more"]');
  await page.waitForSelector('#dsItem .ds-story .ds-layers li', { timeout: 5000 });
  await page.waitForTimeout(400);
  const story = await page.evaluate(() => document.querySelector('#dsItem .ds-story').textContent);
  check(C.story.test(story) && story.length > 100, `술 이야기도 ${C.ko}`, story.slice(0, 60));
  await englishOnly(page, 'en', C.name + ' 메뉴 상세 · 이야기');
  await shot(page, C.code + '-menu-item');
  // 고른 언어는 다음에 열어도 그대로 (폰 언어보다 먼저)
  const page2 = await ctx.newPage();
  await page2.goto(base, { waitUntil: 'networkidle' });
  await page2.click('#dsLang [data-lang="ko"]');
  await page2.reload({ waitUntil: 'networkidle' });
  check(await page2.evaluate(() => document.documentElement.lang) === 'ko' && await page2.textContent('#start') === '클릭해주세요', `손님이 고른 언어를 기억함 (${C.ko} 폰에서 한국어를 고르면 다음에도 한국어)`);
  check(errors.length === 0, `${C.ko} 화면 스크립트 오류 · 404 없음`, errors);
  await ctx.close();
}

/* 사장님이 /admin 의 "가게 정보"에서 바꾼 영업 요일 · 시간 · 공지 · 연락처가 배너 사이트에 나오는지 */
async function shopInfo(browser, base) {
  console.log('\n■ 가게 정보 고치기 (/admin → 1층 배너 사이트)');
  LIVE = { v: 0, at: null, data: null }; ADMIN_POSTS.length = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  await page.goto(base + 'admin.html', { waitUntil: 'networkidle' });
  await page.fill('#pw', ADMIN_KEY); await page.click('#login button');
  await page.waitForSelector('#editor:not([hidden])', { timeout: 5000 });
  page.on('dialog', (d) => d.accept());   // 시간대 지우기 확인 창
  const groups = () => page.evaluate(() => [...document.querySelectorAll('#sec-info .hgroup')].map((g) => ({
    days: [...g.querySelectorAll('input[data-day]:checked')].map((x) => x.dataset.day).join(''),
    other: [...g.querySelectorAll('label.tg.is-other input')].map((x) => x.dataset.day).join(''),
    open: g.querySelector('[data-hf="open"]').value, close: g.querySelector('[data-hf="close"]').value, last: g.querySelector('[data-hf="last"]').value })));
  const first = await page.evaluate(() => ({
    phone: document.querySelector('[data-i="phone"]').value, preview: document.getElementById('hoursPreview').textContent,
    jump: [...document.querySelectorAll('#jump a')].map((a) => a.textContent).join(' '), saveOff: document.getElementById('save').disabled,
    dels: document.querySelectorAll('#sec-info [data-act="hdel"]').length, add: !!document.querySelector('#sec-info [data-act="hadd"]'),
    clipped: [...document.querySelectorAll('#sec-info input, #sec-info button')].some((i) => i.getBoundingClientRect().right > innerWidth)
  }));
  const g0 = await groups();
  // 기본값(2026-12-14): 화–목 19:30–01:00 LO 00:30 · 금 19:30–02:00 LO 01:00 · 토 18:00–02:00 LO 01:00 · 일 18:00–01:00 LO 00:30 · 월 휴무
  check(JSON.stringify(g0) === JSON.stringify([{ days: '234', other: '560', open: '19:30', close: '01:00', last: '00:30' }, { days: '5', other: '23460', open: '19:30', close: '02:00', last: '01:00' },
    { days: '6', other: '23450', open: '18:00', close: '02:00', last: '01:00' }, { days: '0', other: '23456', open: '18:00', close: '01:00', last: '00:30' }]) &&
    first.phone === '0507-1304-6522' && first.saveOff && first.dels === 4 && first.add && !first.clipped,
    '가게 정보 칸에 지금 값: 화–목 · 금 · 토 · 일 네 시간대 · 전화 (화면 밖으로 나가는 칸 없음)', [g0, first]);
  check(first.preview === '손님 화면: 화–목 19:30 – 01:00 (라스트오더 00:30) / 금 19:30 – 02:00 (라스트오더 01:00) / 토 18:00 – 02:00 (라스트오더 01:00) / 일 18:00 – 01:00 (라스트오더 00:30) · 매주 월요일 휴무' &&
    first.jump === '가게 정보 시그니처 위스키 칵테일 안주 음료', '손님 화면 미리보기 · 위쪽 바로가기', first);
  const adminText = await page.evaluate(() => document.getElementById('editor').innerText);
  check(!/[぀-ヿ一-鿿]/.test(adminText) && !/English|中文|日本語/.test(adminText), '관리 페이지는 한국어만 (외국어 입력 칸 없음)', (adminText.match(/.{0,20}(English|中文|日本語|[぀-ヿ一-鿿]).{0,20}/) || [])[0]);
  // 잘못 넣으면 저장하지 않고 어느 시간대인지 알려 준다
  await page.fill('[data-h="1"][data-hf="last"]', '10:00');
  await page.click('#save'); await page.waitForTimeout(250);
  check(/^시간대 2: 라스트오더는/.test(await page.textContent('#barMsg')) && !ADMIN_POSTS.some((p) => p.action === 'save'), '라스트오더가 영업시간 밖이면 저장하지 않고 어느 시간대인지 알려 줌', await page.textContent('#barMsg'));
  await page.fill('[data-h="1"][data-hf="last"]', '01:00');
  // 한 요일은 한 시간대에만: 시간대 1 에서 금요일을 누르면 시간대 2 에서 빠져 이리로 온다 (다시 누르면 되돌릴 수 있다)
  await page.click('#sec-info label.tg:has(input[data-h="0"][data-day="5"])');
  const moved = await groups();
  check(moved[0].days === '2345' && moved[1].days === '' && moved[1].other === '234560', '다른 시간대의 요일을 누르면 이 시간대로 옮겨 옴 (저쪽에는 점선으로 표시)', moved);
  await page.click('#sec-info label.tg:has(input[data-h="1"][data-day="5"])');
  check((await groups())[1].days === '5' && (await groups())[0].days === '234', '되돌리기: 시간대 2 에서 다시 누르면 금요일이 돌아감', await groups());
  // 시간대 추가 → 요일이 비어 있으면 알려 줌 → 지우기
  await page.click('#sec-info [data-act="hadd"]');
  const five = await groups();
  check(five.length === 5 && five[4].days === '' && five[4].open === '18:00' && five[4].last === '00:30' && /^시간대 5: 요일을 골라/.test(await page.textContent('#hoursPreview')),
    '시간대 추가: 시간은 위 시간대를 가져오고, 요일을 고르기 전엔 미리보기에 알림', [five, await page.textContent('#hoursPreview')]);
  await page.click('#sec-info [data-act="hdel"][data-h="4"]');
  check((await groups()).length === 4, '시간대 지우기');
  // 월–금 19:00–03:00 (라스트오더 02:30) / 토 18:00–02:00 (라스트오더 01:00) · 일요일 휴무, 공지, 전화 비움
  await page.click('#sec-info [data-act="hdel"][data-h="3"]');                   // 일요일 시간대를 지우면 일요일은 쉬는 날
  await page.click('#sec-info label.tg:has(input[data-h="0"][data-day="1"])');  // 월요일 영업
  await page.click('#sec-info label.tg:has(input[data-h="0"][data-day="5"])');  // 금요일을 시간대 1 로 → 시간대 2 가 비면
  await page.click('#sec-info [data-act="hdel"][data-h="1"]');                   //   그 시간대를 지운다
  await page.fill('[data-h="0"][data-hf="open"]', '19:00'); await page.fill('[data-h="0"][data-hf="close"]', '03:00'); await page.fill('[data-h="0"][data-hf="last"]', '02:30');
  await page.fill('[data-i="noticeKo"]', '12/25 휴무');
  await page.fill('[data-i="phone"]', '');
  await page.fill('[data-i="instagram"]', 'https://www.instagram.com/deadlysins.5f/?hl=ko');
  check(await page.textContent('#hoursPreview') === '손님 화면: 월–금 19:00 – 03:00 (라스트오더 02:30) / 토 18:00 – 02:00 (라스트오더 01:00) · 매주 일요일 휴무',
    '바꾸는 대로 미리보기가 바뀜 (라스트오더가 시간대마다 다르면 줄마다)', await page.textContent('#hoursPreview'));
  await page.click('#save');
  await page.waitForFunction(() => /저장했어요/.test(document.getElementById('barMsg').textContent), null, { timeout: 5000 }).catch(() => {});
  const saved = (ADMIN_POSTS.filter((p) => p.action === 'save').pop() || {}).data || {};
  check(JSON.stringify(saved.info) === JSON.stringify({ hours: [{ days: [1, 2, 3, 4, 5], open: '19:00', close: '03:00', last: '02:30' }, { days: [6], open: '18:00', close: '02:00', last: '01:00' }],
    notice: { ko: '12/25 휴무' }, phone: '', instagram: 'deadlysins.5f' }),
    '저장: 바뀐 것만 (시간대 두 줄 · 공지 · 비운 전화 · 인스타 주소에서 아이디만)', saved.info);
  const after = await groups();
  check(after.length === 2 && after[0].days === '12345' && after[1].days === '6', '저장 뒤 다시 그려도 시간대 그대로', after);
  check(errors.length === 0, '관리 화면 스크립트 오류 없음', errors);
  await ctx.close();
  // 배너 사이트: 한국어 · 영어 · 중국어 · 일본어
  const see = async (locale, when) => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale });
    await c.route(PROMO_BASE + '**', async (route) => {
      const u = new URL(route.request().url());
      if (u.pathname === '/api/track') return route.fulfill({ status: 204, body: '' });
      if (u.pathname === '/api/menu') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(LIVE) });
      const file = path.join(PUBLIC, decodeURIComponent(u.pathname));
      if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
    });
    const p = await c.newPage();
    await p.clock.setFixedTime(new Date(when));
    await p.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
    await p.waitForFunction(() => !!document.querySelector('.lb-notice'), null, { timeout: 5000 }).catch(() => {});
    const r = await p.evaluate(() => ({ info: document.querySelector('.lb-info').innerText.replace(/\s+/g, ' '), notice: (document.querySelector('.lb-notice') || {}).textContent,
      phone: !!document.querySelector('.lb-info [data-act="phone"]'), ig: (document.querySelector('[data-act="instagram"]') || {}).href, ways: document.querySelectorAll('[data-act="rental"]').length }));
    await c.close();
    return r;
  };
  const ko = await see('ko-KR', '2026-11-22T12:00:00Z');   // 일요일 21:00 (한국) — 이제 쉬는 날
  check(/월–금 19:00 – 03:00 라스트오더 02:30 토 18:00 – 02:00 라스트오더 01:00 매주 일요일 휴무/.test(ko.info) && ko.notice === '12/25 휴무' && /오늘은 쉬어요 · 내일 오후 7시 오픈/.test(ko.info),
    '배너 사이트(한국어): 시간대 두 줄 · 줄마다 라스트오더 · 쉬는 요일 안내 · 공지 · 영업 상태', ko);
  check(!ko.phone && ko.ig === 'https://www.instagram.com/deadlysins.5f/' && ko.ways === 2, '비운 전화는 빠지고(대관 문의 버튼도 2개), 인스타 아이디가 바뀜', ko);
  const en = await see('en-US', '2026-11-23T12:00:00Z');   // 월요일 21:00 — 이제 영업하는 날
  check(/Mon–Fri 19:00 – 03:00 Last order 02:30 Sat 18:00 – 02:00 Last order 01:00 Closed on Sundays/.test(en.info) && /Open now · until 03:00/.test(en.info) && en.notice === '12/25 휴무',
    '배너 사이트(영어): Mon–Fri · Sat · Closed on Sundays · 영어 공지가 없으면 한국어 공지', en);
  const zh = await see('zh-CN', '2026-11-23T12:00:00Z');
  check(/周一–周五 19:00 – 03:00 最后点单 02:30 周六 18:00 – 02:00 最后点单 01:00 每周日休息/.test(zh.info) && /营业中 · 至 03:00/.test(zh.info), '배너 사이트(중국어): 周一–周五 · 周六 · 每周日休息', zh);
  const ja = await see('ja-JP', '2026-11-23T12:00:00Z');
  check(/月–金 19:00 – 03:00 ラストオーダー 02:30 土 18:00 – 02:00 ラストオーダー 01:00 毎週日曜定休/.test(ja.info) && /営業中 · 03:00まで/.test(ja.info), '배너 사이트(일본어): 月–金 · 土 · 毎週日曜定休', ja);
  // 예전에 한 줄짜리 꼴로 저장한 가게 정보도 그대로 읽힌다
  LIVE = { v: 1, at: new Date().toISOString(), data: { info: { hours: { days: [0, 2, 3, 4, 5, 6], open: '20:00', close: '02:00', last: '01:30' }, notice: { ko: '공지' } } } };
  const old = await see('ko-KR', '2026-11-23T12:00:00Z');
  check(/화–일 20:00 – 02:00 라스트오더 01:30 · 매주 월요일 휴무/.test(old.info), '예전 꼴(한 줄짜리)로 저장된 영업시간도 읽음', old.info);
  LIVE = { v: 0, at: null, data: null };
}

/* 1층 배너 QR 홍보 사이트 (promo/). 실제로는 다른 주소에서 설문 사이트의 data.js · 그림 · API 를 읽으므로,
   그 주소(PROMO_BASE)로 가는 요청을 로컬 public/ 과 로컬 기록으로 돌려서 검사한다. */
const PROMO_BASE = 'https://deadly-sins-mu.vercel.app/';
async function promoSite(browser, base) {
  console.log('\n■ 1층 배너 홍보 사이트 (promo/)');
  BEACONS.length = 0;
  const open = async (dataPatch, at) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', isMobile: true, hasTouch: true });
    await ctx.route(PROMO_BASE + '**', async (route) => {
      const req = route.request(), u = new URL(req.url());
      if (u.pathname === '/api/track') {
        try { BEACONS.push({ body: JSON.parse(req.postData() || '{}') }); } catch (e) { BEACONS.push({ bad: true }); }
        return route.fulfill({ status: 204, body: '' });
      }
      if (u.pathname === '/api/menu') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(LIVE) });
      const file = path.join(PUBLIC, decodeURIComponent(u.pathname));
      if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
      let body = fs.readFileSync(file);
      if (dataPatch && u.pathname === '/data.js') body = dataPatch(body.toString('utf8'));
      return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body });
    });
    const page = await ctx.newPage();
    if (at) await page.clock.setFixedTime(new Date(at));   // 영업 상태는 한국 시간 기준이라 시각을 고정
    return { ctx, page };
  };
  const status = (page) => page.evaluate(() => { const s = document.querySelector('.lb-status'); return s ? (s.classList.contains('is-open') ? '● ' : '○ ') + s.textContent : null; });
  const { ctx, page } = await open(null, '2026-10-27T12:00:00Z');   // 화요일 밤 9시 (한국)
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
  const info = await page.evaluate(() => ({
    hero: [...document.querySelectorAll('.lb-hero *')].map((e) => e.tagName).join(' '),
    concept: Math.round(document.querySelector('#concept h2').getBoundingClientRect().bottom),
    order: [...document.querySelectorAll('.lb-syms span')].map((e) => e.textContent).join(' '),
    sigOrder: [...document.querySelectorAll('#cat-sig .lb-item')].map((e) => e.id.slice(-1)).join(''),
    whiskyOrder: [...new Set([...document.querySelectorAll('#cat-whisky .lb-item-tag')].map((e) => e.textContent))].join(' '),
    cards: document.querySelectorAll('.lb-card').length,
    room: document.querySelectorAll('.lb-room img').length,
    cats: [...document.querySelectorAll('.lb-cats a')].map((a) => a.textContent).join(' '),
    grid: Object.fromEntries([...document.querySelectorAll('.lb-cat')].map((c) => [c.id, c.querySelectorAll('.lb-item').length])),
    noPhoto: [...document.querySelectorAll('.lb-item')].filter((b) => !b.querySelector('.lb-item-img img')).map((b) => b.id),
    // 가격 (2026-12-06 부터 싣는다): 메뉴 칸 이름 아래
    prices: Object.fromEntries(['sig-교', 'ardbeg-uigeadail', 'old-fashioned', 'basil-cheese-mini-pizza', 'coke-zero'].map((id) => [id, (document.querySelector('[id="m-' + id + '"] .lb-item-price') || {}).textContent || null])),
    whiskyKey: (document.querySelector('#cat-whisky .lb-cat-key') || {}).textContent,
    rental: [...document.querySelectorAll('[data-act="rental"]')].map((a) => a.dataset.via + ' ' + a.getAttribute('href')),
    contact: [...document.querySelectorAll('.lb-info [data-act="phone"], .lb-info [data-act="email"]')].map((a) => a.getAttribute('href')),
    credits: document.querySelectorAll('.lb-credits li').length,
    table: !!document.getElementById('table'),
    toQuiz: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => /deadly-sins-mu|^\/|^[a-z-]+\.html/.test(h)),
    info: document.querySelector('.lb-info').textContent,
    maps: [...document.querySelectorAll('.lb-maps a')].map((a) => a.textContent + ' ' + a.getAttribute('href')),
    ig: (document.querySelector('[data-act="instagram"]') || {}).href,
    vh: innerHeight
  }));
  check(info.hero === 'H1 IMG' && info.cards === 7 && info.room === 3, '홍보 사이트: 첫 화면은 표지 그림만 · 일곱 잔 · 바 안 사진', info.hero);
  check(info.concept < info.vh, '첫 화면에서 바로 "오늘 밤, 당신은 어떤 죄를 삼키시겠습니까?"가 보임', info.concept);
  check(info.order === '교만 질투 탐욕 폭식 분노 색욕 나태' && info.sigOrder === '교질탐식분색나' && info.whiskyOrder.startsWith('교만 질투 탐욕 폭식 분노 색욕 나태'),
    '일곱 죄 순서 = 바 안 포스터 벽 (상징 · 시그니처 · 위스키)', [info.order, info.sigOrder, info.whiskyOrder]);
  check(info.cats === '시그니처 위스키 칵테일 안주 음료' && info.grid['cat-sig'] === 7 && info.grid['cat-whisky'] >= 15 && info.grid['cat-bites'] === 4 && info.grid['cat-bev'] === 3 && info.noPhoto.length === 0,
    '메뉴: 종류 칸 다섯 + 종류별 사진 격자 (모든 칸에 사진)', info.grid);
  check(info.prices['sig-교'] === '16,000원' && /^G \d{1,3}(,\d{3})* · B \d{1,3}(,\d{3})*$/.test(info.prices['ardbeg-uigeadail'] || '') && info.prices['old-fashioned'] === '22,000원' &&
    info.prices['basil-cheese-mini-pizza'] === '8,000원' && /^\d{1,3}(,\d{3})*원$/.test(info.prices['coke-zero'] || '') && /^G · 글라스 \| B · 보틀 · 강도는 5단계/.test(info.whiskyKey || ''),
    '메뉴 칸마다 가격: 시그니처 16,000원 · 위스키 G/B (G · 글라스 | B · 보틀 안내) · 칵테일 · 안주 · 음료', [info.prices, info.whiskyKey]);
  check(info.credits >= 3, '공용 사진 출처는 메뉴 맨 아래 접어 둠', info.credits);
  check(info.table && info.toQuiz.length === 0, '설문 사이트로 가는 링크 없음 (테이블 질문은 예고만)', info.toQuiz);
  check(['백제고분로41길 42-20', '잠실역 2·8호선 10번 출구', '엘리베이터', '주차', '화–목 19:30 – 01:00 라스트오더 00:30', '금 19:30 – 02:00 라스트오더 01:00', '토 18:00 – 02:00 라스트오더 01:00', '일 18:00 – 01:00 라스트오더 00:30', '매주 월요일 휴무', '@deadlysins.bar', 'deadly_sins@naver.com', '커버차지 없음', '대관 문의 환영']
    .every((w) => info.info.includes(w)), '오시는 길: 주소 · 역 · 엘리베이터 · 주차 · 영업시간 · 인스타 · 메일 · 커버차지 없음 · 대관 문의', info.info);
  // 전화는 data.js 에 번호가 있을 때만 (가상번호를 받기 전엔 비어 있음 — 아래에서 번호를 넣어 따로 확인)
  const tel = await page.evaluate(() => (window.DS_DATA.promo.phone ? 'tel:' + window.DS_DATA.promo.phone.replace(/[^\d+]/g, '') : ''));
  check(info.contact.join(' ') === [tel, 'mailto:deadly_sins@naver.com'].filter(Boolean).join(' '), '문의: 메일은 메일 앱으로 (번호가 있으면 누르면 바로 전화)', info.contact);
  check(info.rental.join(' | ') === ['ig https://www.instagram.com/deadlysins.bar/', tel && 'phone ' + tel, 'email mailto:deadly_sins@naver.com'].filter(Boolean).join(' | '),
    '바 안 사진 아래 "대관 문의 환영": 인스타 DM · (전화) · 메일', info.rental);
  check(info.maps.length === 2 && /네이버 지도.*naver\.me/.test(info.maps[0]) && /카카오맵.*kko\.to/.test(info.maps[1]) && info.ig === 'https://www.instagram.com/deadlysins.bar/',
    '지도 버튼 둘(네이버 · 카카오) · 인스타 링크', info.maps.concat(info.ig));
  check(await status(page) === '● 지금 영업 중 · 새벽 1시까지', '화요일 밤 9시: 오시는 길의 영업시간에 "지금 영업 중" (화–목은 새벽 1시까지)', await status(page));
  check(BEACONS.some((x) => x.body && x.body.type === 'visit' && x.body.act === 'open' && x.body.from === 'promo'), '들어오면 방문 기록 (설문 사이트의 기록 API 로)');

  const dockY = () => page.evaluate(() => new DOMMatrixReadOnly(getComputedStyle(document.getElementById('lbDock')).transform).m42);
  const y0 = await dockY();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(700);
  check(y0 > 10 && Math.abs(await dockY()) < 1, '첫 화면을 지나면 아래 바로가기 막대가 올라옴', y0);
  await page.click('.lb-dock-way');
  await page.waitForTimeout(1200);
  const wayTop = await page.evaluate(() => Math.round(document.getElementById('way').getBoundingClientRect().top));
  check(wayTop >= -5 && wayTop < 300, '아래 막대 "오시는 길" → 오시는 길로', wayTop);
  // 메뉴 종류 칸 → 그 종류로, 칸은 위에 붙어 있고 불이 옮겨감
  await page.click('.lb-dock-menu');
  await page.waitForTimeout(1200);
  await page.click('.lb-cats a[href="#cat-bites"]');
  await page.waitForTimeout(1400);
  const cat = await page.evaluate(() => ({
    top: Math.round(document.getElementById('cat-bites').getBoundingClientRect().top),
    chips: Math.round(document.querySelector('.lb-cats').getBoundingClientRect().top),
    on: (document.querySelector('.lb-cats a.on') || {}).textContent
  }));
  check(cat.top >= 0 && cat.top < 160 && Math.abs(cat.chips) < 2 && cat.on === '안주', '종류 칸 "안주" → 안주로 내려가고, 칸은 화면 위에 붙어 불이 옮겨감', cat);
  check(await page.evaluate(() => document.querySelector('.lb-top').classList.contains('hide')), '스크롤하면 위의 MENU · EN 은 숨김 (글자를 가리지 않게)');
  // 사진을 누르면 설명 판, 뒤로 가기 · 바깥 · ✕ 로 닫힘
  await page.click('#m-dalmore-15');
  await page.waitForTimeout(700);
  const sh = await page.evaluate(() => {
    const el = document.querySelector('.lb-sheet');
    const r = el.querySelector('.lb-sheet-panel').getBoundingClientRect();
    return { open: !el.hidden && el.classList.contains('open'), inView: r.top >= 0 && r.top < innerHeight / 2, text: el.innerText, lock: document.documentElement.classList.contains('lb-lock') };
  });
  const dalPrices = await page.evaluate(() => [...document.querySelectorAll('.lb-sheet-prices div')].map((d) => d.innerText.replace(/\s+/g, ' ')));
  check(sh.open && sh.inView && sh.lock && /달모어 15/.test(sh.text) && /하이랜드/.test(sh.text) && /캐스크/.test(sh.text) &&
    dalPrices.length === 2 && /^글라스 \d{1,3}(,\d{3})*원$/.test(dalPrices[0]) && /^보틀 \d{1,3}(,\d{3})*원$/.test(dalPrices[1]),
    '사진을 누르면 아래에서 설명 판 (산지 · 도수 · 향 · 맛 · 글라스/보틀 가격)', [sh.text.slice(0, 120), dalPrices]);
  check(BEACONS.some((x) => x.body && x.body.act === 'item' && x.body.id === 'dalmore-15'), '어떤 메뉴를 열었는지 기록');
  await page.goBack();
  await page.waitForTimeout(600);
  check(await page.evaluate(() => document.querySelector('.lb-sheet').hidden && !document.documentElement.classList.contains('lb-lock')), '폰의 "뒤로"로 설명 판이 닫힘 (사이트를 떠나지 않음)', page.url());
  await page.click('#m-sig-교');
  await page.waitForTimeout(700);
  const sig = await page.evaluate(() => document.querySelector('.lb-sheet').innerText);
  check(/교만의 술/.test(sig) && /깊고 우아한/.test(sig) && /강도/.test(sig) && /글라스\s+16,000원/.test(sig), '시그니처: 이름 · 스타일 · 설명 · 향/맛/강도 · 가격', sig.slice(0, 200));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  await page.click('#m-cheesecake');
  await page.waitForTimeout(600);
  await page.mouse.click(195, 30);   // 판 바깥 (어두운 곳)
  await page.waitForTimeout(600);
  const closed = await page.evaluate(() => ({ hidden: document.querySelector('.lb-sheet').hidden, url: location.pathname }));
  check(closed.hidden && /promo/.test(closed.url), 'Esc · 바깥을 눌러도 닫힘', closed);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500);
  // 메뉴 종류 칸: 한국어 다섯 칸은 한 줄에 다 들어오고(옆으로 밀 것이 없음), 영어는 넘치더라도 끝까지 밀면 마지막 칸이 온전히 보인다
  const tabs = () => page.evaluate(() => { const n = document.querySelector('.lb-cats'), a = [...n.querySelectorAll('a')];
    const over = n.scrollWidth - n.clientWidth; n.scrollLeft = 99999;
    const r = { over, n: a.length, gap: Math.round(n.getBoundingClientRect().right - a[a.length - 1].getBoundingClientRect().right) }; n.scrollLeft = 0; return r; });
  const tabsKo = await tabs();
  check(tabsKo.n === 5 && tabsKo.over === 0, '메뉴 종류 다섯 칸이 한 줄에 다 들어옴 (한국어)', tabsKo);
  await page.click('#lbLang [data-lang="en"]');
  check(/which sin/i.test(await page.textContent('#concept h2')), '영어 전환');
  const tabsEn = await tabs();
  check(tabsEn.n === 5 && tabsEn.gap >= 12, '영어: 칸을 끝까지 밀면 마지막 칸이 가려지지 않음', tabsEn);
  await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await page.waitForTimeout(300);
  const promoKo = await leftoverKorean(page, '#lbLang');
  check(promoKo.length === 0, '영어 화면에 한글이 남지 않음 (배너 사이트 전체)', promoKo.slice(0, 6));
  const promoEn = await page.evaluate(() => ({
    card: [...document.querySelectorAll('.lb-card')].slice(0, 1).map((c) => [c.querySelector('.lb-card-sin').textContent.trim(), c.querySelector('h3').textContent.trim()])[0],
    heads: [...document.querySelectorAll('.lb-cat h3')].map((h) => h.textContent.trim()),
    floor: document.querySelector('#way h2').textContent
  }));
  check(promoEn.card[0] !== promoEn.card[1] && promoEn.heads.every((h) => !/^(\w+)\s*\1$/i.test(h)) && /5th floor/.test(promoEn.floor),
    '영어 배너 사이트: 같은 말이 두 번 적히지 않음 · 층수 표기(5th)', promoEn);
  check(/Closed on Mondays/.test(await page.textContent('.lb-info')), '영어: 쉬는 요일 안내가 영업 요일에서 자동으로 (Closed on Mondays)');
  check(await page.evaluate(() => (document.querySelector('[id="m-sig-교"] .lb-item-price') || {}).textContent) === '16,000 KRW' &&
    /^G · glass \| B · bottle · Intensity is a 5-point scale/.test(await page.evaluate(() => (document.querySelector('#cat-whisky .lb-cat-key') || {}).textContent) || ''), '영어: 가격 16,000 KRW · G · glass | B · bottle · 강도 안내');
  // 중국어
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.click('#lbLang [data-lang="zh"]');
  await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await page.waitForTimeout(300);
  const promoZh = await page.evaluate(() => ({
    price: (document.querySelector('[id="m-sig-교"] .lb-item-price') || {}).textContent, lang: document.documentElement.lang, title: document.querySelector('#concept h2').textContent, info: document.querySelector('.lb-info').textContent,
    card: document.querySelector('.lb-card .lb-card-ko').textContent, wide: document.documentElement.scrollWidth > innerWidth + 1,
    tabs: (() => { const n = document.querySelector('.lb-cats'); return n.scrollWidth - n.clientWidth; })()
  }));
  check(promoZh.lang === 'zh-Hans' && /哪一种罪/.test(promoZh.title) && /每周一休息/.test(promoZh.info) && /周二–周四 19:30 – 01:00 最后点单 00:30周五 19:30 – 02:00 最后点单 01:00周六 18:00 – 02:00 最后点单 01:00周日 18:00 – 01:00 最后点单 00:30每周一休息/.test(promoZh.info) && promoZh.card === '傲慢之酒' && !promoZh.wide && promoZh.tabs === 0 && promoZh.price === '16,000韩元',
    '중국어 전환: 제목 · 술 이름(傲慢之酒) · 영업 안내(每周一休息) · 가격(16,000韩元), 옆으로 넘치지 않음', promoZh);
  const promoZhKo = await leftoverKorean(page, '#lbLang');
  check(promoZhKo.length === 0, '중국어 화면에 한글이 남지 않음 (배너 사이트 전체)', promoZhKo.slice(0, 6));
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  // 일본어
  await page.click('#lbLang [data-lang="ja"]');
  await page.evaluate(async () => { for (let y = 0; y <= document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await page.waitForTimeout(300);
  const promoJa = await page.evaluate(() => {
    const n = document.querySelector('.lb-cats'), a = [...n.querySelectorAll('a')]; n.scrollLeft = 99999;
    const gap = Math.round(n.getBoundingClientRect().right - a[a.length - 1].getBoundingClientRect().right); n.scrollLeft = 0;
    return { lang: document.documentElement.lang, title: document.querySelector('#concept h2').textContent, info: document.querySelector('.lb-info').textContent,
      card: document.querySelector('.lb-card .lb-card-ko').textContent, wide: document.documentElement.scrollWidth > innerWidth + 1, gap,
      price: (document.querySelector('[id="m-sig-교"] .lb-item-price') || {}).textContent };
  });
  check(promoJa.lang === 'ja' && /どの罪/.test(promoJa.title) && /毎週月曜定休/.test(promoJa.info) && /火–木 19:30 – 01:00 ラストオーダー 00:30金 19:30 – 02:00 ラストオーダー 01:00土 18:00 – 02:00 ラストオーダー 01:00日 18:00 – 01:00 ラストオーダー 00:30毎週月曜定休/.test(promoJa.info) && promoJa.card === '傲慢の酒' && !promoJa.wide && promoJa.gap >= 12 && promoJa.price === '16,000ウォン',
    '일본어 전환: 제목 · 술 이름(傲慢の酒) · 영업 안내(毎週月曜定休) · 가격(16,000ウォン), 옆으로 넘치지 않음 · 메뉴 칸 끝까지 보임', promoJa);
  const promoJaKo = await leftoverKorean(page, '#lbLang');
  check(promoJaKo.length === 0, '일본어 화면에 한글이 남지 않음 (배너 사이트 전체)', promoJaKo.slice(0, 6));
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.click('#lbLang [data-lang="ko"]');
  check(await page.evaluate(() => document.documentElement.lang) === 'ko', '다시 한국어로');
  check(errors.length === 0, '홍보 사이트 스크립트 오류 · 404 없음', errors);
  await ctx.close();

  // 시각마다 첫 화면의 영업 상태 (화–목 19:30–01:00 LO 00:30 · 금 19:30–02:00 LO 01:00 · 토 18:00–02:00 LO 01:00 · 일 18:00–01:00 LO 00:30 · 월 휴무 · 한국 시간)
  const WHEN = [
    ['2026-10-27T06:00:00Z', '○ 오늘 오후 7시 30분 오픈', '화요일 오후 3시'],
    ['2026-10-27T15:00:00Z', '● 지금 영업 중 · 새벽 1시까지', '화요일 영업 중 자정'],
    ['2026-10-27T15:45:00Z', '○ 오늘 주문은 마감됐어요', '화요일 영업 중 새벽 0:45 (라스트오더 00:30 지남)'],
    ['2026-10-27T16:30:00Z', '○ 오늘 오후 7시 30분 오픈', '수요일 새벽 1:30 (화요일 영업이 1시에 끝난 뒤)'],
    ['2026-10-30T16:30:00Z', '○ 오늘 주문은 마감됐어요', '토요일 새벽 1:30 (금요일 영업 중, 라스트오더 01:00 지남)'],
    ['2026-10-31T06:00:00Z', '○ 오늘 오후 6시 오픈', '토요일 오후 3시 (토 · 일은 6시)'],
    ['2026-10-25T15:00:00Z', '● 지금 영업 중 · 새벽 1시까지', '월요일 자정 (일요일 영업이 이어짐)'],
    ['2026-10-26T06:00:00Z', '○ 오늘은 쉬어요 · 내일 오후 7시 30분 오픈', '월요일 오후 3시 (휴무)']
  ];
  for (const [at, want, what] of WHEN) {
    const o = await open(null, at);
    await o.page.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
    const got = await status(o.page);
    check(got === want, '영업 상태 · ' + what + ' → ' + want.slice(2), got);
    await o.ctx.close();
  }

  // 가상번호를 넣으면: 문의 칸에 번호(누르면 전화), 대관 문의에 전화 버튼 (인스타 DM 은 위에 가득, 전화 · 메일은 나란히)
  const o3 = await open((txt) => txt + '\nwindow.DS_DATA.promo = Object.assign({}, window.DS_DATA.promo, { phone: "0507-1234-5678" });');
  await o3.page.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
  const ph = await o3.page.evaluate(() => ({
    info: (document.querySelector('.lb-info [data-act="phone"]') || {}).outerHTML,
    ways: [...document.querySelectorAll('.lb-rent-ways a')].map((a) => a.dataset.via + ':' + Math.round(a.getBoundingClientRect().width))
  }));
  const wide = Number((ph.ways[0] || ':0').split(':')[1]), half = Number((ph.ways[1] || ':0').split(':')[1]);
  check(/href="tel:050712345678"[^>]*>0507-1234-5678</.test(ph.info || '') && ph.ways.length === 3 && /^phone:/.test(ph.ways[1]) && half > 0 && wide > half * 1.8,
    '번호를 넣으면 누르면 바로 전화 + 대관 문의 버튼 셋 (인스타 가득, 전화 · 메일 나란히)', ph);
  await o3.ctx.close();

  // 모르는 칸(null)은 안 보이고, 사장님이 품절로 바꾸면 메뉴에 '품절'
  LIVE = { v: 1, at: null, data: { signaturePrice: 17000, items: { 'ardbeg-uigeadail': { soldOut: true }, 'coke-zero': { p: '3,500' }, 'dalmore-15': { g: '30,000', b: '450,000' } },
    extra: [{ id: 'x-hb01', section: 'cocktails', ko: '논알콜 하이볼', en: 'Non-Alcohol Highball', p: '12,000' }] } };
  const o2 = await open((txt) => txt + '\nwindow.DS_DATA.promo = Object.assign({}, window.DS_DATA.promo, { address: null, station: null, directions: null, parking: null, maps: null, hours: null, hoursNote: null, instagram: null, phone: null, email: null });');
  await o2.page.goto(base + 'promo/index.html', { waitUntil: 'networkidle' });
  await o2.page.waitForTimeout(300);
  const st = await o2.page.evaluate(() => ({
    status: !!document.querySelector('.lb-status'), info: document.querySelector('.lb-info').textContent,
    dim: document.querySelectorAll('.lb-info .lb-dim, .lb-maps, [data-act="instagram"], [data-act="phone"], [data-act="email"]').length,
    rental: !!document.querySelector('[data-act="rental"]'),
    lag: (document.querySelector('#m-ardbeg-uigeadail .lb-sold') || {}).textContent,
    prices: [...document.querySelectorAll('[id="m-sig-교"], #m-coke-zero, #m-dalmore-15, #m-x-hb01')].map((b) => b.id + ' ' + (b.querySelector('.lb-item-price') || {}).textContent)
  }));
  check(!st.status && st.dim === 0 && !st.info.includes('영업시간') && st.info.includes('커버차지 없음') && !st.rental, '비워 둔 칸(주소 · 영업시간 · 인스타)은 숨김', st);
  check(st.lag === '품절', '/admin 에서 품절로 바꾸면 홍보 사이트 메뉴 사진에도 품절', st.lag);
  check(JSON.stringify(st.prices) === JSON.stringify(['m-sig-교 17,000원', 'm-dalmore-15 G 30,000 · B 450,000', 'm-x-hb01 12,000원', 'm-coke-zero 3,500원']),
    '/admin 에서 바꾼 가격(시그니처 · 위스키 · 음료 · 새 메뉴)이 홍보 사이트에도', st.prices);
  await o2.ctx.close();
  LIVE = { v: 0, at: null, data: null };
}

/* 폰에서 '동작 줄이기'를 켠 손님: 움직임 없이 처음부터 다 보여야 한다 */
async function reducedMotion(browser, base) {
  console.log('\n■ 동작 줄이기 설정');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base + '#menu', { waitUntil: 'networkidle' });
  await page.waitForSelector('#dsMenu.open', { timeout: 5000 });
  const r = await page.evaluate(() => ({
    reveal: document.querySelectorAll('.ds-reveal').length,
    faded: [...document.querySelectorAll('#dsMenu .ds-row')].filter((x) => getComputedStyle(x).opacity !== '1').length
  }));
  check(r.reveal === 0 && r.faded === 0, '동작 줄이기: 메뉴가 움직임 없이 바로 다 보임', r);
  await ctx.close();
}

let SIGNATURE_EN = {};
(async () => {
  let srv = null, base = TARGET;
  if (!base) { srv = await serve(); base = `http://127.0.0.1:${srv.address().port}/`; }
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  try {
    const probe = await browser.newPage();
    await probe.goto(base, { waitUntil: 'domcontentloaded' });
    SIGNATURE_EN = await probe.evaluate(() => Object.fromEntries(Object.entries(SIGNATURE_DRINKS).map(([k, v]) => [k, v.en])));
    await probe.close();
    console.log('대상:', base);
    await run(browser, base, 'ko');
    await run(browser, base, 'en');
    await cjk(browser, base, ZH);
    await cjk(browser, base, JA);
    await sizes(browser, base);
    if (!TARGET) await quizV2(browser, base);    // 로컬 서버가 동점 순서를 내려 주는 검사라 로컬에서만
    if (!TARGET) await collect(browser, base);   // 로컬 서버가 /api/track 을 대신 받는 검사라 로컬에서만
    if (!TARGET) await admin(browser, base);     // 마찬가지로 /api/menu 를 로컬 서버가 대신 받는다
    if (!TARGET) await adminPhotos(browser, base);   // 메뉴 사진 올리기 · 이름 · 설명 고치기
    if (!TARGET) await duplicateMenu(browser, base); // 이미 있는 메뉴와 같은 이름의 새 메뉴
    if (!TARGET) await sherryLeftovers(browser, base); // 셰리 개편 전에 관리 화면에 먼저 올려 둔 메뉴
    await reducedMotion(browser, base);
    if (!TARGET) await promoSite(browser, base); // 방문 기록 · 그림을 로컬로 돌려서 하는 검사라 로컬에서만
    if (!TARGET) await shopInfo(browser, base);  // /admin 에서 고친 가게 정보가 배너 사이트에 나오는지
  } catch (e) {
    check(false, '테스트 진행 중 예외', String(e).slice(0, 300));
  } finally {
    await browser.close();
    if (srv) srv.close();
  }
  console.log('\n' + (fails.length ? `결과: 실패 ${fails.length}건` : '결과: 모두 통과 ✓'));
  process.exitCode = fails.length ? 1 : 0;
})();
