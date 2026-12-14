import * as THREE from 'three';
import {
  createAuroraShaderMaterial,
  createGPUSnowMaterial,
  createPleatedCurtainGeometry,
  createRoundedBoxGeometry,
  createVolumetricFireMaterial,
} from './geometryUtils.js';

export function buildEstateRoom(scene, textures, registerInteractive) {
  const root = new THREE.Group();
  root.name = 'EstateRoom';
  scene.add(root);

  const matFloor = new THREE.MeshStandardMaterial({
    map: textures.oakFloor,
    bumpMap: textures.oakFloorBump,
    bumpScale: 0.018,
    roughnessMap: textures.oakFloorRough,
    roughness: 0.62,
    metalness: 0.06,
  });
  const matWalnut = new THREE.MeshStandardMaterial({
    map: textures.darkWalnut,
    bumpMap: textures.darkWalnutBump,
    bumpScale: 0.012,
    roughness: 0.44,
    metalness: 0.08,
  });
  const matPlaster = new THREE.MeshStandardMaterial({
    map: textures.plasterWall,
    bumpMap: textures.plasterBump,
    bumpScale: 0.015,
    roughness: 0.88,
  });
  const matLimestone = new THREE.MeshStandardMaterial({
    map: textures.limestone,
    bumpMap: textures.limestoneBump,
    bumpScale: 0.032,
    roughness: 0.78,
    metalness: 0.02,
  });
  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xdab468,
    roughness: 0.2,
    metalness: 0.92,
  });
  const matDarkIron = new THREE.MeshStandardMaterial({
    color: 0x1e1d1c,
    roughness: 0.42,
    metalness: 0.82,
  });
  const matVelvetBurgundy = new THREE.MeshStandardMaterial({
    color: 0x62141e,
    bumpMap: textures.fabricBump,
    bumpScale: 0.008,
    roughness: 0.86,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const matPine = new THREE.MeshStandardMaterial({
    color: 0x173a26,
    roughness: 0.84,
  });
  const matSnow = new THREE.MeshStandardMaterial({
    color: 0xdfe9f5,
    roughness: 0.88,
    metalness: 0.03,
  });

  const ROOM_W = 13.0;
  const ROOM_D = 11.6;
  const ROOM_H = 5.4;

  // --- 1. Floor & Realistic Stepped Coffered Timber Ceiling + Perimeter Crown Cornice ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceilingPlankMat = new THREE.MeshStandardMaterial({
    map: textures.oakFloor,
    bumpMap: textures.oakFloorBump,
    bumpScale: 0.015,
    color: 0x6b4b34,
    roughness: 0.62,
    metalness: 0.05,
  });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), ceilingPlankMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = ROOM_H;
  root.add(ceiling);

  // Double-stepped Coffered Dark-Walnut Ceiling Beams & Inner Molding Trim!
  for (let x = -4.2; x <= 4.2; x += 2.8) {
    const beamMain = new THREE.Mesh(createRoundedBoxGeometry(0.32, 0.34, ROOM_D, 0.02, 2), matWalnut);
    beamMain.position.set(x, ROOM_H - 0.17, 0);
    root.add(beamMain);
    const beamFlange = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, ROOM_D), matWalnut);
    beamFlange.position.set(x, ROOM_H - 0.045, 0);
    root.add(beamFlange);
  }
  for (let z = -4.0; z <= 4.0; z += 2.65) {
    const crossMain = new THREE.Mesh(createRoundedBoxGeometry(ROOM_W, 0.3, 0.28, 0.02, 2), matWalnut);
    crossMain.position.set(0, ROOM_H - 0.15, z);
    root.add(crossMain);
    const crossFlange = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, 0.08, 0.42), matWalnut);
    crossFlange.position.set(0, ROOM_H - 0.04, z);
    root.add(crossFlange);
  }
  // Stepped Perimeter Crown Cornice Molding along top of all 4 walls
  [
    [ROOM_W, 0.22, 0.24, 0, ROOM_H - 0.11, -ROOM_D / 2 + 0.1],
    [ROOM_W, 0.22, 0.24, 0, ROOM_H - 0.11, ROOM_D / 2 - 0.1],
    [0.24, 0.22, ROOM_D, -ROOM_W / 2 + 0.1, ROOM_H - 0.11, 0],
    [0.24, 0.22, ROOM_D, ROOM_W / 2 - 0.1, ROOM_H - 0.11, 0],
  ].forEach(([w, h, d, x, y, z]) => {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matWalnut);
    cr.position.set(x, y, z);
    root.add(cr);
  });

  const addWallStrip = (w, h, d, x, y, z, mat = matWalnut) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  // --- 2. Solid Walls with Walnut Wainscoting & Classical Boiserie Molding ---
  // East Wall (X = +6.5)
  addWallStrip(0.24, ROOM_H, ROOM_D, ROOM_W / 2 + 0.12, ROOM_H / 2, 0, matPlaster);
  addWallStrip(0.08, 1.35, ROOM_D, ROOM_W / 2 - 0.04, 0.675, 0, matWalnut);
  addWallStrip(0.14, 0.09, ROOM_D, ROOM_W / 2 - 0.06, 1.38, 0, matWalnut);

  // West Wall (X = -6.5)
  addWallStrip(0.24, ROOM_H, ROOM_D, -ROOM_W / 2 - 0.12, ROOM_H / 2, 0, matPlaster);
  addWallStrip(0.08, 1.35, ROOM_D, -ROOM_W / 2 + 0.04, 0.675, 0, matWalnut);
  addWallStrip(0.14, 0.09, ROOM_D, -ROOM_W / 2 + 0.06, 1.38, 0, matWalnut);

  // South Wall (Z = +5.8)
  addWallStrip(ROOM_W, ROOM_H, 0.24, 0, ROOM_H / 2, ROOM_D / 2 + 0.12, matPlaster);
  addWallStrip(ROOM_W, 1.35, 0.08, 0, 0.675, ROOM_D / 2 - 0.04, matWalnut);
  addWallStrip(ROOM_W, 0.09, 0.14, 0, 1.38, ROOM_D / 2 - 0.06, matWalnut);

  // Classical pilasters & upper wall boiserie trim panels
  [-4.4, -1.8, 1.8, 4.4].forEach((z) => {
    addWallStrip(0.18, ROOM_H, 0.26, ROOM_W / 2 - 0.08, ROOM_H / 2, z, matWalnut);
    addWallStrip(0.18, ROOM_H, 0.26, -ROOM_W / 2 + 0.08, ROOM_H / 2, z, matWalnut);
  });

  // Refined Evergreen Wreaths with Velvet Ribbon Loops on North flanking walls
  const northZ = -ROOM_D / 2;
  [-5.25, 5.25].forEach((wx) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 2.95, northZ + 0.22);
    // Classical walnut wall frame molding behind wreath
    const boiserie = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.2, 0.04), matWalnut);
    boiserie.position.set(0, 0, -0.04);
    wGroup.add(boiserie);
    const innerPanel = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.0, 0.045), matPlaster);
    innerPanel.position.set(0, 0, -0.03);
    wGroup.add(innerPanel);

    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.095, 10, 24), matPine);
    wGroup.add(wreath);
    const loopL = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 14), matVelvetBurgundy);
    loopL.position.set(-0.07, -0.4, 0.08);
    const loopR = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 14), matVelvetBurgundy);
    loopR.position.set(0.07, -0.4, 0.08);
    wGroup.add(loopL, loopR);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe296 })
      );
      dot.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.095);
      wGroup.add(dot);
    }
    root.add(wGroup);
  });

  // --- 3. North Wall — Flanking Walls + Side Window Sills (Center Bay Opens to Floor for French Doors!) ---
  addWallStrip(2.6, ROOM_H, 0.34, -5.2, ROOM_H / 2, northZ, matPlaster);
  addWallStrip(2.6, 1.35, 0.38, -5.2, 0.675, northZ + 0.03, matWalnut);
  addWallStrip(2.6, ROOM_H, 0.34, 5.2, ROOM_H / 2, northZ, matPlaster);
  addWallStrip(2.6, 1.35, 0.38, 5.2, 0.675, northZ + 0.03, matWalnut);
  // Lower sills ONLY under left & right bay windows (not blocking center French doors!)
  addWallStrip(2.65, 0.68, 0.36, -2.55, 0.34, northZ, matWalnut);
  addWallStrip(2.65, 0.68, 0.36, 2.55, 0.34, northZ, matWalnut);
  addWallStrip(2.7, 0.12, 0.56, -2.55, 0.72, northZ + 0.12, matWalnut);
  addWallStrip(2.7, 0.12, 0.56, 2.55, 0.72, northZ + 0.12, matWalnut);
  addWallStrip(7.8, 0.72, 0.36, 0, ROOM_H - 0.36, northZ, matWalnut);

  // Three North Wall Bays: Left & Right are Arched French Windows, CENTER is a Real Hinged Double French Terrace Door!
  const bayCenters = [-2.55, 0, 2.55];
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xc2daf4,
    map: textures.windowFrost,
    transparent: true,
    opacity: 0.26,
    roughness: 0.14,
    metalness: 0.08,
    depthWrite: false,
  });

  [-3.85, -1.28, 1.28, 3.85].forEach((x) => {
    addWallStrip(0.24, 4.72, 0.38, x, 2.36, northZ, matWalnut);
  });

  // Left & Right Arched Windows (keep lower walnut sill under side windows ONLY, leaving center doorway open to floor!)
  // Replace full-width lower sill with left/right sills so center French doors open cleanly to floor level!
  [-2.55, 2.55].forEach((cx) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 3.92), matGlass);
    pane.position.set(cx, 2.7, northZ);
    root.add(pane);

    const archRing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.08, 12, 32, Math.PI), matWalnut);
    archRing.position.set(cx, 3.55, northZ + 0.08);
    root.add(archRing);

    for (let y = 1.55; y <= 3.55; y += 0.98) {
      addWallStrip(2.36, 0.055, 0.08, cx, y, northZ + 0.04, matWalnut);
    }
    [-0.45, 0.45].forEach((ox) => {
      addWallStrip(0.05, 3.88, 0.08, cx + ox, 2.68, northZ + 0.04, matWalnut);
    });
  });

  // --- Center Bay: Grand Double Hinged French Glass Terrace Door (Walk Right Out to the Snowy Terrace!) ---
  const doorArchTop = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.085, 12, 32, Math.PI), matWalnut);
  doorArchTop.position.set(0, 3.55, northZ + 0.08);
  root.add(doorArchTop);
  // Transom arch glass above the double doors
  const transomGlass = new THREE.Mesh(new THREE.CircleGeometry(1.14, 24, 0, Math.PI), matGlass);
  transomGlass.position.set(0, 3.55, northZ);
  root.add(transomGlass);
  // Threshold brass sill plate on floor
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.04, 0.44), matBrass);
  threshold.position.set(0, 0.02, northZ);
  root.add(threshold);

  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-1.14, 0, northZ);
  root.add(doorLeftPivot);

  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(1.14, 0, northZ);
  root.add(doorRightPivot);

  const buildDoorLeaf = (pivot, isLeft) => {
    const dir = isLeft ? 1 : -1;
    const leafW = 1.12;
    const leafH = 3.48;
    const cx = dir * (leafW / 2);

    // Outer walnut stiles & bottom kick panel
    const stileOuter = new THREE.Mesh(new THREE.BoxGeometry(0.11, leafH, 0.09), matWalnut);
    stileOuter.position.set(dir * 0.055, leafH / 2, 0);
    const stileInner = new THREE.Mesh(new THREE.BoxGeometry(0.11, leafH, 0.09), matWalnut);
    stileInner.position.set(dir * (leafW - 0.055), leafH / 2, 0);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.14, 0.09), matWalnut);
    topRail.position.set(cx, leafH - 0.07, 0);
    const kickPanel = new THREE.Mesh(createRoundedBoxGeometry(leafW, 0.72, 0.09, 0.015, 2), matWalnut);
    kickPanel.position.set(cx, 0.36, 0);
    const kickBrass = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.06, 0.12, 0.098), matBrass);
    kickBrass.position.set(cx, 0.08, 0);
    pivot.add(stileOuter, stileInner, topRail, kickPanel, kickBrass);

    // French mullion bars + frosted glass pane
    [1.42, 2.15, 2.85].forEach((my) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.16, 0.045, 0.06), matWalnut);
      bar.position.set(cx, my, 0);
      pivot.add(bar);
    });
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 2.65, 0.06), matWalnut);
    vBar.position.set(cx, 2.08, 0);
    pivot.add(vBar);

    const leafGlass = new THREE.Mesh(new THREE.PlaneGeometry(leafW - 0.18, 2.62), matGlass);
    leafGlass.position.set(cx, 2.08, 0);
    pivot.add(leafGlass);

    // Sculpted Antique Brass Lever Handle (both interior & exterior sides!)
    [-0.08, 0.08].forEach((hz) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.018), matBrass);
      plate.position.set(dir * (leafW - 0.12), 1.08, hz);
      const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), matBrass);
      lever.rotation.z = Math.PI / 2;
      lever.position.set(dir * (leafW - 0.18), 1.08, hz + (hz > 0 ? 0.035 : -0.035));
      pivot.add(plate, lever);
    });

    const doorMeta = {
      type: 'french-door',
      label: '点击法式双开落地门 · 推开大门走进雪夜庭院',
    };
    registerInteractive(kickPanel, doorMeta);
    registerInteractive(stileInner, doorMeta);
    registerInteractive(leafGlass, doorMeta);
  };

  buildDoorLeaf(doorLeftPivot, true);
  buildDoorLeaf(doorRightPivot, false);

  let frenchDoorOpen = false;
  let frenchDoorAngle = 0;

  // Sculpted Flowing Sinusoidal-Pleat Burgundy Velvet Curtains (Replaces rigid cylinders!)
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 9.4, 14), matBrass);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 4.82, northZ + 0.34);
  root.add(rod);
  [-4.72, 4.72].forEach((fx) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 16), matBrass);
    finial.position.set(fx, 4.82, northZ + 0.34);
    root.add(finial);
  });
  [-4.12, 4.12].forEach((cx, sideIdx) => {
    const dir = sideIdx === 0 ? -1 : 1;
    const drapeGeo = createPleatedCurtainGeometry(1.08, 4.72, dir);
    const drape = new THREE.Mesh(drapeGeo, matVelvetBurgundy);
    drape.position.set(cx, 2.42, northZ + 0.34);
    drape.castShadow = true;
    root.add(drape);
    // Gold tieback rope + tassel
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 22), matBrass);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(cx + dir * 0.14, 1.72, northZ + 0.35);
    root.add(tie);
  });

  // Clickable window hitbox for Meteor Shower + Santa Sleigh Flyby!
  const windowHit = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 3.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  windowHit.position.set(0, 2.75, northZ - 0.15);
  root.add(windowHit);
  registerInteractive(windowHit, {
    type: 'window-wish',
    label: '点击夜空 · 召唤盛大流星雨与圣诞老人驯鹿雪橇',
  });

  // --- 4. Outdoor Snowy Courtyard + Starry Sky + Meteor Shower + Flying Santa Sleigh! ---
  const exterior = new THREE.Group();
  root.add(exterior);

  const skyGeo = new THREE.SphereGeometry(44, 32, 20);
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const sgrad = sctx.createLinearGradient(0, 0, 0, 256);
  sgrad.addColorStop(0, '#030814');
  sgrad.addColorStop(0.5, '#0b1830');
  sgrad.addColorStop(0.85, '#182d4d');
  sgrad.addColorStop(1, '#263c5e');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 480; i++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 175;
    const sr = Math.random() * 1.4;
    sctx.fillStyle = `rgba(255, 250, 235, ${0.35 + Math.random() * 0.65})`;
    sctx.beginPath();
    sctx.arc(sx, sy, sr, 0, Math.PI * 2);
    sctx.fill();
  }
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  exterior.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));

  // Prominent Realistic Textured Full Moon + Soft Moonlight Atmospheric Halo (Clearly visible through arched window!)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(2.55, 5.15, -20.5);
  exterior.add(moonGroup);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 32, 24),
    new THREE.MeshBasicMaterial({ map: textures.fullMoon })
  );
  moonGroup.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softGlow,
      color: 0xfff2cc,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(6.2, 6.2, 1);
  moonGroup.add(moonHalo);

  // Rich 3-Layer Undulating GLSL Aurora Borealis Curtains spanning the Upper Roofline & Starry Night Sky!
  const auroraMat = createAuroraShaderMaterial();
  const auroraMat2 = createAuroraShaderMaterial();
  const auroraLayers = [
    { y: 6.9, z: -21.5, w: 34, h: 4.8, rx: 0.22, mat: auroraMat },
    { y: 8.6, z: -18.5, w: 36, h: 5.6, rx: 0.38, mat: auroraMat2 },
    { y: 10.2, z: -13.5, w: 32, h: 5.2, rx: 0.58, mat: auroraMat }, // Overhead sky aurora visible from terrace!
  ];
  auroraLayers.forEach((al) => {
    const aMesh = new THREE.Mesh(new THREE.PlaneGeometry(al.w, al.h, 36, 6), al.mat);
    aMesh.position.set(0, al.y, al.z);
    aMesh.rotation.x = al.rx;
    exterior.add(aMesh);
  });

  // Distant Moonlit Snowy Alpine Mountain Silhouette Ridge on the horizon
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x16263d, roughness: 0.95 });
  const ridgeCapMat = new THREE.MeshStandardMaterial({ color: 0x7b98ba, roughness: 0.88 });
  [[-16, -29, 7.5, 9], [-5, -31, 9.2, 11], [7, -30, 8.5, 10], [18, -28, 7.8, 9.5]].forEach(([mx, mz, mr, mh]) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), ridgeMat);
    peak.position.set(mx, mh * 0.45, mz);
    exterior.add(peak);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.44, mh * 0.44, 7), ridgeCapMat);
    cap.position.set(mx, mh * 0.74, mz);
    exterior.add(cap);
  });

  // Floating Golden Indoor Atmospheric Dust Motes (Cinematic Depth!)
  const moteCount = 135;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 11.2;
    motePos[i * 3 + 1] = 0.5 + Math.random() * 4.4;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 9.8;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const dustMotes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: 0xffe6b3,
      size: 0.065,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(dustMotes);

  // Snow Ground + Paved Limestone Estate Terrace Deck + FULL 3-Sided Enclosed Stone-Pier & Wrought-Iron Railing!
  const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), matSnow);
  snowGround.rotation.x = -Math.PI / 2;
  snowGround.position.set(0, -0.06, -24);
  snowGround.receiveShadow = true;
  exterior.add(snowGround);

  // Paved Stone Terrace Deck right outside the French Doors (X: -6.6..+6.6, Z: -5.8..-8.6)
  const terraceFrontZ = northZ - 2.95; // Z = -8.75
  const terraceHalfW = 6.55;
  const terraceDeck = new THREE.Mesh(
    new THREE.BoxGeometry(terraceHalfW * 2 + 0.4, 0.14, 3.15),
    matLimestone
  );
  terraceDeck.position.set(0, -0.05, northZ - 1.55);
  terraceDeck.receiveShadow = true;
  exterior.add(terraceDeck);

  // Helper to build ornate stone-base + wrought-iron rail segment with decorative rings & top snow dust
  const buildFenceSegment = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const ang = Math.atan2(x2 - x1, z2 - z1);
    const seg = new THREE.Group();
    seg.position.set(midX, 0, midZ);
    seg.rotation.y = ang;

    // Low carved limestone curb wall
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, len), matLimestone);
    curb.position.y = 0.14;
    seg.add(curb);
    // Double horizontal iron rails + snow cap on top rail
    [0.36, 0.98, 1.12].forEach((ry) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, len), matDarkIron);
      bar.position.y = ry;
      seg.add(bar);
    });
    const topSnow = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.024, len), matSnow);
    topSnow.position.y = 1.15;
    seg.add(topSnow);

    // Crisp vertical iron pickets + decorative scroll rings along top frieze
    const count = Math.max(4, Math.floor(len / 0.28));
    for (let i = 0; i <= count; i++) {
      const pz = -len / 2 + (i / count) * len;
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.86, 6), matDarkIron);
      picket.position.set(0, 0.72, pz);
      seg.add(picket);
      if (i < count && i % 2 === 0) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.01, 6, 12), matDarkIron);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(0, 1.05, pz + (len / count) * 0.5);
        seg.add(ring);
      }
    }
    exterior.add(seg);
  };

  // Enclose ALL THREE sides completely (Front + Left Side + Right Side back to house wall!)
  buildFenceSegment(-terraceHalfW, terraceFrontZ, terraceHalfW, terraceFrontZ); // Front rail
  buildFenceSegment(-terraceHalfW, northZ, -terraceHalfW, terraceFrontZ); // Complete Left side rail!
  buildFenceSegment(terraceHalfW, northZ, terraceHalfW, terraceFrontZ); // Complete Right side rail!

  // 4 Carved Limestone Corner/Entry Piers topped with Glowing Wrought-Iron Estate Lanterns!
  [
    [-terraceHalfW, terraceFrontZ],
    [-2.85, terraceFrontZ],
    [2.85, terraceFrontZ],
    [terraceHalfW, terraceFrontZ],
  ].forEach(([px, pz], idx) => {
    const pier = new THREE.Mesh(createRoundedBoxGeometry(0.42, 1.24, 0.42, 0.025, 2), matLimestone);
    pier.position.set(px, 0.62, pz);
    exterior.add(pier);
    const cap = new THREE.Mesh(createRoundedBoxGeometry(0.5, 0.1, 0.5, 0.02, 2), matLimestone);
    cap.position.set(px, 1.28, pz);
    exterior.add(cap);
    const capSnow = new THREE.Mesh(createRoundedBoxGeometry(0.46, 0.04, 0.46, 0.02, 2), matSnow);
    capSnow.position.set(px, 1.35, pz);
    exterior.add(capSnow);

    // Ornate Iron Estate Lantern Post on pier!
    const postH = idx === 1 || idx === 2 ? 1.15 : 0.65;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.05, postH, 10), matDarkIron);
    post.position.set(px, 1.35 + postH / 2, pz);
    exterior.add(post);
    const lGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.11, 0.34, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd78c })
    );
    lGlass.position.set(px, 1.35 + postH + 0.18, pz);
    exterior.add(lGlass);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.18, 6), matDarkIron);
    lCap.position.set(px, 1.35 + postH + 0.42, pz);
    exterior.add(lCap);
  });

  // --- High-Precision Sculpted Snowman Family of THREE (Dad, Mom & Baby Snowman!) ---
  const snowmen = [];
  const snowWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    bumpMap: textures.plasterBump,
    bumpScale: 0.015,
    roughness: 0.86,
  });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x151414, roughness: 0.45 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xe8621c, roughness: 0.52 });
  const scarfEmerald = new THREE.MeshStandardMaterial({ color: 0x194730, bumpMap: textures.fabricBump, roughness: 0.88 });
  const scarfGold = new THREE.MeshStandardMaterial({ color: 0xc99c4a, bumpMap: textures.fabricBump, roughness: 0.85 });

  function buildHighDetailSnowman({ x, z, rotY, scale, hatType, scarfMat }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);
    exterior.add(g);

    // Sculpted high-segment organic snow spheres (slightly flattened for weight!)
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.46, 26, 20), snowWhiteMat);
    base.scale.set(1.04, 0.88, 1.04);
    base.position.y = 0.38;
    base.castShadow = true;
    g.add(base);

    const mid = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), snowWhiteMat);
    mid.scale.set(1.02, 0.92, 1.02);
    mid.position.y = 0.96;
    mid.castShadow = true;
    g.add(mid);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 18), snowWhiteMat);
    head.position.y = 1.44;
    head.castShadow = true;
    g.add(head);

    // 3 Glossy Coal Coat Buttons down the torso
    [0.82, 0.96, 1.1].forEach((by, bi) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), coalMat);
      btn.position.set(0, by, 0.335 - Math.abs(bi - 1) * 0.015);
      g.add(btn);
    });

    // Sculpted Carrot Nose + Glossy Coal Eyes + 5-Pebble Warm Smile!
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.21, 12), carrotMat);
    nose.rotation.x = Math.PI / 2 + 0.08;
    nose.position.set(0, 1.43, 0.3);
    g.add(nose);
    [-0.08, 0.08].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), coalMat);
      eye.position.set(ex, 1.51, 0.215);
      g.add(eye);
    });
    for (let m = -2; m <= 2; m++) {
      const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), coalMat);
      pebble.position.set(m * 0.036, 1.35 + m * m * 0.008, 0.22 - Math.abs(m) * 0.01);
      g.add(pebble);
    }

    // Thick Knitted Scarf + Hanging Fringed Scarf Tail
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 10, 22), scarfMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 1.24;
    g.add(scarfRing);
    const scarfTail = new THREE.Mesh(createRoundedBoxGeometry(0.11, 0.36, 0.045, 0.015, 2), scarfMat);
    scarfTail.position.set(0.14, 1.06, 0.23);
    scarfTail.rotation.set(-0.22, 0.15, 0.18);
    g.add(scarfTail);

    // Forked Birch-Twig Arms + Cozy Red Mittens!
    const armL = new THREE.Group();
    armL.position.set(-0.31, 1.06, 0);
    const lBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.56, 8), matWalnut);
    lBranch.rotation.z = 1.05;
    lBranch.position.set(-0.24, 0.12, 0);
    const lTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.18, 6), matWalnut);
    lTwig.rotation.z = 0.45;
    lTwig.position.set(-0.42, 0.25, 0);
    const lMitten = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), scarfMat);
    lMitten.position.set(-0.49, 0.24, 0);
    armL.add(lBranch, lTwig, lMitten);
    g.add(armL);

    const armR = new THREE.Group();
    armR.position.set(0.31, 1.06, 0);
    const rBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.56, 8), matWalnut);
    rBranch.rotation.z = -1.05;
    rBranch.position.set(0.24, 0.12, 0);
    const rTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.18, 6), matWalnut);
    rTwig.rotation.z = -0.45;
    rTwig.position.set(0.42, 0.25, 0);
    const rMitten = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), scarfMat);
    rMitten.position.set(0.49, 0.24, 0);
    armR.add(rBranch, rTwig, rMitten);
    g.add(armR);

    // Distinct Hat per Family Member!
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 1.66, 0);
    if (hatType === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.032, 22), matDarkIron);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.205, 0.34, 22), matDarkIron);
      top.position.y = 0.17;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.065, 22), matVelvetBurgundy);
      band.position.y = 0.06;
      hatGroup.add(brim, top, band);
    } else if (hatType === 'beanie') {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.048, 10, 20), matVelvetBurgundy);
      cuff.rotation.x = Math.PI / 2;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), matVelvetBurgundy);
      dome.position.y = 0.02;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), snowWhiteMat);
      pom.position.y = 0.25;
      hatGroup.add(cuff, dome, pom);
    } else {
      // Cute Baby Snowman Winter Earmuffs + Mini Santa Cap!
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 16), matVelvetBurgundy);
      cap.position.set(0.02, 0.16, 0);
      cap.rotation.z = -0.18;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), snowWhiteMat);
      pom.position.set(0.07, 0.34, 0);
      hatGroup.add(cap, pom);
    }
    g.add(hatGroup);

    const smMeta = {
      type: 'snowman',
      label: '点击雪人一家三口 · 全家一起开心跳跃飞帽撒雪花',
    };
    registerInteractive(base, smMeta);
    registerInteractive(mid, smMeta);
    registerInteractive(head, smMeta);

    snowmen.push({ group: g, armL, armR, hatGroup, baseRotY: rotY, phase: snowmen.length * 1.1 });
  }

  // Place the 3 High-Precision Snowmen right on the snowy terrace & garden visible through the bay windows!
  buildHighDetailSnowman({ x: 1.55, z: terraceFrontZ + 0.95, rotY: -0.28, scale: 1.0, hatType: 'tophat', scarfMat: matVelvetBurgundy });
  buildHighDetailSnowman({ x: 2.65, z: terraceFrontZ + 1.15, rotY: -0.45, scale: 0.86, hatType: 'beanie', scarfMat: scarfEmerald });
  buildHighDetailSnowman({ x: 2.08, z: terraceFrontZ + 1.55, rotY: -0.35, scale: 0.58, hatType: 'santa', scarfMat: scarfGold });
  let snowmanDance = 0;

  // --- Rising Glowing Chinese Kongming Sky Lanterns ---
  const skyLanternPool = [];
  const skLanternGeo = new THREE.CylinderGeometry(0.22, 0.14, 0.42, 12, 1, false);
  for (let l = 0; l < 20; l++) {
    const lGroup = new THREE.Group();
    const lMat = new THREE.MeshBasicMaterial({
      color: l % 3 === 0 ? 0xffa63e : 0xffcd74,
      transparent: true,
      opacity: 0.92,
    });
    const body = new THREE.Mesh(skLanternGeo, lMat);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6 })
    );
    core.position.y = -0.14;
    lGroup.add(body, core);
    lGroup.visible = false;
    exterior.add(lGroup);
    skyLanternPool.push({
      group: lGroup,
      mat: lMat,
      active: false,
      age: 0,
      life: 16,
      speedY: 0.45,
      driftPhase: l * 1.3,
    });
  }
  let skyLanternCursor = 0;

  // --- High-Craft Realistic Outdoor Snow-Laden Spruce Forest (Feathered Alpha Fronds — ZERO Blurry Cones!) ---
  const outdoorPines = [
    [-8.5, -11.2, 1.35], [-5.4, -12.8, 1.55], [-2.2, -14.8, 1.25],
    [1.8, -14.2, 1.45], [5.2, -12.2, 1.35], [8.2, -11.0, 1.5],
    [-10.2, -16.5, 1.75], [-6.2, -18.2, 1.65], [0.0, -19.2, 1.85],
    [6.0, -17.6, 1.7], [10.4, -15.8, 1.6], [-3.8, -10.8, 1.05],
    [3.8, -10.6, 1.1], [-0.4, -12.4, 0.95], [-11.5, -10.5, 1.4], [11.5, -10.5, 1.4],
  ];
  const outFrondMat = new THREE.MeshStandardMaterial({
    map: textures.snowPineFrond,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });
  const outFrondGeo = new THREE.PlaneGeometry(1.5, 1.85);
  outFrondGeo.translate(0, 0.85, 0);
  outFrondGeo.rotateX(Math.PI / 2);

  const outFrondMatrices = [];
  const tmpM = new THREE.Object3D();

  outdoorPines.forEach(([px, pz, scale], pIdx) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 4.2 * scale, 8),
      matWalnut
    );
    trunk.position.set(px, 2.1 * scale, pz);
    exterior.add(trunk);

    const tiers = 6;
    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1);
      const y = (1.1 + frac * 3.8) * scale;
      const rad = THREE.MathUtils.lerp(1.45, 0.22, frac) * scale;
      const bCount = Math.max(4, Math.round(THREE.MathUtils.lerp(8, 4, frac)));
      const bScale = THREE.MathUtils.lerp(1.25, 0.45, frac) * scale;
      for (let b = 0; b < bCount; b++) {
        const ang = (b / bCount) * Math.PI * 2 + t * 0.65 + pIdx;
        tmpM.position.set(px + Math.cos(ang) * rad * 0.35, y, pz + Math.sin(ang) * rad * 0.35);
        tmpM.lookAt(px + Math.cos(ang) * (rad + 2.0), y - 0.55 * bScale, pz + Math.sin(ang) * (rad + 2.0));
        tmpM.rotateZ(((b % 3) - 1) * 0.22);
        tmpM.scale.set(bScale, bScale, bScale);
        tmpM.updateMatrix();
        outFrondMatrices.push(tmpM.matrix.clone());
      }
    }
  });
  const outForestInst = new THREE.InstancedMesh(outFrondGeo, outFrondMat, outFrondMatrices.length);
  outFrondMatrices.forEach((m4, idx) => outForestInst.setMatrixAt(idx, m4));
  outForestInst.instanceMatrix.needsUpdate = true;
  exterior.add(outForestInst);

  // Cool Glacial Moonlight Floor Spill softly seeping inward from the North Arched Windows (Warm vs. Cool Contrast!)
  const coolSpill = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 4.2),
    new THREE.MeshBasicMaterial({
      map: textures.softGlow,
      color: 0x6ea8f0,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  coolSpill.rotation.x = -Math.PI / 2;
  coolSpill.position.set(0, 0.018, northZ + 2.1);
  root.add(coolSpill);

  // 100% GPU-Driven Multi-Layer 3D Snowfall (900 flakes, ZERO per-frame CPU array updates -> Mobile 60fps!)
  const snowCount = 900;
  const snowPos = new Float32Array(snowCount * 3);
  const snowScale = new Float32Array(snowCount);
  const snowSpeedAttr = new Float32Array(snowCount);
  const snowPhase = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 22;
    snowPos[i * 3 + 1] = Math.random() * 10.5;
    // Stratified near, mid, and far depth layers outside the bay windows
    snowPos[i * 3 + 2] = northZ - 0.9 - Math.pow(Math.random(), 1.25) * 16;
    snowScale[i] = 0.55 + Math.random() * 1.15;
    snowSpeedAttr[i] = 0.55 + Math.random() * 0.95;
    snowPhase[i] = Math.random() * Math.PI * 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  snowGeo.setAttribute('aScale', new THREE.BufferAttribute(snowScale, 1));
  snowGeo.setAttribute('aSpeed', new THREE.BufferAttribute(snowSpeedAttr, 1));
  snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(snowPhase, 1));
  const gpuSnowMat = createGPUSnowMaterial();
  exterior.add(new THREE.Points(snowGeo, gpuSnowMat));

  let heavySnow = false;
  function toggleSnowIntensity() {
    heavySnow = !heavySnow;
    gpuSnowMat.uniforms.uSpeed.value = heavySnow ? 1.85 : 1.0;
    gpuSnowMat.uniforms.uWind.value = heavySnow ? 1.55 : 0.65;
    gpuSnowMat.uniforms.uOpacity.value = heavySnow ? 1.0 : 0.88;
    return heavySnow;
  }

  // --- Rich 14-Streak Meteor Shower System! ---
  const meteors = [];
  const meteorGeo = new THREE.CylinderGeometry(0.012, 0.065, 3.2, 8);
  meteorGeo.rotateZ(Math.PI / 2.45);
  for (let m = 0; m < 14; m++) {
    const mMat = new THREE.MeshBasicMaterial({
      color: m % 3 === 0 ? 0xffe6a3 : 0xe8f4ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const mMesh = new THREE.Mesh(meteorGeo, mMat);
    mMesh.position.set(-14, 9, -17);
    exterior.add(mMesh);
    meteors.push({
      mesh: mMesh,
      mat: mMat,
      progress: -1,
      delay: 0,
      speed: 1,
      startX: -9,
      startY: 8.5,
      z: -16,
    });
  }

  // --- Realistic Articulated Galloping Reindeer & Curved-Flight Santa Sleigh ---
  const santaGroup = new THREE.Group();
  santaGroup.position.set(-18, 6.2, -16.5);
  exterior.add(santaGroup);

  const sleighRed = new THREE.MeshStandardMaterial({
    color: 0xb81d28,
    emissive: 0x520b12,
    emissiveIntensity: 0.72,
    roughness: 0.32,
  });
  const goldGlow = new THREE.MeshBasicMaterial({ color: 0xffe296 });
  const deerCoatMat = new THREE.MeshStandardMaterial({
    color: 0x85532c,
    emissive: 0x38200e,
    emissiveIntensity: 0.45,
    roughness: 0.72,
  });
  const deerBellyMat = new THREE.MeshStandardMaterial({
    color: 0xd9c2a3,
    emissive: 0x3b2c1a,
    emissiveIntensity: 0.35,
    roughness: 0.85,
  });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.6 });

  // Sculpted Sleigh with curved bow, gold runners, Santa, and brimming gift sack
  const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.46, 0.58), sleighRed);
  santaGroup.add(sleighBody);
  const sleighFrontCurl = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16, Math.PI), sleighRed);
  sleighFrontCurl.position.set(0.62, 0.06, 0);
  sleighFrontCurl.rotation.z = -Math.PI / 2;
  santaGroup.add(sleighFrontCurl);
  const sleighBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 0.6), sleighRed);
  sleighBack.position.set(-0.54, 0.28, 0);
  sleighBack.rotation.z = 0.28;
  santaGroup.add(sleighBack);
  [-0.29, 0.29].forEach((rz) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.052, 0.048), goldGlow);
    runner.position.set(0.08, -0.32, rz);
    santaGroup.add(runner);
    const curlTip = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 12, Math.PI * 0.85), goldGlow);
    curlTip.position.set(0.86, -0.18, rz);
    curlTip.rotation.z = -Math.PI / 2;
    santaGroup.add(curlTip);
  });

  const santaTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.46, 10), sleighRed);
  santaTorso.position.set(-0.06, 0.42, 0);
  santaGroup.add(santaTorso);
  const santaHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfce1c6 })
  );
  santaHead.position.set(-0.03, 0.72, 0);
  santaGroup.add(santaHead);
  const santaBeard = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.18, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  santaBeard.rotation.x = Math.PI;
  santaBeard.position.set(0.07, 0.62, 0);
  santaGroup.add(santaBeard);
  const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.28, 8), sleighRed);
  santaHat.position.set(-0.06, 0.9, 0);
  santaHat.rotation.z = 0.3;
  santaGroup.add(santaHat);
  const giftSack = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x8b673c, emissive: 0x30200f, emissiveIntensity: 0.45 })
  );
  giftSack.position.set(-0.36, 0.36, 0);
  santaGroup.add(giftSack);

  // 4 Articulated Realistic Galloping Reindeer (Paired team with branching antlers & animated leg joints!)
  const reindeers = [];
  const deerOffsets = [
    [1.65, 0.0, -0.26],
    [1.65, 0.0, 0.26],
    [2.85, 0.06, -0.24],
    [2.85, 0.06, 0.24],
    [3.95, 0.12, 0.0], // Lead Rudolph!
  ];
  deerOffsets.forEach(([dx, dy, dz], d) => {
    const deer = new THREE.Group();
    deer.position.set(dx, dy, dz);

    // Sculpted athletic torso + lighter chest/belly + white tail
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.44, 8, 12), deerCoatMat);
    torso.rotation.z = Math.PI / 2;
    deer.add(torso);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), deerBellyMat);
    chest.position.set(0.18, -0.02, 0);
    deer.add(chest);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), deerBellyMat);
    tail.position.set(-0.32, 0.06, 0);
    tail.rotation.z = 0.7;
    deer.add(tail);

    // Festive red-and-gold bell harness collar
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 14), sleighRed);
    collarRing.rotation.y = Math.PI / 2;
    collarRing.position.set(0.22, 0.06, 0);
    deer.add(collarRing);

    // Articulated Neck + Sculpted Stag Head + Branching Multi-Tine Antlers
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0.24, 0.08, 0);
    deer.add(neckPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 0.3, 10), deerCoatMat);
    neck.position.set(0.07, 0.13, 0);
    neck.rotation.z = -0.38;
    neckPivot.add(neck);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), deerCoatMat);
    skull.scale.set(1.25, 0.85, 0.8);
    skull.position.set(0.17, 0.27, 0);
    neckPivot.add(skull);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.054, 0.15, 8), deerBellyMat);
    muzzle.rotation.z = -Math.PI / 2.2;
    muzzle.position.set(0.28, 0.24, 0);
    neckPivot.add(muzzle);

    // Ears & branching majestic antlers
    [-0.06, 0.06].forEach((az) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 6), deerCoatMat);
      ear.position.set(0.12, 0.34, az * 1.1);
      ear.rotation.set(az * 4, 0, 0.45);
      neckPivot.add(ear);

      // Main antler beam + two branching tines
      const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.016, 0.32, 6), goldGlow);
      mainBeam.position.set(0.14, 0.44, az);
      mainBeam.rotation.set(az * 4.2, 0, 0.32);
      neckPivot.add(mainBeam);
      const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 0.15, 5), goldGlow);
      tine1.position.set(0.21, 0.47, az * 1.35);
      tine1.rotation.set(az * 3, 0, -0.45);
      neckPivot.add(tine1);
      const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.13, 5), goldGlow);
      tine2.position.set(0.16, 0.56, az * 1.45);
      tine2.rotation.set(az * 4.5, 0, -0.2);
      neckPivot.add(tine2);
    });

    // Lead Rudolph's luminous red nose!
    if (d === 4) {
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xff3b30 })
      );
      nose.position.set(0.37, 0.24, 0);
      neckPivot.add(nose);
    }

    // Articulated Front & Back Leg Pivots (Real galloping reach-and-kick!)
    const makeLegPivot = (xPos, zPos) => {
      const pivot = new THREE.Group();
      pivot.position.set(xPos, -0.06, zPos);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.22, 7), deerCoatMat);
      upper.position.y = -0.1;
      pivot.add(upper);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.2, 7), deerCoatMat);
      lower.position.set(-0.02, -0.27, 0);
      lower.rotation.z = 0.22;
      pivot.add(lower);
      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.03), hoofMat);
      hoof.position.set(-0.04, -0.37, 0);
      pivot.add(hoof);
      deer.add(pivot);
      return pivot;
    };

    const flLeg = makeLegPivot(0.2, 0.075);
    const frLeg = makeLegPivot(0.2, -0.075);
    const blLeg = makeLegPivot(-0.2, 0.075);
    const brLeg = makeLegPivot(-0.2, -0.075);

    const rein = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.014, 0.014), goldGlow);
    rein.position.set(-0.56, 0.1, 0);
    deer.add(rein);

    santaGroup.add(deer);
    reindeers.push({
      group: deer,
      neckPivot,
      flLeg,
      frLeg,
      blLeg,
      brLeg,
      baseY: dy,
      phase: d * 0.95,
    });
  });

  // Shimmering Golden Stardust Trail behind Santa's Sleigh
  const trailCount = 70;
  const trailPos = new Float32Array(trailCount * 3);
  for (let i = 0; i < trailCount; i++) {
    trailPos[i * 3] = -0.8 - (i / trailCount) * 7.5;
    trailPos[i * 3 + 1] = (Math.random() - 0.5) * 0.45;
    trailPos[i * 3 + 2] = (Math.random() - 0.5) * 0.45;
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const santaTrail = new THREE.Points(
    trailGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: 0xffe49e,
      size: 0.26,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  santaGroup.add(santaTrail);

  let santaActive = true;
  let santaProgress = 0.18; // Start visible soon after entering so users catch the magic!
  let santaCooldown = 0;

  // --- 5. Grand Carved Limestone Fireplace + Warm-Lit Main Family Portrait (Replaces Dark Mirror!) ---
  const hearthGroup = new THREE.Group();
  hearthGroup.position.set(ROOM_W / 2 - 0.48, 0, -0.75);
  root.add(hearthGroup);

  const hearthSlab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 3.65), matLimestone);
  hearthSlab.position.set(-0.22, 0.08, 0);
  hearthSlab.receiveShadow = true;
  hearthGroup.add(hearthSlab);

  const chimneyUpper = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.65, 2.9), matLimestone);
  chimneyUpper.position.set(0.05, 3.55, 0);
  chimneyUpper.castShadow = true;
  chimneyUpper.receiveShadow = true;
  hearthGroup.add(chimneyUpper);

  [-1.02, 1.02].forEach((z) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.56, 0.82), matLimestone);
    pier.position.set(0.0, 0.94, z);
    pier.castShadow = true;
    pier.receiveShadow = true;
    hearthGroup.add(pier);
  });

  // Carved Limestone Mantel with Sculpted Beveled Profile & Corbel Brackets
  const mantel = new THREE.Mesh(createRoundedBoxGeometry(1.26, 0.19, 3.28, 0.035, 3), matLimestone);
  mantel.position.set(-0.08, 1.78, 0);
  mantel.castShadow = true;
  mantel.receiveShadow = true;
  hearthGroup.add(mantel);
  [-1.08, 1.08].forEach((cz) => {
    const corbel = new THREE.Mesh(createRoundedBoxGeometry(0.32, 0.34, 0.24, 0.04, 2), matLimestone);
    corbel.position.set(-0.56, 1.54, cz);
    hearthGroup.add(corbel);
  });

  const fireboxBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.35, 1.36),
    new THREE.MeshStandardMaterial({ color: 0x1c1411, roughness: 0.95 })
  );
  fireboxBack.position.set(0.36, 0.84, 0);
  hearthGroup.add(fireboxBack);

  const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.95 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff5a12,
    emissive: 0xff4500,
    emissiveIntensity: 2.1,
    roughness: 0.6,
  });
  const emberBed = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.95), emberMat);
  emberBed.position.set(0.06, 0.24, 0);
  hearthGroup.add(emberBed);

  [
    [0.05, 0.36, -0.18, 0.2, 0.18],
    [0.08, 0.37, 0.16, -0.18, -0.22],
    [0.02, 0.48, 0.0, 0.08, 0.05],
  ].forEach(([lx, ly, lz, rx, rz]) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.82, 8), logMat);
    log.rotation.set(Math.PI / 2 + rx, 0, rz);
    log.position.set(lx, ly, lz);
    hearthGroup.add(log);
  });

  // Volumetric Animated GLSL Organic Hearth Fire (Replaces sharp geometric cones!)
  const volFireMat = createVolumetricFireMaterial();
  const firePlaneGeo = new THREE.PlaneGeometry(0.95, 0.92, 8, 12);
  [
    { x: 0.04, z: 0.0, ry: -Math.PI / 2 },
    { x: 0.06, z: -0.05, ry: -Math.PI / 2 + 0.42 },
    { x: 0.06, z: 0.05, ry: -Math.PI / 2 - 0.42 },
  ].forEach((fp) => {
    const fm = new THREE.Mesh(firePlaneGeo, volFireMat);
    fm.position.set(fp.x, 0.72, fp.z);
    fm.rotation.y = fp.ry;
    hearthGroup.add(fm);
  });

  // Warm flickering fire light (Non-shadow PointLight: eliminates 6 expensive cube shadow passes per frame!)
  const fireLight = new THREE.PointLight(0xff8e3c, 5.4, 12.5, 1.55);
  fireLight.position.set(-0.62, 0.88, 0);
  hearthGroup.add(fireLight);

  const sparkCount = 28;
  const sparkPos = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 0.28;
    sparkPos[i * 3 + 1] = 0.3 + Math.random() * 1.05;
    sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const fireSparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: 0xffb85c,
      size: 0.09,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  hearthGroup.add(fireSparks);

  // Refined Sleek Mantel Garland (Tapered pine sprigs, NOT messy clumps!)
  const sprigGeo = new THREE.ConeGeometry(0.065, 0.24, 6);
  for (let i = 0; i < 34; i++) {
    const t = i / 33;
    const z = -1.54 + t * 3.08;
    const sag = Math.sin(t * Math.PI) * 0.04;
    const sprig = new THREE.Mesh(sprigGeo, matPine);
    sprig.position.set(-0.68, 1.9 - sag, z);
    sprig.rotation.set(Math.PI / 2 + (i % 2 === 0 ? 0.35 : -0.35), 0, (i % 3 - 1) * 0.3);
    hearthGroup.add(sprig);
    if (i % 4 === 0) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffdf94 })
      );
      bulb.position.set(-0.74, 1.91 - sag, z);
      hearthGroup.add(bulb);
    }
  }
  // Refined brass taper candlesticks on mantel
  [[-1.18, 0.34], [-0.94, 0.24], [0.94, 0.24], [1.18, 0.34]].forEach(([cz, ch]) => {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.052, ch, 10), matBrass);
    holder.position.set(-0.3, 1.87 + ch / 2, cz);
    hearthGroup.add(holder);
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.017, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0xf6eedc, roughness: 0.7 })
    );
    candle.position.set(-0.3, 1.87 + ch + 0.11, cz);
    hearthGroup.add(candle);
    const cFlame = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffda75 })
    );
    cFlame.scale.set(0.7, 1.45, 0.7);
    cFlame.position.set(-0.3, 1.87 + ch + 0.25, cz);
    hearthGroup.add(cFlame);
  });

  // Grand Warm-Lit Family Holiday Portrait above Mantel (Synced to User's Main Photo #1 + Clickable!)
  const hearthFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 1.56), matBrass);
  hearthFrame.position.set(-0.44, 2.8, 0);
  hearthGroup.add(hearthFrame);
  const hearthMatBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 1.24, 1.42),
    new THREE.MeshStandardMaterial({ color: 0xf4ecdd, roughness: 0.85 })
  );
  hearthMatBoard.position.set(-0.445, 2.8, 0);
  hearthGroup.add(hearthMatBoard);

  const hearthPortraitMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x3b2a18,
    emissiveIntensity: 0.28,
    roughness: 0.32,
  });
  const hearthPortraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.06), hearthPortraitMat);
  hearthPortraitPlane.rotation.y = -Math.PI / 2;
  hearthPortraitPlane.position.set(-0.492, 2.8, 0);
  hearthGroup.add(hearthPortraitPlane);

  registerInteractive(hearthPortraitPlane, {
    type: 'photo',
    photoIndex: 0,
    label: '点击壁炉全家主相框 · 放大查看或替换专属合照',
  });

  // Warm picture lamp + additive glow halo (zero extra PointLight shader cost!)
  const picLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 10), matBrass);
  picLamp.rotation.x = Math.PI / 2;
  picLamp.position.set(-0.66, 3.62, 0);
  hearthGroup.add(picLamp);
  const picBracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.04), matBrass);
  picBracket.position.set(-0.52, 3.62, 0);
  hearthGroup.add(picBracket);
  const picGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textures.softGlow, color: 0xffd58a, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  picGlow.position.set(-0.66, 3.55, 0);
  picGlow.scale.set(1.2, 0.45, 1);
  hearthGroup.add(picGlow);

  // Clickable Hearth Firebox (Stoke the flames with an ember burst!)
  const fireHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 1.0, 1.2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  fireHit.position.set(-0.08, 0.65, 0);
  hearthGroup.add(fireHit);
  registerInteractive(fireHit, {
    type: 'hearth-fire',
    label: '点击壁炉柴火 · 拨旺炉火升腾暖金火星',
  });

  // Rich Flanking Fireplace Architecture (Left: Brass Tools, Hurricane Candles, Botanical Painting, Mini Cypress Urn;
  // Right: Firewood Cradle, Grand Swinging-Pendulum Estate Grandfather Clock!)
  // 1) Brass Fireplace Tool Stand (Left of Hearth)
  const toolStand = new THREE.Group();
  toolStand.position.set(-0.48, 0.16, -1.48);
  hearthGroup.add(toolStand);
  toolStand.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 14), matBrass));
  const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.72, 8), matBrass);
  standRod.position.y = 0.36;
  toolStand.add(standRod);
  [-0.05, 0.05].forEach((tz) => {
    const tool = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6), matDarkIron);
    tool.position.set(0.02, 0.34, tz);
    toolStand.add(tool);
  });

  // 2) Potted Frosted Mini Cypress in Antique Brass Urn (Far-Left of Hearth)
  const urnGroup = new THREE.Group();
  urnGroup.position.set(-0.18, 0, -2.55);
  hearthGroup.add(urnGroup);
  const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.44, 16), matBrass);
  urn.position.y = 0.22;
  urnGroup.add(urn);
  for (let c = 0; c < 3; c++) {
    const cy = new THREE.Mesh(new THREE.ConeGeometry(0.26 - c * 0.06, 0.52, 10), matPine);
    cy.position.y = 0.62 + c * 0.32;
    urnGroup.add(cy);
  }
  const urnWallFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.78), matBrass);
  urnWallFrame.position.set(0.36, 2.7, -2.55);
  hearthGroup.add(urnWallFrame);
  const urnArtTex = new THREE.TextureLoader().load(
    textures.botanicalArtUrl
  );
  urnArtTex.colorSpace = THREE.SRGBColorSpace;
  const urnWallArt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.92),
    new THREE.MeshStandardMaterial({ map: urnArtTex, emissive: 0x3b2c1a, emissiveIntensity: 0.25, roughness: 0.5 })
  );
  urnWallArt.rotation.y = -Math.PI / 2;
  urnWallArt.position.set(0.325, 2.7, -2.55);
  hearthGroup.add(urnWallArt);

  // 3) Grand Antique Walnut & Brass Grandfather Clock (Right of Fireplace — Real Swinging Pendulum + Clickable Chime!)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-0.08, 0, 2.85);
  hearthGroup.add(clockGroup);

  const clkBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.62), matWalnut);
  clkBase.position.y = 0.21;
  clkBase.castShadow = true;
  clockGroup.add(clkBase);
  const clkWaist = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.25, 0.48), matWalnut);
  clkWaist.position.y = 1.04;
  clkWaist.castShadow = true;
  clockGroup.add(clkWaist);
  const clkGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.98),
    new THREE.MeshPhysicalMaterial({ color: 0xfff5dc, transparent: true, opacity: 0.2, roughness: 0.08 })
  );
  clkGlass.rotation.y = -Math.PI / 2;
  clkGlass.position.set(-0.195, 1.04, 0);
  clockGroup.add(clkGlass);

  // Swinging Brass Pendulum inside glass waist!
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(-0.14, 1.48, 0);
  clockGroup.add(pendulumPivot);
  const pendRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), matBrass);
  pendRod.position.y = -0.36;
  pendulumPivot.add(pendRod);
  const pendBob = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 18), matBrass);
  pendBob.rotation.z = Math.PI / 2;
  pendBob.position.y = -0.74;
  pendulumPivot.add(pendBob);

  // Clock Hood & Luminous Ivory Dial Face
  const clkHood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.58), matWalnut);
  clkHood.position.y = 1.98;
  clockGroup.add(clkHood);
  const clkCrown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18, Math.PI), matBrass);
  clkCrown.rotation.y = Math.PI / 2;
  clkCrown.position.set(-0.12, 2.31, 0);
  clockGroup.add(clkCrown);
  const clkDial = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, 20),
    new THREE.MeshStandardMaterial({ color: 0xfbf3e4, emissive: 0xc8a262, emissiveIntensity: 0.85, roughness: 0.35 })
  );
  clkDial.rotation.y = -Math.PI / 2;
  clkDial.position.set(-0.245, 1.98, 0);
  clockGroup.add(clkDial);
  const clkHourHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.11, 0.015), matDarkIron);
  clkHourHand.position.set(-0.252, 2.02, 0.02);
  clkHourHand.rotation.x = 0.5;
  clockGroup.add(clkHourHand);
  const clkMinHand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.16, 0.012), matDarkIron);
  clkMinHand.position.set(-0.254, 2.04, -0.02);
  clkMinHand.rotation.x = -0.35;
  clockGroup.add(clkMinHand);

  const clkMeta = {
    type: 'grandfather-clock',
    label: '点击复古落地大摆钟 · 敲响平安夜零点钟声',
  };
  registerInteractive(clkHood, clkMeta);
  registerInteractive(clkWaist, clkMeta);
  registerInteractive(clkDial, clkMeta);

  // Twin Nutcracker Sentries flanking the Fireplace Hearth!
  [-1.95, 1.95].forEach((nz, nIdx) => {
    const nut = new THREE.Group();
    nut.position.set(-0.22, 0, nz);
    nut.rotation.y = -Math.PI / 2;
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.32), matWalnut);
    pedestal.position.y = 0.07;
    nut.add(pedestal);
    const legs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.36, 10),
      new THREE.MeshStandardMaterial({ color: 0x1b2436, roughness: 0.6 })
    );
    legs.position.y = 0.32;
    nut.add(legs);
    const jacket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.1, 0.38, 10),
      new THREE.MeshStandardMaterial({ color: nIdx === 0 ? 0x8a1824 : 0x1a422b, roughness: 0.5 })
    );
    jacket.position.y = 0.68;
    nut.add(jacket);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 10), matBrass);
    belt.position.y = 0.56;
    nut.add(belt);
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.2, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4d8ba, roughness: 0.65 })
    );
    head.position.y = 0.96;
    nut.add(head);
    const crownHat = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.26, 10), matDarkIron);
    crownHat.position.y = 1.18;
    nut.add(crownHat);
    hearthGroup.add(nut);
  });

  // Wall sconces flanking the fireplace
  [-1.95, 1.95].forEach((sz) => {
    const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.14), matBrass);
    backplate.position.set(0.38, 2.75, sz);
    hearthGroup.add(backplate);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 0.24, 18, 1, true),
      new THREE.MeshStandardMaterial({
        map: textures.pleatedShade,
        bumpMap: textures.pleatedShadeBump,
        bumpScale: 0.014,
        emissive: 0xffba5c,
        emissiveMap: textures.pleatedShade,
        emissiveIntensity: 0.85,
        side: THREE.DoubleSide,
      })
    );
    shade.position.set(0.18, 2.86, sz);
    hearthGroup.add(shade);
  });

  // 5 Interactive Sculpted Knit Family Stockings with Pop-Out Surprise Charm!
  const stockingMeshes = [];
  const stockingColors = [0x8b1e24, 0x1d422e, 0x7c1c24, 0x9e773c, 0x1c3d2a];
  const stockingZs = [-1.22, -0.84, 0.0, 0.84, 1.22];
  for (let s = 0; s < 5; s++) {
    const sGroup = new THREE.Group();
    const sz = stockingZs[s];
    sGroup.position.set(-0.74, 1.72, sz);

    const sMat = new THREE.MeshStandardMaterial({ color: stockingColors[s], roughness: 0.9 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: 0xf4ead7, roughness: 0.95 });

    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), matBrass);
    hook.position.y = 0.02;
    sGroup.add(hook);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.065, 0.095, 12), cuffMat);
    cuff.scale.set(0.65, 1, 1.15);
    cuff.position.y = -0.05;
    sGroup.add(cuff);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.24, 12), sMat);
    leg.scale.set(0.65, 1, 1.1);
    leg.position.y = -0.2;
    sGroup.add(leg);
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), cuffMat);
    heel.scale.set(0.68, 0.9, 1.0);
    heel.position.set(0, -0.32, -0.01);
    sGroup.add(heel);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.09, 6, 10), sMat);
    foot.rotation.x = Math.PI / 2;
    foot.scale.set(0.7, 1, 1);
    foot.position.set(0, -0.33, 0.055);
    sGroup.add(foot);

    // Mini glowing star charm that pops up from the stocking cuff when clicked!
    const charm = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.048, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe49e })
    );
    charm.position.set(0, 0.02, 0);
    charm.visible = false;
    sGroup.add(charm);

    hearthGroup.add(sGroup);
    stockingMeshes.push({ group: sGroup, charm, index: s, sway: 0, opened: false });
    const stMeta = {
      type: 'stocking',
      index: s,
      label: `点击第 ${s + 1} 只圣诞袜 · 取出里面的家人彩蛋`,
    };
    registerInteractive(cuff, stMeta);
    registerInteractive(leg, stMeta);
    registerInteractive(foot, stMeta);
  }

  // Stacked Textured Birch Firewood Basket tucked cleanly beside hearth
  const woodBin = new THREE.Group();
  woodBin.position.set(-0.16, 0.0, 2.15);
  hearthGroup.add(woodBin);
  const cradleRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 18, Math.PI), matDarkIron);
  cradleRing.rotation.set(0, Math.PI / 2, Math.PI);
  cradleRing.position.set(0, 0.3, 0);
  woodBin.add(cradleRing);
  const birchMat = new THREE.MeshStandardMaterial({ map: textures.birchBark, roughness: 0.92 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const bLog = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.52, 8), birchMat);
      bLog.rotation.z = Math.PI / 2;
      bLog.position.set(0, 0.1 + row * 0.11, -0.2 + col * 0.135 + row * 0.065);
      woodBin.add(bLog);
    }
  }

  // --- 6. Solid Textured Walkable Grand Estate Staircase (South-West Corner + Under-Stair Paneling & Hall Nook!) ---
  const stairGroup = new THREE.Group();
  stairGroup.position.set(-5.95, 0, 1.85);
  root.add(stairGroup);

  const runnerMat = new THREE.MeshStandardMaterial({
    map: textures.persianRug,
    bumpMap: textures.fabricBump,
    bumpScale: 0.015,
    roughness: 0.9,
  });
  const stepCount = 12;
  const stepRise = 0.245;
  const stepRun = 0.295;

  for (let i = 0; i < stepCount; i++) {
    const topY = (i + 1) * stepRise;
    const sz = i * stepRun;
    // Solid full-height stair riser block underneath each step (completely solid entity, no floating slats!)
    const riserBlock = new THREE.Mesh(new THREE.BoxGeometry(1.78, topY, stepRun + 0.02), matWalnut);
    riserBlock.position.set(0.89, topY / 2, sz + stepRun / 2);
    riserBlock.castShadow = true;
    riserBlock.receiveShadow = true;
    stairGroup.add(riserBlock);

    // Textured oak overhanging tread bullnose
    const tread = new THREE.Mesh(createRoundedBoxGeometry(1.82, 0.048, stepRun + 0.05, 0.014, 2), matFloor);
    tread.position.set(0.89, topY + 0.01, sz + stepRun / 2 - 0.015);
    tread.receiveShadow = true;
    stairGroup.add(tread);

    // Woven Persian/Burgundy Stair Carpet Runner + Antique Brass Stair Rod!
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.018, stepRun + 0.03), runnerMat);
    runner.position.set(0.89, topY + 0.038, sz + stepRun / 2 - 0.01);
    stairGroup.add(runner);
    const runnerRiser = new THREE.Mesh(new THREE.BoxGeometry(1.06, stepRise, 0.018), runnerMat);
    runnerRiser.position.set(0.89, topY - stepRise / 2, sz - 0.005);
    stairGroup.add(runnerRiser);

    const stairRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.16, 10), matBrass);
    stairRod.rotation.z = Math.PI / 2;
    stairRod.position.set(0.89, topY + 0.036, sz + 0.01);
    stairGroup.add(stairRod);

    // Turned walnut baluster on inner edge
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.96, 8), matWalnut);
    bal.position.set(1.7, topY + 0.48, sz + stepRun / 2);
    stairGroup.add(bal);
  }

  // Sculpted Under-Stair Recessed Wainscoting Trim + Hallway Entry Bench with Vintage Suitcase & Gifts!
  const underTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 2.2), matWalnut);
  underTrim.position.set(1.81, 0.8, 2.35);
  stairGroup.add(underTrim);
  const hallBench = new THREE.Group();
  hallBench.position.set(2.32, 0, 2.75);
  stairGroup.add(hallBench);
  const hbSeat = new THREE.Mesh(createRoundedBoxGeometry(0.56, 0.12, 1.25, 0.03, 2), matVelvetBurgundy);
  hbSeat.position.y = 0.46;
  hallBench.add(hbSeat);
  [[-0.22, -0.52], [0.22, -0.52], [-0.22, 0.52], [0.22, 0.52]].forEach(([bx, bz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.44, 8), matWalnut);
    leg.position.set(bx, 0.22, bz);
    hallBench.add(leg);
  });
  // Vintage Leather Holiday Suitcase & Brass Lantern resting on bench
  const suitcase = new THREE.Mesh(
    createRoundedBoxGeometry(0.36, 0.18, 0.52, 0.025, 2),
    new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.45 })
  );
  suitcase.position.set(0, 0.61, 0.22);
  suitcase.rotation.y = 0.18;
  hallBench.add(suitcase);
  const scStrap = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.19, 0.04), matBrass);
  scStrap.position.set(0, 0.61, 0.1);
  hallBench.add(scStrap);

  const railLen = Math.hypot(stepCount * stepRun, stepCount * stepRise);
  const railAngle = Math.atan2(stepCount * stepRise, stepCount * stepRun);
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, railLen + 0.22), matWalnut);
  handrail.position.set(1.7, stepCount * stepRise * 0.5 + 1.0, stepCount * stepRun * 0.5);
  handrail.rotation.x = -railAngle;
  stairGroup.add(handrail);

  // Sleek tapered pine garland + micro-lights along banister
  for (let g = 0; g < 22; g++) {
    const t = g / 21;
    const gx = 1.76;
    const gy = 1.02 + t * (stepCount * stepRise);
    const gz = t * (stepCount * stepRun);
    const sp = new THREE.Mesh(sprigGeo, matPine);
    sp.position.set(gx, gy, gz);
    sp.rotation.set(Math.PI / 2 - railAngle, 0, g % 2 === 0 ? 0.3 : -0.3);
    stairGroup.add(sp);
    if (g % 3 === 0) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe296 })
      );
      bulb.position.set(gx + 0.07, gy + 0.04, gz);
      stairGroup.add(bulb);
    }
  }

  const newel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.24, 0.24), matWalnut);
  newel.position.set(1.7, 0.62, -0.05);
  stairGroup.add(newel);
  const newelFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), matBrass);
  newelFinial.position.set(1.7, 1.32, -0.05);
  stairGroup.add(newelFinial);

  // Solid 2nd-Floor Upper Gallery Landing + Balcony Balustrade overlooking the Grand Hall!
  const landingY = stepCount * stepRise;
  const landing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 1.9), matWalnut);
  landing.position.set(0.95, landingY - 0.14, stepCount * stepRun + 0.65);
  landing.receiveShadow = true;
  stairGroup.add(landing);
  const landingRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.85), matWalnut);
  landingRail.position.set(1.98, landingY + 0.96, stepCount * stepRun + 0.65);
  stairGroup.add(landingRail);
  for (let lb = 0; lb < 6; lb++) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.96, 8), matWalnut);
    bal.position.set(1.98, landingY + 0.48, stepCount * stepRun - 0.1 + lb * 0.32);
    stairGroup.add(bal);
  }

  // --- Triggers ---
  function triggerWishMeteorShower() {
    // Launch a rich 14-meteor staggered shower + summon Santa's Sleigh!
    meteors.forEach((m, idx) => {
      m.delay = idx * 0.14 + Math.random() * 0.1;
      m.progress = 0;
      m.speed = 0.85 + Math.random() * 0.55;
      m.startX = -11 + Math.random() * 14;
      m.startY = 6.8 + Math.random() * 3.5;
      m.z = -15 - Math.random() * 6;
    });
    // Also trigger Santa Sleigh flyby if not currently mid-screen
    if (!santaActive || santaProgress > 0.72) {
      santaActive = true;
      santaProgress = 0;
      santaCooldown = 0;
    }
  }

  function triggerStockingSway(index) {
    if (stockingMeshes[index]) {
      stockingMeshes[index].sway = 1.0;
      stockingMeshes[index].opened = true;
      stockingMeshes[index].charm.visible = true;
    }
  }

  let fireBoost = 0;
  function triggerStokeFire() {
    fireBoost = 1.0;
  }

  function triggerSkyLanterns(count = 7) {
    for (let i = 0; i < count; i++) {
      const sl = skyLanternPool[skyLanternCursor % skyLanternPool.length];
      skyLanternCursor++;
      sl.active = true;
      sl.age = -i * 0.28;
      sl.life = 15 + Math.random() * 5;
      sl.speedY = 0.52 + Math.random() * 0.34;
      sl.group.position.set(
        (Math.random() - 0.5) * 9.5,
        0.5 + Math.random() * 0.9,
        northZ - 3.0 - Math.random() * 7.5
      );
      sl.group.scale.setScalar(0.8 + Math.random() * 0.45);
      sl.group.visible = false;
    }
  }

  function toggleFrenchDoor(forceOpen) {
    frenchDoorOpen = typeof forceOpen === 'boolean' ? forceOpen : !frenchDoorOpen;
    return frenchDoorOpen;
  }

  function triggerSnowmanDance() {
    snowmanDance = 2.6;
  }

  // Launch 5 peaceful ambient sky lanterns on startup!
  triggerSkyLanterns(5);

  function updateHearthPortraitTexture(texture) {
    hearthPortraitMat.map = texture;
    hearthPortraitMat.needsUpdate = true;
  }

  function update(time, dt, mood) {
    // 100% GPU Snowfall Uniform Tick (Zero CPU vertex loop!)
    gpuSnowMat.uniforms.uTime.value = time;

    auroraMat.uniforms.uTime.value = time;
    auroraMat.uniforms.uIntensity.value = mood === 'aurora' ? 0.88 : 0.48;
    auroraMat2.uniforms.uTime.value = time * 0.85 + 2.1;
    auroraMat2.uniforms.uIntensity.value = mood === 'aurora' ? 0.78 : 0.42;

    // Gentle indoor golden dust motes floating in warm firelight
    const mArr = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      mArr[i * 3 + 1] += Math.sin(time * 0.6 + i) * 0.04 * dt;
      mArr[i * 3] += Math.cos(time * 0.4 + i * 1.3) * 0.04 * dt;
    }
    moteGeo.attributes.position.needsUpdate = true;

    // 14-Streak Meteor Shower
    meteors.forEach((m) => {
      if (m.progress < 0) return;
      if (m.delay > 0) {
        m.delay -= dt;
        return;
      }
      m.progress += dt * m.speed;
      if (m.progress > 1) {
        m.progress = -1;
        m.mat.opacity = 0;
      } else {
        m.mesh.position.set(m.startX + m.progress * 11, m.startY - m.progress * 4.2, m.z);
        m.mat.opacity = Math.sin(m.progress * Math.PI);
      }
    });

    // Realistic Galloping Reindeer & Curved-Arc Banked Santa Sleigh Flight!
    if (santaActive) {
      santaProgress += dt * 0.068;
      if (santaProgress > 1) {
        santaActive = false;
        santaCooldown = 14;
        santaGroup.visible = false;
      } else {
        santaGroup.visible = true;
        // Curved 3D sweeping arc soaring ABOVE the snow-capped pine treetops right across the moonlit sky!
        const p = santaProgress;
        const sx = THREE.MathUtils.lerp(-16.5, 16.5, p);
        const sy = 6.35 + Math.sin(p * Math.PI) * 1.65 + Math.sin(time * 2.2) * 0.14;
        const sz = -17.8 + Math.sin(p * Math.PI) * 4.2;
        santaGroup.position.set(sx, sy, sz);

        // Compute tangent heading so sleigh turns & banks naturally into the arc!
        const dxdp = 33.0;
        const dydp = Math.cos(p * Math.PI) * Math.PI * 1.65;
        const dzdp = Math.cos(p * Math.PI) * Math.PI * 4.2;
        santaGroup.rotation.y = Math.atan2(-dzdp, dxdp);
        santaGroup.rotation.z = Math.atan2(dydp, dxdp) * 0.85;
        santaGroup.rotation.x = Math.sin(p * Math.PI * 2) * 0.12; // Natural banking roll

        // True articulated galloping stride for all 5 reindeer!
        reindeers.forEach((rd) => {
          const stride = time * 10.5 + rd.phase;
          const bound = Math.sin(stride);
          const pitch = Math.cos(stride);
          rd.group.position.y = rd.baseY + bound * 0.16;
          rd.group.rotation.z = pitch * 0.18;
          rd.neckPivot.rotation.z = -pitch * 0.16;
          // Front legs reach forward & sweep down; back legs kick opposite!
          rd.flLeg.rotation.z = Math.sin(stride + 0.3) * 0.78;
          rd.frLeg.rotation.z = Math.sin(stride + 0.75) * 0.78;
          rd.blLeg.rotation.z = -Math.sin(stride - 0.25) * 0.82;
          rd.brLeg.rotation.z = -Math.sin(stride + 0.2) * 0.82;
        });
      }
    } else {
      santaCooldown -= dt;
      if (santaCooldown <= 0) {
        santaActive = true;
        santaProgress = 0;
      }
    }

    // Smooth Double French Terrace Door Hinged Swing Animation!
    const targetDoorAng = frenchDoorOpen ? 1.52 : 0;
    frenchDoorAngle = THREE.MathUtils.lerp(frenchDoorAngle, targetDoorAng, Math.min(1, dt * 4.2));
    doorLeftPivot.rotation.y = frenchDoorAngle;
    doorRightPivot.rotation.y = -frenchDoorAngle;

    // Dancing Snowman Family of THREE (Synchronized joyful hop, waving arms & spinning hats!)
    if (snowmanDance > 0) {
      snowmanDance = Math.max(0, snowmanDance - dt);
      const t = snowmanDance;
      snowmen.forEach((sm) => {
        sm.group.position.y = Math.abs(Math.sin(t * 7.5 + sm.phase)) * 0.38;
        sm.group.rotation.y = sm.baseRotY + Math.sin(t * 5.0 + sm.phase) * 0.32;
        sm.armL.rotation.z = Math.sin(t * 14 + sm.phase) * 0.42;
        sm.armR.rotation.z = -Math.sin(t * 14 + sm.phase) * 0.42;
        sm.hatGroup.position.y = 1.66 + Math.abs(Math.sin(t * 7.5 + sm.phase)) * 0.46;
        sm.hatGroup.rotation.y += dt * 8.5;
      });
    } else {
      snowmen.forEach((sm) => {
        sm.group.position.y = THREE.MathUtils.lerp(sm.group.position.y, 0, Math.min(1, dt * 6));
        sm.group.rotation.y = THREE.MathUtils.lerp(sm.group.rotation.y, sm.baseRotY, Math.min(1, dt * 5));
        sm.hatGroup.position.y = THREE.MathUtils.lerp(sm.hatGroup.position.y, 1.66, Math.min(1, dt * 6));
        sm.armL.rotation.z = Math.sin(time * 1.6 + sm.phase) * 0.08;
        sm.armR.rotation.z = -Math.sin(time * 1.6 + sm.phase) * 0.08;
      });
    }

    // Rising Glowing Chinese Sky Lanterns
    skyLanternPool.forEach((sl) => {
      if (!sl.active) return;
      sl.age += dt;
      if (sl.age < 0) return;
      sl.group.visible = true;
      if (sl.age >= sl.life) {
        sl.active = false;
        sl.group.visible = false;
        return;
      }
      sl.group.position.y += sl.speedY * dt;
      sl.group.position.x += Math.sin(time * 0.7 + sl.driftPhase) * 0.25 * dt;
      sl.group.rotation.z = Math.sin(time * 1.2 + sl.driftPhase) * 0.08;
      const fade = sl.age < 1 ? sl.age : sl.age > sl.life - 2.5 ? (sl.life - sl.age) / 2.5 : 1;
      sl.mat.opacity = Math.max(0, Math.min(0.92, fade * 0.92));
    });

    // Swinging Grandfather Clock Pendulum
    pendulumPivot.rotation.x = Math.sin(time * 2.8) * 0.16;

    // Volumetric GLSL Fireplace Flame & Stoke Boost
    fireBoost = Math.max(0, fireBoost * Math.exp(-1.1 * dt));
    volFireMat.uniforms.uTime.value = time;
    volFireMat.uniforms.uBoost.value = fireBoost;
    const flicker = 0.88 + Math.sin(time * 11.3) * 0.08 + Math.sin(time * 19.7) * 0.05;
    fireLight.intensity = ((mood === 'candlelight' ? 6.4 : 5.0) + fireBoost * 3.8) * flicker;

    const sArr = sparkGeo.attributes.position.array;
    for (let i = 0; i < sparkCount; i++) {
      sArr[i * 3 + 1] += (0.45 + (i % 4) * 0.12) * dt;
      sArr[i * 3 + 2] += Math.sin(time * 3 + i) * 0.12 * dt;
      if (sArr[i * 3 + 1] > 1.38) {
        sArr[i * 3 + 1] = 0.28;
        sArr[i * 3 + 2] = (Math.random() - 0.5) * 0.72;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;

    // Stocking sway & floating charm
    stockingMeshes.forEach((st) => {
      if (st.sway > 0.001) {
        st.sway *= Math.exp(-3.2 * dt);
        st.group.rotation.x = Math.sin(time * 14 + st.index) * 0.26 * st.sway;
      } else {
        st.group.rotation.x = 0;
      }
      if (st.opened) {
        st.charm.position.y = 0.12 + Math.sin(time * 3.2 + st.index) * 0.035;
        st.charm.rotation.y += dt * 2.2;
      }
    });
  }

  return {
    root,
    fireLight,
    triggerWishMeteorShower,
    triggerStockingSway,
    triggerStokeFire,
    triggerSkyLanterns,
    triggerSnowmanDance,
    toggleFrenchDoor,
    toggleSnowIntensity,
    updateHearthPortraitTexture,
    update,
  };
}
