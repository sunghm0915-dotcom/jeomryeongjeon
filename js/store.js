// 저장소: Firebase Realtime Database 또는 로컬 테스트(같은 브라우저의 탭끼리)
(function () {
'use strict';
const JR = window.JR = window.JR || {};
const C = window.JR_CONFIG || {};
const FB = C.firebase && C.firebase.databaseURL;
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

const clean = o => JSON.parse(JSON.stringify(o)); // undefined 제거
let eid = null, h = {}, pending = 0;
const setPending = d => { pending += d; h.onPending && h.onPending(pending); };

// ---------------- 로컬 테스트 모드 ----------------
function Local() {
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('jr') : null;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  let seq = 0;
  const emit = () => {
    h.onSetup && h.onSetup(get(`jr:${eid}:setup`, null));
    h.onEvents && h.onEvents(Object.values(get(`jr:${eid}:log`, {})));
  };
  const notify = () => { bc && bc.postMessage({ eid }); emit(); };
  if (bc) bc.onmessage = m => { if (m.data && m.data.eid === eid) emit(); };
  window.addEventListener('storage', ev => { if (ev.key && ev.key.startsWith(`jr:${eid}:`)) emit(); });
  return {
    mode: 'local',
    ready: Promise.resolve(),
    now: () => Date.now(),
    open() { setTimeout(() => { h.onStatus && h.onStatus(true); emit(); }, 0); },
    push(evt) {
      const at = Date.now(), id = at.toString(36).padStart(9, '0') + String(seq++ % 1000).padStart(3, '0') + JR.rid(3);
      const log = get(`jr:${eid}:log`, {});
      log[id] = clean({ ...evt, id, at });
      set(`jr:${eid}:log`, log);
      notify();
      return id;
    },
    async saveSetup(s) { set(`jr:${eid}:setup`, clean(s)); notify(); },
    async wipe() { localStorage.removeItem(`jr:${eid}:log`); notify(); },
    async getCurrent() { return localStorage.getItem('jr:current'); },
    async setCurrent(v) { localStorage.setItem('jr:current', v); },
  };
}

// ---------------- Firebase 모드 ----------------
function Firebase() {
  let db = null, offset = 0, connected = false, base = null;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const ready = (async () => {
    await load(SDK + 'firebase-app-compat.js');
    await load(SDK + 'firebase-database-compat.js');
    window.firebase.initializeApp(C.firebase);
    db = window.firebase.database();
    db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
    db.ref('.info/connected').on('value', s => { connected = !!s.val(); h.onStatus && h.onStatus(connected); });
  })();
  return {
    mode: 'firebase',
    ready,
    now: () => Date.now() + offset,
    open() {
      base = db.ref('ev/' + eid);
      base.child('setup').on('value', s => h.onSetup && h.onSetup(s.val()));
      const map = {}; let t = 0, loaded = false;
      const flush = () => { if (t || !loaded) return; t = setTimeout(() => { t = 0; h.onEvents && h.onEvents(Object.values(map)); }, 20); };
      const log = base.child('log');
      // 첫 불러오기가 끝난 뒤에야 기록을 넘김 (기록이 비어 있어도 한 번은 알림)
      log.once('value', () => { loaded = true; flush(); });
      log.on('child_added', s => { map[s.key] = { ...s.val(), id: s.key }; flush(); });
      log.on('child_changed', s => { map[s.key] = { ...s.val(), id: s.key }; flush(); });
      log.on('child_removed', s => { delete map[s.key]; flush(); });
    },
    push(evt) {
      const ref = base.child('log').push();
      const d = clean(evt);
      d.at = window.firebase.database.ServerValue.TIMESTAMP;
      // 끊긴 상태에서 누른 입력은 누른 시각을 기준으로 인정 (다시 연결되면 전송됨)
      if (!connected) d.eff = Date.now() + offset;
      setPending(1);
      ref.set(d).then(() => setPending(-1), err => { setPending(-1); alert('저장 실패: ' + err.message); });
      return ref.key;
    },
    saveSetup: s => base.child('setup').set(clean(s)),
    wipe: () => base.child('log').remove(),
    getCurrent: async () => (await db.ref('meta/current').once('value')).val(),
    setCurrent: v => db.ref('meta/current').set(v),
  };
}

const impl = FB ? Firebase() : Local();
JR.Store = {
  mode: impl.mode,
  ready: impl.ready,
  now: () => impl.now(),
  get eventId() { return eid; },
  // handlers: onSetup(setup), onEvents(list), onStatus(bool), onPending(n)
  open(eventId, handlers) { eid = eventId; h = handlers || {}; impl.open(); },
  push: evt => impl.push(evt),
  saveSetup: s => impl.saveSetup(s),
  wipe: () => impl.wipe(),
  getCurrent: () => impl.getCurrent(),
  setCurrent: v => impl.setCurrent(v),
  async resolveEvent() {
    await impl.ready;
    return JR.qs('e') || (await impl.getCurrent()) || 'test';
  },
};
JR.eventName = id => ((C.events || []).find(e => e.id === id) || { name: id }).name;
})();
