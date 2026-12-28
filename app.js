import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const GLB_URL = "./assets/mikrotik_hap_ax2_v2.glb";
const ANIM_START = 1 / 24; // Frame 1 (Assembled)
const ANIM_END = 40 / 24;  // Frame 40 (Exploded View)

// Authentic technical metadata derived from official MikroTik PDF & block diagram
const PARTS_DATA = [
  {
    id: "Shell_Front_Logo_Cover",
    num: 1,
    title: "Přední kryt s logem MikroTik",
    short: "ABS šasi • větrací otvory",
    category: "Exteriér (-TC)",
    desc: "Pravá/přední polovina matně antracitového Tower Case šasi se 40 vodorovnými větracími štěrbinami podél ramen a tvarovaným středovým pruhem s logem MIKROTIK.",
    specs: [
      "Rozměry složeného šasi: 120 × 101 × 37 mm",
      "Materiál: jemně zrnitý matný ABS plast (#23262A)",
      "Krytí IP20, pracovní teplota −40 °C až +50 °C",
    ],
  },
  {
    id: "IO_Faceplate_Bezel",
    num: 2,
    title: "Čelo I/O panelu s potiskem",
    short: "DC 12–28 V • Reset • LAN 1–5",
    category: "Exteriér (-TC)",
    desc: "Zapuštěný čelní panel s přesnými výřezy pro 5× RJ45, napájecí konektor, Reset, LED světlovody a originální bílý potisk podle produktové dokumentace.",
    specs: [
      "Potisk: DC 12–28 V, Reset, hAP ax², PWR / USR / PoE out",
      "Port 1 označen Internet / PoE in / out",
      "Porty 2–5 sdruženy závorkou LAN",
    ],
  },
  {
    id: "Heatsink_Aluminum",
    num: 3,
    title: "Pasivní hliníkový chladič",
    short: "11 žeber • přirozený tah",
    category: "Chlazení",
    desc: "Eloxovaný žebrovaný hliníkový blok přenášející teplo z čipů IPQ-6010, QCA8075 a Wi-Fi 6 rádií přes teplovodivé podložky. Vertikální žebra využívají komínový efekt Tower Case.",
    specs: [
      "Typ chlazení: 100 % pasivní (bez ventilátoru)",
      "Maximální příkon: 12 W bez zátěže / 27 W s PoE-out",
      "Senzor teploty CPU: Ano (RouterOS monitoring)",
    ],
  },
  {
    id: "SoC_And_RF_Chips",
    num: 4,
    title: "SoC, RAM, NAND & RF čipy",
    short: "IPQ-6010 • QCA8075 • QCN-5022/5052",
    category: "Jádro & RF",
    desc: "Srdce routeru podle oficiálního blokového schématu: čtyřjádrový ARM SoC Qualcomm IPQ-6010 spojený 5Gb/s sběrnicí s PHY QCA8075 a dvěma samostatnými Wi-Fi 6 čipy se zesilovači.",
    specs: [
      "CPU & Switch: Qualcomm IPQ-6010 (ARM 64bit, 4× 864 MHz)",
      "Paměť: 1 GB DDR4 RAM + 128 MB NAND úložiště",
      "Ethernet PHY: QCA8075 (5Gb/s linka na integrovaný switch)",
      "Wi-Fi 6: QCN-5022 (2,4 GHz) + QCN-5052 (5 GHz) + PA/LNA FEM",
    ],
  },
  {
    id: "IO_Panel_Ports",
    num: 5,
    title: "I/O porty, napájení & PoE",
    short: "5× 1G RJ45 • DC jack • Mode",
    category: "Konektivita",
    desc: "Kompletní sestava zadních/čelních konektorů přímo na desce: 5 stíněných Gigabit Ethernet portů s oddělovacími transformátory, napájecí kaskáda 12–28 V a ovládací tlačítka.",
    specs: [
      "5× 10/100/1000 Mbit/s Ethernet (Auto MDI/X)",
      "PoE-in (Ether1): pasivní 18–28 V DC",
      "PoE-out (Ether1): pasivní až 0,6 A / 16,8 W",
      "DC jack: 12–28 V (adaptér 24 V / 1,2 A), Reset + Mode",
    ],
  },
  {
    id: "Antennas_WiFi6",
    num: 6,
    title: "Interní Wi-Fi 6 PIFA antény",
    short: "2×2 MIMO • 2,4 & 5 GHz",
    category: "Bezdrátová část",
    desc: "Čtveřice tvarovaných interních PIFA antén (Chain0 a Chain1 pro každé pásmo) propojených koaxiálními kablíky přes U.FL konektory k zesilovačům FEM mimo prostor chladiče.",
    specs: [
      "Třída: AX1800 (RouterOS v7, licence 4)",
      "2,4 GHz: 802.11b/g/n/ax, 2×2 MIMO, 4 dBi (až 574 Mbit/s)",
      "5 GHz: 802.11a/n/ac/ax, 2×2 MIMO, 4,5 dBi (až 1200 Mbit/s)",
    ],
  },
  {
    id: "PCB_Mainboard",
    num: 7,
    title: "Hlavní deska (PCB)",
    short: "FR-4 • 5Gb/s & RF trasy",
    category: "Elektronika",
    desc: "Vícevrstvá deska plošných spojů s tmavou zeleno-černou nepájivou maskou, ENIG zlacenými montážními otvory a routováním odpovídajícím blokovému schématu C52iG-5HaxD2HaxD-TC.",
    specs: [
      "Rozměr desky: cca 110 × 92 × 1,6 mm",
      "Diferenciální páry pro 5Gb/s sběrnici i Gigabit RJ45",
      "Samostatné RF microstrip vedení k Chain0/Chain1",
    ],
  },
  {
    id: "Shell_Back_Vent_Cover",
    num: 8,
    title: "Zadní větrací kryt",
    short: "Mřížka 5×15 • montáž na zeď",
    category: "Exteriér (-TC)",
    desc: "Levá/zadní polovina šasi s hustou obdélníkovou větrací mřížkou (5×15 otvorů) pro přívod chladného vzduchu, klíčovými otvory pro zavěšení na zeď a 4 distančními sloupky PCB.",
    specs: [
      "Mřížka 5×15 obdélníkových otvorů přes celou zadní plochu",
      "2× integrovaný otvor pro montáž na stěnu",
      "4× vnitřní sloupek pro přesné usazení PCB",
    ],
  },
  {
    id: "Stand_Base",
    num: 9,
    title: "Čirý polykarbonátový stojánek",
    short: "Průhledná základna Tower Case",
    category: "Příslušenství",
    desc: "Odnímatelná čirá zakřivená základna z polykarbonátu, do které se router zacvakává na výšku tak, aby měl optimální proudění vzduchu a pokrytí Wi-Fi 6 antén.",
    specs: [
      "Materiál: čirý lesklý polykarbonát (IOR ≈ 1,58)",
      "Stabilní základna pro vertikální instalaci na stůl",
      "Volně odnímatelná při montáži na zeď",
    ],
  },
];

