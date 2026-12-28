{
// ===== 設定 =====
const PY_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
const KEY = 'pyquest_v1';
const TITLES = [[1, '見習い'], [3, '駆け出しコーダー'], [5, '一人前の術者'], [8, '熟練の術者'], [11, 'コードの読み手'], [14, 'コードの修理人'], [17, 'Pythonの賢者']];
const STEPS = { 1: { t: '基礎を覚える', d: '指示文と書き方の基本' }, 2: { t: '組み立てる', d: '出力から逆算してブロックを組む' }, 3: { t: '直す', d: 'AIのまちがったコードを読んで直す' } };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ALL = WORLDS.flatMap(w => w.stages.map(s => Object.assign(s, { w })));

// ===== 保存データ =====
const def = () => ({ xp: 0, cleared: {}, streak: { last: '', n: 0 }, play: '# じゆう帳。好きに書いて ▶ で動かそう\nprint("Hello, Python!")\n' });
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object') return Object.assign(def(), d); } catch (e) {}
  return def();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const today = () => ymd(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); };
function bumpStreak() {
  const t = today(); if (S.streak.last === t) return;
  S.streak.n = S.streak.last === yesterday() ? S.streak.n + 1 : 1; S.streak.last = t;
}
const streakNow = () => (S.streak.last === today() || S.streak.last === yesterday()) ? S.streak.n : 0;
function lvInfo(xp) { let lv = 1, need = 60, rest = xp; while (rest >= need) { rest -= need; lv++; need = 40 + lv * 20; } return { lv, rest, need }; }
const titleOf = lv => TITLES.filter(t => lv >= t[0]).pop()[1];
// 前のステージをクリアしたら開く。あとから足したステージがあっても、それより先をクリア済みなら開いたままにする
const isOpen = i => i === 0 || !!S.cleared[ALL[i - 1].id] || ALL.slice(i).some(s => S.cleared[s.id]);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ===== コードに色をつける =====
const KW = new Set('if elif else for while in def return True False None and or not import from as pass break continue class try except lambda with is'.split(' '));
const BI = new Set('print range len str int float max min sum list input abs round sorted type dict self'.split(' '));
const TOK = /(#.*)|([fFrR]?"[^"]*"?|[fFrR]?'[^']*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;
function hlLine(line) {
  return line.replace(TOK, (m, c, s, n, w, o, off) => {
    if (c) return `<span class="tk-c">${esc(c)}</span>`;
    if (s) { let h = esc(s); if (/^[fF]/.test(s)) h = h.replace(/\{[^}]*\}/g, x => `<span class="tk-fb">${x}</span>`); return `<span class="tk-s">${h}</span>`; }
    if (n) return `<span class="tk-n">${n}</span>`;
    if (w) {
      if (KW.has(w)) return `<span class="tk-k">${w}</span>`;
      if (BI.has(w)) return `<span class="tk-b">${w}</span>`;
      if (line[off + w.length] === '(') return `<span class="tk-f">${w}</span>`;
      return w;
    }
    return /[=+\-*/%<>!:,.()[\]{}]/.test(o) ? `<span class="tk-o">${esc(o)}</span>` : esc(o);
  });
}
const hl = code => String(code).split('\n').map(l => `<span class="l">${hlLine(l) || ' '}</span>`).join('');
const codeBox = (code, name) => `<div class="codebox"><div class="cbbar"><i></i><i></i><i></i><span>${name || 'quest.py'}</span></div><pre class="hl">${hl(code)}</pre></div>`;

