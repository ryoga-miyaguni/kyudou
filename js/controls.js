// JOYSTICK
var joyArea = document.getElementById('joy-area');
var joyBase = document.getElementById('joy-base');
var joyKnob = document.getElementById('joy-knob');
var JR = 52;
var AIM_SPEED = 0.0018;

joyArea.addEventListener('touchstart', function(e) {
  e.preventDefault();
  if (!gameActive) return;
  var t=e.changedTouches[0];
  var br=joyBase.getBoundingClientRect();
  joyOx=br.left+br.width/2; joyOy=br.top+br.height/2;
  joyActive=true; joyId=t.identifier;
}, {passive:false});

joyArea.addEventListener('touchmove', function(e) {
  e.preventDefault();
  if (!joyActive) return;
  for (var ti=0; ti<e.changedTouches.length; ti++) {
    var t=e.changedTouches[ti];
    if (t.identifier!==joyId) continue;
    var dx=t.clientX-joyOx, dy=t.clientY-joyOy;
    var dist=Math.sqrt(dx*dx+dy*dy);
    var clamped=Math.min(dist,JR);
    var angle=Math.atan2(dy,dx);
    joyDx=Math.cos(angle)*clamped;
    joyDy=Math.sin(angle)*clamped;
    joyKnob.style.transform='translate(calc(-50% + '+joyDx+'px), calc(-50% + '+joyDy+'px))';
  }
}, {passive:false});

function joyEnd(e) {
  e.preventDefault();
  joyActive=false; joyDx=0; joyDy=0;
  joyKnob.style.transform='translate(-50%,-50%)';
}
joyArea.addEventListener('touchend', joyEnd, {passive:false});
joyArea.addEventListener('touchcancel', joyEnd, {passive:false});

// FIRE BUTTON
var fireBtn = document.getElementById('fire-btn');

fireBtn.addEventListener('touchstart', function(e) {
  e.preventDefault();
  if (!gameActive || isCharging) return;
  var t=e.changedTouches[0];
  fireId=t.identifier;
  isCharging=true; chargeStart=performance.now();
  fireBtn.classList.add('charging');
}, {passive:false});

fireBtn.addEventListener('touchend', function(e) {
  e.preventDefault();
  for (var ti=0; ti<e.changedTouches.length; ti++) {
    if (e.changedTouches[ti].identifier!==fireId) continue;
    if (isCharging) { isCharging=false; shoot(); }
    fireId=-1;
  }
}, {passive:false});

fireBtn.addEventListener('touchcancel', function(e) {
  e.preventDefault();
  if (isCharging) { isCharging=false; shoot(); }
  fireId=-1;
}, {passive:false});

// PC キーボード対応
document.addEventListener('keydown', function(e) {
  if (e.code==='Space') {
    e.preventDefault();
    if (!isCharging && gameActive) { isCharging=true; chargeStart=performance.now(); fireBtn.classList.add('charging'); }
  }
});
document.addEventListener('keyup', function(e) {
  if (e.code==='Space') { e.preventDefault(); if (isCharging) { isCharging=false; shoot(); } }
});
document.addEventListener('mousemove', function(e) {
  if (!gameActive) return;
  var dx=e.clientX-pmx, dy=e.clientY-pmy; pmx=e.clientX; pmy=e.clientY;
  aimX=Math.max(-0.3,Math.min(0.3, aimX-dx*0.002));
  aimY=Math.max(-0.2,Math.min(0.2, aimY-dy*0.002));
  camera.rotation.set(aimY,aimX,0,'YXZ');
});

// RESIZE
function onResize() {
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  buildPips();
}
window.addEventListener('resize', onResize);
onResize();