// Camera presets tuned for ~0.12 m Tower Case envelope
const CAMERA_PRESETS = {
  iso:   { pos: [0.22, 0.16, 0.25], target: [0.005, 0.064, -0.005] },
  front: { pos: [0.04, 0.08, 0.30], target: [0.0, 0.065, 0.02] },
  pcb:   { pos: [0.145, 0.09, 0.11], target: [-0.008, 0.068, 0.0] },
  rear:  { pos: [-0.24, 0.13, -0.18], target: [-0.015, 0.064, 0.0] },
  top:   { pos: [0.02, 0.34, 0.11], target: [0.0, 0.06, 0.0] },
};

// DOM references
const canvas = document.getElementById("scene-canvas");
const hotspotsLayer = document.getElementById("hotspots-layer");
const loadingOverlay = document.getElementById("loading-overlay");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");

const sidebar = document.getElementById("sidebar");
const btnSidebarToggle = document.getElementById("btn-sidebar-toggle");
const btnSidebarClose = document.getElementById("btn-sidebar-close");
const partsListEl = document.getElementById("parts-list");
const detailIndexEl = document.getElementById("detail-index");
const detailCategoryEl = document.getElementById("detail-category");
const detailTitleEl = document.getElementById("detail-title");
const detailDescEl = document.getElementById("detail-desc");
const detailSpecsEl = document.getElementById("detail-specs");
const detailActionsEl = document.getElementById("detail-actions");
const btnFocusPart = document.getElementById("btn-focus-part");
const btnTogglePart = document.getElementById("btn-toggle-part");
const btnShowAll = document.getElementById("btn-show-all");

