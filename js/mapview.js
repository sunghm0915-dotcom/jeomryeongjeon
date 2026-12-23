// 지도 그리기 (메인 지도와 조별 앱이 함께 씀). 시안 index.html의 생성 방법을 그대로 옮김.
(function () {
'use strict';
const JR = window.JR;
const W = 1600, H = 900, CX = 800, CY = 470, SX = 1.5, PR = 92, TAU = Math.PI * 2, PARCH = '#e9dcbd';
let N = 9; // 방 개수. build()에서 행사 설정에 맞춰 바뀝니다
const P = (a, r) => [CX + Math.cos(a) * r * SX, CY + Math.sin(a) * r];
const coast = a => 320 + 16 * Math.sin(3 * a + 1) + 9 * Math.sin(7 * a + 2) + 5 * Math.sin(13 * a + .5);
const phi = k => -Math.PI / 2 - Math.PI / N + k * TAU / N + .05 * Math.sin((k % N) * 2.3);
const border = k => {
  const a0 = phi(k), re = coast(a0), o = [];
  for (let s = 0; s <= 20; s++) {
    const r = PR + (re - PR) * s / 20, d = (.07 * Math.sin(r / 22 + k % N) + .035 * Math.sin(r / 8 + (k % N) * 3)) * Math.sin(Math.PI * s / 20);
    o.push(P(a0 + d, r));
  }
  return o;
};
const arc = (a0, a1, rf, n) => { const o = []; for (let j = 1; j < n; j++) { const a = a0 + (a1 - a0) * j / n; o.push(P(a, rf(a))); } return o; };
const dOf = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
const ease = p => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;

JR.MapView = function (svg) {
  let sig = '', R = [], TK = [], NG = 0, SP = 36;

  function build(setup) {
    const esc = JR.esc;
    NG = JR.nGroups(setup);
    N = JR.nRooms(setup);
    const big = N > 9, fs1 = big ? Math.round(40 * 9 / N) : 40, fs2 = big ? 15 : 17;
    SP = big ? 32 : 36;
    let s = `<defs>
<pattern id="wave" width="60" height="22" patternUnits="userSpaceOnUse"><path d="M0 11q15-8 30 0t30 0" fill="none" stroke="#1d3350" stroke-width="2"/></pattern>
<pattern id="p0" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="16" fill="#fff"/></pattern>
<pattern id="p1" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="3.4" fill="#fff"/></pattern>
<pattern id="p2" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0L16 16M16 0L0 16" stroke="#fff" stroke-width="2.4"/></pattern>
<pattern id="p3" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 7q7-6 14 0t14 0" fill="none" stroke="#fff" stroke-width="2.6"/></pattern>
<radialGradient id="plz"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#e7b84a"/></radialGradient>
<filter id="sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000" flood-opacity=".55"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#0f1d2e"/><rect width="${W}" height="${H}" fill="url(#wave)" opacity=".7"/>`;
    s += `<path d="${dOf(arc(0, TAU, coast, 240))}" fill="${PARCH}" filter="url(#sh)"/>`;
    s += `<path d="${dOf(arc(0, TAU, a => coast(a) + 14, 240))}" fill="none" stroke="#3b5878" stroke-width="2" stroke-dasharray="2 10"/>`;
    const terr = [];
    for (let k = 0; k < N; k++) {
      const b0 = border(k), b1 = border(k + 1);
      const pts = [...b0, ...arc(phi(k), phi(k + 1), coast, 30), ...b1.slice().reverse(), ...arc(phi(k + 1), phi(k), () => PR, 10)];
      const d = dOf(pts), mid = (phi(k) + phi(k + 1)) / 2, [lx, ly] = P(mid, PR + (coast(mid) - PR) * .56);
      terr.push({ k, lx, ly });
      // 영토 폭에 맞춰 인물 이름 글자 크기를 줄임 (긴 이름·방이 많을 때 국경선에 걸리지 않게)
      const rl = PR + (coast(mid) - PR) * .56, da = phi(k + 1) - phi(k);
      const avail = .85 * Math.max(rl * da * SX * Math.abs(Math.sin(mid)), (coast(mid) - PR) * SX * Math.abs(Math.cos(mid)) * .55);
      const em = [...(setup.people[k] + '의 땅')].reduce((a, ch) => a + (ch === ' ' ? .35 : /[\x00-\x7f]/.test(ch) ? .55 : 1), 0);
      const fsK = Math.max(22, Math.min(fs1, Math.floor(avail / em)));
      s += `<g class="terr" id="t${k}"><clipPath id="c${k}"><path d="${d}"/></clipPath>
<g class="fillg" clip-path="url(#c${k})"><rect class="base" width="${W}" height="${H}" fill="${PARCH}"/><circle class="spread" cx="${lx}" cy="${ly}" r="0"/><rect class="pat" width="${W}" height="${H}" opacity="0"/><path class="glow" d="${d}"/></g>
<path class="edge" d="${d}"/>
<path class="crack" d="M${(lx - 70).toFixed(0)} ${(ly - 58).toFixed(0)}l26 22-14 18 30 14-10 24 24 16"/>
<g class="flag" transform="translate(${lx - 10} ${ly - 88})" opacity="0"><path d="M0 0v52" stroke="#2a1e0e" stroke-width="4"/><path class="fl" d="M2 2h34l-8 11 8 11H2z"/></g>
<text x="${lx}" y="${ly - 6}" text-anchor="middle" font-family="Do Hyeon" font-size="${fsK}" fill="#1d160b">${esc(setup.people[k])}의 땅</text>
<text x="${lx}" y="${ly + 20}" text-anchor="middle" font-family="Noto Sans KR" font-weight="600" font-size="${fs2}" fill="#5a4a2c">${esc(setup.rooms[k])}</text>
<g class="shield" transform="translate(${lx + 70} ${ly - 78})" opacity="0"><path d="M0 -24l22 8v14c0 14-10 24-22 30C-12 22-22 12-22-2v-14z" fill="#fff" stroke="#1d160b" stroke-width="3"/><text class="st" y="6" text-anchor="middle" font-family="Do Hyeon" font-size="17" fill="#1d160b"></text></g>
<text class="lt" x="${lx}" y="${ly + 100}" text-anchor="middle" font-family="Noto Sans KR" font-weight="800" font-size="18" fill="#fff" stroke="#1d160b" stroke-width="4" paint-order="stroke"></text>
</g>`;
    }
    for (const k of [...new Set([1, 4, 7].map(j => Math.round(j * N / 9)))].filter(k => k < N)) { const b = border(k); for (const j of [15, 17]) { const [x, y] = b[j]; s += `<path d="M${x - 18} ${y + 10}l18-26 18 26z" fill="#b59a6a" stroke="#6d5634" stroke-width="2"/>`; } }
    s += `<ellipse cx="${CX}" cy="${CY}" rx="${PR * SX}" ry="${PR}" fill="url(#plz)" stroke="#8a6420" stroke-width="4"/>
<text x="${CX}" y="${CY + 4}" text-anchor="middle" font-family="Do Hyeon" font-size="46" fill="#3a2a08">${JR.PLAZA.title}</text>
<text x="${CX}" y="${CY + 32}" text-anchor="middle" font-family="Noto Sans KR" font-weight="600" font-size="15" fill="#6b4e12">${JR.PLAZA.verse}</text>
<g transform="translate(1480 120)" opacity=".8"><circle r="44" fill="none" stroke="#3b5878" stroke-width="2"/><path d="M0-58l9 58h-18z" fill="#e7b84a"/><path d="M0 58l9-58h-18z" fill="#3b5878"/><text y="-64" text-anchor="middle" font-family="Do Hyeon" font-size="20" fill="#e7b84a">북</text></g>
<g id="toks">`;
    for (let i = 0; i < NG; i++) {
      const t = JR.TEAMS[JR.teamOf(setup, i)];
      s += `<g id="g${i}" class="tok"><circle class="me" r="25" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 5" opacity="0"/><circle class="wait" r="22" fill="none" stroke="#fff" stroke-width="3" opacity="0"/><circle r="17" fill="${t.color}" stroke="#0b1420" stroke-width="3"/><text y="5" text-anchor="middle" font-family="Noto Sans KR" font-weight="800" font-size="13" fill="${t.ink}">${t.sym}${i + 1}</text></g>`;
    }
    s += '</g>';
    svg.innerHTML = s;
    R = terr.map(t => ({ ...t, el: svg.querySelector('#t' + t.k), shown: -2, anim: null }));
    TK = [...Array(NG)].map((_, i) => { const p = plazaPos(i); return { i, el: svg.querySelector('#g' + i), x: p[0], y: p[1], fx: 0, fy: 0, tx: p[0], ty: p[1], t0: -1 }; });
  }
  const plazaPos = i => { const a = -Math.PI / 2 + i * TAU / NG; return [CX + Math.cos(a) * 108, CY + Math.sin(a) * 66]; };
  const slotPos = (r, j) => [r.lx - SP * 1.5 + (j % 4) * SP, r.ly + 56 + Math.floor(j / 4) * SP];

  function paint(r, team, animate, ts) {
    const el = r.el, sp = el.querySelector('.spread'), base = el.querySelector('.base');
    const col = team < 0 ? PARCH : JR.TEAMS[team].color;
    if (animate) { sp.setAttribute('fill', col); r.anim = { t0: ts, prev: base.getAttribute('fill') }; }
    else { base.setAttribute('fill', col); sp.setAttribute('r', 0); r.anim = null; }
    const pt = el.querySelector('.pat');
    if (team < 0) pt.setAttribute('opacity', 0); else { pt.setAttribute('fill', `url(#p${team})`); pt.setAttribute('opacity', .22); }
    const f = el.querySelector('.flag');
    f.setAttribute('opacity', team < 0 ? 0 : 1);
    f.classList.toggle('plant', animate && team >= 0);
    if (team >= 0) f.querySelector('.fl').setAttribute('fill', JR.TEAMS[team].color);
  }

  // view: null(메인 지도) 또는 { team, me }
  function update(setup, st, now, view, ts) {
    const s2 = JSON.stringify([setup.people, setup.rooms, setup.teams, setup.groupsPerTeam]);
    if (s2 !== sig) { sig = s2; build(setup); }
    const vt = view ? view.team : null, me = view ? view.me : null, running = st.phase === 'running';
    for (const r of R) {
      const rs = st.rooms[r.k], cl = r.el.classList;
      if (rs.owner !== r.shown) { paint(r, rs.owner, r.shown !== -2, ts); r.shown = rs.owner; }
      cl.toggle('play', running && !!(rs.front && rs.front.started));
      const sh = r.el.querySelector('.shield'), left = running ? rs.shield - now : 0;
      sh.setAttribute('opacity', left > 0 ? 1 : 0);
      if (left > 0) sh.querySelector('.st').textContent = JR.fmtMs(left);
      let lost = false, enemy = false, lt = '';
      if (vt != null) {
        lost = rs.lost.includes(vt) && rs.owner !== vt;
        enemy = rs.owner >= 0 && rs.owner !== vt && !lost;
        if (lost) { const c = (st.cool[vt + '-' + r.k] || 0) - now; lt = c > 0 ? `빼앗김 · ${JR.fmtMs(c)} 후 재도전` : '빼앗김 · 재도전 가능'; }
        else if (rs.owner === vt) lt = `우리 땅 · ${rs.by + 1}조`;
      }
      cl.toggle('lost', lost); cl.toggle('enemy', enemy);
      const ltEl = r.el.querySelector('.lt'); if (ltEl.textContent !== lt) ltEl.textContent = lt;
      if (r.anim) {
        const p = Math.min(1, (ts - r.anim.t0) / 900), e = 1 - (1 - p) ** 3, sp = r.el.querySelector('.spread');
        r.el.querySelector('.base').setAttribute('fill', r.anim.prev);
        sp.setAttribute('r', e * 900);
        if (p >= 1) { r.el.querySelector('.base').setAttribute('fill', sp.getAttribute('fill')); sp.setAttribute('r', 0); r.anim = null; }
      }
    }
    for (const t of TK) {
      const g = st.groups[t.i];
      let p, waiting = false;
      if (!g || g.loc < 0) p = plazaPos(t.i);
      else {
        const rs = st.rooms[g.loc], r = R[g.loc];
        const front = rs.front && rs.front.g === t.i;
        waiting = front && !rs.front.started;
        p = slotPos(r, front ? 0 : 1 + rs.queue.indexOf(t.i));
      }
      if (p[0] !== t.tx || p[1] !== t.ty) { t.fx = t.x; t.fy = t.y; t.tx = p[0]; t.ty = p[1]; t.t0 = ts; }
      if (t.t0 >= 0) { const q = Math.min(1, (ts - t.t0) / 800), e = ease(q); t.x = t.fx + (t.tx - t.fx) * e; t.y = t.fy + (t.ty - t.fy) * e; if (q >= 1) t.t0 = -1; }
      t.el.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})`);
      t.el.style.display = vt == null || (g && g.team === vt) ? '' : 'none';
      t.el.querySelector('.me').setAttribute('opacity', me === t.i ? 1 : 0);
      t.el.classList.toggle('waiting', waiting);
    }
  }
  return { update };
};
})();
