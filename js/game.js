// TRAJECTORY
function updateTraj() {
  if (!gameActive || arrowsLeft<=0) {
    if (trajLine) { scene.remove(trajLine); trajLine=null; }
    return;
  }
  var eu = new THREE.Euler(aimY, aimX, 0, 'YXZ');
  var dir = new THREE.Vector3(0,0,-1).applyEuler(eu);
  var spd = (12+power*18)*0.016;
  var px=camera.position.x, py=camera.position.y-0.05, pz=camera.position.z;
  var vx=dir.x*spd, vy=dir.y*spd, vz=dir.z*spd;
  var pts = [];
  for (var ti=0; ti<52; ti++) {
    vy-=0.00018; vx+=wind.x*0.000025;
    px+=vx; py+=vy; pz+=vz;
    pts.push(new THREE.Vector3(px,py,pz));
    if (py<-0.6 || pz<-35) break;
  }
  if (trajLine) scene.remove(trajLine);
  var segs=[];
  pts.forEach(function(p,i){ if(i%2===0 && i+1<pts.length) { segs.push(p); segs.push(pts[i+1]); } });
  if (segs.length<2) return;
  var sg = new THREE.BufferGeometry().setFromPoints(segs);
  trajLine = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({color:0xc8922a, transparent:true, opacity:0.2}));
  scene.add(trajLine);
}

// HIT CHECK
function checkHit(fa) {
  var pos = fa.mesh.position;
  var tpx=targetGrp.position.x, tpy=targetGrp.position.y, tpz=targetGrp.position.z;
  var dz = pos.z - tpz;
  if (dz>-0.28 && dz<0.28) {
    var dx=pos.x-tpx, dy=pos.y-tpy;
    var dist = Math.sqrt(dx*dx+dy*dy);
    if (dist <= TARGET_RADIUS*1.05) {
      var pts=0, name='外れ', rgb='#888';
      for (var ri=0; ri<RINGS.length; ri++) {
        if (dist <= TARGET_RADIUS*RINGS[ri].r) {
          pts=RINGS[ri].pts; name=RINGS[ri].name; rgb=RINGS[ri].rgb; break;
        }
      }
      registerHit(fa, dx, dy, pts, name, rgb);
      return true;
    }
  }
  if (pos.y<-0.2 || pos.z<-34 || Math.abs(pos.x)>5) {
    registerMiss(fa); return true;
  }
  return false;
}

function registerHit(fa, dx, dy, pts, name, rgb) {
  fa.done = true;
  var tpx=targetGrp.position.x, tpy=targetGrp.position.y, tpz=targetGrp.position.z;
  fa.mesh.position.set(tpx+dx, tpy+dy, tpz+0.06);
  fa.vel.set(0,0,0);
  stuckArrows.push(fa);
  addDecal(dx, dy);
  hitMapPoints.push({nx:dx/TARGET_RADIUS, ny:-dy/TARGET_RADIUS});
  drawHitmap();
  var sp = targetScreenPos();
  sparks(sp.x, sp.y, pts>=8?'#ffd700':pts>=5?'#e8c87a':'#c0392b');
  playHit(pts);
  if (pts>0) {
    if (navigator.vibrate) navigator.vibrate(pts>=10 ? [60,30,60] : pts>=8 ? [50] : [25]);
    score+=pts;
    document.getElementById('sv').textContent = score;
    combo++; if(combo>bestCombo) bestCombo=combo;
    scorePop(pts, rgb, sp.x, sp.y-40);
    showBig(name, '+'+pts+'点'+(combo>1?' COMBO×'+combo:''), rgb);
    showCombo(combo);
    camShake();
    targetGrp.rotation.z = (Math.random()-0.5)*0.05;
    setTimeout(function(){
      targetGrp.rotation.z *= 0.4;
      setTimeout(function(){ targetGrp.rotation.z=0; }, 180);
    }, 130);
  } else {
    combo=0; showBig('外れ','+0点','#665544'); showCombo(0);
  }
  maybeChangeWind();
}

function registerMiss(fa) {
  fa.done = true;
  scene.remove(fa.mesh);
  combo=0; showBig('外れ','+0点','#665544'); showCombo(0);
  maybeChangeWind();
}

// 矢が着弾した後に風を更新（ランダムなタイミング）
function maybeChangeWind() {
  var shotsFired = TOTAL - arrowsLeft;
  if (arrowsLeft > 0 && shotsFired >= nextWindChange) {
    changeWind();
    nextWindChange = shotsFired + 1 + Math.floor(Math.random() * 3);
  }
}

// SHOOT
function shoot() {
  if (!gameActive || cooldown || arrowsLeft<=0) return;
  cooldown=true; setTimeout(function(){ cooldown=false; }, 480);
  arrowsLeft--;
  buildPips();
  document.getElementById('rv').textContent = '第 '+(TOTAL-arrowsLeft)+' 射';
  var eu = new THREE.Euler(aimY, aimX, 0, 'YXZ');
  var dir = new THREE.Vector3(0,0,-1).applyEuler(eu);
  dir.x += wind.x*0.0018;
  dir.y += wind.y*0.0009;
  dir.normalize();
  var spd = (12+power*18)*0.016;
  var arrowMesh = makeArrow();
  arrowMesh.position.set(camera.position.x, camera.position.y-0.05, camera.position.z);
  var vel = dir.clone().multiplyScalar(spd);
  scene.add(arrowMesh);
  flyingArrows.push({mesh:arrowMesh, vel:vel, done:false});
  playBowRelease();
  power=0; updatePowerArc(0);
  document.getElementById('fire-btn').classList.remove('charging','full');
  document.getElementById('fire-sub').textContent = '長押しで溜める';
  if (arrowsLeft===0) setTimeout(endGame, 2800);
}

// GAME STATE
function startGame() {
  score=0; arrowsLeft=TOTAL; combo=0; bestCombo=0;
  flyingArrows=[];
  stuckArrows.forEach(function(a){ scene.remove(a.mesh); });
  stuckArrows=[];
  hitMapPoints=[];
  decalCount=0;
  while (targetGrp.children.length > TARGET_BASE_CHILDREN) {
    targetGrp.remove(targetGrp.children[targetGrp.children.length-1]);
  }
  drawHitmap();
  document.getElementById('sv').textContent='0';
  document.getElementById('rv').textContent='第 1 射';
  ['os','og','ohi'].forEach(function(id){ document.getElementById(id).style.display='none'; });
  nextWindChange = 1 + Math.floor(Math.random() * 3);
  buildPips(); changeWind(); drawWindCompass();
  gameActive=true;
  document.getElementById('ov').classList.add('hidden');
}

function endGame() {
  gameActive=false;
  document.getElementById('ov').classList.remove('hidden');
  document.getElementById('ot').textContent='終　了';
  document.getElementById('ob').textContent='全 '+TOTAL+' 射 終了';
  var os=document.getElementById('os'); os.style.display='block';
  os.textContent=score+' 点 / '+(TOTAL*10)+' 点満点';
  var og=document.getElementById('og'); og.style.display='block';
  var rate=score/(TOTAL*10);
  og.textContent=rate>=0.90?'もう君が修行をする必要はないな…':rate>=0.80?'君が那須与一だ！':rate>=0.60?'射の道はまだまだ険しいぞ…':rate>=0.45?'ここから一歩一歩進んでいくのだ':'修行が必要だ';
  var ohi=document.getElementById('ohi'); ohi.style.display='block';
  ohi.textContent='最大コンボ: '+bestCombo+'回';
  document.getElementById('sbtn').textContent='もう一度';
}
