// HITMAP 2D
var hmCanvas = document.getElementById('hitmap');
var hmc = hmCanvas.getContext('2d');
function drawHitmap() {
  var W=100, cx=50, cy=50, mx=46;
  hmc.clearRect(0,0,W,W);
  [[1.0,'#1a1a1a'],[0.78,'#eee'],[0.58,'#1a1a1a'],[0.38,'#eee'],[0.18,'#ffd700']].forEach(function(rd) {
    hmc.beginPath(); hmc.arc(cx,cy,mx*rd[0],0,Math.PI*2);
    hmc.fillStyle=rd[1]; hmc.fill();
  });
  hmc.beginPath(); hmc.arc(cx,cy,mx,0,Math.PI*2);
  hmc.strokeStyle='rgba(232,200,122,.4)'; hmc.lineWidth=1.5; hmc.stroke();
  hitMapPoints.forEach(function(p) {
    hmc.beginPath(); hmc.arc(cx+p.nx*mx, cy+p.ny*mx, 4, 0, Math.PI*2);
    hmc.fillStyle='#c0392b'; hmc.fill();
    hmc.beginPath(); hmc.arc(cx+p.nx*mx, cy+p.ny*mx, 1.8, 0, Math.PI*2);
    hmc.fillStyle='#fff'; hmc.fill();
  });
}

// WIND COMPASS
function changeWind() {
  wind.angle = Math.random()*Math.PI*2;
  wind.speed = Math.random()*4.5;
  wind.x = Math.cos(wind.angle)*wind.speed;
  wind.y = Math.sin(wind.angle)*wind.speed*0.5;
  drawWindCompass();
}
function drawWindCompass() {
  var wc = document.getElementById('wcanvas');
  var ctx = wc.getContext('2d');
  var cx=26, cy=26, r=22;
  ctx.clearRect(0,0,52,52);
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.strokeStyle='rgba(232,200,122,.2)'; ctx.lineWidth=1; ctx.stroke();
  [['N',Math.PI*3/2],['S',Math.PI/2],['E',0],['W',Math.PI]].forEach(function(d) {
    ctx.font='6px serif'; ctx.fillStyle='rgba(232,200,122,.4)';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(d[0], cx+Math.cos(d[1])*(r-6), cy+Math.sin(d[1])*(r-6));
  });
  if (wind.speed > 0.1) {
    var len = Math.min(wind.speed*3.8, r-4);
    var ex=cx+Math.cos(wind.angle)*len, ey=cy+Math.sin(wind.angle)*len;
    ctx.strokeStyle='#e8c87a'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(ex,ey); ctx.stroke();
    ctx.fillStyle='#e8c87a'; ctx.beginPath(); ctx.arc(ex,ey,2.5,0,Math.PI*2); ctx.fill();
  }
  document.getElementById('wind-speed-val').textContent = wind.speed.toFixed(1)+' m/s';
}

// POWER ARC
var CIRC = 402;
var powerCircle = document.getElementById('power-circle');
function updatePowerArc(p) {
  var offset = CIRC - (CIRC*p);
  var r=232-Math.round(p*200), g=200-Math.round(p*160), b=122-Math.round(p*100);
  var alpha = 0.4+p*0.6;
  powerCircle.setAttribute('stroke-dashoffset', offset);
  powerCircle.setAttribute('stroke', p<0.5
    ? 'rgba(232,200,122,'+(0.4+p*0.5)+')'
    : 'rgba('+r+','+g+','+b+','+alpha+')');
}

// SPARKS
function sparks(sx, sy, color) {
  for (var i=0; i<14; i++) {
    var el = document.createElement('div');
    el.className = 'spark';
    var a=(i/14)*Math.PI*2, d=25+Math.random()*45;
    el.style.cssText = 'left:'+sx+'px;top:'+sy+'px;width:'+(3+Math.random()*5)+'px;height:'+(3+Math.random()*5)+'px;background:'+color+';--tx:'+(Math.cos(a)*d)+'px;--ty:'+(Math.sin(a)*d)+'px;animation-duration:'+(0.35+Math.random()*0.35)+'s';
    document.body.appendChild(el);
    setTimeout(function(){ el.remove(); }, 700);
  }
}

// SCORE POP
function scorePop(pts, color, sx, sy) {
  var el = document.createElement('div');
  el.className = 'score-pop';
  el.textContent = '+'+pts;
  el.style.color = color;
  el.style.left = sx+'px';
  el.style.top = sy+'px';
  document.getElementById('hud').appendChild(el);
  setTimeout(function(){ el.remove(); }, 1600);
}

// BIG FLASH
function showBig(text, sub, color) {
  document.getElementById('bt').textContent = text;
  document.getElementById('bt').style.color = color||'#e8c87a';
  document.getElementById('bs').textContent = sub;
  document.getElementById('bigflash').classList.add('show');
  if(bigT) clearTimeout(bigT);
  bigT = setTimeout(function(){ document.getElementById('bigflash').classList.remove('show'); }, 1800);
}

// COMBO
function showCombo(n) {
  var cb = document.getElementById('combo-hud');
  if (n<=1) { cb.classList.remove('show'); return; }
  document.getElementById('cn').textContent = n+'x';
  cb.classList.add('show');
  if(comboT) clearTimeout(comboT);
  comboT = setTimeout(function(){ cb.classList.remove('show'); }, 2200);
}

// ARROW PIPS
function buildPips() {
  var el = document.getElementById('arrow-row');
  el.innerHTML = '';
  var tb = document.getElementById('topbar').getBoundingClientRect();
  el.style.cssText = 'position:absolute;top:'+(tb.bottom+8)+'px;left:20px;display:flex;gap:5px;align-items:center';
  for (var i=0; i<TOTAL; i++) {
    var d = document.createElement('div');
    var h = 10+i*1.5;
    d.style.cssText = 'width:5px;height:'+h+'px;border-radius:3px;background:#e8c87a;opacity:'+(i>=arrowsLeft?0.12:0.85)+';transition:opacity .3s';
    el.appendChild(d);
  }
}

// TARGET SCREEN POS
function targetScreenPos() {
  var wp = new THREE.Vector3();
  targetGrp.getWorldPosition(wp);
  wp.project(camera);
  return {
    x: (wp.x+1)/2 * window.innerWidth,
    y: (-wp.y+1)/2 * window.innerHeight
  };
}

// CAMERA SHAKE
function camShake() {
  document.body.classList.add('shaking');
  setTimeout(function(){ document.body.classList.remove('shaking'); }, 240);
}
