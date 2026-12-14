/* Road to Midnight mini games overlay v5 */
window.RTM_MG = function (host, o) {
/* Mini-game overlay. Params: host (empty element), o = { game, mascot, label, opensAt (ms), onClose } */
var W = 1080, H = 1920;
var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
if (host._mgStop) host._mgStop();
var alive = true, rafId = 0, timers = [];
var CSS = ':host{all:initial}' +
'*{box-sizing:border-box}' +
'.wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 70% at 50% 0%,#24407F 0%,#14285A 45%,#0B1636 100%);overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;animation:wrapIn .28s ease}' +
'@keyframes wrapIn{0%{opacity:0;transform:scale(1.04)}}' +
'.stage{position:relative;width:1080px;height:1920px;flex:none;overflow:hidden;font-family:Fredoka,system-ui,sans-serif;color:#fff}' +
'button{font-family:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}' +
'canvas.game{position:absolute;inset:0;width:1080px;height:1920px;display:block}' +
'.fx{position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:40}' +
'.top{position:absolute;left:0;right:0;top:0;height:190px;display:flex;align-items:center;justify-content:space-between;padding:56px 44px 0;z-index:45;pointer-events:none}' +
'.top>*{pointer-events:auto}' +
'.ib{width:112px;height:112px;border-radius:38px;background:rgba(255,255,255,.13);border:3px solid rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font-size:54px;font-weight:600}' +
'.ib:active{transform:scale(.94)}' +
'.tt{font-size:52px;font-weight:600;letter-spacing:.5px;text-shadow:0 4px 18px rgba(0,0,0,.35)}' +
'.btn{height:132px;padding:0 64px;border-radius:66px;font-size:50px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:18px;transition:transform .12s}' +
'.btn:active{transform:scale(.95)}' +
'.gold{background:linear-gradient(180deg,#FFD866,#F2B21B);color:#3A2400;box-shadow:0 10px 0 #B97F00,0 18px 40px rgba(242,178,27,.35)}' +
'.ghost{background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.28);color:#fff}' +
'.smw{position:absolute;left:180px;top:200px;width:720px;height:1110px}' +
'.sm{width:100%;height:100%;overflow:visible;transform-origin:50% 92%}' +
'.sm.wob{animation:wob .6s ease}.sm.jump{animation:jump .9s ease}' +
'@keyframes wob{25%{transform:rotate(-4deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-1.5deg)}}' +
'@keyframes jump{20%{transform:scale(1.06,.92)}45%{transform:translateY(-90px) scale(.96,1.05)}70%{transform:translateY(0) scale(1.05,.95)}85%{transform:scale(.98,1.02)}}' +
'.sm .pop{transform-box:fill-box;transform-origin:center;animation:pop .35s cubic-bezier(.3,1.6,.5,1)}' +
'@keyframes pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}' +
'.tray{position:absolute;left:0;right:0;bottom:0;height:600px;background:rgba(6,13,36,.82);border-radius:70px 70px 0 0;border-top:3px solid rgba(255,255,255,.14);z-index:5}' +
'.tabs{display:flex;justify-content:center;gap:12px;padding:32px 20px 0}' +
'.tab{width:118px;height:124px;border-radius:38px;background:rgba(255,255,255,.08);border:3px solid transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:28px;font-weight:500;opacity:.75}' +
'.tab .em{font-size:50px;line-height:60px}' +
'.sm .prop{transform-box:fill-box;transform-origin:center;animation:prop .25s linear infinite}' +
'@keyframes prop{50%{transform:scaleX(.12)}}' +
'.sm .tw{animation:smtw 1.6s ease-in-out infinite}' +
'@keyframes smtw{50%{opacity:.45}}' +
'.sm .fall{animation:smfall 1.2s linear infinite}' +
'@keyframes smfall{0%{transform:translateY(0);opacity:1}100%{transform:translateY(60px);opacity:0}}' +
'.sm .spark{transform-box:fill-box;transform-origin:center;animation:spk .3s steps(2) infinite}' +
'@keyframes spk{50%{transform:scale(.8) rotate(20deg)}}' +
'.land{position:absolute;left:140px;right:140px;bottom:120px;z-index:8;font-size:62px;height:160px;border-radius:80px}' +
'.land.off{opacity:.35;pointer-events:none}' +
'.tab.on{border-color:#FFD866;background:rgba(255,216,102,.14);opacity:1;color:#FFD866}' +
'.items{display:flex;gap:24px;padding:30px 50px 0;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}' +
'.items::-webkit-scrollbar{display:none}' +
'.it{flex:none;width:190px;height:190px;border-radius:46px;background:rgba(255,255,255,.1);border:4px solid transparent;display:flex;align-items:center;justify-content:center;position:relative}' +
'.it svg{width:150px;height:150px}' +
'.it.on{border-color:#FFD866;background:rgba(255,216,102,.16)}' +
'.it.on::after{content:"\\2713";position:absolute;right:-8px;top:-8px;width:52px;height:52px;border-radius:50%;background:#FFD866;color:#3A2400;font-size:34px;font-weight:700;display:flex;align-items:center;justify-content:center}' +
'.none{font-size:80px;opacity:.5}' +
'.acts{position:absolute;left:50px;right:50px;bottom:56px;display:flex;gap:30px}' +
'.acts .btn{flex:1;padding:0}' +
'.ov{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(4,9,26,.62)}' +
'.ov.on{display:flex}' +
'.card{width:900px;padding:64px 64px 60px;border-radius:72px;background:linear-gradient(180deg,#1F3A78,#122658);border:3px solid rgba(255,255,255,.2);box-shadow:0 40px 90px rgba(0,0,0,.5);text-align:center;position:relative;animation:cardIn .4s cubic-bezier(.3,1.4,.5,1)}' +
'@keyframes cardIn{0%{transform:scale(.8);opacity:0}}' +
'.card h2{margin:0;font-size:84px;font-weight:700}' +
'.cx{position:absolute;right:28px;top:28px;width:96px;height:96px;border-radius:32px;background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.2);font-size:46px;font-weight:600;display:flex;align-items:center;justify-content:center}' +
'.cx:active{transform:scale(.94)}' +
'.k{font-size:32px;letter-spacing:8px;color:#FFD866;font-weight:600}' +
'.rules{margin:40px 0 50px;display:flex;flex-direction:column;gap:22px;text-align:left}' +
'.rules div{display:flex;align-items:center;gap:26px;font-size:40px;line-height:1.25;padding:22px 30px;border-radius:34px;background:rgba(255,255,255,.08)}' +
'.rules i{font-style:normal;font-size:56px;width:70px;text-align:center;flex:none}' +
'.card .btn{width:100%;padding:0}' +
'.big{font-size:230px;font-weight:700;line-height:1;margin:16px 0 0;color:#FFD866;text-shadow:0 10px 40px rgba(255,216,102,.35)}' +
'.bestl{font-size:42px;opacity:.8;margin-top:10px}' +
'.newr{display:none;margin:26px auto 0;padding:12px 34px;border-radius:40px;background:#FFD866;color:#3A2400;font-size:38px;font-weight:700;width:max-content;animation:pulse 1s ease-in-out infinite}' +
'.newr.on{display:block}' +
'@keyframes pulse{50%{transform:scale(1.08)}}' +
'.rmasc{height:230px;margin:20px 0 10px}' +
'.rbtns{display:flex;flex-direction:column;gap:26px;margin-top:20px}' +
'.lock{margin-top:36px;font-size:34px;opacity:.8}' +
'.lock b{color:#FFD866;font-variant-numeric:tabular-nums;font-weight:600}' +
'.smsg{font-size:46px;margin-top:20px;opacity:.9}' +
'.lockpill{position:absolute;left:50%;top:200px;transform:translateX(-50%);z-index:9;white-space:nowrap;padding:16px 34px;border-radius:50px;background:rgba(5,12,34,.6);border:3px solid rgba(255,216,102,.35);font-size:34px;pointer-events:none}' +
'.fnote{margin:22px auto 6px;max-width:860px;text-align:center;font-size:28px;line-height:1.3;color:#BFE6FF;opacity:.9}' +
'.lockpill b{color:#FFD866;font-variant-numeric:tabular-nums;font-weight:600}';

var GAMES = {
  snowman: { title: 'Napravi Sneška Belića' },
  throw: { title: 'Grudvanje' },
  stack: { title: 'Slaži poklone' },
  clock: { title: 'Zaustavi u ponoć' },
  sleigh: { title: 'Deda Mrazov let' }
};
var game = GAMES[o.game] ? o.game : 'throw';
var M = o.mascot || '';
var lockLine = '<div class="lock">🔒 ' + (o.label || 'Ova kućica') + ' se otključava za <b class="cd">--:--:--</b></div>';

var html = '<style>' + CSS + '</style><div class="wrap"><div class="stage">';
html += '<div class="top"><button class="ib x" aria-label="Zatvori">✕</button><div class="tt">' + GAMES[game].title + '</div><button class="ib mute" aria-label="Zvuk">🔊</button></div>';
if (game === 'snowman') {
  html += '<div class="smw"><svg class="sm" viewBox="0 -40 600 950"><defs><radialGradient id="sg" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#EAF1FF"/><stop offset="1" stop-color="#A9BEE6"/></radialGradient></defs>' +
    '<ellipse cx="300" cy="880" rx="270" ry="34" fill="rgba(0,6,30,.35)"/><g data-slot="back"></g><g data-slot="hands"></g>' +
    '<circle cx="300" cy="690" r="190" fill="url(#sg)"/><ellipse cx="300" cy="530" rx="120" ry="22" fill="#9FB5E2" opacity=".35"/>' +
    '<circle cx="300" cy="425" r="140" fill="url(#sg)"/><ellipse cx="300" cy="306" rx="86" ry="16" fill="#9FB5E2" opacity=".35"/>' +
    '<circle cx="300" cy="215" r="105" fill="url(#sg)"/>' +
    '<g data-slot="outfit"></g><g data-slot="neck"></g><g data-slot="mouth"></g><g data-slot="eyes"></g><g data-slot="nose"></g><g data-slot="hat"></g><g data-slot="extra"></g></svg></div>' +
    '<div class="tray"><div class="tabs"></div><div class="items"></div><div class="acts"><button class="btn ghost rand">🎲 Nasumično</button><button class="btn gold done">Gotovo ✓</button></div></div>';
} else {
  html += '<canvas class="game" width="1080" height="1920"></canvas>';
  if (game === 'sleigh') html += '<button class="btn gold land" style="display:none">SLETI \uD83D\uDEF7</button>';
  var RULES = {
    throw: [['\uD83D\uDC46', 'Prevuci prema gore ili dodirni Sneška Belića'], ['\u26C4', 'Pogodak = +1 bod, 5 zaredom = duplo'], ['\u2B50', 'Zlatni Sneško Belić = +3'], ['\uD83D\uDE48', 'Ne gađaj maskotu! \u22122']],
    stack: [['\uD83D\uDC46', 'Dodirni bilo gdje da spustiš poklon'], ['\u2702\uFE0F', 'Što visi preko ivice, otpada'], ['\u2728', 'Savršeno spuštanje = poklon zadržava veličinu']],
    clock: [['\uD83D\uDD5B', 'Kazaljka se vrti \u2014 dodirni da je zaustaviš na XII'], ['\u2B50', 'Tačno u ponoć = 100 bodova + vatromet'], ['\uD83C\uDF00', '5 rundi, svaka brža']],
    sleigh: [['\uD83D\uDEF7', 'Deda Mraz polijeće \u2014 što duže leti, to više bodova'], ['\uD83D\uDC46', 'Dodirni SLETI prije nego što se irvasi umore'], ['\u2744', '3 leta \u2014 samo za zabavu, bez uloga']]
  };
  var rules = RULES[game];
  html += '<div class="ov intro on"><div class="card"><button class="cx" aria-label="Zatvori">\u2715</button><div class="k">DOK ČEKAŠ</div><h2>' + GAMES[game].title + '</h2><div class="rules">' +
    rules.map(function (r) { return '<div><i>' + r[0] + '</i>' + r[1] + '</div>'; }).join('') +
    '</div><div class="fnote">🎮 Mini-igra je besplatna, zabavnog karaktera i ne uključuje novčane uplate, uloge ni dobitke.</div><button class="btn gold start">Idemo!</button>' + lockLine + '</div></div>';
}
html += '<div class="ov res"><div class="card"><div class="k rk"></div><div class="rscore"><div class="big rbig">0</div><div class="bestl rbest"></div><div class="newr">Novi rekord!</div></div>' +
  '<div class="smsg rmsg"></div><img class="rmasc" src="' + M + '" alt=""><div class="fnote">🎮 Mini-igra je besplatna, zabavnog karaktera i ne uključuje novčane uplate, uloge ni dobitke.</div><div class="rbtns"><button class="btn gold again">Igraj ponovo</button><button class="btn ghost back">Nazad u selo</button></div>' + lockLine + '</div></div>';
html += '<canvas class="fx" width="1080" height="1920"></canvas></div></div>';
root.innerHTML = html;
host.style.display = 'block';

var $ = function (sel) { return root.querySelector(sel); };
var stage = $('.stage');
function fit() { if (!alive) return; var w = host.clientWidth || 390, h = host.clientHeight || 844; stage.style.transform = 'scale(' + Math.min(w / W, h / H) + ')'; }
fit(); var ro = null; try { ro = new ResizeObserver(fit); ro.observe(host); } catch (e) {}
function pt(e) { var r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function later(fn, ms) { timers.push(setTimeout(function () { if (alive) fn(); }, ms)); }

var store = {
  get: function (k, d) { try { var v = localStorage.getItem('rtm_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('rtm_' + k, JSON.stringify(v)); } catch (e) {} }
};
var mem = host._mgMem || (host._mgMem = {});
function getBest(k) { return Math.max(mem[k] || 0, store.get('best_' + k, 0)); }
function setBest(k, v) { mem[k] = v; store.set('best_' + k, v); }

var AC = host._mgAC || null, muted = store.get('mute', false);
function ac() { if (!AC) { try { AC = host._mgAC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } return AC; }
function tone(f1, f2, dur, type, vol, delay) {
  if (muted) return; var a = ac(); if (!a) return; var t = a.currentTime + (delay || 0);
  var os = a.createOscillator(), g = a.createGain(); os.type = type || 'sine'; os.frequency.setValueAtTime(f1, t);
  os.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); g.gain.setValueAtTime(vol || 0.2, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur); os.connect(g); g.connect(a.destination); os.start(t); os.stop(t + dur + 0.03);
}
var sfx = {
  click: function () { tone(760, 520, 0.07, 'triangle', 0.08); },
  equip: function () { tone(520, 880, 0.12, 'triangle', 0.12); },
  throw: function () { tone(900, 260, 0.16, 'triangle', 0.07); },
  hit: function () { tone(520, 110, 0.2, 'sine', 0.3); },
  gold: function () { [880, 1175, 1568].forEach(function (f, i) { tone(f, f, 0.2, 'triangle', 0.14, i * 0.07); }); },
  bad: function () { tone(320, 80, 0.35, 'sawtooth', 0.09); },
  drop: function () { tone(240, 90, 0.14, 'sine', 0.32); },
  perfect: function () { [1046, 1318, 1568, 2093].forEach(function (f, i) { tone(f, f, 0.15, 'triangle', 0.11, i * 0.05); }); },
  over: function () { [523, 392, 330, 262].forEach(function (f, i) { tone(f, f * 0.98, 0.24, 'triangle', 0.13, i * 0.12); }); },
  win: function () { [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone(f, f, 0.18, 'triangle', 0.12, i * 0.09); }); },
  tick: function () { tone(1300, 1300, 0.05, 'square', 0.04); }
};
function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
var muteBtn = $('.mute');
function syncMute() { muteBtn.textContent = muted ? '🔇' : '🔊'; }
muteBtn.addEventListener('click', function () { muted = !muted; store.set('mute', muted); syncMute(); if (!muted) sfx.click(); });
syncMute();

function pad(v) { return (v < 10 ? '0' : '') + v; }
function cdStr() {
  var s = Math.max(0, Math.floor(((o.opensAt || Date.now()) - Date.now()) / 1000));
  var d = Math.floor(s / 86400); s %= 86400; var h = Math.floor(s / 3600); s %= 3600; var mi = Math.floor(s / 60); s %= 60;
  return (d ? d + 'd ' : '') + pad(h) + ':' + pad(mi) + ':' + pad(s);
}
function tickCd() { var t = cdStr(); root.querySelectorAll('.cd').forEach(function (e) { e.textContent = t; }); }
var cdI = setInterval(tickCd, 1000); tickCd();

var MASC = new Image(); MASC.src = M;
var AS = o.assets || { fly: 'assets/fly.webp', crash: 'assets/crash.webp', clock: 'assets/clock.webp', spark: 'assets/spark.webp' };
function img(u) { if (!u) return null; var i = new Image(); i.src = u; return i; }
function ok(i) { return i && i.complete && i.naturalWidth > 0; }

var fxCv = $('.fx'), fxc = fxCv.getContext('2d');
var flakes = []; for (var fi = 0; fi < 60; fi++) flakes.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(3, 9), v: rnd(50, 140), ph: rnd(0, 6.28), a: rnd(0.35, 0.9) });
var confetti = [], fxDirty = false;
function drawSnow(c, dt, t) {
  c.fillStyle = '#fff';
  for (var i = 0; i < flakes.length; i++) {
    var f = flakes[i]; f.y += f.v * dt; f.x += Math.sin(t * 0.8 + f.ph) * 30 * dt; if (f.y > H + 10) { f.y = -10; f.x = rnd(0, W); }
    c.globalAlpha = f.a; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.283); c.fill();
  }
  c.globalAlpha = 1;
}
function burstConfetti(x, y, n) {
  var cols = ['#FFD866', '#D7263D', '#2E9E5B', '#2D6CDF', '#fff', '#E85D9A'];
  for (var i = 0; i < n; i++) { var a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), sp = rnd(700, 1700);
    confetti.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rnd(0, 6.28), vr: rnd(-12, 12), w: rnd(16, 28), h: rnd(9, 15), c: pick(cols), t: 0 }); }
}
function fxFrame(dt, t) {
  var showSnow = game === 'snowman';
  if (!showSnow && !confetti.length) { if (fxDirty) { fxc.clearRect(0, 0, W, H); fxDirty = false; } return; }
  fxc.clearRect(0, 0, W, H); fxDirty = true;
  if (showSnow) drawSnow(fxc, dt, t);
  for (var i = confetti.length - 1; i >= 0; i--) { var p = confetti[i]; p.t += dt; p.vy += 1900 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.y > H + 60 || p.t > 4) { confetti.splice(i, 1); continue; }
    fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.r); fxc.fillStyle = p.c; fxc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7))); fxc.restore(); }
}