const explodeSlider = document.getElementById("explode-slider");
const explodeValue = document.getElementById("explode-value");
const btnAssembled = document.getElementById("btn-assembled");
const btnExploded = document.getElementById("btn-exploded");
const btnLabels = document.getElementById("btn-labels");
const btnAutorotate = document.getElementById("btn-autorotate");
const btnReset = document.getElementById("btn-reset");
const camButtons = Array.from(document.querySelectorAll("[data-cam]"));

const btnGallery = document.getElementById("btn-gallery");
const btnGalleryClose = document.getElementById("btn-gallery-close");
const galleryModal = document.getElementById("gallery-modal");
const galleryBackdrop = document.getElementById("gallery-backdrop");
const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

// Auto-collapse sidebar on mobile
if (window.innerWidth <= 900) {
  sidebar.classList.add("collapsed");
}

function getAdjustedPreset(preset) {
  const isPortrait = window.innerWidth < window.innerHeight;
  if (!isPortrait) return preset;
  const target = new THREE.Vector3(...preset.target);
  const pos = new THREE.Vector3(...preset.pos);
  const offset = pos.clone().sub(target).multiplyScalar(1.28);
  const adjustedPos = target.clone().add(offset);
  return {
    pos: [adjustedPos.x, adjustedPos.y, adjustedPos.z],
    target: preset.target,
  };
}

// Three.js Setup
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.72;
pmrem.dispose();

const initialIso = getAdjustedPreset(CAMERA_PRESETS.iso);
const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.004, 20);
camera.position.set(...initialIso.pos);

const controls = new OrbitControls(camera, canvas);
controls.target.set(...initialIso.target);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 0.055;
controls.maxDistance = 0.95;
controls.maxPolarAngle = Math.PI * 0.56;
controls.autoRotateSpeed = 1.35;
controls.update();

// Studio lighting (metric scale around 0.12 m router)
const hemiLight = new THREE.HemisphereLight(0xcfe0ff, 0x1e2430, 0.55);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff6eb, 2.2);
keyLight.position.set(0.32, 0.48, 0.36);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.05;
keyLight.shadow.camera.far = 2.0;
const s = 0.24;
keyLight.shadow.camera.left = -s;
keyLight.shadow.camera.right = s;
keyLight.shadow.camera.top = s;
keyLight.shadow.camera.bottom = -s;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.002;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x9ec5ff, 1.35);
rimLight.position.set(-0.34, 0.26, -0.32);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
fillLight.position.set(-0.22, 0.12, 0.34);
scene.add(fillLight);

// Subtle studio floor shadow catcher (moves down smoothly when exploded)
const floorGeo = new THREE.CircleGeometry(0.45, 72);
floorGeo.rotateX(-Math.PI / 2);
const floorMat = new THREE.ShadowMaterial({ opacity: 0.38 });
const floorMesh = new THREE.Mesh(floorGeo, floorMat);
floorMesh.position.y = -0.032;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

const gridHelper = new THREE.PolarGridHelper(0.32, 8, 5, 64, 0x2a3547, 0x1a2230);
gridHelper.position.y = -0.0325;
gridHelper.material.transparent = true;
gridHelper.material.opacity = 0.42;
scene.add(gridHelper);

// State
let mixer = null;
let animActions = [];
let rootModel = null;
let explodeProgress = 1.0; // Start in Exploded View (100%)
let targetExplode = 1.0;
let isScrubbingSlider = false;
let labelsVisible = true;
let selectedPartId = null;

const partNodes = new Map();      // id -> Object3D
const partMeshes = new Map();     // id -> Mesh[] (own geometry only, excluding child part nodes)
const partHidden = new Map();     // id -> boolean
const partRows = new Map();       // id -> HTMLElement
const hotspotEls = new Map();     // id -> HTMLElement
const partLocalCenters = new Map(); // id -> THREE.Vector3 (local bounding box center)
const partOriginalEmissive = new WeakMap(); // Mesh -> { color, intensity }

// Smooth camera tween
let camTween = null;

