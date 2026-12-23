// 점령전 공통 코어: 상수, 기본값, 규칙 계산기(이벤트 기록 → 현재 상태)
(function () {
'use strict';
const JR = window.JR = window.JR || {};

JR.TEAMS = [
  { name: '빨강', color: '#e5484d', sym: '★', ink: '#fff' },
  { name: '파랑', color: '#2f7de1', sym: '▲', ink: '#fff' },
  { name: '노랑', color: '#f2b705', sym: '●', ink: '#1d160b' },
  { name: '초록', color: '#1f9d61', sym: '◆', ink: '#fff' },
];
JR.N_ROOMS = 9;                     // 기본 방 개수
JR.ROOMS_MIN = 5; JR.ROOMS_MAX = 12; // 행사 설정에서 고를 수 있는 범위
JR.DEF_CFG = { roundSec: 900, rounds: 3, shieldSec: 120, coolSec: 180, enterSec: 120, duelWaitSec: 120, defArriveSec: 90, queueMax: 3 };
JR.CFG_INFO = [
  ['roundSec', '라운드 길이', '초'],
  ['rounds', '라운드 수', '번'],
  ['shieldSec', '점령 보호막', '초'],
  ['coolSec', '뺏긴 팀 재도전 제한', '초'],
  ['enterSec', '입장 후 시작 대기 한도', '초'],
  ['duelWaitSec', '대결 상대 기다림 한도 (지나면 수비대와 대결)', '초'],
  ['defArriveSec', '방어 수락 후 도착 제한 시간', '초'],
  ['queueMax', '대기열 최대', '조'],
];
// 진행 방식 프리셋. 라운드마다: 이름, 지난 라운드 영토 유지(keep), 영토당 점수(pts), 연결 보너스(bingo, 줄당), 공개 전까지 숨김(secret)
JR.PRESETS = {
  A: { name: 'A안 · 기존 점령전', layout: 'ring', rules: [
    { name: '1라운드', keep: false, pts: 100, bingo: 0, secret: false },
    { name: '2라운드', keep: false, pts: 100, bingo: 0, secret: false },
    { name: '3라운드', keep: false, pts: 100, bingo: 0, secret: false },
  ] },
  B: { name: 'B안 · 스토리형 점령전', layout: 'grid', rules: [
    { name: '개척', keep: false, pts: 100, bingo: 0, secret: false },
    { name: '확장', keep: true, pts: 100, bingo: 50, secret: true },
    { name: '재건', keep: false, pts: 200, bingo: 50, secret: true },
  ] },
};
JR.DEFAULT_PEOPLE = ['모세', '노아', '다윗', '에스더', '다니엘', '요나', '느헤미야', '베드로', '바울', '욥', '여호수아', '삭개오'];
JR.DEFAULT_ROOMS = ['1층 101호', '1층 102호', '1층 소예배실', '2층 201호', '2층 202호', '2층 203호', '3층 301호', '3층 302호', '지하 친교실', '3층 303호', '지하 교육관', '지하 소예배실'];
JR.BIOS = {
  '모세': '이집트에서 노예로 살던 이스라엘 백성을 이끌어 낸 지도자입니다. 하나님의 능력으로 홍해를 건넜습니다. (출애굽기 14장)',
  '노아': '모두가 비웃을 때도 하나님 말씀대로 방주를 지어 가족과 동물들을 홍수에서 지켰습니다. (창세기 6~9장)',
  '다윗': '양을 치던 소년이었지만 하나님을 믿고 물맷돌 하나로 거인 골리앗을 이겼습니다. (사무엘상 17장)',
  '에스더': '죽을 수도 있다는 걸 알면서 왕 앞에 나아가 자기 민족을 구한 왕비입니다. (에스더 4~8장)',
  '다니엘': '사자 굴에 던져질 줄 알면서도 하루 세 번 기도하기를 멈추지 않았습니다. (다니엘 6장)',
  '요나': '하나님을 피해 도망치다 큰 물고기 배 속에 들어갔고, 결국 니느웨에 말씀을 전했습니다. (요나 1~3장)',
  '느헤미야': '무너진 예루살렘 성벽을 백성과 함께 52일 만에 다시 쌓았습니다. (느헤미야 6장)',
  '베드로': '예수님을 세 번 모른다고 했지만 다시 일어나 초대 교회를 세운 제자입니다. (요한복음 21장)',
  '바울': '교회를 박해하던 사람이 예수님을 만나 온 세상에 복음을 전하는 사도가 되었습니다. (사도행전 9장)',
  '욥': '모든 것을 잃는 고난 속에서도 하나님을 원망하지 않았습니다. (욥기 1~2장)',
  '삼손': '하나님이 주신 큰 힘을 가진 사사입니다. 마지막 순간 다시 하나님께 기도했습니다. (사사기 16장)',
  '여호수아': '하나님의 말씀대로 여리고성을 일곱 날 동안 돌았고, 마지막 날 외침과 함께 성벽이 무너졌습니다. (여호수아 6장)',
  '삭개오': '예수님을 보려고 뽕나무에 올라간 세리입니다. 예수님을 만나 삶이 바뀌었습니다. (누가복음 19장)',
};
JR.PLAZA = { title: '승리', verse: '이사야 40:31' };
// 영토 이름 예시 (기획안 B안). 영토 이름 칸이 비어 있을 때 'B안 예시 채우기'에 씁니다.
JR.PLACES = { '모세': '홍해', '다윗': '엘라 골짜기', '다니엘': '다리오 왕궁', '베드로': '갈릴리 바다', '느헤미야': '예루살렘', '바울': '빌립보 감옥', '노아': '아라랏산', '요나': '니느웨', '여호수아': '여리고성', '에스더': '수산 궁', '욥': '우스 땅', '삭개오': '여리고 뽕나무', '삼손': '가사' };

// ---------- 작은 도구 ----------
// 받침에 맞는 조사: JR.josa('홍해', '을', '를') → '홍해를'
JR.josa = (w, a, b) => { const c = String(w).trim().slice(-1).charCodeAt(0); const has = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 !== 0 : false; return w + (has ? a : b); };
const fmt = JR.fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
JR.fmtMs = ms => fmt(ms / 1000);
JR.clock = ms => new Date(ms).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
JR.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
JR.qs = k => new URLSearchParams(location.search).get(k);
JR.baseURL = () => location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
const ALPH = 'abcdefghjkmnpqrstuvwxyz23456789';
JR.rid = n => { let s = ''; for (const b of crypto.getRandomValues(new Uint8Array(n))) s += ALPH[b % ALPH.length]; return s; };
JR.pin4 = () => String(1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 9000);
JR.setHTML = (el, html) => { if (el._h !== html) { el.innerHTML = html; el._h = html; } };
// data-cd="시각" → 남은 시간, data-el="시각" → 지난 시간
JR.tickTimers = (root, now) => {
  root.querySelectorAll('[data-cd]').forEach(e => { e.textContent = JR.fmtMs(+e.dataset.cd - now); });
  root.querySelectorAll('[data-el]').forEach(e => { e.textContent = JR.fmtMs(now - +e.dataset.el); });
};
JR.keepAwake = async () => {
  if (!('wakeLock' in navigator)) return;
  const req = async () => { try { await navigator.wakeLock.request('screen'); } catch (e) { /* 무시 */ } };
  await req();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') req(); });
};

// ---------- 관리자 비밀번호 (관리자 화면 · 인쇄물) ----------
// 코드에는 비밀번호의 지문(SHA-256)만 있습니다. https 주소나 localhost에서만 동작합니다.
JR.sha256 = async str => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)))].map(b => b.toString(16).padStart(2, '0')).join('');
JR.adminHashOf = pw => JR.sha256('jeomryeong|' + pw);
JR.ADMIN_KEY = 'jr:admin';
JR.adminSaved = () => !!window.JR_CONFIG.adminHash && sessionStorage.getItem(JR.ADMIN_KEY) === window.JR_CONFIG.adminHash;
JR.adminTry = async pw => {
  if (!window.crypto || !crypto.subtle) throw new Error('https 주소에서 열어 주세요');
  const ok = (await JR.adminHashOf(pw)) === window.JR_CONFIG.adminHash;
  if (ok) sessionStorage.setItem(JR.ADMIN_KEY, window.JR_CONFIG.adminHash);
  return ok;
};
// 잠금 화면: gateEl 안의 #pin, #pinGo, #gMsg를 씁니다. 통과하면 onOk() 한 번.
JR.adminGate = function (gateEl, onOk) {
  const q = s => gateEl.querySelector(s);
  if (JR.adminSaved()) { gateEl.hidden = true; onOk(); return; }
  gateEl.hidden = false;
  const go = async () => {
    try {
      if (await JR.adminTry(q('#pin').value)) { gateEl.hidden = true; onOk(); }
      else q('#gMsg').innerHTML = '<span class="err">비밀번호가 맞지 않습니다.</span>';
    } catch (e) { q('#gMsg').innerHTML = `<span class="err">${JR.esc(e.message)}</span>`; }
  };
  q('#pinGo').onclick = go;
  q('#pin').onkeydown = e => { if (e.key === 'Enter') go(); };
};

