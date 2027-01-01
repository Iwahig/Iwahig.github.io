import * as THREE from
        'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x769164);

const aspect = window.innerWidth / window.innerHeight;

const camera = new THREE.OrthographicCamera(
    -5 * aspect,
    5 * aspect,
    5,
    -5,
    0.1,
    100
);
camera.position.set(0,0,15);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});
renderer.setSize(window.innerWidth,
window.innerHeight);

document.getElementById('three-container').appendChild(renderer.domElement);

const g = 4.9;
const punchpower = 10;
const v = new THREE.Vector2();
let isPunched = false;
const d = new THREE.Vector2();
const balls = [];
const pastpositions = [];

const 球geometry = new THREE.CircleGeometry(1,64);
const 球material = new THREE.MeshBasicMaterial({
    color : 0x0f2350
});

const 球 = new THREE.Mesh(球geometry,球material);

scene.add(球);

for(let i=0;i<180;i++){
    pastpositions.push([球.position.x,球.position.y]);
}

const geometry1 = new THREE.CircleGeometry(0.8,32);
const material1 = new THREE.MeshBasicMaterial({
    color : 0x4682b4
});
const ball1 = new THREE.Mesh(geometry1,material1);
balls.push(ball1);

const geometry2 = new THREE.CircleGeometry(0.7,16);
const material2 = new THREE.MeshBasicMaterial({
    color : 0x4c6cb3
});
const ball2 = new THREE.Mesh(geometry2,material2);
balls.push(ball2);

const geometry3 = new THREE.CircleGeometry(0.5,16);
const material3 = new THREE.MeshBasicMaterial({
    color : 0x0095d9
});
const ball3 = new THREE.Mesh(geometry3,material3);
balls.push(ball3);

const geometry4 = new THREE.CircleGeometry(0.3,16);
const material4 = new THREE.MeshBasicMaterial({
    color : 0x00ffff
});
const ball4 = new THREE.Mesh(geometry4,material4);
balls.push(ball4);

for(let i=0;i<balls.length;i++){
    scene.add(balls[i]);
}

//格子模様
const grid = new THREE.GridHelper(
    100,   // 格子全体の大きさ
    100,   // 分割数
    0xafeeee,
    0x002fa7
);

// GridHelperはXZ平面なのでXY平面に回転
grid.rotation.x = Math.PI / 2;

// 球より奥に配置
grid.position.z = -1;

scene.add(grid);

//マウスクリック関係
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); // Z=0 の仮想平面
const clickWorldPos = new THREE.Vector3(); // クリックした3D座標を入れる変数

renderer.domElement.addEventListener('click', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();

  // 1. マウス位置を -1〜+1 に変換
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  // 2. カメラからレイを飛ばし、Z=0 の平面と交わる3D座標を取得
  raycaster.setFromCamera(mouse, camera);
  const isHit = raycaster.ray.intersectPlane(planeZ, clickWorldPos);

  if (isHit) {
    // 3. 3Dワールド座標上で (1, 1, 0) からクリック点への差分を出す
    const dx = clickWorldPos.x - 球.position.x;
    const dy = clickWorldPos.y - 球.position.y;
    const m = Math.sqrt(dx*dx+dy*dy); 
    if(m < 0.001){
        return;
    }
    d.x = dx/m;
    d.y = dy/m;
    isPunched = true;
  }
});

//ゲームループ
const clock = new THREE.Clock();
function animate(){
    requestAnimationFrame(animate);

    //ここにupdateの処理
    const deltaTime = clock.getDelta();

    if(isPunched){
        v.x -= punchpower * d.x;
        v.y -= punchpower * d.y;
        isPunched = false;
    }

    v.y -= g*deltaTime;
    const drag = Math.pow(0.95, deltaTime * 60);
    v.x *= drag;
    v.y *= drag;

    球.position.x += v.x * deltaTime;
    球.position.y += v.y * deltaTime;

    camera.position.x = 球.position.x;
    camera.position.y = 球.position.y;

    pastpositions.pop();
    pastpositions.unshift([球.position.x,球.position.y]);
    
    const n = pastpositions.length;
    const k = Math.floor(n/(balls.length+1));
    for(let i=0;i<balls.length;i++){
        balls[i].position.x = pastpositions[k*(i+1)-1][0];
        balls[i].position.y = pastpositions[k*(i+1)-1][1];
    }

    renderer.render(scene, camera);
}
animate();

//ウィンドウ変更時
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);

    camera.left = -5 * aspect;
    camera.right = 5 * aspect;
    camera.top = 5;
    camera.bottom = -5;

    camera.updateProjectionMatrix();
});
