import * as THREE from
        'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeae8df);


const camera = new THREE.OrthographicCamera(
    -5,5,5,-5,0.1,100
);
camera.position.set(0,0,10);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});
renderer.setSize(window.innerWidth,
window.innerHeight);

document.getElementById('three-container').appendChild(renderer.domElement);

const h = 37;
const w = 55;
const gap = 0.01;
let interval = 0.2;
let dt = 0;
let isPlaying = false;
let isRandom = false;
const squares = [];
let map = [];

const xsize = 0.2;
const ysize = 0.2 * (window.innerWidth/window.innerHeight); 
const geometry = new THREE.PlaneGeometry(
    xsize - gap,
    ysize - gap
);


for(let y = 0;y<h;y++){
    squares[y] = [];
    map[y] = [];

    for(let x = 0;x<w;x++){
        const material = new THREE.MeshBasicMaterial({
            color: 0xf5f3eb
        });
    
        const square = new THREE.Mesh(geometry, material);

        square.position.set(
            (x-w/2+0.5) * xsize,
            (h/2-y-0.5) * ysize,
            0
        )

        square.userData = {x,y};

        scene.add(square);
        squares[y][x] = square;
        map[y][x] = 0;
        }
}

const squaresList = squares.flat();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

//マウスがグリッドをクリック
renderer.domElement.addEventListener('click',(event) => {

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(squaresList);

    if(intersects.length > 0){
        const square = intersects[0].object;

        //クリックしたsquareの情報変更
        const x = square.userData.x;
        const y = square.userData.y;
        map[y][x] = 1 - map[y][x];
        if(map[y][x] == 1){
            square.material.color.set(0x527d68);
        }else{
            square.material.color.set(0xf5f3eb);
        }
    }
})

//STOPボタンクリック
document.getElementById('toggle').addEventListener('click', (event) => {
    isPlaying = !isPlaying;

    event.target.textContent = isPlaying ? 'Ⅱ' : '▶';
});

//fasterボタンクリック
document.getElementById('faster').addEventListener('click', () => {
    interval = Math.max(0.05, interval / 1.5);
});

//slowerボタンクリック
document.getElementById('slower').addEventListener('click', () => {
    interval = Math.min(0.7, interval * 1.5);
});

//randomボタンをクリック
document.getElementById('random').addEventListener('click', () => {
    isRandom = !isRandom;

    event.target.textContent = isRandom ? '-' : '?';
});

//一回更新
const dx = [-1,-1,-1, 0,0, 1,1,1];
const dy = [-1, 0, 1,-1,1,-1,0,1];
function update()
{
    const nmap = [];
    for(let y = 0; y < h;y++){
        nmap[y] = [];
        for(let x = 0; x < w; x++){
            let lives = 0;
            for (let i = 0;i<8;i++){
                const nx = x + dx[i];
                const ny = y + dy[i];
                if(!(0 <= ny && ny < h && 0 <= nx && nx < w)){
                    continue;}
                if(map[ny][nx] == 1){
                    lives += 1;
                }
            }
            const square = squares[y][x];
            if(map[y][x] == 1 && (lives == 2 || lives == 3)){
                nmap[y][x] = 1;
                square.material.color.set(0x527d68);
            }else if(map[y][x] == 1 && (lives == 1 || lives == 0 || lives >= 4)){
                nmap[y][x] = 0;
                square.material.color.set(0xf5f3eb);
            }else if(map[y][x] == 0 && lives == 3){
                nmap[y][x] = 1;
                square.material.color.set(0x527d68);
            }else {
                nmap[y][x] = 0;
                square.material.color.set(0xf5f3eb);
            }

            //randomが有効な場合
            if(isRandom && (y < 5 || y >= h-5 || x < 5 || x >= w-5)){
                if(Math.random() * 50 < 1){
                nmap[y][x] = 1;
                }
            }
        }
    }
    map = nmap;
}

const clock = new THREE.Clock();
function animate(){
    requestAnimationFrame(animate);

    //ここにupdateの処理
    const deltaTime = clock.getDelta();

    if(isPlaying){
        dt += deltaTime;
        if(dt > interval){
            dt -= interval;
            //ライブゲーム一回分を実行
            update();
        }
    }

    renderer.render(scene, camera);
}
animate();
