import * as THREE from 'three';
import { createGPUFairyLightsMaterial } from './geometryUtils.js';

const TREE_GIFT_EGGS = [
  { figurine: 'bear', title: '圣诞红围巾小熊', icon: '🧸', text: '一只戴着圣诞帽与红围巾的守护小熊跳了出来！愿你新的一年被温柔紧紧抱住，永远童心未泯。' },
  { figurine: 'lantern', title: '祥瑞宫灯 · 平安喜乐', icon: '🏮', text: '东方祥瑞红宫灯为你点亮：愿岁岁年年、灯火长明、平安顺遂、阖家喜乐！' },
  { figurine: 'yuanbao', title: '招财金元宝 · 福运绵长', icon: '🧧', text: '传统金元宝彩蛋开启！祝你 2027 年财源广进、万事胜意、好事接踵而来！' },
  { figurine: 'koi', title: '鸿运锦鲤 · 心想事成', icon: '🎏', text: '国风好运锦鲤跃出礼盒！愿你悄悄许下的每一个心愿，都能在新的一年如期绽放。' },
  { figurine: 'bear', title: '暖冬小熊拥抱券', icon: '🧸', text: '凭这只小熊可随时兑换一次超级温暖的拥抱，以及一杯加满棉花糖的热可可！' },
  { figurine: 'lantern', title: '岁岁安康灯笼签', icon: '🏮', text: '灯火可亲，佳节同欢：愿你三冬暖、春不寒，身边永远有懂你、爱你的人。' },
  { figurine: 'yuanbao', title: '金玉满堂好运签', icon: '✨', text: '把满满一份金色好运装进礼盒送给你：愿你所求皆如愿，所行皆坦途！' },
  { figurine: 'koi', title: '锦鲤附体特权卡', icon: '🎬', text: '解锁一份假日专属特权：今晚电影你来挑、宵夜我来买，开心最重要！' },
  { figurine: 'bear', title: '冬日守护泰迪熊', icon: '🧣', text: '不管外面风雪多大，小熊都会帮你把烦恼挡在门外，只把温暖留给你。', },
  { figurine: 'lantern', title: '花好月圆红灯笼', icon: '🌕', text: '中西合璧的浪漫祝福：既有圣诞雪夜的星光，也有中华传统里「花好月圆人长久」的美意。' },
  { figurine: 'yuanbao', title: '福星高照金福袋', icon: '🌟', text: '拆开这只礼盒的人，明年会遇到很多不期而遇的温柔与刚刚好的惊喜。' },
  { figurine: 'koi', title: '年年有余吉祥签', icon: '🎄', text: '祝你年年有余、岁岁欢愉，把寻常日子过成发光的节日！' },
];

/**
 * Sculpted 3D Cute Festive Teddy Bear Figurine (with Santa Hat & Red Scarf!)
 */
function createTeddyBearFigurine(matBrass) {
  const g = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xb67a44, roughness: 0.85 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xe6c39a, roughness: 0.82 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.35 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x9e1b26, roughness: 0.72 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.9 });

  // Plump torso & belly
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), furMat);
  body.scale.set(1.0, 1.12, 0.9);
  body.position.y = 0.1;
  g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), snoutMat);
  belly.position.set(0, 0.095, 0.048);
  g.add(belly);

  // Cute round head & ears
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 12), furMat);
  head.position.y = 0.235;
  g.add(head);
  [-0.062, 0.062].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), furMat);
    ear.position.set(ex, 0.305, 0);
    g.add(ear);
  });
  // Snout, nose & sparkling eyes
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), snoutMat);
  snout.scale.set(1.1, 0.85, 0.9);
  snout.position.set(0, 0.22, 0.066);
  g.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), darkMat);
  nose.position.set(0, 0.23, 0.092);
  g.add(nose);
  [-0.028, 0.028].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), darkMat);
    eye.position.set(ex, 0.252, 0.066);
    g.add(eye);
  });

  // Raised waving arms & sitting legs
  [-0.088, 0.088].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.055, 6, 8), furMat);
    arm.position.set(ax, 0.14, 0.02);
    arm.rotation.z = ax < 0 ? 0.65 : -0.65;
    g.add(arm);
  });
  [-0.048, 0.048].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.05, 6, 8), furMat);
    leg.position.set(lx, 0.03, 0.045);
    leg.rotation.x = Math.PI / 2.2;
    g.add(leg);
  });

  // Festive Red Scarf & Mini Santa Hat
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.018, 8, 16), redMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.172;
  g.add(scarf);
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 16), whiteMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.set(0.01, 0.295, 0);
  hatBrim.rotation.y = 0.15;
  g.add(hatBrim);
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.11, 10), redMat);
  hatCone.position.set(0.025, 0.345, -0.005);
  hatCone.rotation.z = -0.24;
  g.add(hatCone);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), whiteMat);
  pom.position.set(0.046, 0.398, -0.005);
  g.add(pom);

  // Tiny gold halo ring base
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 18), matBrass);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.01;
  g.add(baseRing);
  return g;
}

/**
 * Sculpted 3D Traditional Chinese Festive Palace Lantern (国风祥瑞红灯笼)
 */
function createChineseLanternFigurine(matBrass) {
  const g = new THREE.Group();
  const lanternRed = new THREE.MeshStandardMaterial({
    color: 0xb81920,
    emissive: 0x7c1014,
    emissiveIntensity: 0.95,
    roughness: 0.38,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), lanternRed);
  body.scale.set(1.12, 0.92, 1.12);
  body.position.y = 0.19;
  g.add(body);

  // Gold filigree ribs & top/bottom ornate caps
  for (let r = 0; r < 6; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.097, 0.006, 6, 18), matBrass);
    rib.position.y = 0.19;
    rib.rotation.y = (r / 6) * Math.PI;
    rib.scale.set(1.12, 0.92, 1.12);
    g.add(rib);
  }
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.028, 12), matBrass);
  topCap.position.y = 0.285;
  g.add(topCap);
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, 0.026, 12), matBrass);
  botCap.position.y = 0.096;
  g.add(botCap);
  // Hanging silk-gold tassel underneath
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.09, 8),
    new THREE.MeshStandardMaterial({ color: 0xe3b859, emissive: 0x6b4b12, emissiveIntensity: 0.4, roughness: 0.4 })
  );
  tassel.position.y = 0.042;
  g.add(tassel);
  return g;
}