/* results */
var res = $('.res'), resAgain = null;
function showRes(r) {
  $('.rk').textContent = r.title;
  var sc = $('.rscore');
  if (r.score == null) sc.style.display = 'none';
  else { sc.style.display = ''; $('.rbig').textContent = r.score; $('.rbest').textContent = 'Najbolje: ' + r.best; $('.newr').classList.toggle('on', !!r.isNew); }
  $('.rmsg').textContent = r.msg || '';
  $('.again').textContent = r.again || 'Igraj ponovo';
  resAgain = r.onAgain; res.classList.add('on');
}
$('.again').addEventListener('click', function () { sfx.click(); res.classList.remove('on'); if (resAgain) resAgain(); });
function close() { sfx.click(); stop(); if (o.onClose) o.onClose(); }
$('.back').addEventListener('click', close);
root.querySelectorAll('.x,.cx').forEach(function (b) { b.addEventListener('click', close); });

var frame = null;

/* ================= SNOWMAN ================= */
if (game === 'snowman') (function () {
  var C = '#23262F';
  function heart(cx, cy, c, k) { k = k || 1; return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + k + ')" d="M0 12 c-16 -12 -24 -26 -12 -33 c7 -4 12 0 12 5 c0 -5 5 -9 12 -5 c12 7 4 21 -12 33z" fill="' + c + '"/>'; }
  function star(cx, cy, r, c) { var p = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return '<path d="' + p + 'Z" fill="' + c + '"/>'; }
  function scarf(a, b, stripe) {
    var s = '<path d="M190 294 Q300 352 410 294 L416 334 Q300 394 184 334Z" fill="' + a + '"/><path d="M340 336 L394 470 L346 484 L314 342Z" fill="' + b + '"/>';
    if (stripe) s += '<path d="M204 318 Q300 366 396 318" stroke="' + stripe + '" stroke-width="10" fill="none"/><path d="M322 386 L360 376M331 426 L375 414" stroke="' + stripe + '" stroke-width="12"/>';
    return s + '<path d="M350 482v20M362 479v20M374 476v20M386 473v20" stroke="' + b + '" stroke-width="7" stroke-linecap="round"/>';
  }
  var STICK = 'stroke="#5A3B22" stroke-width="13" stroke-linecap="round" fill="none"';
  var LEFT_STICK = '<path d="M180 410 L45 300M95 340 L72 292M120 362 L84 372" ' + STICK + '/>';
  var RIGHT_STICK = '<path d="M420 410 L555 300M505 340 L528 292M480 362 L516 372" ' + STICK + '/>';
  var RIGHT_UP = '<path d="M420 400 L530 250" ' + STICK + '/>';
  var LEFT_FWD = '<path d="M180 420 L95 400" ' + STICK + '/>';
  function mitten(x, y, flip) { var f = flip ? -1 : 1; return '<g transform="translate(' + x + ' ' + y + ') scale(' + f + ' 1)"><ellipse cx="0" cy="0" rx="30" ry="36" fill="#D7263D"/><ellipse cx="-24" cy="8" rx="12" ry="17" fill="#D7263D"/><rect x="-22" y="24" width="44" height="16" rx="8" fill="#fff"/></g>'; }
  var SM = {
    hat: { vb: '140 -40 380 260', items: [
      { id: 'top', svg: '<rect x="205" y="112" width="190" height="24" rx="12" fill="#1B1F33"/><rect x="232" y="10" width="136" height="110" rx="10" fill="#1B1F33"/><rect x="232" y="88" width="136" height="20" fill="#D7263D"/><circle cx="350" cy="96" r="9" fill="#2E9E5B"/><circle cx="364" cy="90" r="9" fill="#2E9E5B"/><circle cx="356" cy="102" r="6" fill="#FF4A4A"/>' },
      { id: 'beanie', svg: '<path d="M200 150 Q200 52 300 50 Q400 52 400 150Z" fill="#2D6CDF"/><path d="M236 78 Q300 64 364 78M222 108 Q300 92 378 108" stroke="#5B8DF0" stroke-width="10" fill="none"/><rect x="190" y="126" width="220" height="44" rx="22" fill="#F4F7FF"/><path d="M215 132v32M240 132v32M265 132v32M290 132v32M315 132v32M340 132v32M365 132v32M390 132v32" stroke="#D3DDF2" stroke-width="5"/><circle cx="300" cy="46" r="30" fill="#F4F7FF"/>' },
      { id: 'santa', svg: '<path d="M205 145 C215 40 330 5 405 55 C445 85 462 130 466 168 L436 166 C428 125 410 102 385 96 L398 145Z" fill="#D7263D"/><rect x="190" y="124" width="220" height="44" rx="22" fill="#fff"/><circle cx="452" cy="178" r="26" fill="#fff"/>' },
      { id: 'viking', svg: '<path d="M206 120 Q156 100 160 30 Q190 84 228 98Z" fill="#F4EBD0" stroke="#C9B88A" stroke-width="5"/><path d="M394 120 Q444 100 440 30 Q410 84 372 98Z" fill="#F4EBD0" stroke="#C9B88A" stroke-width="5"/><path d="M205 150 Q205 58 300 56 Q395 58 395 150Z" fill="#9AA4B8"/><path d="M300 58 V150" stroke="#7E889C" stroke-width="10"/><rect x="194" y="126" width="212" height="30" rx="10" fill="#8A5A34"/><g fill="#E8C66A"><circle cx="222" cy="141" r="5"/><circle cx="262" cy="141" r="5"/><circle cx="300" cy="141" r="5"/><circle cx="338" cy="141" r="5"/><circle cx="378" cy="141" r="5"/></g>' },
      { id: 'propeller', svg: '<path d="M205 150 Q205 70 300 68 Q395 70 395 150Z" fill="#E23A3A"/><path d="M300 68 Q262 76 246 150 L300 150Z" fill="#FFD24A"/><path d="M300 68 Q338 76 354 150 L300 150Z" fill="#2D6CDF"/><path d="M392 140 Q450 146 474 160 Q430 172 388 160Z" fill="#B81E33"/><rect x="295" y="36" width="10" height="34" fill="#444"/><g class="prop"><ellipse cx="300" cy="34" rx="70" ry="10" fill="#FFD24A"/><ellipse cx="300" cy="34" rx="70" ry="10" fill="none" stroke="#E0A800" stroke-width="3"/></g><circle cx="300" cy="34" r="9" fill="#E23A3A"/>' },
      { id: 'chef', svg: '<circle cx="250" cy="66" r="46" fill="#fff"/><circle cx="350" cy="66" r="46" fill="#fff"/><circle cx="300" cy="44" r="54" fill="#fff"/><rect x="214" y="92" width="172" height="60" rx="10" fill="#fff" stroke="#DCE4F4" stroke-width="5"/><path d="M250 100v44M300 100v44M350 100v44" stroke="#E6ECF8" stroke-width="5"/>' },
      { id: 'bucket', svg: '<path d="M218 150 Q222 70 300 66 Q378 70 382 150Z" fill="#F2C14E"/><path d="M172 156 Q300 122 428 156 Q300 190 172 156Z" fill="#D9A631"/><g fill="#E25C3B"><circle cx="260" cy="100" r="7"/><circle cx="300" cy="86" r="7"/><circle cx="340" cy="104" r="7"/><circle cx="282" cy="128" r="7"/><circle cx="326" cy="132" r="7"/></g>' },
      { id: 'party', svg: '<path d="M236 148 L300 6 L364 148Z" fill="#8E44D0"/><path d="M262 92 L338 92M248 122 L352 122M278 56 L322 56" stroke="#FFD866" stroke-width="10" stroke-linecap="round"/><circle cx="300" cy="6" r="18" fill="#FFD866"/><circle cx="290" cy="0" r="6" fill="#fff" opacity=".6"/>' },
      { id: 'crown', svg: '<path d="M222 142 L214 58 L258 100 L300 42 L342 100 L386 58 L378 142Z" fill="#F5C542" stroke="#C99A1E" stroke-width="6" stroke-linejoin="round"/><circle cx="300" cy="114" r="12" fill="#D7263D"/><circle cx="254" cy="122" r="9" fill="#2D6CDF"/><circle cx="346" cy="122" r="9" fill="#2E9E5B"/>' },
      { id: 'muffs', svg: '<path d="M206 196 Q205 70 300 66 Q395 70 394 196" stroke="#7B4BD0" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="204" cy="200" r="36" fill="#E85D9A"/><circle cx="396" cy="200" r="36" fill="#E85D9A"/>' },
      { id: 'pot', svg: '<path d="M222 150 L242 46 L358 46 L378 150Z" fill="#7E9CC0"/><rect x="232" y="38" width="136" height="18" rx="6" fill="#9AB5D6"/><path d="M262 60 L252 140" stroke="#A9C2E0" stroke-width="10" stroke-linecap="round"/><path d="M196 150 Q300 168 404 150" stroke="#5E7EA6" stroke-width="10" fill="none" stroke-linecap="round"/>' }
    ] },
    eyes: { vb: '196 140 208 100', items: [
      { id: 'coal', svg: '<circle cx="265" cy="190" r="12" fill="' + C + '"/><circle cx="335" cy="190" r="12" fill="' + C + '"/><circle cx="269" cy="186" r="4" fill="#fff"/><circle cx="339" cy="186" r="4" fill="#fff"/>' },
      { id: 'happy', svg: '<path d="M250 196 Q265 174 280 196M320 196 Q335 174 350 196" stroke="' + C + '" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="240" cy="226" r="15" fill="#FF8FA3" opacity=".55"/><circle cx="360" cy="226" r="15" fill="#FF8FA3" opacity=".55"/>' },
      { id: 'pixel', svg: '<g fill="#111"><rect x="206" y="176" width="188" height="12"/><rect x="226" y="188" width="64" height="12"/><rect x="232" y="200" width="52" height="10"/><rect x="310" y="188" width="64" height="12"/><rect x="316" y="200" width="52" height="10"/></g><g fill="#fff"><rect x="238" y="190" width="10" height="8"/><rect x="250" y="200" width="8" height="8"/><rect x="322" y="190" width="10" height="8"/><rect x="334" y="200" width="8" height="8"/></g>' },
      { id: 'hearts', svg: heart(265, 186, '#E23A3A', 0.9) + heart(335, 186, '#E23A3A', 0.9) },
      { id: 'stars', svg: star(265, 190, 20, '#F5C542') + star(335, 190, 20, '#F5C542') },
      { id: 'laser', svg: '<path d="M265 190 L196 120M335 190 L404 120" stroke="#FF3B3B" stroke-width="12" stroke-linecap="round" opacity=".55"/><path d="M265 190 L196 120M335 190 L404 120" stroke="#FFD0D0" stroke-width="4" stroke-linecap="round"/><circle cx="265" cy="190" r="20" fill="#FF3B3B" opacity=".35"/><circle cx="335" cy="190" r="20" fill="#FF3B3B" opacity=".35"/><circle cx="265" cy="190" r="10" fill="#FF3B3B"/><circle cx="335" cy="190" r="10" fill="#FF3B3B"/><circle cx="265" cy="190" r="4" fill="#fff"/><circle cx="335" cy="190" r="4" fill="#fff"/>' },
      { id: 'monocle', svg: '<circle cx="265" cy="190" r="12" fill="' + C + '"/><circle cx="335" cy="190" r="24" fill="rgba(200,230,255,.35)" stroke="#E0B23A" stroke-width="6"/><circle cx="335" cy="190" r="11" fill="' + C + '"/><path d="M357 200 Q372 250 352 300" stroke="#E0B23A" stroke-width="3" fill="none"/><path d="M250 172 L282 176" stroke="' + C + '" stroke-width="6" stroke-linecap="round"/>' },
      { id: 'vr', svg: '<rect x="196" y="176" width="208" height="18" rx="9" fill="#1E2230"/><rect x="220" y="160" width="160" height="56" rx="20" fill="#2B2F3A"/><rect x="230" y="168" width="140" height="40" rx="14" fill="#4A6CF7"/><path d="M240 176 L290 176" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/><circle cx="356" cy="200" r="4" fill="#9CFF8A"/>' },
      { id: 'sleepy', svg: '<path d="M250 190 Q265 202 280 190M320 190 Q335 202 350 190" stroke="' + C + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M254 196 l-4 8M265 200 v8M276 196 l4 8M324 196 l-4 8M335 200 v8M346 196 l4 8" stroke="' + C + '" stroke-width="3" stroke-linecap="round"/><text x="372" y="160" font-family="Fredoka,sans-serif" font-weight="700" font-size="34" fill="#9FC3FF">z</text><text x="392" y="138" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#9FC3FF">z</text>' },
      { id: 'dizzy', svg: '<path d="M265 190 m-14 0 a14 14 0 1 1 14 14 a10 10 0 1 1 -10 -10 a6 6 0 1 1 6 6" stroke="' + C + '" stroke-width="4" fill="none"/><path d="M335 190 m-14 0 a14 14 0 1 1 14 14 a10 10 0 1 1 -10 -10 a6 6 0 1 1 6 6" stroke="' + C + '" stroke-width="4" fill="none"/>' }
    ] },
    mouth: { vb: '210 226 180 130', items: [
      { id: 'dots', svg: '<g fill="' + C + '"><circle cx="255" cy="250" r="6"/><circle cx="276" cy="262" r="6"/><circle cx="300" cy="267" r="6"/><circle cx="324" cy="262" r="6"/><circle cx="345" cy="250" r="6"/></g>' },
      { id: 'grin', svg: '<path d="M258 246 Q300 302 342 246Z" fill="#5A1E2A"/><path d="M264 248 L336 248 L332 258 L268 258Z" fill="#fff"/><path d="M284 274 Q300 290 316 274" fill="#E8556B"/>' },
      { id: 'grill', svg: '<path d="M258 246 Q300 298 342 246Z" fill="#5A1E2A"/><g fill="#F5C542" stroke="#B8860B" stroke-width="2"><rect x="266" y="248" width="14" height="13" rx="3"/><rect x="282" y="250" width="14" height="14" rx="3"/><rect x="298" y="250" width="14" height="14" rx="3"/><rect x="314" y="248" width="14" height="13" rx="3"/></g><circle cx="289" cy="255" r="2" fill="#fff"/>' },
      { id: 'stache', svg: '<path d="M300 246 C285 234 258 234 246 252 C242 258 232 258 228 248 C232 268 262 270 300 254 C338 270 368 268 372 248 C368 258 358 258 354 252 C342 234 315 234 300 246Z" fill="#4A2E1A"/><path d="M286 268 Q300 276 314 268" stroke="' + C + '" stroke-width="5" fill="none" stroke-linecap="round"/>' },
      { id: 'beard', svg: '<path d="M212 232 Q210 300 252 332 Q274 352 300 354 Q326 352 348 332 Q390 300 388 232 Q372 262 340 256 Q300 274 260 256 Q228 262 212 232Z" fill="#fff" stroke="#DCE4F4" stroke-width="4"/><path d="M240 290 q10 10 0 22M300 300 q10 12 0 26M360 290 q-10 10 0 22" stroke="#DCE4F4" stroke-width="4" fill="none"/><path d="M282 262 Q300 270 318 262" stroke="' + C + '" stroke-width="5" fill="none" stroke-linecap="round"/>' },
      { id: 'blep', svg: '<path d="M262 252 Q300 274 338 252" stroke="' + C + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M288 262 Q288 292 302 292 Q316 292 314 262Z" fill="#F06A85"/><path d="M301 268 V284" stroke="#C94A64" stroke-width="3"/>' },
      { id: 'wow', svg: '<ellipse cx="300" cy="262" rx="15" ry="19" fill="#5A1E2A"/>' },
      { id: 'smirk', svg: '<path d="M268 258 Q308 276 338 250" stroke="' + C + '" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M332 246 l12 4" stroke="' + C + '" stroke-width="5" stroke-linecap="round"/>' },
      { id: 'kiss', svg: '<path d="M300 252 C292 240 274 244 274 258 C274 270 290 276 300 270 C310 276 326 270 326 258 C326 244 308 240 300 252Z" fill="#E23A5A"/><path d="M280 260 Q300 264 320 260" stroke="#A3183A" stroke-width="3" fill="none"/>' },
      { id: 'teeth', svg: '<path d="M262 250 Q300 280 338 250" stroke="' + C + '" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="288" y="262" width="12" height="16" rx="3" fill="#fff" stroke="#C9D3E6" stroke-width="2"/><rect x="301" y="262" width="12" height="16" rx="3" fill="#fff" stroke="#C9D3E6" stroke-width="2"/>' }
    ] },
    nose: { vb: '252 180 200 90', items: [
      { id: 'carrot', svg: '<path d="M296 212 L386 232 L296 244Z" fill="#F07A1A"/><path d="M318 222 l8 4M342 230 l6 3M322 239 l8 -3" stroke="#C85A0C" stroke-width="4" stroke-linecap="round"/>' },
      { id: 'long', svg: '<path d="M296 212 L446 236 L296 244Z" fill="#F07A1A"/><path d="M322 223 l8 4M360 231 l6 3M330 239 l8 -3M396 236 l6 -2" stroke="#C85A0C" stroke-width="4" stroke-linecap="round"/>' },
      { id: 'gold', svg: '<path d="M296 212 L386 232 L296 244Z" fill="#F5C542" stroke="#C99A1E" stroke-width="3"/><path d="M318 220 l10 6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>' + star(392, 214, 9, '#FFE38A') },
      { id: 'pickle', svg: '<path d="M294 216 Q350 206 392 222 Q404 232 390 240 Q350 250 294 242Z" fill="#6DA544"/><g fill="#9BCB6C"><circle cx="322" cy="222" r="4"/><circle cx="350" cy="232" r="4"/><circle cx="374" cy="224" r="4"/><circle cx="338" cy="238" r="3"/></g>' },
      { id: 'red', vb: '250 180 100 90', svg: '<circle cx="300" cy="226" r="19" fill="#E23A3A"/><circle cx="293" cy="218" r="6" fill="#fff" opacity=".6"/>' },
      { id: 'coal', vb: '250 180 100 90', svg: '<circle cx="300" cy="226" r="12" fill="' + C + '"/>' }
    ] },
    neck: { vb: '160 270 280 240', items: [
      { id: 'red', svg: scarf('#D7263D', '#B81E33') },
      { id: 'blue', svg: scarf('#2D6CDF', '#2458BE', '#fff') },
      { id: 'green', svg: scarf('#2E9E5B', '#23824A', '#FFD866') },
      { id: 'fan', svg: scarf('#F2B21B', '#D99A06', '#D7263D') + '<text x="300" y="342" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="26" fill="#D7263D">GOL!</text>' },
      { id: 'bow', vb: '230 280 140 80', svg: '<path d="M300 318 L254 296 Q244 318 254 342Z" fill="#D7263D"/><path d="M300 318 L346 296 Q356 318 346 342Z" fill="#D7263D"/><rect x="288" y="306" width="24" height="24" rx="7" fill="#A3182B"/>' },
      { id: 'chain', svg: '<path d="M220 300 Q300 420 380 300" stroke="#F5C542" stroke-width="9" fill="none" stroke-dasharray="12 5"/><circle cx="300" cy="392" r="30" fill="#F5C542" stroke="#B8860B" stroke-width="4"/>' + star(300, 392, 17, '#B8860B') },
      { id: 'phones', svg: '<path d="M206 330 Q300 400 394 330" stroke="#222" stroke-width="12" fill="none"/><rect x="186" y="300" width="40" height="56" rx="14" fill="#2D6CDF"/><rect x="374" y="300" width="40" height="56" rx="14" fill="#2D6CDF"/><rect x="192" y="310" width="16" height="36" rx="6" fill="#5B8DF0"/><rect x="392" y="310" width="16" height="36" rx="6" fill="#5B8DF0"/>' },
      { id: 'medal', svg: '<path d="M262 300 L292 380 L308 380 L338 300 L318 300 L300 350 L282 300Z" fill="#2D6CDF"/><circle cx="300" cy="396" r="28" fill="#F5C542" stroke="#B8860B" stroke-width="4"/><text x="300" y="408" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="32" fill="#8A6408">1</text>' },
      { id: 'lei', svg: '<g>' + [[214, 306, '#FF5A8A'], [236, 330, '#FFD24A'], [262, 348, '#7FD3FF'], [290, 356, '#FF5A8A'], [318, 354, '#FFD24A'], [344, 344, '#7FD3FF'], [368, 326, '#FF5A8A'], [388, 304, '#FFD24A']].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="16" fill="' + q[2] + '"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="#fff"/>'; }).join('') + '</g>' }
    ] },
    hands: { vb: '0 140 600 440', items: [
      { id: 'sticks', svg: LEFT_STICK + RIGHT_STICK },
      { id: 'mittens', svg: '<path d="M180 410 L60 312M420 410 L540 312" ' + STICK + '/>' + mitten(50, 300, false) + mitten(550, 300, true) },
      { id: 'wave', svg: '<path d="M180 430 L62 520M100 492 L72 540M126 472 L88 462" ' + STICK + '/><path d="M420 400 L540 232M500 288 L550 284M516 262 L500 222" ' + STICK + '/>' },
      { id: 'selfie', svg: LEFT_STICK + RIGHT_UP + '<g transform="rotate(-18 540 220)"><rect x="508" y="160" width="64" height="112" rx="12" fill="#1E2230"/><rect x="514" y="170" width="52" height="88" rx="6" fill="#7FD3FF"/><circle cx="540" cy="204" r="14" fill="#fff"/><circle cx="540" cy="236" r="18" fill="#fff"/><circle cx="535" cy="201" r="2" fill="#222"/><circle cx="545" cy="201" r="2" fill="#222"/></g>' },
      { id: 'cocoa', svg: RIGHT_STICK + LEFT_FWD + mitten(92, 400, false) + '<rect x="60" y="338" width="62" height="64" rx="10" fill="#E23A3A"/><path d="M122 352 q22 4 22 20 q0 16 -22 18" stroke="#E23A3A" stroke-width="9" fill="none"/><ellipse cx="91" cy="342" rx="28" ry="8" fill="#6B3A1E"/><circle cx="80" cy="338" r="7" fill="#fff"/><circle cx="96" cy="336" r="6" fill="#fff"/><path d="M78 322 q-8 -14 2 -26M98 320 q-8 -14 2 -26" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>' },
      { id: 'sparkler', svg: LEFT_STICK + RIGHT_UP + '<path d="M530 250 L572 150" stroke="#8A8F99" stroke-width="6" stroke-linecap="round"/><g class="spark">' + star(574, 146, 30, '#FFE38A') + star(574, 146, 14, '#fff') + '<path d="M574 146 l30 -24M574 146 l36 6M574 146 l-6 -38M574 146 l-34 -18" stroke="#FFD24A" stroke-width="3" stroke-linecap="round"/></g>' },
      { id: 'ball', svg: LEFT_FWD + RIGHT_STICK + '<circle cx="78" cy="400" r="40" fill="#fff" stroke="#222" stroke-width="4"/><path d="M78 380 L96 393 L89 414 L67 414 L60 393Z" fill="#222"/><path d="M78 380 V360M96 393 L116 386M89 414 L100 432M67 414 L56 432M60 393 L40 386" stroke="#222" stroke-width="3"/>' },
      { id: 'balloon', svg: RIGHT_STICK + '<path d="M180 410 L80 330" ' + STICK + '/><path d="M78 330 Q60 260 92 190" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="96" cy="140" rx="62" ry="54" fill="#F5C542"/><path d="M96 194 l-8 10 h16Z" fill="#D9A631"/><text x="96" y="152" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="36" fill="#7A4E00">2027</text><ellipse cx="74" cy="118" rx="12" ry="18" fill="#fff" opacity=".45"/>' },
      { id: 'snowball', svg: LEFT_STICK + RIGHT_UP + '<circle cx="540" cy="238" r="30" fill="#fff" stroke="#C9D8F5" stroke-width="4"/><circle cx="532" cy="230" r="8" fill="#fff"/>' },
      { id: 'peace', svg: LEFT_STICK + '<path d="M420 400 L520 270M520 270 L506 210M520 270 L556 218M520 270 L548 290" ' + STICK + '/>' }
    ] },
    outfit: { vb: '150 280 300 300', items: [
      { id: 'coal', svg: '<g fill="' + C + '"><circle cx="300" cy="370" r="15"/><circle cx="300" cy="430" r="15"/><circle cx="300" cy="490" r="15"/></g>' },
      { id: 'gold', svg: '<g fill="#F5C542" stroke="#B8860B" stroke-width="4"><circle cx="300" cy="370" r="17"/><circle cx="300" cy="430" r="17"/><circle cx="300" cy="490" r="17"/></g>' },
      { id: 'hearts', svg: heart(300, 350, '#E23A3A') + heart(300, 410, '#E23A3A') + heart(300, 470, '#E23A3A') },
      { id: 'tux', svg: '<g clip-path="url(#cpMid)"><rect x="150" y="280" width="300" height="300" fill="#1B1F33"/><path d="M300 290 L250 290 L300 560 L350 290Z" fill="#fff"/><path d="M250 290 L230 300 L285 450Z M350 290 L370 300 L315 450Z" fill="#2B3150"/></g><g fill="' + C + '"><circle cx="300" cy="400" r="6"/><circle cx="300" cy="440" r="6"/><circle cx="300" cy="480" r="6"/></g><path d="M240 360 l24 -4" stroke="#E23A3A" stroke-width="8" stroke-linecap="round"/>' },
      { id: 'puffer', svg: '<g clip-path="url(#cpMid)"><rect x="150" y="280" width="300" height="300" fill="#E23A3A"/><rect x="286" y="280" width="28" height="300" fill="#fff" opacity=".0"/><path d="M150 340 H450M150 395 H450M150 450 H450M150 505 H450" stroke="#B81E33" stroke-width="6"/><path d="M300 285 V565" stroke="#222" stroke-width="6"/><circle cx="300" cy="310" r="8" fill="#ddd"/></g><path d="M190 300 Q300 340 410 300" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" opacity=".9"/>' },
      { id: 'jersey', svg: '<g clip-path="url(#cpMid)"><rect x="150" y="280" width="300" height="300" fill="#2D6CDF"/><rect x="150" y="280" width="300" height="300" fill="url(#jStripe)"/><path d="M255 285 Q300 320 345 285" stroke="#fff" stroke-width="10" fill="none"/></g><text x="300" y="478" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="110" fill="#fff" stroke="#1B3E8A" stroke-width="5">10</text>' },
      { id: 'sweater', svg: '<g clip-path="url(#cpMid)"><rect x="150" y="280" width="300" height="300" fill="#2E9E5B"/><path d="M150 360 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16" stroke="#fff" stroke-width="8" fill="none"/><path d="M150 500 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16 l20 -16" stroke="#fff" stroke-width="8" fill="none"/></g>' + star(250, 430, 18, '#FFD866') + star(350, 430, 18, '#FFD866') + '<circle cx="300" cy="428" r="16" fill="#E23A3A"/><path d="M286 408 l-10 -16M314 408 l10 -16" stroke="#8A5A34" stroke-width="5" stroke-linecap="round"/>' },
      { id: 'belt', vb: '120 280 360 340', svg: '<g fill="' + C + '"><circle cx="300" cy="370" r="14"/><circle cx="300" cy="430" r="14"/></g><g clip-path="url(#cpBot)"><rect x="100" y="540" width="400" height="36" fill="#3A2A1E"/></g><rect x="272" y="534" width="56" height="48" rx="8" fill="#F5C542" stroke="#B8860B" stroke-width="4"/><rect x="286" y="548" width="28" height="20" rx="4" fill="#3A2A1E"/>' }
    ] },
    extra: { vb: '0 -40 600 950', items: [
      { id: 'aura', back: '<circle cx="300" cy="480" r="330" fill="url(#auraG)"/>', svg: '<text x="460" y="70" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="40" fill="#FFD866" stroke="#7A4E00" stroke-width="3" transform="rotate(12 460 70)">+1000 AURA</text>' },
      { id: 'sparkles', svg: '<g class="tw">' + star(120, 160, 26, '#FFE38A') + star(500, 120, 20, '#fff') + star(480, 520, 24, '#FFE38A') + star(110, 620, 18, '#fff') + star(540, 330, 14, '#FFE38A') + '</g>' },
      { id: 'bird', svg: '<g transform="translate(372 120)"><ellipse cx="0" cy="0" rx="34" ry="26" fill="#D7263D"/><circle cx="26" cy="-18" r="18" fill="#D7263D"/><path d="M24 -36 l8 -14 l6 16Z" fill="#D7263D"/><path d="M42 -18 l16 4 l-16 6Z" fill="#F5A623"/><circle cx="30" cy="-20" r="4" fill="#111"/><path d="M-30 -4 l-26 -10 l10 18Z" fill="#A3182B"/><path d="M-6 24 v12M8 24 v12" stroke="#8A5A34" stroke-width="4"/></g>' },
      { id: 'penguin', svg: '<g transform="translate(500 820)"><ellipse cx="0" cy="0" rx="46" ry="62" fill="#1E2230"/><ellipse cx="0" cy="10" rx="32" ry="48" fill="#fff"/><circle cx="-12" cy="-30" r="6" fill="#111"/><circle cx="12" cy="-30" r="6" fill="#111"/><path d="M-8 -18 L8 -18 L0 -6Z" fill="#F5A623"/><path d="M-42 -6 Q-62 20 -48 34M42 -6 Q62 20 48 34" stroke="#1E2230" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="-16" cy="60" rx="14" ry="6" fill="#F5A623"/><ellipse cx="16" cy="60" rx="14" ry="6" fill="#F5A623"/><path d="M-30 -48 Q0 -64 30 -48" stroke="#D7263D" stroke-width="10" fill="none"/></g>' },
      { id: 'cloud', svg: '<g transform="translate(300 -6)"><circle cx="-50" cy="0" r="34" fill="#E6EEFF"/><circle cx="0" cy="-16" r="44" fill="#F4F8FF"/><circle cx="54" cy="0" r="32" fill="#E6EEFF"/><rect x="-80" y="0" width="166" height="30" rx="15" fill="#E6EEFF"/></g><g class="fall" fill="#fff"><circle cx="250" cy="52" r="5"/><circle cx="290" cy="70" r="4"/><circle cx="330" cy="48" r="5"/><circle cx="360" cy="76" r="4"/><circle cx="270" cy="92" r="3"/></g>' },
      { id: 'hearts', svg: '<g class="tw">' + heart(110, 200, '#FF5A8A', 1.2) + heart(500, 240, '#FF5A8A', 0.9) + heart(470, 120, '#E23A3A', 0.7) + heart(140, 420, '#E23A3A', 0.8) + '</g>' }
    ] }
  };
  var TABS = [['hat', 'Kapa', '🎩'], ['eyes', 'Oči', '👀'], ['mouth', 'Usta', '😄'], ['nose', 'Nos', '🥕'], ['neck', 'Šal', '🧣'], ['hands', 'Ruke', '🙌'], ['outfit', 'Odjeća', '👕'], ['extra', 'Dodaci', '✨']];
  var DEF = { hat: null, eyes: 'coal', mouth: 'dots', nose: 'carrot', neck: null, hands: null, outfit: 'coal', extra: null };
  var DEFS = '<defs><clipPath id="cpMid"><circle cx="300" cy="425" r="140"/></clipPath><clipPath id="cpBot"><circle cx="300" cy="690" r="190"/></clipPath>' +
    '<linearGradient id="jStripe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff" stop-opacity=".25"/><stop offset=".26" stop-color="#fff" stop-opacity=".25"/><stop offset=".26" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-color="#fff" stop-opacity="0"/><stop offset=".74" stop-color="#fff" stop-opacity=".25"/><stop offset=".82" stop-color="#fff" stop-opacity=".25"/><stop offset=".82" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="auraG"><stop offset="0" stop-color="#FFD866" stop-opacity=".55"/><stop offset=".6" stop-color="#FFB84D" stop-opacity=".18"/><stop offset="1" stop-color="#FFB84D" stop-opacity="0"/></radialGradient></defs>';
  root.querySelector('.sm').insertAdjacentHTML('afterbegin', DEFS);
  var sel, tab = 'hat', smEl = $('.sm');
  function find(k, id) { var r = null; SM[k].items.forEach(function (x) { if (x.id === id) r = x; }); return r; }
  function render(k, anim) {
    var it = find(k, sel[k]), g = root.querySelector('[data-slot="' + k + '"]');
    g.innerHTML = it ? '<g class="' + (anim ? 'pop' : '') + '">' + it.svg + '</g>' : '';
    if (k === 'extra') { var b = root.querySelector('[data-slot="back"]'); b.innerHTML = it && it.back ? '<g class="' + (anim ? 'pop' : '') + '">' + it.back + '</g>' : ''; }
  }
  function thumb(k, it) { return '<svg viewBox="' + (it.vb || SM[k].vb) + '">' + DEFS + (it.back || '') + it.svg + '</svg>'; }
  function wob() { smEl.classList.remove('wob'); void smEl.getBoundingClientRect(); smEl.classList.add('wob'); }
  function drawTabs() {
    var el = $('.tabs'); el.innerHTML = '';
    TABS.forEach(function (t) { var b = document.createElement('button'); b.className = 'tab' + (tab === t[0] ? ' on' : '');
      b.innerHTML = '<span class="em">' + t[2] + '</span><span>' + t[1] + '</span>';
      b.onclick = function () { sfx.click(); tab = t[0]; drawTabs(); drawItems(); }; el.appendChild(b); });
  }
  function drawItems() {
    var k = tab, el = $('.items'); el.innerHTML = ''; el.scrollLeft = 0;
    var none = document.createElement('button'); none.className = 'it' + (sel[k] == null ? ' on' : ''); none.innerHTML = '<span class="none">∅</span>';
    none.onclick = function () { sfx.click(); sel[k] = null; render(k, false); drawItems(); }; el.appendChild(none);
    SM[k].items.forEach(function (it) { var b = document.createElement('button'); b.className = 'it' + (sel[k] === it.id ? ' on' : ''); b.innerHTML = thumb(k, it);
      b.onclick = function () { ac(); sfx.equip(); buzz(8); sel[k] = it.id; render(k, true); drawItems(); wob(); }; el.appendChild(b); });
  }
  function reset() { sel = JSON.parse(JSON.stringify(DEF)); tab = 'hat'; for (var k in SM) render(k, false); drawTabs(); drawItems(); }
  reset();
  smEl.addEventListener('click', function () { sfx.click(); wob(); });
  $('.rand').addEventListener('click', function () { ac();
    for (var k in SM) { var keep = k === 'eyes' || k === 'mouth' || k === 'nose' || Math.random() < (k === 'extra' ? 0.6 : 0.9); sel[k] = keep ? pick(SM[k].items).id : null; render(k, true); }
    drawItems(); wob(); sfx.equip(); buzz(12); });
  $('.done').addEventListener('click', function () { ac();
    smEl.classList.remove('jump', 'wob'); void smEl.getBoundingClientRect(); smEl.classList.add('jump');
    sfx.win(); buzz([20, 40, 20]); burstConfetti(540, 900, 140);
    later(function () { showRes({ title: 'NAPRAVI SNEŠKA BELIĆA', score: null, msg: pick(['Najbolji Sneško Belić u selu! ⛄', 'Maskota kaže: 10/10! ❄', 'Za razglednicu! ✨', 'Glavna zvijezda! 😎', 'Ledena klasa 🧊']), again: 'Napravi još jednog', onAgain: reset }); }, 1100);
  });
})();

/* ================= STOP AT MIDNIGHT ================= */
if (game === 'clock') (function () {
  var cv = $('canvas.game'), c = cv.getContext('2d'), intro = $('.intro');
  var CX = 540, CY = 900, R = 360, ROUNDS = 5, FACE = img(AS.clock), FK = 2.05, FCX = 233, FCY = 262;
  var st = 'intro', T = 0, round = 0, ang = 0, speed = 0, dir = 1, total = 0, stopT = 0, lastErr = 0, lastPts = 0, msgT = 0, parts = [], flash = 0, stars = [], wob = 0;
  for (var i = 0; i < 80; i++) stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.5, 4), p: rnd(0, 6) });
  function startRound() { round++; ang = rnd(0, 360); dir = round % 2 ? 1 : -1; speed = 160 + round * 70; wob = round >= 4 ? 1 : 0; st = 'spin'; }
  function reset() { round = 0; total = 0; parts = []; flash = 0; startRound(); }
  intro.querySelector('.start').addEventListener('click', function () { ac(); sfx.click(); intro.classList.remove('on'); reset(); });
  function burst(x, y, n, cols) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), v = rnd(250, 900); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c: pick(cols), r: rnd(5, 10) }); } }
  function stop() {
    if (st !== 'spin') return;
    var a = ((ang % 360) + 360) % 360, err = Math.min(a, 360 - a); lastErr = err;
    var pts = err <= 2 ? 100 : Math.max(0, Math.round(100 - err * 2.2)); lastPts = pts; total += pts; st = 'stopped'; stopT = 0; msgT = 0;
    if (err <= 2) { sfx.perfect(); buzz([20, 40, 20, 40, 60]); flash = 1; for (var k = 0; k < 4; k++) burst(rnd(220, 860), rnd(250, 560), 40, ['#FFC94D', '#FF5A8A', '#7FD3FF', '#9CFF8A', '#fff']); }
    else if (pts >= 70) { sfx.gold(); buzz(25); burst(CX, CY - R - 40, 30, ['#FFC94D', '#fff']); }
    else if (pts > 0) { sfx.hit(); buzz(15); } else { sfx.bad(); buzz([30, 40, 30]); }
  }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (st === 'spin') stop(); });
  function update(dt) {
    T += dt;
    if (st === 'spin') { var sp = speed * (wob ? (1 + 0.45 * Math.sin(T * 5.5)) : 1); ang += dir * sp * dt; }
    else if (st === 'stopped') { stopT += dt; if (stopT > 1.5) { if (round >= ROUNDS) { st = 'over'; end(); } else startRound(); } }
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; p.vy += 500 * dt; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 1.4) parts.splice(i, 1); }
    flash = Math.max(0, flash - dt * 1.5);
  }
  function end() {
    var best = getBest('clock'), isNew = total > best && total > 0; if (isNew) setBest('clock', total); sfx.over();
    later(function () { if (isNew) burstConfetti(540, 700, 110);
      showRes({ title: 'ZAUSTAVI U PONOĆ', score: total, best: Math.max(best, total), isNew: isNew,
        msg: total >= 450 ? 'Majstor ponoći! 🕛' : total >= 300 ? 'Tačno na vrijeme! ✨' : 'Tik-tak… pokušaj ponovo!', onAgain: reset }); }, 400);
  }
  function hand(a, len, w, col) { c.save(); c.translate(CX, CY); c.rotate(a * Math.PI / 180); c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2, 30); c.lineTo(-w / 3, -len); c.lineTo(0, -len - 24); c.lineTo(w / 3, -len); c.lineTo(w / 2, 30); c.closePath(); c.fill(); c.restore(); }
  function draw(dt) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#081233'); g.addColorStop(1, '#1D3A78'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; stars.forEach(function (s) { c.globalAlpha = 0.3 + 0.5 * Math.sin(T * 2 + s.p); c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    if (flash > 0) { c.fillStyle = 'rgba(255,230,160,' + (flash * 0.35) + ')'; c.fillRect(0, 0, W, H); }
    // tower body
    c.fillStyle = '#5B3A6E'; c.beginPath(); c.moveTo(CX - 470, CY - 300); c.lineTo(CX, CY - 640); c.lineTo(CX + 470, CY - 300); c.closePath(); c.fill();
    c.fillStyle = '#F4F8FF'; c.beginPath(); c.moveTo(CX - 470, CY - 300); c.lineTo(CX, CY - 640); c.lineTo(CX + 470, CY - 300); c.lineTo(CX + 430, CY - 290); c.lineTo(CX, CY - 600); c.lineTo(CX - 430, CY - 290); c.closePath(); c.fill();
    c.fillStyle = '#2A3E78'; c.fillRect(CX - 430, CY - 300, 860, 1400);
    c.fillStyle = '#22356B'; for (var by = CY - 280; by < H; by += 70) for (var bx = CX - 430 + ((by / 70) % 2 ? 0 : 50); bx < CX + 430; bx += 100) c.fillRect(bx, by, 92, 62);
    // clock face
    if (ok(FACE)) {
      c.drawImage(FACE, CX - FCX * FK, CY - FCY * FK, FACE.naturalWidth * FK, FACE.naturalHeight * FK);
      c.fillStyle = 'rgba(255,201,77,.28)'; c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, 200, -Math.PI / 2 - 0.12, -Math.PI / 2 + 0.12); c.closePath(); c.fill();
      hand(0, 140, 30, '#3A2A1E');
      hand(ang, 225, 20, st === 'stopped' ? (lastPts >= 70 ? '#2E9E5B' : '#C0392B') : '#1B1F33');
      c.fillStyle = '#C99A1E'; c.beginPath(); c.arc(CX, CY, 24, 0, 6.283); c.fill();
    } else {
    c.fillStyle = '#E8C66A'; c.beginPath(); c.arc(CX, CY, R + 34, 0, 6.283); c.fill();
    var fg = c.createRadialGradient(CX - 80, CY - 120, 40, CX, CY, R); fg.addColorStop(0, '#FFFDF4'); fg.addColorStop(1, '#F1E3BD'); c.fillStyle = fg; c.beginPath(); c.arc(CX, CY, R, 0, 6.283); c.fill();
    // target zone at 12
    c.fillStyle = 'rgba(255,201,77,.35)'; c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, R - 8, -Math.PI / 2 - 0.12, -Math.PI / 2 + 0.12); c.closePath(); c.fill();
    for (var k = 0; k < 60; k++) { var a = k * 6 * Math.PI / 180, big = k % 5 === 0, r1 = R - (big ? 46 : 26), r2 = R - 12;
      c.strokeStyle = '#3A2A1E'; c.lineWidth = big ? 9 : 4; c.beginPath(); c.moveTo(CX + Math.sin(a) * r1, CY - Math.cos(a) * r1); c.lineTo(CX + Math.sin(a) * r2, CY - Math.cos(a) * r2); c.stroke(); }
    c.fillStyle = '#3A2A1E'; c.font = '700 64px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    [['XII', 0], ['III', 90], ['VI', 180], ['IX', 270]].forEach(function (n) { var a = n[1] * Math.PI / 180, rr = R - 100; c.fillStyle = n[1] === 0 ? '#C0392B' : '#3A2A1E'; c.fillText(n[0], CX + Math.sin(a) * rr, CY - Math.cos(a) * rr); });
    hand(0, R * 0.5, 34, '#3A2A1E');
    hand(ang, R * 0.78, 22, st === 'stopped' ? (lastPts >= 70 ? '#2E9E5B' : '#C0392B') : '#1B1F33');
    c.fillStyle = '#C99A1E'; c.beginPath(); c.arc(CX, CY, 26, 0, 6.283); c.fill();
    }
    parts.forEach(function (p) { c.globalAlpha = Math.max(0, 1 - p.t / 1.4); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    drawSnow(c, dt, T);
    // HUD
    c.fillStyle = 'rgba(6,13,36,.6)'; c.beginPath(); c.roundRect ? c.roundRect(44, 210, 330, 120, 60) : c.rect(44, 210, 330, 120); c.fill();
    c.beginPath(); c.roundRect ? c.roundRect(W - 374, 210, 330, 120, 60) : c.rect(W - 374, 210, 330, 120); c.fill();
    c.font = '700 60px Fredoka, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('⭐ ' + total, 84, 272);
    c.textAlign = 'right'; c.fillText(Math.min(round, ROUNDS) + '/' + ROUNDS, W - 84, 272);
    c.textAlign = 'center';
    if (st === 'spin') { c.globalAlpha = 0.7 + 0.3 * Math.sin(T * 6); c.font = '600 50px Fredoka, sans-serif'; c.fillStyle = '#FFE08A'; c.fillText('Dodirni da stane u ponoć!', 540, 1580); c.globalAlpha = 1; }
    if (st === 'stopped') {
      var txt = lastErr <= 2 ? 'PONOĆ! +100' : lastPts >= 70 ? 'Skoro! +' + lastPts : lastPts > 0 ? '+' + lastPts : 'Promašio!';
      var sc = 1 + Math.max(0, 0.3 - stopT) * 1.5; c.save(); c.translate(540, 1580); c.scale(sc, sc);
      c.font = '700 84px Fredoka, sans-serif'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,13,36,.7)'; c.strokeText(txt, 0, 0); c.fillStyle = lastErr <= 2 ? '#FFD866' : '#fff'; c.fillText(txt, 0, 0); c.restore();
      c.font = '500 40px Fredoka, sans-serif'; c.fillStyle = 'rgba(255,255,255,.75)'; var mins = Math.round(lastErr / 6 * 10) / 10;
      c.fillText(lastErr <= 2 ? 'Pun pogodak!' : mins + ' min ' + (((ang % 360) + 360) % 360 > 180 ? 'prerano' : 'prekasno'), 540, 1670);
    }
  }
  frame = function (dt) { update(dt); draw(dt); };
  host._mgDbg = { stop: stop, setAng: function (a) { ang = a; }, total: function () { return total; } };
})();