// ===== 絵 =====
function mix(hex, t, to) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, T = to === 'w' ? 255 : 0;
  return `rgb(${Math.round(r + (T - r) * t)},${Math.round(g + (T - g) * t)},${Math.round(b + (T - b) * t)})`;
}
// 封印の紋章。cracks（0〜4）はひびの数
const CRACKS = ['M32 4l-3 9 5 6-4 9', 'M60 30l-10 2-4 7-9 1', 'M8 46l9-6 2-8 8-3', 'M44 58l-4-9 3-7-5-4'];
function seal(c, cracks, cls) {
  return `<svg ${cls ? `class="${cls}"` : ''} viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="${mix(c, .86)}" stroke="${c}" stroke-width="1.6"/><circle cx="32" cy="32" r="25" fill="none" stroke="${c}" stroke-width="1" stroke-dasharray="1.5 3" opacity=".8"/><path d="M32 10 54 32 32 54 10 32z" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M16.5 16.5h31v31h-31z" fill="none" stroke="${c}" stroke-width="1.4"/><circle cx="32" cy="32" r="8" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M32 26l4 6-4 6-4-6z" fill="${c}"/>${CRACKS.slice(0, cracks).map(p => `<path d="${p}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
}
const sigil = (c, cls) => `<svg ${cls ? `class="${cls}"` : ''} viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 61 32 32 61 3 32z" fill="${mix(c, .82)}" stroke="${c}" stroke-width="1.6"/><path d="M32 11 53 32 32 53 11 32z" fill="none" stroke="${c}" stroke-width="1" opacity=".6"/><path d="M22 33l7 7 14-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const STARS = [[30, 18], [70, 40], [110, 12], [150, 30], [190, 10], [230, 36], [270, 16], [300, 44], [350, 12], [380, 34], [55, 8], [210, 24]];
function scene(w) {
  const c = w.color, a = mix(c, .62), b = mix(c, .8), d = mix(c, .9), lt = mix(c, .25, 'w'), id = 'sk' + w.id, Y = '#d4a84a';
  let s = `<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030305"/><stop offset=".85" stop-color="${mix(c, .78)}"/></linearGradient><radialGradient id="${id}m"><stop offset="0" stop-color="${lt}" stop-opacity=".7"/><stop offset="1" stop-color="${lt}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="120" fill="url(#${id})"/>`;
  s += STARS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .7 : 1.1}" fill="#fff" opacity="${i % 2 ? .3 : .6}"/>`).join('');
  const win = (x, y) => `<rect x="${x}" y="${y}" width="4" height="5" fill="${Y}" opacity=".85"/>`;
  const moon = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#${id}m)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${lt}" opacity=".9"/>`;
  switch (w.scene || w.id) {
    case 'w1':
      s += moon(330, 30, 9) + `<path d="M0 80Q90 52 190 76T400 66V120H0Z" fill="${b}"/><path d="M0 98Q120 74 240 96T400 92V120H0Z" fill="${d}"/>
<g fill="#040406"><path d="M70 96v-16l14-11 14 11v16z"/><path d="M110 96v-12l10-8 10 8v12z"/><path d="M250 98v-18l16-12 16 12v18z"/></g>${win(80, 84)}${win(118, 87)}${win(266, 84)}`;
      break;
    case 'w2':
      s += moon(70, 26, 7);
      for (let i = 0; i < 14; i++) { const x = i * 31 - 10, h = 40 + (i * 37 % 25); s += `<path d="M${x} 104l16 -${h} 16 ${h}z" fill="${b}"/>`; }
      for (let i = 0; i < 11; i++) { const x = i * 40 + 5, h = 50 + (i * 53 % 30); s += `<path d="M${x} 120l20 -${h} 20 ${h}z" fill="${d}"/>`; }
      s += [[60, 80], [150, 70], [220, 90], [300, 75], [360, 95]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${Y}" opacity=".7"/>`).join('');
      break;
    case 'w3':
      s += moon(200, 92, 12) + `<path d="M0 30L[REDACTED-PAN]H0Z" fill="${b}"/><path d="M400 24 350 40 320 66 280 76 260 120H400Z" fill="${b}"/>
<path d="M0 60L50 66 90 96 120 120H0Z" fill="${d}"/><path d="M[REDACTED-PAN]H400Z" fill="${d}"/>
<path d="M200 120C196 110 214 104 204 96S196 86 200 82" fill="none" stroke="${Y}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".5"/>`;
      break;
    case 'w4':
      s += `<circle cx="200" cy="40" r="50" fill="url(#${id}m)"/><path d="M0 104Q100 92 200 100T400 98V120H0Z" fill="${d}"/>
<path d="M176 104V34h48v70z" fill="#040406"/><path d="M170 34l30-24 30 24z" fill="${a}"/><path d="M172 104h56v4h-56z" fill="${a}"/>
${[44, 58, 72, 86].map(y => win(186, y) + win(210, y)).join('')}<path d="M200 10V2" stroke="${Y}" stroke-width="1.5"/>
<g fill="${b}" opacity=".7"><ellipse cx="80" cy="60" rx="40" ry="7"/><ellipse cx="320" cy="48" rx="46" ry="8"/></g>`;
      break;
    case 'w5':
      s += moon(60, 26, 7) + `<path d="M0 56Q200 84 400 56" fill="none" stroke="${lt}" stroke-width=".6" opacity=".4"/>`;
      [[0, 60, 46], [50, 74, 40], [96, 54, 50], [152, 70, 38], [196, 50, 56], [258, 66, 44], [308, 56, 50], [362, 72, 40]].forEach(([x, y, wd], i) => {
        s += `<path d="M${x} 120V${y}l${wd / 2} -10 ${wd / 2} 10V120z" fill="${i % 2 ? d : b}"/>`;
        for (let k = 0; k < 3; k++) if ((i + k) % 2) s += win(x + 8 + k * 12, y + 14 + (k % 2) * 16);
      });
      break;
    case 'w6':
      s += moon(320, 32, 13) + `<path d="M0 108Q200 92 400 108V120H0Z" fill="${d}"/>
<g fill="#040406"><path d="M120 108V60h16v-8h6v8h8v-8h6v8h8v48z"/><path d="M164 108V48h72v60z"/><path d="M160 48l10-14h60l10 14z"/><path d="M236 108V64h16v-8h6v8h8v-8h6v8h10v44z"/><path d="M190 34V14l10-10 10 10v20z"/></g>
<path d="M188 108v-22a12 12 0 0 1 24 0v22z" fill="${a}"/>${win(176, 62)}${win(220, 62)}${win(198, 22)}`;
      break;
    case 'w7': { // 迷宮
      s += `<circle cx="200" cy="70" r="80" fill="url(#${id}m)"/>`;
      const walls = ['M20 120V70h60v20h-40v30', 'M100 120V50h70v30h-40v40', 'M190 120V40h20v60h40v20', 'M270 120V60h60v30h-30v30', 'M350 120V70h40v50'];
      s += walls.map(p => `<path d="${p}" fill="none" stroke="${a}" stroke-width="8" stroke-linejoin="miter"/>`).join('');
      s += [[60, 66], [150, 46], [300, 56]].map(([x, y]) => `<path d="M${x} ${y}v-8" stroke="#5a4020" stroke-width="2"/><circle cx="${x}" cy="${y - 10}" r="3" fill="${Y}"/><circle cx="${x}" cy="${y - 10}" r="9" fill="${Y}" opacity=".15"/>`).join('');
      break;
    }
    default: { // 工房
      s += `<circle cx="300" cy="60" r="70" fill="url(#${id}m)"/>`;
      const gear = (x, y, r, col) => { let p = ''; for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; p += `<rect x="${x - 3}" y="${y - r - 5}" width="6" height="8" fill="${col}" transform="rotate(${k * 45} ${x} ${y})"/>`; } return p + `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r / 3}" fill="#030305"/>`; };
      s += gear(70, 80, 26, b) + gear(118, 100, 16, d) + gear(360, 92, 20, b);
      s += `<rect x="200" y="40" width="120" height="70" rx="6" fill="#040406" stroke="${a}" stroke-width="2"/>`;
      s += [[212, 56, 60], [212, 68, 84], [224, 80, 50], [224, 92, 70]].map(([x, y, wd], i) => `<rect x="${x}" y="${y}" width="${wd}" height="4" rx="2" fill="${i === 2 ? '#e0314f' : lt}" opacity=".8"/>`).join('');
    }
  }
  return s + '</svg>';
}
const flame = on => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="${on ? '#e0314f' : '#2c2a38'}"/><path d="M12 13c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="${on ? '#d4a84a' : '#3c3a4a'}"/></svg>`;
const lockIcon = () => `<svg width="20" height="20" viewBox="0 0 24 24" aria-label="まだ行けない"><rect x="5" y="10" width="14" height="11" rx="2" fill="#5e5a73"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#5e5a73" stroke-width="2.5"/></svg>`;
const ICONS = {
  review: '<path d="M4 12a8 8 0 1 0 3-6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M3 3v5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  note: '<path d="M8 6 3 12l5 6M16 6l5 6-5 6M14 4l-4 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  gear: '<circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// ===== Python（Pyodide を別スレッドで動かす） =====
const WORKER_SRC = `
const B = "__BASE__";
let py = null;
const ready = (async () => {
  importScripts(B + "pyodide.js");
  py = await loadPyodide({ indexURL: B });
  py.runPython("import builtins\\ndef _no_input(*a):\\n    raise RuntimeError('input() はこのアプリでは使えません')\\nbuiltins.input = _no_input");
  postMessage({ type: "ready" });
})().catch(e => postMessage({ type: "fail", msg: String(e) }));
onmessage = async e => {
  const { id, code } = e.data;
  try { await ready; } catch (_) {}
  if (!py) { postMessage({ id, ok: false, out: "", fail: true }); return; }
  let out = "";
  const dec = new TextDecoder();
  const sink = { write: b => { out += dec.decode(b, { stream: true }); return b.length; } };
  py.setStdout(sink); py.setStderr(sink);
  const ns = py.globals.get("dict")();
  ns.set("__name__", "__main__");
  try {
    await py.runPythonAsync(code, { globals: ns });
    py.runPython("import sys\\nsys.stdout.flush()");
    postMessage({ id, ok: true, out });
  } catch (err) {
    postMessage({ id, ok: false, out, err: String((err && err.message) || err) });
  } finally { ns.destroy(); }
};`;
const PY = { w: null, ready: false, failed: false, q: new Map(), n: 0, waiters: [] };
function pyStatus() {
  const el = $('#pyst');
  el.className = 'pyst' + (PY.ready ? ' ok' : '');
  el.textContent = PY.ready ? 'Python 準備OK' : PY.failed ? 'Pythonを読みこめませんでした。通信を確かめてね' : 'Pythonを準備中…（初回は少し時間がかかります）';
}
function wake() { PY.waiters.splice(0).forEach(f => f()); }
function startPy() {
  try {
    const url = URL.createObjectURL(new Blob([WORKER_SRC.replace('__BASE__', PY_BASE)], { type: 'text/javascript' }));
    PY.w = new Worker(url);
    PY.w.onmessage = e => {
      const m = e.data;
      if (m.type === 'ready') { PY.ready = true; PY.failed = false; pyStatus(); wake(); }
      else if (m.type === 'fail') { PY.failed = true; pyStatus(); wake(); }
      else { const r = PY.q.get(m.id); if (r) { PY.q.delete(m.id); r(m); } }
    };
    PY.w.onerror = () => { PY.failed = true; pyStatus(); wake(); };
  } catch (e) { PY.failed = true; pyStatus(); }
}
function restartPy() {
  try { PY.w && PY.w.terminate(); } catch (e) {}
  PY.ready = false; PY.failed = false; PY.q.clear(); pyStatus(); startPy();
}
const whenReady = () => new Promise(r => (PY.ready || PY.failed) ? r() : PY.waiters.push(r));
async function runPy(code) {
  if (PY.failed) restartPy();
  await whenReady();
  if (!PY.ready) return { ok: false, out: '', fail: true };
  const id = ++PY.n;
  return new Promise(res => {
    const t = setTimeout(() => { PY.q.delete(id); restartPy(); res({ ok: false, out: '', timeout: true }); }, 6000);
    PY.q.set(id, m => { clearTimeout(t); res(m); });
    PY.w.postMessage({ id, code });
  });
}

// ===== 答え合わせの道具 =====
const norm = s => String(s).normalize('NFKC').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '');
// 文字列の外にある全角記号・全角スペース・曲がった引用符を見つける（fixed は直した版）
function fw(code) {
  let o = '', q = null, cm = false, n = 0;
  for (let c of code) {
    if (c === '\n') { q = null; cm = false; o += c; continue; }
    if (cm) { o += c; continue; }
    if (c === '“' || c === '”' || c === '＂') { n++; c = '"'; }
    else if (!q && (c === '‘' || c === '’' || c === '＇')) { n++; c = "'"; }
    if (q) { if (c === q) q = null; o += c; continue; }
    if (c === '"' || c === "'") { q = c; o += c; continue; }
    if (c === '＃') { n++; c = '#'; }
    if (c === '#') { cm = true; o += c; continue; }
    const k = c.charCodeAt(0);
    if (k === 0x3000) { n++; c = ' '; }
    else if (k >= 0xFF01 && k <= 0xFF5E) { n++; c = String.fromCharCode(k - 0xFEE0); }
    o += c;
  }
  return { n, fixed: o };
}
function checkMust(code, must) {
  const c = code.replace(/#.*$/gm, '');
  for (const [re, msg, neg] of (must || [])) {
    const hit = new RegExp(re, 'm').test(c);
    if (neg === 'x' ? hit : !hit) return msg;
  }
  return null;
}
function explainErr(err) {
  const lines = String(err).trim().split('\n');
  const last = lines[lines.length - 1] || '';
  let ln = null;
  for (const l of lines) { const m = l.match(/File "<exec>", line (\d+)/); if (m) ln = +m[1]; }
  const type = (last.match(/^(\w+(?:Error|Exception))/) || [])[1] || '';
  let msg = 'エラーが出たよ。';
  if (/input\(\)/.test(last)) msg = 'input() はこのアプリでは使えないよ。';
  else if (type === 'SyntaxError') {
    if (/unterminated string|EOL while/.test(last)) msg = '" の閉じ忘れがあるみたい。文字は " で始めて " で終わろう。';
    else if (/expected ':'/.test(last)) msg = ':（コロン）の付け忘れ。if・for・while・def の行の最後には : が必要だよ。';
    else if (/never closed|unexpected EOF|unmatched/.test(last)) msg = 'カッコの数が合っていないみたい。( と ) の数をそろえよう。';
    else if (/invalid character|invalid non-printable/.test(last)) msg = '全角の記号が入っているみたい。記号は半角で書こう。';
    else if (/Maybe you meant '=='|cannot assign/.test(last)) msg = 'くらべるときは ==（= を2つ）だよ。';
    else if (/expected 'else'|invalid syntax/.test(last) && /else|elif/.test(String(err))) msg = 'else や elif の位置がおかしいみたい。if と同じ深さに置こう。';
    else msg = '書き方のまちがいがあるよ。カッコや " の閉じ忘れ、: の付け忘れはないかな？';
  } else if (type === 'IndentationError') {
    msg = /unexpected indent/.test(last) ? 'いらない字下げがあるよ。行の頭のスペースを消してみよう。'
      : /expected an indented block/.test(last) ? ': の次の行は、1段深く字下げする必要があるよ。'
      : '字下げ（行の頭のスペース）がそろっていないよ。';
  } else if (type === 'NameError') {
    const nm = (last.match(/name '([^']+)'/) || [])[1] || '';
    const mean = (last.match(/Did you mean: '([^']+)'/) || [])[1];
    msg = `「${nm}」という名前はまだないよ。` + (mean ? `「${mean}」のまちがいかな？` : 'つづりまちがいか、文字なのに " " を付け忘れていないかな？');
  } else if (type === 'TypeError') msg = /NoneType/.test(last) ? '何も入っていない（None）ものを計算に使っているよ。return を忘れていないかな？' : '種類のちがうもの（文字と数字など）を組み合わせているよ。f文字列を使うか、str( ) で文字にしよう。';
  else if (type === 'IndexError') msg = 'リストにない番号を取ろうとしているよ。番号は 0 から数えるよ。';
  else if (type === 'ZeroDivisionError') msg = '0 で割ろうとしているよ。';
  else if (type === 'AttributeError') msg = 'その使い方はできないみたい。つづりを確かめよう。';
  else if (type === 'ValueError') msg = '値の形がおかしいみたい。';
  return { msg, ln, last };
}
function diffHint(got, want) {
  const g = norm(got), w = norm(want);
  if (!g) return '何も出ていないよ。print を書いたかな？';
  const gl = g.split('\n'), wl = w.split('\n');
  for (let i = 0; i < Math.max(gl.length, wl.length); i++) {
    if (gl[i] !== wl[i]) {
      if (gl[i] === undefined) return `${i + 1}行目が足りないよ。めざすのは「${wl[i]}」。`;
      if (wl[i] === undefined) return `出力が多いみたい。${i + 1}行目の「${gl[i]}」はいらないよ。`;
      return `${i + 1}行目がちがうよ。めざすのは「${wl[i]}」、出たのは「${gl[i]}」。`;
    }
  }
  return 'めざす出力とちがうよ。';
}

// ===== 画面のしくみ =====
let view = 'home', R = null;
const app = $('#app');
function renderTop() {
  const L = lvInfo(S.xp), st = streakNow();
  $('#lvb').innerHTML = `<small>LV</small><b>${L.lv}</b>`;
  $('#stat').innerHTML = `<div class="r"><b>${esc(titleOf(L.lv))}</b><span class="xpn">${L.rest} / ${L.need} XP</span></div><div class="bar"><i style="width:${Math.round(L.rest / L.need * 100)}%"></i></div>`;
  $('#fire').innerHTML = flame(st > 0) + `<span>${st}</span><small>連続日</small>`;
  $('#fire').setAttribute('aria-label', `連続 ${st}日`);
}
function sheet(html, cls) { $('#sheetIn').innerHTML = html; const s = $('#sheet'); s.className = 'sheet on ' + (cls || ''); }
function closeSheet() { $('#sheet').className = 'sheet'; }
function floatText(t, ng) { const d = document.createElement('div'); d.className = 'float' + (ng ? ' ng' : ''); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1000); }
function burst() {
  const cols = ['#5fe3ff', '#4fd18b', '#8b7cf6', '#c9f6ff', '#ffffff'];
  const fl = document.createElement('div'); fl.className = 'flash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 700);
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 110;
    p.className = 'pt'; p.style.background = cols[i % cols.length];
    p.style.setProperty('--dx', Math.round(Math.cos(a) * r) + 'px'); p.style.setProperty('--dy', Math.round(Math.sin(a) * r) + 'px');
    document.body.appendChild(p); setTimeout(() => p.remove(), 950);
  }
}
function show(html) { app.innerHTML = html; window.scrollTo(0, 0); }
function pushView() { try { history.pushState({ pq: 1 }, ''); } catch (e) {} }
function dropOverlay() { document.querySelectorAll('.lvov').forEach(e => e.remove()); }