/**
 * Sculpted 3D Traditional Chinese Golden Yuanbao Fortune Ingot (祥瑞金元宝)
 */
function createYuanbaoFigurine(matBrass) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf0c96c,
    emissive: 0x6e4b0e,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.92,
  });
  // Boat-shaped ingot base
  const boat = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), goldMat);
  boat.scale.set(1.25, 0.85, 0.78);
  boat.position.y = 0.16;
  g.add(boat);
  // Center raised golden mound
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), goldMat);
  mound.scale.set(1.05, 0.88, 0.85);
  mound.position.y = 0.19;
  g.add(mound);
  // Crimson silk cushion pedestal underneath
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.115, 0.032, 16),
    new THREE.MeshStandardMaterial({ color: 0x8e1722, roughness: 0.78 })
  );
  cushion.position.y = 0.05;
  g.add(cushion);
  return g;
}

/**
 * Sculpted 3D Auspicious Crimson & Gold Fortune Koi (鸿运锦鲤)
 */
function createFortuneKoiFigurine(matBrass) {
  const g = new THREE.Group();
  const koiRed = new THREE.MeshStandardMaterial({
    color: 0xe2422b,
    emissive: 0x5c140a,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });
  const koiWhite = new THREE.MeshStandardMaterial({ color: 0xfaf3e6, roughness: 0.35 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.12, 8, 12), koiRed);
  body.rotation.z = Math.PI / 2.2;
  body.position.set(0, 0.18, 0);
  g.add(body);
  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), koiWhite);
  patch.position.set(-0.02, 0.185, 0.022);
  g.add(patch);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 6), matBrass);
  tail.rotation.z = -Math.PI / 2;
  tail.scale.set(0.35, 1, 1.2);
  tail.position.set(-0.11, 0.16, 0);
  g.add(tail);
  // Golden cloud ring base
  const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 20), matBrass);
  waveRing.rotation.x = Math.PI / 2;
  waveRing.position.y = 0.06;
  g.add(waveRing);
  return g;
}

function createFigurineByType(type, matBrass) {
  if (type === 'lantern') return createChineseLanternFigurine(matBrass);
  if (type === 'yuanbao') return createYuanbaoFigurine(matBrass);
  if (type === 'koi') return createFortuneKoiFigurine(matBrass);
  return createTeddyBearFigurine(matBrass);
}