/* ================= SANTA'S FLIGHT ================= */
if (game === 'sleigh') (function () {
  var cv = $('canvas.game'), c = cv.getContext('2d'), intro = $('.intro'), landBtn = $('.land');
  var FLIGHTS = 3, SX = 150, SY = 1500;
  var st = 'intro', T = 0, ft = 0, mult = 1, crashAt = 2, flight = 0, total = 0, trail = [], parts = [], gifts = [], sx = SX, sy = SY, rot = 0, msg = '', msgT = 0, bank = 0, stars = [], houses = [], scroll = 0;
  for (var i = 0; i < 110; i++) stars.push({ x: rnd(0, W), y: rnd(0, 1500), r: rnd(1.5, 4), p: rnd(0, 6) });
  for (i = 0; i < 9; i++) houses.push({ x: i * 150, w: rnd(100, 140), h: rnd(120, 220) });
  var IMG = img(AS.fly), CRI = img(AS.crash), SPI = img(AS.spark);
  function curveAt(tau, upto) {
    var span = Math.max(upto, 5.5), m = Math.exp(0.11 * tau);
    var px = tau / span;
    return { x: (SX - 66) + (600 - SX) * (1 - Math.pow(1 - px, 1.6)), y: (SY + 56) - 760 * (1 - Math.exp(-(m - 1) * 0.5)) };
  }
  function newCrash() { var u = Math.random(); return Math.min(25, Math.max(1.0, 0.96 / (1 - u))); }
  function startFlight() { flight++; ft = 0; mult = 1; crashAt = newCrash(); trail = []; sx = SX; sy = SY; rot = -0.25; st = 'fly'; landBtn.style.display = 'flex'; landBtn.classList.remove('off'); }
  function reset() { flight = 0; total = 0; parts = []; gifts = []; startFlight(); }
  intro.querySelector('.start').addEventListener('click', function () { ac(); sfx.click(); intro.classList.remove('on'); reset(); });
  function land() {
    if (st !== 'fly') return; st = 'landed'; bank = mult; total = Math.round((total + mult) * 100) / 100; msg = 'Sigurno slijetanje! +×' + mult.toFixed(2); msgT = 0;
    landBtn.classList.add('off'); sfx.perfect(); buzz([15, 30, 15]);
    for (var i = 0; i < 30; i++) { var a = rnd(0, 6.283), v = rnd(200, 600); parts.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c: pick(['#FFD866', '#fff', '#FF5A8A']), r: rnd(5, 10) }); }
  }
  landBtn.addEventListener('click', function (e) { e.stopPropagation(); ac(); land(); });
  function crash() {
    st = 'crash'; msg = 'Ups! Irvasi su se umorili na ×' + mult.toFixed(2); msgT = 0; landBtn.classList.add('off'); sfx.bad(); buzz([60, 40, 120]);
    for (var i = 0; i < 6; i++) gifts.push({ x: sx, y: sy, vx: rnd(-300, 300), vy: rnd(-500, -150), r: 0, vr: rnd(-6, 6), c: pick(['#D7263D', '#2E9E5B', '#2D6CDF', '#F5C542']) });
  }
  function update(dt) {
    T += dt; scroll += dt * (st === 'fly' ? 60 + mult * 40 : 30);
    if (st === 'fly') {
      ft += dt; mult = Math.exp(0.11 * ft);
      var ce = curveAt(ft, ft); sx = ce.x + 66; sy = ce.y - 56 + Math.sin(T * 3) * 6 * Math.min(1, ft); rot = -0.28 + Math.sin(T * 3) * 0.04;
      if (Math.random() < 0.3) parts.push({ x: sx - 70, y: sy + 56, vx: rnd(-80, -20), vy: rnd(-20, 60), t: 0, c: pick(['#FFE38A', '#fff']), r: rnd(3, 7) });
      if (mult >= crashAt) { mult = crashAt; crash(); }
    } else if (st === 'crash') { msgT += dt; rot += dt * 6; sy += 900 * dt * Math.min(1, msgT * 2); sx += 120 * dt; if (msgT > 1.8) next(); }
    else if (st === 'landed') { msgT += dt; sx += 260 * dt; sy += 140 * dt; rot = Math.min(0.2, rot + dt * 0.4); if (msgT > 1.8) next(); }
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 1.1) parts.splice(i, 1); }
    for (i = gifts.length - 1; i >= 0; i--) { var g = gifts[i]; g.vy += 1400 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.r += g.vr * dt; if (g.y > H + 100) gifts.splice(i, 1); }
  }
  function next() { landBtn.style.display = 'none'; if (flight >= FLIGHTS) { st = 'over'; end(); } else startFlight(); }
  function end() {
    var best = getBest('sleigh'), isNew = total > best && total > 0; if (isNew) setBest('sleigh', total); sfx.over();
    later(function () { if (isNew) burstConfetti(540, 700, 110);
      showRes({ title: 'DEDA MRAZOV LET', score: '×' + total.toFixed(2), best: '×' + Math.max(best, total).toFixed(2), isNew: isNew,
        msg: total >= 8 ? 'Pilot svih pilota! 🛷' : total >= 4 ? 'Glatko letenje! ❄' : 'Sljedeći put slijeti malo ranije!', onAgain: function () { reset(); } }); }, 400);
  }
  function drawSleigh() {
    c.save(); c.translate(sx, sy); c.rotate(rot);
    if (st === 'crash' && ok(CRI)) { var cw = 450, ch = cw * CRI.naturalHeight / CRI.naturalWidth; c.rotate(-rot * 0.7); c.rotate(Math.sin(msgT * 6) * 0.15); c.drawImage(CRI, -cw / 2, -ch / 2, cw, ch); c.restore(); return; }
    if (ok(IMG)) { c.rotate(-rot * 0.6); var w = 432, h = w * IMG.naturalHeight / IMG.naturalWidth; c.drawImage(IMG, -w * 0.24, -h * 0.74, w, h); c.restore(); return; }
    // reindeer (2) ahead
    [[150, -40], [250, -80]].forEach(function (r, k) { c.save(); c.translate(r[0], r[1]); var leg = Math.sin(T * 12 + k) * 10;
      c.fillStyle = '#8A5A34'; c.beginPath(); c.ellipse(0, 0, 50, 24, 0, 0, 6.283); c.fill();
      c.beginPath(); c.ellipse(46, -26, 20, 16, -0.4, 0, 6.283); c.fill();
      c.strokeStyle = '#8A5A34'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, 16); c.lineTo(-40 + leg, 44); c.moveTo(30, 16); c.lineTo(40 - leg, 44); c.stroke();
      c.strokeStyle = '#E8C66A'; c.lineWidth = 5; c.beginPath(); c.moveTo(42, -38); c.lineTo(34, -64); c.lineTo(22, -72); c.moveTo(34, -64); c.lineTo(44, -78); c.moveTo(50, -38); c.lineTo(58, -64); c.lineTo(70, -70); c.stroke();
      c.fillStyle = k === 1 ? '#FF3B3B' : '#3A2A1E'; c.beginPath(); c.arc(64, -24, k === 1 ? 9 : 6, 0, 6.283); c.fill();
      if (k === 1) { c.fillStyle = 'rgba(255,59,59,.3)'; c.beginPath(); c.arc(64, -24, 20, 0, 6.283); c.fill(); }
      c.restore(); });
    c.strokeStyle = '#E8C66A'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, -10); c.lineTo(110, -40); c.moveTo(70, -10); c.lineTo(210, -80); c.stroke();
    // sleigh body
    c.fillStyle = '#D7263D'; c.beginPath(); c.moveTo(-110, -30); c.quadraticCurveTo(-130, 40, -60, 44); c.lineTo(60, 44); c.quadraticCurveTo(90, 40, 84, -6); c.lineTo(40, -6); c.lineTo(20, 10); c.lineTo(-80, 10); c.quadraticCurveTo(-96, -10, -110, -30); c.fill();
    c.strokeStyle = '#F5C542'; c.lineWidth = 7; c.beginPath(); c.moveTo(-120, 64); c.lineTo(80, 64); c.quadraticCurveTo(110, 64, 104, 40); c.stroke();
    c.beginPath(); c.moveTo(-60, 44); c.lineTo(-60, 64); c.moveTo(40, 44); c.lineTo(40, 64); c.stroke();
    // gift sack
    c.fillStyle = '#8A5A34'; c.beginPath(); c.ellipse(-80, -26, 40, 44, -0.2, 0, 6.283); c.fill();
    // santa
    c.fillStyle = '#D7263D'; c.beginPath(); c.ellipse(-10, -20, 34, 40, 0, 0, 6.283); c.fill();
    c.fillStyle = '#FFD9B8'; c.beginPath(); c.arc(-4, -72, 22, 0, 6.283); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-2, -56, 22, 18, 0, 0, 6.283); c.fill();
    c.fillStyle = '#D7263D'; c.beginPath(); c.moveTo(-26, -86); c.quadraticCurveTo(0, -130, 30, -100); c.lineTo(20, -84); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.fillRect(-28, -92, 50, 10); c.beginPath(); c.arc(32, -98, 8, 0, 6.283); c.fill();
    c.restore();
  }
  function draw(dt) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060E2C'); g.addColorStop(0.7, '#1A3370'); g.addColorStop(1, '#2B4C92'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; stars.forEach(function (s) { var x = ((s.x - scroll * 0.3) % W + W) % W; c.globalAlpha = 0.3 + 0.5 * Math.sin(T * 2 + s.p); c.beginPath(); c.arc(x, s.y, s.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    c.fillStyle = '#FFF6D6'; c.beginPath(); c.arc(860, 420, 80, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,246,214,.12)'; c.beginPath(); c.arc(860, 420, 150, 0, 6.283); c.fill();
    // village silhouette
    c.fillStyle = '#132449'; houses.forEach(function (hs) { var x = ((hs.x - scroll) % (W + 200) + W + 200) % (W + 200) - 150;
      c.fillRect(x, 1760 - hs.h, hs.w, hs.h + 200); c.beginPath(); c.moveTo(x - 14, 1760 - hs.h); c.lineTo(x + hs.w / 2, 1690 - hs.h); c.lineTo(x + hs.w + 14, 1760 - hs.h); c.fill();
      c.fillStyle = '#FFC861'; c.fillRect(x + 24, 1790 - hs.h, 26, 30); c.fillRect(x + hs.w - 50, 1790 - hs.h, 26, 30); c.fillStyle = '#132449'; });
    c.fillStyle = '#E8F0FF'; c.fillRect(0, 1800, W, 200);
    // trail
    if (ft > 0.02 && flight > 0) {
      var base = SY + 56, fade = st === 'fly' ? 1 : Math.max(0.35, 1 - msgT * 0.4), N = 60, pts = [];
      for (var ti = 0; ti <= N; ti++) pts.push(curveAt(ft * ti / N, ft));
      var fg = c.createLinearGradient(0, pts[N].y, 0, base);
      fg.addColorStop(0, 'rgba(230,40,60,' + (0.55 * fade) + ')'); fg.addColorStop(1, 'rgba(120,10,40,' + (0.12 * fade) + ')');
      c.fillStyle = fg; c.beginPath(); c.moveTo(pts[0].x, base);
      for (ti = 0; ti <= N; ti++) c.lineTo(pts[ti].x, pts[ti].y);
      c.lineTo(pts[N].x, base); c.closePath(); c.fill();
      c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
      for (ti = 1; ti <= N; ti++) c.lineTo(pts[ti].x, pts[ti].y);
      c.strokeStyle = 'rgba(255,70,90,' + (0.35 * fade) + ')'; c.lineWidth = 22; c.stroke();
      c.strokeStyle = 'rgba(255,90,110,' + fade + ')'; c.lineWidth = 8; c.stroke();
    }
    parts.forEach(function (p) { c.globalAlpha = Math.max(0, 1 - p.t / 1.1); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    if (st !== 'intro' || flight > 0) drawSleigh();
    gifts.forEach(function (gf) { c.save(); c.translate(gf.x, gf.y); c.rotate(gf.r); c.fillStyle = gf.c; c.fillRect(-26, -26, 52, 52); c.fillStyle = '#FFD866'; c.fillRect(-5, -26, 10, 52); c.fillRect(-26, -5, 52, 10); c.restore(); });
    if (st === 'crash' && msgT < 0.25) { c.fillStyle = 'rgba(255,255,255,' + (0.6 - msgT * 2.4) + ')'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#FFE38A'; c.lineWidth = 10; c.beginPath(); c.moveTo(sx + 60, 200); c.lineTo(sx + 10, sy - 260); c.lineTo(sx + 70, sy - 200); c.lineTo(sx, sy - 40); c.stroke(); }
    drawSnow(c, dt, T);
    // multiplier
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var mcol = st === 'crash' ? '#FF6B7A' : st === 'landed' ? '#9CFF8A' : '#fff';
    c.font = '700 210px Fredoka, sans-serif'; c.lineWidth = 16; c.strokeStyle = 'rgba(6,13,36,.5)'; c.strokeText('×' + mult.toFixed(2), 540, 560); c.fillStyle = mcol; c.fillText('×' + mult.toFixed(2), 540, 560);
    c.fillStyle = 'rgba(6,13,36,.6)'; c.beginPath(); c.roundRect ? c.roundRect(44, 210, 380, 120, 60) : c.rect(44, 210, 380, 120); c.fill();
    c.beginPath(); c.roundRect ? c.roundRect(W - 334, 210, 290, 120, 60) : c.rect(W - 334, 210, 290, 120); c.fill();
    c.font = '700 56px Fredoka, sans-serif'; c.fillStyle = '#FFD866'; c.textAlign = 'left'; c.fillText('Σ ×' + total.toFixed(2), 84, 272);
    c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText('🛷 ' + Math.min(flight, FLIGHTS) + '/' + FLIGHTS, W - 84, 272);
    if (st === 'crash' || st === 'landed') { c.textAlign = 'center'; c.font = '700 54px Fredoka, sans-serif'; c.lineWidth = 12; c.strokeStyle = 'rgba(6,13,36,.75)'; c.strokeText(msg, 540, 700); c.fillStyle = st === 'landed' ? '#9CFF8A' : '#FFB3BC'; c.fillText(msg, 540, 700); }
  }
  frame = function (dt) { update(dt); draw(dt); };
  host._mgDbg = { land: land, state: function () { return st; }, total: function () { return total; }, setCrash: function (v) { crashAt = v; } };
})();

