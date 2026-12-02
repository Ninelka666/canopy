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
async function start() {
  const [w, h] = $('res').value.split('x').map(Number); G.W = w; G.H = h; G.dens = +$('dens').value;
  G.mode = document.querySelector('input[name=mode]:checked').value;
  if (G.mode === 'EXPORT') { try { dirHandle = await showDirectoryPicker({ mode: 'readwrite' }); } catch (e) { return; } }
  $('panel').hidden = true; $('badge').hidden = G.mode === 'PLAY';
  for (const m of G.modules) m.init && m.init();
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
  if (e.code === 'Escape' && G.running) { exporting = false; G.running = false; if (rec) rec.stop(); $('panel').hidden = false; } });
$('go').onclick = start;
window.__start = start;
