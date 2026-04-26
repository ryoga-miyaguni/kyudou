var _audioCtx = null;

function getAudioCtx() {
  if (!_audioCtx) {
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (_audioCtx.state === 'suspended') _audioCtx.resume();
  return _audioCtx;
}

// iOS対応：ユーザー操作のタイミングでAudioContextを初期化
document.addEventListener('touchstart', function() { getAudioCtx(); }, {once:true, passive:true});
document.addEventListener('mousedown',  function() { getAudioCtx(); }, {once:true, passive:true});

// 弦の音（シュッ — 鋭い瞬間風切り音）
function playBowRelease() {
  try {
    var ctx = getAudioCtx();
    var t = ctx.currentTime;

    // 35msの極短ノイズ + 急峻な減衰で「シュッ」
    var bufLen = Math.floor(ctx.sampleRate * 0.035);
    var buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < bufLen; i++) d[i] = Math.random()*2-1;
    var noise = ctx.createBufferSource();
    noise.buffer = buf;

    var filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3000;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(t);
  } catch(e) {}
}

// 「パアン」的中音
// パ：鋭い破裂トランジェント
// アン：的・射場に響く中低音の残響
function playHit(pts) {
  try {
    var ctx = getAudioCtx();
    var t = ctx.currentTime;
    var vol = pts >= 8 ? 1.0 : pts >= 5 ? 0.85 : 0.7;

    // 「パ」— 瞬間的な破裂音（アタックのみ、フィルターなし）
    var transLen = Math.floor(ctx.sampleRate * 0.012);
    var transBuf = ctx.createBuffer(1, transLen, ctx.sampleRate);
    var td = transBuf.getChannelData(0);
    for (var i = 0; i < transLen; i++) td[i] = (Math.random()*2-1) * (1 - i/transLen);
    var trans = ctx.createBufferSource();
    trans.buffer = transBuf;
    var transGain = ctx.createGain();
    transGain.gain.value = vol * 1.6;
    trans.connect(transGain);
    transGain.connect(ctx.destination);
    trans.start(t);

    // 「アン」— 中低音の残響（的の板・わらが響く）
    var bodyLen = Math.floor(ctx.sampleRate * 0.65);
    var bodyBuf = ctx.createBuffer(1, bodyLen, ctx.sampleRate);
    var bd = bodyBuf.getChannelData(0);
    for (var i = 0; i < bodyLen; i++) bd[i] = (Math.random()*2-1) * Math.pow(1-i/bodyLen, 0.7);
    var body = ctx.createBufferSource();
    body.buffer = bodyBuf;
    var bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'bandpass';
    bodyFilter.frequency.value = 280;
    bodyFilter.Q.value = 4.5;
    var bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(vol * 0.9, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
    body.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    body.start(t);

    // 低音の共鳴（台・床に伝わる振動）
    var bassOsc = ctx.createOscillator();
    var bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(110, t);
    bassOsc.frequency.exponentialRampToValueAtTime(55, t + 0.25);
    bassGain.gain.setValueAtTime(vol * 0.45, t);
    bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    bassOsc.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(t);
    bassOsc.stop(t + 0.3);
  } catch(e) {}
}