// ---------- 행사 설정 ----------
// nRooms를 주지 않으면 이전 설정의 방 개수(없으면 9)를 그대로 씁니다.
// 방 개수를 바꾸면 앞쪽 방의 인물·방 이름·소개·링크·PIN은 그대로 두고, 늘어난 방만 새로 만듭니다.
JR.defaultType = (NR, r) => (NR === 9 ? [1, 5, 6].includes(r) : r % 3 === 2) ? 'duel' : 'solo'; // 기본: 단독 6 + 대결 3 (격자에서 가로·세로마다 하나씩)
JR.makeSetup = function (teams, gpt, prev, nRooms) {
  prev = prev || {};
  const NG = teams * gpt, old = prev.groupTokens || [];
  const NR = Math.min(JR.ROOMS_MAX, Math.max(JR.ROOMS_MIN, nRooms || JR.nRooms(prev)));
  const fit = (arr, make) => [...Array(NR)].map((_, r) => (arr && arr[r] != null && arr[r] !== '') ? arr[r] : make(r));
  const fitRaw = (arr, make) => [...Array(NR)].map((_, r) => (arr && arr[r] != null) ? arr[r] : make(r));
  const people = fit(prev.people, r => JR.DEFAULT_PEOPLE[r] || `인물 ${r + 1}`);
  const mode = prev.mode || 'A';
  return {
    teams, groupsPerTeam: gpt, nRooms: NR,
    people,
    places: fitRaw(prev.places, () => ''),
    rooms: fit(prev.rooms, r => JR.DEFAULT_ROOMS[r] || `방 ${r + 1}`),
    bios: fit(prev.bios, r => JR.BIOS[people[r]] || ''),
    types: fit(prev.types, r => JR.defaultType(NR, r)),
    mode,
    layout: prev.layout || (JR.PRESETS[mode] || JR.PRESETS.A).layout,
    rules: (prev.rules || (JR.PRESETS[mode] || JR.PRESETS.A).rules).map(x => ({ ...x })),
    secret: prev.secret || JR.rid(16),
    roomTokens: fit(prev.roomTokens, () => JR.rid(8)),
    pins: fit(prev.pins, JR.pin4),
    groupTokens: [...Array(NG)].map((_, i) => old[i] || JR.rid(6)),
  };
};
// 예전 설정(nRooms 없음)은 인물 수로, 그것도 없으면 9로 봅니다.
JR.nRooms = s => (s && (s.nRooms || (s.people && s.people.length))) || JR.N_ROOMS;
JR.nGroups = s => s.teams * s.groupsPerTeam;
JR.teamOf = (s, g) => Math.floor(g / s.groupsPerTeam);
JR.groupName = (s, g) => { const t = JR.TEAMS[JR.teamOf(s, g)]; return `${t.sym} ${t.name} ${g + 1}조`; };
JR.teamLabel = t => `${JR.TEAMS[t].sym} ${JR.TEAMS[t].name}`;
JR.place = (s, r) => ((s.places && s.places[r]) || '').trim();
// 영토 이름이 있으면 "홍해", 없으면 "모세의 땅"
JR.landName = (s, r) => JR.place(s, r) || `${s.people[r]}의 땅`;
JR.bio = (s, r) => (s.bios && s.bios[r]) || JR.BIOS[s.people[r]] || '';
JR.isDuel = (s, r) => !!(s.types && s.types[r] === 'duel');
JR.isGrid = s => s.layout === 'grid' && JR.nRooms(s) === 9;
// 라운드 규칙 (round는 1부터)
JR.ruleOf = (s, round) => {
  const x = (s.rules && s.rules[round - 1]) || {};
  return { name: x.name || `${round}라운드`, keep: !!x.keep && round > 1, pts: Number.isFinite(+x.pts) ? +x.pts : 100, bingo: Number.isFinite(+x.bingo) ? +x.bingo : 0, secret: !!x.secret };
};
JR.roundTitle = (s, round) => { const n = JR.ruleOf(s, round).name, d = `${round}라운드`; return n === d ? d : `${d} · ${n}`; };
// 3×3 격자의 가로 3줄 + 세로 3줄 (방 번호 0~8, 왼쪽 위부터 오른쪽으로)
JR.LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
JR.bingoLines = (s, owners) => JR.isGrid(s) ? JR.LINES.filter(L => owners[L[0]] >= 0 && L.every(r => owners[r] === owners[L[0]])) : [];
// 규칙 설명 줄
JR.ruleLines = (s, round) => {
  const R = JR.ruleOf(s, round), o = [];
  o.push(round === 1 ? '모든 영토가 빈 땅에서 시작' : R.keep ? '지난 라운드 영토 그대로 유지' : '모든 영토 초기화');
  o.push(`영토당 ${R.pts}점`);
  if (R.bingo > 0 && JR.isGrid(s)) o.push(`가로·세로 3칸 연결 시 줄당 +${R.bingo}점`);
  return o;
};

