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

// ----- UI: Tracks + Favorites (Server-backed) -----
const favoritesOnlyEl = document.getElementById('favoritesOnly');
const trackListEl = document.getElementById('trackList');

const USER_ID_KEY = 'neonwaves.userId';
function getUserId() {
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = 'user_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}

const API_BASE = '';
async function fetchJSON(path, options = {}) {
  const res = await fetch(API_BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error('Request failed: ' + res.status);
  return res.json();
}

let tracks = [];
let favorites = new Set();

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

async function loadInitialData() {
  const userId = getUserId();
  // Basic loading state
  trackListEl.innerHTML = '<div class="pill">Loading tracks…</div>';
  try {
    const [tracksRes, favsRes] = await Promise.all([
      fetchJSON('/api/tracks'),
      fetchJSON(`/api/favorites?userId=${encodeURIComponent(userId)}`)
    ]);
    tracks = tracksRes.tracks || [];
    favorites = new Set(favsRes.favorites || []);
  } catch (e) {
    trackListEl.innerHTML = '<div class="pill">Failed to load. Refresh to retry.</div>';
    throw e;
  }
  renderTracks();
}

async function setFavoriteOnServer(trackId, favorite) {
  const userId = getUserId();
  const res = await fetchJSON('/api/favorites', {
    method: 'POST',
    body: JSON.stringify({ userId, trackId, favorite })
  });
  favorites = new Set(res.favorites || []);
}

trackListEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('button.heart');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  if (!id) return;
  const willFav = !favorites.has(id);
  // Optimistic UI
  if (willFav) favorites.add(id); else favorites.delete(id);
  renderTracks();
  try {
    await setFavoriteOnServer(id, willFav);
    renderTracks();
  } catch (err) {
    // Revert on failure
    if (willFav) favorites.delete(id); else favorites.add(id);
    renderTracks();
  }
});

favoritesOnlyEl.addEventListener('change', () => renderTracks());

loadInitialData();

