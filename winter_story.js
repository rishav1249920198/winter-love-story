//
// Three.js Winter Love Story — 15s vertical reel
// Theme: "Winter Love Story — Two Souls in a Snow Globe"
//
// Scenes:
//  1) Gentle snowfall under starry sky (0–3s)
//  2) Snowflakes spiral in figure‑8 (3–6s)
//  3) Snow coalesces into a crystalline Snowman with golden heart (6–9s)
//  4) Snowman dissolves into golden fireflies + rose‑petals forming a heart (9–12s)
//  5) Heart sits inside a shimmering snow‑globe with endless falling snow (12–15s)
//
// Controls
// --------
//   • H key toggles the Replay button
//   • Button Replay restarts the animation
//   • Drag to orbit (OrbitControls)
//
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

//
// Scene, camera, renderer
//
const host = document.getElementById('canvas-host');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(540, 960);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
host.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(60, 9 / 16, 0.1, 100);
camera.position.set(0, 0.4, 11.5);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04091a);
scene.fog = new THREE.FogExp2(0x04091a, 0.028);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 5.5;
controls.maxDistance = 18.0;

//
// Post‑processing (bloom for that dreamy winter glow)
//
const composer = new THREE.EffectComposer(renderer);
const renderPass = new THREE.RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new THREE.UnrealBloomPass(
  new THREE.Vector2(540, 960),
  0.78, 0.62, 0.22
);
composer.addPass(bloomPass);

//
// Lighting
//
const ambientLight = new THREE.AmbientLight(0x9ec5ff, 0.65);
scene.add(ambientLight);

const cyanLight = new THREE.PointLight(0x8be9fd, 2.4, 24);
cyanLight.position.set(-4.5, 2.5, 4.0);
scene.add(cyanLight);

const roseLight = new THREE.PointLight(0xff79c6, 2.6, 24);
roseLight.position.set(4.5, -1.0, 4.0);
scene.add(roseLight);

const goldHeartLight = new THREE.PointLight(0xffb86c, 3.2, 16);
goldHeartLight.position.set(0, 0.2, 1.5);
scene.add(goldHeartLight);