// ---------- 동적 QR 코드 (30초마다 바뀌는 4자리) ----------
function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return h >>> 0;
}
JR.QR_WIN = 30000;
JR.roomCode = (secret, r, w) => String(hash32(secret + '|' + r + '|' + w) % 10000).padStart(4, '0');
JR.codeOk = (secret, r, code, t) => {
  const w = Math.floor(t / JR.QR_WIN);
  return [w, w - 1, w + 1].some(x => JR.roomCode(secret, r, x) === String(code));
};
// 화면에 보이는 입장 숫자: 방 번호 + 코드 4자리. 방이 10개 이상이면 방 번호를 두 자리로 씁니다 (예: 3 1234 / 03 1234).
JR.roomNumW = setup => (JR.nRooms(setup) >= 10 ? 2 : 1);
JR.entryLabel = (setup, r, code) => `${String(r + 1).padStart(JR.roomNumW(setup), '0')} ${code}`;
JR.entryLen = setup => JR.roomNumW(setup) + 4;
// 입력한 숫자 → { r, code } (5자리면 방 번호 1자리, 6자리면 2자리)
JR.parseEntry = digits => {
  if (digits.length === 5) return { r: +digits[0] - 1, code: digits.slice(1) };
  if (digits.length === 6) return { r: +digits.slice(0, 2) - 1, code: digits.slice(2) };
  return null;
};


