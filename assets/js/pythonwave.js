import * as THREE from
        'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(5,5,0);
camera.lookAt(2,0,0);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth,
window.innerHeight);

document.body.appendChild(renderer.domElement);

const cubeGeometry = new THREE.BoxGeometry(
    0.5,
    0.3,
    0.2,
);
const cubeMaterial = new THREE.MeshBasicMaterial({
    color: 0x008000
});

const headGeometry = new THREE.BoxGeometry(
    0.6,
    0.3,
    0.2,
);
const headMaterial = new THREE.MeshBasicMaterial({
    color: 0x006400
})

const tongueGeometry = new THREE.BoxGeometry(
    0.3,
    0.02,
    0.05,
);
const tongueMaterial = new THREE.MeshBasicMaterial({
    color: 0xff0000
})

const n = 10;
const v = 2.0;
const T = 2.0*Math.PI/v;
let t = 0.0;
const X = [];
for (let i = 0; i < n; i++)
{
    X.push(-2.5 + 5.0/(n-1)*i);
}
const cubes = [];
for (let i = 0; i < n-1; i++)
{
    const cube = new THREE.Mesh(cubeGeometry,cubeMaterial);
    cubes.push(cube);
    cubes[i].position.set(X[i],0,Math.sin(X[i]));
    cubes[i].rotation.set(0,-Math.atan(Math.cos(X[i])),0);
    scene.add(cube);
}

const head = new THREE.Mesh(headGeometry, headMaterial);
head.position.set(2.5,0,Math.sin(2.5));
cubes.push(head);
scene.add(head);

const tongue = new THREE.Mesh(
    tongueGeometry,tongueMaterial);
tongue.position.set(2.8,0,Math.sin(2.8));
scene.add(tongue);

const clock = new THREE.Clock();
function animate(){
    requestAnimationFrame(animate);

    //ここにupdateの処理
    const deltaTime = clock.getDelta();

    t += deltaTime;
    t %= T;

    for(let i=0;i<n;i++)
    {
        cubes[i].position.set(X[i],0,Math.sin(X[i] + v*t));
        cubes[i].rotation.set(
            0,-Math.atan(Math.cos(X[i] + v*t)),0);
    }

    tongue.position.set(2.8,0,Math.sin(2.8 + v*t));
    tongue.rotation.set(
        0,
        -Math.atan(Math.cos(2.8 + v*t)),
        0
    );

    renderer.render(scene, camera);
}
animate();