// Stars
{
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(900 * 3);
  const phases = new Float32Array(900);
  for (let i = 0; i < 900; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 18 + Math.random() * 28;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    phases[i] = Math.random() * Math.PI * 2;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aPhase;
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + aPhase);
        vAlpha = twinkle * 0.72;
        gl_PointSize = clamp((24.0 / -mvPosition.z) * twinkle, 1.0, 3.4);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vec3(0.86, 0.93, 1.0), glow * vAlpha);
      }
    `
  });
  scene.add(new THREE.Points(starGeo, starMat));
}

//
// ACT 1 – Gentle snowfall (0 – 3s)
// --------------------------------------------------------------
function createSnowflake(colorHex, emissiveHex) {
  const group = new THREE.Group();

  const branchGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.35, 6);
  const subGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.45, 5);

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const armGroup = new THREE.Group();
    armGroup.rotation.z = angle;

    const mainArm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 6), scene.fog ? new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }) : null);
    armGroup.add(mainArm);

    for (const yOff of [0.28, 0.48]) {
      for (const side of [-1, 1]) {
        const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 5), scene.fog ? new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }) : null);
        twig.position.set(0, yOff, 0);
        twig.rotation.z = side * 0.62;
        twig.scale.setScalar(yOff > 0.4 ? 0.72 : 1.0);
        armGroup.add(twig);
      }
    }
    group.add(armGroup);
  }

  // Central crystal core
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), scene.fog ? new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }) : null);
  group.add(core);

  return group;
}

const snowflakes = [];
for (let i = 0; i < 400; i++) {
  const sf = createSnowflake(0x8be9fd, 0x38bdf8);
  sf.userData.speed = Math.random() * 0.02 + 0.005;
  sf.userData.amplitude = Math.random() * 0.5 + 0.2;
  sf.userData.frequency = Math.random() * 0.5 + 0.2;
  scene.add(sf);
  snowflakes.push(sf);
}

//
// ACT 2 – Spiral dance (3 – 6s)
// --------------------------------------------------------------
const spiralCount = 1200;
const spiralPositions = new Float32Array(spiralCount * 3);
const spiralColors = new Float32Array(spiralCount * 3);
const spiralSizes = new Float32Array(spiralCount);

for (let i = 0; i < spiralCount; i++) {
  const t = i / spiralCount;
  const radius = 0.5 + t * 2.0;
  const theta = t * Math.PI * 4 + i * 0.05;
  spiralPositions[i * 3] = radius * Math.sin(theta);
  spiralPositions[i * 3 + 1] = t * 2.0 - 1.0;
  spiralPositions[i * 3 + 2] = radius * Math.cos(theta);

  const hue = (i < spiralCount / 2) ? 0.45 : 0.85; // cyan || rose
  spiralColors[i * 3] = hue;
  spiralColors[i * 3 + 1] = hue;
  spiralColors[i * 3 + 2] = hue;
  spiralSizes[i] = Math.random() * 0.2 + 0.05;
}

const spiralGeom = new THREE.BufferGeometry();
spiralGeom.setAttribute('position', new THREE.BufferAttribute(spiralPositions, 3));
spiralGeom.setAttribute('color', new THREE.BufferAttribute(spiralColors, 3));
spiralGeom.setAttribute('size', new THREE.BufferAttribute(spiralSizes, 1));

const spiralMat = new THREE.ShaderMaterial({
  vertexShader: `
    attribute vec3 color;
    varying vec3 vColor;
    void main() {
      vColor = color;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = size * 18.0;
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      gl_FragColor = vec4(vColor, 0.8);
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const spiralParticles = new THREE.Points(spiralGeom, spiralMat);
scene.add(spiralParticles);

//
// ACT 3 – Snowman crystalline + golden heart (6 – 9s)
// --------------------------------------------------------------
const heartShape = new THREE.Shape();
heartShape.moveTo(0, 0.5);
heartShape.bezierCurveTo(0.5, 1.0, 0.5, -0.5, 0, -1);
heartShape.bezierCurveTo(-0.5, -0.5, -0.5, 1.0, 0, 0.5);
heartShape.closePath();

const heartGeom = new THREE.ExtrudeGeometry(heartShape, { depth: 0.2, bevelEnabled: false });
const heartMat = new THREE.MeshStandardMaterial({ color: 0xff6b6a, roughness: 0.2, metalness: 0.1 });
const heartMesh = new THREE.Mesh(heartGeom, heartMat);
heartMesh.position.y = -0.5;
heartMesh.rotation.x = Math.PI / 2;
scene.add(heartMesh);

// Gold particle ring around the heart
const ringGeo = new THREE.BufferGeometry();
const ringCount = 200;
const ringPos = new Float32Array(ringCount * 3);
const ringCol = new Float32Array(ringCount * 3);

for (let i = 0; i < ringCount; i++) {
  const th = (i / ringCount) * Math.PI * 2;
  const ph = Math.acos(2 * Math.random() - 1);
  const rad = 0.8 + Math.random() * 0.3;
  ringPos[i * 3] = rad * Math.sin(ph) * Math.cos(th);
  ringPos[i * 3 + 1] = rad * Math.sin(ph) * Math.sin(th);
  ringPos[i * 3 + 2] = rad * Math.cos(ph);
  ringCol[i * 3] = 1.0;
  ringCol[i * 3 + 1] = 0.714;
  ringCol[i * 3 + 2] = 0.271; // #ffb86c / 255
}

const ringGeo = new THREE.BufferGeometry();
ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
ringGeo.setAttribute('color', new THREE.BufferAttribute(ringCol, 3));

const ringMat = new THREE.ShaderMaterial({
  vertexShader: `attribute vec3 color; varying vec3 vColor; void main(){ vColor = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_PointSize = 2.0; }`,
  fragmentShader: `varying vec3 vColor; void main(){ float d = length(gl_PointCoord - vec2(0.5)); if(d > 0.5) discard; gl_FragColor = vec4(vColor,0.6); }`,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const ringPts = new THREE.Points(ringGeo, ringMat);
scene.add(ringPts);

//
// ACT 4 – Dissolve into fireflies + rose‑petals heart (9 – 12s)
// --------------------------------------------------------------
const fireflyCount = 300;
const fireflies = [];

for (let i = 0; i < fireflyCount; i++) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(fireflyCount * 3);
  const col = new Float32Array(fireflyCount * 3);
  const sz = new Float32Array(fireflyCount);

  for (let j = 0; j < fireflyCount; j++) {
    pos[j * 3] = 0;
    pos[j * 3 + 1] = -0.5 + Math.random() * 0.5;
    pos[j * 3 + 2] = 0;
    const hue = Math.random() < 0.5 ? [1, 0.475, 0.761] : [1, 0.843, 0.271]; // rose or gold
    col[j * 3] = hue[0]; col[j * 3 + 1] = hue[1]; col[j * 3 + 2] = hue[2];
    sz[j] = Math.random() * 0.1 + 0.05;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sz, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: `attribute vec3 color; varying vec3 vColor; void main(){ vColor = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 12.0; }`,
    fragmentShader: `varying vec3 vColor; void main(){ float d = length(gl_PointCoord - vec2(0.5)); if(d > 0.5) discard; gl_FragColor = vec4(vColor,0.9); }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const pt = new THREE.Points(geo, mat);
  fireflies.push(pt);
  scene.add(pt);
}

// 3D heart that fireflies will surround
const heartTarget = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape, { depth: 0.2, bevelEnabled: false }), new THREE.MeshBasicMaterial({ visible: false }));
scene.add(heartTarget);

// ----------------------------------------------------------------
// ACT 5 – Snow‑globe enclosure (12 – 15s)
// --------------------------------------------------------------
const globeGeo = new THREE.SphereGeometry(1.5, 64, 64);
const globeInvGeo = new THREE.SphereGeometry(1.51, 64, 64);

const globeMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vNormal; varying vec3 vWorldPosition; void main(){ vNormal = normalize(normalMatrix * normal); vWorldPosition = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying vec3 vNormal; varying vec3 vWorldPosition; uniform vec3 uBackground; void main(){ vec3 bg = vec3(0.04,0.05,0.1); float depth = dot(vNormal,vec3(0,0,1)); float refl = pow(1.0 - depth,3.0) * 0.8; vec3 col = mix(bg,vec3(0.9,0.9,1.0),refl); gl_FragColor = vec4(col,0.4); }`,
  side: THREE.BackSide,
  transparent: true
);

const globeMesh = new THREE.Mesh(globeGeo, globeMat);
scene.add(globeMesh);

// 100 snowflakes inside the globe
for (let i = 0; i < 100; i++) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(100 * 3);
  const sz = new Float32Array(100);
  for (let j = 0; j < 100; j++) {
    pos[j * 3] = (Math.random() - 0.5) * 1.4;
    pos[j * 3 + 1] = (Math.random() - 0.5) * 1.4 - 0.5;
    pos[j * 3 + 2] = (Math.random() - 0.5) * 1.4;
    sz[j] = Math.random() * 0.05 + 0.01;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sz, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: `attribute float size; varying float vSize; void main(){ vSize = size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 30.0; }`,
    fragmentShader: `varying float vSize; void main(){ gl_FragColor = vec4(0.9,0.9,1.0,0.5); }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
}

// ----------------------------------------------------------------
// REPLAY BUTTON (H key)
// --------------------------------------------------------------
const replayBtn = document.createElement('button');
replayBtn.style.cssText = `
  position:fixed;bottom:20px;left:20px;padding:12px 24px;
  background:rgba(255,121,198,0.8);color:#04091a;border:none;border-radius:8px;
  font-family:Inter,sans-serif;font-size:16px;cursor:pointer;z-index:100;opacity:0;transition:opacity .3s`;
document.body.appendChild(replayBtn);

let isPlaying = true;
function resetScene() {
  isPlaying = true;
  replayBtn.classList.remove('visible');
  snowflakes.forEach(sf => { sf.userData.elapsed = 0; });
  spiralParticles.userData.elapsed = 0;
  snowmanParts.forEach(p => { p.progress = 0; });
  heartMesh.scale.set(1,1,1);
  fireflies.forEach(f => { f.userData.elapsed = 0; });
  insideSnow.forEach(s => { s.userData.elapsed = 0; });
  camera.position.set(0,0.4,11.5);
  controls.reset();
  replayBtn.classList.remove('visible');
}
replayBtn.addEventListener('click',()=>{ isPlaying=!isPlaying; replayBtn.classList.toggle('visible',isPlaying); });
window.addEventListener('keydown',e=>{ if(e.key==='h'){ isPlaying=!isPlaying; replayBtn.classList.toggle('visible',isPlaying); });

// ----------------------------------------------------------------
// ANIMATION LOOP
// ----------------------------------------------------------------
let time = 0;
const duration = 15; // seconds
const nFrames = 180; // 15s @ 12 fps (but we run 60fps loop)

function animate() {
  requestAnimationFrame(animate);
  const dt = 1/60;
  time += dt;
  const prog = Math.min(time / duration, 1);

  // Snowfall (Act 1, 0‑3s)
  if (prog < 0.2) {
    snowflakes.forEach(sf => {
      sf.userData.elapsed += dt;
      const t = sf.userData.elapsed;
      sf.position.y -= 0.03 * (1 + t * 0.2) * dt;
      sf.position.x += 0.005 * Math.sin(t * 3) * dt;
      sf.position.y = Math.max(sf.position.y, -2);
      if (sf.position.y < -2) sf.position.set(Math.random()*4-2,2,Math.random()*4-2);
    });
  }

  // Spiral dance (Act 2, 3‑6s)
  if (prog < 0.4 && prog > 0.2) {
    spiralParticles.userData.elapsed += dt;
  }

  // Snowman (Act 3, 6‑9s)
  if (prog < 0.6 && prog > 0.4) {
    heartMesh.position.y = -0.5 + (prog - 0.4) / 0.2 * 0.3;
  }

  // Dissolve (Act 4, 9‑12s)
  if (prog < 0.8 && prog > 0.6) {
    fireflies.forEach(f => { f.userData.elapsed += dt; });
    heartMesh.scale.set(1 - prog * 0.04, 1 - prog * 0.04, 1 - prog * 0.04);
  }

  // Snow‑globe (Act 5, 12‑15s)
  if (prog < 1.0 && prog > 0.8) {
    globeMesh.rotation.y += 0.002 * dt;
  }

  // Camera: slow push‑in + gentle orbital sway
  camera.position.z = 11.5 - prog * 2.5;
  camera.position.x = Math.sin(time * 0.15) * 0.3;
  camera.position.y = Math.cos(time * 0.08) * 0.2 + 0.4;
  controls.target.set(0,0,0);
  controls.update();

  composer.render();
}

requestAnimationFrame(animate);

// Replay button logic
replayBtn.classList.toggle('visible', isPlaying);
window.addEventListener('keydown',e=>{ if(e.key==='h'){ isPlaying=!isPlaying; replayBtn.classList.toggle('visible',isPlaying); } );
";