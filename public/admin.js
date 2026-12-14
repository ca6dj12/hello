/* =============================================================
   DEADLY SINS — 메뉴 · 가게 정보 관리 (사장님용, 한국어만)
   data.js 가 기본 메뉴 · 기본 가게 정보(promo). 여기서 바꾼 것 중 "기본과 다른 점"만 /api/menu 에 저장하고,
   손님 화면(enhance.js)이 그걸 data.js 위에 덮는다.
   비밀번호는 이 탭이 열려 있는 동안만 기억한다 (sessionStorage).
   ============================================================= */
(function () {
  'use strict';
  const BASE = window.DS_DATA;
  const API = 'api/menu';
  const KEY_STORE = 'ds_admin_key';
  const SIG = [['교', 'PRIDE', '교만의 술'], ['질', 'ENVY', '질투의 술'], ['분', 'WRATH', '분노의 술'], ['나', 'SLOTH', '나태의 술'],
    ['탐', 'GREED', '탐욕의 술'], ['식', 'GLUTTONY', '폭식의 술'], ['색', 'LUST', '색욕의 술']];
  const SIN_NAME = { 교: '교만', 질: '질투', 분: '분노', 나: '나태', 탐: '탐욕', 식: '폭식', 색: '색욕' };

  /* 가게 정보의 기본값 (data.js 의 promo). 요일 번호: 0 = 일요일 … 6 = 토요일. 화면에는 월요일부터 보여 준다. */
  const P = BASE.promo || {};
  // 영업시간은 "시간대" 여러 줄: [{ days, open, close, last }] — 요일마다 시간이 다르면 줄을 나눈다 (예: 화–금 19:30 / 토 · 일 19:00).
  // 월요일부터 순서대로 놓고, 요일을 하나도 안 고른 줄은 뺀다. 라스트오더가 없으면 ''.
  const monFirst = (d) => (d + 6) % 7;
  const normHours = (v) => (Array.isArray(v) ? v : v ? [v] : [])
    .filter((h) => h && Array.isArray(h.days) && h.days.length)
    .map((h) => ({ days: h.days.slice().sort((a, b) => a - b), open: h.open || '', close: h.close || '', last: h.last || '' }))
    .sort((a, b) => Math.min(...a.days.map(monFirst)) - Math.min(...b.days.map(monFirst)));
  const BASE_HOURS = normHours(P.hours).length ? normHours(P.hours) : [{ days: [0, 1, 2, 3, 4, 5, 6], open: '20:00', close: '02:00', last: '' }];
  const hoursKey = (H) => JSON.stringify(normHours(H).map((h) => [h.days, h.open, h.close, h.last]));
  const BASE_INFO = {
    noticeKo: '',
    phone: P.phone || '', instagram: String(P.instagram || '').replace(/^@/, ''), email: P.email || ''
  };
  const WEEK = [[1, '월'], [2, '화'], [3, '수'], [4, '목'], [5, '금'], [6, '토'], [0, '일']];
  const toMin = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
  // 인스타그램: 주소를 통째로 붙여 넣거나 @ 를 붙여도 아이디만 남긴다
  const igId = (v) => String(v || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // "23000" · "23,000원" → "23,000". 비었거나 숫자가 아니면 ''
  const fmt = (v) => { const n = Number(String(v || '').replace(/[^\d]/g, '')); return String(v || '').replace(/[^\d]/g, '') === '' ? '' : n.toLocaleString('en-US'); };
  const sameName = (a, b) => !!String(a || '').trim() && String(a || '').replace(/\s+/g, '') === String(b || '').replace(/\s+/g, '');
  // 새로 넣은 메뉴 중 기본 메뉴와 이름이 같은 것 (손님 화면에는 기본 메뉴만 나온다). 위스키는 죄별 칸 + 한정 칸을 한 묶음으로 본다
  const poolOf = (g) => (g.gb ? model.groups.filter((x) => x.gb) : [g]);
  const dupOf = (g, r) => (r.added ? [].concat(...poolOf(g).map((x) => x.rows)).find((o) => !o.added && sameName(o.ko, r.ko)) : null);
  // 설명 칸에 "맛 … / 향 … / 피니시 … / 강도 … — 한 줄" 로 적어 둔 것이 data.js 의 칸들과 글자까지 같으면 true (임시로 적어 둔 것)
  const flat = (s) => String(s || '').replace(/\s+/g, '');
  const koOf = (v) => (typeof v === 'string' ? v : (v && v.ko) || '');
  const restates = (about, det) => typeof about === 'string' && !!about && !!det && !!det.about && !!det.palate &&
    flat(about) === flat('맛 ' + koOf(det.palate) + ' / 향 ' + koOf(det.nose) + ' / 피니시 ' + koOf(det.finish) +
      ' / 강도 ' + koOf(det.strength) + ' — ' + koOf(det.about));
  function dupMessage() {
    for (const g of model.groups) for (const r of g.rows) {
      const d = dupOf(g, r);
      if (d) return '"' + d.ko + '" 이(가) 이미 메뉴에 있어요. 빨간 안내가 붙은 새 메뉴 칸을 삭제하고 저장해 주세요.';
    }
    return '';
  }
  const rid = () => 'x-' + Math.random().toString(36).slice(2, 9).replace(/[^a-z0-9]/g, '0').padEnd(6, '0');

  let key = '';
  try { key = sessionStorage.getItem(KEY_STORE) || ''; } catch (e) { /* 사파리 사생활 보호 모드 등 */ }
  let model = null;      // 화면에 보이는 값 전부
  let dirty = false;

  /* ---------- 서버 ---------- */
  async function post(body) {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
      body: JSON.stringify(body),
      cache: 'no-store'
    });
    let j = null;
    try { j = await r.json(); } catch (e) { /* 본문 없음 */ }
    return { status: r.status, body: j || {} };
  }
  function failText(res) {
    if (res.status === 401) return '비밀번호가 틀렸어요.';
    if (res.status === 429) return '여러 번 틀려서 15분 동안 막혔어요. 잠시 뒤 다시 해 주세요.';
    if (res.status === 503 && res.body.error === 'no-password')
      return '아직 관리자 비밀번호가 설정되지 않았어요. Vercel → deadly-sins → Settings → Environment Variables 에 ADMIN_PASSWORD 를 넣고 다시 배포해 주세요.';
    if (res.status === 503) return '데이터베이스(Neon)가 연결되지 않았어요.';
    if (res.status === 400) return '저장하지 못했어요. 가격은 숫자로, 새 메뉴에는 이름을, 영업시간은 20:00 꼴로 넣어 주세요.';
    return '잠시 문제가 생겼어요 (' + res.status + '). 다시 해 주세요.';
  }

  /* ---------- 기본 + 저장된 것 → 화면 값 ---------- */
  function build(saved) {
    const d = (saved && saved.data) || {};
    const items = d.items || {};
    const m = BASE.menu;
    let tidied = 0;   // data.js 에 들어온 것과 겹쳐서 정리한 칸 수 (들어오자마자 "저장하면 정리돼요" 안내)
    const row = (it, kind) => {
      const o = items[it.id] || {}, det = (BASE.details || {})[it.id] || {};
      const about = String((det.about && det.about.ko) || '').trim();
      return {
        id: it.id, ko: typeof o.ko === 'string' && o.ko.trim() ? o.ko : it.ko, en: it.en, kind,
        g: o.g !== undefined ? o.g : it.g || '', b: o.b !== undefined ? o.b : it.b || '', p: o.p !== undefined ? o.p : it.p || '',
        soldOut: !!o.soldOut, hidden: !!o.hidden, new: o.new !== undefined ? !!o.new : !!it.new,
        about: typeof o.about === 'string' && !(restates(o.about, det) && ++tidied) ? o.about : about, photo: o.photo || '',
        base: { g: it.g || '', b: it.b || '', p: it.p || '', new: !!it.new, ko: String(it.ko || '').trim(), about, photo: det.photo || '', scene: !!det.scene }
      };
    };
    const groups = [];
    m.whisky.forEach((w) => groups.push({ section: 'whisky:' + w.sin, title: '위스키 · ' + w.label.ko + ' ' + SIN_NAME[w.sin], gb: true, rows: w.items.map((it) => row(it, 'whisky')) }));
    groups.push({ section: 'final', title: '위스키 · ' + m.final.title, gb: true, rows: m.final.items.map((it) => row(it, 'whisky')) });
    groups.push({ section: 'cocktails', title: '칵테일', rows: m.cocktails.map((it) => row(it, 'cocktails')) });
    groups.push({ section: 'bites', title: '안주', rows: m.bites.map((it) => row(it, 'bites')) });
    groups.push({ section: 'beverages', title: '음료', rows: m.beverages.map((it) => row(it, 'beverages')) });
    (d.extra || []).forEach((x) => {
      const g = groups.find((gr) => gr.section === x.section);
      if (!g) return;
      // 새로 넣어 두었던 메뉴가 이제 data.js 에 같은 이름으로 들어왔으면 그 메뉴 하나로 합친다 (손님 화면과 같은 규칙).
      // 숨겨 두었던 기본 메뉴는 다시 보이게. 가격 · 사진 · 설명은 data.js 것을 쓴다
      const twin = [].concat(...(g.gb ? groups.filter((gr) => gr.gb) : [g]).map((gr) => gr.rows)).find((o) => !o.added && sameName(o.ko, x.ko));
      if (twin) { twin.hidden = twin.hidden && !!x.hidden; if (x.soldOut) twin.soldOut = true; tidied++; return; }
      g.rows.push({
        id: x.id, ko: x.ko || '', en: x.en || '', added: true,
        g: x.g || '', b: x.b || '', p: x.p || '', about: (x.about && x.about.ko) || '', photo: x.photo || '',
        soldOut: !!x.soldOut, hidden: !!x.hidden, new: !!x.new
      });
    });
    // 가게 정보: 저장된 것이 있으면 그것, 없으면 data.js 기본값
    const si = d.info || {}, sh = si.hours || null, sn = si.notice || {};
    const info = {
      hours: normHours(sh).length ? normHours(sh) : normHours(BASE_HOURS),   // normHours 는 새 객체를 만든다 (기본값을 건드리지 않게)
      noticeKo: sn.ko || '',
      phone: typeof si.phone === 'string' ? si.phone : BASE_INFO.phone,
      instagram: typeof si.instagram === 'string' ? si.instagram : BASE_INFO.instagram,
      email: typeof si.email === 'string' ? si.email : BASE_INFO.email
    };
    return {
      info, tidied,
      v: saved ? saved.v : 0, at: saved ? saved.at : null,
      sigPrice: Number.isInteger(d.signaturePrice) ? d.signaturePrice : BASE.signaturePrice,
      sig: SIG.map(([k, en, ko]) => { const o = items['sig:' + k] || {}; return { k, en, ko, soldOut: !!o.soldOut, new: !!o.new }; }),
      groups
    };
  }

  /* ---------- 화면 값 → 저장할 것 (기본과 다른 점만) ---------- */
  function collect() {
    const out = {};
    if (model.sigPrice !== BASE.signaturePrice) out.signaturePrice = model.sigPrice;
    const items = {}, extra = [];
    model.sig.forEach((s) => {
      const o = {};
      if (s.soldOut) o.soldOut = true;
      if (s.new) o.new = true;
      if (Object.keys(o).length) items['sig:' + s.k] = o;
    });
    model.groups.forEach((g) => g.rows.forEach((r) => {
      if (r.added) {
        extra.push({
          id: r.id, section: g.section, ko: r.ko, en: r.en,
          g: g.gb ? fmt(r.g) || undefined : undefined, b: g.gb ? fmt(r.b) || undefined : undefined, p: g.gb ? undefined : fmt(r.p) || undefined,
          about: r.about ? { ko: r.about } : undefined, photo: r.photo || undefined,
          soldOut: r.soldOut || undefined, hidden: r.hidden || undefined, new: r.new || undefined
        });
        return;
      }
      const o = {};
      ['g', 'b', 'p'].forEach((k) => { if (fmt(r[k]) !== fmt(r.base[k])) o[k] = fmt(r[k]); });
      if (r.soldOut) o.soldOut = true;
      if (r.hidden) o.hidden = true;
      if (r.new !== r.base.new) o.new = r.new;
      // 이름 · 설명 · 사진: 기본(data.js)과 다를 때만. 설명을 비우면 '' (손님 화면에서 설명을 뺀다)
      const ko = String(r.ko || '').trim(), about = String(r.about || '').trim();
      if (ko && ko !== r.base.ko) o.ko = ko;
      if (about !== r.base.about) o.about = about;
      if (r.photo) o.photo = r.photo;
      if (Object.keys(o).length) items[r.id] = o;
    }));
    if (Object.keys(items).length) out.items = items;
    if (extra.length) out.extra = extra;
    // 가게 정보: 기본(data.js)과 달라진 것만
    const i = model.info, info = {};
    if (hoursKey(i.hours) !== hoursKey(BASE_HOURS))
      info.hours = normHours(i.hours).map((h) => ({ days: h.days, open: h.open, close: h.close, last: h.last || undefined }));
    if (String(i.noticeKo || '').trim()) info.notice = { ko: String(i.noticeKo).trim() };   // 공지는 한국어로만 (관리 페이지는 한국어만)
    if (i.phone.trim() !== BASE_INFO.phone) info.phone = i.phone.trim();
    if (igId(i.instagram) !== BASE_INFO.instagram) info.instagram = igId(i.instagram);
    if (i.email.trim() !== BASE_INFO.email) info.email = i.email.trim();
    if (Object.keys(info).length) out.info = info;
    return out;
  }

  /* ---------- 그리기 ---------- */
  const toggle = (name, on, label) =>
    '<label class="tg' + (name === 'soldOut' ? ' tg-sold' : '') + '"><input type="checkbox" data-f="' + name + '"' + (on ? ' checked' : '') + '><span>' + label + '</span></label>';
  const priceInput = (f, v, label) =>
    '<label class="price"><span>' + label + '</span><input type="text" inputmode="numeric" data-f="' + f + '" value="' + esc(fmt(v)) + '" placeholder="0"></label>';

  /* ---------- 메뉴 사진 · 이름 · 설명 ---------- */
  // 지금 보이는 사진: 올린 사진 → 없으면 원래 사진(data.js). 올린 사진은 접시까지 한 장면이라 꽉 차게, 원래 병 사진은 통째로
  const picOf = (r) => r.photo || (r.added ? '' : r.base.photo);
  const sceneOf = (r) => !!r.photo || (!r.added && r.base.scene);
  const thumbHtml = (r) => { const pic = picOf(r); return '<span class="thumb' + (sceneOf(r) ? ' is-scene' : '') + '">' + (pic ? '<img src="' + esc(pic) + '" alt="">' : '') + '</span>'; };
  function photoHtml(r) {
    const pic = picOf(r);
    return '<div class="ph"><span class="ph-img' + (sceneOf(r) ? ' is-scene' : '') + '">' + (pic ? '<img src="' + esc(pic) + '" alt="">' : '<i>사진 없음</i>') + '</span>' +
      '<div class="ph-act"><button type="button" class="ghost sm" data-act="photo">' + (pic ? '사진 바꾸기' : '사진 올리기') + '</button>' +
      (r.photo ? '<button type="button" class="ghost sm" data-act="photo-reset">' + (r.added || !r.base.photo ? '사진 빼기' : '원래 사진으로') + '</button>' : '') +
      '<small>정사각형으로 잘려요 (가운데 기준)</small></div></div>';
  }
  // 사진을 올리거나 되돌린 뒤 그 카드만 다시 그린다 (다른 칸에 쓰던 글자는 그대로)
  function refreshPhoto(card, r) {
    const ph = card.querySelector('.ph'), th = card.querySelector('.thumb');
    if (ph) ph.outerHTML = photoHtml(r);
    if (th) th.outerHTML = thumbHtml(r);
  }
  // 고르거나 찍은 사진을 정사각형(최대 900×900)으로 잘라 webp(안 되는 폰은 jpg)로 줄인다 — 보통 100~250KB
  async function squarePhoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('decode')); i.src = url; });
      const w = img.naturalWidth, h = img.naturalHeight, side0 = Math.min(w, h);
      if (!side0) throw new Error('empty');
      const side = Math.min(900, side0), c = document.createElement('canvas');
      c.width = c.height = side;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, (w - side0) / 2, (h - side0) / 2, side0, side0, 0, 0, side, side);
      const enc = (type, q) => new Promise((ok) => c.toBlob(ok, type, q));
      let blob = await enc('image/webp', 0.82);
      if (!blob || blob.type !== 'image/webp') blob = await enc('image/jpeg', 0.86);
      if (!blob) throw new Error('encode');
      return blob;
    } finally { URL.revokeObjectURL(url); }
  }
  const toBase64 = (blob) => new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1] || ''); fr.onerror = no; fr.readAsDataURL(blob); });
  const openEdits = new Set();   // 펼쳐 둔 "사진 · 이름 · 설명" (다시 그려도 펼친 채로)

  /* ---------- 가게 정보: 영업 요일 · 시간 · 공지 · 연락처 ---------- */
  // 시간대 g 의 여는 시간 · 닫는 시간 · 라스트오더
  const timeInput = (g, f, v, label) =>
    '<label class="time"><span>' + label + '</span><input type="time" data-h="' + g + '" data-hf="' + f + '" value="' + esc(v) + '" step="300"></label>';
  const textInput = (f, v, label, attrs) =>
    '<label class="txt"><span>' + label + '</span><input data-i="' + f + '" value="' + esc(v) + '" ' + (attrs || 'type="text"') + '></label>';
  // [0,2,3,4,5,6] → "화–일" (월요일부터 세어 사흘 이상 이어지면 줄여 쓴다 — 손님 화면과 같은 규칙)
  function dayRange(days) {
    const name = (i) => WEEK[i][1], idx = days.map((d) => (d + 6) % 7).sort((a, b) => a - b), out = [];
    for (let a = 0; a < idx.length;) {
      let b = a;
      while (b + 1 < idx.length && idx[b + 1] === idx[b] + 1) b++;
      out.push(b - a >= 2 ? name(idx[a]) + '–' + name(idx[b]) : idx.slice(a, b + 1).map(name).join(' · '));
      a = b + 1;
    }
    return out.join(' · ');
  }
  // 넣은 값에 문제가 있으면 그 설명, 없으면 ''
  function infoProblem() {
    const i = model.info, H = i.hours;
    if (!H.some((h) => h.days.length)) return '영업하는 요일을 하나 이상 골라 주세요.';
    for (let g = 0; g < H.length; g++) {
      const h = H[g], at = H.length > 1 ? '시간대 ' + (g + 1) + ': ' : '', o = toMin(h.open), c = toMin(h.close), l = toMin(h.last);
      if (!h.days.length) return at + '요일을 골라 주거나, 이 시간대를 지워 주세요.';
      if (isNaN(o) || isNaN(c)) return at + '여는 시간과 닫는 시간을 넣어 주세요.';
      if (o === c) return at + '여는 시간과 닫는 시간이 같아요.';
      if (h.last && (isNaN(l) || (l - o + 1440) % 1440 >= (c - o + 1440) % 1440)) return at + '라스트오더는 여는 시간과 닫는 시간 사이로 넣어 주세요.';
    }
    if (i.phone.trim() && !/^[\d+\-() ]{7,20}$/.test(i.phone.trim())) return '전화번호는 숫자와 - 만 넣어 주세요.';
    if (igId(i.instagram) && !/^[A-Za-z0-9._]{1,30}$/.test(igId(i.instagram))) return '인스타그램 아이디를 확인해 주세요 (영문 · 숫자 · 마침표 · 밑줄).';
    if (i.email.trim() && !/^[^\s@<>"']{1,60}@[^\s@<>"']{1,60}\.[A-Za-z]{2,}$/.test(i.email.trim())) return '이메일 주소를 확인해 주세요.';
    return '';
  }
  // 손님 화면에 어떻게 나오는지 미리 보여 준다
  function updatePreview() {
    const el = $('hoursPreview');
    if (!el) return;
    const bad = infoProblem(), H = normHours(model.info.hours), open = new Set([].concat(...H.map((h) => h.days)));
    const off = WEEK.filter(([d]) => !open.has(d)).map(([, n]) => n);
    // 손님 화면과 같은 규칙: 라스트오더가 모든 시간대에서 같으면 한 번만, 다르면 시간대마다
    const lasts = [...new Set(H.map((h) => h.last))], shared = lasts.length === 1 ? lasts[0] : '';
    el.classList.toggle('is-bad', !!bad);
    el.textContent = bad && (/요일|시간|라스트오더/.test(bad)) ? bad
      : '손님 화면: ' + H.map((h) => dayRange(h.days) + ' ' + h.open + ' – ' + h.close + (!shared && h.last ? ' (라스트오더 ' + h.last + ')' : '')).join(' / ') +
        (shared ? ' · 라스트오더 ' + shared : '') + ' · ' + (off.length ? '매주 ' + off.join(' · ') + '요일 휴무' : '연중무휴');
  }
  // 시간대마다 카드 하나: 요일 · 여는 시간 · 닫는 시간 · 라스트오더. 한 요일은 한 시간대에만 (다른 시간대에서 고르면 옮겨 간다)
  const elsewhere = (g, d) => model.info.hours.some((x, k) => k !== g && x.days.includes(d));
  function hoursHtml() {
    const H = model.info.hours, many = H.length > 1;
    return H.map((h, g) =>
      '<div class="card hgroup" data-hg="' + g + '"><div class="lbl-row"><p class="lbl">' + (many ? '시간대 ' + (g + 1) : '영업 요일 · 시간') +
        ' <small>흰색으로 켜진 요일에 영업해요</small></p>' + (many ? '<button type="button" class="del" data-act="hdel" data-h="' + g + '">지우기</button>' : '') + '</div>' +
        '<div class="tgs days">' + WEEK.map(([d, name]) => '<label class="tg' + (elsewhere(g, d) ? ' is-other' : '') + '"><input type="checkbox" data-h="' + g + '" data-day="' + d + '"' +
          (h.days.includes(d) ? ' checked' : '') + '><span>' + name + '</span></label>').join('') + '</div>' +
        '<div class="times">' + timeInput(g, 'open', h.open, '여는 시간') + timeInput(g, 'close', h.close, '닫는 시간') + timeInput(g, 'last', h.last, '라스트오더') + '</div></div>').join('') +
      (H.length < 7 ? '<button type="button" class="add hadd" data-act="hadd">+ 요일마다 시간이 다르면: 시간대 추가</button>' : '') +
      '<div class="card"><p class="hint">자정을 넘겨 새벽에 닫으면 새벽 시간 그대로 넣으면 돼요 (새벽 2시 = 오전 2:00). 라스트오더가 없으면 비워 두세요. ' +
        '어느 시간대에서도 고르지 않은 요일은 쉬는 날로 나와요.</p><p class="preview" id="hoursPreview" role="status"></p></div>';
  }
  // 요일을 옮긴 뒤 체크 표시 · "다른 시간대에 있음" 표시를 맞춘다
  function syncDays() {
    document.querySelectorAll('#sec-info input[data-day]').forEach((x) => {
      const g = Number(x.getAttribute('data-h')), d = Number(x.getAttribute('data-day'));
      x.checked = model.info.hours[g].days.includes(d);
      x.parentElement.classList.toggle('is-other', elsewhere(g, d));
    });
  }
  function infoHtml() {
    const i = model.info;
    return '<section class="sec" id="sec-info" data-sec="info"><h2>가게 정보</h2>' +
      '<p class="hint">여기서 바꾼 내용은 <b>1층 배너 사이트</b>의 "오시는 길"에 나와요. "매주 월요일 휴무" 같은 안내는 요일을 고르면 알아서 바뀌어요.</p>' +
      hoursHtml() +
      '<div class="card"><p class="lbl">공지 <small>선택 · 영업시간 위에 빨간 상자로 나와요</small></p>' +
        textInput('noticeKo', i.noticeKo, '예: 12/25 휴무 · 이번 주 토요일은 밤 9시에 열어요', 'type="text" maxlength="120"') + '</div>' +
      '<div class="card"><p class="lbl">연락처 <small>비우면 손님 화면에서 빠져요</small></p>' +
        textInput('phone', i.phone, '전화번호', 'type="tel" inputmode="tel" maxlength="20" autocomplete="off"') +
        textInput('instagram', i.instagram, '인스타그램 아이디 (@ 없이)', 'type="text" maxlength="60" autocapitalize="none" autocorrect="off" spellcheck="false"') +
        textInput('email', i.email, '이메일', 'type="email" inputmode="email" maxlength="100" autocapitalize="none" autocomplete="off"') + '</div>' +
    '</section>';
  }

  function render() {
    let h = infoHtml();
    h += '<section class="sec" id="sec-sig" data-sec="sig"><h2>시그니처 일곱 잔</h2>';
    h += '<div class="card">' + priceInput('sigPrice', model.sigPrice, '가격 (일곱 잔 공통)') + '</div>';
    model.sig.forEach((s, i) => {
      h += '<div class="card row' + (s.soldOut ? ' is-sold' : '') + '" data-sig="' + i + '"><p class="name">' + esc(s.en) + ' <small>' + esc(s.ko) + '</small></p>' +
        '<div class="tgs">' + toggle('soldOut', s.soldOut, '품절') + toggle('new', s.new, 'NEW') + '</div></div>';
    });
    h += '</section>';

    model.groups.forEach((g, gi) => {
      h += '<section class="sec" id="sec-g' + gi + '"><h2>' + esc(g.title) + '</h2>';
      g.rows.forEach((r, ri) => {
        const at = ' data-g="' + gi + '" data-r="' + ri + '" data-id="' + esc(r.id) + '"';
        h += '<div class="card row' + (r.soldOut ? ' is-sold' : '') + (r.hidden ? ' is-hidden' : '') + (r.added ? ' is-added' : '') + '"' + at + '>';
        if (r.added) {
          const dup = dupOf(g, r);
          h += '<p class="added-tag">새로 넣은 메뉴</p>' +
            (dup ? '<p class="dup">이미 있는 메뉴("' + esc(dup.ko) + '")와 이름이 같아요. 손님 화면에는 기존 메뉴만 나오니 이 칸은 삭제하고, 가격 · 사진 · 설명은 기존 메뉴에서 고쳐 주세요.</p>' : '') +
            '<label class="txt"><span>이름 (한국어)</span><input type="text" data-f="ko" maxlength="40" value="' + esc(r.ko) + '"></label>' +
            '<label class="txt"><span>이름 (영어)</span><input type="text" data-f="en" maxlength="60" value="' + esc(r.en) + '"></label>' +
            '<label class="txt"><span>설명 (선택 · 있으면 손님이 눌러서 볼 수 있어요)</span><textarea data-f="about" maxlength="300" rows="2">' + esc(r.about) + '</textarea></label>' +
            photoHtml(r);
        } else {
          h += '<div class="row-head">' + thumbHtml(r) + '<p class="name"><span class="name-ko">' + esc(r.ko) + '</span> <small>' + esc(r.en) + '</small></p></div>';
        }
        h += '<div class="prices">' + (g.gb ? priceInput('g', r.g, '글라스') + priceInput('b', r.b, '보틀') : priceInput('p', r.p, '가격')) + '</div>';
        h += '<div class="tgs">' + toggle('soldOut', r.soldOut, '품절') + toggle('hidden', r.hidden, '숨김') + toggle('new', r.new, 'NEW') +
          (r.added ? '<button type="button" class="del" data-act="del">삭제</button>' : '') + '</div>';
        if (!r.added) {
          h += '<details class="edit"' + (openEdits.has(r.id) ? ' open' : '') + '><summary>사진 · 이름 · 설명 고치기</summary>' + photoHtml(r) +
            '<label class="txt"><span>이름</span><input type="text" data-f="ko" maxlength="40" value="' + esc(r.ko) + '"></label>' +
            '<label class="txt"><span>설명 (비우면 설명 없이 나와요)</span><textarea data-f="about" maxlength="300" rows="3">' + esc(r.about) + '</textarea></label>' +
            '<p class="hint">바꾼 이름 · 설명은 한국어 화면에 나와요. 영어 · 중국어 · 일본어 화면은 원래 번역 그대로라, 뜻이 달라지면 번역도 맞춰야 해요.</p></details>';
        }
        h += '</div>';
      });
      h += '<button type="button" class="add" data-act="add" data-g="' + gi + '">+ ' + esc(g.title.replace(/^위스키 · /, '')) + '에 새 메뉴 추가</button>';
      h += '</section>';
    });
    $('sections').innerHTML = h;
    // 위쪽 바로가기: 가게 정보 · 시그니처 · 위스키 · 칵테일 · 안주 · 음료
    const at = (sec) => model.groups.findIndex((g) => g.section === sec || (sec === 'whisky' && g.section.indexOf('whisky:') === 0));
    $('jump').innerHTML = [['sec-info', '가게 정보'], ['sec-sig', '시그니처'], ['sec-g' + at('whisky'), '위스키'], ['sec-g' + at('cocktails'), '칵테일'],
      ['sec-g' + at('bites'), '안주'], ['sec-g' + at('beverages'), '음료']].map(([id, label]) => '<a href="#' + id + '">' + label + '</a>').join('');
    updatePreview();
    $('lastSaved').textContent = model.at ? '마지막 저장: ' + new Date(model.at).toLocaleString('ko-KR') : '아직 고친 것이 없어요 (data.js 기본 메뉴 그대로).';
  }

  function setDirty(on, msg) {
    dirty = on;
    $('save').disabled = !on;
    const text = msg !== undefined ? msg : (on ? '바뀐 내용이 있어요.' : '');
    if ($('barMsg').textContent !== text) { $('barMsg').textContent = text; replay($('barMsg'), 'msg-in'); }
  }
  // CSS 애니메이션을 처음부터 다시 (같은 클래스를 다시 붙여도 재생되게)
  function replay(el, cls, ms) {
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    if (ms) setTimeout(() => el.classList.remove(cls), ms);
  }

  /* ---------- 입력 ---------- */
  function targetOf(el) {
    const card = el.closest('[data-sig],[data-g]');
    if (!card) return null;
    if (card.hasAttribute('data-sig')) return { card, obj: model.sig[Number(card.getAttribute('data-sig'))] };
    if (!card.hasAttribute('data-r')) return null;
    return { card, obj: model.groups[Number(card.getAttribute('data-g'))].rows[Number(card.getAttribute('data-r'))] };
  }
  function onField(e) {
    const el = e.target, f = el.getAttribute('data-f');
    // 가게 정보 칸
    const day = el.getAttribute('data-day'), key = el.getAttribute('data-i'), hg = el.getAttribute('data-h'), hf = el.getAttribute('data-hf');
    if (day !== null && hg !== null) {
      const H = model.info.hours, g = Number(hg), d = Number(day);
      if (el.checked) H.forEach((x, k) => { if (k !== g) x.days = x.days.filter((y) => y !== d); });   // 다른 시간대에 있던 요일이면 이리로 옮긴다
      const s = new Set(H[g].days);
      if (el.checked) s.add(d); else s.delete(d);
      H[g].days = [...s].sort((a, b) => a - b);
      syncDays(); updatePreview(); setDirty(true); return;
    }
    if (hg !== null && hf) { model.info.hours[Number(hg)][hf] = el.value; updatePreview(); setDirty(true); return; }
    if (key) { model.info[key] = el.value; updatePreview(); setDirty(true); return; }
    if (!f) return;
    if (f === 'sigPrice') { model.sigPrice = Number(fmt(el.value).replace(/,/g, '')) || 0; setDirty(true); return; }
    const t = targetOf(el);
    if (!t) return;
    if (el.type === 'checkbox') {
      t.obj[f] = el.checked;
      t.card.classList.toggle('is-sold', !!t.obj.soldOut);
      t.card.classList.toggle('is-hidden', !!t.obj.hidden);
    } else t.obj[f] = el.value;
    if (f === 'ko' && !t.obj.added) { const n = t.card.querySelector('.name-ko'); if (n) n.textContent = el.value; }
    setDirty(true);
  }
  // "사진 · 이름 · 설명 고치기" 를 펼쳐 둔 것은 다시 그려도 펼친 채로
  $('sections').addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('edit')) return;
    const t = targetOf(d);
    if (t && t.obj.id) { if (d.open) openEdits.add(t.obj.id); else openEdits.delete(t.obj.id); }
  }, true);
  // 사진 고르기 (폰에서는 사진첩 · 카메라). 고른 사진은 바로 서버에 올리고, 저장하기를 눌러야 손님 화면에 나온다
  const fileIn = document.createElement('input');
  fileIn.type = 'file'; fileIn.accept = 'image/*'; fileIn.id = 'photoFile'; fileIn.tabIndex = -1; fileIn.setAttribute('aria-hidden', 'true');
  fileIn.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';   // display:none 이면 옛 아이폰에서 사진 고르기 창이 안 뜬다
  document.body.appendChild(fileIn);
  let photoFor = null;
  fileIn.addEventListener('change', async () => {
    const file = fileIn.files && fileIn.files[0], t = photoFor;
    photoFor = null;
    if (!file || !t) return;
    const btn = t.card.querySelector('[data-act="photo"]');
    if (btn) { btn.disabled = true; btn.textContent = '올리는 중…'; }
    let msg = '';
    try {
      const blob = await squarePhoto(file);
      const res = await post({ action: 'photo', type: blob.type, data: await toBase64(blob) });
      if (res.status === 200 && res.body.photo) { t.obj.photo = res.body.photo; msg = '사진을 올렸어요. 저장하기를 눌러야 손님 화면에 나와요.'; }
      else if (res.status === 401) { showLogin(failText(res)); return; }
      else msg = res.status === 413 ? '사진이 너무 커요. 다른 사진으로 해 주세요.' : res.status === 400 ? '사진을 올리지 못했어요. 다른 사진(jpg · png)으로 해 주세요.' : failText(res);
    } catch (e) { msg = '사진을 읽지 못했어요. 다른 사진(jpg · png)으로 해 주세요.'; }
    refreshPhoto(t.card, t.obj);
    setDirty(dirty || !!t.obj.photo, msg);
  });
  $('sections').addEventListener('input', onField);
  $('sections').addEventListener('change', (e) => { if (e.target.type === 'checkbox' || e.target.type === 'time') onField(e); });   // 체크박스 input 이벤트가 없는 옛 브라우저
  // 가격 칸은 다 쓰고 나면 23,000 꼴로
  $('sections').addEventListener('focusout', (e) => {
    const el = e.target;
    if (el.closest && el.closest('.price')) el.value = fmt(el.value);
  });
  // 위쪽 바로가기: 그 구역으로 부드럽게 (주소 뒤에 #… 를 남기지 않는다)
  $('jump').addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const to = document.getElementById(a.getAttribute('href').slice(1));
    if (to) to.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  $('sections').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    if (b.getAttribute('data-act') === 'add') {
      const g = model.groups[Number(b.getAttribute('data-g'))];
      g.rows.push({ id: rid(), ko: '', en: '', added: true, g: '', b: '', p: '', about: '', soldOut: false, hidden: false, new: true });
      render(); setDirty(true);
      const cards = document.querySelectorAll('[data-g="' + b.getAttribute('data-g') + '"].is-added');
      const last = cards[cards.length - 1];
      if (last) {
        last.classList.add('just-added');
        last.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const i = last.querySelector('input'); if (i) i.focus({ preventScroll: true });
      }
    } else if (b.getAttribute('data-act') === 'photo') {
      const t = targetOf(b);
      if (!t) return;
      photoFor = t; fileIn.value = ''; fileIn.click();
    } else if (b.getAttribute('data-act') === 'photo-reset') {
      const t = targetOf(b);
      if (!t) return;
      t.obj.photo = ''; refreshPhoto(t.card, t.obj); setDirty(true);
    } else if (b.getAttribute('data-act') === 'hadd') {
      // 새 시간대: 시간은 바로 위 시간대를 그대로 가져오고, 요일은 비워 둔다 (고르면 원래 시간대에서 옮겨 온다)
      const H = model.info.hours, prev = H[H.length - 1] || {};
      H.push({ days: [], open: prev.open || '', close: prev.close || '', last: prev.last || '' });
      render(); setDirty(true);
      const cards = document.querySelectorAll('#sec-info .hgroup'), card = cards[cards.length - 1];
      if (card) { card.classList.add('just-added'); card.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    } else if (b.getAttribute('data-act') === 'hdel') {
      const g = Number(b.getAttribute('data-h')), H = model.info.hours;
      if (H.length < 2 || !window.confirm('시간대 ' + (g + 1) + '을(를) 지울까요? 그 요일은 쉬는 날이 돼요. (저장해야 반영돼요)')) return;
      H.splice(g, 1); render(); setDirty(true);
    } else if (b.getAttribute('data-act') === 'del') {
      const t = targetOf(b);
      if (!t || !window.confirm('이 메뉴를 지울까요? (저장해야 반영돼요)')) return;
      const g = model.groups[Number(t.card.getAttribute('data-g'))];
      const at = Number(t.card.getAttribute('data-r'));
      t.card.classList.add('removing');   // 접히며 사라진 뒤 지운다
      setTimeout(() => { g.rows.splice(at, 1); render(); setDirty(true); }, 260);
    }
  });

  /* ---------- 저장 · 되돌리기 ---------- */
  $('save').addEventListener('click', async () => {
    const data = collect();
    const nameless = (data.extra || []).some((x) => !String(x.ko || '').trim() && !String(x.en || '').trim());
    if (nameless) { setDirty(true, '새 메뉴에 이름을 넣어 주세요.'); return; }
    if (model.groups.some((g) => g.rows.some((r) => !r.added && !String(r.ko || '').trim()))) { setDirty(true, '메뉴 이름을 비울 수 없어요. (빼려면 숨김을 켜 주세요)'); return; }
    const dup = dupMessage();
    if (dup) { render(); setDirty(true, dup); const el = document.querySelector('.card .dup'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const bad = infoProblem();
    if (bad) { setDirty(true, bad); updatePreview(); $('sec-info').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    $('save').disabled = true; $('barMsg').textContent = '저장하는 중…';
    try {
      const res = await post({ action: 'save', data });
      if (res.status === 200) {
        model = build(res.body); render();
        setDirty(false, '저장했어요. 손님 화면에는 10초쯤 뒤 반영돼요.');
        replay($('bar'), 'saved', 1400);
      } else if (res.status === 401) { showLogin(failText(res)); }
      else setDirty(true, failText(res));
    } catch (e) { setDirty(true, '인터넷 연결을 확인하고 다시 눌러 주세요.'); }
  });
  $('undo').addEventListener('click', async () => {
    if (!window.confirm('마지막으로 저장하기 전 상태로 되돌릴까요?')) return;
    try {
      const res = await post({ action: 'undo' });
      if (res.status === 200) { model = build(res.body); render(); setDirty(false, '직전 저장으로 되돌렸어요.'); }
      else if (res.status === 409) setDirty(dirty, '되돌릴 저장이 없어요.');
      else setDirty(dirty, failText(res));
    } catch (e) { setDirty(dirty, '인터넷 연결을 확인해 주세요.'); }
  });
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- 들어가기 ---------- */
  function showLogin(msg) {
    $('editor').hidden = true; $('bar').hidden = true; $('login').hidden = false;
    $('loginMsg').textContent = msg || '';
    if (msg) replay($('login'), 'shake', 500);
  }
  async function enter() {
    $('loginMsg').textContent = '확인하는 중…';
    try {
      const res = await post({ action: 'check' });
      if (res.status !== 200) {
        try { sessionStorage.removeItem(KEY_STORE); } catch (e) {}
        showLogin(failText(res));
        return;
      }
      try { sessionStorage.setItem(KEY_STORE, key); } catch (e) {}
      model = build(res.body);
      $('login').hidden = true; $('editor').hidden = false; $('bar').hidden = false;
      replay($('editor'), 'entering', 1600);   // 구역들이 차례로 떠오름 (그 뒤 다시 그릴 때는 안 움직임)
      // 같은 이름의 메뉴가 두 개면 들어오자마자 알려 준다. data.js 에 들어온 메뉴와 겹쳐서 합친 칸이 있으면 저장해서 정리하도록
      render();
      if (model.tidied) setDirty(true, '메뉴판에 새로 들어간 술과 겹치던 칸 ' + model.tidied + '개를 하나로 합쳤어요. 저장을 누르면 정리가 끝나요.');
      else setDirty(false, dupMessage());
    } catch (e) { showLogin('인터넷 연결을 확인해 주세요.'); }
  }
  $('login').addEventListener('submit', (e) => { e.preventDefault(); key = $('pw').value; enter(); });
  $('logout').addEventListener('click', () => {
    if (dirty && !window.confirm('저장하지 않은 내용이 있어요. 그래도 나갈까요?')) return;
    key = ''; dirty = false;
    try { sessionStorage.removeItem(KEY_STORE); } catch (e) {}
    $('pw').value = '';
    showLogin('');
  });

  if (key) enter(); else showLogin('');
  window.DS_ADMIN = { collect: () => collect() };   // 자동 테스트용
})();
