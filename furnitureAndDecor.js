import * as THREE from 'three';
import { createRoundedBoxGeometry } from './geometryUtils.js';

const TABLE_VIGNETTE_EGGS = [
  {
    id: 'lacquer-sweet-box',
    title: '朱红描金圣诞糖果攒盒',
    icon: '🧧',
    text: '中式传统八角描金攒盒里装满了平安果、桂圆干、姜饼与松子糖——祝你岁岁甜蜜、诸事顺遂！',
  },
  {
    id: 'velvet-keepsake-box',
    title: '丝绒珍藏惊喜盒',
    icon: '🧸',
    text: '桌面丝绒首饰盒已开启：愿你在繁忙世界里，永远保留一份被珍藏、被偏爱的底气。',
  },
];

export function buildFurnitureAndDecor(scene, textures, registerInteractive) {
  const root = new THREE.Group();
  root.name = 'FurnitureAndDecor';
  scene.add(root);

  const matWalnut = new THREE.MeshStandardMaterial({
    map: textures.darkWalnut,
    bumpMap: textures.darkWalnutBump,
    bumpScale: 0.012,
    roughness: 0.42,
    metalness: 0.08,
  });
  const matBrass = new THREE.MeshStandardMaterial({
    color: 0xdab468,
    roughness: 0.2,
    metalness: 0.92,
  });
  const matCreamLinen = new THREE.MeshStandardMaterial({
    color: 0xe6dccb,
    bumpMap: textures.fabricBump,
    bumpScale: 0.012,
    roughness: 0.92,
  });
  const matCognacLeather = new THREE.MeshStandardMaterial({
    color: 0x6f391e,
    bumpMap: textures.fabricBump,
    bumpScale: 0.008,
    roughness: 0.36,
    metalness: 0.1,
  });
  const matTartan = new THREE.MeshStandardMaterial({
    map: textures.tartan,
    bumpMap: textures.fabricBump,
    bumpScale: 0.014,
    roughness: 0.88,
  });
  const matVelvetBurgundy = new THREE.MeshStandardMaterial({
    color: 0x681720,
    bumpMap: textures.fabricBump,
    bumpScale: 0.01,
    roughness: 0.82,
  });
  const matChampagneVelvet = new THREE.MeshStandardMaterial({
    color: 0xd9c298,
    bumpMap: textures.fabricBump,
    bumpScale: 0.01,
    roughness: 0.78,
  });
  const matMarble = new THREE.MeshStandardMaterial({
    map: textures.marble,
    roughness: 0.18,
    metalness: 0.08,
  });

  const matPleatedShade = new THREE.MeshStandardMaterial({
    map: textures.pleatedShade,
    bumpMap: textures.pleatedShadeBump,
    bumpScale: 0.015,
    emissive: 0xffba5c,
    emissiveMap: textures.pleatedShade,
    emissiveIntensity: 0.72,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });

  // Helper: Zero-Cost Baked Contact Shadow / AO Decal under furniture & props (eliminates floating feel on mobile!)
  const aoMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const addContactShadow = (parent, w, d, y = 0.016) => {
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(w, d), aoMat);
    ao.rotation.x = -Math.PI / 2;
    ao.position.y = y;
    parent.add(ao);
  };

  // --- 1. Expansive Vintage Persian / Oushak Area Rug ---
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.026, 5.0),
    new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.95 })
  );
  rug.position.set(1.45, 0.013, 0.85);
  rug.receiveShadow = true;
  root.add(rug);

  // --- 2. Deep Tufted Cream-Linen Estate Sofa (Shifted back cleanly) ---
  const sofa = new THREE.Group();
  sofa.position.set(1.35, 0, 3.18);
  sofa.rotation.y = Math.PI + 0.04;
  root.add(sofa);
  addContactShadow(sofa, 3.55, 1.48, 0.028);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.22, 1.08), matWalnut);
  sofaBase.position.y = 0.22;
  sofaBase.castShadow = true;
  sofa.add(sofaBase);

  // Shared plush beveled geometries (smoothness=2 keeps identical silhouette with 60% fewer triangles!)
  const sofaCushionGeo = createRoundedBoxGeometry(0.92, 0.23, 0.88, 0.055, 2);
  const pillowGeo = createRoundedBoxGeometry(0.42, 0.38, 0.14, 0.045, 2);
  const chairSeatGeo = createRoundedBoxGeometry(0.78, 0.2, 0.8, 0.05, 2);
  const chairBackGeo = createRoundedBoxGeometry(0.98, 0.7, 0.24, 0.05, 2);

  for (let i = -1; i <= 1; i++) {
    const cushion = new THREE.Mesh(sofaCushionGeo, matCreamLinen);
    cushion.position.set(i * 0.95, 0.44, 0.04);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    sofa.add(cushion);
    registerInteractive(cushion, {
      type: 'sit-sofa',
      label: '点击奶油大沙发 · 坐下小憩烤壁炉、赏圣诞树',
    });
  }
  const sofaBack = new THREE.Mesh(createRoundedBoxGeometry(3.15, 0.74, 0.28, 0.05, 2), matCreamLinen);
  sofaBack.position.set(0, 0.72, -0.4);
  sofaBack.castShadow = true;
  sofa.add(sofaBack);

  [-1.46, 1.46].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 1.08), matCreamLinen);
    arm.position.set(ax, 0.56, 0);
    arm.castShadow = true;
    sofa.add(arm);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 1.08, 12), matCreamLinen);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(ax, 0.82, 0);
    sofa.add(roll);
  });

  const floatingProps = [];
  const registerFloatProp = (obj, liftHeight = 0.65, idx = 0) => {
    floatingProps.push({
      obj,
      baseY: obj.position.y,
      baseRotX: obj.rotation.x,
      baseRotZ: obj.rotation.z,
      liftHeight,
      phase: idx * 0.85,
    });
  };

  [
    [-1.08, 0.69, -0.18, 0.14, matTartan],
    [-0.72, 0.66, -0.11, -0.08, matVelvetBurgundy],
    [0.0, 0.66, -0.14, 0.04, matChampagneVelvet],
    [1.08, 0.69, -0.18, -0.16, matTartan],
    [0.72, 0.66, -0.11, 0.1, matVelvetBurgundy],
  ].forEach(([px, py, pz, ry, mat], idx) => {
    const pillow = new THREE.Mesh(pillowGeo, mat);
    pillow.position.set(px, py, pz);
    pillow.rotation.set(-0.22, ry, 0.06);
    pillow.castShadow = true;
    sofa.add(pillow);
    registerFloatProp(pillow, 0.85 + (idx % 3) * 0.25, idx);
  });

  const throwBlanket = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.06, 0.98),
    new THREE.MeshStandardMaterial({ color: 0xddd1bc, roughness: 0.96 })
  );
  throwBlanket.position.set(1.24, 0.62, 0.12);
  throwBlanket.rotation.z = -0.32;
  sofa.add(throwBlanket);

  // --- 3. Sculpted Rich Cognac-Leather Chesterfield Club Armchairs (Rolled Arms, Brass Studs, Throws & Layered Pillows!) ---
  function createRichClubArmchair(x, z, rotY) {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;
    root.add(chair);
    addContactShadow(chair, 1.28, 1.22, 0.028);

    // Base frame + plump rounded seat cushion
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.16, 0.88), matCognacLeather);
    base.position.y = 0.26;
    base.castShadow = true;
    chair.add(base);

    const seatCushion = new THREE.Mesh(chairSeatGeo, matCognacLeather);
    seatCushion.position.set(0, 0.43, 0.04);
    seatCushion.castShadow = true;
    chair.add(seatCushion);

    // Sculpted beveled wingback with rolled top crest
    const back = new THREE.Mesh(chairBackGeo, matCognacLeather);
    back.position.set(0, 0.72, -0.36);
    back.castShadow = true;
    chair.add(back);
    const backRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.98, 14), matCognacLeather);
    backRoll.rotation.z = Math.PI / 2;
    backRoll.position.set(0, 1.06, -0.36);
    chair.add(backRoll);

    // Rounded rolled armrests + antique brass nailhead stud trim on front!
    [-0.45, 0.45].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.86), matCognacLeather);
      arm.position.set(ax, 0.52, 0);
      chair.add(arm);
      const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.88, 12), matCognacLeather);
      armRoll.rotation.x = Math.PI / 2;
      armRoll.position.set(ax, 0.74, 0);
      chair.add(armRoll);
      for (let s = 0; s < 4; s++) {
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), matBrass);
        stud.position.set(ax, 0.42 + s * 0.09, 0.435);
        chair.add(stud);
      }
    });

    // Tapered walnut legs with brass sabots
    [[-0.38, -0.34], [0.38, -0.34], [-0.38, 0.34], [0.38, 0.34]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.2, 8), matWalnut);
      leg.position.set(lx, 0.1, lz);
      chair.add(leg);
      const sabot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.055, 8), matBrass);
      sabot.position.set(lx, 0.028, lz);
      chair.add(sabot);
    });

    // Layered Tartan Pillow + Champagne Velvet Accent Pillow
    const tartanPillow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.12), matTartan);
    tartanPillow.position.set(-0.08, 0.68, -0.18);
    tartanPillow.rotation.set(-0.22, 0.12, 0.06);
    chair.add(tartanPillow);

    const accentPillow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.11), matChampagneVelvet);
    accentPillow.position.set(0.14, 0.64, -0.1);
    accentPillow.rotation.set(-0.24, -0.18, -0.05);
    chair.add(accentPillow);

    // Casually draped cream cable-knit cashmere throw over the right arm/back
    const knitThrow = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.045, 0.68),
      new THREE.MeshStandardMaterial({ color: 0xe6dac5, roughness: 0.96 })
    );
    knitThrow.position.set(0.44, 0.78, -0.04);
    knitThrow.rotation.z = -0.38;
    chair.add(knitThrow);
    const knitHang = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.44, 0.56),
      new THREE.MeshStandardMaterial({ color: 0xe6dac5, roughness: 0.96 })
    );
    knitHang.position.set(0.56, 0.56, -0.04);
    chair.add(knitHang);
  }

  createRichClubArmchair(-1.28, 0.92, Math.PI / 2 - 0.26);
  createRichClubArmchair(3.48, -1.65, -Math.PI / 4 - 0.22);

  // --- 3b. Enrich the Right Side of the Room (Fills the Empty North-East Zone Luxuriously!) ---
  // 1) Dark-Walnut Estate Tea & Porcelain Console Sideboard against North-East Wall
  const rightSideboard = new THREE.Group();
  rightSideboard.position.set(4.55, 0, -4.65);
  root.add(rightSideboard);

  const sbBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.86, 0.56), matWalnut);
  sbBody.position.y = 0.43;
  sbBody.castShadow = true;
  sbBody.receiveShadow = true;
  rightSideboard.add(sbBody);
  const sbTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.05, 0.62), matMarble);
  sbTop.position.y = 0.885;
  rightSideboard.add(sbTop);
  // Brass cabinet handles
  [-0.42, 0.42].forEach((hx) => {
    const pull = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 14), matBrass);
    pull.position.set(hx, 0.52, 0.29);
    rightSideboard.add(pull);
  });

  // Exquisite Blue-and-White Porcelain Vase (青花瓷冬日腊梅红果花瓶 — Chinese Heritage Touch!)
  const vaseGroup = new THREE.Group();
  vaseGroup.position.set(-0.48, 0.91, 0);
  rightSideboard.add(vaseGroup);
  const porcelainWhite = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.16, metalness: 0.08 });
  const cobaltBlue = new THREE.MeshStandardMaterial({ color: 0x1c4587, roughness: 0.22 });
  const vBelly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), porcelainWhite);
  vBelly.scale.set(1, 1.35, 1);
  vBelly.position.y = 0.2;
  vaseGroup.add(vBelly);
  const vBand = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.014, 8, 20), cobaltBlue);
  vBand.rotation.x = Math.PI / 2;
  vBand.position.y = 0.22;
  vaseGroup.add(vBand);
  const vNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.16, 14), porcelainWhite);
  vNeck.position.y = 0.4;
  vaseGroup.add(vNeck);
  // Winter red-berry & plum-blossom branches rising from porcelain vase
  const branchMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.9 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xb81d26, roughness: 0.35 });
  for (let b = 0; b < 4; b++) {
    const ang = (b / 4) * Math.PI * 2 + 0.4;
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, 0.56, 6), branchMat);
    twig.position.set(Math.cos(ang) * 0.06, 0.65, Math.sin(ang) * 0.06);
    twig.rotation.set(Math.sin(ang) * 0.32, 0, -Math.cos(ang) * 0.32);
    vaseGroup.add(twig);
    for (let k = 0; k < 4; k++) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), berryMat);
      berry.position.set(
        Math.cos(ang) * (0.1 + k * 0.045),
        0.58 + k * 0.08,
        Math.sin(ang) * (0.1 + k * 0.045)
      );
      vaseGroup.add(berry);
    }
  }

  // Glowing Chinese Palace Table Lantern on the right side of the console!
  const palaceLantern = new THREE.Group();
  palaceLantern.position.set(0.45, 0.91, 0.02);
  rightSideboard.add(palaceLantern);
  const plFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 8), matWalnut);
  plFoot.position.y = 0.025;
  palaceLantern.add(plFoot);
  const plGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.32, 6),
    new THREE.MeshStandardMaterial({
      color: 0xffd08a,
      emissive: 0xe68432,
      emissiveIntensity: 1.05,
      roughness: 0.4,
    })
  );
  plGlass.position.y = 0.21;
  palaceLantern.add(plGlass);
  const plRoof = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 6), matBrass);
  plRoof.position.y = 0.42;
  palaceLantern.add(plRoof);
  const addWarmHalo = (parent, x, y, z, scale = 0.85, opacity = 0.45, col = 0xffca75) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.softGlow,
        color: col,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.position.set(x, y, z);
    sp.scale.set(scale, scale, 1);
    parent.add(sp);
  };

  addWarmHalo(palaceLantern, 0, 0.22, 0, 0.9, 0.55, 0xffa84c);
  registerInteractive(plGlass, {
    type: 'palace-lantern',
    label: '点击中式暖光宫灯 · 点亮吉祥祈福',
  });

  // Gilded Arch Wall Mirror + Brass Candlesticks above North-East Console Sideboard
  const neMirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 10, 24), matBrass);
  neMirrorFrame.position.set(0, 1.85, -0.24);
  rightSideboard.add(neMirrorFrame);
  const neMirrorGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.43, 20),
    new THREE.MeshStandardMaterial({ color: 0x3b3126, emissive: 0x261d14, emissiveIntensity: 0.4, roughness: 0.08, metalness: 0.92 })
  );
  neMirrorGlass.position.set(0, 1.85, -0.23);
  rightSideboard.add(neMirrorGlass);

  // --- 3c. North-West Corner Reading Nook ---
  const nwNook = new THREE.Group();
  nwNook.position.set(-5.15, 0, -4.65);
  root.add(nwNook);

  const nwBench = new THREE.Mesh(createRoundedBoxGeometry(1.45, 0.52, 0.72, 0.03, 2), matWalnut);
  nwBench.position.y = 0.26;
  nwNook.add(nwBench);
  const nwCushion = new THREE.Mesh(createRoundedBoxGeometry(1.36, 0.14, 0.66, 0.04, 2), matVelvetBurgundy);
  nwCushion.position.y = 0.58;
  nwNook.add(nwCushion);
  const nwPillow = new THREE.Mesh(createRoundedBoxGeometry(0.38, 0.34, 0.12, 0.04, 2), matTartan);
  nwPillow.position.set(-0.42, 0.78, -0.14);
  nwPillow.rotation.set(-0.22, 0.28, 0.08);
  nwNook.add(nwPillow);
  const nwPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 14), matBrass);
  nwPot.position.set(0.92, 0.21, -0.18);
  nwNook.add(nwPot);
  for (let c = 0; c < 4; c++) {
    const cedar = new THREE.Mesh(
      new THREE.ConeGeometry(0.32 - c * 0.065, 0.52, 10),
      new THREE.MeshStandardMaterial({ color: 0x163825, roughness: 0.86 })
    );
    cedar.position.set(0.92, 0.64 + c * 0.32, -0.18);
    nwNook.add(cedar);
  }
  const nwLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.78, 10), matBrass);
  nwLampPole.position.set(-0.78, 0.89, 0.18);
  nwNook.add(nwLampPole);
  const nwLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.24, 0.3, 20, 1, true),
    matPleatedShade
  );
  nwLampShade.position.set(-0.78, 1.84, 0.18);
  nwNook.add(nwLampShade);
  addWarmHalo(nwNook, -0.78, 1.82, 0.18, 1.1, 0.42);

  // 2) Tall Antique Brass Arch Floor Lamp beside Right Club Armchair
  const floorLamp = new THREE.Group();
  floorLamp.position.set(4.55, 0, -2.55);
  root.add(floorLamp);
  floorLamp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 16), matBrass));
  const flPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.85, 10), matBrass);
  flPole.position.y = 0.93;
  floorLamp.add(flPole);
  const flShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 0.34, 20, 1, true),
    matPleatedShade
  );
  flShade.position.y = 1.92;
  floorLamp.add(flShade);
  addWarmHalo(floorLamp, 0, 1.9, 0, 1.2, 0.45);

  // 3) Plush Woven Blanket Basket & Shearling Pouf Ottoman on Right Lounge Floor
  const pouf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.4, 0.34, 24),
    new THREE.MeshStandardMaterial({ color: 0xeae2d2, roughness: 0.96 })
  );
  pouf.position.set(2.85, 0.17, -2.75);
  pouf.castShadow = true;
  pouf.receiveShadow = true;
  root.add(pouf);

  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.22, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0x7c5934, roughness: 0.88 })
  );
  basket.position.set(3.55, 0.18, -3.55);
  root.add(basket);
  const rolledBlanket = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), matTartan);
  rolledBlanket.position.set(3.52, 0.34, -3.55);
  rolledBlanket.rotation.z = 0.32;
  root.add(rolledBlanket);

  // Left Brass Side Table + Pleated Linen Lamp next to Left Armchair
  const sideTable = new THREE.Group();
  sideTable.position.set(-1.78, 0, 1.92);
  root.add(sideTable);
  const stTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24), matMarble);
  stTop.position.y = 0.62;
  sideTable.add(stTop);
  const stStem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.6, 12), matBrass);
  stStem.position.y = 0.31;
  sideTable.add(stStem);
  const stFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16), matBrass);
  stFoot.position.y = 0.02;
  sideTable.add(stFoot);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.28, 14), matBrass);
  lampBase.position.y = 0.78;
  sideTable.add(lampBase);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.22, 0.26, 20, 1, true),
    matPleatedShade
  );
  lampShade.position.y = 1.02;
  sideTable.add(lampShade);
  addWarmHalo(sideTable, 0, 1.02, 0, 1.0, 0.48);
  const sideLampLight = null;

  // --- 4. Grand Enlarged Walnut & Calacatta Marble Coffee Table (2.45m x 1.38m) ---
  // Clearly styled: Glazed ceramic cocoa mugs with handles, ALL LIT glowing beeswax candles,
  // Gingerbread house, Art books, Clickable Tabletop Photo Frame, & Chinese Lacquer Sweet Box!
  const table = new THREE.Group();
  table.position.set(1.38, 0, 0.68);
  root.add(table);
  addContactShadow(table, 2.85, 1.72, 0.029);

  const tableTop = new THREE.Mesh(createRoundedBoxGeometry(2.45, 0.075, 1.38, 0.025, 3), matMarble);
  tableTop.position.y = 0.46;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  table.add(tableTop);

  const tableBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.035, 1.41), matBrass);
  tableBrassTrim.position.y = 0.43;
  table.add(tableBrassTrim);

  const tableApron = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.08, 1.28), matWalnut);
  tableApron.position.y = 0.39;
  table.add(tableApron);

  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.04, 1.16), matWalnut);
  lowerShelf.position.y = 0.14;
  table.add(lowerShelf);

  [[-1.08, -0.56], [1.08, -0.56], [-1.08, 0.56], [1.08, 0.56]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.43, 0.08), matWalnut);
    leg.position.set(lx, 0.215, lz);
    table.add(leg);
    const legCap = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.07, 0.086), matBrass);
    legCap.position.set(lx, 0.035, lz);
    table.add(legCap);
  });

  // 1) Silver Cocoa Tray + 3 Interactive Glazed Ceramic Mugs WITH Handles & Animated Clink-Toast!
  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.29, 0.025, 24),
    new THREE.MeshStandardMaterial({ color: 0xd9dce0, roughness: 0.2, metalness: 0.85 })
  );
  tray.position.set(-0.76, 0.505, 0.14);
  table.add(tray);

  const steamSprites = [];
  const cocoaMugGroups = [];
  let cocoaToastTimer = 0;
  const mugColors = [0x8c2428, 0x1d4530, 0xa8763e];
  [[-0.86, 0.08, 0.6], [-0.66, 0.05, -0.8], [-0.75, 0.24, 1.8]].forEach(([mx, mz, rot], i) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(mx, 0.57, mz);
    mGroup.rotation.y = rot;
    const mMat = new THREE.MeshStandardMaterial({ color: mugColors[i], roughness: 0.28 });
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.11, 14), mMat);
    mGroup.add(mugBody);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.01, 6, 12, Math.PI), mMat);
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.052, 0.0, 0);
    mGroup.add(handle);
    const cocoa = new THREE.Mesh(
      new THREE.CircleGeometry(0.047, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b1a0c, roughness: 0.35 })
    );
    cocoa.rotation.x = -Math.PI / 2;
    cocoa.position.y = 0.054;
    mGroup.add(cocoa);
    const marsh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.015, 8),
      new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.9 })
    );
    marsh.position.set(0.01, 0.058, -0.01);
    mGroup.add(marsh);
    table.add(mGroup);

    cocoaMugGroups.push({ group: mGroup, baseX: mx, baseY: 0.57, baseZ: mz, idx: i });
    registerInteractive(mugBody, {
      type: 'cocoa-mug',
      label: '点击冬夜热可可杯 · 举杯碰杯收获暖心祝福',
    });

    const steam = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.softGlow,
        color: 0xfff8ee,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    steam.position.set(mx, 0.72, mz);
    steam.scale.set(0.14, 0.22, 1);
    table.add(steam);
    steamSprites.push({ sprite: steam, baseY: 0.69, phase: i * 2.1 });
  });

  // 2) Stacked Art Books (Back-Left)
  [
    [-0.18, 0.515, -0.34, 0.4, 0.048, 0.28, 0x20352b, 0.05],
    [-0.17, 0.56, -0.33, 0.35, 0.042, 0.25, 0x6f1d24, -0.07],
    [-0.18, 0.598, -0.33, 0.3, 0.036, 0.22, 0xdfd3be, 0.03],
  ].forEach(([x, y, z, w, h, d, col, ry]) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })
    );
    book.position.set(x, y, z);
    book.rotation.y = ry;
    table.add(book);
    registerFloatProp(book, 0.55 + Math.abs(ry) * 4, Math.round(y * 20));
  });

  // 3) ALL 3 Pillar Candles Clearly Lit! (Warm Beeswax + Brass Saucers + Vivid Glowing Flames + Warm Candle Light!)
  const tableCandleFlames = [];
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0xf4dfb4,
    emissive: 0x613a10,
    emissiveIntensity: 0.35,
    roughness: 0.6,
  });
  [
    [-0.12, 0.22, 0.24],
    [0.02, 0.17, 0.17],
    [-0.22, 0.13, 0.33],
  ].forEach(([cx, ch, cz], idx) => {
    // Brass saucer holder
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.016, 14), matBrass);
    saucer.position.set(cx, 0.503, cz);
    table.add(saucer);
    // Warm beeswax body
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, ch, 14), waxMat);
    c.position.set(cx, 0.51 + ch / 2, cz);
    table.add(c);
    // Vivid lit teardrop flame (orange outer + bright golden inner core + glow halo sprite!)
    const flOuter = new THREE.Mesh(
      new THREE.ConeGeometry(0.022, 0.068, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8c24 })
    );
    flOuter.position.set(cx, 0.51 + ch + 0.034, cz);
    table.add(flOuter);
    const flCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff5bd })
    );
    flCore.position.set(cx, 0.51 + ch + 0.024, cz);
    table.add(flCore);
    const flGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.softGlow,
        color: 0xffb84d,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flGlow.position.set(cx, 0.51 + ch + 0.036, cz);
    flGlow.scale.set(0.22, 0.22, 1);
    table.add(flGlow);
    tableCandleFlames.push({ flOuter, flGlow, baseY: 0.51 + ch + 0.034, phase: idx * 2.3 });
  });
  // Soft zero-cost warm halo over lit candles (eliminates extra PointLight shader cost!)
  addWarmHalo(table, -0.1, 0.78, 0.24, 0.85, 0.42, 0xffb347);

  // 4) Miniature Gingerbread House under Glass Cloche (Right-Back)
  const clocheGroup = new THREE.Group();
  clocheGroup.position.set(0.84, 0.5, -0.26);
  table.add(clocheGroup);
  clocheGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.03, 20), matWalnut));
  const gbWalls = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.14, 0.17),
    new THREE.MeshStandardMaterial({ color: 0x8e4c23, roughness: 0.85 })
  );
  gbWalls.position.y = 0.085;
  clocheGroup.add(gbWalls);
  const gbRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.17, 0.12, 4),
    new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.85 })
  );
  gbRoof.rotation.y = Math.PI / 4;
  gbRoof.position.y = 0.2;
  clocheGroup.add(gbRoof);
  const gbWin = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffd26e }));
  gbWin.position.set(0, 0.085, 0.088);
  clocheGroup.add(gbWin);
  const clocheGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.2, 0.32, 20, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.06 })
  );
  clocheGlass.position.y = 0.18;
  clocheGroup.add(clocheGlass);

  // 5) Curated Tabletop Interactive Pieces (Replacing random cubes!):
  //    a) Traditional Chinese Octagonal Red-Lacquer & Gold Candy/Sweet Box (朱红描金八角攒盒!)
  const tableVignettes = [];
  const lacquerGroup = new THREE.Group();
  lacquerGroup.position.set(0.46, 0.495, 0.24);
  table.add(lacquerGroup);

  const lacquerRed = new THREE.MeshStandardMaterial({ color: 0x94161e, roughness: 0.22, metalness: 0.15 });
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.11, 8), lacquerRed);
  lBase.position.y = 0.055;
  lBase.castShadow = true;
  lacquerGroup.add(lBase);
  const lGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.01, 6, 8), matBrass);
  lGoldRim.rotation.x = Math.PI / 2;
  lGoldRim.position.y = 0.105;
  lacquerGroup.add(lGoldRim);

  const lLidPivot = new THREE.Group();
  lLidPivot.position.set(0, 0.11, -0.18);
  lacquerGroup.add(lLidPivot);
  const lLid = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.2, 0.04, 8), lacquerRed);
  lLid.position.set(0, 0.02, 0.18);
  lLidPivot.add(lLid);
  const lKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), matBrass);
  lKnob.position.set(0, 0.055, 0.18);
  lLidPivot.add(lKnob);

  tableVignettes.push({ id: 'lacquer-sweet-box', lidPivot: lLidPivot, open: false, egg: TABLE_VIGNETTE_EGGS[0] });
  const lacquerMeta = {
    type: 'gift-egg',
    giftId: 'lacquer-sweet-box',
    egg: TABLE_VIGNETTE_EGGS[0],
    label: '点击中式朱红描金攒盒 · 打开传统糖果彩蛋',
  };
  registerInteractive(lBase, lacquerMeta);
  registerInteractive(lLid, lacquerMeta);

  //    b) Brass Standing Tabletop Photo Frame (Synced to Photo #4! Clickable to view/flip/replace!)
  const tableFrameGroup = new THREE.Group();
  tableFrameGroup.position.set(0.36, 0.5, -0.22);
  tableFrameGroup.rotation.y = -0.35;
  table.add(tableFrameGroup);
  const tfBorder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.022), matBrass);
  tfBorder.position.y = 0.15;
  tfBorder.rotation.x = -0.18;
  tableFrameGroup.add(tfBorder);
  const tablePhotoMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x2b1e12,
    emissiveIntensity: 0.24,
    roughness: 0.3,
  });
  const tfPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), tablePhotoMat);
  tfPlane.position.set(0, 0.15, 0.013);
  tfPlane.rotation.x = -0.18;
  tableFrameGroup.add(tfPlane);
  registerInteractive(tfPlane, {
    type: 'photo',
    photoIndex: 3,
    label: '点击桌面黄铜相框 · 查看或替换专属回忆照片',
  });

  // --- 4b. Behind-the-Sofa Luxury Console, Twin Ginger-Jar Lamps, South Gallery Wall & Vintage Champagne Bar Cart! ---
  const sofaConsole = new THREE.Group();
  sofaConsole.position.set(1.35, 0, 3.98);
  root.add(sofaConsole);

  // Sleek Dark-Walnut Sofa Console Table tucked right behind the cream sofa
  const scTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.06, 0.44), matWalnut);
  scTop.position.y = 0.78;
  scTop.castShadow = true;
  scTop.receiveShadow = true;
  sofaConsole.add(scTop);
  const scShelf = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.04, 0.36), matWalnut);
  scShelf.position.y = 0.22;
  sofaConsole.add(scShelf);
  [[-1.26, -0.16], [1.26, -0.16], [-1.26, 0.16], [1.26, 0.16]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.055), matWalnut);
    leg.position.set(lx, 0.38, lz);
    sofaConsole.add(leg);
  });

  // Twin Blue-and-White Ceramic Ginger-Jar Lamps flanking the sofa console (warm ambient backlight!)
  [-1.02, 1.02].forEach((lx) => {
    const jar = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xeaf0f8, roughness: 0.22 })
    );
    jar.scale.set(1, 1.32, 1);
    jar.position.set(lx, 0.94, 0);
    sofaConsole.add(jar);
    const blueRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.108, 0.012, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0x1c4587, roughness: 0.25 })
    );
    blueRing.rotation.x = Math.PI / 2;
    blueRing.position.set(lx, 0.96, 0);
    sofaConsole.add(blueRing);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.19, 0.24, 24, 1, true),
      matPleatedShade
    );
    shade.position.set(lx, 1.2, 0);
    sofaConsole.add(shade);
    addWarmHalo(sofaConsole, lx, 1.2, 0, 0.9, 0.42);
  });

  // Brass Decorative Bowl of Gold Ornaments + 2 Clickable Standing Photo Frames on Sofa Console (Photos #5 & #6!)
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    matBrass
  );
  bowl.position.set(0, 0.92, 0);
  sofaConsole.add(bowl);
  [[-0.06, 0.88, 0.02], [0.05, 0.89, -0.03], [0.01, 0.91, 0.05]].forEach(([bx, by, bz], bi) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 10),
      bi === 1 ? matVelvetBurgundy : matBrass
    );
    orb.position.set(bx, by, bz);
    sofaConsole.add(orb);
  });

  const consolePhotoMats = [];
  [[-0.48, 4], [0.48, 5]].forEach(([fx, photoIdx]) => {
    const fg = new THREE.Group();
    fg.position.set(fx, 0.81, 0);
    fg.rotation.y = Math.PI + (fx < 0 ? 0.18 : -0.18);
    sofaConsole.add(fg);
    const brd = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.02), matBrass);
    brd.position.y = 0.14;
    brd.rotation.x = -0.16;
    fg.add(brd);
    const pm = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x2b1e12,
      emissiveIntensity: 0.24,
      roughness: 0.3,
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.23), pm);
    pl.position.set(0, 0.14, 0.012);
    pl.rotation.x = -0.16;
    fg.add(pl);
    consolePhotoMats.push({ mat: pm, photoIndex: photoIdx });
    registerInteractive(pl, {
      type: 'photo',
      photoIndex: photoIdx,
      label: '点击沙发后边柜相框 · 放大查看专属回忆',
    });
  });

  // Vintage Brass Champagne & Wine Bar Cart in South-East Rear Corner (Interactive Champagne Pop!)
  const barCart = new THREE.Group();
  barCart.position.set(4.45, 0, 4.35);
  barCart.rotation.y = -0.55;
  root.add(barCart);

  const bcTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.035, 0.5), matMarble);
  bcTop.position.y = 0.82;
  barCart.add(bcTop);
  const bcLow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.03, 0.48), matWalnut);
  bcLow.position.y = 0.28;
  barCart.add(bcLow);
  [[-0.43, -0.22], [0.43, -0.22], [-0.43, 0.22], [0.43, 0.22]].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.84, 8), matBrass);
    post.position.set(bx, 0.46, bz);
    barCart.add(post);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), matBrass);
    wheel.position.set(bx, 0.05, bz);
    barCart.add(wheel);
  });
  // Champagne Bottle + 2 Crystal Flutes
  const champBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.048, 0.34, 12),
    new THREE.MeshStandardMaterial({ color: 0x163b22, roughness: 0.18, metalness: 0.2 })
  );
  champBottle.position.set(-0.22, 1.0, 0);
  barCart.add(champBottle);
  const champFoil = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.09, 12), matBrass);
  champFoil.position.set(-0.22, 1.13, 0);
  barCart.add(champFoil);
  [0.14, 0.28].forEach((gx) => {
    const flute = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.012, 0.18, 12),
      new THREE.MeshPhysicalMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.48, roughness: 0.06 })
    );
    flute.position.set(gx, 0.93, 0.02);
    barCart.add(flute);
  });

  const barMeta = {
    type: 'bar-cart',
    label: '点击复古香槟酒车 · 开启节日香槟礼花碰杯',
  };
  registerInteractive(champBottle, barMeta);
  registerInteractive(bcTop, barMeta);

  // South Wall Triple-Framed Gallery Triptych (Real warm winter holiday oil-style paintings!)
  const artLoader = new THREE.TextureLoader();
  [-0.1, 1.35, 2.8].forEach((sx, si) => {
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.32, 0.06), matBrass);
    sFrame.position.set(sx, 2.75, 5.65);
    root.add(sFrame);
    const artTex = artLoader.load(textures.triptychArtUrls[si]);
    artTex.colorSpace = THREE.SRGBColorSpace;
    const sArt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 1.18),
      new THREE.MeshStandardMaterial({
        map: artTex,
        emissive: 0x3b2c1a,
        emissiveIntensity: 0.28,
        roughness: 0.5,
      })
    );
    sArt.rotation.y = Math.PI;
    sArt.position.set(sx, 2.75, 5.61);
    root.add(sArt);
  });

  // --- 5. West Wall Heritage Library + Interactive Left/Center/Right Models ---
  const library = new THREE.Group();
  library.position.set(-6.15, 0, -1.45);
  root.add(library);

  const credenza = new THREE.Mesh(createRoundedBoxGeometry(0.74, 0.95, 5.4, 0.02, 2), matWalnut);
  credenza.position.set(0.05, 0.475, 0);
  credenza.castShadow = true;
  credenza.receiveShadow = true;
  library.add(credenza);

  // Sculpted Recessed Cabinet Doors + Antique Brass Knobs along lower credenza front!
  [-2.15, -1.28, -0.42, 0.42, 1.28, 2.15].forEach((cz) => {
    const doorPanel = new THREE.Mesh(createRoundedBoxGeometry(0.04, 0.68, 0.72, 0.015, 2), matWalnut);
    doorPanel.position.set(0.41, 0.48, cz);
    library.add(doorPanel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), matBrass);
    knob.position.set(0.445, 0.52, cz + (cz > 0 ? -0.24 : 0.24));
    library.add(knob);
  });

  // Warm Recessed Under-Shelf Architectural LED Accent Glow Strips on Bookcase!
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xffd794 });
  [2.12, 3.32, 4.48].forEach((sy) => {
    [-1.78, 1.78].forEach((bayZ) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 1.56), stripMat);
      strip.position.set(0.15, sy, bayZ);
      library.add(strip);
    });
  });

  // Antique Brass Armillary Sphere / Globe perched on right bookshelf niche (Ladder removed per user preference!)
  const armillary = new THREE.Group();
  armillary.position.set(0.12, 1.15, 2.28);
  library.add(armillary);
  armillary.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.05, 14), matBrass));
  const armStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.14, 8), matBrass);
  armStem.position.y = 0.09;
  armillary.add(armStem);
  [0, Math.PI / 3, -Math.PI / 3].forEach((rot) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.01, 6, 20), matBrass);
    ring.position.y = 0.24;
    ring.rotation.set(rot, rot * 0.7, 0);
    armillary.add(ring);
  });

  const bookBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 5.4), matWalnut);
  bookBack.position.set(-0.26, 2.75, 0);
  library.add(bookBack);

  [-2.65, -0.92, 0.92, 2.65].forEach((dz) => {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.65, 0.1), matWalnut);
    upright.position.set(-0.04, 2.75, dz);
    library.add(upright);
  });
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 5.56), matWalnut);
  crown.position.set(0.02, 4.62, 0);
  library.add(crown);

  const shelfYs = [1.55, 2.15, 2.75, 3.35, 3.95];
  shelfYs.forEach((sy) => {
    [-1.78, 1.78].forEach((bayZ) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 1.66), matWalnut);
      shelf.position.set(-0.04, sy, bayZ);
      library.add(shelf);
    });
  });

  // 160+ Heirloom Gold-Embossed Leather-Bound Books (with realistic leather grain, gold spine bands & brass bookends!)
  const bookPalette = [0x6e1c22, 0x1a3a2a, 0x1c2c42, 0xd8cbb4, 0x7c5328, 0x45241b, 0x9c7b43, 0x3b222a];
  const bookGeo = createRoundedBoxGeometry(0.24, 0.34, 0.058, 0.008, 2);
  const bookMat = new THREE.MeshStandardMaterial({
    map: textures.bookSpine,
    bumpMap: textures.bookSpineBump,
    bumpScale: 0.015,
    roughness: 0.52,
    metalness: 0.16,
  });
  const totalBooks = 160;
  const bookInst = new THREE.InstancedMesh(bookGeo, bookMat, totalBooks);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let bIdx = 0;
  shelfYs.forEach((sy, rIdx) => {
    [-1.78, 1.78].forEach((bayZ, bayIdx) => {
      // Polished brass bookends flanking each shelf row
      [-0.76, 0.76].forEach((bez) => {
        const bookend = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.025), matBrass);
        bookend.position.set(0.04, sy + 0.11, bayZ + bez);
        library.add(bookend);
      });
      for (let k = 0; k < 16 && bIdx < totalBooks; k++) {
        const hScale = 0.7 + ((bIdx * 19) % 10) * 0.048;
        const dScale = 0.85 + ((bIdx * 7) % 4) * 0.08;
        dummy.position.set(
          -0.02 + ((bIdx % 3) - 1) * 0.02,
          sy + 0.025 + 0.17 * hScale,
          bayZ - 0.68 + k * 0.09
        );
        dummy.scale.set(dScale, hScale, 0.78 + (bIdx % 3) * 0.24);
        dummy.rotation.set(k === 14 ? -0.18 : 0, 0, 0);
        dummy.updateMatrix();
        bookInst.setMatrixAt(bIdx, dummy.matrix);
        col.setHex(bookPalette[(bIdx + rIdx * 3 + bayIdx) % bookPalette.length]);
        bookInst.setColorAt(bIdx, col);
        bIdx++;
      }
    });
  });
  bookInst.instanceMatrix.needsUpdate = true;
  if (bookInst.instanceColor) bookInst.instanceColor.needsUpdate = true;
  library.add(bookInst);

  // Interactive Illuminated Ceramic Christmas Village (North side of credenza)
  const villageGroup = new THREE.Group();
  villageGroup.position.set(0.14, 0.96, -1.68);
  library.add(villageGroup);

  const villageWindowMats = [];
  [
    { z: -0.42, w: 0.22, h: 0.28 },
    { z: -0.04, w: 0.26, h: 0.38 },
    { z: 0.38, w: 0.2, h: 0.24 },
  ].forEach((vh, idx) => {
    const house = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, vh.h, vh.w),
      new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.58 })
    );
    house.position.set(0, vh.h / 2, vh.z);
    villageGroup.add(house);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(vh.w * 0.82, idx === 1 ? 0.26 : 0.15, 4),
      new THREE.MeshStandardMaterial({ color: 0xdce7f4, roughness: 0.8 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, vh.h + (idx === 1 ? 0.13 : 0.075), vh.z);
    villageGroup.add(roof);

    const wMat = new THREE.MeshBasicMaterial({ color: 0xffd573 });
    villageWindowMats.push(wMat);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.085), wMat);
    win.rotation.y = Math.PI / 2;
    win.position.set(0.115, vh.h * 0.48, vh.z);
    villageGroup.add(win);

    registerInteractive(house, {
      type: 'village',
      label: '点击「发光圣诞雪村」· 切换雪村灯火与彩蛋',
    });
  });

  const villageLight = null;
  addWarmHalo(villageGroup, 0.22, 0.26, 0, 0.9, 0.4, 0xffd573);
  let villageMode = 0;

  // Interactive Vintage Brass Gramophone Music Box (South side of credenza)
  const gramoGroup = new THREE.Group();
  gramoGroup.position.set(0.16, 0.96, 1.66);
  library.add(gramoGroup);

  const gramoBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.34), matWalnut);
  gramoBox.position.y = 0.08;
  gramoGroup.add(gramoBox);
  const gramoTrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.36), matBrass);
  gramoTrim.position.y = 0.165;
  gramoGroup.add(gramoTrim);

  const vinylDisc = new THREE.Group();
  vinylDisc.position.set(0, 0.19, 0);
  const vinyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.012, 24),
    new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.22, metalness: 0.5 })
  );
  const vinylLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.015, 16),
    new THREE.MeshStandardMaterial({ color: 0x9c1e26, roughness: 0.5 })
  );
  vinylDisc.add(vinyl, vinylLabel);
  gramoGroup.add(vinylDisc);

  const hornNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.24, 10), matBrass);
  hornNeck.position.set(-0.08, 0.28, -0.06);
  hornNeck.rotation.z = -0.35;
  gramoGroup.add(hornNeck);
  const hornBell = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.28, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xe0b968, roughness: 0.2, metalness: 0.9, side: THREE.DoubleSide })
  );
  hornBell.position.set(0.06, 0.42, -0.02);
  hornBell.rotation.z = Math.PI / 2 - 0.32;
  gramoGroup.add(hornBell);

  const noteSprites = [];
  for (let n = 0; n < 4; n++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.softGlow,
        color: 0xffe49e,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.position.set(0.18, 0.48, (n - 1.5) * 0.08);
    sp.scale.set(0.12, 0.12, 1);
    gramoGroup.add(sp);
    noteSprites.push({ sprite: sp, phase: n * 0.25 });
  }
  let gramoSpinning = true;

  const gramoMeta = {
    type: 'gramophone',
    label: '点击「复古黄铜留声机」· 切换圣诞八音盒曲目',
  };
  registerInteractive(gramoBox, gramoMeta);
  registerInteractive(hornBell, gramoMeta);
  registerInteractive(vinyl, gramoMeta);

  // Center Crystal Snow Globe
  const globeGroup = new THREE.Group();
  globeGroup.position.set(0.16, 0.96, 0);
  library.add(globeGroup);

  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.09, 16), matBrass);
  globeBase.position.y = 0.045;
  globeGroup.add(globeBase);
  const globeMiniTree = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: 0x1c4a2d, roughness: 0.8 })
  );
  globeMiniTree.position.y = 0.16;
  globeGroup.add(globeMiniTree);
  const globeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 20, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.32, roughness: 0.05 })
  );
  globeGlass.position.y = 0.2;
  globeGroup.add(globeGlass);

  const gSnowCount = 55;
  const gSnowPos = new Float32Array(gSnowCount * 3);
  for (let i = 0; i < gSnowCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.1;
    gSnowPos[i * 3] = Math.cos(a) * r;
    gSnowPos[i * 3 + 1] = 0.1 + Math.random() * 0.18;
    gSnowPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const gSnowGeo = new THREE.BufferGeometry();
  gSnowGeo.setAttribute('position', new THREE.BufferAttribute(gSnowPos, 3));
  const globeSnow = new THREE.Points(
    gSnowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.019, transparent: true, opacity: 0.92 })
  );
  globeGroup.add(globeSnow);
  let globeSwirl = 0.28;

  registerInteractive(globeGlass, {
    type: 'snow-globe',
    label: '点击水晶雪球 · 摇起专属冬日飘雪',
  });

  // 3 Gilded Portrait Frames in Center Gallery Bay
  const galleryPhotoPlanes = [];
  [
    { y: 2.88, z: 0, w: 0.72, h: 0.92, photoIndex: 0 },
    { y: 1.78, z: -0.44, w: 0.56, h: 0.68, photoIndex: 1 },
    { y: 1.78, z: 0.44, w: 0.56, h: 0.68, photoIndex: 2 },
  ].forEach((ps) => {
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, ps.h + 0.1, ps.w + 0.1), matBrass);
    pFrame.position.set(-0.18, ps.y, ps.z);
    library.add(pFrame);

    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      emissive: 0x382818,
      emissiveIntensity: 0.25,
    });
    const pPlane = new THREE.Mesh(new THREE.PlaneGeometry(ps.w, ps.h), pMat);
    pPlane.rotation.y = Math.PI / 2;
    pPlane.position.set(-0.145, ps.y, ps.z);
    library.add(pPlane);
    galleryPhotoPlanes.push({ mesh: pPlane, material: pMat, photoIndex: ps.photoIndex });

    registerInteractive(pPlane, {
      type: 'photo',
      photoIndex: ps.photoIndex,
      label: '点击画廊回忆相框 · 放大查看与替换照片',
    });
  });

  const galleryLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 10), matBrass);
  galleryLamp.rotation.x = Math.PI / 2;
  galleryLamp.position.set(0.02, 3.52, 0);
  library.add(galleryLamp);
  const galleryBracket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.028, 0.04), matBrass);
  galleryBracket.position.set(-0.1, 3.52, 0);
  library.add(galleryBracket);
  addWarmHalo(library, 0.08, 3.45, 0, 1.1, 0.38, 0xffd080);
  const galleryLight = null;

  // --- 6. Luxury European Manor Sculpted Crystal & Antique Brass Chandelier (Zero-Transmission Fast Specular Crystal!) ---
  const chand = new THREE.Group();
  chand.position.set(1.25, 5.4, 0.45);
  root.add(chand);

  // Fast crystal material: ZERO `transmission` (eliminates extra full-scene render pass every frame -> instant 2x FPS!)
  const matCrystal = new THREE.MeshStandardMaterial({
    color: 0xfffef8,
    emissive: 0xffe2a3,
    emissiveIntensity: 0.58,
    roughness: 0.06,
    metalness: 0.32,
    transparent: true,
    opacity: 0.86,
  });

  // Carved Ceiling Medallion Rosette + Heavy Brass Chain
  const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.07, 28), matBrass);
  rosette.position.y = -0.035;
  chand.add(rosette);
  for (let l = 0; l < 10; l++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.01, 6, 12), matBrass);
    link.position.y = -0.14 - l * 0.078;
    link.rotation.y = (l % 2) * (Math.PI / 2);
    chand.add(link);
  }

  // Sculpted Turned-Brass & Cut-Crystal Central Baluster Column + Bottom Crystal Finial
  const stemProfile = [
    new THREE.Vector2(0.04, 0.0),
    new THREE.Vector2(0.14, 0.12),
    new THREE.Vector2(0.06, 0.26),
    new THREE.Vector2(0.18, 0.44),
    new THREE.Vector2(0.08, 0.62),
    new THREE.Vector2(0.15, 0.78),
    new THREE.Vector2(0.05, 0.92),
  ];
  const centerBaluster = new THREE.Mesh(new THREE.LatheGeometry(stemProfile, 20), matBrass);
  centerBaluster.position.y = -1.78;
  chand.add(centerBaluster);

  const finialBall = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 2), matCrystal);
  finialBall.position.y = -1.94;
  chand.add(finialBall);

  // 12 Gracefully Curved S-Scroll Brass Arms (8 Lower Tier + 4 Upper Tier) with Crystal Bobeches, Candles & Crystal Swags!
  const chandFlames = [];
  const lowerTips = [];
  const buildArmTier = (count, rad, startY, endY, isLower) => {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (isLower ? 0 : Math.PI / 4);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);

      // Smooth S-scroll cubic Bezier arm curve!
      const p0 = new THREE.Vector3(cos * 0.12, startY, sin * 0.12);
      const p1 = new THREE.Vector3(cos * (rad * 0.48), startY - 0.34, sin * (rad * 0.48));
      const p2 = new THREE.Vector3(cos * (rad * 0.88), endY - 0.18, sin * (rad * 0.88));
      const p3 = new THREE.Vector3(cos * rad, endY, sin * rad);
      const armCurve = new THREE.CubicBezierCurve3(p0, p1, p2, p3);
      const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.017, 8, false), matBrass);
      chand.add(armMesh);

      if (isLower) lowerTips.push(p3.clone());

      // Faceted Crystal Bobeche Cup + Brass Socket + Beeswax Candle + Flickering Flame
      const bobeche = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.032, 0.045, 14), matCrystal);
      bobeche.position.copy(p3).add(new THREE.Vector3(0, 0.02, 0));
      chand.add(bobeche);

      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.02, 0.16, 10),
        new THREE.MeshStandardMaterial({ color: 0xf7efe0, emissive: 0x523412, emissiveIntensity: 0.25, roughness: 0.55 })
      );
      candle.position.copy(p3).add(new THREE.Vector3(0, 0.11, 0));
      chand.add(candle);

      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.018, 0.056, 8),
        new THREE.MeshBasicMaterial({ color: 0xffdf8a })
      );
      flame.position.copy(p3).add(new THREE.Vector3(0, 0.22, 0));
      chand.add(flame);
      chandFlames.push({ mesh: flame, phase: i * 1.3 + (isLower ? 0 : 2.1) });

      // Faceted Hanging Crystal Prism Teardrop beneath each bobeche!
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), matCrystal);
      prism.scale.set(0.65, 1.85, 0.65);
      prism.position.copy(p3).add(new THREE.Vector3(0, -0.09, 0));
      chand.add(prism);
    }
  };

  buildArmTier(8, 0.94, -1.52, -1.36, true);
  buildArmTier(4, 0.52, -1.16, -0.98, false);

  // Draped Crystal Bead Swag Chains linking all 8 lower arms + rising to upper crown!
  for (let i = 0; i < lowerTips.length; i++) {
    const a = lowerTips[i];
    const b = lowerTips[(i + 1) % lowerTips.length];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y -= 0.19;
    const swagCurve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const swag = new THREE.Mesh(new THREE.TubeGeometry(swagCurve, 12, 0.008, 6, false), matCrystal);
    chand.add(swag);

    // Crown swag rising from each lower tip up to top finial collar
    const crownTop = new THREE.Vector3(0, -0.88, 0);
    const crownMid = a.clone().lerp(crownTop, 0.5);
    crownMid.y -= 0.14;
    const cCurve = new THREE.QuadraticBezierCurve3(a, crownMid, crownTop);
    chand.add(new THREE.Mesh(new THREE.TubeGeometry(cCurve, 10, 0.006, 5, false), matCrystal));
  }

  const chandelierLight = new THREE.PointLight(0xffd296, 3.8, 16.5, 1.42);
  chandelierLight.position.set(1.25, 3.85, 0.45);
  root.add(chandelierLight);

  // --- 7. 6 Floating Luminous Crystal Wish Spheres (Click to EXPLODE into 3D Heart Fireworks!) ---
  const wishSpheres = [];
  const wishSpherePositions = [
    [-0.35, 2.35, -1.55],
    [2.15, 2.55, -1.95],
    [0.95, 2.15, 0.85],
    [-2.85, 2.25, 0.65],
    [3.35, 2.45, 1.55],
    [0.25, 2.75, 2.65],
  ];
  const wishColors = [0xff6b8b, 0xffe08a, 0xff8fab, 0xf7d070, 0xff5c7c, 0xffe5a8];
  wishSpherePositions.forEach(([wx, wy, wz], idx) => {
    const sphereGroup = new THREE.Group();
    sphereGroup.position.set(wx, wy, wz);
    const sMat = new THREE.MeshPhysicalMaterial({
      color: wishColors[idx],
      emissive: wishColors[idx],
      emissiveIntensity: 0.72,
      roughness: 0.12,
      metalness: 0.2,
      transparent: true,
      opacity: 0.86,
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), sMat);
    sphereGroup.add(orb);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 6, 20), matBrass);
    haloRing.rotation.x = Math.PI / 3;
    sphereGroup.add(haloRing);
    root.add(sphereGroup);

    wishSpheres.push({
      id: `wish-orb-${idx}`,
      group: sphereGroup,
      haloRing,
      baseY: wy,
      phase: idx * 1.15,
      respawnTimer: 0,
    });

    registerInteractive(orb, {
      type: 'wish-orb',
      orbId: `wish-orb-${idx}`,
      label: '点击悬浮许愿晶球 · 在空中爆破绽放 3D 爱心烟花',
    });
  });

  // --- 8. Festive Floating Holiday Balloons (Rise gracefully in Magic Float mode!) ---
  const magicBalloons = [];
  const balloonColors = [0xa81d2a, 0xd8b264, 0x1b4d32, 0xf2e4cc, 0xc83748, 0xe2c07a];
  [
    [-3.1, 0.65, -2.5], [2.4, 0.65, -3.2], [-2.5, 0.65, 2.3],
    [3.6, 0.65, 2.4], [0.2, 0.65, -2.6], [2.9, 0.65, 0.1],
  ].forEach(([bx, by, bz], idx) => {
    const bg = new THREE.Group();
    bg.position.set(bx, by, bz);
    bg.visible = false;
    const bMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 14),
      new THREE.MeshStandardMaterial({
        color: balloonColors[idx],
        roughness: 0.22,
        metalness: 0.35,
      })
    );
    bMesh.scale.set(0.92, 1.15, 0.92);
    bg.add(bMesh);
    const bString = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.65, 4),
      matBrass
    );
    bString.position.y = -0.52;
    bg.add(bString);
    root.add(bg);
    magicBalloons.push({
      group: bg,
      baseY: 0.65,
      targetY: 2.35 + (idx % 3) * 0.55,
      phase: idx * 1.4,
    });
    registerInteractive(bMesh, {
      type: 'wish-orb',
      orbId: `balloon-${idx}`,
      label: '点击魔法气球 · 砰！炸出漫天 3D 爱心星光',
    });
  });

  // --- 9. 8 Scattered Luxury Interactive Holiday Gift Bags (Around Sofa, Armchairs, Hearth & Corners!) ---
  const giftBags = [];
  const bagSpecs = [
    { x: -0.35, z: 2.95, ry: 0.42, col: 0x7a1720, icon: '🧣', title: '羊绒围巾礼品袋', text: '沙发旁的深红丝绒手提袋里装着一条柔软羊绒围巾——愿你整个冬天都暖意融融、无惧寒风！' },
    { x: 3.18, z: 2.75, ry: -0.55, col: 0x173e2a, icon: '🕯️', title: '雪松香薰礼袋', text: '墨绿烫金手提袋里藏着一罐冷杉雪松香薰蜡烛：愿每晚点亮暖灯时，都有好梦与宁静相伴。' },
    { x: 3.45, z: 3.12, ry: -0.18, col: 0xcba662, icon: '🍫', title: '手工松露巧克力袋', text: '香槟金礼袋中装满冬日限定松露巧克力与姜饼人——祝你生活常有恰到好处的甜！' },
    { x: -1.95, z: 0.45, ry: 0.65, col: 0x1c2c44, icon: '🍵', title: '冬日暖茶礼盒袋', text: '皇家蓝描金手提袋藏着一盒蜜桃乌龙与正山小种：愿闲时有好茶、抬头有星光。' },
    { x: 4.55, z: 0.85, ry: -1.1, col: 0x7a1720, icon: '🧧', title: '壁炉边吉祥福袋', text: '壁炉旁的手提礼袋里装着平安果与国风祥瑞金签：敬祝岁岁安康、福运绵长！' },
    { x: -4.65, z: -3.75, ry: 0.78, col: 0x173e2a, icon: '📖', title: '阅读角书香礼袋', text: '西北角阅读凳旁的手提袋里放着一本烫金精装诗集与黄铜书签——愿你眼里永远有热爱与诗意。' },
    { x: -4.95, z: 0.95, ry: 1.25, col: 0xcba662, icon: '🧸', title: '书架旁绒毛小熊袋', text: '书架角落的香槟礼袋里探出一只暖乎乎的小熊挂件：愿童心与好运永远站在你这边！' },
    { x: 3.95, z: -3.95, ry: -0.82, col: 0x7a1720, icon: '🏮', title: '东北角祥瑞礼袋', text: '青花瓷瓶边柜旁藏着一份东方雅韵礼袋：愿中西合璧的浪漫灯火，照亮你崭新的 2027！' },
  ];

  const tissueMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e3, roughness: 0.88, side: THREE.DoubleSide });
  bagSpecs.forEach((bs, idx) => {
    const bg = new THREE.Group();
    bg.position.set(bs.x, 0, bs.z);
    bg.rotation.y = bs.ry;
    root.add(bg);
    addContactShadow(bg, 0.56, 0.42, 0.029);

    const bagMat = new THREE.MeshStandardMaterial({
      color: bs.col,
      bumpMap: textures.fabricBump,
      bumpScale: 0.008,
      roughness: 0.52,
    });
    // Sculpted Luxury Cardstock Gift Bag body + gold trim collar
    const body = new THREE.Mesh(createRoundedBoxGeometry(0.32, 0.38, 0.16, 0.014, 2), bagMat);
    body.position.y = 0.19;
    body.castShadow = true;
    body.receiveShadow = true;
    bg.add(body);

    const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.326, 0.032, 0.166), matBrass);
    goldStripe.position.y = 0.35;
    bg.add(goldStripe);
    const goldLogo = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), matBrass);
    goldLogo.scale.set(1, 1, 0.3);
    goldLogo.position.set(0, 0.2, 0.084);
    bg.add(goldLogo);

    // Folded Cream Tissue Paper peeking gracefully from top of bag!
    const tissueGroup = new THREE.Group();
    tissueGroup.position.y = 0.39;
    [-0.08, 0, 0.08].forEach((tx, ti) => {
      const sheet = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 4), tissueMat);
      sheet.position.set(tx, 0.04, (ti - 1) * 0.02);
      sheet.rotation.set((ti - 1) * 0.25, ti * 0.6, (ti - 1) * 0.35);
      tissueGroup.add(sheet);
    });
    bg.add(tissueGroup);

    // Twisted Golden Silk Rope Handles on front & back
    [-0.055, 0.055].forEach((hz) => {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 6, 16, Math.PI), matBrass);
      handle.position.set(0, 0.38, hz);
      bg.add(handle);
    });

    // Pop-out glowing keepsake star/box rising from the bag when clicked!
    const keepsake = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065, 1),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xd8a23e, emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.7 })
    );
    keepsake.position.y = 0.32;
    keepsake.visible = false;
    bg.add(keepsake);

    const bagId = `gift-bag-${idx}`;
    giftBags.push({ id: bagId, group: bg, tissueGroup, keepsake, open: false, baseY: 0, phase: idx * 0.9, bs });

    const meta = {
      type: 'gift-bag',
      bagId,
      egg: { icon: bs.icon, title: bs.title, text: bs.text },
      label: `点击手提礼品袋 · 取出「${bs.title}」与祝福`,
    };
    registerInteractive(body, meta);
  });

  function triggerGiftBagOpen(bagId) {
    const found = giftBags.find((b) => b.id === bagId);
    if (!found) return null;
    found.open = true;
    found.keepsake.visible = true;
    return { icon: found.bs.icon, title: found.bs.title, text: found.bs.text };
  }

  function popWishOrb(orbId) {
    const found = wishSpheres.find((w) => w.id === orbId);
    if (found) {
      found.group.visible = false;
      found.respawnTimer = 6.5; // Gracefully reforms after 6.5s so you can keep popping!
    }
  }

  function triggerSnowGlobe() {
    globeSwirl = 3.0;
  }

  function triggerVillageToggle() {
    villageMode = (villageMode + 1) % 3;
    const palette = [0xffd573, 0x8ef2ff, 0xff9d76];
    const colHex = palette[villageMode];
    villageWindowMats.forEach((m) => m.color.setHex(colHex));
    return ['暖金冬夜灯火', '冰蓝极光雪村', '壁炉琥珀余晖'][villageMode];
  }

  function triggerGramophonePulse() {
    gramoSpinning = true;
  }

  function triggerTableGiftOpen(giftId) {
    const found = tableVignettes.find((g) => g.id === giftId);
    if (!found) return null;
    found.open = true;
    return found.egg;
  }

  function triggerCocoaToast() {
    cocoaToastTimer = 1.6;
  }

  function updateGalleryPhotoTexture(photoIndex, texture) {
    galleryPhotoPlanes.forEach((gp) => {
      if (gp.photoIndex === photoIndex) {
        gp.material.map = texture;
        gp.material.needsUpdate = true;
      }
    });
    if (photoIndex === 3) {
      tablePhotoMat.map = texture;
      tablePhotoMat.needsUpdate = true;
    }
    consolePhotoMats.forEach((cp) => {
      if (cp.photoIndex === photoIndex) {
        cp.mat.map = texture;
        cp.mat.needsUpdate = true;
      }
    });
  }

  function update(time, dt, zeroGravity = false) {
    // Cocoa mug toast lift & clink animation (+ Magic Float!)
    if (cocoaToastTimer > 0) {
      cocoaToastTimer = Math.max(0, cocoaToastTimer - dt);
      const lift = Math.sin((cocoaToastTimer / 1.6) * Math.PI);
      cocoaMugGroups.forEach((m) => {
        m.group.position.y = m.baseY + lift * 0.16;
        m.group.position.x = THREE.MathUtils.lerp(m.baseX, -0.76, lift * 0.45);
        m.group.position.z = THREE.MathUtils.lerp(m.baseZ, 0.12, lift * 0.45);
        m.group.rotation.z = lift * (m.idx === 0 ? -0.16 : 0.14);
      });
    } else {
      cocoaMugGroups.forEach((m) => {
        const tgtY = zeroGravity ? m.baseY + 0.42 + Math.sin(time * 2.1 + m.idx) * 0.14 : m.baseY;
        m.group.position.y = THREE.MathUtils.lerp(m.group.position.y, tgtY, Math.min(1, dt * 3.5));
        m.group.position.x = m.baseX;
        m.group.position.z = m.baseZ;
        m.group.rotation.z = zeroGravity ? Math.sin(time * 1.3 + m.idx) * 0.18 : 0;
      });
    }

    // Magic Zero-Gravity Floating Pillows & Books!
    floatingProps.forEach((fp) => {
      const targetY = zeroGravity ? fp.baseY + fp.liftHeight + Math.sin(time * 1.5 + fp.phase) * 0.22 : fp.baseY;
      fp.obj.position.y = THREE.MathUtils.lerp(fp.obj.position.y, targetY, Math.min(1, dt * 3.0));
      const tRotX = zeroGravity ? fp.baseRotX + Math.sin(time * 1.1 + fp.phase) * 0.35 : fp.baseRotX;
      const tRotZ = zeroGravity ? fp.baseRotZ + Math.cos(time * 0.9 + fp.phase) * 0.32 : fp.baseRotZ;
      fp.obj.rotation.x = THREE.MathUtils.lerp(fp.obj.rotation.x, tRotX, Math.min(1, dt * 3.2));
      fp.obj.rotation.z = THREE.MathUtils.lerp(fp.obj.rotation.z, tRotZ, Math.min(1, dt * 3.2));
    });

    // Floating Crystal Wish Spheres (Hover & Respawn)
    wishSpheres.forEach((ws) => {
      if (ws.respawnTimer > 0) {
        ws.respawnTimer -= dt;
        if (ws.respawnTimer <= 0) {
          ws.group.visible = true;
          ws.group.scale.setScalar(0.1);
        }
        return;
      }
      ws.group.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 4));
      ws.group.position.y = ws.baseY + Math.sin(time * 1.6 + ws.phase) * 0.18 + (zeroGravity ? 0.32 : 0);
      ws.haloRing.rotation.y += dt * 1.5;
      ws.haloRing.rotation.z += dt * 0.8;
    });

    // Armillary rotation, Chandelier Flicker & Gift Bags pop-out + Magic Float!
    armillary.rotation.y += dt * 0.35;
    chandFlames.forEach((cf) => {
      cf.mesh.scale.set(0.92, 0.88 + Math.sin(time * 11 + cf.phase) * 0.18, 0.92);
    });
    giftBags.forEach((gb) => {
      const targetY = zeroGravity ? 0.45 + Math.sin(time * 1.4 + gb.phase) * 0.18 : 0;
      gb.group.position.y = THREE.MathUtils.lerp(gb.group.position.y, targetY, Math.min(1, dt * 3));
      if (gb.open) {
        gb.keepsake.position.y = THREE.MathUtils.lerp(gb.keepsake.position.y, 0.62 + Math.sin(time * 3 + gb.phase) * 0.04, Math.min(1, dt * 5));
        gb.keepsake.rotation.y += dt * 2.2;
        gb.tissueGroup.scale.setScalar(1.18);
      }
    });

    // Magic Zero-Gravity Balloons rising into the room!
    magicBalloons.forEach((mb) => {
      if (zeroGravity) {
        mb.group.visible = true;
        const target = mb.targetY + Math.sin(time * 1.3 + mb.phase) * 0.28;
        mb.group.position.y = THREE.MathUtils.lerp(mb.group.position.y, target, Math.min(1, dt * 2.2));
        mb.group.rotation.z = Math.sin(time * 1.1 + mb.phase) * 0.12;
      } else if (mb.group.visible) {
        mb.group.position.y = THREE.MathUtils.lerp(mb.group.position.y, 0.3, Math.min(1, dt * 4.5));
        if (mb.group.position.y < 0.45) mb.group.visible = false;
      }
    });

    // Cocoa mug steam
    steamSprites.forEach((st) => {
      const cycle = (time * 0.45 + st.phase) % 1;
      st.sprite.position.y = st.baseY + cycle * 0.26;
      st.sprite.material.opacity = Math.sin(cycle * Math.PI) * 0.24;
    });

    // Flickering lit tabletop candles!
    tableCandleFlames.forEach((cf) => {
      const s = 0.88 + Math.sin(time * 12 + cf.phase) * 0.16;
      cf.flOuter.scale.set(0.92, s, 0.92);
      cf.flGlow.scale.set(0.2 + s * 0.05, 0.2 + s * 0.05, 1);
    });

    // Tabletop lacquer box lid
    tableVignettes.forEach((tv) => {
      const targetRot = tv.open ? -1.45 : 0;
      tv.lidPivot.rotation.x = THREE.MathUtils.lerp(tv.lidPivot.rotation.x, targetRot, Math.min(1, dt * 6.5));
    });

    // Gramophone vinyl spin & floating golden notes
    if (gramoSpinning) {
      vinylDisc.rotation.y -= dt * 2.4;
      noteSprites.forEach((ns) => {
        const c = (time * 0.55 + ns.phase) % 1;
        ns.sprite.position.y = 0.46 + c * 0.52;
        ns.sprite.position.x = 0.16 + Math.sin(time * 2.5 + ns.phase * 6) * 0.05;
        ns.sprite.material.opacity = Math.sin(c * Math.PI) * 0.55;
      });
    }

    // Snow globe swirl
    globeSwirl = Math.max(0.28, globeSwirl * Math.exp(-0.9 * dt));
    globeSnow.rotation.y += globeSwirl * dt * 2.4;
    const arr = gSnowGeo.attributes.position.array;
    for (let i = 0; i < gSnowCount; i++) {
      arr[i * 3 + 1] -= 0.04 * dt * (globeSwirl > 0.6 ? -1.4 : 1);
      if (arr[i * 3 + 1] < 0.08 || arr[i * 3 + 1] > 0.3) {
        arr[i * 3 + 1] = 0.1 + Math.random() * 0.18;
      }
    }
    gSnowGeo.attributes.position.needsUpdate = true;
  }

  return {
    root,
    chandelierLight,
    sideLampLight,
    galleryLight,
    triggerSnowGlobe,
    triggerVillageToggle,
    triggerGramophonePulse,
    triggerTableGiftOpen,
    triggerGiftBagOpen,
    triggerCocoaToast,
    popWishOrb,
    updateGalleryPhotoTexture,
    update,
  };
}