/* ================= SNOWBALL FIGHT ================= */
if (game === 'throw') (function () {
  var cv = $('canvas.game'), c = cv.getContext('2d'), intro = $('.intro');
  var DUR = 30, OX = 540, OY = 1700, SH = 300;
  var BANDS = [{ s: 0.55, y0: 760, xs: [200, 540, 880] }, { s: 0.78, y0: 1130, xs: [150, 540, 930] }, { s: 1, y0: 1470, xs: [230, 850] }];
  var spots = [], balls = [], parts = [], texts = [], stars = [];
  for (var i = 0; i < 70; i++) stars.push({ x: rnd(0, W), y: rnd(200, 700), r: rnd(1.5, 4), p: rnd(0, 6) });
  BANDS.forEach(function (b, bi) { b.xs.forEach(function (x) { spots.push({ b: bi, x: x, y0: b.y0, s: b.s, st: 'hid', p: 0, hold: 0, type: 'snow', hat: 0, ph: 0, splat: 0 }); }); });
  var st = 'intro', time = DUR, score = 0, streak = 0, spawnT = 0, lastThrow = -1, T = 0, down = null, hintT = 0, shake = 0, lastTick = 0;
  var gSnow = c.createRadialGradient(-22, -210, 8, 0, -140, 190); gSnow.addColorStop(0, '#fff'); gSnow.addColorStop(0.6, '#E6EEFF'); gSnow.addColorStop(1, '#9FB5E2');
  var gGold = c.createRadialGradient(-22, -210, 8, 0, -140, 190); gGold.addColorStop(0, '#FFF4C2'); gGold.addColorStop(0.55, '#FFD24A'); gGold.addColorStop(1, '#C98E10');
  var gSky = c.createLinearGradient(0, 0, 0, 1300); gSky.addColorStop(0, '#0A1433'); gSky.addColorStop(0.6, '#1A3370'); gSky.addColorStop(1, '#2B4C92');
  var gGround = c.createLinearGradient(0, 1560, 0, H); gGround.addColorStop(0, '#F2F6FF'); gGround.addColorStop(1, '#B9CBF0');
  var gHill = c.createLinearGradient(0, 1100, 0, 1500); gHill.addColorStop(0, '#F4F8FF'); gHill.addColorStop(1, '#BFD0F2');
  function reset() { time = DUR; score = 0; streak = 0; spawnT = 0.4; balls = []; parts = []; texts = []; hintT = 0; shake = 0; lastTick = 0; spots.forEach(function (s) { s.st = 'hid'; s.p = 0; }); }
  intro.querySelector('.start').addEventListener('click', function () { ac(); sfx.click(); intro.classList.remove('on'); reset(); st = 'play'; });
  function yB(s) { return s.y0 + 30 * s.s + (1 - s.p) * SH * s.s; }
  function spawn(prog) {
    var hid = spots.filter(function (s) { return s.st === 'hid'; }); var up = spots.length - hid.length;
    var maxUp = prog < 0.35 ? 2 : prog < 0.7 ? 3 : 4; if (!hid.length || up >= maxUp) return;
    var s = pick(hid), r = Math.random(); s.type = r < 0.09 ? 'gold' : r < 0.22 ? 'masc' : 'snow'; s.hat = Math.floor(rnd(0, 4)); s.ph = rnd(0, 6);
    s.st = 'rise'; s.p = 0; s.splat = 0; s.hold = lerp(1.7, 0.9, prog) * (s.type === 'gold' ? 0.6 : 1) * rnd(0.85, 1.15);
  }
  function throwAt(dx, dy) { if (T - lastThrow < 0.17) return; var L = Math.hypot(dx, dy); if (L < 1 || dy > -0.2 * L) return;
    lastThrow = T; balls.push({ x: OX, y: OY, vx: dx / L * 2800, vy: dy / L * 2800, r: 44 }); sfx.throw(); hintT = 99; }
  cv.addEventListener('pointerdown', function (e) { if (st !== 'play') return; e.preventDefault(); var p = pt(e); down = { x: p.x, y: p.y }; });
  cv.addEventListener('pointerup', function (e) { if (st !== 'play' || !down) return; var p = pt(e); var dx = p.x - down.x, dy = p.y - down.y;
    if (Math.hypot(dx, dy) < 40) throwAt(p.x - OX, p.y - OY); else throwAt(dx, dy); down = null; });
  cv.addEventListener('pointercancel', function () { down = null; });
  function hit(s, b) {
    var pts, col, txt;
    if (s.type === 'masc') { score = Math.max(0, score - 2); streak = 0; txt = '−2 Ups!'; col = '#FF6B7A'; sfx.bad(); buzz([30, 40, 30]); shake = 0.3; }
    else { streak++; var mult = streak >= 5 ? 2 : 1; pts = (s.type === 'gold' ? 3 : 1) * mult; score += pts; txt = '+' + pts + (mult > 1 ? ' 🔥' : '');
      col = s.type === 'gold' ? '#FFD866' : '#fff'; if (s.type === 'gold') { sfx.gold(); buzz([15, 30, 15]); } else { sfx.hit(); buzz(15); } }
    s.st = 'hit'; s.splat = 0.45;
    for (var i = 0; i < 16; i++) { var a = rnd(0, 6.28), v = rnd(150, 620) * s.s; parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, t: 0, r: rnd(5, 13) * s.s, c: s.type === 'gold' ? '#FFE38A' : '#fff' }); }
    texts.push({ x: b.x, y: b.y - 40, txt: txt, col: col, t: 0, sz: s.type === 'gold' ? 96 : 80 });
  }
  function end() {
    st = 'over'; balls = []; sfx.over(); buzz(60); var best = getBest('throw'), isNew = score > best && score > 0; if (isNew) setBest('throw', score);
    later(function () { if (isNew) burstConfetti(540, 700, 110);
      showRes({ title: 'GRUDVANJE', score: score, best: Math.max(best, score), isNew: isNew,
        msg: score >= 25 ? 'Strijelac sela! 🎯' : score >= 12 ? 'Odlično gađanje! ❄' : 'Zagrij ruke i pokušaj ponovo!', onAgain: function () { reset(); st = 'play'; } }); }, 700);
  }
  function update(dt) {
    T += dt;
    if (st === 'play') { time -= dt; var prog = clamp(1 - time / DUR, 0, 1);
      if (time <= 5 && Math.ceil(time) !== lastTick) { lastTick = Math.ceil(time); sfx.tick(); }
      spawnT -= dt; if (spawnT <= 0) { spawn(prog); spawnT = lerp(0.7, 0.36, prog) * rnd(0.8, 1.2); }
      if (time <= 0) { time = 0; end(); } }
    spots.forEach(function (s) {
      if (s.st === 'rise') { s.p += dt / 0.16; if (s.p >= 1) { s.p = 1; s.st = 'up'; } }
      else if (s.st === 'up') { s.hold -= dt; if (s.hold <= 0) s.st = 'sink'; }
      else if (s.st === 'sink') { s.p -= dt / 0.18; if (s.p <= 0) { s.p = 0; s.st = 'hid'; } }
      else if (s.st === 'hit') { s.splat -= dt; if (s.splat <= 0) s.st = 'sink'; }
    });
    for (var i = balls.length - 1; i >= 0; i--) {
      var b = balls[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.r = lerp(44, 16, clamp((OY - b.y) / 1250, 0, 1));
      var done = false;
      for (var j = 0; j < spots.length && !done; j++) { var s = spots[j]; if ((s.st !== 'up' && s.st !== 'rise') || s.p < 0.5) continue;
        if (b.y > s.y0 + 12) continue; var cy = yB(s) - 160 * s.s, rr = 88 * s.s + b.r * 0.5;
        if ((b.x - s.x) * (b.x - s.x) + (b.y - cy) * (b.y - cy) < rr * rr) { hit(s, b); done = true; } }
      if (done) { balls.splice(i, 1); continue; }
      if (b.y < 300 || b.x < -60 || b.x > W + 60) { balls.splice(i, 1); if (st === 'play') streak = 0; }
    }
    for (i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 0.8) parts.splice(i, 1); }
    for (i = texts.length - 1; i >= 0; i--) { texts[i].t += dt; texts[i].y -= 120 * dt; if (texts[i].t > 0.9) texts.splice(i, 1); }
    if (shake > 0) shake -= dt;
  }
  function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function snowman(s) {
    var x = s.x, y = yB(s), sc = s.s;
    if (s.type === 'masc') { if (MASC.complete && MASC.naturalWidth) { var h = 290 * sc, w = h * MASC.naturalWidth / MASC.naturalHeight;
      c.save(); c.translate(x, y); if (s.st === 'hit') c.rotate(Math.sin(T * 30) * 0.12); c.drawImage(MASC, -w / 2, -h, w, h); c.restore(); } return; }
    c.save(); c.translate(x, y); c.scale(sc, sc);
    var wv = Math.sin(T * 7 + s.ph) * 0.3;
    c.strokeStyle = '#5A3B22'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath();
    c.moveTo(-38, -150); c.lineTo(-108, -190 + wv * 50); c.moveTo(-86, -178 + wv * 40); c.lineTo(-96, -206 + wv * 40);
    c.moveTo(38, -150); c.lineTo(108, -190 - wv * 50); c.moveTo(86, -178 - wv * 40); c.lineTo(96, -206 - wv * 40); c.stroke();
    c.fillStyle = s.type === 'gold' ? gGold : gSnow;
    c.beginPath(); c.arc(0, -58, 58, 0, 6.283); c.fill(); c.beginPath(); c.arc(0, -146, 44, 0, 6.283); c.fill(); c.beginPath(); c.arc(0, -212, 33, 0, 6.283); c.fill();
    c.fillStyle = s.type === 'gold' ? '#D7263D' : ['#D7263D', '#2D6CDF', '#2E9E5B', '#E85D9A'][s.hat];
    rr(-34, -186, 68, 16, 8); c.fill(); c.beginPath(); c.moveTo(12, -176); c.lineTo(30, -130); c.lineTo(16, -126); c.lineTo(2, -174); c.fill();
    c.fillStyle = '#23262F'; [-152, -132].forEach(function (yy) { c.beginPath(); c.arc(0, yy, 4.5, 0, 6.283); c.fill(); });
    if (s.st === 'hit') { c.strokeStyle = '#23262F'; c.lineWidth = 4; c.beginPath();
      c.moveTo(-16, -224); c.lineTo(-6, -214); c.moveTo(-6, -224); c.lineTo(-16, -214); c.moveTo(6, -224); c.lineTo(16, -214); c.moveTo(16, -224); c.lineTo(6, -214); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.95)'; [[-14, -206, 16], [10, -196, 13], [18, -222, 10], [-4, -232, 9]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 6.283); c.fill(); }); }
    else { c.fillStyle = '#23262F'; c.beginPath(); c.arc(-11, -219, 4.5, 0, 6.283); c.arc(11, -219, 4.5, 0, 6.283); c.fill();
      [[-12, -198], [-6, -194], [0, -192.5], [6, -194], [12, -198]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 2.2, 0, 6.283); c.fill(); });
      c.fillStyle = '#F07A1A'; c.beginPath(); c.moveTo(-1, -212); c.lineTo(26, -207); c.lineTo(-1, -203); c.fill(); }
    if (s.type === 'gold') { c.fillStyle = '#F5C542'; c.strokeStyle = '#C99A1E'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, -238); c.lineTo(-30, -272); c.lineTo(-13, -256); c.lineTo(0, -280); c.lineTo(13, -256); c.lineTo(30, -272); c.lineTo(26, -238); c.closePath(); c.fill(); c.stroke(); }
    else if (s.hat === 0) { c.fillStyle = '#1B1F33'; rr(-38, -250, 76, 9, 4); c.fill(); rr(-25, -290, 50, 44, 4); c.fill(); c.fillStyle = '#D7263D'; c.fillRect(-25, -258, 50, 8); }
    else if (s.hat === 1) { c.fillStyle = '#2D6CDF'; c.beginPath(); c.arc(0, -236, 30, Math.PI, 0); c.fill(); c.fillStyle = '#F4F7FF'; rr(-33, -244, 66, 15, 7); c.fill(); c.beginPath(); c.arc(0, -268, 11, 0, 6.283); c.fill(); }
    else if (s.hat === 2) { c.fillStyle = '#D7263D'; c.beginPath(); c.moveTo(-30, -238); c.quadraticCurveTo(-10, -300, 44, -262); c.lineTo(28, -238); c.fill(); c.fillStyle = '#fff'; rr(-34, -246, 68, 15, 7); c.fill(); c.beginPath(); c.arc(44, -258, 10, 0, 6.283); c.fill(); }
    c.restore();
  }
  function occluder(bi) {
    if (bi === 0) { BANDS[0].xs.forEach(function (x, k) { var y = BANDS[0].y0;
      c.fillStyle = '#1E3366'; c.fillRect(x - 140, y + 60, 280, 420);
      c.fillStyle = ['#5B3A6E', '#3E4F86', '#6E3A4A'][k]; c.beginPath(); c.moveTo(x - 175, y + 76); c.lineTo(x - 118, y); c.lineTo(x + 118, y); c.lineTo(x + 175, y + 76); c.closePath(); c.fill();
      c.fillStyle = '#F4F8FF'; rr(x - 124, y - 16, 248, 30, 15); c.fill(); rr(x - 180, y + 64, 360, 22, 11); c.fill();
      c.fillStyle = '#FFC861'; c.shadowColor = 'rgba(255,200,97,.8)'; c.shadowBlur = 30;
      c.fillRect(x - 95, y + 130, 62, 72); c.fillRect(x + 33, y + 130, 62, 72); c.shadowBlur = 0;
      c.fillStyle = '#1E3366'; c.fillRect(x - 66, y + 130, 5, 72); c.fillRect(x + 62, y + 130, 5, 72); c.fillRect(x - 95, y + 164, 62, 5); c.fillRect(x + 33, y + 164, 62, 5);
      c.fillStyle = '#132449'; rr(x - 28, y + 250, 56, 110, 24); c.fill(); }); }
    else if (bi === 1) { var y0 = BANDS[1].y0;
      [[345, 1140], [735, 1140], [40, 1170], [1050, 1170]].forEach(function (t) { c.fillStyle = '#1E5A4A';
        for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(t[0], t[1] - 150 + k * 40); c.lineTo(t[0] - 60 - k * 6, t[1] - 40 + k * 30); c.lineTo(t[0] + 60 + k * 6, t[1] - 40 + k * 30); c.fill(); }
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(t[0], t[1] - 150); c.lineTo(t[0] - 22, t[1] - 112); c.lineTo(t[0] + 22, t[1] - 112); c.fill(); });
      c.fillStyle = gHill; c.beginPath(); c.moveTo(0, 1220);
      var xs = BANDS[1].xs; c.quadraticCurveTo(60, y0 - 6, xs[0], y0); c.quadraticCurveTo(250, y0 + 2, 345, 1205); c.quadraticCurveTo(440, y0, xs[1], y0);
      c.quadraticCurveTo(640, y0 + 2, 735, 1205); c.quadraticCurveTo(830, y0, xs[2], y0); c.quadraticCurveTo(1020, y0 + 4, W, 1200);
      c.lineTo(W, 1560); c.lineTo(0, 1560); c.closePath(); c.fill(); }
    else { var y = BANDS[2].y0;
      for (var x = -10; x < W; x += 62) { c.fillStyle = '#7A5233'; rr(x, y, 48, 200, 8); c.fill(); c.fillStyle = '#8E6440'; c.fillRect(x + 8, y + 10, 8, 180); c.fillStyle = '#F4F8FF'; rr(x - 4, y - 14, 56, 24, 12); c.fill(); }
      c.fillStyle = '#6A4529'; c.fillRect(0, y + 50, W, 22); c.fillRect(0, y + 130, W, 22);
      c.fillStyle = gGround; c.beginPath(); c.moveTo(0, 1620); c.quadraticCurveTo(270, 1585, 540, 1610); c.quadraticCurveTo(810, 1635, W, 1600); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); }
  }
  function draw(dt) {
    c.save(); if (shake > 0) c.translate(rnd(-10, 10) * shake * 3, rnd(-10, 10) * shake * 3);
    c.fillStyle = gSky; c.fillRect(-20, -20, W + 40, H + 40);
    c.fillStyle = '#fff'; stars.forEach(function (s) { c.globalAlpha = 0.4 + 0.4 * Math.sin(T * 2 + s.p); c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,246,214,.12)'; c.beginPath(); c.arc(890, 480, 130, 0, 6.283); c.fill();
    c.fillStyle = '#FFF6D6'; c.beginPath(); c.arc(890, 480, 72, 0, 6.283); c.fill();
    c.fillStyle = '#16295A'; [[0, 820, 170, 300], [150, 860, 120, 300], [400, 800, 90, 300], [640, 840, 130, 300], [960, 810, 140, 300]].forEach(function (r) { c.fillRect(r[0], r[1], r[2], r[3]); });
    c.fillStyle = '#1B3168'; c.beginPath(); c.moveTo(0, 980); c.quadraticCurveTo(540, 900, W, 980); c.lineTo(W, 1200); c.lineTo(0, 1200); c.fill();
    for (var bi = 0; bi < 3; bi++) { spots.forEach(function (s) { if (s.b === bi && s.st !== 'hid') snowman(s); }); occluder(bi); }
    c.fillStyle = 'rgba(20,40,90,.25)'; c.beginPath(); c.ellipse(OX, OY + 60, 170, 30, 0, 0, 6.283); c.fill();
    [[-120, 30, 34], [-70, 40, 36], [110, 34, 34], [64, 44, 36], [-96, -8, 30], [90, -4, 30]].forEach(function (q) {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(OX + q[0], OY + q[1], q[2], 0, 6.283); c.fill(); c.fillStyle = '#C9D8F5'; c.beginPath(); c.arc(OX + q[0] + 8, OY + q[1] + 10, q[2] * 0.6, 0, 6.283); c.fill(); });
    if (st === 'play' && T - lastThrow > 0.17) { var g = 1 + Math.sin(T * 6) * 0.04; c.fillStyle = '#fff'; c.shadowColor = 'rgba(180,210,255,.9)'; c.shadowBlur = 26; c.beginPath(); c.arc(OX, OY - 20, 46 * g, 0, 6.283); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#DCE6FA'; c.beginPath(); c.arc(OX + 12, OY - 6, 26, 0, 6.283); c.fill(); }
    balls.forEach(function (b) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(b.x - b.vx * 0.012, b.y - b.vy * 0.012, b.r * 0.8, 0, 6.283); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.283); c.fill(); c.fillStyle = '#D5E2FA'; c.beginPath(); c.arc(b.x + b.r * 0.3, b.y + b.r * 0.3, b.r * 0.5, 0, 6.283); c.fill(); });
    parts.forEach(function (p) { c.globalAlpha = 1 - p.t / 0.8; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    texts.forEach(function (t) { c.globalAlpha = clamp(1.4 - t.t * 1.5, 0, 1); c.font = '700 ' + t.sz + 'px Fredoka, sans-serif'; c.lineWidth = 12; c.strokeStyle = 'rgba(10,20,50,.7)'; c.strokeText(t.txt, t.x, t.y); c.fillStyle = t.col; c.fillText(t.txt, t.x, t.y); }); c.globalAlpha = 1;
    drawSnow(c, dt, T);
    c.restore();
    c.fillStyle = 'rgba(6,13,36,.6)'; rr(44, 210, 330, 120, 60); c.fill(); rr(W - 374, 210, 330, 120, 60); c.fill();
    c.font = '700 64px Fredoka, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('⛄ ' + score, 84, 272);
    c.textAlign = 'right'; c.fillStyle = time <= 5 ? '#FF7A85' : '#fff'; c.fillText('⏱ ' + Math.ceil(time), W - 84, 272);
    c.fillStyle = 'rgba(255,255,255,.15)'; rr(420, 258, 240, 22, 11); c.fill();
    c.fillStyle = time <= 5 ? '#FF7A85' : '#FFD866'; rr(420, 258, Math.max(22, 240 * clamp(time / DUR, 0, 1)), 22, 11); c.fill();
    if (streak >= 5) { c.textAlign = 'center'; c.font = '700 46px Fredoka, sans-serif'; c.fillStyle = '#FFD866'; c.fillText('🔥 Niz ' + streak + ' · ×2', 540, 370); }
    if (st === 'play' && hintT < 3) { hintT += dt; c.globalAlpha = clamp(3 - hintT, 0, 1) * (0.7 + 0.3 * Math.sin(T * 5)); c.textAlign = 'center'; c.font = '600 44px Fredoka, sans-serif'; c.fillStyle = '#14285A';
      c.fillText('Prevuci prema gore ↑ ili dodirni metu', 540, 1860); c.globalAlpha = 1; }
  }
  frame = function (dt) { update(dt); draw(dt); };
  host._mgDbg = { spots: spots, throwAt: throwAt, score: function () { return score; } };
})();