function tweenCamera(pos, target, durationMs = 650) {
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...target),
    startTime: performance.now(),
    duration: durationMs,
  };
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Build sidebar list & hotspots
PARTS_DATA.forEach((part) => {
  partHidden.set(part.id, false);

  // Sidebar row
  const row = document.createElement("div");
  row.className = "part-row";
  row.setAttribute("role", "listitem");
  row.innerHTML = `
    <span class="part-num">${part.num}</span>
    <span class="part-meta">
      <span class="part-name">${part.title}</span>
      <span class="part-sub">${part.short}</span>
    </span>
    <button class="btn-eye" type="button" title="Skrýt / zobrazit díl" aria-label="Přepnout viditelnost dílu ${part.title}">👁</button>
  `;
  row.addEventListener("click", (e) => {
    if (e.target.closest(".btn-eye")) return;
    selectPart(part.id, true);
  });
  row.querySelector(".btn-eye").addEventListener("click", (e) => {
    e.stopPropagation();
    togglePartVisibility(part.id);
  });
  partsListEl.appendChild(row);
  partRows.set(part.id, row);

  // 3D Hotspot pin
  const hs = document.createElement("button");
  hs.type = "button";
  hs.className = "hotspot";
  hs.innerHTML = `
    <span class="hotspot-dot">${part.num}</span>
    <span class="hotspot-label">${part.title}</span>
  `;
  hs.addEventListener("click", (e) => {
    e.stopPropagation();
    selectPart(part.id, true);
  });
  hotspotsLayer.appendChild(hs);
  hotspotEls.set(part.id, hs);
});

function setMaterialHighlight(mesh, highlighted) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  mats.forEach((mat) => {
    if (!mat || !("emissive" in mat)) return;
    if (!partOriginalEmissive.has(mat)) {
      partOriginalEmissive.set(mat, {
        color: mat.emissive.clone(),
        intensity: mat.emissiveIntensity ?? 1,
      });
    }
    const orig = partOriginalEmissive.get(mat);
    if (highlighted) {
      mat.emissive.set(0x2563eb);
      mat.emissiveIntensity = Math.max(orig.intensity, 0.35);
    } else {
      mat.emissive.copy(orig.color);
      mat.emissiveIntensity = orig.intensity;
    }
  });
}

function updateHighlights() {
  PARTS_DATA.forEach((part) => {
    const isActive = part.id === selectedPartId;
    const meshes = partMeshes.get(part.id) || [];
    meshes.forEach((m) => setMaterialHighlight(m, isActive));
    partRows.get(part.id)?.classList.toggle("active", isActive);
    hotspotEls.get(part.id)?.classList.toggle("active", isActive);
  });
}

function getPartWorldCenter(partId, targetVec = new THREE.Vector3()) {
  const node = partNodes.get(partId);
  const localCenter = partLocalCenters.get(partId);
  if (!node || !localCenter) return null;
  targetVec.copy(localCenter).applyMatrix4(node.matrixWorld);
  return targetVec;
}

function selectPart(partId, openSidebarOnMobile = false) {
  selectedPartId = partId;
  const part = PARTS_DATA.find((p) => p.id === partId);
  if (!part) return;

  detailIndexEl.textContent = String(part.num);
  detailCategoryEl.textContent = part.category;
  detailTitleEl.textContent = part.title;
  detailDescEl.textContent = part.desc;
  detailSpecsEl.innerHTML = part.specs.map((s) => `<li>${s}</li>`).join("");
  detailActionsEl.classList.remove("hidden");

  const isHidden = partHidden.get(part.id);
  btnTogglePart.textContent = isHidden ? "Zobrazit díl" : "Skrýt díl";

  if (openSidebarOnMobile && window.innerWidth <= 900) {
    sidebar.classList.remove("collapsed");
  }

  updateHighlights();
}

function focusSelectedPart() {
  if (!selectedPartId) return;
  const center = getPartWorldCenter(selectedPartId);
  if (!center) return;
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.lengthSq() < 0.0001) dir.set(0.6, 0.4, 0.7).normalize();
  const dist = selectedPartId === "SoC_And_RF_Chips" || selectedPartId === "IO_Panel_Ports" ? 0.16 : 0.21;
  tweenCamera(
    [center.x + dir.x * dist, center.y + dir.y * dist, center.z + dir.z * dist],
    [center.x, center.y, center.z],
    580
  );
}