// ---------- 규칙 계산기 ----------
// 기록(events)은 지우지 않고 쌓기만 하고, 현재 상태는 언제나 처음부터 다시 계산합니다.
// 모든 클라이언트가 같은 기록 → 같은 상태를 얻습니다. 규칙에 맞지 않는 기록은 무시하고 이유를 남깁니다.
const evTime = JR.evTime = e => (e.eff != null ? e.eff : e.at);
JR.sortEvents = list => list.filter(e => e && typeof e.at === 'number').sort((a, b) => evTime(a) - evTime(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

JR.undoneSet = function (sorted) {
  const undone = new Set();
  for (let i = sorted.length - 1; i >= 0; i--) {
    const e = sorted[i];
    if (e.type === 'UNDO' && !undone.has(e.id)) undone.add(e.target);
  }
  return undone;
};

JR.compute = function (setup, events, now) {
  const T = setup.teams, GP = setup.groupsPerTeam, NG = T * GP, NR = JR.nRooms(setup);
  const sorted = JR.sortEvents(events);
  const undone = JR.undoneSet(sorted);
  const S = {
    cfg: { ...JR.DEF_CFG }, phase: 'idle', round: 0, roundStart: 0, endAt: 0,
    rooms: [...Array(NR)].map((_, r) => ({ duel: JR.isDuel(setup, r), owner: -1, by: -1, shield: 0, capAt: 0, front: null, queue: [], lost: [], def: null })),
    groups: [...Array(NG)].map((_, i) => ({ i, team: Math.floor(i / GP), loc: -1, caps: 0, tries: 0, got: [], notice: null })),
    cool: {}, scores: Array(T).fill(0), succ: Array(T).fill(0), history: [], feed: [], res: {}, undone, sorted,
    revealed: new Set(),
  };
  const R = S.rooms, G = S.groups, P = r => JR.landName(setup, r);
  const TN = t => JR.TEAMS[t].name;

  // front = { g, g2, since, since2, started, startedAt, npc }
  //   단독 방: g 한 조만. 대결 방: g와 g2(다른 팀). g2가 없으면 기다림 한도 뒤 수비대(npc)와 대결 가능
  const inFront = (rm, gi) => !!rm.front && (rm.front.g === gi || rm.front.g2 === gi);
  const coolUntil = (t, r) => S.cool[t + '-' + r] || 0;
  function blockReason(g, r, x) {
    const rm = R[r];
    if (rm.owner === g.team && !rm.duel) return '우리 팀 땅입니다';
    if (x < rm.shield) return `보호막 ${JR.fmtMs(rm.shield - x)} 남음`;
    const c = coolUntil(g.team, r) - x;
    if (c > 0) return `${JR.fmtMs(c)} 후 재도전 가능`;
    return null;
  }
  const note = (g, x, text, kind) => { g.notice = { at: x, text, kind }; };
  const feed = (x, text, kind, extra) => S.feed.push({ at: x, text, kind, ...extra });
  const queueNotes = (r, x) => R[r].queue.forEach((gi, j) => note(G[gi], x, `${P(r)} 대기 ${j + 1}번째`, 'queue'));
  const waitMsg = (r) => R[r].duel ? `${P(r)} 입장 · 대결 상대를 기다립니다 (${JR.fmtMs(S.cfg.duelWaitSec * 1000)} 지나면 수비대와 대결)` : `${P(r)} 입장 · 담당자가 시작을 누르면 도전합니다`;

  // ---- 방어 요청 ----
  // def = { status: 'ask' | 'coming' | 'declined' | 'noshow', at, by(수락한 조), until(도착 제한) }
  // 주인이 있는 대결 땅에 다른 팀 조가 혼자 들어오면 주인 팀에 방어 요청을 보냄
  function askDefense(r, x) {
    const rm = R[r], f = rm.front;
    if (!rm.duel || !f || f.started || f.g2 >= 0 || rm.owner < 0 || G[f.g].team === rm.owner) { rm.def = null; return; }
    if (rm.def && rm.def.g === f.g) return; // 같은 도전 조에 대한 요청은 그대로
    rm.def = { status: 'ask', at: x, g: f.g, by: -1, until: 0 };
    feed(x, `⚔ ${JR.groupName(setup, f.g)}, ${P(r)}에 도전! ${TN(rm.owner)} 팀은 방어하러 올까요?`, 'def', { r, team: G[f.g].team });
  }
  // 수비대 대결을 시작할 수 있는 시각
  function npcReadyAt(rm) {
    const f = rm.front, d = rm.def, base = f.since + S.cfg.duelWaitSec * 1000;
    if (d && d.status === 'coming') return Infinity;
    if (d && (d.status === 'declined' || d.status === 'noshow')) return Math.min(base, d.at);
    return base;
  }
  const defendingRoom = gi => R.findIndex(rm => rm.def && rm.def.status === 'coming' && rm.def.by === gi);

  // 대결 방의 두 번째 자리를 대기열에서 채움 (앞 조와 다른 팀만)
  function fillSecond(r, x) {
    const rm = R[r], f = rm.front;
    if (!rm.duel || !f || f.started || f.g2 >= 0) return;
    const res = rm.def && rm.def.status === 'coming' ? rm.def.by : -1;
    const j = rm.queue.findIndex(gi => G[gi].team !== G[f.g].team && (res < 0 || gi === res));
    if (j < 0) return;
    const gi = rm.queue.splice(j, 1)[0];
    f.g2 = gi; f.since2 = x; rm.def = null;
    note(G[f.g], x, `${P(r)} 대결 상대 도착: ${JR.groupName(setup, gi)}`, 'turn');
    note(G[gi], x, `${P(r)} 대결 상대: ${JR.groupName(setup, f.g)} · 담당자에게 가세요`, 'turn');
  }
  function promote(r, x) {
    const rm = R[r];
    while (!rm.front && rm.queue.length) {
      const g = G[rm.queue.shift()], why = blockReason(g, r, x);
      if (!why) { rm.front = { g: g.i, g2: -1, since: x, since2: 0, started: false, npc: false }; note(g, x, rm.duel ? waitMsg(r) : `${P(r)} 차례입니다. 담당자에게 가세요`, 'turn'); }
      else { g.loc = -1; note(g, x, `${P(r)}: ${why}. 광장으로 돌아갑니다`, 'bump'); }
    }
    fillSecond(r, x);
    askDefense(r, x);
    queueNotes(r, x);
  }
  function removeGroup(g, x) {
    if (g.loc < 0) return;
    const r = g.loc, rm = R[r], f = rm.front;
    g.loc = -1;
    if (f && f.g === g.i) {
      if (f.g2 >= 0 && !f.started) { f.g = f.g2; f.g2 = -1; f.since = f.since2 || x; f.since2 = 0; note(G[f.g], x, waitMsg(r), 'turn'); fillSecond(r, x); askDefense(r, x); queueNotes(r, x); }
      else { rm.front = null; rm.def = null; promote(r, x); }
    } else if (f && f.g2 === g.i) { f.g2 = -1; f.since2 = 0; if (!f.started) note(G[f.g], x, waitMsg(r), 'turn'); fillSecond(r, x); askDefense(r, x); queueNotes(r, x); }
    else { rm.queue = rm.queue.filter(i => i !== g.i); queueNotes(r, x); }
  }
  function capture(r, g, x, how) {
    const rm = R[r], prev = rm.owner;
    if (prev >= 0 && prev !== g.team) {
      S.cool[prev + '-' + r] = x + S.cfg.coolSec * 1000;
      if (!rm.lost.includes(prev)) rm.lost.push(prev);
    }
    rm.owner = g.team; rm.by = g.i; rm.shield = x + S.cfg.shieldSec * 1000; rm.capAt = x;
    g.caps++; S.succ[g.team]++;
    if (!g.got.includes(r)) g.got.push(r);
    note(g, x, `${how || '성공'}! ${JR.josa(P(r), '을', '를')} 점령했습니다`, 'win');
    const who = JR.groupName(setup, g.i);
    feed(x, prev >= 0 && prev !== g.team ? `${who}, ${TN(prev)} 팀에게서 ${JR.josa(P(r), '을', '를')} 빼앗았습니다!` : `${who}, ${P(r)} 점령!`, 'cap', { r, team: g.team, prev });
  }
  function defend(r, g, x) {
    const rm = R[r];
    rm.shield = x + S.cfg.shieldSec * 1000; S.succ[g.team]++;
    if (!g.got.includes(r)) g.got.push(r);
    note(g, x, `대결 승리! ${JR.josa(P(r), '을', '를')} 지켜 냈습니다`, 'win');
    feed(x, `${JR.groupName(setup, g.i)}, ${JR.josa(P(r), '을', '를')} 지켜 냈습니다!`, 'cap', { r, team: g.team, prev: g.team });
  }
  function endRound(x) {
    R.forEach(rm => { rm.front = null; rm.queue = []; rm.def = null; });
    G.forEach(g => { if (g.loc >= 0) note(g, x, '라운드 종료 · 진행 중이던 도전은 인정되지 않습니다', 'end'); g.loc = -1; });
    const rule = JR.ruleOf(setup, S.round), owners = R.map(rm => rm.owner);
    const cnt = Array(T).fill(0), lines = Array(T).fill(0), pts = Array(T).fill(0);
    owners.forEach(o => { if (o >= 0) cnt[o]++; });
    if (rule.bingo > 0) JR.bingoLines(setup, owners).forEach(L => { lines[owners[L[0]]]++; });
    for (let t = 0; t < T; t++) { pts[t] = cnt[t] * rule.pts + lines[t] * rule.bingo; S.scores[t] += pts[t]; }
    S.history.push({ round: S.round, cnt, lines, pts, rule, succ: S.succ.slice(), endAt: x });
    S.phase = S.round >= S.cfg.rounds ? 'final' : 'ended';
    S.endAt = x;
    feed(x, `${JR.roundTitle(setup, S.round)} 종료`, 'round');
  }
  // 시간이 흐르며 저절로 일어나는 일: 라운드 종료, 입장 후 시작 없음 → 자동 취소
  function deadline(rm) {
    const f = rm.front;
    if (!f || f.started) return Infinity;
    if (rm.duel && f.g2 < 0) { const d = rm.def; if (d && d.status === 'coming') return Math.max(f.since + S.cfg.duelWaitSec * 1000, d.until) + S.cfg.enterSec * 1000; return npcReadyAt(rm) + S.cfg.enterSec * 1000; }
    return Math.max(f.since, f.since2 || 0) + S.cfg.enterSec * 1000;
  }
  function advance(x) {
    for (;;) {
      if (S.phase !== 'running') return;
      let best = S.roundStart + S.cfg.roundSec * 1000, br = -1, kind = '';
      for (let r = 0; r < NR; r++) {
        const d = deadline(R[r]); if (d < best) { best = d; br = r; kind = 'cancel'; }
        const df = R[r].def; if (df && df.status === 'coming' && df.until < best) { best = df.until; br = r; kind = 'noshow'; }
      }
      if (best > x) return;
      if (br < 0) endRound(best);
      else if (kind === 'noshow') {
        const rm = R[br], df = rm.def, gd = G[df.by];
        df.status = 'noshow'; df.at = best;
        S.cool[gd.team + '-' + br] = best + S.cfg.coolSec * 1000;
        note(gd, best, `${P(br)}: 제한 시간 안에 도착하지 않아 방어가 취소되었습니다. ${JR.fmtMs(S.cfg.coolSec * 1000)} 동안 이 땅에 들어갈 수 없습니다`, 'bump');
        if (rm.front) note(G[rm.front.g], best, `${P(br)}: 방어 팀이 오지 않았습니다. 담당자가 수비대와 대결을 시작할 수 있습니다`, 'turn');
      }
      else {
        const rm = R[br], f = rm.front;
        rm.front = null;
        for (const gi of [f.g, f.g2]) if (gi >= 0) { G[gi].loc = -1; note(G[gi], best, `${P(br)}: 시간 안에 시작하지 않아 입장이 취소되었습니다`, 'bump'); }
        promote(br, best);
      }
    }
  }
  function finishFront(r) {
    const f = R[r].front; R[r].front = null; R[r].def = null;
    for (const gi of [f.g, f.g2]) if (gi >= 0) { G[gi].loc = -1; G[gi].tries++; }
    return f;
  }

  function apply(e, x) {
    const gi = e.groupId, r = e.roomId;
    const g = gi != null && gi >= 0 ? G[gi] : null, rm = r != null && r >= 0 ? R[r] : null;
    if ((gi != null && gi >= 0 && !g) || (r != null && r >= 0 && !rm)) return '잘못된 조 또는 방';
    switch (e.type) {
      case 'CONFIG':
        for (const [k] of JR.CFG_INFO) if (e.cfg && Number.isFinite(+e.cfg[k]) && +e.cfg[k] >= 0) S.cfg[k] = +e.cfg[k];
        return null;
      case 'REVEAL':
        if (!(e.round >= 1)) return '잘못된 라운드';
        S.revealed.add(+e.round);
        return null;
      case 'ROUND_START': {
        if (S.phase === 'running') return '이미 라운드가 진행 중입니다';
        if (S.round >= S.cfg.rounds) return '모든 라운드가 끝났습니다';
        S.round++; S.phase = 'running'; S.roundStart = x; S.succ = Array(T).fill(0); S.cool = {};
        S.revealed.add(S.round);
        const rule = JR.ruleOf(setup, S.round);
        R.forEach(m => {
          if (!rule.keep) { m.owner = -1; m.by = -1; m.capAt = 0; }
          m.shield = 0; m.front = null; m.queue = []; m.lost = []; m.def = null;
        });
        G.forEach(g2 => { g2.loc = -1; g2.notice = null; });
        feed(x, `${JR.roundTitle(setup, S.round)} 시작!` + (S.round > 1 ? (rule.keep ? ' · 영토 유지' : ' · 모든 영토 초기화') : ''), 'round');
        return null;
      }
      case 'ROUND_END':
        if (S.phase !== 'running') return '진행 중인 라운드가 없습니다';
        endRound(x);
        return null;
    }
    if (S.phase !== 'running') return S.phase === 'idle' ? '아직 라운드가 시작되지 않았습니다' : '라운드가 끝났습니다. 다음 라운드를 기다려 주세요';
    switch (e.type) {
      case 'ENTER': {
        if (!g || !rm) return '잘못된 조 또는 방';
        if (e.by === 'group' && !JR.codeOk(setup.secret, r, e.code, x)) return 'QR을 다시 찍어 주세요';
        if (g.loc >= 0) return g.loc === r ? '이미 이 방에 입장해 있습니다' : '이미 다른 방에 입장해 있습니다';
        const dr = defendingRoom(g.i);
        if (dr >= 0 && dr !== r) return `${P(dr)} 방어하러 가는 중입니다`;
        const why = blockReason(g, r, x);
        if (why) return why;
        const f = rm.front;
        const resv = rm.def && rm.def.status === 'coming' ? rm.def.by : -1;
        const second = rm.duel && f && !f.started && f.g2 < 0 && G[f.g].team !== g.team && (resv < 0 || resv === g.i);
        if (f && !second && rm.queue.length >= S.cfg.queueMax) return '대기열이 가득 찼습니다';
        g.loc = r;
        if (!f) { rm.front = { g: g.i, g2: -1, since: x, since2: 0, started: false, npc: false }; note(g, x, waitMsg(r), 'turn'); askDefense(r, x); }
        else if (second) {
          f.g2 = g.i; f.since2 = x; rm.def = null;
          note(G[f.g], x, `${P(r)} 대결 상대 도착: ${JR.groupName(setup, g.i)}`, 'turn');
          note(g, x, `${P(r)} 대결 상대: ${JR.groupName(setup, f.g)} · 담당자가 시작을 누르면 대결합니다`, 'turn');
        } else { rm.queue.push(g.i); note(g, x, `${P(r)} 대기 ${rm.queue.length}번째`, 'queue'); }
        return null;
      }
      case 'CANCEL': {
        if (!g || !rm) return '잘못된 조 또는 방';
        if (g.loc !== r) return '이 방에 입장해 있지 않습니다';
        if (inFront(rm, g.i) && rm.front.started) return '이미 도전이 시작되었습니다';
        removeGroup(g, x);
        note(g, x, `${P(r)} 입장을 취소했습니다`, 'info');
        return null;
      }
      case 'START': {
        if (!rm) return '잘못된 방';
        const f = rm.front;
        if (!f) return '입장한 조가 없습니다';
        if (f.started) return '이미 도전 중입니다';
        if (gi != null && gi >= 0 && f.g !== gi) return '화면이 바뀌었습니다. 다시 확인해 주세요';
        if (rm.duel) {
          if (e.npc) {
            if (f.g2 >= 0) return '대결 상대가 와 있습니다. 대결로 시작하세요';
            if (rm.def && rm.def.status === 'coming') return '방어 팀 조가 오는 중입니다';
            if (x < npcReadyAt(rm)) return '아직 대결 상대를 기다리는 시간입니다';
            f.npc = true;
          } else if (f.g2 < 0) return '대결 상대가 아직 없습니다';
        }
        f.started = true; f.startedAt = x;
        for (const k of [f.g, f.g2]) if (k >= 0) note(G[k], x, rm.duel ? (f.npc ? `${P(r)} 수비대와 대결 시작!` : `${P(r)} 대결 시작!`) : `${P(r)} 도전 시작!`, 'play');
        return null;
      }
      case 'SUCCESS': case 'FAIL': {
        if (!rm) return '잘못된 방';
        const f = rm.front;
        if (!f || !f.started) return '진행 중인 도전이 없습니다';
        if (rm.duel && !f.npc) return '대결은 이긴 조를 골라 주세요';
        if (gi != null && gi >= 0 && f.g !== gi) return '화면이 바뀌었습니다. 다시 확인해 주세요';
        const pg = G[f.g];
        finishFront(r);
        if (e.type === 'SUCCESS') {
          if (rm.duel && rm.owner === pg.team) defend(r, pg, x);
          else capture(r, pg, x, rm.duel ? '수비대를 이겼습니다' : '성공');
        } else note(pg, x, rm.duel ? `${P(r)} 수비대에게 졌습니다. 다른 땅에 도전해 보세요` : `${P(r)} 도전 실패. 다른 땅에 도전해 보세요`, 'fail');
        promote(r, x);
        return null;
      }
      case 'DUEL_WIN': {
        if (!rm || !rm.duel) return '대결 부스가 아닙니다';
        const f = rm.front;
        if (!f || !f.started || f.npc) return '진행 중인 대결이 없습니다';
        if (gi !== f.g && gi !== f.g2) return '화면이 바뀌었습니다. 다시 확인해 주세요';
        const loser = G[gi === f.g ? f.g2 : f.g];
        finishFront(r);
        if (rm.owner === g.team) defend(r, g, x); else capture(r, g, x, '대결 승리');
        note(loser, x, `${P(r)} 대결에서 졌습니다. 다른 땅에 도전해 보세요`, 'fail');
        promote(r, x);
        return null;
      }
      case 'VOID': {
        if (!rm) return '잘못된 방';
        if (!rm.front) return '입장한 조가 없습니다';
        const f = rm.front; rm.front = null; rm.def = null;
        for (const k of [f.g, f.g2]) if (k >= 0) { G[k].loc = -1; note(G[k], x, `${P(r)} 도전이 무효 처리되었습니다`, 'bump'); }
        promote(r, x);
        return null;
      }
      case 'DEF_ACCEPT': case 'DEF_DECLINE': {
        if (!g || !rm) return '잘못된 조 또는 방';
        const d = rm.def;
        if (!d || !rm.front || d.g !== rm.front.g) return '방어 요청이 끝났습니다';
        if (g.team !== rm.owner) return '이 땅의 주인 팀이 아닙니다';
        if (d.status !== 'ask') return d.status === 'coming' ? (d.by === g.i ? '이미 방어하러 가는 중입니다' : `${G[d.by].i + 1}조가 이미 방어하러 갑니다`) : '이미 방어를 포기했습니다';
        if (e.type === 'DEF_DECLINE') {
          d.status = 'declined'; d.at = x;
          note(G[rm.front.g], x, `${P(r)}: ${TN(rm.owner)} 팀이 방어를 포기했습니다. 담당자가 수비대와 대결을 시작할 수 있습니다`, 'turn');
          return null;
        }
        if (g.loc >= 0) return '다른 방에 있는 조는 방어하러 갈 수 없습니다';
        if (defendingRoom(g.i) >= 0) return '이미 다른 땅을 방어하러 가는 중입니다';
        const why = blockReason(g, r, x); if (why) return why;
        d.status = 'coming'; d.by = g.i; d.at = x; d.until = x + S.cfg.defArriveSec * 1000;
        note(g, x, `${P(r)} 방어하러 가세요! ${JR.fmtMs(S.cfg.defArriveSec * 1000)} 안에 도착해서 QR을 찍어야 대결이 성립합니다`, 'turn');
        note(G[rm.front.g], x, `${P(r)}: ${JR.groupName(setup, g.i)}가 방어하러 오는 중입니다`, 'turn');
        feed(x, `🛡 ${JR.groupName(setup, g.i)}, ${P(r)} 방어하러 출발!`, 'def', { r, team: g.team });
        return null;
      }
      case 'MOVE': {
        if (!g) return '잘못된 조';
        removeGroup(g, x);
        if (!rm) { note(g, x, '본부가 광장으로 옮겼습니다', 'info'); return null; }
        g.loc = r;
        const f = rm.front;
        if (!f) { rm.front = { g: g.i, g2: -1, since: x, since2: 0, started: false, npc: false }; askDefense(r, x); }
        else if (rm.duel && !f.started && f.g2 < 0 && G[f.g].team !== g.team) { f.g2 = g.i; f.since2 = x; rm.def = null; }
        else rm.queue.push(g.i);
        note(g, x, `본부가 ${P(r)}(으)로 옮겼습니다`, 'info');
        return null;
      }
    }
    return '알 수 없는 기록';
  }

  for (const e of sorted) {
    if (e.type === 'UNDO') { S.res[e.id] = undone.has(e.id) ? { ok: false, reason: '되돌림' } : { ok: true }; continue; }
    if (undone.has(e.id)) { S.res[e.id] = { ok: false, reason: '되돌림' }; continue; }
    const x = evTime(e);
    advance(x);
    const why = apply(e, x);
    S.res[e.id] = why ? { ok: false, reason: why } : { ok: true };
  }
  advance(now);

  S.check = (gi, r, x) => blockReason(G[gi], r, x);
  // 이 조가 지금 이 방에 들어갈 수 있는지 (대기열 포함)
  S.canEnter = (gi, r, x) => {
    const dr = defendingRoom(gi); if (dr >= 0 && dr !== r) return `${P(dr)} 방어하러 가는 중입니다`;
    const why = blockReason(G[gi], r, x); if (why) return why;
    const rm = R[r], f = rm.front, resv = rm.def && rm.def.status === 'coming' ? rm.def.by : -1;
    const second = rm.duel && f && !f.started && f.g2 < 0 && G[f.g].team !== G[gi].team && (resv < 0 || resv === gi);
    return f && !second && rm.queue.length >= S.cfg.queueMax ? '대기열이 가득 찼습니다' : null;
  };
  S.inFront = inFront;
  S.npcReadyAt = r => (R[r].front ? npcReadyAt(R[r]) : Infinity);
  S.defendingRoom = defendingRoom;
  // 이 조에게 온 방어 요청 (조 앱 알림용): 주인 팀이고 광장에 있을 때만
  S.defenseAsks = gi => G[gi].loc >= 0 ? [] : R.map((rm, r) => ({ rm, r })).filter(({ rm }) => rm.def && rm.def.status === 'ask' && rm.owner === G[gi].team && rm.front).map(({ r }) => r);
  S.roundEndAt = S.roundStart + S.cfg.roundSec * 1000;
  S.rule = JR.ruleOf(setup, Math.max(1, S.round));
  S.nextVisible = () => { const n = S.round + 1; return n <= S.cfg.rounds && (!JR.ruleOf(setup, n).secret || S.revealed.has(n)); };
  S.liveLines = () => (S.phase === 'running' && S.rule.bingo > 0) ? JR.bingoLines(setup, R.map(rm => rm.owner)) : [];
  return S;
};

// ---------- 표시용 ----------
JR.describe = function (e, setup, byId) {
  const G = e.groupId != null && e.groupId >= 0 ? JR.groupName(setup, e.groupId) : '';
  const L = e.roomId != null && e.roomId >= 0 ? JR.landName(setup, e.roomId) : '';
  const who = { group: '조 앱', staff: '담당자', admin: '본부', bot: '자동' }[e.by] || e.by || '';
  switch (e.type) {
    case 'ENTER': return `${G} → ${L} 입장 (${who})`;
    case 'CANCEL': return `${G} ${L} 입장 취소 (${who})`;
    case 'START': return `${L} · ${G} ${e.npc ? '수비대와 대결 시작' : '도전 시작'}`;
    case 'SUCCESS': return `${L} · ${G} 성공${e.eff != null && e.by === 'admin' ? ' (정정)' : ''}`;
    case 'FAIL': return `${L} · ${G} 실패${e.eff != null && e.by === 'admin' ? ' (정정)' : ''}`;
    case 'DUEL_WIN': return `${L} · ${G} 대결 승리${e.eff != null && e.by === 'admin' ? ' (정정)' : ''}`;
    case 'VOID': return `${L} 도전 무효 (본부)`;
    case 'REVEAL': return `${e.round}라운드 규칙 공개`;
    case 'DEF_ACCEPT': return `${G} → ${L} 방어 수락`;
    case 'DEF_DECLINE': return `${G} → ${L} 방어 포기`;
    case 'MOVE': return `${G} 위치 강제 수정 → ${e.roomId >= 0 ? L : '광장'}`;
    case 'UNDO': { const t = byId && byId[e.target]; return '되돌리기: ' + (t ? JR.describe(t, setup, byId) : '?'); }
    case 'ROUND_START': return '라운드 시작';
    case 'ROUND_END': return '라운드 종료 (본부)';
    case 'CONFIG': return '설정 변경: ' + Object.entries(e.cfg || {}).map(([k, v]) => ((JR.CFG_INFO.find(c => c[0] === k) || [])[1] || k) + ' ' + v).join(', ');
  }
  return e.type;
};

JR.legendHTML = setup => JR.TEAMS.slice(0, setup.teams).map((t, i) => {
  const gs = [...Array(setup.groupsPerTeam)].map((_, j) => i * setup.groupsPerTeam + j + 1).join('·');
  return `<span class="lg"><svg width="40" height="26" aria-hidden="true"><rect width="40" height="26" rx="5" fill="${t.color}"/><rect width="40" height="26" rx="5" fill="url(#p${i})" opacity=".3"/></svg><b>${t.sym} ${t.name}</b><span class="sub">${gs}조</span></span>`;
}).join('');

// 다음 라운드 규칙 카드 (공개된 경우)
JR.nextRuleHTML = function (setup, st) {
  const n = st.round + 1;
  if (n > st.cfg.rounds) return '';
  if (!st.nextVisible()) return `<div class="rulecard"><b>${n}라운드 규칙은 곧 공개됩니다</b></div>`;
  return `<div class="rulecard"><h3>다음 · ${JR.esc(JR.roundTitle(setup, n))}</h3><ul>${JR.ruleLines(setup, n).map(x => `<li>${JR.esc(x)}</li>`).join('')}</ul></div>`;
};
JR.settlementHTML = function (setup, st) {
  const h = st.history[st.history.length - 1];
  if (!h) return '';
  const last = st.phase === 'final', show = last ? st.scores : h.pts, max = Math.max(1, ...show), T = setup.teams;
  const bar = (c, i) => `<div class="bar"><span>${JR.teamLabel(i)}</span><i style="width:${c / max * 100}%;background:${JR.TEAMS[i].color}"></i><span>${c}점</span></div>`;
  const detail = (x, i) => `${x.cnt[i]}땅×${x.rule.pts}` + (x.lines[i] ? ` + ${x.lines[i]}줄×${x.rule.bingo}` : '');
  let s = `<h2>${last ? '최종 결과' : JR.esc(JR.roundTitle(setup, h.round)) + ' 종료'}</h2>` + show.map((c, i) => bar(c, i)).join('');
  if (last) {
    s += `<table class="rt"><tr><th></th>${st.history.map(x => `<th>${x.round}R</th>`).join('')}<th>합계</th></tr>` +
      [...Array(T)].map((_, i) => `<tr><td>${JR.teamLabel(i)}</td>${st.history.map(x => `<td>${x.pts[i]}</td>`).join('')}<td><b>${st.scores[i]}</b></td></tr>`).join('') + '</table>';
    const top = Math.max(...st.scores), tied = st.scores.map((c, i) => c === top ? i : -1).filter(i => i >= 0);
    if (tied.length > 1) {
      const succ = i => st.history.reduce((a, x) => a + x.succ[i], 0);
      s += `<p><b>동점</b>: ${tied.map(i => JR.TEAMS[i].name).join(', ')} · 참고로 성공 횟수 합계는 ${tied.map(i => JR.TEAMS[i].name + ' ' + succ(i) + '번').join(', ')}입니다.</p>`;
    }
    const best = key => { const m = Math.max(...st.groups.map(g => g[key])); return m > 0 ? st.groups.filter(g => g[key] === m).map(g => JR.groupName(setup, g.i)).join(', ') + ` (${m}번)` : '없음'; };
    s += `<p>최다 점령 조: <b>${best('caps')}</b><br>최다 도전 조: <b>${best('tries')}</b></p>`;
  } else {
    s += `<p>${[...Array(T)].map((_, i) => `${JR.TEAMS[i].name} ${detail(h, i)}`).join(' · ')}</p>`;
    s += `<p>누적 승점: ${st.scores.map((c, i) => `<b>${JR.TEAMS[i].name} ${c}</b>`).join(' · ')}</p>`;
    s += JR.nextRuleHTML(setup, st);
  }
  return s;
};

JR.qrSVG = function (text) {
  if (!window.qrcode) return '<div class="sub">QR 라이브러리를 불러오지 못했습니다. 숫자 코드를 쓰세요.</div>';
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), m = 3;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR 코드"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
};
})();