export function buildChristmasTree(scene, textures, registerInteractive) {
  const root = new THREE.Group();
  root.name = 'EstateChristmasTree';
  root.position.set(-1.75, 0, -3.45);
  // Slightly refined scale (0.9x) so the full tree & room breathe harmoniously in frame
  root.scale.setScalar(0.92);
  scene.add(root);

  const treeSwayGroup = new THREE.Group();
  root.add(treeSwayGroup);

  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xdab264,
    roughness: 0.22,
    metalness: 0.9,
  });
  const matChampagne = new THREE.MeshStandardMaterial({
    color: 0xe6cda0,
    roughness: 0.18,
    metalness: 0.82,
  });
  const matRuby = new THREE.MeshStandardMaterial({
    color: 0x8a1622,
    roughness: 0.22,
    metalness: 0.45,
  });
  const matBronze = new THREE.MeshStandardMaterial({
    color: 0x8f6236,
    roughness: 0.28,
    metalness: 0.78,
  });
  const matVelvet = new THREE.MeshStandardMaterial({
    color: 0x6c141d,
    roughness: 0.82,
  });

  // --- 1. Plush Shearling Tree Skirt, Baked Contact Shadow AO & Woven Brass Collar ---
  const treeAo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.8),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.75, depthWrite: false })
  );
  treeAo.rotation.x = -Math.PI / 2;
  treeAo.position.y = 0.008;
  root.add(treeAo);

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.6, 0.04, 40),
    new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.95 })
  );
  skirt.position.y = 0.02;
  skirt.receiveShadow = true;
  root.add(skirt);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.52, 0.36, 20),
    new THREE.MeshStandardMaterial({ color: 0x8c693b, roughness: 0.58, metalness: 0.35 })
  );
  collar.position.y = 0.18;
  root.add(collar);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.17, 3.6, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.92 })
  );
  trunk.position.y = 1.95;
  treeSwayGroup.add(trunk);

  // --- 2. Lush High-Craft Feathered Noble-Fir Foliage (460+ Crossed Alpha-Cutout Pine Frond Cards + Catenary Gold Bead Garlands!) ---
  const coreCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.06, 3.25, 20),
    new THREE.MeshStandardMaterial({ color: 0x0b2115, roughness: 0.95 })
  );
  coreCone.position.y = 2.34;
  coreCone.castShadow = true;
  coreCone.receiveShadow = true;
  treeSwayGroup.add(coreCone);

  const frondMat = new THREE.MeshStandardMaterial({
    map: textures.pineFrond,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.03,
  });
  const frondGeo = new THREE.PlaneGeometry(0.62, 0.78);
  frondGeo.translate(0, 0.34, 0);
  frondGeo.rotateX(Math.PI / 2); // Extend outward along +Z

  const tierCount = 13;
  const branchAnchors = [];
  const frondTransforms = [];

  for (let tier = 0; tier < tierCount; tier++) {
    const t = tier / (tierCount - 1);
    const y = 0.84 + t * 3.02;
    const radius = THREE.MathUtils.lerp(1.24, 0.14, Math.pow(t, 0.9));
    const count = Math.max(7, Math.round(THREE.MathUtils.lerp(30, 7, t)));
    const scale = THREE.MathUtils.lerp(1.24, 0.42, t);

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + tier * 0.53;
      const rJitter = radius * (0.84 + ((i * 7 + tier * 3) % 5) * 0.05);
      const bx = Math.cos(ang) * rJitter * 0.52;
      const bz = Math.sin(ang) * rJitter * 0.52;
      const by = y + Math.sin(i * 2.1 + tier) * 0.04;

      // Two crossed frond planes per bough for lush volumetric 3D needles from every viewing angle!
      [0.12, -0.52].forEach((rollTilt, ci) => {
        const mObj = new THREE.Object3D();
        mObj.position.set(bx, by + (ci === 1 ? 0.03 : 0), bz);
        mObj.lookAt(Math.cos(ang) * (rJitter + 1.8), by - 0.52 * scale, Math.sin(ang) * (rJitter + 1.8));
        mObj.rotateZ(rollTilt + ((i % 3) - 1) * 0.14);
        mObj.scale.set(scale * (1.0 + ci * 0.1), scale, scale * 1.15);
        mObj.updateMatrix();
        frondTransforms.push(mObj.matrix.clone());
      });

      branchAnchors.push({
        tier,
        t,
        ang,
        x: Math.cos(ang) * rJitter * 1.0,
        y: by - 0.08,
        z: Math.sin(ang) * rJitter * 1.0,
      });
    }
  }

  const frondInst = new THREE.InstancedMesh(frondGeo, frondMat, frondTransforms.length);
  const fCol = new THREE.Color();
  frondTransforms.forEach((mat4, idx) => {
    frondInst.setMatrixAt(idx, mat4);
    const shade = idx % 3 === 0 ? 0xffffff : idx % 3 === 1 ? 0xd9ebd9 : 0xbcd4c2;
    fCol.setHex(shade);
    frondInst.setColorAt(idx, fCol);
  });
  frondInst.instanceMatrix.needsUpdate = true;
  if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
  // Inner coreCone casts the clean tree shadow; skipping alpha-test shadows on 460 frond cards saves massive GPU time!
  frondInst.castShadow = false;
  frondInst.receiveShadow = true;
  treeSwayGroup.add(frondInst);

  // Draped Spiral Catenary Golden-Bead Garland wrapping gracefully around the tree!
  const garlandPts = [];
  for (let g = 0; g <= 120; g++) {
    const t = g / 120;
    const ang = t * Math.PI * 2 * 6.5;
    const rad = THREE.MathUtils.lerp(1.26, 0.18, Math.pow(t, 0.92)) * 1.03;
    const swag = Math.abs(Math.sin(t * Math.PI * 26)) * 0.06;
    const gy = 0.88 + t * 2.98 - swag;
    garlandPts.push(new THREE.Vector3(Math.cos(ang) * rad, gy, Math.sin(ang) * rad));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
  const garlandMesh = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, 160, 0.015, 6, false),
    new THREE.MeshStandardMaterial({
      color: 0xe6c37a,
      emissive: 0x6b4b12,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.92,
    })
  );
  treeSwayGroup.add(garlandMesh);

  const treeHitbox = new THREE.Mesh(
    new THREE.ConeGeometry(1.34, 3.35, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  treeHitbox.position.y = 2.35;
  treeSwayGroup.add(treeHitbox);
  registerInteractive(treeHitbox, {
    type: 'tree-shake',
    label: '连续点击圣诞树 · 摇落漫天金色铃铛与祝福语',
  });

  // --- 3. 340 GPU-Driven Incandescent Fairy-Light Bokeh Particles (ZERO CPU updates, ZERO full-screen Bloom needed!) ---
  const lightCount = 340;
  const flPos = new Float32Array(lightCount * 3);
  const flPhase = new Float32Array(lightCount);
  const flSize = new Float32Array(lightCount);
  const flColWarm = new Float32Array(lightCount * 3);
  const flColAurora = new Float32Array(lightCount * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < lightCount; i++) {
    const t = i / lightCount;
    const turns = 13.5;
    const ang = t * Math.PI * 2 * turns + Math.sin(i * 1.7) * 0.25;
    const r = THREE.MathUtils.lerp(1.31, 0.14, Math.pow(t, 0.9)) * (0.88 + (i % 4) * 0.05);
    const y = 0.84 + t * 3.04 + ((i % 3) - 1) * 0.03;
    flPos[i * 3] = Math.cos(ang) * r;
    flPos[i * 3 + 1] = y;
    flPos[i * 3 + 2] = Math.sin(ang) * r;
    flPhase[i] = i * 0.61;
    flSize[i] = 0.72 + (i % 4) * 0.24;

    if (i % 8 === 0) {
      cTmp.setHex(0xff5a45); // Subtle ruby holiday accent
    } else {
      cTmp.setHex(i % 2 === 0 ? 0xffd584 : 0xffe8b0); // Warm 2800K incandescent gold
    }
    flColWarm[i * 3] = cTmp.r;
    flColWarm[i * 3 + 1] = cTmp.g;
    flColWarm[i * 3 + 2] = cTmp.b;

    cTmp.setHex(i % 3 === 0 ? 0x62f2c8 : i % 3 === 1 ? 0x7cb8ff : 0xffe49e);
    flColAurora[i * 3] = cTmp.r;
    flColAurora[i * 3 + 1] = cTmp.g;
    flColAurora[i * 3 + 2] = cTmp.b;
  }

  const flGeo = new THREE.BufferGeometry();
  flGeo.setAttribute('position', new THREE.BufferAttribute(flPos, 3));
  flGeo.setAttribute('aPhase', new THREE.BufferAttribute(flPhase, 1));
  flGeo.setAttribute('aSize', new THREE.BufferAttribute(flSize, 1));
  flGeo.setAttribute('aColorWarm', new THREE.BufferAttribute(flColWarm, 3));
  flGeo.setAttribute('aColorAurora', new THREE.BufferAttribute(flColAurora, 3));

  const gpuFairyMat = createGPUFairyLightsMaterial();
  const fairyPoints = new THREE.Points(flGeo, gpuFairyMat);
  treeSwayGroup.add(fairyPoints);

  let fairyMode = 0;
  function cycleFairyMode() {
    fairyMode = (fairyMode + 1) % 3;
    return ['暖金呼吸', '星光闪烁', '极光律动'][fairyMode];
  }

  const treeCoreLight = new THREE.PointLight(0xffcb78, 3.6, 9.2, 1.55);
  treeCoreLight.position.set(0, 2.2, 0.45);
  root.add(treeCoreLight);

  // --- 4. Heirloom Baubles, Velvet Bows & Mini Chinese Gold-Tassel Knots ---
  const baubleMats = [matChampagne, matRuby, matBronze, matBrass];
  const baubleGeo = new THREE.SphereGeometry(0.066, 12, 12);
  let baubleCounter = 0;
  branchAnchors.forEach((an, idx) => {
    if (idx % 3 !== 0 || an.tier > 9) return;
    const b = new THREE.Mesh(baubleGeo, baubleMats[baubleCounter % baubleMats.length]);
    b.position.set(an.x * 1.03, an.y - 0.04, an.z * 1.03);
    b.scale.setScalar(0.78 + (baubleCounter % 4) * 0.14);
    treeSwayGroup.add(b);
    baubleCounter++;
  });

  const bowLoopGeo = new THREE.TorusGeometry(0.055, 0.016, 8, 14);
  for (let r = 0; r < 14; r++) {
    const t = 0.14 + (r / 14) * 0.74;
    const ang = -Math.PI * 0.15 + r * 0.92;
    const rad = THREE.MathUtils.lerp(1.26, 0.25, t) * 1.02;
    const y = 0.92 + t * 2.9;
    const bowG = new THREE.Group();
    bowG.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    bowG.lookAt(0, y, 0);
    const l1 = new THREE.Mesh(bowLoopGeo, matVelvet);
    l1.position.x = -0.045;
    l1.rotation.z = 0.35;
    const l2 = new THREE.Mesh(bowLoopGeo, matVelvet);
    l2.position.x = 0.045;
    l2.rotation.z = -0.35;
    bowG.add(l1, l2);
    treeSwayGroup.add(bowG);
  }

  // --- 5. Radiant Brass Star Topper ---
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 4.1, 0);
  treeSwayGroup.add(starGroup);

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xffc857,
    emissiveIntensity: 1.85,
    roughness: 0.2,
    metalness: 0.7,
  });
  const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), starMat);
  starCore.scale.set(1.0, 1.35, 0.45);
  starGroup.add(starCore);
  const starCross = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), starMat);
  starCross.scale.set(1.35, 0.65, 0.45);
  starGroup.add(starCross);

  registerInteractive(starCore, {
    type: 'light-toggle',
    label: '点击树顶星 · 切换圣诞树光影氛围',
  });
  registerInteractive(starCross, {
    type: 'light-toggle',
    label: '点击树顶星 · 切换圣诞树光影氛围',
  });

  // --- 6. High-Capacity Rapid-Click Drop Pool (54 Pooled Bells, Baubles & Lucky Stars) ---
  const DROP_POOL_SIZE = 54;
  const bellGeo = new THREE.ConeGeometry(0.058, 0.11, 10);
  const miniOrbGeo = new THREE.SphereGeometry(0.052, 10, 10);
  const miniStarGeo = new THREE.OctahedronGeometry(0.058, 0);
  const dropPool = [];

  for (let i = 0; i < DROP_POOL_SIZE; i++) {
    const kind = i % 3;
    const geo = kind === 0 ? bellGeo : kind === 1 ? miniOrbGeo : miniStarGeo;
    const mat = kind === 0 ? matBrass : kind === 1 ? (i % 2 === 0 ? matRuby : matChampagne) : starMat;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    mesh.castShadow = true;
    root.add(mesh);
    dropPool.push({
      mesh,
      active: false,
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      life: 0,
      maxLife: 5.5,
    });
  }
  let dropCursor = 0;

  for (let i = 0; i < 8; i++) {
    const t = 0.2 + (i / 8) * 0.54;
    const ang = -0.4 + i * 0.78;
    const rad = THREE.MathUtils.lerp(1.22, 0.44, t) * 1.04;
    const y = 1.0 + t * 2.55;
    const bell = new THREE.Mesh(bellGeo, matBrass);
    bell.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    treeSwayGroup.add(bell);
  }

  const shakeSparkCount = 150;
  const shakeSparkPos = new Float32Array(shakeSparkCount * 3);
  const shakeSparkVel = [];
  for (let i = 0; i < shakeSparkCount; i++) {
    shakeSparkPos[i * 3 + 1] = -20;
    shakeSparkVel.push(new THREE.Vector3());
  }
  const shakeSparkGeo = new THREE.BufferGeometry();
  shakeSparkGeo.setAttribute('position', new THREE.BufferAttribute(shakeSparkPos, 3));
  const shakeSparks = new THREE.Points(
    shakeSparkGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: 0xffe094,
      size: 0.16,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(shakeSparks);

  let treeShakeEnergy = 0;
  let shakeSparkLife = 0;
  let lastClickTime = 0;
  let rapidCombo = 0;

  // --- 7. 8 Glowing Framed Polaroid Photo Ornaments ---
  const photoOrnaments = [];
  const polaroidSpecs = [
    { ang: 0.22, y: 1.66, r: 1.18 },
    { ang: 0.88, y: 2.04, r: 1.02 },
    { ang: 1.48, y: 1.58, r: 1.22 },
    { ang: 2.12, y: 2.3, r: 0.88 },
    { ang: 0.56, y: 2.54, r: 0.8 },
    { ang: 1.22, y: 2.82, r: 0.69 },
    { ang: -0.32, y: 1.94, r: 1.06 },
    { ang: 2.65, y: 1.7, r: 1.16 },
  ];

  const cardBackMat = new THREE.MeshStandardMaterial({
    color: 0xf7f1e6,
    roughness: 0.72,
    emissive: 0x3b2c1a,
    emissiveIntensity: 0.2,
  });

  polaroidSpecs.forEach((sp, idx) => {
    const pGroup = new THREE.Group();
    const px = Math.cos(sp.ang) * sp.r;
    const pz = Math.sin(sp.ang) * sp.r;
    pGroup.position.set(px, sp.y, pz);
    pGroup.lookAt(px * 2.5, sp.y, pz * 2.5);

    const card = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.014), cardBackMat);
    pGroup.add(card);

    const goldClip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.055, 0.026), matBrass);
    goldClip.position.set(0, 0.175, 0);
    pGroup.add(goldClip);

    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.34,
      emissive: 0x2a1f14,
      emissiveIntensity: 0.24,
    });
    const imgPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), pMat);
    imgPlane.position.set(0, 0.022, 0.009);
    pGroup.add(imgPlane);

    treeSwayGroup.add(pGroup);
    photoOrnaments.push({
      group: pGroup,
      material: pMat,
      photoIndex: idx,
      baseRotZ: (idx % 2 === 0 ? 1 : -1) * 0.05,
      phase: idx * 1.15,
    });

    registerInteractive(card, {
      type: 'photo',
      photoIndex: idx,
      label: '点击专属回忆照片 · 放大并翻转查看寄语',
    });
    registerInteractive(imgPlane, {
      type: 'photo',
      photoIndex: idx,
      label: '点击专属回忆照片 · 放大并翻转查看寄语',
    });
  });

  // --- 8. Animated Miniature Vintage Brass & Crimson Christmas Train ---
  const trackRadius = 1.68;
  const trackRing = new THREE.Mesh(new THREE.TorusGeometry(trackRadius, 0.017, 6, 48), matBrass);
  trackRing.rotation.x = Math.PI / 2;
  trackRing.position.y = 0.035;
  root.add(trackRing);

  const trackInner = new THREE.Mesh(new THREE.TorusGeometry(trackRadius - 0.09, 0.017, 6, 48), matBrass);
  trackInner.rotation.x = Math.PI / 2;
  trackInner.position.y = 0.035;
  root.add(trackInner);

  const trainGroup = new THREE.Group();
  root.add(trainGroup);

  const engineGroup = new THREE.Group();
  const boiler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.35, metalness: 0.65 })
  );
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 0.11, 0.04);
  engineGroup.add(boiler);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), matRuby);
  cab.position.set(0, 0.13, -0.1);
  engineGroup.add(cab);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 0.08, 8), matBrass);
  chimney.position.set(0, 0.18, 0.11);
  engineGroup.add(chimney);
  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe8a3 })
  );
  headlight.position.set(0, 0.12, 0.16);
  engineGroup.add(headlight);
  trainGroup.add(engineGroup);

  const carriages = [engineGroup];
  [0x19422b, 0x8a1c24].forEach((cHex) => {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.11, 0.2),
      new THREE.MeshStandardMaterial({ color: cHex, roughness: 0.45 })
    );
    body.position.y = 0.1;
    car.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.22), matBrass);
    roof.position.y = 0.16;
    car.add(roof);
    trainGroup.add(car);
    carriages.push(car);
  });

  // Make the Miniature Christmas Train Interactive (Click to Whistle + Puff 3D Steam + Turbo Boost!)
  const trainMeta = {
    type: 'christmas-train',
    label: '点击圣诞绕树小火车 · 拉响蒸汽汽笛并加速喷烟圈',
  };
  registerInteractive(boiler, trainMeta);
  registerInteractive(cab, trainMeta);

  // 3D Puffing Steam Rings rising from the train's brass chimney!
  const steamPuffs = [];
  const puffGeo = new THREE.TorusGeometry(0.032, 0.014, 6, 12);
  const puffMat = new THREE.MeshBasicMaterial({
    color: 0xfff8ea,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  for (let p = 0; p < 12; p++) {
    const pm = new THREE.Mesh(puffGeo, puffMat.clone());
    pm.rotation.x = Math.PI / 2;
    pm.visible = false;
    root.add(pm);
    steamPuffs.push({ mesh: pm, age: -1, life: 1.5, vel: new THREE.Vector3() });
  }
  let trainPhase = 0;
  let trainBoost = 0;
  let steamTimer = 0;
  let steamCursor = 0;

  // --- 9. Upgraded Hollow Velvet-Lined Gift Boxes with Pop-Out Teddy Bears & Chinese Auspicious Figurines! ---
  const giftPalette = [
    { box: 0x7c1922, rib: 0xdab264 },
    { box: 0x183c2a, rib: 0xe3c88e },
    { box: 0xd9ccb8, rib: 0x7c1922 },
    { box: 0xb68b4c, rib: 0x1a3828 },
    { box: 0x202e42, rib: 0xdab264 },
  ];

  const giftLayout = [
    [-1.04, 0.56, 0.36, 0.28, 0.34, 0.22],
    [-0.64, 0.98, 0.30, 0.22, 0.28, -0.28],
    [1.04, 0.48, 0.38, 0.28, 0.34, 0.38],
    [0.74, 0.96, 0.32, 0.22, 0.28, -0.18],
    [-1.14, -0.24, 0.40, 0.30, 0.36, 0.12],
    [1.10, -0.34, 0.36, 0.32, 0.34, -0.25],
    [-0.78, -0.84, 0.36, 0.26, 0.34, 0.48],
    [0.64, -0.88, 0.38, 0.28, 0.34, -0.38],
    [-0.96, 0.10, 0.26, 0.32, 0.26, 0.3],
    [0.88, 0.04, 0.28, 0.30, 0.28, -0.12],
    [-0.36, -1.04, 0.30, 0.24, 0.30, 0.1],
    [0.18, -1.06, 0.32, 0.22, 0.28, 0.32],
  ];

  const interactiveGifts = [];
  const innerGoldMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c18,
    emissive: 0x3b2208,
    emissiveIntensity: 0.4,
    roughness: 0.6,
  });

  giftLayout.forEach(([gx, gz, w, h, d, ry], idx) => {
    const pal = giftPalette[idx % giftPalette.length];
    const g = new THREE.Group();
    g.position.set(gx, 0.04, gz);
    g.rotation.y = ry;

    const boxMat =
      idx % 4 === 0
        ? new THREE.MeshStandardMaterial({ map: textures.tartan, roughness: 0.78 })
        : new THREE.MeshStandardMaterial({ color: pal.box, roughness: 0.48 });
    const rMat = new THREE.MeshStandardMaterial({ color: pal.rib, roughness: 0.26, metalness: 0.55 });

    // Hollow-feeling box with recessed gold-velvet interior rim!
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    bMesh.position.y = h / 2;
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;
    g.add(bMesh);
    const innerTop = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.84, d * 0.84), innerGoldMat);
    innerTop.rotation.x = -Math.PI / 2;
    innerTop.position.y = h + 0.002;
    g.add(innerTop);

    // Cross satin ribbons + brass trim
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.014, h + 0.006, 0.04), rMat);
    r1.position.y = h / 2;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, h + 0.006, d + 0.014), rMat);
    r2.position.y = h / 2;
    g.add(r1, r2);

    // Sculpted flanged lid with double-loop ribbon bow
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, h, -d / 2);
    g.add(lidPivot);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.036, 0.058, d + 0.036), boxMat);
    lid.position.set(0, 0.029, d / 2);
    lid.castShadow = true;
    lidPivot.add(lid);
    const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.062, 0.04), rMat);
    lidRib1.position.set(0, 0.029, d / 2);
    const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.062, d + 0.04), rMat);
    lidRib2.position.set(0, 0.029, d / 2);
    lidPivot.add(lidRib1, lidRib2);

    // Crisp double-loop satin bow
    [-0.032, 0.032].forEach((bx) => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.011, 8, 14), rMat);
      loop.position.set(bx, 0.075, d / 2);
      loop.rotation.set(0.3, 0, bx < 0 ? 0.55 : -0.55);
      lidPivot.add(loop);
    });

    // Sculpted 3D Teddy Bear / Chinese Lantern / Golden Yuanbao / Fortune Koi Figurine inside!
    const egg = TREE_GIFT_EGGS[idx % TREE_GIFT_EGGS.length];
    const figurine = createFigurineByType(egg.figurine, matBrass);
    figurine.position.set(0, h * 0.45, 0);
    figurine.scale.setScalar(0.01);
    figurine.visible = false;
    g.add(figurine);

    root.add(g);

    interactiveGifts.push({
      id: `tree-gift-${idx}`,
      group: g,
      basePos: g.position.clone(),
      baseRotY: ry,
      lidPivot,
      figurine,
      baseY: h,
      open: false,
      openProgress: 0,
      egg,
    });

    const meta = {
      type: 'gift-egg',
      giftId: `tree-gift-${idx}`,
      egg,
      label: `点击礼盒 · 弹出「${egg.title}」彩蛋`,
    };
    registerInteractive(bMesh, meta);
    registerInteractive(lid, meta);
  });

  // Hero Red-Gold Interactive Gift Box front-center (Opens Christmas Letter + Pops a Festive Teddy Bear!)
  const heroGift = new THREE.Group();
  heroGift.position.set(0.06, 0.04, 1.16);
  heroGift.rotation.y = 0.16;
  root.add(heroGift);

  const heroBoxMat = new THREE.MeshStandardMaterial({
    color: 0x8f1723,
    emissive: 0x3b090f,
    emissiveIntensity: 0.35,
    roughness: 0.36,
  });
  const heroBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.42), heroBoxMat);
  heroBase.position.y = 0.15;
  heroBase.castShadow = true;
  heroGift.add(heroBase);

  const heroInner = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.34), innerGoldMat);
  heroInner.rotation.x = -Math.PI / 2;
  heroInner.position.y = 0.302;
  heroGift.add(heroInner);

  const heroRibbonV1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.305, 0.06), matBrass);
  heroRibbonV1.position.y = 0.15;
  heroGift.add(heroRibbonV1);
  const heroRibbonV2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.305, 0.44), matBrass);
  heroRibbonV2.position.y = 0.15;
  heroGift.add(heroRibbonV2);

  const heroLidPivot = new THREE.Group();
  heroLidPivot.position.set(0, 0.3, -0.21);
  heroGift.add(heroLidPivot);

  const heroLid = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.085, 0.46), heroBoxMat);
  heroLid.position.set(0, 0.042, 0.21);
  heroLidPivot.add(heroLid);
  [-0.055, 0.055].forEach((bx) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 10, 16), matBrass);
    loop.position.set(bx, 0.115, 0.21);
    loop.rotation.set(0.25, 0, bx < 0 ? 0.55 : -0.55);
    heroLidPivot.add(loop);
  });

  // Hero Festive Teddy Bear popping up out of the centerpiece gift box!
  const heroBear = createTeddyBearFigurine(matBrass);
  heroBear.position.set(0, 0.28, 0);
  heroBear.scale.setScalar(0.01);
  heroBear.visible = false;
  heroGift.add(heroBear);

  // Zero-cost golden halo sprite over hero gift (replaces extra PointLight!)
  const giftHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softGlow,
      color: 0xffd57a,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  giftHalo.position.set(0, 0.34, 0);
  giftHalo.scale.set(0.72, 0.72, 1);
  heroGift.add(giftHalo);

  registerInteractive(heroBase, {
    type: 'hero-gift',
    label: '点击压轴红金礼盒 · 弹出圣诞小熊与专属长信',
  });
  registerInteractive(heroLid, {
    type: 'hero-gift',
    label: '点击压轴红金礼盒 · 弹出圣诞小熊与专属长信',
  });

  const giftBurstCount = 85;
  const giftBurstPos = new Float32Array(giftBurstCount * 3);
  const giftBurstVel = [];
  for (let i = 0; i < giftBurstCount; i++) {
    giftBurstPos[i * 3 + 1] = -20;
    giftBurstVel.push(new THREE.Vector3());
  }
  const giftBurstGeo = new THREE.BufferGeometry();
  giftBurstGeo.setAttribute('position', new THREE.BufferAttribute(giftBurstPos, 3));
  const giftBurstPoints = new THREE.Points(
    giftBurstGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: 0xffe49e,
      size: 0.17,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  heroGift.add(giftBurstPoints);

  let heroGiftOpen = false;
  let heroOpenProgress = 0;
  let giftBurstLife = 0;
  let twinkleAccum = 1; // Force first-frame color init, then throttle to 12Hz!

  // --- Trigger Functions ---
  function triggerTreeShake() {
    const now = performance.now();
    if (now - lastClickTime < 680) {
      rapidCombo = Math.min(rapidCombo + 1, 9);
    } else {
      rapidCombo = 1;
    }
    lastClickTime = now;

    treeShakeEnergy = Math.min(1.85, treeShakeEnergy + 0.65 + rapidCombo * 0.12);
    shakeSparkLife = 1.8;

    const spawnCount = Math.min(10, 3 + rapidCombo);
    for (let s = 0; s < spawnCount; s++) {
      const item = dropPool[dropCursor % DROP_POOL_SIZE];
      dropCursor++;

      const y = 1.05 + Math.random() * 2.5;
      const t = (y - 0.9) / 2.9;
      const rad = THREE.MathUtils.lerp(1.22, 0.25, t) * (0.95 + Math.random() * 0.15);
      const ang = -Math.PI * 0.15 + Math.random() * Math.PI * 1.3;

      item.mesh.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      item.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      item.mesh.scale.setScalar(0.85 + Math.random() * 0.35);
      item.mesh.visible = true;
      item.active = true;
      item.life = 0;
      item.maxLife = 4.6 + Math.random() * 1.8;
      item.vel.set(
        Math.cos(ang) * (0.65 + Math.random() * 1.15),
        0.45 + Math.random() * 0.95,
        Math.sin(ang) * (0.65 + Math.random() * 1.15)
      );
      item.rotVel.set(
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9
      );
    }

    const arr = shakeSparkGeo.attributes.position.array;
    for (let i = 0; i < shakeSparkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const y = 0.85 + Math.random() * 3.0;
      const rad = THREE.MathUtils.lerp(1.25, 0.25, (y - 0.85) / 3.0);
      arr[i * 3] = Math.cos(ang) * rad;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(ang) * rad;
      shakeSparkVel[i].set(
        Math.cos(ang) * (0.4 + Math.random() * 1.0),
        0.3 + Math.random() * 0.9,
        Math.sin(ang) * (0.4 + Math.random() * 1.0)
      );
    }
    shakeSparkGeo.attributes.position.needsUpdate = true;

    return rapidCombo;
  }

  function triggerTreeGiftOpen(giftId) {
    const found = interactiveGifts.find((g) => g.id === giftId);
    if (!found) return null;
    found.open = true;
    found.figurine.visible = true;
    return found.egg;
  }

  function triggerHeroGiftOpen() {
    heroGiftOpen = true;
    heroBear.visible = true;
    giftBurstLife = 2.0;
    const arr = giftBurstGeo.attributes.position.array;
    for (let i = 0; i < giftBurstCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.2;
      arr[i * 3 + 1] = 0.34;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.4 + Math.random() * 1.1;
      giftBurstVel[i].set(Math.cos(ang) * spd, 1.4 + Math.random() * 1.8, Math.sin(ang) * spd);
    }
    giftBurstGeo.attributes.position.needsUpdate = true;
  }

  function triggerTrainWhistle() {
    trainBoost = 1.0;
  }

  function updatePhotoTexture(photoIndex, texture) {
    photoOrnaments.forEach((po) => {
      if (po.photoIndex === photoIndex) {
        po.material.map = texture;
        po.material.needsUpdate = true;
      }
    });
  }

  function update(time, dt, mood, zeroGravity = false) {
    // 1. 100% GPU Fairy-Light Bokeh Shader Uniform Tick (0.00ms CPU!)
    gpuFairyMat.uniforms.uTime.value = time;
    gpuFairyMat.uniforms.uMode.value = mood === 'aurora' ? 2 : fairyMode;

    starGroup.rotation.y = Math.sin(time * 0.6) * 0.18;
    starMat.emissiveIntensity = 1.75 + Math.sin(time * 2.4) * 0.3;

    // 2. Tree Shake Sway
    if (treeShakeEnergy > 0.001) {
      treeShakeEnergy *= Math.exp(-3.0 * dt);
      treeSwayGroup.rotation.z = Math.sin(time * 24) * 0.042 * treeShakeEnergy;
      treeSwayGroup.rotation.x = Math.cos(time * 20) * 0.025 * treeShakeEnergy;
    } else {
      treeSwayGroup.rotation.set(0, 0, 0);
    }

    // 3. Polaroids
    photoOrnaments.forEach((po) => {
      po.group.rotation.z = po.baseRotZ + Math.sin(time * 1.4 + po.phase) * 0.028;
    });

    // 4. Rapid-Click Drop Pool
    for (let i = 0; i < DROP_POOL_SIZE; i++) {
      const d = dropPool[i];
      if (!d.active) continue;
      d.life += dt;
      d.vel.y -= 9.5 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.rotVel.x * dt;
      d.mesh.rotation.y += d.rotVel.y * dt;
      d.mesh.rotation.z += d.rotVel.z * dt;

      if (d.mesh.position.y < 0.075) {
        d.mesh.position.y = 0.075;
        d.vel.y = Math.abs(d.vel.y) * 0.46;
        d.vel.x *= 0.76;
        d.vel.z *= 0.76;
        d.rotVel.multiplyScalar(0.75);
      }

      if (d.life > d.maxLife - 0.7) {
        d.mesh.scale.setScalar(Math.max(0, (d.maxLife - d.life) / 0.7));
      }
      if (d.life >= d.maxLife) {
        d.active = false;
        d.mesh.visible = false;
      }
    }

    // 5. Shake Sparkles
    if (shakeSparkLife > 0) {
      shakeSparkLife -= dt;
      shakeSparks.material.opacity = Math.max(0, Math.min(1, shakeSparkLife));
      const arr = shakeSparkGeo.attributes.position.array;
      for (let i = 0; i < shakeSparkCount; i++) {
        shakeSparkVel[i].y -= 2.4 * dt;
        arr[i * 3] += shakeSparkVel[i].x * dt;
        arr[i * 3 + 1] += shakeSparkVel[i].y * dt;
        arr[i * 3 + 2] += shakeSparkVel[i].z * dt;
      }
      shakeSparkGeo.attributes.position.needsUpdate = true;
    } else {
      shakeSparks.material.opacity = 0;
    }

    // 6. All Interactive Tree Gifts Hinged Lids + Pop-Out Figurines + Magic Zero-Gravity Float!
    interactiveGifts.forEach((ig, idx) => {
      if (ig.open) {
        ig.openProgress = Math.min(1, ig.openProgress + dt * 3.2);
        const spring = 1 - Math.pow(1 - ig.openProgress, 3);
        ig.lidPivot.rotation.x = -1.62 * spring;
        ig.figurine.scale.setScalar(0.01 + spring * 0.96);
        ig.figurine.position.y = ig.baseY + 0.06 + spring * 0.14 + Math.sin(time * 2.6 + idx) * 0.025;
        ig.figurine.rotation.y += dt * 1.1;
      }
      // Dreamy Magic Float levitation!
      const targetY = zeroGravity ? ig.basePos.y + 0.48 + Math.sin(time * 1.6 + idx * 0.9) * 0.24 : ig.basePos.y;
      ig.group.position.y = THREE.MathUtils.lerp(ig.group.position.y, targetY, Math.min(1, dt * 3.2));
      if (zeroGravity) {
        ig.group.rotation.x = THREE.MathUtils.lerp(ig.group.rotation.x, Math.sin(time * 1.1 + idx) * 0.22, Math.min(1, dt * 3));
        ig.group.rotation.z = THREE.MathUtils.lerp(ig.group.rotation.z, Math.cos(time * 0.9 + idx) * 0.18, Math.min(1, dt * 3));
      } else {
        ig.group.rotation.x = THREE.MathUtils.lerp(ig.group.rotation.x, 0, Math.min(1, dt * 4));
        ig.group.rotation.z = THREE.MathUtils.lerp(ig.group.rotation.z, 0, Math.min(1, dt * 4));
      }
    });

    // 7. Hero Gift Box + Pop-Out Teddy Bear + Float
    const heroTargetY = zeroGravity ? 0.52 + Math.sin(time * 1.4) * 0.18 : 0.04;
    heroGift.position.y = THREE.MathUtils.lerp(heroGift.position.y, heroTargetY, Math.min(1, dt * 3.2));
    if (heroGiftOpen) {
      heroOpenProgress = Math.min(1, heroOpenProgress + dt * 2.8);
      const spring = 1 - Math.pow(1 - heroOpenProgress, 3);
      heroLidPivot.rotation.x = -1.65 * spring;
      heroBear.scale.setScalar(0.01 + spring * 1.22);
      heroBear.position.y = 0.28 + spring * 0.14 + Math.sin(time * 2.4) * 0.02;
      heroBear.rotation.y = Math.sin(time * 1.2) * 0.35;
    }
    giftHalo.material.opacity = heroGiftOpen ? 0.78 : 0.38 + Math.sin(time * 2.8) * 0.12;

    if (giftBurstLife > 0) {
      giftBurstLife -= dt;
      giftBurstPoints.material.opacity = Math.max(0, Math.min(1, giftBurstLife * 0.8));
      const arr = giftBurstGeo.attributes.position.array;
      for (let i = 0; i < giftBurstCount; i++) {
        giftBurstVel[i].y -= 2.4 * dt;
        arr[i * 3] += giftBurstVel[i].x * dt;
        arr[i * 3 + 1] += giftBurstVel[i].y * dt;
        arr[i * 3 + 2] += giftBurstVel[i].z * dt;
      }
      giftBurstGeo.attributes.position.needsUpdate = true;
    } else {
      giftBurstPoints.material.opacity = 0;
    }

    // 8. Miniature Train with Interactive Turbo Boost + Puffing 3D Steam Rings!
    trainBoost = Math.max(0, trainBoost * Math.exp(-0.45 * dt));
    trainPhase += dt * (0.42 + trainBoost * 1.15);
    carriages.forEach((car, idx) => {
      const a = trainPhase - idx * 0.19;
      const r = trackRadius - 0.045;
      car.position.set(Math.cos(a) * r, zeroGravity ? 0.35 + Math.sin(time * 2 + idx) * 0.12 : 0, Math.sin(a) * r);
      car.rotation.y = -a;
    });

    steamTimer -= dt;
    if (steamTimer <= 0) {
      steamTimer = trainBoost > 0.1 ? 0.14 : 0.48;
      const sp = steamPuffs[steamCursor % steamPuffs.length];
      steamCursor++;
      sp.age = 0;
      sp.mesh.visible = true;
      sp.mesh.position.set(engineGroup.position.x, engineGroup.position.y + 0.24, engineGroup.position.z);
      sp.mesh.scale.setScalar(0.5);
      sp.vel.set((Math.random() - 0.5) * 0.12, 0.38 + trainBoost * 0.28, (Math.random() - 0.5) * 0.12);
    }
    steamPuffs.forEach((sp) => {
      if (sp.age < 0) return;
      sp.age += dt;
      if (sp.age >= sp.life) {
        sp.age = -1;
        sp.mesh.visible = false;
        return;
      }
      const t = sp.age / sp.life;
      sp.mesh.position.addScaledVector(sp.vel, dt);
      sp.mesh.scale.setScalar(0.5 + t * 2.2);
      sp.mesh.material.opacity = (1 - t) * 0.55;
    });
  }

  return {
    root,
    treeCoreLight,
    triggerTreeShake,
    triggerTreeGiftOpen,
    triggerHeroGiftOpen,
    triggerTrainWhistle,
    cycleFairyMode,
    updatePhotoTexture,
    update,
  };
}