function togglePartVisibility(partId) {
  const node = partNodes.get(partId);
  if (!node) return;
  const nextHidden = !partHidden.get(partId);
  partHidden.set(partId, nextHidden);

  // Only toggle this part's own meshes so hiding PCB_Mainboard does not unexpectedly vanish children
  const ownMeshes = partMeshes.get(partId) || [];
  ownMeshes.forEach((m) => {
    m.visible = !nextHidden;
  });

  const row = partRows.get(partId);
  row?.classList.toggle("dimmed", nextHidden);
  const eyeBtn = row?.querySelector(".btn-eye");
  if (eyeBtn) eyeBtn.textContent = nextHidden ? "🚫" : "👁";

  hotspotEls.get(partId)?.classList.toggle("dimmed", nextHidden);

  if (selectedPartId === partId) {
    btnTogglePart.textContent = nextHidden ? "Zobrazit díl" : "Skrýt díl";
  }
}

function showAllParts() {
  PARTS_DATA.forEach((part) => {
    partHidden.set(part.id, false);
    const ownMeshes = partMeshes.get(part.id) || [];
    ownMeshes.forEach((m) => {
      m.visible = true;
    });
    const row = partRows.get(part.id);
    row?.classList.remove("dimmed");
    const eyeBtn = row?.querySelector(".btn-eye");
    if (eyeBtn) eyeBtn.textContent = "👁";
    hotspotEls.get(part.id)?.classList.remove("dimmed");
  });
  if (selectedPartId) {
    btnTogglePart.textContent = "Skrýt díl";
  }
}

function applyExplode(value01, syncSlider = true) {
  explodeProgress = THREE.MathUtils.clamp(value01, 0, 1);
  if (mixer && animActions.length > 0) {
    const t = THREE.MathUtils.lerp(ANIM_START, ANIM_END, explodeProgress);
    for (const action of animActions) {
      const clipDuration = action.getClip().duration;
      action.enabled = true;
      action.paused = true;
      action.time = THREE.MathUtils.clamp(t, 0, Math.max(0, clipDuration - 1e-4));
    }
    mixer.update(0);
    if (rootModel) {
      rootModel.updateMatrixWorld(true);
    }
  }
  // Keep studio shadow floor neatly beneath Stand_Base in both assembled and exploded states
  const floorY = THREE.MathUtils.lerp(-0.001, -0.032, explodeProgress);
  floorMesh.position.y = floorY;
  gridHelper.position.y = floorY - 0.0005;

  const pct = Math.round(explodeProgress * 100);
  if (syncSlider && !isScrubbingSlider) {
    explodeSlider.value = String(pct);
  }
  explodeValue.textContent = `${pct} %`;
}

// Collect only meshes directly belonging to a named part node (not nested child part nodes)
function collectOwnMeshes(node, allPartIds) {
  const result = [];
  if (node.isMesh) {
    result.push(node);
  }
  node.children.forEach((child) => {
    if (allPartIds.has(child.name)) return;
    result.push(...collectOwnMeshes(child, allPartIds));
  });
  return result;
}

// Compute local bounding box center for a part's own geometry
function computeLocalCenter(node, meshes) {
  const box = new THREE.Box3();
  const invRoot = new THREE.Matrix4().copy(node.matrixWorld).invert();
  const relMat = new THREE.Matrix4();

  meshes.forEach((m) => {
    m.geometry.computeBoundingBox();
    const gBox = m.geometry.boundingBox;
    if (!gBox) return;
    relMat.multiplyMatrices(invRoot, m.matrixWorld);
    const transformed = gBox.clone().applyMatrix4(relMat);
    box.union(transformed);
  });

  const center = new THREE.Vector3();
  box.getCenter(center);
  return center;
}

