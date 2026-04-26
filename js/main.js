var clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  clock.getDelta(); // deltaは重力計算に使わず固定値にして安定化

  // ジョイスティックで照準
  if (joyActive && gameActive) {
    var nx=joyDx/JR, ny=joyDy/JR;
    aimX=Math.max(-0.32,Math.min(0.32, aimX-nx*AIM_SPEED*2.2));
    aimY=Math.max(-0.22,Math.min(0.22, aimY-ny*AIM_SPEED*1.8));
    camera.rotation.set(aimY,aimX,0,'YXZ');
  }

  // チャージ
  if (isCharging && gameActive) {
    power = Math.min(1, (performance.now()-chargeStart)/1500);
    updatePowerArc(power);
    if (power>=1) {
      fireBtn.classList.remove('charging'); fireBtn.classList.add('full');
      document.getElementById('fire-sub').textContent='指を離して放つ！';
    } else {
      document.getElementById('fire-sub').textContent=Math.round(power*100)+'%';
    }
  }

  // 軌跡
  updateTraj();

  // 矢の物理
  for (var i=flyingArrows.length-1; i>=0; i--) {
    var fa=flyingArrows[i];
    if (fa.done) { flyingArrows.splice(i,1); continue; }
    fa.vel.y-=.0006;         // 重力
    fa.vel.x+=wind.x*.0003; // 風
    fa.mesh.position.x += fa.vel.x;
    fa.mesh.position.y += fa.vel.y;
    fa.mesh.position.z += fa.vel.z;
    var velLen=fa.vel.lengthSq();
    if (velLen>0.00001) {
      var vn=fa.vel.clone().normalize();
      fa.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,-1), vn);
    }
    if (checkHit(fa)) flyingArrows.splice(i,1);
  }

  // 的の揺れ
  targetGrp.rotation.z += Math.sin(clock.elapsedTime*0.4)*0.00015;

  // チャージ中の照準ブレ（aimX/aimYは変えずカメラのみ揺らす）
  if (isCharging && gameActive) {
    var shake = power * 0.007;
    camera.rotation.x = aimY + (Math.random() - 0.5) * shake;
    camera.rotation.y = aimX + (Math.random() - 0.5) * shake;
  } else {
    camera.rotation.set(aimY, aimX, 0, 'YXZ');
  }

  renderer.render(scene, camera);
}

// 初期化
drawHitmap();
drawWindCompass();
buildPips();
animate();