// ----- マップ -----
function home() {
  view = 'home'; R = null; closeSheet(); dropOverlay();
  const nextI = ALL.findIndex((s, i) => isOpen(i) && !S.cleared[s.id]);
  const next = ALL[nextI];
  let h = `<section class="hero"><div class="logo">PY QUEST<span>LEARN · BUILD · FIX</span></div>
<p class="lead">${next ? (Object.keys(S.cleared).length ? '封印を解きながら奥へ進もう。今日も1ステージ。' : 'Pythonを3つの段階で身につける。基礎を覚え、組み立て、AIのコードを読んで直す。') : 'すべての封印を解いた。おさらいとじゆう帳で腕をみがこう。'}</p>
<div class="steps3">${[1, 2, 3].map(n => { const ss = ALL.filter(s => s.w.step === n), dn = ss.filter(s => S.cleared[s.id]).length; return `<div class="${next && next.w.step === n ? 'on' : dn === ss.length ? 'done' : ''}"><b>STEP ${n}</b>${STEPS[n].t}<br>${dn}/${ss.length}</div>`; }).join('')}</div>`;
  if (next) h += `<button class="quest" data-go="${next.id}"><span class="ql">${next.boss ? 'SEAL' : 'NEXT QUEST'}</span><span><b>${esc(next.title)}</b><small>STEP ${next.w.step}・${esc(next.w.name)}</small></span><span class="go" aria-hidden="true">▶</span></button>`;
  h += '</section>';
  let lastStep = 0;
  WORLDS.forEach((w, wi) => {
    if (w.step !== lastStep) { lastStep = w.step; h += `<div class="steph"><b>STEP ${w.step}</b><span>${STEPS[w.step].t}</span><small>${STEPS[w.step].d}</small></div>`; }
    const n = w.stages.filter(s => S.cleared[s.id]).length, N = w.stages.length;
    const locked = !isOpen(ALL.indexOf(w.stages[0]));
    const cur = next && next.w === w;
    h += `<section class="world${locked ? ' wlock' : ''}${cur ? ' cur' : ''}" style="--wc:${w.color}"><div class="wban">${scene(w)}<div class="tx"><div><span class="no">WORLD ${wi + 1}</span><h3>${esc(w.name)}</h3><span class="th">${esc(w.theme)}</span></div><span class="cnt">${n}/${N}</span></div></div>
<div class="wprog"><i style="width:${n / N * 100}%"></i></div><div class="path" style="--n:${N}"><span class="fill" style="width:${Math.max(0, n - 1) / N * 100}%"></span>`;
    w.stages.forEach((s, k) => {
      const i = ALL.indexOf(s);
      const st = S.cleared[s.id] ? 'done' : isOpen(i) ? 'open' : 'lock';
      const face = s.boss ? seal(w.color, st === 'done' ? 4 : 0) : st === 'lock' ? lockIcon() : `<em>${k + 1}</em>`;
      h += `<button class="node ${st}${s.boss ? ' boss' : ''}" data-go="${s.id}"${st === 'lock' ? ' aria-disabled="true"' : ''}><span class="c">${face}</span><span class="nl">${esc(s.title)}</span></button>`;
    });
    h += '</div></section>';
  });
  const done = ALL.filter(s => S.cleared[s.id]).length;
  h += `<div class="tools"><button class="btn" data-act="review"${done ? '' : ' disabled'}>${icon('review')}おさらい</button><button class="btn" data-act="play">${icon('note')}じゆう帳</button><button class="btn" data-act="settings">${icon('gear')}せってい</button></div>
<p class="small" style="margin-top:18px">クリアしたステージはもう一度遊べます（XPは半分）。おさらいは、クリアした問題からランダムに5問出ます。</p>`;
  show(h);
}

