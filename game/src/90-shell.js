// STAGE 1 / shell: start panel, PLAY / RECORD / EXPORT PNG FRAMES, fps badge
let rec = null, dirHandle = null, exporting = false, fpsN = 0, fpsT = performance.now(), last = 0, acc = 0;
function pickMime() { for (const m of ['video/mp4;codecs=avc1.640033', 'video/mp4;codecs=avc1', 'video/webm;codecs=h264', 'video/webm;codecs=vp9', 'video/webm']) if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m; return ''; }
function startRecord() {
  const mime = pickMime(), chunks = [], stream = $('c').captureStream(60);
  rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 48e6 });
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mime })); a.download = 'tower.' + (mime.includes('mp4') ? 'mp4' : 'webm'); a.click(); };
  rec.start(1000);
}
function renderPanel() {
  const keep = id => ($(id) ? $(id).value : null), res = keep('res') || 'auto', dens = keep('dens') || '1', mode = (document.querySelector('input[name=mode]:checked') || {}).value || 'PLAY';
  $('panel').innerHTML = `<h1>${tr('TOWER OF INFINITE WORLDS')}</h1><div>${tr('Stage 5: Lyrenvale village, quests, resources, relics')}</div>
  <div id="langrow">${tr('Language')}: <button data-l="en" class="${LANG.cur === 'en' ? 'on' : ''}">English</button><button data-l="ru" class="${LANG.cur === 'ru' ? 'on' : ''}">Русский</button></div>
  <label>${tr('Resolution')} <select id="res">${[['auto', tr('Fit window')], ['1280x720', '1280x720'], ['1920x1080', '1920x1080'], ['2560x1440', '2560x1440'], ['3840x2160', '3840x2160']].map(([v, l]) => `<option value="${v}" ${v === res ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>${tr('Density')} <select id="dens">${['1', '1.5', '2'].map(v => `<option value="${v}" ${v === dens ? 'selected' : ''}>${v}x</option>`).join('')}</select></label>
  ${[['PLAY', 'PLAY (external screen recording)'], ['RECORD', 'RECORD (canvas, H.264, ~48 Mbit/s)'], ['EXPORT', 'EXPORT PNG FRAMES (deterministic, 1/60 s steps)']].map(([v, l]) => `<label><input type="radio" name="mode" value="${v}" ${v === mode ? 'checked' : ''}> ${tr(l)}</label>`).join('')}
  ${SAVE.read() ? `<div style="color:#8aff8a">${tr('Saved game')}: ${SAVE.read().hero.name}, ${tr('Lv')} ${SAVE.read().prog.lvl}, ${tr('Quests done')} ${SAVE.read().prog.count}</div><div><button id="cont" class="cont">${tr('CONTINUE')}</button><button id="go">${tr('NEW GAME')}</button></div>` : `<button id="go">${tr('START')}</button>`}
  <div><button id="scode">${tr('Copy save code')}</button><button id="lcode">${tr('Load save code')}</button></div>`;
  $('go').onclick = () => { if (SAVE.read() && !confirm(tr('Start a new game? Your current save will be overwritten.'))) return; SAVE.clear(); start(); }; if ($('cont')) $('cont').onclick = () => start(SAVE.read());
  $('scode').onclick = () => { if (!window.__playing && !SAVE.read()) return alert(tr('Nothing to save yet.')); const c = window.__playing ? SAVE.code() : btoa(unescape(encodeURIComponent(JSON.stringify(SAVE.read())))); (navigator.clipboard ? navigator.clipboard.writeText(c).then(() => alert(tr('Save code copied.')), () => prompt(tr('Copy your save code:'), c)) : prompt(tr('Copy your save code:'), c)); };
  $('lcode').onclick = () => { const c = prompt(tr('Paste a save code:')); if (!c) return; try { const d = SAVE.decode(c); try { localStorage.setItem(SAVE.key, JSON.stringify(d)); } catch (e) {} window.__loaded = d; start(d); } catch (e) { alert(tr('Invalid save code.')); } }; $('langrow').onclick = e => { const b = e.target.closest('button'); if (!b) return; LANG.cur = b.dataset.l; try { localStorage.setItem('toiw_lang', LANG.cur); } catch (x) {} if (window.__started) location.reload(); else renderPanel(); };
}
async function start(cont) {
  window.__started = true; localize(); $('hint').textContent = tr('WASD move | Shift sprint | Space dodge roll | F interact | Left click (or J) attack | Middle click (K/R) special | B block | I bag | H salve | Right mouse drag or Q/E camera | Esc menu'); document.documentElement.lang = LANG.cur;
  const rv = $('res').value, [w, h] = rv === 'auto' ? [innerWidth & ~1, innerHeight & ~1] : rv.split('x').map(Number); G.W = w; G.H = h; G.dens = +$('dens').value;
  G.mode = document.querySelector('input[name=mode]:checked').value;
  if (G.mode === 'EXPORT') { try { dirHandle = await showDirectoryPicker({ mode: 'readwrite' }); } catch (e) { return; } }
  $('panel').hidden = true; $('badge').hidden = G.mode === 'PLAY';
  for (const m of G.modules) m.init && m.init();
  if (cont && cont.hero) SAVE.apply(cont);
  if (G.mode === 'RECORD') startRecord();
  G.running = true; last = performance.now(); requestAnimationFrame(loop);
  if (G.mode === 'EXPORT') exportLoop();
}
const draw = () => POST.render();
function loop(now) {
  if (!G.running || G.mode === 'EXPORT') return;
  acc += Math.min(.25, (now - last) / 1000); last = now;
  while (acc >= DT) { G.update(); acc -= DT; }
  draw(); fpsN++;
  if (now - fpsT >= 1000) { $('badge').textContent = (G.mode === 'RECORD' ? 'REC ' : '') + fpsN + ' FPS'; fpsN = 0; fpsT = now; }
  requestAnimationFrame(loop);
}
async function exportLoop() { // exactly 1/60 s of game time per frame, independent of wall clock
  exporting = true; let n = 0;
  while (exporting) {
    G.update(); draw();
    const blob = await new Promise(r => $('c').toBlob(r, 'image/png'));
    const fh = await dirHandle.getFileHandle('frame_' + String(n++).padStart(6, '0') + '.png', { create: true });
    const ws = await fh.createWritable(); await ws.write(blob); await ws.close();
    $('badge').textContent = 'EXPORT ' + n + ' frames  t=' + (n / 60).toFixed(2) + 's  (Esc = stop)';
  }
}
addEventListener('keydown', e => { if (e.code === 'Escape' && ['dialog', 'shop', 'bag'].includes(G.state)) { closeDlg(); return; }
  if (e.code === 'Escape' && G.running) { SAVE.write();  exporting = false; G.running = false; if (rec) rec.stop(); $('panel').hidden = false; } });
renderPanel();
window.__start = start;