// Load GLB
const loader = new GLTFLoader();
loader.load(
  GLB_URL,
  (gltf) => {
    rootModel = gltf.scene;
    scene.add(rootModel);

    // Ensure proper shadows & artifact-free transparent polycarbonate on mobile/desktop WebGL
    rootModel.traverse((obj) => {
      if (obj.isMesh) {
        let isClearStand = false;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.map) m.map.anisotropy = renderer.capabilities.getMaxAnisotropy();

          // Fix iOS/WebGL KHR_materials_transmission speckles & milky artifacts on clear polycarbonate stand
          if (m.name === "Mat_Clear_Polycarbonate" || (m.transmission && m.transmission > 0.7)) {
            isClearStand = true;
            m.transmission = 0;
            m.transparent = true;
            m.opacity = 0.28;
            m.color.setHex(0xd6e4f2);
            m.roughness = 0.12;
            m.metalness = 0.08;
            m.ior = 1.58;
            m.clearcoat = 1.0;
            m.clearcoatRoughness = 0.06;
            m.envMapIntensity = 1.65;
            m.depthWrite = false;
            m.polygonOffset = true;
            m.polygonOffsetFactor = 1;
            m.polygonOffsetUnits = 1;
            m.needsUpdate = true;
          } else if (m.name === "Mat_LED_LightPipe" || (m.transmission && m.transmission > 0)) {
            m.transmission = 0;
            m.transparent = true;
            m.opacity = 0.55;
            m.roughness = 0.16;
            m.clearcoat = 0.8;
            m.needsUpdate = true;
          }
        });

        obj.castShadow = !isClearStand;
        obj.receiveShadow = !isClearStand;
        if (isClearStand) {
          obj.renderOrder = 2;
        }
      }
    });

    // Map part nodes
    const allPartIds = new Set(PARTS_DATA.map((p) => p.id));
    rootModel.updateMatrixWorld(true);

    PARTS_DATA.forEach((part) => {
      const node = rootModel.getObjectByName(part.id);
      if (node) {
        partNodes.set(part.id, node);
        const ownMeshes = collectOwnMeshes(node, allPartIds);
        partMeshes.set(part.id, ownMeshes);
        ownMeshes.forEach((m) => {
          m.userData.partId = part.id;
        });
        partLocalCenters.set(part.id, computeLocalCenter(node, ownMeshes));
      }
    });

    // Setup animation mixer for deterministic scrubbing across Frame 1–40
    if (gltf.animations && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(rootModel);
      animActions = gltf.animations.map((clip) => {
        const action = mixer.clipAction(clip);
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.enabled = true;
        action.paused = true;
        action.play();
        return action;
      });
    }

    applyExplode(1.0);
    selectPart("SoC_And_RF_Chips", false);
    loadingOverlay.classList.add("done");
  },
  (xhr) => {
    if (xhr.total > 0) {
      const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
      progressFill.style.width = `${pct}%`;
      progressText.textContent = `${pct} %`;
    } else {
      progressText.textContent = `${(xhr.loaded / 1024 / 1024).toFixed(1)} MB`;
    }
  },
  (err) => {
    console.error("GLB load error:", err);
    document.querySelector(".loader-title").textContent = "Nepodařilo se načíst 3D model";
    progressText.textContent = "Zkontrolujte připojení nebo soubor assets/mikrotik_hap_ax2_v2.glb";
  }
);

// Raycasting click to select 3D part
const raycaster = new THREE.Raycaster();
const pointerDown = { x: 0, y: 0 };

canvas.addEventListener("pointerdown", (e) => {
  pointerDown.x = e.clientX;
  pointerDown.y = e.clientY;
  camTween = null;
});

canvas.addEventListener("pointerup", (e) => {
  const dx = e.clientX - pointerDown.x;
  const dy = e.clientY - pointerDown.y;
  if (dx * dx + dy * dy > 25 || !rootModel) return;

  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    -((e.clientY - rect.top) / rect.height) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(rootModel.children, true).filter((h) => h.object.visible);
  if (hits.length > 0 && hits[0].object.userData.partId) {
    selectPart(hits[0].object.userData.partId, true);
  }
});

canvas.addEventListener("dblclick", () => {
  const iso = getAdjustedPreset(CAMERA_PRESETS.iso);
  tweenCamera(iso.pos, iso.target);
});

// Touch-safe Explode Slider Events
function handleSliderScrub() {
  const v = THREE.MathUtils.clamp(Number(explodeSlider.value) / 100, 0, 1);
  targetExplode = v;
  applyExplode(v, false);
}

explodeSlider.addEventListener("pointerdown", () => {
  isScrubbingSlider = true;
});
explodeSlider.addEventListener("touchstart", () => {
  isScrubbingSlider = true;
}, { passive: true });

function endSliderScrub() {
  isScrubbingSlider = false;
  handleSliderScrub();
}
explodeSlider.addEventListener("pointerup", endSliderScrub);
explodeSlider.addEventListener("pointercancel", endSliderScrub);
explodeSlider.addEventListener("touchend", endSliderScrub, { passive: true });
explodeSlider.addEventListener("input", handleSliderScrub);
explodeSlider.addEventListener("change", endSliderScrub);