// ----- ステージ開始 -----
function startStage(id) {
  const i = ALL.findIndex(s => s.id === id);
  if (i < 0 || !isOpen(i)) { floatText('まだ行けないよ', true); return; }
  const s = ALL[i];
  R = { kind: 'stage', stage: s, qs: s.qs, i: 0, res: [], replay: !!S.cleared[s.id], seal: s.boss ? { hp: s.qs.length, max: s.qs.length } : null, code: {} };
  resetQ(); pushView(); dropOverlay(); lessonView();
}
function startReview() {
  const pool = ALL.filter(s => S.cleared[s.id]).flatMap(s => s.qs.map(q => Object.assign({}, q, { from: s })));
  if (!pool.length) return;
  shuffle(pool);
  R = { kind: 'review', stage: { title: 'おさらい', w: { name: 'これまでの冒険', step: 0 } }, qs: pool.slice(0, 5), i: 0, res: [], seal: null, code: {} };
  resetQ(); pushView(); qView();
}
function resetQ() {
  Object.assign(R, { tries: 0, ptries: 0, hint: false, revealed: false, wrongOpts: [], picked: [], shuf: null, answered: false, bd: [], sel: null, blocks: null, bshuf: null, phase: 'pred', badLines: [] });
}
function headBar() {
  const dots = R.qs.map((_, k) => { const r = R.res[k]; const c = r ? (r.tries === 0 && !r.revealed ? 'ok' : 'ng') : (k === R.i && view === 'q' ? 'now' : ''); return `<i class="${c}"></i>`; }).join('');
  return `<div class="sh"><button class="x" data-act="quit" aria-label="やめる">×</button><div class="dots">${dots}</div>${view === 'q' ? `<span class="qn">${R.i + 1}/${R.qs.length}</span>` : ''}</div>`;
}

