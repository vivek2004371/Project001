// Neon 3D background using three.js (loaded via esm.sh)
import * as THREE from 'https://esm.sh/three@0.160.0';

const canvas = document.getElementById('bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(new THREE.Color('#03040a'), 12, 36);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2.2, 7);

// Lights
const neonBlue = new THREE.Color('#00e5ff');
const neonPurple = new THREE.Color('#8a2eff');
const hemi = new THREE.HemisphereLight(neonPurple, new THREE.Color('#03040a'), 0.6);
scene.add(hemi);
const dir = new THREE.DirectionalLight(neonBlue, 1.2);
dir.position.set(3, 5, 2);
scene.add(dir);

// Grid plane with wave shader
const gridSize = 20;
const gridDiv = 200;
const geometry = new THREE.PlaneGeometry(gridSize, gridSize, gridDiv, gridDiv);
geometry.rotateX(-Math.PI / 2);

const uniforms = {
  uTime: { value: 0 },
  uColorA: { value: neonBlue },
  uColorB: { value: neonPurple },
};

const material = new THREE.ShaderMaterial({
  uniforms,
  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vHeight;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float d = length(pos.xz);
      float wave = sin(d * 1.5 - uTime * 1.5) * 0.25 + cos(pos.x * 1.8 + uTime * 1.1) * 0.12;
      pos.y += wave;
      vHeight = wave;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;
    varying float vHeight;
    void main() {
      float glow = smoothstep(0.0, 0.5, abs(vHeight)) + 0.15;
      vec3 color = mix(uColorB, uColorA, vUv.x) * glow;
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  wireframe: true,
  transparent: false,
});

const plane = new THREE.Mesh(geometry, material);
plane.position.y = -1.2;
scene.add(plane);

// Floating shapes for depth
const shapes = new THREE.Group();
scene.add(shapes);
const shapeGeo = new THREE.IcosahedronGeometry(0.35, 1);
const shapeMat = new THREE.MeshStandardMaterial({ color: neonBlue, metalness: 0.8, roughness: 0.2, emissive: neonPurple, emissiveIntensity: 0.25 });
for (let i = 0; i < 10; i++) {
  const m = new THREE.Mesh(shapeGeo, shapeMat.clone());
  m.position.set((Math.random() - 0.5) * 10, Math.random() * 3 + 0.2, -Math.random() * 6);
  m.material.color.lerpColors(neonBlue, neonPurple, Math.random());
  shapes.add(m);
}

let last = performance.now();
function animate(now) {
  const dt = (now - last) / 1000;
  last = now;
  uniforms.uTime.value += dt;
  shapes.children.forEach((m, idx) => {
    m.rotation.x += 0.2 * dt;
    m.rotation.y -= 0.14 * dt;
    m.position.y += Math.sin(now * 0.001 + idx) * 0.002;
  });
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

window.addEventListener('resize', () => {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
});

// ----- UI: Tracks + Favorites -----
const tracks = [
  { id: 't1', title: 'Neon Skyline', artist: 'Aurelia', duration: '3:24' },
  { id: 't2', title: 'Quantum Drift', artist: 'Echo Relay', duration: '4:01' },
  { id: 't3', title: 'Hologram Hearts', artist: 'Velvet Phase', duration: '2:58' },
  { id: 't4', title: 'Subspace Bloom', artist: 'Orion Vale', duration: '3:42' },
  { id: 't5', title: 'Stellar Pulse', artist: 'Nova Odys', duration: '4:16' },
  { id: 't6', title: 'Chrome Aurora', artist: 'Kynth', duration: '3:05' },
];

const FAVORITES_KEY = 'neonwaves.favorites.v1';
const favoritesOnlyEl = document.getElementById('favoritesOnly');
const trackListEl = document.getElementById('trackList');

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch (e) {
    return new Set();
  }
}
function saveFavorites(favs) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favs)));
}

let favorites = loadFavorites();

function renderTracks() {
  const onlyFavs = favoritesOnlyEl.checked;
  const list = onlyFavs ? tracks.filter(t => favorites.has(t.id)) : tracks;
  trackListEl.innerHTML = '';
  for (const t of list) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="meta">
        <div class="title">${t.title}</div>
        <div class="artist">${t.artist}</div>
      </div>
      <div class="actions">
        <div class="pill">${t.duration}</div>
        <button class="heart ${favorites.has(t.id) ? 'fav' : ''}" aria-pressed="${favorites.has(t.id) ? 'true' : 'false'}" aria-label="Toggle favorite for ${t.title}" data-id="${t.id}">❤</button>
      </div>
    `;
    trackListEl.appendChild(card);
  }
}

trackListEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button.heart');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  if (!id) return;
  if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
  saveFavorites(favorites);
  renderTracks();
});

favoritesOnlyEl.addEventListener('change', () => renderTracks());

renderTracks();

