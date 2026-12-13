import { furnish } from './interior.js';
import * as THREE from '../vendor/three/build/three.module.js';
import { OrbitControls } from '../vendor/three/addons/controls/OrbitControls.js';
import { ROOMS, HOTSPOTS } from './catalog.js';
import {
  createWoodFloorTexture,
  createPlasterWallTexture,
  createMarbleCounterTexture,
  createTileTexture,
  createWovenMatTexture,
  createPatternRugTexture,
  createAnalogClockTexture,
  createDementiaCalendarClockTexture,
  createToiletSignTexture,
  createNostalgiaPhotoTexture,
  createTvScreenTexture,
  createCabinetLabelTexture,
  createWardrobeLabelTexture,
  createPillboxScreenTexture,
  createInductionTopTexture,
  createGlowSpriteTexture,
  createPhotoPhoneTexture,
  createFridgeBoardTexture,
  createSwitchPlateTexture
} from './textures.js';

export class DementiaHomeScene {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.state = {
      perspective: 'elder', // 'elder' | 'overview'
      lighting: 'day',      // 'day' | 'sundowning' | 'night'
      dementiaSim: false,
      currentRoom: 'living',
      selectedHotspotId: null,
      resolved: new Set()
    };

    this.morphTargets = {};
    this.morphProgress = {};
    this.clickableMeshes = [];
    this.walkableFloorMeshes = [];
    this.cutawayWallGroups = [];
    this.colliders = [];
    this.pinElements = new Map();
    this.keysPressed = new Set();

    // First-person VR look & walk state
    this.vrLook = { yaw: Math.PI / 2, pitch: -0.05 };
    this.walkTarget = null;
    this.walkBobPhase = 0;
    this.prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.cutawayProgress = 0; // 0 = full walls (elder), 1 = cutaway (overview)

    // Camera flight tween
    this.flight = null;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.lightState = {
      ambientIntensity: 0.78,
      sunIntensity: 2.05,
      sunColor: new THREE.Color('#fff4e0'),
      bgColor: new THREE.Color('#eae5dc')
    };

    this._initRenderer();
    this._initScene();
    this._initEnvironment();
    this._initLights();
    this._buildApartment();
    this._buildVRReticle();
    this._buildHotspotObjects();
    furnish(this);
    this._initControls();
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this._bindEvents();