/* ================= STACK THE GIFTS ================= */
if (game === 'stack') (function () {
  var cv = $('canvas.game'), c = cv.getContext('2d'), intro = $('.intro');
  var BH = 104, D = 34, BASE = 1560, START_W = 500, MAXW = 560;
  var PAL = [['#D7263D', '#FFD866'], ['#2E9E5B', '#FFD866'], ['#2D6CDF', '#fff'], ['#F5C542', '#D7263D'], ['#8E44D0', '#FFD866'], ['#E85D9A', '#fff']];
  var st = 'intro', stack = [], curB = null, cam = 0, camT = 0, pieces = [], texts = [], sparks = [], T = 0, perf = 0, squash = 0, dieT = 0, stars = [];
  for (var i = 0; i < 90; i++) stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.5, 4), p: rnd(0, 6) });
  function topY(i) { return BASE - (i + 1) * BH; }
  function speed() { return Math.min(1250, 440 + (stack.length - 1) * 30); }
  function newCur() { var last = stack[stack.length - 1], fromLeft = stack.length % 2 === 0;
    curB = { w: last.w, x: fromLeft ? -last.w * 0.3 : W - last.w * 0.7, dir: fromLeft ? 1 : -1, ci: stack.length % PAL.length }; }
  function reset() { stack = [{ x: (W - START_W) / 2, w: START_W, ci: 0 }]; cam = 0; camT = 0; pieces = []; texts = []; sparks = []; perf = 0; squash = 0; newCur(); }
  reset();
  intro.querySelector('.start').addEventListener('click', function () { ac(); sfx.click(); intro.classList.remove('on'); reset(); st = 'play'; });
  function score() { return stack.length - 1; }
  function place() {
    var prev = stack[stack.length - 1], b = curB; var l = Math.max(b.x, prev.x), r = Math.min(b.x + b.w, prev.x + prev.w), ov = r - l;
    var y = topY(stack.length);
    if (ov <= 0) { pieces.push({ x: b.x, y: y, w: b.w, ci: b.ci, vx: b.dir * 200, vy: -200, rot: 0, vr: b.dir * 3 }); curB = null; st = 'dying'; dieT = 0; sfx.over(); buzz(70); return; }
    var nb;
    if (Math.abs(b.x - prev.x) <= 12) { perf++; var grow = perf >= 3 ? 14 : 0; var nw = Math.min(MAXW, prev.w + grow); nb = { x: prev.x - (nw - prev.w) / 2, w: nw, ci: b.ci };
      texts.push({ x: nb.x + nb.w / 2, y: y - 60, txt: perf >= 3 ? 'Savršeno! ×' + perf : 'Savršeno!', t: 0, col: '#FFD866' });
      for (var i = 0; i < 26; i++) { var a = rnd(0, 6.28); sparks.push({ x: nb.x + nb.w / 2 + Math.cos(a) * nb.w * 0.5, y: y + BH / 2 + Math.sin(a) * 60, vx: Math.cos(a) * rnd(200, 500), vy: Math.sin(a) * rnd(100, 300) - 200, t: 0 }); }
      sfx.perfect(); buzz([10, 30, 10]); }
    else { perf = 0; nb = { x: l, w: ov, ci: b.ci };
      var cut = b.x < prev.x ? { x: b.x, w: prev.x - b.x } : { x: r, w: b.x + b.w - r };
      pieces.push({ x: cut.x, y: y, w: cut.w, ci: b.ci, vx: (b.x < prev.x ? -1 : 1) * rnd(120, 260), vy: -120, rot: 0, vr: (b.x < prev.x ? -1 : 1) * rnd(2, 4) });
      sfx.drop(); buzz(14); }
    stack.push(nb); squash = 1; camT = Math.max(0, (stack.length - 7) * BH); newCur();
  }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (st === 'play' && curB) place(); });
  function update(dt) {
    T += dt;
    if (st === 'play' && curB) { curB.x += curB.dir * speed() * dt;
      if (curB.x > W - curB.w * 0.6) { curB.x = W - curB.w * 0.6; curB.dir = -1; } if (curB.x < -curB.w * 0.4) { curB.x = -curB.w * 0.4; curB.dir = 1; } }
    cam += (camT - cam) * Math.min(1, dt * 5); squash = Math.max(0, squash - dt * 5);
    for (var i = pieces.length - 1; i >= 0; i--) { var p = pieces[i]; p.vy += 2600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.y + cam > H + 300) pieces.splice(i, 1); }
    for (i = texts.length - 1; i >= 0; i--) { texts[i].t += dt; texts[i].y -= 90 * dt; if (texts[i].t > 1) texts.splice(i, 1); }
    for (i = sparks.length - 1; i >= 0; i--) { var s = sparks[i]; s.t += dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > 0.7) sparks.splice(i, 1); }
    if (st === 'dying') { dieT += dt; if (dieT > 1) { st = 'over'; var sc = score(), best = getBest('stack'), isNew = sc > best && sc > 0; if (isNew) { setBest('stack', sc); burstConfetti(540, 700, 110); }
      showRes({ title: 'SLAŽI POKLONE', score: sc, best: Math.max(best, sc), isNew: isNew,
        msg: sc >= 30 ? 'Toranj do neba! 🎄' : sc >= 15 ? 'Majstor pakovanja! 🎁' : 'Polako — preciznost pobjeđuje!', onAgain: function () { reset(); st = 'play'; } }); } }
  }
  function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function shade(hex, amt) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    function f(v) { return Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function gift(x, y, w, ci, bow, sq) {
    var col = PAL[ci][0], rib = PAL[ci][1], h = BH;
    if (sq) { var k = sq * 0.08; y += h * k; h = h * (1 - k); }
    var inset = Math.min(16, w * 0.08);
    c.fillStyle = shade(col, 0.28); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - inset, y - D); c.lineTo(x + inset, y - D); c.closePath(); c.fill();
    c.fillStyle = col; rr(x, y, w, h, 8); c.fill();
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x, y + h * 0.7, w, h * 0.3);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, w, 8);
    var rw = Math.min(30, w * 0.16), cx = x + w / 2;
    c.fillStyle = rib; c.fillRect(cx - rw / 2, y, rw, h); c.fillRect(x, y + h * 0.42, w, Math.min(18, h * 0.18));
    c.beginPath(); c.moveTo(cx - rw / 2, y); c.lineTo(cx + rw / 2, y); c.lineTo(cx + rw / 2 * 0.8, y - D); c.lineTo(cx - rw / 2 * 0.8, y - D); c.closePath(); c.fill();
    if (bow) { c.fillStyle = rib; c.beginPath(); c.ellipse(cx - 30, y - D - 14, 30, 18, -0.35, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(cx + 30, y - D - 14, 30, 18, 0.35, 0, 6.283); c.fill();
      c.fillStyle = shade(rib, -0.25); c.beginPath(); c.arc(cx, y - D - 10, 13, 0, 6.283); c.fill(); }
  }
  function draw(dt) {
    var hgt = clamp(cam / 5000, 0, 1);
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgb(' + Math.round(lerp(20, 6, hgt)) + ',' + Math.round(lerp(40, 12, hgt)) + ',' + Math.round(lerp(90, 40, hgt)) + ')');
    g.addColorStop(1, 'rgb(' + Math.round(lerp(43, 14, hgt)) + ',' + Math.round(lerp(76, 28, hgt)) + ',' + Math.round(lerp(146, 74, hgt)) + ')');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; stars.forEach(function (s) { var yy = (s.y + cam * 0.15) % H; c.globalAlpha = (0.25 + 0.6 * hgt) * (0.6 + 0.4 * Math.sin(T * 2 + s.p)); c.beginPath(); c.arc(s.x, yy, s.r, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    c.fillStyle = '#FFF6D6'; c.beginPath(); c.arc(170, 420 + cam * 0.08, 60, 0, 6.283); c.fill();
    var gy = BASE + cam;
    if (gy < H + 50) { c.fillStyle = '#1B3168'; c.beginPath(); c.moveTo(0, gy - 120); c.quadraticCurveTo(300, gy - 220, 620, gy - 130); c.quadraticCurveTo(880, gy - 70, W, gy - 160); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      var gg = c.createLinearGradient(0, gy, 0, gy + 360); gg.addColorStop(0, '#F2F6FF'); gg.addColorStop(1, '#B9CBF0'); c.fillStyle = gg;
      c.beginPath(); c.moveTo(0, gy + 20); c.quadraticCurveTo(540, gy - 30, W, gy + 20); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      if (MASC.complete && MASC.naturalWidth) { var mh = 300, mw = mh * MASC.naturalWidth / MASC.naturalHeight; c.save(); c.translate(130, gy + 60);
        if (st === 'dying' || st === 'over') c.rotate(-0.12); else c.translate(0, -Math.abs(Math.sin(T * 3)) * 10); c.drawImage(MASC, -mw / 2, -mh, mw, mh); c.restore(); } }
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '600 36px Fredoka, sans-serif';
    for (var m = 10; m <= stack.length + 12; m += 10) { var my = topY(m) + cam; if (my < -50 || my > H) continue;
      c.strokeStyle = 'rgba(255,216,102,.35)'; c.setLineDash([16, 14]); c.lineWidth = 4; c.beginPath(); c.moveTo(0, my); c.lineTo(W, my); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(255,216,102,.85)'; c.fillText('⭐ ' + m, 30, my - 30); }
    for (var i = 0; i < stack.length; i++) { var y = topY(i) + cam; if (y > H + 40 || y < -200) continue; var b = stack[i];
      gift(b.x, y, b.w, b.ci, i === stack.length - 1 && !curB, i === stack.length - 1 ? squash : 0); }
    if (curB && st === 'play') { var cy = topY(stack.length) + cam; gift(curB.x, cy, curB.w, curB.ci, true, 0);
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([10, 12]); c.lineWidth = 3; var pv = stack[stack.length - 1];
      c.beginPath(); c.moveTo(pv.x, cy + BH); c.lineTo(pv.x, cy - D); c.moveTo(pv.x + pv.w, cy + BH); c.lineTo(pv.x + pv.w, cy - D); c.stroke(); c.setLineDash([]); }
    pieces.forEach(function (p) { c.save(); c.translate(p.x + p.w / 2, p.y + cam + BH / 2); c.rotate(p.rot); gift(-p.w / 2, -BH / 2, p.w, p.ci, false, 0); c.restore(); });
    c.fillStyle = '#FFE38A'; sparks.forEach(function (s) { c.globalAlpha = 1 - s.t / 0.7; c.beginPath(); c.arc(s.x, s.y + cam, 7, 0, 6.283); c.fill(); }); c.globalAlpha = 1;
    c.textAlign = 'center'; texts.forEach(function (t) { c.globalAlpha = clamp(1.5 - t.t * 1.5, 0, 1); c.font = '700 70px Fredoka, sans-serif'; c.lineWidth = 12; c.strokeStyle = 'rgba(10,20,50,.7)'; c.strokeText(t.txt, t.x, t.y + cam); c.fillStyle = t.col; c.fillText(t.txt, t.x, t.y + cam); }); c.globalAlpha = 1;
    drawSnow(c, dt, T);
    c.textAlign = 'center'; c.font = '700 170px Fredoka, sans-serif'; c.lineWidth = 14; c.strokeStyle = 'rgba(6,13,36,.45)'; c.strokeText(score(), 540, 340); c.fillStyle = '#fff'; c.fillText(score(), 540, 340);
    c.font = '500 40px Fredoka, sans-serif'; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('najbolje ' + getBest('stack'), 540, 450);
    if (st === 'play' && stack.length === 1) { c.globalAlpha = 0.6 + 0.4 * Math.sin(T * 5); c.font = '600 48px Fredoka, sans-serif'; c.fillStyle = '#fff'; c.fillText('Dodirni da spustiš poklon', 540, 1180); c.globalAlpha = 1; }
  }
  frame = function (dt) { update(dt); draw(dt); };
  host._mgDbg = { place: place, stack: function () { return stack; }, cur: function () { return curB; } };
})();

var lastT = performance.now(), TT = 0;
function loop(now) {
  if (!alive) return;
  var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; TT += dt;
  if (frame) frame(dt);
  fxFrame(dt, TT);
  rafId = requestAnimationFrame(loop);
}
rafId = requestAnimationFrame(loop);

function stop() {
  if (!alive) return; alive = false;
  cancelAnimationFrame(rafId); clearInterval(cdI); timers.forEach(clearTimeout);
  try { if (ro) ro.disconnect(); } catch (e) {}
  root.innerHTML = ''; host.style.display = 'none'; host._mgStop = null;
}
host._mgStop = stop;
return stop;

};