btnAssembled.addEventListener("click", () => {
  isScrubbingSlider = false;
  targetExplode = 0.0;
});

btnExploded.addEventListener("click", () => {
  isScrubbingSlider = false;
  targetExplode = 1.0;
});

btnLabels.addEventListener("click", () => {
  labelsVisible = !labelsVisible;
  hotspotsLayer.classList.toggle("hidden", !labelsVisible);
  btnLabels.classList.toggle("active", labelsVisible);
  btnLabels.setAttribute("aria-pressed", String(labelsVisible));
});

btnAutorotate.addEventListener("click", () => {
  controls.autoRotate = !controls.autoRotate;
  btnAutorotate.classList.toggle("active", controls.autoRotate);
  btnAutorotate.setAttribute("aria-pressed", String(controls.autoRotate));
});

btnReset.addEventListener("click", () => {
  showAllParts();
  isScrubbingSlider = false;
  targetExplode = 1.0;
  camButtons.forEach((b) => b.classList.toggle("active", b.dataset.cam === "iso"));
  const iso = getAdjustedPreset(CAMERA_PRESETS.iso);
  tweenCamera(iso.pos, iso.target);
});

camButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const rawPreset = CAMERA_PRESETS[btn.dataset.cam];
    if (!rawPreset) return;
    const preset = getAdjustedPreset(rawPreset);
    camButtons.forEach((b) => b.classList.toggle("active", b === btn));
    tweenCamera(preset.pos, preset.target);
  });
});

btnFocusPart.addEventListener("click", () => {
  focusSelectedPart();
  if (window.innerWidth <= 900) {
    sidebar.classList.add("collapsed");
  }
});
btnTogglePart.addEventListener("click", () => {
  if (selectedPartId) togglePartVisibility(selectedPartId);
});
btnShowAll.addEventListener("click", showAllParts);

btnSidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
});

if (btnSidebarClose) {
  btnSidebarClose.addEventListener("click", () => {
    sidebar.classList.add("collapsed");
  });
}

// Gallery modal
function openGallery() {
  galleryModal.classList.remove("hidden");
}

function closeGallery() {
  galleryModal.classList.add("hidden");
  const vid = galleryModal.querySelector("video");
  if (vid) vid.pause();
}

btnGallery.addEventListener("click", openGallery);
btnGalleryClose.addEventListener("click", closeGallery);
galleryBackdrop.addEventListener("click", closeGallery);

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    tabButtons.forEach((b) => b.classList.toggle("active", b === btn));
    tabPanels.forEach((p) => p.classList.toggle("active", p.dataset.panel === tab));
    const vid = galleryModal.querySelector("video");
    if (vid && tab !== "video") vid.pause();
  });
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeGallery();
});

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Render Loop & 3D Hotspot Projection
const tempVec = new THREE.Vector3();

function updateHotspots() {
  if (!labelsVisible || !rootModel) return;
  const w = window.innerWidth;
  const h = window.innerHeight;

  PARTS_DATA.forEach((part) => {
    const el = hotspotEls.get(part.id);
    if (!el) return;
    const center = getPartWorldCenter(part.id, tempVec);
    if (!center) {
      el.style.display = "none";
      return;
    }

    center.project(camera);
    const inFront = center.z >= -1 && center.z <= 1;
    if (!inFront) {
      el.style.display = "none";
      return;
    }

    const x = (center.x * 0.5 + 0.5) * w;
    const y = (-center.y * 0.5 + 0.5) * h;
    el.style.display = "inline-flex";
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
  });
}

function animate(now) {
  requestAnimationFrame(animate);

  // Smooth explode/assemble interpolation when clicking presets
  if (!isScrubbingSlider) {
    const diff = targetExplode - explodeProgress;
    if (Math.abs(diff) > 0.0015) {
      applyExplode(THREE.MathUtils.lerp(explodeProgress, targetExplode, 0.16), true);
    } else if (diff !== 0) {
      applyExplode(targetExplode, true);
    }
  }

  // Smooth camera preset transition
  if (camTween) {
    const t = Math.min(1, (now - camTween.startTime) / camTween.duration);
    const k = easeOutCubic(t);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, k);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, k);
    if (t >= 1) camTween = null;
  }

  controls.update();
  renderer.render(scene, camera);
  updateHotspots();
}

requestAnimationFrame(animate);