    this.resize();
    this.flyToRoom('living', true);
    window.__ready = true;
    this._animate();
  }

  _initRenderer() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#eae5dc');
    this.scene.fog = new THREE.Fog('#eae5dc', 20, 48);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(66, w / h, 0.08, 90);
    this.camera.rotation.order = 'YXZ';

    HOTSPOTS.forEach((h) => {
      this.morphProgress[h.id] = 0;
    });
  }

  _initEnvironment() {
    // Lightweight procedural room environment map for realistic chrome, glass & ceramic reflections
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color('#efeae0');
      const lightBox = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.2, 10),
        new THREE.MeshBasicMaterial({ color: '#fff8ea' })
      );
      lightBox.position.y = 4;
      envScene.add(lightBox);
      const warmWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 6, 10),
        new THREE.MeshBasicMaterial({ color: '#e6d8c3' })
      );
      warmWall.position.x = -5;
      envScene.add(warmWall);
      this.scene.environmentIntensity = 0.46;
      this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
    } catch {
      // Fallback safely if PMREM not supported
    }
  }

  _initLights() {
    this.hemiLight = new THREE.HemisphereLight('#fffaf0', '#b5a895', 0.8);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff4e0', 1.35);
    this.sunLight.position.set(-12, 6, 3);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 36;
    const d = 10.5;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00055;
    this.sunLight.shadow.normalBias = 0.015;
    this.windowLight = new THREE.PointLight('#fff7e4', 4.5, 6, 1.6);
    this.windowLight.position.set(-6.65,1.95,-1.7);
    this.scene.add(this.windowLight);
    this.scene.add(this.sunLight);

    this.livingLight = new THREE.PointLight('#fff1d6', 0.58, 10, 1.4);
    this.livingLight.position.set(-3.6, 2.65, -1.6);
    this.scene.add(this.livingLight);

    this.kitchenLight = new THREE.PointLight('#fff7eb', 0.58, 9, 1.4);
    this.kitchenLight.position.set(3.5, 2.65, -2.2);
    this.scene.add(this.kitchenLight);

    this.bathLight = new THREE.PointLight('#eef6fa', 0.72, 7, 1.4);
    this.bathLight.position.set(5.1, 2.65, 2.8);
    this.scene.add(this.bathLight);

    this.bedLight = new THREE.PointLight('#ffe8c8', 0.48, 7, 1.5);
    this.bedLight.position.set(1.2, 2.65, 3.2);
    this.scene.add(this.bedLight);
  }

  _initControls() {
    this.overviewControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.overviewControls.enableDamping = true;
    this.overviewControls.dampingFactor = 0.08;
    this.overviewControls.enableZoom = true;
    this.overviewControls.enablePan = true;
    this.overviewControls.minDistance = 6;
    this.overviewControls.maxDistance = 40;
    this.overviewControls.minPolarAngle = Math.PI * 0.1;
    this.overviewControls.maxPolarAngle = Math.PI * 0.45;
    this.overviewControls.enabled = false;
  }

  _box(w, h, d, mat, x, y, z, shadow = true, parent = this.scene) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  _addCollider(minX, maxX, minZ, maxZ) {
    this.colliders.push({ minX, maxX, minZ, maxZ });
  }

  _addCutawayWall(w, h, d, mat, x, z, addCollider = true) {
    // Pivot at Y = 0 so scaling Y animates cleanly down into a low architectural cutaway
    const pivot = new THREE.Group();
    pivot.position.set(x, 0, z);
    const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    wallMesh.position.y = h / 2;
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    pivot.add(wallMesh);
    this.scene.add(pivot);
    this.cutawayWallGroups.push(pivot);

    if (addCollider) {
      this._addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    }
    return pivot;
  }

  _buildApartment() {
    const woodTex = createWoodFloorTexture();
    const plasterTex = createPlasterWallTexture();
    const marbleTex = createMarbleCounterTexture();
    this.glossyTileTex = createTileTexture(false);
    this.matteTileTex = createTileTexture(true);

    const floorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.68, metalness: 0.05 });
    const wallMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.9, metalness: 0.0 });
    const baseboardMat = new THREE.MeshStandardMaterial({ color: '#dcd2c2', roughness: 0.65 });
    const cabinetMat = new THREE.MeshStandardMaterial({ color: '#e5dfd3', roughness: 0.45 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3f2b', roughness: 0.62 });
    const oakMat = new THREE.MeshStandardMaterial({ color: '#b5885a', roughness: 0.65 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#728378', roughness: 0.88 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: '#d8b48a', roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e4e8ec', metalness: 0.92, roughness: 0.12 });
    const ceramicMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.18, metalness: 0.05 });

    // Ground exterior base
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshStandardMaterial({ color: '#d8d1c5', roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Main apartment wooden floor (14m x 10m)
    const mainFloor = this._box(14.2, 0.1, 10.2, floorMat, 0, -0.05, 0, false);
    this.walkableFloorMeshes.push(mainFloor);

    // Bathroom floor (X: 3.1 to 7.0, Z: 0.5 to 5.0)
    this.bathFloorMat = new THREE.MeshStandardMaterial({
      map: this.glossyTileTex,
      roughness: 0.08,
      metalness: 0.24
    });
    const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.02, 4.5), this.bathFloorMat);
    bathFloor.position.set(5.05, 0.005, 2.75);
    bathFloor.receiveShadow = true;
    this.scene.add(bathFloor);
    this.walkableFloorMeshes.push(bathFloor);

    const wh = 2.8;
    // Outer Walls
    // North wall (Z = -5) stays full height to anchor clock, TV, kitchen cabinets
    this._box(14.2, wh, 0.18, wallMat, 0, wh / 2, -5.0);
    this._addCollider(-7.1, 7.1, -5.1, -4.9);

    // South wall (Z = 5) -> Cutaway in overview!
    this._addCutawayWall(14.2, wh, 0.18, wallMat, 0, 5.0, true);

    // East wall (X = 7)
    this._box(0.18, wh, 10.0, wallMat, 7.0, wh / 2, 0);
    this._addCollider(6.9, 7.1, -5.0, 5.0);

    // West wall (X = -7) with Living window & Entryway door
    this._box(0.18, wh, 1.8, wallMat, -7.0, wh / 2, -4.1);
    this._box(0.18, 0.85, 2.8, wallMat, -7.0, 0.425, -1.8);
    this._box(0.18, 0.55, 2.8, wallMat, -7.0, 2.525, -1.8);
    this._box(0.18, wh, 3.3, wallMat, -7.0, wh / 2, 1.25);
    this._box(0.18, 0.55, 1.4, wallMat, -7.0, 2.525, 3.6);
    this._box(0.18, wh, 0.7, wallMat, -7.0, wh / 2, 4.65);
    this._addCollider(-7.1, -6.9, -5.0, 5.0);

    // Interior partition walls (cutaway in overview for clear full-house visibility!)
    // Bathroom West Wall (X = 3.1, doorway Z: 2.0 to 3.1 is passable!)
    this._addCutawayWall(0.14, wh, 1.5, wallMat, 3.1, 1.25, true);
    this._addCutawayWall(0.14, wh, 1.9, wallMat, 3.1, 4.05, true);
    this._addCutawayWall(0.14, 0.65, 1.1, wallMat, 3.1, 2.55, false); // lintel, no collider

    // Bathroom North Wall (Z = 0.5, X: 3.1 to 7.0)
    this._addCutawayWall(3.9, wh, 0.14, wallMat, 5.05, 0.5, true);

    // Bedroom / Entryway divider partial wall (X = -2.0, Z: 2.6 to 5.0)
    this._addCutawayWall(0.14, wh, 2.4, wallMat, -2.0, 3.8, true);

    // Living / Kitchen partial divider (X = 0.2, Z: -5.0 to -3.6)
    this._addCutawayWall(0.16, wh, 1.4, wallMat, 0.2, -4.3, true);

    // Architectural Baseboards (North & East walls)
    this._box(13.8, 0.09, 0.03, baseboardMat, 0, 0.045, -4.89, false);
    this._box(0.03, 0.09, 9.8, baseboardMat, 6.89, 0.045, 0, false);

    // Living Room Window Frame, Mullions & Garden Backdrop
    const winGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 1.4),
      new THREE.MeshPhysicalMaterial({ color: '#d9eff7', transparent: true, opacity: 0.3, roughness: 0.05 })
    );
    winGlass.rotation.y = Math.PI / 2;
    winGlass.position.set(-6.98, 1.55, -1.8);
    this.scene.add(winGlass);
    this._box(0.06, 1.42, 0.06, ceramicMat, -6.96, 1.55, -1.8, false);
    this._box(0.06, 0.06, 2.8, ceramicMat, -6.96, 0.88, -1.8, false);
    this._box(0.06, 0.06, 2.8, ceramicMat, -6.96, 2.22, -1.8, false);

    // ---------------- ENTRYWAY DETAILS ----------------
    // Shoe bench with cushion
    this._box(1.15, 0.44, 0.44, oakMat, -4.8, 0.22, 4.7);
    this._box(1.1, 0.06, 0.4, pillowMat, -4.8, 0.47, 4.7);
    this._addCollider(-5.4, -4.2, 4.45, 4.95);

    // ---------------- LIVING ROOM DETAILS ----------------
    // Cushioned Sofa + Pillows + Blanket
    this._box(2.5, 0.38, 0.94, sofaMat, -4.2, 0.19, -3.7);
    this._box(2.5, 0.56, 0.22, sofaMat, -4.2, 0.62, -4.06);
    this._box(0.22, 0.4, 0.94, sofaMat, -5.34, 0.5, -3.7);
    this._box(0.22, 0.4, 0.94, sofaMat, -3.06, 0.5, -3.7);
    this._box(0.45, 0.36, 0.14, pillowMat, -4.85, 0.54, -3.86);
    this._box(0.45, 0.36, 0.14, pillowMat, -3.55, 0.54, -3.86);
    this._addCollider(-5.5, -2.9, -4.25, -3.2);

    // Side Table (holds Smart Speaker & Smart Pillbox)
    this._box(0.55, 0.58, 0.55, darkWoodMat, -5.85, 0.29, -3.75);
    this._addCollider(-6.15, -5.55, -4.05, -3.45);

    // Coffee Table
    this._box(1.35, 0.06, 0.78, oakMat, -3.6, 0.42, -1.6);
    [[-4.18, -1.92], [-3.02, -1.92], [-4.18, -1.28], [-3.02, -1.28]].forEach(([lx, lz]) => {
      this._box(0.06, 0.4, 0.06, darkWoodMat, lx, 0.2, lz);
    });
    this._addCollider(-4.3, -2.9, -2.0, -1.2);

    // TV Console & Flat-screen TV (facing sofa, along Z = 0.2? No, place against East living divider or South-west)
    // Place TV console along Living/Bedroom open zone or West wall? Let's place a walnut console at (-1.1, -3.7) facing West
    this._box(0.45, 0.48, 1.8, darkWoodMat, -0.8, 0.24, -3.5);
    this._box(0.06, 0.78, 1.38, new THREE.MeshStandardMaterial({ color: '#1b1e23', roughness: 0.3 }), -0.8, 0.92, -3.5);
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.72),
      new THREE.MeshStandardMaterial({ map: createTvScreenTexture(), emissive: '#ffffff', emissiveMap: createTvScreenTexture(), emissiveIntensity: 0.28 })
    );
    tvScreen.rotation.y = -Math.PI / 2;
    tvScreen.position.set(-0.835, 0.92, -3.5);
    this.scene.add(tvScreen);
    this.morphTargets['quiet-talk'] = { tvScreen };
    this._addCollider(-1.05, -0.55, -4.4, -2.6);

    // Potted Indoor Plant in Living Room corner
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 16), ceramicMat);
    pot.position.set(-6.45, 0.18, -4.45);
    pot.castShadow = true;
    this.scene.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: '#3b6b4c', roughness: 0.65 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), leafMat);
      leaf.scale.set(1.2, 0.35, 0.8);
      leaf.position.set(-6.45 + Math.cos(a) * 0.22, 0.56 + (i % 2) * 0.18, -4.45 + Math.sin(a) * 0.22);
      leaf.rotation.y = a;
      this.scene.add(leaf);
    }

    // ---------------- KITCHEN & DINING DETAILS ----------------
    // Lower Cabinets + Marble Countertop
    this._box(4.6, 0.88, 0.85, cabinetMat, 4.5, 0.44, -4.45);
    this._box(4.65, 0.05, 0.9, new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.25 }), 4.5, 0.9, -4.45);
    this._addCollider(2.15, 6.85, -4.95, -3.95);

    // Stainless Range Hood above stove
    this._box(0.95, 0.22, 0.55, chromeMat, 4.2, 2.05, -4.55);
    this._box(0.32, 0.65, 0.3, chromeMat, 4.2, 2.48, -4.68);

    // Double-door Refrigerator (East end of kitchen)
    this._box(0.85, 2.05, 0.82, new THREE.MeshStandardMaterial({ color: '#d0d5db', metalness: 0.45, roughness: 0.3 }), 6.45, 1.025, -3.45);
    this._box(0.02, 0.65, 0.04, chromeMat, 6.02, 1.25, -3.2);
    this._addCollider(6.0, 6.9, -3.9, -3.0);

    // Sink & Chrome Goose-neck Faucet
    this._box(0.75, 0.06, 0.5, new THREE.MeshStandardMaterial({ color: '#bfc7cc', metalness: 0.7, roughness: 0.25 }), 2.9, 0.91, -4.42);
    this._box(0.04, 0.28, 0.04, chromeMat, 2.9, 1.06, -4.72);
    this._box(0.04, 0.04, 0.18, chromeMat, 2.9, 1.19, -4.64);

    // Dining Table & 4 Chairs
    this._box(1.55, 0.06, 1.0, oakMat, 2.4, 0.76, -1.6);
    [[1.72, -2.0], [3.08, -2.0], [1.72, -1.2], [3.08, -1.2]].forEach(([lx, lz]) => {
      this._box(0.06, 0.74, 0.06, darkWoodMat, lx, 0.37, lz);
    });
    const chairFinish=oakMat.clone();
    this.morphTargets['chair-outline'] = {chairFinish, original:chairFinish.color.clone(), chosen:new THREE.Color('#124b48')};
    // 2 visible chairs
    this._box(0.46, 0.05, 0.46, chairFinish, 1.48, 0.44, -1.6);
    this._box(0.06, 0.5, 0.46, chairFinish, 1.28, 0.7, -1.6);
    this._box(0.46, 0.05, 0.46, chairFinish, 3.32, 0.44, -1.6);
    this._box(0.06, 0.5, 0.46, chairFinish, 3.52, 0.7, -1.6);
    this._addCollider(1.25, 3.55, -2.15, -1.05);

    // ---------------- BATHROOM DETAILS ----------------
    // Vanity, Basin & Chrome Faucet
    this._box(0.65, 0.82, 1.15, cabinetMat, 6.55, 0.41, 2.0);
    this._box(0.48, 0.14, 0.56, ceramicMat, 6.52, 0.88, 2.0);
    this._addCollider(6.2, 6.95, 1.4, 2.6);

    // Toilet Base & Tank
    this._box(0.44, 0.38, 0.55, ceramicMat, 5.5, 0.19, 3.85);
    this._box(0.46, 0.55, 0.22, ceramicMat, 5.5, 0.65, 4.18);
    this._addCollider(5.2, 5.8, 3.5, 4.4);

    // Frameless Glass Shower Enclosure (Northeast bathroom corner X: 3.4 to 5.0, Z: 0.65 to 1.65)
    const showerGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 2.1, 1.25),
      new THREE.MeshPhysicalMaterial({ color: '#d9eff5', transparent: true, opacity: 0.28, roughness: 0.08 })
    );
    showerGlass.position.set(5.15, 1.05, 1.2);
    this.scene.add(showerGlass);
    // Chrome Rainfall Showerhead
    this._box(0.04, 0.9, 0.04, chromeMat, 4.2, 1.75, 0.64);
    this._box(0.24, 0.03, 0.24, chromeMat, 4.2, 2.18, 0.82);

    // ---------------- BEDROOM DETAILS ----------------
    // Bed Frame, Upholstered Headboard, Layered Duvet & 2 Pillows
    this._box(1.9, 0.3, 2.15, darkWoodMat, 1.3, 0.15, 3.75);
    this._box(2.0, 1.08, 0.14, new THREE.MeshStandardMaterial({ color: '#6b6258', roughness: 0.85 }), 1.3, 0.54, 4.82);
    this._box(0.65, 0.12, 0.38, ceramicMat, 0.92, 0.58, 4.48);
    this._box(0.65, 0.12, 0.38, ceramicMat, 1.68, 0.58, 4.48);
    this._addCollider(0.3, 2.3, 2.65, 4.9);

    // Nightstand & Glowing Table Lamp
    this._box(0.52, 0.52, 0.46, oakMat, 0.02, 0.26, 4.55);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: '#f5ebd6', emissive: '#ffcf7d', emissiveIntensity: 0.35 })
    );
    lampShade.position.set(0.02, 0.72, 4.55);
    this.scene.add(lampShade);
  }

  _buildVRReticle() {
    // Glowing floor reticle for Matterport-style Click-on-Floor walking
    const group = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.27, 32),
      new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    outer.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.09, 24),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    inner.rotation.x = -Math.PI / 2;
    group.add(outer, inner);
    group.position.y = 0.025;
    group.visible = false;
    this.scene.add(group);
    this.vrReticle = group;
  }

  _buildHotspotObjects() {
    const markClickable = (obj, id) => {
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.hotspotId = id;
          this.clickableMeshes.push(child);
        }
      });
    };

    markClickable(this.morphTargets['quiet-talk'].tvScreen,'quiet-talk');
    for(const obj of this.scene.children){
      if(obj.material===this.morphTargets['chair-outline'].chairFinish) markClickable(obj,'chair-outline');
    }
    // Signs are drawn locally, including their pictograms, so no font icons are required.
    for (const id of ['door-note','wash-cue']){
      const door = id==='door-note';
      const c=document.createElement('canvas');
      c.width=512; c.height=384;
      const g=c.getContext('2d');
      g.fillStyle='#174f49'; g.fillRect(0,0,512,384);
      g.fillStyle='#fffaf0'; g.fillRect(10,10,492,364);
      g.fillStyle=g.strokeStyle='#153e39';g.textAlign='center';g.lineWidth=13;g.lineCap='round';
      g.font='bold 80px "Microsoft JhengHei",sans-serif';
      g.fillText(door?'鑰匙 錢包':'記得洗手',256,325);
      if(door){
        g.beginPath();g.arc(115,96,39,0,Math.PI*2);g.stroke();
        g.stroke(new Path2D('M142 126l69 69m-41-41 17-17m4 39 16-16M291 85h137v100H291zM296 85l106-30v30M428 118h-46v35h46'));
      }else{
        g.stroke(new Path2D('M126 160V91h72q34-35 68 0h58q36 0 36 48h-46v-12H171v33ZM234 76V45m-38 0h76'));
        g.fillStyle='#337797';
        for(const x of [302,337,372]){g.beginPath();g.arc(x,202,11,0,Math.PI*2);g.lineTo(x,168);g.fill()}
      }
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(.4,.30),new THREE.MeshStandardMaterial({map,roughness:.98}));
      sign.position.set(...(door?[-6.837,1.45,3.54]:[6.862,1.34,2.69]));
      sign.rotation.y=door?Math.PI/2:-Math.PI/2;
      this.scene.add(sign);
      this.morphTargets[id]={sign};
      markClickable(sign,id);
    }
    const glowTex = createGlowSpriteTexture();
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e4e8ec', metalness: 0.92, roughness: 0.12 });

    // 1. dark-mat
    const darkMatGroup = new THREE.Group();
    const blackMatMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.035, 0.78),
      new THREE.MeshStandardMaterial({ color: '#111215', roughness: 0.95 })
    );
    blackMatMesh.position.set(-5.5, 0.02, 3.6);
    darkMatGroup.add(blackMatMesh);

    const abyssRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.48, 32),
      new THREE.MeshBasicMaterial({ color: '#050507', transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    abyssRing.rotation.x = -Math.PI / 2;
    abyssRing.position.set(-5.5, 0.042, 3.6);
    darkMatGroup.add(abyssRing);

    const wovenMatMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.008, 0.8),
      new THREE.MeshStandardMaterial({ map: createWovenMatTexture(), roughness: 0.88 })
    );
    wovenMatMesh.position.set(-5.5, 0.004, 3.6);
    wovenMatMesh.scale.set(0.01, 1, 0.01);
    wovenMatMesh.visible = false;
    darkMatGroup.add(wovenMatMesh);
    this.scene.add(darkMatGroup);
    markClickable(darkMatGroup, 'dark-mat');
    this.morphTargets['dark-mat'] = { blackMatMesh, abyssRing, wovenMatMesh };

    // 2. wandering-door
    const doorGroup = new THREE.Group();
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.2, 1.36),
      new THREE.MeshStandardMaterial({ color: '#69462f', roughness: 0.65 })
    );
    doorMesh.position.set(-6.94, 1.1, 3.6);
    doorGroup.add(doorMesh);

    const sensorBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.14, 0.06),
      new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.3 })
    );
    sensorBox.position.set(-6.81, 1.94, 3.03);
    this._box(.047,.165,.035,new THREE.MeshStandardMaterial({color:'#ecede6'}),-.005,0,-.101,false,sensorBox);
    this._box(.006,.034,.025,new THREE.MeshBasicMaterial({color:'#277455'}),.025,.02,0,false,sensorBox);
    sensorBox.scale.setScalar(0.01);
    doorGroup.add(sensorBox);

    const doorSignalRings = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.07, 0.09, 24),
        new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      ring.position.set(-6.776, 1.94, 3.03);
      ring.rotation.y = Math.PI / 2;
      doorGroup.add(ring);
      doorSignalRings.push(ring);
    }

    const gpsUnit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.025, 20),
      new THREE.MeshStandardMaterial({ color: '#2b7a63', roughness: 0.35 })
    );
    gpsUnit.position.set(-4.8, 0.52, 4.65);
    gpsUnit.scale.setScalar(0.01);
    doorGroup.add(gpsUnit);

    const bracelet = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.01, 12, 24),
      new THREE.MeshStandardMaterial({ color: '#d9913b', metalness: 0.4, roughness: 0.3 })
    );
    bracelet.rotation.x = Math.PI / 2;
    bracelet.position.set(-4.6, 0.52, 4.65);
    bracelet.scale.setScalar(0.01);
    doorGroup.add(bracelet);
    this.scene.add(doorGroup);
    markClickable(doorGroup, 'wandering-door');
    this.morphTargets['wandering-door'] = { sensorBox, doorSignalRings, gpsUnit, bracelet };

    // 3. glare-lighting
    const glareGroup = new THREE.Group();
    const glarePatch = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.4),
      new THREE.MeshBasicMaterial({ color: '#fffdf2', transparent: true, opacity: 0.55 })
    );
    glarePatch.rotation.x = -Math.PI / 2;
    glarePatch.position.set(-5.3, 0.012, -1.8);
    glareGroup.add(glarePatch);

    const curtainMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.85, 2.85),
      new THREE.MeshStandardMaterial({ color: '#faf6ee', transparent: true, opacity: 0.82, roughness: 0.9 })
    );
    curtainMesh.position.set(-6.88, 1.55, -3.15);
    curtainMesh.scale.z = 0.12;
    glareGroup.add(curtainMesh);

    const circadianPanel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.52, 0.06, 32),
      new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#cce7ff', emissiveIntensity: 0.15, roughness: 0.3 })
    );
    circadianPanel.position.set(-3.6, 2.75, -1.6);
    glareGroup.add(circadianPanel);

    const photonCount = 24;
    const photonPositions = new Float32Array(photonCount * 3);
    for (let i = 0; i < photonCount; i++) {
      photonPositions[i * 3] = ((i * 37) % 100 - 50) * 0.035;
      photonPositions[i * 3 + 1] = 1.4 + ((i * 53) % 100) * 0.012;
      photonPositions[i * 3 + 2] = ((i * 71) % 100 - 50) * 0.035;
    }
    const photonGeo = new THREE.BufferGeometry();
    photonGeo.setAttribute('position', new THREE.BufferAttribute(photonPositions, 3));
    const photonMat = new THREE.PointsMaterial({ color: '#bfe3ff', map: glowTex, size: 0.14, transparent: true, opacity: 0, depthWrite: false });
    const photons = new THREE.Points(photonGeo, photonMat);
    // Rotate around the light fixture, not the apartment origin.
    photons.position.set(-3.6, 0, -1.6);
    glareGroup.add(photons);
    this.scene.add(glareGroup);
    markClickable(glareGroup, 'glare-lighting');
    this.morphTargets['glare-lighting'] = { glarePatch, curtainMesh, circadianPanel, photons, photonMat };

    // 4. clock-orientation
    const clockGroup = new THREE.Group();
    const analogClock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24),
      new THREE.MeshStandardMaterial({ map: createAnalogClockTexture(), roughness: 0.5 })
    );
    analogClock.rotation.x = Math.PI / 2;
    analogClock.position.set(-4.2, 1.9, -4.88);
    clockGroup.add(analogClock);

    this.clockFaces = Object.fromEntries(['day','sundowning','night'].map(mode=>[mode,createDementiaCalendarClockTexture(mode)]));
    const digitalClock = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.45, 0.04),
      new THREE.MeshStandardMaterial({ map: this.clockFaces.day, emissive: '#ffffff', emissiveMap: this.clockFaces.day, emissiveIntensity: 0.38, roughness: 0.35 })
    );
    digitalClock.position.set(-4.2, 1.9, -4.87);
    digitalClock.scale.setScalar(0.01);
    clockGroup.add(digitalClock);

    const photoFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.32, 0.035),
      new THREE.MeshStandardMaterial({ map: createNostalgiaPhotoTexture(), roughness: 0.5 })
    );
    photoFrame.position.set(-3.4, 1.9, -4.88);
    photoFrame.scale.setScalar(0.01);
    clockGroup.add(photoFrame);
    this.scene.add(clockGroup);
    markClickable(clockGroup, 'clock-orientation');
    this.morphTargets['clock-orientation'] = { analogClock, digitalClock, photoFrame };

    // 5. clutter-rug
    const rugGroup = new THREE.Group();
    const rugMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.025, 1.6),
      new THREE.MeshStandardMaterial({ map: createPatternRugTexture(), roughness: 0.9 })
    );
    rugMesh.position.set(-3.6, 0.015, -1.6);
    rugGroup.add(rugMesh);

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.8, 0.02, -2.5),
      new THREE.Vector3(-4.2, 0.03, -2.1),
      new THREE.Vector3(-3.8, 0.02, -2.6),
      new THREE.Vector3(-3.1, 0.03, -2.2),
      new THREE.Vector3(-2.6, 0.02, -2.5)
    ]);
    const cableMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 24, 0.018, 8, false),
      new THREE.MeshStandardMaterial({ color: '#1f2226', roughness: 0.6 })
    );
    rugGroup.add(cableMesh);

    const cornerGuards = [];
    const guardMat = new THREE.MeshStandardMaterial({ color: '#2b7a63', roughness: 0.45 });
    [[-4.26, -1.98], [-2.94, -1.98], [-4.26, -1.22], [-2.94, -1.22]].forEach(([gx, gz]) => {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.1), guardMat);
      g.position.set(gx, 0.42, gz);
      g.scale.setScalar(0.01);
      rugGroup.add(g);
      cornerGuards.push(g);
    });
    this.scene.add(rugGroup);
    markClickable(rugGroup, 'clutter-rug');
    this.morphTargets['clutter-rug'] = { rugMesh, cableMesh, cornerGuards };

    // 6. smart-speaker (NEW)
    const speakerGroup = new THREE.Group();
    const speakerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.085, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: '#5b636b', roughness: 0.7 })
    );
    speakerBody.position.set(-5.75, 0.66, -3.55);
    speakerGroup.add(speakerBody);

    const speakerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.01, 10, 24),
      new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0 })
    );
    speakerRing.rotation.x = Math.PI / 2;
    speakerRing.position.set(-5.75, 0.74, -3.55);
    speakerGroup.add(speakerRing);

    const speakerWave = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.14, 24),
      new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    speakerWave.rotation.x = -Math.PI / 2;
    speakerWave.position.set(-5.75, 0.75, -3.55);
    speakerGroup.add(speakerWave);
    this.scene.add(speakerGroup);
    markClickable(speakerGroup, 'smart-speaker');
    this.morphTargets['smart-speaker'] = { speakerRing, speakerWave };

    // 7. smart-pillbox (NEW)
    const pillGroup = new THREE.Group();
    const oldPillTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.04, 0.08),
      new THREE.MeshStandardMaterial({ color: '#d9ecf2', transparent: true, opacity: 0.85 })
    );
    oldPillTray.position.set(-5.75, 0.6, -3.95);
    pillGroup.add(oldPillTray);

    const smartDispenser = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.24, 0.22),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
    );
    smartDispenser.position.set(-5.75, 0.7, -3.95);
    smartDispenser.scale.setScalar(0.01);
    pillGroup.add(smartDispenser);

    const pillScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 0.09),
      new THREE.MeshBasicMaterial({ map: createPillboxScreenTexture() })
    );
    pillScreen.rotation.y = 0;
    pillScreen.position.set(-5.75, 0.73, -3.838);
    pillScreen.scale.setScalar(0.01);
    pillGroup.add(pillScreen);
    this.scene.add(pillGroup);
    markClickable(pillGroup, 'smart-pillbox');
    this.morphTargets['smart-pillbox'] = { oldPillTray, smartDispenser, pillScreen };

    // 8. gas-stove
    const stoveGroup = new THREE.Group();
    const stoveBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.06, 0.56),
      new THREE.MeshStandardMaterial({ color: '#aeb5bc', metalness: 0.65, roughness: 0.35 })
    );
    stoveBase.position.set(4.2, 0.94, -4.42);
    stoveGroup.add(stoveBase);

    const flames = [];
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, opacity: 0.9 });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.085, 8), flameMat);
      f.position.set(3.96 + Math.cos(angle) * 0.08, 1.0, -4.42 + Math.sin(angle) * 0.08);
      stoveGroup.add(f);
      flames.push(f);
    }

    const ihTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.02, 0.56),
      new THREE.MeshStandardMaterial({ map: createInductionTopTexture(), roughness: 0.15, metalness: 0.15 })
    );
    ihTop.position.set(4.2, 0.97, -4.42);
    ihTop.scale.set(0.01, 1, 0.01);
    stoveGroup.add(ihTop);

    const iguardBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.18, 0.08),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
    );
    iguardBox.position.set(4.2, 1.55, -4.86);
    iguardBox.scale.setScalar(0.01);
    stoveGroup.add(iguardBox);

    const iguardCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.9, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    iguardCone.position.set(4.2, 1.25, -4.45);
    iguardCone.rotation.x = Math.PI / 6;
    stoveGroup.add(iguardCone);
    this.scene.add(stoveGroup);
    markClickable(stoveGroup, 'gas-stove');
    this.morphTargets['gas-stove'] = { flames, ihTop, iguardBox, iguardCone };

    // 9. white-tableware
    const tableGroup = new THREE.Group();
    const plateMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 });
    const cupMat = new THREE.MeshStandardMaterial({ color: '#f2f5f7', roughness: 0.25 });
    const placematMat = new THREE.MeshStandardMaterial({ color: '#ece7dd', roughness: 0.85, transparent: true, opacity: 0 });
    const placemat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.008, 0.4), placematMat);
    placemat.position.set(2.25, 0.795, -1.6);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.022, 24), plateMat);
    plate.position.set(2.22, 0.81, -1.6);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.11, 18), cupMat);
    cup.position.set(2.44, 0.855, -1.72);
    const rice = new THREE.Mesh(new THREE.SphereGeometry(.095,32,16),new THREE.MeshStandardMaterial({color:'#fff9eb',roughness:.92}));
    rice.scale.set(1,.56,.92);
    rice.position.set(2.22,.821,-1.6);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.153,.008,10,48),plateMat);
    rim.rotation.x=Math.PI/2;
    rim.position.set(2.22,.822,-1.6);
    tableGroup.add(placemat, plate, cup, rice, rim);
    this.scene.add(tableGroup);
    markClickable(tableGroup, 'white-tableware');
    this.morphTargets['white-tableware'] = { plateMat, cupMat, placematMat };

    // 10. glass-cabinet (NEW - Kitchen upper cabinet)
    const cabGroup = new THREE.Group();
    const cabBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.72, 0.42),
      new THREE.MeshStandardMaterial({ color: '#e5dfd3', roughness: 0.5 })
    );
    cabBody.position.set(5.55, 2.2, -4.68);
    cabGroup.add(cabBody);

    // Inner visible bowls/cups (exposed when doors become glass)
    const innerBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.07, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: '#c8322b', roughness: 0.3 })
    );
    innerBowl.position.set(5.35, 2.02, -4.6);
    const innerCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.04, 0.11, 14),
      new THREE.MeshStandardMaterial({ color: '#1d4d73', roughness: 0.3 })
    );
    innerCup.position.set(5.72, 2.04, -4.6);
    cabGroup.add(innerBowl, innerCup);

    const cabDoorMat = new THREE.MeshPhysicalMaterial({
      color: '#dfd8ca',
      transparent: true,
      opacity: 1.0,
      roughness: 0.25
    });
    const cabDoor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.68, 0.03), cabDoorMat);
    cabDoor.position.set(5.55, 2.2, -4.45);
    cabGroup.add(cabDoor);

    const cabLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.23),
      new THREE.MeshBasicMaterial({ map: createCabinetLabelTexture() })
    );
    cabLabel.position.set(5.55, 2.42, -4.43);
    cabLabel.scale.setScalar(0.01);
    cabGroup.add(cabLabel);
    this.scene.add(cabGroup);
    markClickable(cabGroup, 'glass-cabinet');
    this.morphTargets['glass-cabinet'] = { cabDoorMat, cabLabel };

    // 11. water-flood (NEW - Kitchen sink sensor & flood detector)
    const floodGroup = new THREE.Group();
    const waterPuddle = new THREE.Mesh(
      new THREE.CircleGeometry(0.48, 24),
      new THREE.MeshBasicMaterial({ color: '#78b8d6', transparent: true, opacity: 0.45 })
    );
    waterPuddle.rotation.x = -Math.PI / 2;
    waterPuddle.position.set(2.9, 0.014, -3.75);
    floodGroup.add(waterPuddle);

    const floodSensor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.03, 18),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
    );
    floodSensor.position.set(2.9, 0.02, -3.95);
    floodSensor.scale.setScalar(0.01);
    floodGroup.add(floodSensor);

    const tapSensorGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0 })
    );
    tapSensorGlow.position.set(2.9, 1.02, -4.68);
    floodGroup.add(tapSensorGlow);

    const floodHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.2, 0.9),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    floodHitbox.position.set(2.9, 0.6, -4.2);
    floodGroup.add(floodHitbox);
    this.scene.add(floodGroup);
    markClickable(floodGroup, 'water-flood');
    this.morphTargets['water-flood'] = { waterPuddle, floodSensor, tapSensorGlow };

    // 12. white-toilet
    const toiletGroup = new THREE.Group();
    const seatMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 });
    const toiletSeat = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 12, 24), seatMat);
    toiletSeat.rotation.x = Math.PI / 2;
    toiletSeat.position.set(5.5, 0.41, 3.82);
    toiletGroup.add(toiletSeat);

    const railMat = new THREE.MeshStandardMaterial({ color: '#1b4965', roughness: 0.35, metalness: 0.2 });
    const grabRail = new THREE.Group();
    const railH = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.75, 12), railMat);
    railH.rotation.x = Math.PI / 2;
    railH.position.set(6.05, 0.75, 3.85);
    const railV = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.55, 12), railMat);
    railV.position.set(6.05, 1.0, 3.48);
    grabRail.add(railH, railV);
    this._box(.05,.76,.05,railMat,6.05,.39,4.19,true,grabRail);
    this._box(.05,.76,.05,railMat,6.05,.39,3.48,true,grabRail);
    grabRail.scale.setScalar(0.01);
    toiletGroup.add(grabRail);
    this.scene.add(toiletGroup);
    markClickable(toiletGroup, 'white-toilet');
    this.morphTargets['white-toilet'] = { seatMat, grabRail };

    // 13. scald-tap (NEW - Bathroom TMV tap + foldable shower bench)
    const scaldGroup = new THREE.Group();
    const basinTap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.12), chromeMat);
    basinTap.position.set(6.65, 0.96, 2.0);
    scaldGroup.add(basinTap);

    const tmvValveBadge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: '#2b7a63', roughness: 0.3 })
    );
    tmvValveBadge.rotation.z = Math.PI / 2;
    tmvValveBadge.rotation.set(Math.PI/2,0,0);
    tmvValveBadge.position.set(4.2, 1.18, .72);
    tmvValveBadge.scale.setScalar(0.01);
    scaldGroup.add(tmvValveBadge);

    const showerBench = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.05, 0.38),
      new THREE.MeshStandardMaterial({ color: '#1d4d73', roughness: 0.45 })
    );
    showerBench.position.set(4.2, 0.48, 0.85);
    for (const x of [-.18,.18]) {
      this._box(.035,.46,.035,chromeMat,x,-.23,.14,true,showerBench);
      this._box(.035,.46,.035,chromeMat,x,-.23,-.14,true,showerBench);
    }
    showerBench.scale.setScalar(0.01);
    scaldGroup.add(showerBench);
    this.scene.add(scaldGroup);
    markClickable(scaldGroup, 'scald-tap');
    this.morphTargets['scald-tap'] = { tmvValveBadge, showerBench };

    // 14. mirror-agnosia
    const mirrorGroup = new THREE.Group();
    const mirrorSurfaceMat = new THREE.MeshStandardMaterial({ color: '#cfdbe2', metalness: 0.88, roughness: 0.08 });
    const mirrorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.95, 0.9), mirrorSurfaceMat);
    mirrorMesh.position.set(6.88, 1.52, 2.0);
    const shutterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.98, 0.94),
      new THREE.MeshStandardMaterial({ color: '#c49d72', roughness: 0.72 })
    );
    shutterMesh.position.set(6.84, 1.52, 1.02);
    mirrorGroup.add(mirrorMesh, shutterMesh);
    this.scene.add(mirrorGroup);
    markClickable(mirrorGroup, 'mirror-agnosia');
    this.morphTargets['mirror-agnosia'] = { mirrorSurfaceMat, shutterMesh };

    // 15. bathroom-radar
    const radarGroup = new THREE.Group();
    const radarUnit = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 0.05),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 })
    );
    radarUnit.position.set(4.8, 2.28, 4.87);
    radarUnit.material.color.set('#556464');
    this._box(.18,.11,.012,new THREE.MeshStandardMaterial({color:'#e0eae9'}),0,0,-.026,false,radarUnit);
    this._box(.023,.012,.016,new THREE.MeshBasicMaterial({color:'#179068'}),.052,-.022,-.031,false,radarUnit);
    radarUnit.scale.setScalar(0.01);
    radarGroup.add(radarUnit);

    const radarArcs = [];
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(0.22 + i * 0.25, 0.25 + i * 0.25, 24, 1, 0, Math.PI),
        new THREE.MeshBasicMaterial({ color: '#1b998b', transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      arc.position.set(4.8, 2.22, 4.82);
      arc.rotation.x = Math.PI * 0.32;
      radarGroup.add(arc);
      radarArcs.push(arc);
    }
    const radarHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.4, 0.2),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    radarHitbox.position.set(4.8, 2.28, 4.82);
    radarGroup.add(radarHitbox);
    this.scene.add(radarGroup);
    markClickable(radarGroup, 'bathroom-radar');
    this.morphTargets['bathroom-radar'] = { radarUnit, radarArcs };

    // 16. bed-exit
    const bedGroup = new THREE.Group();
    const mattressMat = new THREE.MeshStandardMaterial({ color: '#e8e4da', roughness: 0.85 });
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 2.02), mattressMat);
    mattress.position.set(1.3, 0.42, 3.75);
    const whizZone = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.02, 0.9),
      new THREE.MeshStandardMaterial({ color: '#2b7a63', transparent: true, opacity: 0, roughness: 0.5 })
    );
    whizZone.position.set(1.3, 0.545, 3.45);
    const underBedGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.65, 2.25),
      new THREE.MeshBasicMaterial({ map: createGlowSpriteTexture(), color: '#ffcf7d', transparent: true, opacity: 0, depthWrite: false })
    );
    underBedGlow.rotation.x = -Math.PI / 2;
    underBedGlow.position.set(0.25, 0.012, 3.7);
    const bedLamp = new THREE.PointLight('#ffd48b',0,2.35,1.4);
    bedLamp.position.set(.16,.2,3.48);
    bedGroup.add(mattress, whizZone, underBedGlow, bedLamp);
    this.scene.add(bedGroup);
    markClickable(bedGroup, 'bed-exit');
    this.morphTargets['bed-outline']={mattress, cover:new THREE.Color('#376480')};
    this.morphTargets['bed-exit'] = { mattressMat, whizZone, underBedGlow, bedLamp };

    // 17. wardrobe-cues (NEW - Bedroom wardrobe)
    const wardGroup = new THREE.Group();
    const wardBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 2.1, 0.56),
      new THREE.MeshStandardMaterial({ color: '#b5885a', roughness: 0.68 })
    );
    wardBody.position.set(-0.95, 1.05, 4.62);
    wardGroup.add(wardBody);
    this._addCollider(-1.6, -0.3, 4.3, 4.95);

    // Hanging clothes inside
    const hangerShirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.65, 0.16),
      new THREE.MeshStandardMaterial({ color: '#4d7ea8', roughness: 0.8 })
    );
    hangerShirt.position.set(-0.95, 1.4, 4.55);
    wardGroup.add(hangerShirt);

    const wardDoorMat = new THREE.MeshPhysicalMaterial({
      color: '#c4986a',
      transparent: true,
      opacity: 1.0,
      roughness: 0.35
    });
    const wardDoor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.95, 0.03), wardDoorMat);
    wardDoor.position.set(-0.95, 1.05, 4.33);
    wardGroup.add(wardDoor);

    const wardLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.27),
      new THREE.MeshBasicMaterial({ map: createWardrobeLabelTexture() })
    );
    wardLabel.rotation.y = Math.PI;
    wardLabel.position.set(-0.95, 1.75, 4.31);
    wardLabel.scale.setScalar(0.01);
    wardGroup.add(wardLabel);
    this.scene.add(wardGroup);
    markClickable(wardGroup, 'wardrobe-cues');
    this.morphTargets['wardrobe-cues'] = { wardDoorMat, wardLabel };

    // 18. night-wayfinding
    const wayGroup = new THREE.Group();
    const toiletSignMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.36, 0.36),
      new THREE.MeshStandardMaterial({ map: createToiletSignTexture(), emissive: '#ffffff', emissiveMap: createToiletSignTexture(), emissiveIntensity: 0.25, roughness: 0.4 })
    );
    toiletSignMesh.position.set(3.01, 1.5, 1.72);
    toiletSignMesh.scale.setScalar(0.01);
    wayGroup.add(toiletSignMesh);

    const pathLights = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.09, 0.16),
        new THREE.MeshStandardMaterial({ color: '#ffe5a3', emissive: '#ffbe55', emissiveIntensity: 0 })
      );
      pl.position.set(3.02, 0.32, [.99, 1.7, 3.33][i]);
      wayGroup.add(pl);
      pathLights.push(pl);
    }
    const wayHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 1.2, 1.0),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    wayHitbox.position.set(2.95, 1.1, 2.55);
    wayGroup.add(wayHitbox);
    this.scene.add(wayGroup);
    markClickable(wayGroup, 'night-wayfinding');
    const guideLight = new THREE.PointLight('#ffd995',0,3,1.55);
    guideLight.position.set(2.78,.55,2.36);
    wayGroup.add(guideLight);
    this.morphTargets['night-wayfinding'] = { toiletSignMesh, pathLights, guideLight };

    // 19. tv-remote-phone (Living coffee table)
    const remoteGroup = new THREE.Group();
    const oldRemote = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.022, 0.2),
      new THREE.MeshStandardMaterial({ color: '#1b1e23', roughness: 0.4 })
    );
    oldRemote.position.set(-3.32, 0.46, -1.32);
    remoteGroup.add(oldRemote);

    const simpleRemote = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.024, 0.16),
      new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.35 })
    );
    simpleRemote.position.set(-3.46, 0.462, -1.32);
    simpleRemote.scale.setScalar(0.01);
    remoteGroup.add(simpleRemote);

    const photoPhone = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.045, 0.18),
      new THREE.MeshStandardMaterial({ map: createPhotoPhoneTexture(), roughness: 0.35 })
    );
    photoPhone.position.set(-3.2, 0.472, -1.34);
    photoPhone.rotation.x = 0.12;
    photoPhone.scale.setScalar(0.01);
    remoteGroup.add(photoPhone);
    this.scene.add(remoteGroup);
    markClickable(remoteGroup, 'tv-remote-phone');
    this.morphTargets['tv-remote-phone'] = { oldRemote, simpleRemote, photoPhone };

    // 20. entry-grab-intercom (Entryway grab rail + smart video doorbell)
    const intercomGroup = new THREE.Group();
    const entryRailMat = new THREE.MeshStandardMaterial({ color: '#186450', roughness: 0.35, metalness: 0.2 });
    const entryRail = new THREE.Group();
    const eRailV = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 12), entryRailMat);
    eRailV.position.set(-5.52, 0.92, 4.82);
    const eRailH = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.48, 12), entryRailMat);
    eRailH.rotation.z = Math.PI / 2;
    eRailH.position.set(-5.28, 0.72, 4.82);
    entryRail.add(eRailV, eRailH);
    for (const [x,y] of [[-5.52,1.18],[-5.06,.72]]) {
      this._box(.045,.045,.11,entryRailMat,x,y,4.865,true,entryRail);
    }
    entryRail.scale.setScalar(0.01);
    intercomGroup.add(entryRail);

    const videoBell = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.16, 0.09),
      new THREE.MeshStandardMaterial({ color: '#1e242b', roughness: 0.25 })
    );
    videoBell.position.set(-6.85, 1.38, 2.86);
    videoBell.scale.setScalar(0.01);
    intercomGroup.add(videoBell);

    const bellLens = new THREE.Mesh(
      new THREE.RingGeometry(0.024, 0.036, 20),
      new THREE.MeshBasicMaterial({ color: '#2b7a63', transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    bellLens.rotation.y = Math.PI / 2;
    bellLens.position.set(-6.82, 1.41, 2.86);
    intercomGroup.add(bellLens);

    const entryHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.7, 0.4),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    entryHitbox.position.set(-5.45, 0.95, 4.72);
    intercomGroup.add(entryHitbox);
    this.scene.add(intercomGroup);
    markClickable(intercomGroup, 'entry-grab-intercom');
    this.morphTargets['entry-grab-intercom'] = { entryRail, videoBell, bellLens };

    // 21. key-finder (Entryway bench tray + locator tag)
    const keyGroup = new THREE.Group();
    const looseKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.012, 0.03),
      new THREE.MeshStandardMaterial({ color: '#7c7468', metalness: 0.6, roughness: 0.35 })
    );
    looseKey.position.set(-4.35, 0.51, 4.66);
    keyGroup.add(looseKey);

    const keyTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.025, 0.22),
      new THREE.MeshStandardMaterial({ color: '#faf6ee', roughness: 0.5 })
    );
    keyTray.position.set(-4.38, 0.515, 4.66);
    keyTray.scale.setScalar(0.01);
    keyGroup.add(keyTray);

    const finderFob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.016, 16),
      new THREE.MeshStandardMaterial({ color: '#186450', roughness: 0.3 })
    );
    finderFob.position.set(-4.38, 0.54, 4.66);
    finderFob.scale.setScalar(0.01);
    keyGroup.add(finderFob);

    const finderWave = new THREE.Mesh(
      new THREE.RingGeometry(0.05, 0.07, 24),
      new THREE.MeshBasicMaterial({ color: '#186450', transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    finderWave.rotation.x = -Math.PI / 2;
    finderWave.position.set(-4.38, 0.555, 4.66);
    keyGroup.add(finderWave);
    this.scene.add(keyGroup);
    markClickable(keyGroup, 'key-finder');
    this.morphTargets['key-finder'] = { looseKey, keyTray, finderFob, finderWave };

    // 22. fridge-expiry (Kitchen fridge magnetic freshness board + door sensor)
    const fridgeGroup = new THREE.Group();
    const fridgeBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.52),
      new THREE.MeshBasicMaterial({ map: createFridgeBoardTexture() })
    );
    fridgeBoard.rotation.y = -Math.PI / 2;
    fridgeBoard.position.set(6.01, 1.52, -3.45);
    fridgeBoard.scale.setScalar(0.01);
    fridgeGroup.add(fridgeBoard);

    const fridgeLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.14),
      new THREE.MeshStandardMaterial({ color: '#186450', emissive: '#3ad29f', emissiveIntensity: 0 })
    );
    fridgeLed.position.set(6.02, 2.02, -3.45);
    fridgeLed.scale.setScalar(0.01);
    fridgeGroup.add(fridgeLed);

    const fridgeHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.85, 0.7),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    fridgeHitbox.position.set(6.0, 1.52, -3.45);
    fridgeGroup.add(fridgeHitbox);
    this.scene.add(fridgeGroup);
    markClickable(fridgeGroup, 'fridge-expiry');
    this.morphTargets['fridge-expiry'] = { fridgeBoard, fridgeLed };

    // 23. safe-kettle-lock (One-cup kettle + under-sink chemical safety latch)
    const kettleGroup = new THREE.Group();
    const oldKettle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.115, 0.22, 18),
      new THREE.MeshStandardMaterial({ color: '#8f98a0', metalness: 0.7, roughness: 0.25 })
    );
    oldKettle.position.set(3.45, 1.04, -4.42);
    kettleGroup.add(oldKettle);

    const detergentBottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: '#e07a32', roughness: 0.3 })
    );
    detergentBottle.position.set(3.25, 0.2, -3.88);
    kettleGroup.add(detergentBottle);

    const oneCupKettle = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.26, 0.18),
      new THREE.MeshStandardMaterial({ color: '#f4f6f4', roughness: 0.3 })
    );
    oneCupKettle.position.set(3.45, 1.06, -4.42);
    oneCupKettle.scale.setScalar(0.01);
    kettleGroup.add(oneCupKettle);

    const cabinetLatch = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.06, 0.04),
      new THREE.MeshStandardMaterial({ color: '#186450', roughness: 0.35 })
    );
    cabinetLatch.position.set(3.25, 0.76, -3.96);
    cabinetLatch.scale.setScalar(0.01);
    kettleGroup.add(cabinetLatch);
    this.scene.add(kettleGroup);
    markClickable(kettleGroup, 'safe-kettle-lock');
    this.morphTargets['safe-kettle-lock'] = { oldKettle, detergentBottle, oneCupKettle, cabinetLatch };

    // 24. door-emergency-lock (Bathroom exterior-release lever + high-contrast switch)
    const lockGroup = new THREE.Group();
    const oldSwitch = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.12, 0.08),
      new THREE.MeshStandardMaterial({ color: '#f2ede2', roughness: 0.6 })
    );
    oldSwitch.position.set(3.2, 1.24, 1.94);
    lockGroup.add(oldSwitch);

    const contrastSwitch = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.18, 0.12),
      new THREE.MeshStandardMaterial({ map: createSwitchPlateTexture(), emissive: '#ffffff', emissiveMap: createSwitchPlateTexture(), emissiveIntensity: 0.22 })
    );
    contrastSwitch.position.set(3.2, 1.24, 1.94);
    contrastSwitch.scale.setScalar(0.01);
    lockGroup.add(contrastSwitch);

    const safeHandle = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 0.16),
      new THREE.MeshStandardMaterial({ color: '#ba8c51', metalness: 0.65, roughness: 0.28 })
    );
    // A sliding leaf parked beside the opening keeps the path clear.
    const oak = new THREE.MeshStandardMaterial({map:createWoodFloorTexture(),color:'#efe2ce'});
    const trim = new THREE.MeshStandardMaterial({color:'#8c6848'});
    this._box(.05,2.11,1.08,oak,3.22,1.055,3.66,false,lockGroup);
    this._box(.065,.054,2.27,trim,3.22,2.16,3.12,false,lockGroup);
    for(const z of [3.15,4.17]) this._box(.06,2.11,.04,trim,3.23,1.055,z,false,lockGroup);
    const oldPull=this._box(.026,.16,.04,trim,3.26,1,3.25,false,lockGroup);
    safeHandle.position.set(3.31, 1.0, 3.28);
    this._box(.038,.16,.09,safeHandle.material,-.032,0,-.05,true,safeHandle);
    this._box(.048,.076,.077,safeHandle.material,-.013,0,-.05,true,safeHandle);
    safeHandle.scale.setScalar(0.01);
    lockGroup.add(safeHandle);

    const lockHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.55, 0.45),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    lockHitbox.position.set(3.22, 1.15, 2.02);
    lockGroup.add(lockHitbox);
    this.scene.add(lockGroup);
    markClickable(lockGroup, 'door-emergency-lock');
    this.morphTargets['door-emergency-lock'] = { oldSwitch, contrastSwitch, safeHandle, oldPull };

    // 25. smoke-co-alarm (520 Hz low-frequency alarm + bedside vibration shaker)
    const alarmGroup = new THREE.Group();
    const alarmBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.045, 24),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
    );
    alarmBody.position.set(0.85, 2.75, 3.6);
    alarmGroup.add(alarmBody);

    const bedShaker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.085, 0.032, 20),
      new THREE.MeshStandardMaterial({ color: '#186450', roughness: 0.35 })
    );
    bedShaker.position.set(.57,.566,4.38);
    const receiver=this._box(.14,.105,.078,new THREE.MeshStandardMaterial({color:'#233d42'}),-.12,.575,4.424,false,alarmGroup);
    this._box(.11,.056,.004,new THREE.MeshBasicMaterial({color:'#ffc867'}),0,0,-.04,false,receiver);
    bedShaker.scale.setScalar(0.01);
    alarmGroup.add(bedShaker);

    const alarmWaves = [];
    for (let i = 0; i < 3; i++) {
      const wRing = new THREE.Mesh(
        new THREE.RingGeometry(0.12, 0.15, 28),
        new THREE.MeshBasicMaterial({ color: '#d97a36', transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      wRing.rotation.x = -Math.PI / 2;
      wRing.position.set(.57, .608, 4.38);
      alarmGroup.add(wRing);
      alarmWaves.push(wRing);
    }

    const alarmHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.4, 0.45),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    alarmHitbox.position.set(0.55, 0.65, 4.42);
    alarmGroup.add(alarmHitbox);
    this.scene.add(alarmGroup);
    markClickable(alarmGroup, 'smoke-co-alarm');
    this.morphTargets['smoke-co-alarm'] = { bedShaker, alarmWaves, receiver };
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    let isDragging = false;
    let downPos = null;
    let lastPos = null;

    dom.addEventListener('pointerdown', (e) => {
      isDragging = true;
      downPos = { x: e.clientX, y: e.clientY };
      lastPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      if (isDragging && this.state.perspective === 'elder' && lastPos) {
        const dx = e.clientX - lastPos.x;
        const dy = e.clientY - lastPos.y;
        lastPos = { x: e.clientX, y: e.clientY };
        this.vrLook.yaw += dx * 0.0042;
        this.vrLook.pitch = THREE.MathUtils.clamp(this.vrLook.pitch + dy * 0.0036, -1.2, 0.72);
        this.flight = null;
      }

      // Hover reticle on walkable floor in Elder VR mode
      if (this.state.perspective === 'elder' && !isDragging && e.target===dom) {
        const rc = new THREE.Raycaster();
        rc.setFromCamera(ndc, this.camera);
        const floorHits = rc.intersectObjects(this.walkableFloorMeshes, false);
        if (floorHits.length > 0 && floorHits[0].distance < 9) {
          this.vrReticle.visible = true;
          this.vrReticle.position.x = floorHits[0].point.x;
          this.vrReticle.position.z = floorHits[0].point.z;
        } else {
          this.vrReticle.visible = false;
        }
      } else {
        this.vrReticle.visible = false;
      }
    });

    window.addEventListener('pointerup', (e) => {
      isDragging = false;
      lastPos = null;
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 6) return; // Drag guard

      const rect = dom.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;

      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const rc = new THREE.Raycaster();
      rc.setFromCamera(ndc, this.camera);

      // 1. Check hotspot mesh click
      const hits = rc.intersectObjects(this.clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.hotspotId;
        if (id && this.callbacks.onHotspotClick && (this.state.perspective==='overview' || HOTSPOTS.find(h=>h.id===id)?.roomId===this.state.currentRoom)) {
          this.callbacks.onHotspotClick(id);
          return;
        }
      }

      // 2. Matterport-style Click-on-Floor to Walk (in Elder VR mode)
      if (this.state.perspective === 'elder') {
        const floorHits = rc.intersectObjects(this.walkableFloorMeshes, false);
        if (floorHits.length > 0 && floorHits[0].distance < 10) {
          this.walkTarget = new THREE.Vector2(floorHits[0].point.x, floorHits[0].point.z);
          this.flight = null;
        }
      }
    });

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('blur', () => this.keysPressed.clear());
    window.addEventListener('pointercancel', () => { isDragging=false; downPos=null; });
    window.addEventListener('keydown', (e) => {
      if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code) && !e.altKey && !e.ctrlKey && !e.metaKey && !document.querySelector('dialog[open]') && !e.target.closest('aside')) this.keysPressed.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keysPressed.delete(e.code));
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    if(this.state.perspective==='elder'){
      this.camera.fov=this._detailFov(this.state.selectedHotspotId);
    } else {
      this.camera.fov=this.camera.aspect<1?62:44;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setPerspective(mode) {
    this.state.perspective = mode;
    this.walkTarget = null;
    if (mode === 'elder') {
      this.overviewControls.enabled = false;
      this.camera.fov = this._detailFov(this.state.selectedHotspotId);
      this.camera.updateProjectionMatrix();
      this.flyToRoom(this.state.currentRoom, false);
    } else {
      this.vrReticle.visible = false;
      this.camera.fov = this.camera.aspect < 1 ? 62 : 44;
      this.camera.updateProjectionMatrix();
      this.overviewControls.enabled = true;
      // Full-house cutaway overview framing all 5 rooms cleanly
      const d = Math.max(1,1.13/this.camera.aspect);
      this._flyOverview([0, 15*d, 11.5*d], [0, 0.2, 0.2]);
    }
  }

  _flyOverview(posArr, targetArr) {
    this.flight = {
      type: 'overview',
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: this.overviewControls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      progress: 0,
      duration: this.prefersReducedMotion ? .001 : .65
    };
  }

  setLighting(mode) {
    this.state.lighting = mode;
    const face=this.morphTargets['clock-orientation'].digitalClock.material;
    face.map=face.emissiveMap=this.clockFaces[mode];
    const day = mode==='day', dusk = mode==='sundowning';
    this.scene.environmentIntensity = day ? .46 : dusk ? .23 : .06;
    this.windowLight.intensity = day ? 4.5 : dusk ? 2.4 : .05;
    this.windowLight.color.set(dusk ? '#ff9548' : '#fff7e4');
    this.livingLight.intensity = day ? .58 : 1.8;
    this.kitchenLight.intensity = day ? .58 : 2.8;
    this.hemiLight.color.set(day ? '#fffaf0' : dusk ? '#ffd499' : '#a6bfff');
    if (mode === 'day') {
      this.lightState.ambientIntensity = 0.8;
      this.lightState.sunIntensity = 2.05;
      this.lightState.sunColor.set('#fff4e0');
      this.lightState.bgColor.set('#eae5dc');
    } else if (mode === 'sundowning') {
      this.lightState.ambientIntensity = 0.42;
      this.lightState.sunIntensity = 0.95;
      this.lightState.sunColor.set('#ff9e5e');
      this.lightState.bgColor.set('#d4a88c');
    } else {
      this.lightState.ambientIntensity = 0.16;
      this.lightState.sunIntensity = 0.18;
      this.lightState.sunColor.set('#6a82b5');
      this.lightState.bgColor.set('#141c28');
    }
  }

  setDementiaSim(enabled) {
    this.state.dementiaSim = enabled;
  }

  setResolved(hotspotId, isResolved) {
    if (isResolved) {
      this.state.resolved.add(hotspotId);
    } else {
      this.state.resolved.delete(hotspotId);
    }
  }

  setAllResolved(isResolved) {
    HOTSPOTS.forEach((h) => this.setResolved(h.id, isResolved));
  }

  flyToRoom(roomId, instant = false) {
    const room = ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    this.state.currentRoom = roomId;
    this.walkTarget = null;
    if (this.state.perspective === 'elder') {
      
      this.camera.fov=this._detailFov();
      this.camera.updateProjectionMatrix();
      this._flyVR(room.cameraPos, room.lookAt, instant);
    } else {
      const d = Math.max(1,1.13/this.camera.aspect);
      this._flyOverview([0, 15*d, 11.5*d], [0, 0.2, 0.2]);
    }
  }

  flyToHotspot(hotspotId, instant = false) {
    const h = HOTSPOTS.find((item) => item.id === hotspotId);
    if (!h) return;
    this.state.currentRoom = h.roomId;
    this.state.selectedHotspotId = hotspotId;
    this.walkTarget = null;
    if (this.state.perspective === 'elder') {
      this.camera.fov=this._detailFov(h.id);
      this.camera.updateProjectionMatrix();
      this._flyVR(h.viewPos, h.viewTarget, instant);
    } else {
      this._flyOverview([0, 12.8, 10.2], h.viewTarget);
    }
  }

  _detailFov(id) {
    const zoom={'tv-remote-phone':25,'key-finder':30,'smart-pillbox':36,'smart-speaker':37,
      'fridge-expiry':40,'clock-orientation':42,'white-tableware':43,'door-emergency-lock':64,
      'door-note':44,'wash-cue':48,'glass-cabinet':45,'smoke-co-alarm':39,'bathroom-radar':32,'quiet-talk':47};
    return (zoom[id]||66)+(this.camera.aspect<.8?12:0);
  }

  // Render both versions from a locked camera. Neither preview changes the user's selection.
  compare(ids) {
    const previous=this.state.resolved;
    const progress={...this.morphProgress};
    const reticle=this.vrReticle.visible;
    this.vrReticle.visible=false;
    const camera=this.camera.clone();
    if(this.flight?.type==='overview'){
      camera.position.copy(this.flight.endPos);
      camera.lookAt(this.flight.endTarget);
    }
    if(this.flight?.type==='vr'){
      camera.position.copy(this.flight.endPos);
      camera.rotation.set(this.flight.endPitch,this.flight.endYaw,0,'YXZ');
    }
    const render = after => {
      this.state.resolved = new Set(previous);
      for(const id of ids)this.setResolved(id,after);
      this._updateMorphAnimations(1);
      this.renderer.shadowMap.needsUpdate=true;
      this.renderer.render(this.scene,camera);
      const frame=document.createElement('canvas'), src=this.renderer.domElement;
      frame.width=Math.min(1600,src.width);
      frame.height=Math.round(frame.width*src.height/src.width);
      frame.getContext('2d').drawImage(src,0,0,frame.width,frame.height);
      return frame;
    };
    try { return [render(false),render(true)]; }
    finally {
      this.state.resolved=previous;
      this.morphProgress=progress;
      this._updateMorphAnimations(0);
      this.vrReticle.visible=reticle;
      this.renderer.shadowMap.needsUpdate=true;
      this.lastStamp=null;
    }
  }

  _flyVR(posArr, lookArr, instant = false) {
    const endPos = new THREE.Vector3(...posArr);
    const lookVec = new THREE.Vector3(...lookArr);
    const dir = new THREE.Vector3().subVectors(lookVec, endPos).normalize();
    const endYaw = Math.atan2(-dir.x, -dir.z);
    const endPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.9, 0.9));

    if (instant || this.prefersReducedMotion) {
      this.camera.position.copy(endPos);
      this.vrLook.yaw = endYaw;
      this.vrLook.pitch = endPitch;
      this.camera.rotation.set(endPitch, endYaw, 0, 'YXZ');
      this.flight = null;
      return;
    }

    // Shortest-angle yaw interpolation
    let deltaYaw = endYaw - this.vrLook.yaw;
    while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
    while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;

    this.flight = {
      type: 'vr',
      startPos: this.camera.position.clone(),
      endPos,
      startYaw: this.vrLook.yaw,
      endYaw: this.vrLook.yaw + deltaYaw,
      startPitch: this.vrLook.pitch,
      endPitch,
      progress: 0,
      duration: 0.52
    };
  }

  registerPinElement(hotspotId, el) {
    this.pinElements.set(hotspotId, el);
  }

  _isWalkable(x, z, r = 0.28) {
    if (x < -6.5 || x > 6.5 || z < -4.5 || z > 4.5) return false;
    for (const c of this.colliders) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
        return false;
      }
    }
    return true;
  }

  _moveWithSlide(dx, dz) {
    const curX = this.camera.position.x;
    const curZ = this.camera.position.z;
    if (this._isWalkable(curX + dx, curZ)) {
      this.camera.position.x += dx;
    }
    if (this._isWalkable(this.camera.position.x, curZ + dz)) {
      this.camera.position.z += dz;
    }
  }

  _updateVRMovement(dt) {
    if (this.state.perspective !== 'elder' || this.flight) return;

    let moving = false;
    const speed = 2.4 * dt;

    // 1. Keyboard WASD / Arrow movement
    if (this.keysPressed.size > 0) {
      const forward = new THREE.Vector3(-Math.sin(this.vrLook.yaw), 0, -Math.cos(this.vrLook.yaw));
      const right = new THREE.Vector3(Math.cos(this.vrLook.yaw), 0, -Math.sin(this.vrLook.yaw));
      const move = new THREE.Vector3();

      if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) move.add(forward);
      if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) move.sub(forward);
      if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) move.add(right);
      if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) move.sub(right);

      if (move.lengthSq() > 0) {
        this.walkTarget = null;
        move.normalize().multiplyScalar(speed);
        this._moveWithSlide(move.x, move.z);
        moving = true;
      }
    }

    // 2. Click-on-Floor walk target
    if (this.walkTarget) {
      const dx = this.walkTarget.x - this.camera.position.x;
      const dz = this.walkTarget.y - this.camera.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.12) {
        this.walkTarget = null;
      } else {
        const step = Math.min(dist, speed);
        const beforeX = this.camera.position.x;
        const beforeZ = this.camera.position.z;
        this._moveWithSlide((dx / dist) * step, (dz / dist) * step);
        if (Math.hypot(this.camera.position.x - beforeX, this.camera.position.z - beforeZ) < 0.002) {
          this.walkTarget = null; // Blocked by wall
        } else {
          moving = true;
        }
      }
    }

    // Subtle head-bob while walking
    if (moving && !this.prefersReducedMotion) {
      this.walkBobPhase += dt * 9.5;
      this.camera.position.y = 1.55 + Math.sin(this.walkBobPhase) * 0.022;
    } else {
      if (this.walkTarget || !this.state.selectedHotspotId) this.camera.position.y += (1.55 - this.camera.position.y) * 0.15;
    }

    // Update currentRoom dynamically as elder walks into another room
    const x = this.camera.position.x;
    const z = this.camera.position.z;
    let detected = this.state.currentRoom;
    if (x >= -2 && x <= 3.1 && z >= .5) detected = 'bedroom';
    else if (x < -2.0 && z > 2.2) detected = 'entryway';
    else if (x < 0.2 && z <= 2.2) detected = 'living';
    else if (x >= 0.2 && z < 0.5) detected = 'kitchen';
    else if (x > 3.1 && z >= 0.5) detected = 'bathroom';
    else if (x >= -2.0 && x <= 3.1 && z >= 0.5) detected = 'bedroom';

    if (detected !== this.state.currentRoom) {
      this.state.currentRoom = detected;
      if (this.callbacks.onRoomChange) this.callbacks.onRoomChange(detected);
    }

    this.camera.rotation.set(this.vrLook.pitch, this.vrLook.yaw, 0, 'YXZ');
  }

  _updateMorphAnimations(dt) {
    const t = this.prefersReducedMotion ? 0.35 : this.elapsed;
    const isNight = this.state.lighting === 'night';

    HOTSPOTS.forEach((h) => {
      const target = this.state.resolved.has(h.id) ? 1 : 0;
      const cur = this.morphProgress[h.id];
      const next = this.prefersReducedMotion ? target : cur + (target - cur) * Math.min(1, dt * 5.5);
      this.morphProgress[h.id] = Math.abs(target - next) < 0.002 ? target : next;
      const p = this.morphProgress[h.id];
      const m = this.morphTargets[h.id];
      if (!m) return;

      switch (h.id) {
        case 'quiet-talk':
          m.tvScreen.material.color.setScalar(1-p);
          m.tvScreen.material.emissiveIntensity=.28*(1-p);
          break;
        case 'chair-outline':
          m.chairFinish.color.lerpColors(m.original,m.chosen,p);
          break;
        case 'bed-outline':
          // The bed-exit demonstration sets the initial colour earlier in this frame.
          m.mattress.material.color.lerp(m.cover,p);
          break;
        case 'wash-cue':
        case 'door-note':
          m.sign.visible=p>.01;
          m.sign.scale.setScalar(Math.max(p,.01));
          break;
        case 'dark-mat': {
          m.blackMatMesh.scale.setScalar(Math.max(0.001, 1 - p));
          m.blackMatMesh.visible = p < 0.98;
          m.abyssRing.visible = this.state.dementiaSim && p < 0.7;
          m.abyssRing.scale.setScalar(1 + Math.sin(t * 3.2) * 0.08);
          m.abyssRing.material.opacity = (1 - p) * 0.78;
          m.wovenMatMesh.visible = p > 0.05;
          m.wovenMatMesh.scale.set(Math.max(0.01, p), 1, Math.max(0.01, p));
          break;
        }
        case 'wandering-door': {
          m.sensorBox.scale.setScalar(Math.max(0.01, p));
          m.gpsUnit.scale.setScalar(Math.max(0.01, p));
          m.bracelet.scale.setScalar(Math.max(0.01, p));
          m.doorSignalRings.forEach((ring, i) => {
            if (p > 0.5) {
              const phase = (t * 1.4 + i * 0.33) % 1;
              ring.scale.setScalar(0.5 + phase * 2.2);
              ring.material.opacity = (1 - phase) * 0.75 * p;
            } else {
              ring.material.opacity = 0;
            }
          });
          break;
        }
        case 'glare-lighting': {
          m.glarePatch.material.opacity = (1 - p) * (this.state.lighting === 'day' ? 0.58 : 0.15);
          m.curtainMesh.scale.z = 0.12 + p * 0.88;
          m.curtainMesh.position.z = -3.15 + p * 1.35;
          m.circadianPanel.material.emissiveIntensity = 0.15 + p * 0.75;
          m.photons.visible = !isNight && this.state.currentRoom==='living' && this.state.perspective==='elder' && p>0;
          m.photonMat.opacity = m.photons.visible ? p * .48 : 0;
          m.photons.rotation.y = t * 0.18;
          break;
        }
        case 'clock-orientation': {
          m.analogClock.scale.setScalar(Math.max(0.001, 1 - p));
          m.analogClock.visible = p < 0.95;
          m.digitalClock.scale.setScalar(Math.max(0.01, p));
          m.photoFrame.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'clutter-rug': {
          m.rugMesh.scale.z = Math.max(0.001, 1 - p);
          m.rugMesh.position.z = -1.6 - p * 0.7;
          m.rugMesh.visible = p < 0.96;
          m.cableMesh.scale.y = Math.max(0.001, 1 - p);
          m.cableMesh.visible = p < 0.96;
          m.cornerGuards.forEach((g) => g.scale.setScalar(Math.max(0.01, p)));
          break;
        }
        case 'smart-speaker': {
          m.speakerRing.material.opacity = p * 0.9;
          if (p > 0.3) {
            const phase = (t * 1.2) % 1;
            m.speakerWave.scale.setScalar(0.8 + phase * 1.6);
            m.speakerWave.material.opacity = (1 - phase) * 0.65 * p;
          } else {
            m.speakerWave.material.opacity = 0;
          }
          break;
        }
        case 'smart-pillbox': {
          m.oldPillTray.scale.setScalar(Math.max(0.001, 1 - p));
          m.oldPillTray.visible = p < 0.95;
          m.smartDispenser.scale.setScalar(Math.max(0.01, p));
          m.pillScreen.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'gas-stove': {
          m.flames.forEach((f, idx) => {
            f.visible = p < 0.9;
            const flicker = 0.85 + Math.sin(t * 16 + idx * 1.7) * 0.25;
            f.scale.set(1 - p, (1 - p) * flicker, 1 - p);
          });
          m.ihTop.scale.set(Math.max(0.01, p), 1, Math.max(0.01, p));
          m.iguardBox.scale.setScalar(Math.max(0.01, p));
          m.iguardCone.material.opacity = p * (0.14 + Math.sin(t * 2.8) * 0.05);
          break;
        }
        case 'white-tableware': {
          const white = new THREE.Color('#ffffff');
          const red = new THREE.Color(this.plateColor || '#b6392f');
          m.plateMat.color.lerpColors(white, red, p);
          m.cupMat.color.lerpColors(white, red, p);
          m.placematMat.color.set('#2c3036');
          m.placematMat.opacity = p * 0.92;
          break;
        }
        case 'glass-cabinet': {
          m.cabDoorMat.opacity = 1.0 - p * 0.72;
          m.cabDoorMat.color.lerpColors(new THREE.Color('#dfd8ca'), new THREE.Color('#d8eef5'), p);
          m.cabLabel.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'water-flood': {
          m.waterPuddle.scale.setScalar(Math.max(0.001, 1 - p));
          m.waterPuddle.visible = p < 0.96;
          m.floodSensor.scale.setScalar(Math.max(0.01, p));
          m.tapSensorGlow.material.opacity = p * (0.65 + Math.sin(t * 4) * 0.25);
          break;
        }
        case 'white-toilet': {
          const white = new THREE.Color('#ffffff');
          const navy = new THREE.Color('#1d4d73');
          m.seatMat.color.lerpColors(white, navy, p);
          m.grabRail.scale.setScalar(Math.max(0.01, p));
          this.bathFloorMat.map = p > 0.5 ? this.matteTileTex : this.glossyTileTex;
          this.bathFloorMat.roughness = 0.08 + p * 0.82;
          this.bathFloorMat.metalness = 0.24 * (1 - p);
          
          break;
        }
        case 'scald-tap': {
          m.tmvValveBadge.scale.setScalar(Math.max(0.01, p));
          m.showerBench.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'mirror-agnosia': {
          m.shutterMesh.position.z = 1.02 + p * 0.98;
          if (this.state.dementiaSim && p < 0.5) {
            const pulse = 0.5 + Math.sin(t * 2.5) * 0.15;
            m.mirrorSurfaceMat.emissive.set('#293845');
            m.mirrorSurfaceMat.emissiveIntensity = pulse * (1 - p);
          } else {
            m.mirrorSurfaceMat.emissiveIntensity = 0;
          }
          break;
        }
        case 'bathroom-radar': {
          m.radarUnit.scale.setScalar(Math.max(0.01, p));
          m.radarArcs.forEach((arc, i) => {
            if (p > 0.4) {
              const phase = (t * 1.1 + i * 0.3) % 1;
              arc.scale.setScalar(0.7 + phase * 1.4);
              arc.material.opacity = (1 - phase) * 0.5 * p;
            } else {
              arc.material.opacity = 0;
            }
          });
          break;
        }
        case 'bed-exit': {
          const std = new THREE.Color('#e8e4da');
          const whiz = new THREE.Color('#d7e6e1');
          m.mattressMat.color.lerpColors(std, whiz, p);
          m.whizZone.material.opacity = p * (0.28 + Math.sin(t * 3.0) * 0.12);
          m.bedLamp.intensity = p * (isNight ? 1.05 : .45);
          m.underBedGlow.material.opacity = p * (isNight ? 0.85 : 0.42);
          break;
        }
        case 'wardrobe-cues': {
          m.wardDoorMat.opacity = 1.0 - p * 0.72;
          m.wardDoorMat.color.lerpColors(new THREE.Color('#c4986a'), new THREE.Color('#d8eef5'), p);
          m.wardLabel.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'night-wayfinding': {
          m.toiletSignMesh.scale.setScalar(Math.max(0.01, p));
          m.guideLight.intensity = p * (isNight ? 1.9 : .35);
          m.pathLights.forEach((pl, i) => {
            pl.visible = p > .05;
            const seq = 0.5 + 0.5 * Math.sin(t * 3.5 - i * 0.9);
            pl.material.emissiveIntensity = p * ((isNight ? 1.2 : 0.6) + seq * 0.4);
          });
          break;
        }
        case 'tv-remote-phone': {
          m.oldRemote.scale.setScalar(Math.max(0.001, 1 - p));
          m.oldRemote.visible = p < 0.95;
          m.simpleRemote.scale.setScalar(Math.max(0.01, p));
          m.photoPhone.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'entry-grab-intercom': {
          m.entryRail.scale.setScalar(Math.max(0.01, p));
          m.videoBell.scale.setScalar(Math.max(0.01, p));
          if (p > 0.4) {
            const phase = (t * 1.3) % 1;
            m.bellLens.scale.setScalar(0.8 + phase * 1.4);
            m.bellLens.material.opacity = (1 - phase) * 0.75 * p;
          } else {
            m.bellLens.material.opacity = 0;
          }
          break;
        }
        case 'key-finder': {
          m.looseKey.visible = p < 0.8;
          m.keyTray.scale.setScalar(Math.max(0.01, p));
          m.finderFob.scale.setScalar(Math.max(0.01, p));
          if (p > 0.4) {
            const phase = (t * 1.4) % 1;
            m.finderWave.scale.setScalar(0.8 + phase * 1.8);
            m.finderWave.material.opacity = (1 - phase) * 0.65 * p;
          } else {
            m.finderWave.material.opacity = 0;
          }
          break;
        }
        case 'fridge-expiry': {
          m.fridgeBoard.scale.setScalar(Math.max(0.01, p));
          m.fridgeLed.scale.setScalar(Math.max(0.01, p));
          m.fridgeLed.material.emissiveIntensity = p * (0.55 + Math.sin(t * 3.2) * 0.35);
          break;
        }
        case 'safe-kettle-lock': {
          m.oldKettle.scale.setScalar(Math.max(0.001, 1 - p));
          m.oldKettle.visible = p < 0.95;
          m.detergentBottle.scale.setScalar(Math.max(0.001, 1 - p));
          m.detergentBottle.visible = p < 0.92;
          m.oneCupKettle.scale.setScalar(Math.max(0.01, p));
          m.cabinetLatch.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'door-emergency-lock': {
          m.oldPull.visible=p<.5;
          m.oldSwitch.visible = p < 0.85;
          m.contrastSwitch.scale.setScalar(Math.max(0.01, p));
          m.safeHandle.scale.setScalar(Math.max(0.01, p));
          break;
        }
        case 'smoke-co-alarm': {
          m.receiver.visible=p>.5;
          m.bedShaker.scale.setScalar(Math.max(0.01, p));
          m.alarmWaves.forEach((ring, i) => {
            if (p > 0.4) {
              const phase = (t * 1.15 + i * 0.33) % 1;
              ring.scale.setScalar(0.8 + phase * 2.2);
              ring.material.opacity = (1 - phase) * 0.6 * p;
            } else {
              ring.material.opacity = 0;
            }
          });
          break;
        }
      }
    });
  }

  _updatePins() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const v = new THREE.Vector3();

    const placed = [];
    for (const item of HOTSPOTS) {
      const el = this.pinElements.get(item.id);
      if (!el) continue;
      v.set(...item.anchor).project(this.camera);
      let x = (v.x + 1)*w/2, y = (1-v.y)*h/2;
      const originX=x,originY=y;
      if (item.id==='clock-orientation') x+=45;
      if (item.id==='clutter-rug') {x-=42;y-=30}
      if (item.id==='tv-remote-phone') {x+=45;y-=21}
      if (item.id==='smart-speaker') x-=30;
      if (item.id==='smart-pillbox') {x+=20;y-=48}
      if (item.id==='dark-mat') y-=12;
      // Keep the object itself unobstructed during before/after comparison.
      const skip = this.state.perspective==="overview" || this.state.selectedHotspotId || this.state.currentRoom!==item.roomId ||
        Math.abs(v.z)>1 || x<22 || x>w-22 || y<55 || y>h-(w<660?85:120);
      if (skip) { el.hidden=true; continue; }
      for (let i=0;i<5 && placed.some(([a,b])=>Math.hypot(x-a,y-b)<46);i++) y-=46;
      el.hidden=y<55 || (x>w-79 && Math.abs(y-h/2)<114);
      if(el.hidden)continue;
      const dist=Math.hypot(originY-y,originX-x);
      el.style.setProperty('--line-width',dist>24?dist+'px':'0px');
      el.style.setProperty('--angle',Math.atan2(originY-y,originX-x)+'rad');
      el.style.setProperty('--label-offset',Math.max(0,94-x)-Math.max(0,x-w+94)+'px');
      placed.push([x,y]);
      el.style.transform = 'translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)';
    }
  }

  _animate = () => {
    requestAnimationFrame(this._animate);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    if (document.querySelector('dialog[open]')) {
      this.keysPressed.clear();
      if (this.callbacks.onPoseChange) this.callbacks.onPoseChange(this.camera.position.x,this.camera.position.z,this.vrLook.yaw);
      return;
    }
    this.elapsed += dt;

    // Cutaway walls smooth animation (overview = 0.22 height, elder = 1.0 full height)
    const cutTarget = this.state.perspective === 'overview' ? 1 : 0;
    if(this.prefersReducedMotion) this.cutawayProgress=cutTarget;
    this.cutawayProgress += (cutTarget - this.cutawayProgress) * Math.min(1, dt * 6);
    const wallScaleY = 1 - this.cutawayProgress * 0.78;
    for (const grp of this.cutawayWallGroups) {
      grp.scale.y = wallScaleY;
    }

    // Camera flights
    if (this.flight) {
      this.flight.progress = Math.min(1, this.flight.progress + dt / this.flight.duration);
      const ease = 1 - Math.pow(1 - this.flight.progress, 3);
      if (this.flight.type === 'vr') {
        this.camera.position.lerpVectors(this.flight.startPos, this.flight.endPos, ease);
        this.vrLook.yaw = this.flight.startYaw + (this.flight.endYaw - this.flight.startYaw) * ease;
        this.vrLook.pitch = this.flight.startPitch + (this.flight.endPitch - this.flight.startPitch) * ease;
        this.camera.rotation.set(this.vrLook.pitch, this.vrLook.yaw, 0, 'YXZ');
      } else {
        this.camera.position.lerpVectors(this.flight.startPos, this.flight.endPos, ease);
        this.overviewControls.target.lerpVectors(this.flight.startTarget, this.flight.endTarget, ease);
      }
      if (this.flight.progress >= 1) this.flight = null;
    }

    if (this.state.perspective === 'elder') {
      this._updateVRMovement(dt);
    } else {
      this.overviewControls.update();
    }

    // Smooth lighting transitions
    if (this.prefersReducedMotion) {
      this.hemiLight.intensity=this.lightState.ambientIntensity;
      this.sunLight.intensity=this.lightState.sunIntensity;
      this.sunLight.color.copy(this.lightState.sunColor);
      this.scene.background.copy(this.lightState.bgColor);
    }
    this.hemiLight.intensity += (this.lightState.ambientIntensity - this.hemiLight.intensity) * 0.08;
    this.sunLight.intensity += (this.lightState.sunIntensity - this.sunLight.intensity) * 0.08;
    this.sunLight.color.lerp(this.lightState.sunColor, 0.08);
    this.scene.background.lerp(this.lightState.bgColor, 0.08);
    this.scene.fog.color.copy(this.scene.background);

    this._updateMorphAnimations(dt);
    // The visual guide needs no continuous movement once a still view settles.
    if(!this.flight && !this.walkTarget && !this.keysPressed.size && this.state.perspective==='elder'
       && !this.state.selectedHotspotId && Math.abs(this.camera.position.y-1.55)<.0001) this.camera.position.y=1.55;
    this.camera.updateMatrixWorld();
    const pose=[this.camera.position.toArray(), this.camera.quaternion.toArray(), this.camera.fov,
      this.camera.aspect, this.state.currentRoom, this.state.selectedHotspotId, this.state.perspective,
      this.renderer.domElement.width,this.renderer.domElement.height,this.pinElements.size].join('|');
    if(this.pinsPose!==pose){
      this._updatePins();
      this.pinsPose=pose;
      this.callbacks.onPinsChange?.(this);
    }

    if (this.callbacks.onPoseChange) {
      this.callbacks.onPoseChange(this.camera.position.x, this.camera.position.z, this.vrLook.yaw);
    }

    // Static furnishings dominate the shadow map. Refresh only while walls move.
    if (Math.abs(cutTarget-this.cutawayProgress)>.001 || this.lastCut!==cutTarget) {
      this.renderer.shadowMap.needsUpdate=true;
      this.lastCut=cutTarget;
    }
    const moving = this.flight || this.walkTarget || this.keysPressed.size;
    const stamp = [this.camera.position.toArray(),this.camera.quaternion.toArray(),this.state.lighting,
      this.state.dementiaSim,this.state.selectedHotspotId,this.plateColor,this.camera.aspect,
      this.renderer.domElement.width,this.renderer.domElement.height,this.vrReticle.visible,
      this.vrReticle.position.toArray(),this.camera.fov,...this.state.resolved].join('|');
    if (moving || stamp!==this.lastStamp) this.activeUntil=this.elapsed+(this.prefersReducedMotion ? .04 : 1.35);
    this.lastStamp=stamp;
    if(this.elapsed > this.activeUntil){
      const id=this.state.selectedHotspotId;
      const fire=this.state.currentRoom==='kitchen' && !this.state.resolved.has('gas-stove');
      if(this.prefersReducedMotion || (!fire && !(id && this.state.resolved.has(id)))) return;
      if(this.elapsed-this.lastPaint < 1/20) return;
    }
    this.lastPaint=this.elapsed;
    this.renderer.render(this.scene, this.camera);
  };
}
