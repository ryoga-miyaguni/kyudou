// THREE SETUP
var renderer = new THREE.WebGLRenderer({canvas:document.getElementById('c'), antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.88;

var scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x06050a, 0.024);
scene.background = new THREE.Color(0x06050a);

var camera = new THREE.PerspectiveCamera(68, 1, 0.05, 180);
camera.position.set(0, 1.5, 0);

// LIGHTS
var ambLight = new THREE.AmbientLight(0x251a0a, 1.8);
scene.add(ambLight);

var sun = new THREE.DirectionalLight(0xffddaa, 3);
sun.position.set(5, 16, -8);
sun.castShadow = true;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 70;
sun.shadow.camera.left = -14;
sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14;
sun.shadow.camera.bottom = -14;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.bias = -0.001;
scene.add(sun);

var fillLight = new THREE.DirectionalLight(0x305070, 0.7);
fillLight.position.set(-4, 6, 4);
scene.add(fillLight);

var pointLight = new THREE.PointLight(0x8b5e3c, 1.0, 28);
pointLight.position.set(0, 3, -2);
scene.add(pointLight);

// ENVIRONMENT
function makeBox(w,h,d,col,x,y,z) {
  var m = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    new THREE.MeshLambertMaterial({color:col})
  );
  m.position.set(x,y,z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// 床
var floorMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(7,65),
  new THREE.MeshLambertMaterial({color:0x2a1a0e})
);
floorMesh.rotation.x = -Math.PI/2;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

for (var fi=-3; fi<=3; fi+=0.45) {
  var plank = new THREE.Mesh(
    new THREE.BoxGeometry(0.43,0.015,65),
    new THREE.MeshLambertMaterial({color: fi%2<1 ? 0x321e10 : 0x28180a})
  );
  plank.position.set(fi, 0.005, -18);
  plank.receiveShadow = true;
  scene.add(plank);
}

// 壁・梁・背景壁
makeBox(0.24,5,65, 0x1e1208, -3.8,2.5,-18);
makeBox(0.24,5,65, 0x1e1208,  3.8,2.5,-18);
for (var bz=0; bz>-52; bz-=5) makeBox(7.8,0.26,0.34, 0x140e06, 0,4.87,bz);
makeBox(7.8,5,0.6, 0xc8b08a, 0,2.5,-29);

// 木
function makeTree(x,z) {
  makeBox(0.16,1.2,0.16, 0x3d2412, x,0.6,z);
  var foliage = new THREE.Mesh(
    new THREE.ConeGeometry(0.72,2.2,7),
    new THREE.MeshLambertMaterial({color:0x1a3810})
  );
  foliage.position.set(x,2.1,z);
  foliage.castShadow = true;
  scene.add(foliage);
}
[-5,-5.6,-6.2].forEach(function(x){ [-2,-8,-15,-21].forEach(function(z){ makeTree(x,z); }); });
[5,5.6,6.2].forEach(function(x){ [-2,-8,-15,-21].forEach(function(z){ makeTree(x,z); }); });

// TARGET（的）
var targetGrp = new THREE.Group();
targetGrp.position.set(0, 1.45, TARGET_Z);
scene.add(targetGrp);

var tBack = new THREE.Mesh(
  new THREE.CylinderGeometry(1.06,1.06,0.06,64),
  new THREE.MeshLambertMaterial({color:0x180e06})
);
tBack.rotation.x = Math.PI/2;
tBack.castShadow = true;
targetGrp.add(tBack);

var ringDefs = [[1.0,0xffffff],[0.78,0x0d0d0d],[0.58,0xffffff],[0.38,0x0d0d0d],[0.18,0xffd700]];
ringDefs.forEach(function(rd, i) {
  var ring = new THREE.Mesh(
    new THREE.CylinderGeometry(rd[0],rd[0],0.065+i*0.005,64),
    new THREE.MeshLambertMaterial({color:rd[1]})
  );
  ring.rotation.x = Math.PI/2;
  ring.position.z = 0.025+i*0.005;
  targetGrp.add(ring);
});

var tStand = new THREE.Mesh(
  new THREE.BoxGeometry(0.06,2,0.06),
  new THREE.MeshLambertMaterial({color:0x5a3820})
);
tStand.position.y = -2;
tStand.castShadow = true;
targetGrp.add(tStand);

var guideMat = new THREE.LineBasicMaterial({color:0x664422, transparent:true, opacity:0.3});
[
  [new THREE.Vector3(-1.08,0,0.14), new THREE.Vector3(1.08,0,0.14)],
  [new THREE.Vector3(0,-1.08,0.14), new THREE.Vector3(0,1.08,0.14)]
].forEach(function(pts) {
  var geo = new THREE.BufferGeometry().setFromPoints(pts);
  targetGrp.add(new THREE.Line(geo, guideMat));
});

var TARGET_BASE_CHILDREN = targetGrp.children.length;

// ARROW MESH
function makeArrow() {
  var g = new THREE.Group();
  var shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013,0.008,0.92,8),
    new THREE.MeshLambertMaterial({color:0xc8a060})
  );
  shaft.rotation.x = Math.PI/2;
  g.add(shaft);
  var tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.02,0.1,8),
    new THREE.MeshLambertMaterial({color:0x909090})
  );
  tip.rotation.x = -Math.PI/2;
  tip.position.z = -0.51;
  g.add(tip);
  [0xc8392b,0xffffff,0xc8392b].forEach(function(col, i) {
    var f = new THREE.Mesh(
      new THREE.BoxGeometry(0.05,0.001,0.13),
      new THREE.MeshLambertMaterial({color:col})
    );
    f.position.z = 0.43;
    f.rotation.z = i*Math.PI*2/3;
    g.add(f);
  });
  return g;
}

// DECAL（矢が刺さった跡）
function addDecal(lx, ly) {
  var z = 0.09 + decalCount*0.0025;
  decalCount++;
  var cMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.042,16),
    new THREE.MeshBasicMaterial({color:0xc0392b, depthWrite:false})
  );
  cMesh.position.set(lx, ly, z);
  cMesh.rotation.x = -Math.PI/2;
  targetGrp.add(cMesh);
  var dMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.016,12),
    new THREE.MeshBasicMaterial({color:0x1a0000, depthWrite:false})
  );
  dMesh.position.set(lx, ly, z+0.002);
  dMesh.rotation.x = -Math.PI/2;
  targetGrp.add(dMesh);
}