// ----- レッスン -----
function lessonView() {
  view = 'lesson';
  const s = R.stage, w = s.w, wi = WORLDS.indexOf(w);
  const firstOfWorld = w.stages[0] === s && !S.cleared[s.id];
  let h = headBar() + `<div class="lesson"><span class="tag${s.boss ? ' seal' : ''}">STEP ${w.step} · WORLD ${wi + 1} · ${s.boss ? 'SEAL' : 'STAGE ' + (w.stages.indexOf(s) + 1)}</span><h2>${esc(s.title)}</h2><p class="wt">${esc(w.name)}・${esc(w.theme)}${R.replay ? '・もう一度' : ''}</p>`;
  if (firstOfWorld) h += `<div class="say"><span class="who">WORLD ${wi + 1}</span><p>${esc(w.intro)}</p></div>`;
  h += `<div class="say${s.boss ? ' seal' : ''}"><span class="who">${s.boss ? 'SEAL' : 'LESSON'}</span>${s.lesson.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
  if (s.ex) h += codeBox(s.ex, 'example.py') + `<button class="btn" data-act="runex">▶ 動かしてみる</button><div id="exout"></div>`;
  h += `<button class="btn main full" style="margin-top:22px" data-act="startq">${s.boss ? '封印に挑む' : '問題へすすむ'}（${R.qs.length}問）</button></div>`;
  show(h);
}
async function runExample() {
  const box = $('#exout'); if (!box) return;
  box.innerHTML = `<div class="outbox"><span class="lb">OUTPUT<span>出力</span></span>${PY.ready ? '動かしています…' : 'Pythonを準備中…（初回は少し時間がかかるよ）'}</div>`;
  const r = await runPy(R.stage.ex);
  if (!$('#exout')) return;
  box.innerHTML = r.ok ? `<div class="outbox"><span class="lb">OUTPUT<span>出力</span></span><pre>${esc(r.out || '（何も出ていません）')}</pre></div>`
    : `<div class="outbox err"><span class="msg">Pythonを動かせませんでした。通信を確かめてもう一度押してね。</span></div>`;
}

// ----- 問題 -----
function sealHTML() {
  const b = R.stage.w.boss, p = Math.round(R.seal.hp / R.seal.max * 100), cr = Math.round((R.seal.max - R.seal.hp) / R.seal.max * 4);
  return `<div class="sealbar"><div class="sv" id="sealimg">${seal(b.color, cr)}</div><div><div class="nm">${esc(b.name)}</div><div class="hp"><span>封印の力</span><span>${R.seal.hp} / ${R.seal.max}</span></div><div class="hpbar"><i style="width:${p}%"></i></div></div></div>`;
}
const KEYS = [['⇥', '    ', 0, '字下げ'], ['⇤', 'DED', 0, '字下げを戻す'], ['( )', '()', 1], ['" "', '""', 1], [':', ':'], ['=', ' = '], ['==', ' == '], ['+', ' + '], ['-', ' - '], ['*', ' * '], ['%', ' % '], ['[ ]', '[]', 1], ['{ }', '{}', 1], [',', ', '], ['.', '.'], ['#', '# '],
  ['print', 'print()', 1], ['if', 'if :', 1], ['else', 'else:'], ['for', 'for i in range():', 2], ['while', 'while :', 1], ['f" "', 'f""', 1], ['def', 'def ():', 3], ['return', 'return ']];
const keysBar = () => `<div class="keys" role="toolbar" aria-label="記号を入れる">${KEYS.map((k, i) => `<button type="button" data-k="${i}"${k[3] ? ` aria-label="${k[3]}"` : ''}${/^[a-z]/.test(k[0]) ? ' class="w"' : ''}>${esc(k[0])}</button>`).join('')}</div>`;
const editor = (code, name, tall) => `<div class="edw"><div class="cbbar"><i></i><i></i><i></i><span>${name}</span><em>タップして書く</em></div><div class="edbody"><pre class="hl" id="edhl" aria-hidden="true">${hl(code)}</pre><textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="コードを書くところ"${tall ? ' style="min-height:260px"' : ''}>${esc(code)}</textarea></div></div>`;
const runRow = label => `<div class="row"><button class="btn main" data-act="run">▶ ${label || '動かしてチェック'}</button><button class="btn" data-act="hint">ヒント</button></div><div id="revrow"></div><div id="hintbox"></div><div id="out"></div>`;
const bugs = q => [].concat(q.bug);

function qView() {
  view = 'q'; closeSheet();
  const q = R.qs[R.i];
  let h = headBar();
  if (R.seal) h += sealHTML();
  const kind = { choice: ['QUIZ', 'えらぶ'], order: ['PUZZLE', 'ならべる'], code: ['CODE', 'コードを書く'], build: ['BUILD', '組み立てる'], fix: ['FIX', 'AIのコードを直す'] }[q.t];
  h += `<div class="qcard"><span class="tag">${kind[0]} · ${kind[1]}${q.from ? ` · ${esc(q.from.w.name)}「${esc(q.from.title)}」` : ''}</span>`;
  if (q.t === 'fix') h += `<p class="q">${R.phase === 'pred' ? esc(q.pred.q || 'このAIのコードを動かすと、何が出る？') : R.phase === 'line' ? 'まちがっている行をタップしよう' : '頼んだ通りの出力になるように直そう'}</p></div>`;
  else h += `<p class="q">${esc(q.q)}</p></div>`;
  if (q.code && q.t !== 'fix') h += codeBox(q.code);
  if (q.t === 'choice') {
    h += `<div class="opts">${q.opts.map((o, k) => `<button class="opt${q.optCode ? ' code' : ''}${R.wrongOpts.includes(k) ? ' wrong' : ''}" data-opt="${k}"${R.wrongOpts.includes(k) ? ' disabled' : ''}><span class="ob">${'ABCD'[k]}</span><span class="ot">${q.optCode ? o.split('\n').map(hlLine).join('\n') : esc(o)}</span></button>`).join('')}</div>`;
  } else if (q.t === 'order') {
    if (!R.shuf) R.shuf = shuffle(q.tokens.map((_, k) => k));
    h += `<div id="ord"></div>`;
  } else if (q.t === 'code') {
    const code = R.code[R.i] ?? q.start;
    h += `<div class="goal"><span class="lb">GOAL<span>めざす出力</span></span><pre>${esc(q.out)}</pre></div>${editor(code, 'answer.py')}${keysBar()}<div id="fwwarn"></div>${runRow()}`;
  } else if (q.t === 'build') {
    if (!R.blocks) { R.blocks = q.sol.split('\n').map(l => l.trim()).filter(Boolean).concat(q.extra || []); R.bshuf = shuffle(R.blocks.map((_, k) => k)); }
    h += `<div class="goal"><span class="lb">GOAL<span>この出力になるように組み立てる</span></span><pre>${esc(q.out)}</pre></div><div id="bld"></div>${runRow()}`;
  } else if (q.t === 'fix') {
    h += `<div class="phase">${[['pred', '① 読む'], ['line', '② 見抜く'], ['edit', '③ 直す']].map(([p, t], k) => { const order = ['pred', 'line', 'edit'].indexOf(R.phase); return `<span class="${p === R.phase ? 'on' : k < order ? 'ok' : ''}">${t}</span>`; }).join('')}</div>
<div class="req"><span class="lb">REQUEST<span>AIへの依頼</span></span><p>${esc(q.req)}</p></div>`;
    if (R.phase !== 'edit') {
      const lines = q.code.split('\n');
      h += `<div class="codebox"><div class="cbbar"><span class="ai">AI</span><span>ai_answer.py</span>${R.phase === 'line' ? '<em>行をタップ</em>' : ''}</div><div class="rvl${R.phase === 'line' ? ' pick' : ''}">${lines.map((l, k) => R.phase === 'line'
        ? `<button class="rl${R.badLines.includes(k + 1) ? ' miss' : ''}" data-rl="${k + 1}"><span class="bn">${k + 1}</span><span class="bc">${hlLine(l) || ' '}</span></button>`
        : `<div class="rl"><span class="bn">${k + 1}</span><span class="bc">${hlLine(l) || ' '}</span></div>`).join('')}</div></div>`;
      if (R.phase === 'pred') h += `<div class="opts">${q.pred.opts.map((o, k) => `<button class="opt${R.wrongOpts.includes(k) ? ' wrong' : ''}" data-po="${k}"${R.wrongOpts.includes(k) ? ' disabled' : ''}><span class="ob">${'ABCD'[k]}</span><span class="ot">${esc(o)}</span></button>`).join('')}</div>`;
      h += `<div id="fxmsg"></div>${R.ptries >= 2 ? '<div class="row"><button class="btn ghost" data-act="fxreveal">答えを見る</button></div>' : ''}`;
    } else {
      const code = R.code[R.i] ?? q.code;
      h += `<div class="goal"><span class="lb">GOAL<span>頼んだ通りの出力</span></span><pre>${esc(q.out)}</pre></div><div class="hint">${bugs(q).join('・')}行目がまちがいの元。AIのコードを書きかえて、頼んだ通りの出力を出そう。</div>${editor(code, 'ai_answer.py（修理中）')}${keysBar()}<div id="fwwarn"></div>${runRow('動かして確かめる')}`;
    }
  }
  show(h);
  if (q.t === 'order') drawOrder();
  if (q.t === 'build') { drawBuild(); drawHelp(); }
  if (q.t === 'code' || (q.t === 'fix' && R.phase === 'edit')) { bindEditor($('#ed')); drawHelp(); }
}
function drawOrder() {
  const q = R.qs[R.i], lines = q.sep === '\n';
  const ans = R.picked.map((k, p) => `<button class="tk" data-at="${p}">${hlLine(q.tokens[k])}</button>`).join('') || `<span class="ph">下のブロックをタップして並べよう</span>`;
  const pool = R.shuf.map(k => `<button class="tk${R.picked.includes(k) ? ' used' : ''}" data-tk="${k}"${R.picked.includes(k) ? ' disabled' : ''}>${hlLine(q.tokens[k])}</button>`).join('');
  $('#ord').innerHTML = `<div class="ans${lines ? ' lines' : ''}" aria-label="並べたコード">${ans}</div><div class="pool${lines ? ' lines' : ''}">${pool}</div>
<div class="row"><button class="btn main" data-act="ordcheck"${R.picked.length ? '' : ' disabled'}>チェック</button><button class="btn" data-act="ordreset">やりなおす</button></div>
${R.tries >= 2 ? '<div class="row"><button class="btn ghost" data-act="reveal">答えを見る</button></div>' : ''}<div id="ordmsg"></div>`;
}
// ----- 組み立て -----
const buildCode = () => R.bd.map(x => '    '.repeat(x.ind) + R.blocks[x.b]).join('\n');
function drawBuild() {
  const used = new Set(R.bd.map(x => x.b)), has = R.sel !== null && R.bd[R.sel];
  const prog = R.bd.length ? R.bd.map((x, p) => `<button class="bl${p === R.sel ? ' sel' : ''}" data-bl="${p}" data-ind="${x.ind}"><span class="bn">${p + 1}</span>${'<span class="ig"></span>'.repeat(x.ind)}<span class="bc">${hlLine(R.blocks[x.b])}</span></button>`).join('')
    : '<span class="ph" style="display:block;padding:10px 14px">下のブロックをタップして、プログラムに足していこう</span>';
  $('#bld').innerHTML = `<div class="bprog" aria-label="組み立て中のプログラム">${prog}</div>
<div class="bctl"><button data-act="bup" aria-label="上へ"${has && R.sel > 0 ? '' : ' disabled'}>↑</button><button data-act="bdown" aria-label="下へ"${has && R.sel < R.bd.length - 1 ? '' : ' disabled'}>↓</button><button data-act="bout" aria-label="字下げを浅く"${has && R.bd[R.sel].ind > 0 ? '' : ' disabled'}>⇤</button><button data-act="bin" aria-label="字下げを深く"${has && R.bd[R.sel].ind < 4 ? '' : ' disabled'}>⇥</button><button data-act="bdel" aria-label="外す"${has ? '' : ' disabled'}>×</button></div>
<div class="bpool">${R.bshuf.map(k => `<button class="tk${used.has(k) ? ' used' : ''}" data-pb="${k}"${used.has(k) ? ' disabled' : ''}>${hlLine(R.blocks[k])}</button>`).join('')}</div>
<div class="row" style="margin-top:4px"><button class="btn ghost" data-act="bclear"${R.bd.length ? '' : ' disabled'}>ぜんぶ外す</button></div>`;
}
function addBlock(k) {
  const at = R.sel !== null ? R.sel + 1 : R.bd.length, prev = R.bd[at - 1];
  let ind = 0;
  if (prev) { ind = /:\s*$/.test(R.blocks[prev.b]) ? prev.ind + 1 : prev.ind; if (/^(else|elif)\b/.test(R.blocks[k]) && !/:\s*$/.test(R.blocks[prev.b])) ind = Math.max(0, ind - 1); }
  R.bd.splice(at, 0, { b: k, ind }); R.sel = at; drawBuild();
}
function drawHelp() {
  const q = R.qs[R.i];
  if (!$('#revrow')) return;
  $('#revrow').innerHTML = R.tries >= 2 && !R.revealed ? '<div class="row"><button class="btn ghost" data-act="reveal">答えを見る</button></div>' : '';
  const sol = q.t === 'build' ? '<div class="hint">お手本の形に並べたよ。▶ で動かして確かめよう。</div>'
    : `<div class="hint">お手本（このコードを写して動かしてみよう）</div>${codeBox(q.sol, 'model.py')}<button class="btn" data-act="copysol">お手本を入れる</button>`;
  $('#hintbox').innerHTML = (R.hint ? `<div class="hint">ヒント：${esc(q.hint)}</div>` : '') + (R.revealed ? sol : '');
}
function bindEditor(ta) {
  const pre = $('#edhl');
  const paint = () => { if (pre) { pre.innerHTML = hl(ta.value); pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; } };
  const ins = (text, back = 0) => {
    const s = ta.selectionStart, e = ta.selectionEnd;
    ta.setRangeText(text, s, e, 'end');
    if (back) { const p = ta.selectionStart - back; ta.setSelectionRange(p, p); }
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  };
  ta._ins = ins;
  ta.addEventListener('beforeinput', e => {
    if (e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph') return;
    e.preventDefault();
    const v = ta.value, s = ta.selectionStart, line = v.slice(v.lastIndexOf('\n', s - 1) + 1, s);
    let ind = (line.match(/^ */) || [''])[0];
    if (/:\s*$/.test(line)) ind += '    ';
    ins('\n' + ind);
  });
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ins('    '); } });
  ta.addEventListener('input', () => { paint(); if (view === 'play') { S.play = ta.value; save(); } else if (R) R.code[R.i] = ta.value; });
  ta.addEventListener('scroll', () => { if (pre) { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; } });
}
function setCode(v) { const ta = $('#ed'); if (!ta) return; ta.value = v; ta.dispatchEvent(new Event('input', { bubbles: true })); }
function keyPress(i) {
  const ta = $('#ed'); if (!ta || !ta._ins) return;
  const [, text, back] = KEYS[i];
  if (text === 'DED') {
    const v = ta.value, s = ta.selectionStart, ls = v.lastIndexOf('\n', s - 1) + 1;
    const sp = (v.slice(ls).match(/^ {1,4}/) || [''])[0].length;
    if (sp) { ta.setRangeText('', ls, ls + sp, 'preserve'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
  } else ta._ins(text, back || 0);
  ta.focus();
}

// ----- 修理の進み方 -----
function fxNext(phase, msg) { R.phase = phase; R.ptries = 0; R.wrongOpts = []; floatText(msg); qView(); }
function fxPred(k) {
  const q = R.qs[R.i];
  if (k === q.pred.a) { fxNext('line', '読めた！'); return; }
  R.wrongOpts.push(k); R.tries++; R.ptries++; floatText('ちがうよ！', true);
  qView(); $('#fxmsg').innerHTML = '<div class="hint">1行ずつ、箱の中身がどう変わるか追いかけてみよう。</div>';
}
function fxLine(n) {
  const q = R.qs[R.i];
  if (bugs(q).includes(n)) { fxNext('edit', '見抜いた！'); return; }
  R.badLines.push(n); R.tries++; R.ptries++; floatText('その行は合っている', true);
  qView(); $('#fxmsg').innerHTML = '<div class="hint">依頼と見くらべて、「どの行のせいで、ちがう出力になるか」を考えよう。</div>';
}

// ----- 正解・不正解 -----
function qxp() {
  if (R.revealed) return 0;
  let x = R.kind === 'review' ? (R.tries === 0 ? 5 : 2) : (R.tries === 0 ? 10 : R.tries === 1 ? 6 : 3);
  if (['build', 'fix'].includes(R.qs[R.i].t)) x += R.kind === 'review' ? 0 : 5;
  if (R.replay) x = Math.ceil(x / 2);
  return x;
}
function correct() {
  if (R.answered) return; R.answered = true;
  const q = R.qs[R.i], x = qxp();
  R.res[R.i] = { tries: R.tries, revealed: R.revealed, xp: x };
  burst();
  if (x) floatText(`+${x} XP`);
  let extra = '';
  if (R.seal) {
    R.seal.hp = Math.max(0, R.seal.hp - 1);
    const b = $('.sealbar');
    if (b) { b.outerHTML = sealHTML(); const img = $('#sealimg'); if (img) img.classList.add('hit'); const d = document.createElement('span'); d.className = 'dmg'; d.textContent = 'CRACK'; $('.sealbar').appendChild(d); }
    extra = R.seal.hp ? `<p>封印にひびが入った。のこり ${R.seal.hp}</p>` : `<p>${esc(R.stage.w.boss.name)}が くだけた！</p>`;
  }
  const last = R.i === R.qs.length - 1;
  const head = R.revealed ? 'OK' : R.tries === 0 ? 'せいかい！' : 'できた！';
  const why = q.why ? `<p>${esc(q.why)}</p>` : '';
  sheet(`<h3>${head}<small>${R.tries === 0 && !R.revealed ? 'PERFECT' : 'CLEAR'}</small></h3>${extra}${why}${x ? `<p class="xp">+${x} XP</p>` : '<p class="small">お手本を見たので、この問題のXPはなし。次はきっと自力でいける。</p>'}<button class="btn main full" data-act="next">${last ? '結果を見る' : 'つぎへ'}</button>`, 'oks');
}
function wrong() {
  R.tries++;
  drawHelp();
}

// ----- 実行してチェック -----
async function doRun(isPlay) {
  const q = R && R.qs[R.i];
  let code;
  if (!isPlay && q && q.t === 'build') {
    if (!R.bd.length) { floatText('ブロックを足そう', true); return; }
    code = buildCode();
  } else {
    const ta = $('#ed'); if (!ta) return;
    code = ta.value;
    const f = fw(code);
    if (f.n) {
      $('#fwwarn').innerHTML = `<div class="warn">全角の記号やスペースが ${f.n} こ入っているよ。Pythonの記号は半角で書くルール（" " の中の文字はそのままでOK）。<br><button class="btn" data-act="fwfix">半角に直す</button></div>`;
      return;
    }
    $('#fwwarn').innerHTML = '';
  }
  const out = $('#out'), btn = $('[data-act="run"]');
  const lb = '<span class="lb">OUTPUT<span>出力</span></span>';
  out.innerHTML = `<div class="outbox">${lb}${PY.ready ? '動かしています…' : 'Pythonを準備中…（初回は少し時間がかかるよ）'}</div>`;
  if (btn) btn.disabled = true;
  const r = await runPy(code);
  if (btn) btn.disabled = false;
  if (!$('#out')) return;
  if (r.fail) { out.innerHTML = `<div class="outbox err"><span class="msg">Pythonを読みこめませんでした。通信を確かめて、もう一度押してね。</span></div>`; return; }
  if (r.timeout) { out.innerHTML = `<div class="outbox err"><span class="lb">STOP<span>止めました</span></span><span class="msg">数秒たっても終わらなかったので止めたよ。くり返しの条件がずっと True のままになっていないかな？</span></div>`; if (!isPlay) wrong(); return; }
  const shown = r.out ? `<pre>${esc(r.out.replace(/\n$/, ''))}</pre>` : '';
  if (!r.ok) {
    const e = explainErr(r.err);
    out.innerHTML = `<div class="outbox err"><span class="lb">ERROR<span>エラー</span></span>${shown}<p style="margin:6px 0 2px"><b>${e.ln ? e.ln + '行目：' : ''}${esc(e.msg)}</b></p><span class="small">${esc(e.last)}</span></div>`;
    if (!isPlay) { wrong(); floatText('ERROR', true); }
    return;
  }
  out.innerHTML = `<div class="outbox">${lb}${shown || '<span class="small">（何も出ていません）</span>'}</div>`;
  if (isPlay) return;
  if (norm(r.out) !== norm(q.out)) { out.innerHTML += `<div class="hint">${esc(diffHint(r.out, q.out))}${q.t === 'build' ? ' 順番と字下げを見直そう。' : ''}</div>`; wrong(); floatText('おしい！', true); return; }
  const m = checkMust(code, q.must);
  if (m) { out.innerHTML += `<div class="hint">出力は合っているよ。でも、${esc(m)}</div>`; return; }
  correct();
}

// ----- 結果 -----
function finish() {
  closeSheet();
  const L0 = lvInfo(S.xp).lv, t0 = titleOf(L0);
  const gained = R.res.reduce((a, r) => a + ((r && r.xp) || 0), 0);
  let bonus = 0;
  if (R.kind === 'stage' && !R.replay) bonus = R.stage.boss ? 50 : 20;
  if (R.kind === 'review') bonus = 10;
  S.xp += gained + bonus;
  if (R.kind === 'stage') S.cleared[R.stage.id] = S.cleared[R.stage.id] || today();
  bumpStreak(); save(); renderTop();
  const L1 = lvInfo(S.xp).lv, t1 = titleOf(L1);
  const perfect = R.res.filter(r => r && r.tries === 0 && !r.revealed).length;
  const s = R.stage, isLast = R.kind === 'stage' && s === ALL[ALL.length - 1];
  const big = R.kind === 'review' ? 'REVIEW CLEAR' : isLast ? 'QUEST COMPLETE' : s.boss ? 'SEAL BROKEN' : 'STAGE CLEAR';
  const head = R.kind === 'review' ? 'おさらい完了' : s.boss ? `${s.title}を解いた` : `「${s.title}」クリア`;
  let story = '';
  if (isLast && !R.replay) story = `<div class="say" style="text-align:left"><span class="who">COMPLETE</span>最後の封印が解けた。基礎を覚え、組み立て、AIのコードを読んで直すところまで来た。これからAIにコードを書いてもらうときも、まず出力を予想して、境目の数・条件の順番・字下げを確かめよう。</div>`;
  else if (s.boss && !R.replay) {
    const nw = WORLDS[WORLDS.indexOf(s.w) + 1];
    if (nw) story = `<div class="say" style="text-align:left"><span class="who">NEXT</span>${nw.step !== s.w.step ? `STEP ${nw.step}「${esc(STEPS[nw.step].t)}」が始まる。${esc(STEPS[nw.step].d)}。` : ''}${esc(nw.name)}への道がひらいた。</div>`;
  }
  const nextI = ALL.findIndex((x, i) => isOpen(i) && !S.cleared[x.id]);
  const img = R.kind === 'stage' && s.boss ? seal(s.w.color, 4, 'rimg') : sigil(R.kind === 'stage' ? s.w.color : '#d4a84a', 'rimg');
  const h = `<section class="result">${img}<div class="clear">${big}</div><h2>${esc(head)}</h2><div class="big">+${gained + bonus} XP</div>${story}
<div class="list"><div><span>1回で正解</span><b>${perfect} / ${R.qs.length}</b></div><div><span>問題のXP</span><b>${gained}</b></div>${bonus ? `<div><span>${R.kind === 'review' ? 'おさらいボーナス' : s.boss ? '封印解除ボーナス' : 'クリアボーナス'}</span><b>${bonus}</b></div>` : ''}<div><span>連続日数</span><b>${streakNow()}日</b></div></div>
${nextI >= 0 && R.kind === 'stage' ? `<button class="btn main full" data-go="${ALL[nextI].id}">つぎへ：${esc(ALL[nextI].title)}</button>` : ''}
<button class="btn full" style="margin-top:10px" data-act="home">マップにもどる</button></section>`;
  view = 'result'; R = null; show(h); burst();
  if (L1 > L0) {
    const o = document.createElement('div'); o.className = 'lvov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'レベルアップ');
    o.innerHTML = `<div class="ring"></div><div class="lt">LEVEL UP</div><div class="ln">${L1}</div><p>${t1 !== t0 ? `新しい称号「${esc(t1)}」` : `Lv ${L0} → Lv ${L1}`}</p><button class="btn main" data-act="closelv">OK</button>`;
    document.body.appendChild(o);
  }
}

// ----- じゆう帳 -----
function playView() {
  view = 'play'; R = null; pushView();
  show(`<div class="sh"><button class="x" data-act="home" aria-label="もどる">×</button><h2>じゆう帳</h2></div>
<p class="small">ここは自由に書いて動かせる場所。書いたものは自動で残ります。AIに書いてもらったコードを貼って、動かして確かめるのにも使えます。</p>
${editor(S.play, 'playground.py', true)}${keysBar()}<div id="fwwarn"></div>
<div class="row"><button class="btn main" data-act="run">▶ 動かす</button><button class="btn" data-act="clearplay">まっさらにする</button></div><div id="out"></div>`);
  bindEditor($('#ed'));
}

// ----- せってい -----
function settingsView() {
  view = 'settings'; R = null; pushView();
  let code = '';
  try { code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); } catch (e) {}
  show(`<div class="sh"><button class="x" data-act="home" aria-label="もどる">×</button><h2>せってい</h2></div>
<div class="sect"><h3>進み具合のバックアップ</h3><p class="small">進み具合はこの端末のブラウザの中だけに保存されます。別の端末に移すときは、下のコードをコピーして、移した先の「読みこむ」に貼ってください。</p>
<textarea class="box" id="bk" readonly aria-label="バックアップのコード">${esc(code)}</textarea>
<div class="row"><button class="btn" data-act="copybk">コピーする</button></div>
<textarea class="box" id="rs" placeholder="ここにバックアップのコードを貼る" aria-label="読みこむコード" style="margin-top:14px"></textarea>
<div class="row"><button class="btn" data-act="restore">読みこむ</button></div><p id="setmsg" class="small"></p></div>
<div class="sect"><h3>Python</h3><p class="small">${PY.ready ? '準備OK。' : PY.failed ? '読みこめていません。' : '準備中です。'} Pythonは Pyodide という仕組みでブラウザの中で動いています。初回だけ読みこみに時間がかかります。</p>
<div class="row"><button class="btn" data-act="repy">Pythonを読みこみなおす</button></div></div>
<div class="sect"><h3>はじめからやりなおす</h3><div class="row"><button class="btn danger" data-act="askreset">進み具合を全部消す</button></div></div>`);
}

// ===== クリック =====
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-k]')) e.preventDefault(); });
document.addEventListener('click', async e => {
  const k = e.target.closest('[data-k]'); if (k) { keyPress(+k.dataset.k); return; }
  const go = e.target.closest('[data-go]'); if (go) { closeSheet(); startStage(go.dataset.go); return; }
  if (R && !R.answered) {
    const op = e.target.closest('[data-opt]');
    if (op) {
      const q = R.qs[R.i], n = +op.dataset.opt;
      if (n === q.a) { op.classList.add('right'); correct(); }
      else { R.wrongOpts.push(n); op.classList.add('wrong'); op.disabled = true; R.tries++; floatText('ちがうよ！', true); }
      return;
    }
    const po = e.target.closest('[data-po]'); if (po) { fxPred(+po.dataset.po); return; }
    const rl = e.target.closest('[data-rl]'); if (rl) { fxLine(+rl.dataset.rl); return; }
    const pb = e.target.closest('[data-pb]'); if (pb) { addBlock(+pb.dataset.pb); return; }
    const bl = e.target.closest('[data-bl]'); if (bl) { const p = +bl.dataset.bl; R.sel = R.sel === p ? null : p; drawBuild(); return; }
    const tk = e.target.closest('[data-tk]'); if (tk) { R.picked.push(+tk.dataset.tk); drawOrder(); return; }
    const at = e.target.closest('[data-at]'); if (at) { R.picked.splice(+at.dataset.at, 1); drawOrder(); return; }
  }
  const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
  const act = a.dataset.act;
  if (act === 'home') home();
  else if (act === 'closelv') dropOverlay();
  else if (act === 'review') startReview();
  else if (act === 'play') playView();
  else if (act === 'settings') settingsView();
  else if (act === 'runex') runExample();
  else if (act === 'startq') qView();
  else if (act === 'quit') {
    if (view === 'lesson') home();
    else sheet(`<h3>やめる？</h3><p>このステージは、また最初からになるよ。</p><div class="row"><button class="btn" data-act="home">やめる</button><button class="btn main" data-act="close">つづける</button></div>`, 'ngs');
  }
  else if (act === 'close') closeSheet();
  else if (act === 'next') { closeSheet(); R.i++; if (R.i >= R.qs.length) finish(); else { resetQ(); qView(); } }
  else if (act === 'run') doRun(view === 'play');
  else if (act === 'hint') { R.hint = true; drawHelp(); }
  else if (act === 'reveal') {
    R.revealed = true;
    const q = R.qs[R.i];
    if (q.t === 'order') { R.picked = q.a.map(t => q.tokens.indexOf(t)); drawOrder(); $('#ordmsg').innerHTML = `<div class="hint">これが答え。チェックを押して先へすすもう。</div>`; }
    else if (q.t === 'build') { R.bd = q.sol.split('\n').filter(l => l.trim()).map(l => ({ b: R.blocks.indexOf(l.trim()), ind: Math.floor(l.match(/^ */)[0].length / 4) })); R.sel = null; drawBuild(); drawHelp(); }
    else drawHelp();
  }
  else if (act === 'fxreveal') {
    const q = R.qs[R.i]; R.revealed = true;
    if (R.phase === 'pred') fxNext('line', `答えは ${'ABCD'[q.pred.a]}`);
    else fxNext('edit', `${bugs(q)[0]}行目`);
  }
  else if (act === 'bup' || act === 'bdown') { const d = act === 'bup' ? -1 : 1, p = R.sel; [R.bd[p], R.bd[p + d]] = [R.bd[p + d], R.bd[p]]; R.sel = p + d; drawBuild(); }
  else if (act === 'bin') { R.bd[R.sel].ind = Math.min(4, R.bd[R.sel].ind + 1); drawBuild(); }
  else if (act === 'bout') { R.bd[R.sel].ind = Math.max(0, R.bd[R.sel].ind - 1); drawBuild(); }
  else if (act === 'bdel') { R.bd.splice(R.sel, 1); R.sel = R.bd.length ? Math.min(R.sel, R.bd.length - 1) : null; drawBuild(); }
  else if (act === 'bclear') { R.bd = []; R.sel = null; drawBuild(); }
  else if (act === 'copysol') setCode(R.qs[R.i].sol);
  else if (act === 'fwfix') { setCode(fw($('#ed').value).fixed); $('#fwwarn').innerHTML = '<div class="hint">半角に直したよ。もう一度 ▶ を押してね。</div>'; }
  else if (act === 'ordreset') { R.picked = []; drawOrder(); }
  else if (act === 'ordcheck') {
    const q = R.qs[R.i], got = R.picked.map(k => q.tokens[k]);
    if (got.length === q.a.length && got.every((t, i) => t === q.a[i])) correct();
    else {
      R.tries++; drawOrder(); floatText('おしい！', true);
      $('#ordmsg').innerHTML = `<div class="hint">${got.length !== q.a.length ? '使うブロックの数を見直そう。' : '順番を見直そう。'}${q.sep === '\n' ? '字下げ（行の頭のスペース）にも注目。' : ''}</div>`;
    }
  }
  else if (act === 'clearplay') { setCode(''); $('#ed').focus(); }
  else if (act === 'copybk') { try { await navigator.clipboard.writeText($('#bk').value); $('#setmsg').textContent = 'コピーしました。'; } catch (err) { $('#bk').select(); $('#setmsg').textContent = 'コピーできなかったので、選んだ状態にしました。長押しでコピーしてください。'; } }
  else if (act === 'restore') {
    try { const d = JSON.parse(decodeURIComponent(escape(atob($('#rs').value.trim())))); if (!d || typeof d.xp !== 'number') throw 0; S = Object.assign(def(), d); save(); renderTop(); $('#setmsg').textContent = '読みこみました。'; }
    catch (err) { $('#setmsg').textContent = 'コードが読めませんでした。全部コピーできているか確かめてください。'; }
  }
  else if (act === 'repy') { restartPy(); settingsView(); }
  else if (act === 'askreset') sheet(`<h3>全部消す？</h3><p>レベル・XP・クリアしたステージが全部なくなります。元にはもどせません。</p><div class="row"><button class="btn" data-act="close">やめておく</button><button class="btn danger" data-act="doreset">消す</button></div>`, 'ngs');
  else if (act === 'doreset') { S = def(); save(); renderTop(); home(); }
});
window.addEventListener('popstate', () => { if (view !== 'home') home(); });

// ===== 起動 =====
renderTop(); pyStatus(); home(); startPy();
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude\.ai|claudeusercontent/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
