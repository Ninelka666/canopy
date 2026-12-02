// STAGE 5 / minimap: rotating radar with resources (item colours, rarer = bigger), enemies, NPCs, points of interest
const MM = { r: 85, range: 75 };
G.use('minimap', {
  init() { MM.c = $('mm'); MM.x = MM.c.getContext('2d'); },
  update() {
    const show = G.state === 'play' || G.state === 'dialog'; MM.c.hidden = !show; if (!show || G.frame % 2) return;
    const x = MM.x, R_ = MM.r, y = G.camYaw, cs = Math.cos(y), sn = Math.sin(y), k = R_ / MM.range;
    const P = (wx, wz) => { const dx = wx - PL.x, dz = wz - PL.z, fx = -sn, fz = -cs, rx = cs, rz = -sn; return [R_ + (dx * rx + dz * rz) * k, R_ - (dx * fx + dz * fz) * k]; };
    x.clearRect(0, 0, R_ * 2, R_ * 2); x.save(); x.beginPath(); x.arc(R_, R_, R_ - 1, 0, 6.283); x.clip(); x.fillStyle = 'rgba(10,14,30,.78)'; x.fillRect(0, 0, R_ * 2, R_ * 2);
    x.strokeStyle = 'rgba(138,216,255,.18)'; for (const f of [.33, .66]) { x.beginPath(); x.arc(R_, R_, R_ * f, 0, 6.283); x.stroke(); }
    for (const e of VIL.gath) { if (!e.alive) continue; const [px, py] = P(e.x, e.z); if (Math.hypot(px - R_, py - R_) > R_) continue; const it = ITEMS[e.id], big = it.rar === 'c' ? 1.8 : it.rar === 'u' ? 2.4 : 3.2; x.fillStyle = '#' + it.c.toString(16).padStart(6, '0'); x.beginPath(); x.arc(px, py, big, 0, 6.283); x.fill(); if (it.rar === 'r' || it.rar === 'e') { x.strokeStyle = '#fff'; x.lineWidth = 1; x.stroke(); } }
    x.fillStyle = '#ff4a5a'; for (const e of EN.list) { if (e.dead) continue; const [px, py] = P(e.x, e.z); x.fillRect(px - 2, py - 2, e.d.boss ? 7 : 4, e.d.boss ? 7 : 4); }
    x.font = 'bold 11px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const n of VIL.npcs) { if (!n.mesh.visible) continue; const [px, py] = P(n.x, n.z); x.fillStyle = '#ffd86a'; x.beginPath(); x.arc(px, py, 3.6, 0, 6.283); x.fill(); }
    if (ROOM.village) for (const [k2, lab] of [['camp', 'C'], ['ruins', 'R'], ['tower', 'T'], ['tree', 'O'], ['cave', 'V'], ['arena', 'B'], ['pond', 'P']]) { const [px, py] = P(POI[k2].x, POI[k2].z); const d = Math.hypot(px - R_, py - R_), a = Math.atan2(py - R_, px - R_), qx = d > R_ - 9 ? R_ + Math.cos(a) * (R_ - 9) : px, qy = d > R_ - 9 ? R_ + Math.sin(a) * (R_ - 9) : py; x.fillStyle = '#8ad8ff'; x.fillText(lab, qx, qy); }
    x.restore(); x.strokeStyle = '#8ad8ff'; x.lineWidth = 2; x.beginPath(); x.arc(R_, R_, R_ - 1, 0, 6.283); x.stroke();
    x.save(); x.translate(R_, R_); x.rotate(PL.face - y + Math.PI); x.fillStyle = '#5ee6c8'; x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 6); x.lineTo(-5, 6); x.closePath(); x.fill(); x.restore();
  }
});
