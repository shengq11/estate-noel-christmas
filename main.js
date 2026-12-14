import * as THREE from 'three';
import { createHolidayPMREMEnvironment } from './geometryUtils.js';
import { loadInitialConfig } from './defaultConfig.js';
import { createEstateTextures, renderPresetPhotoDataUrl } from './textures.js';
import { buildEstateRoom } from './estateRoom.js';
import { buildFurnitureAndDecor } from './furnitureAndDecor.js';
import { buildChristmasTree } from './christmasTree.js';
import { CelebrationBurstSystem } from './particleEffects.js';
import { EstatePhysicsWorld } from './estatePhysics.js';
import { EstateCameraRig } from './cameraRig.js';
import { HolidayAudio } from './holidayAudio.js';
import { initUIController } from './uiController.js';

const MOODS = [
  { key: 'classic', label: '暖金经典', exposure: 1.08, ambient: 0.28, chand: 4.4 },
  { key: 'candlelight', label: '烛光私享', exposure: 0.96, ambient: 0.16, chand: 2.3 },
  { key: 'aurora', label: '极光雪夜', exposure: 1.04, ambient: 0.24, chand: 2.9 },
];

// --- Smart Device-Aware Orientation & Forced Landscape Stage Helpers ---
// Desktop/Laptop (even in narrow split-screen windows) NEVER auto-rotates;
// Mobile phones (iOS/Android/WeChat) auto-rotate to landscape when held portrait,
// AND any device can manually toggle Auto / Upright 0° / Landscape +90° / Reverse -90°.
let orientationMode = 'auto'; // 'auto' | 'upright' | 'cw' | 'ccw'
let currentRotation = 0; // 0 | 90 | -90
let currentStageWidth = window.innerWidth;
let currentStageHeight = window.innerHeight;

function detectPhoneDevice() {
  const ua = navigator.userAgent || '';
  const isPhoneUA = /Android.*Mobile|iPhone|iPod|Windows Phone|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isWeChatMobile = /MicroMessenger/i.test(ua) && !/MacWechat|WindowsWechat/i.test(ua);
  const isCoarseTouch = window.matchMedia && window.matchMedia('(pointer: coarse) and (hover: none)').matches;
  const smallPhysicalScreen = Math.min(window.screen?.width || 9999, window.screen?.height || 9999) <= 560;
  return isPhoneUA || isWeChatMobile || (isCoarseTouch && smallPhysicalScreen);
}

function resolveAutoRotation(vw, vh) {
  // Desktop computers & tablets stay upright (0°) regardless of narrow window aspect ratio.
  if (!detectPhoneDevice()) return 0;
  // Phones held portrait auto-rotate +90° into full-screen landscape; native landscape stays 0°.
  return vw < vh ? 90 : 0;
}

function computeStageMetrics() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let rot = 0;
  if (orientationMode === 'cw') rot = 90;
  else if (orientationMode === 'ccw') rot = -90;
  else if (orientationMode === 'upright') rot = 0;
  else rot = resolveAutoRotation(vw, vh);

  currentRotation = rot;
  const rotated = rot !== 0;
  document.body.classList.toggle('force-landscape', rotated);
  document.body.classList.toggle('force-landscape-cw', rot === 90);
  document.body.classList.toggle('force-landscape-ccw', rot === -90);

  currentStageWidth = rotated ? vh : vw;
  currentStageHeight = rotated ? vw : vh;
  return {
    forceLandscape: rotated,
    rotation: rot,
    width: currentStageWidth,
    height: currentStageHeight,
  };
}

function clientToStage(clientX, clientY) {
  if (currentRotation === 90) {
    return { x: clientY, y: window.innerWidth - clientX };
  }
  if (currentRotation === -90) {
    return { x: window.innerHeight - clientY, y: clientX };
  }
  return { x: clientX, y: clientY };
}

async function bootstrap() {
  const progressBar = document.getElementById('loading-progress');
  const loadingVeil = document.getElementById('loading-veil');
  const container = document.getElementById('canvas-root');

  const setProgress = (pct) => {
    if (progressBar) progressBar.style.width = `${pct}%`;
  };
  setProgress(22);

  // 1. Load Configuration (URL / deployed JSON / localStorage / default)
  const config = await loadInitialConfig();
  setProgress(38);

  // 2. Renderer & Scene Setup (Zero-Bloom Direct ACESFilmic 60fps Mobile Pipeline + Smart Auto Orientation!)
  let stage = computeStageMetrics();
  const isMobile = detectPhoneDevice() || /iPad|Android/i.test(navigator.userAgent);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(stage.width, stage.height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = MOODS[0].exposure;
  // Mobile uses zero-cost baked Contact Shadows (AO) instead of expensive dynamic shadow maps -> silky 60fps!
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a101d);
  scene.fog = new THREE.FogExp2(0x111012, 0.015);

  // Dual-Temperature Warm(2800K)/Cool(7200K) Night HDRI PMREM Environment for realistic glass & brass reflections!
  scene.environment = createHolidayPMREMEnvironment(renderer);
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(
    stage.width < stage.height ? 62 : isMobile ? 54 : 50,
    stage.width / stage.height,
    0.1,
    90
  );

  // Warm Interior / Cool Exterior Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xffdfb8, 0x241914, MOODS[0].ambient);
  scene.add(hemiLight);

  // Single Primary Cool 7200K Moonlight Key Light (Shadow-casting on desktop only; mobile uses baked AO!)
  const moonDirLight = new THREE.DirectionalLight(0x88bef8, 1.45);
  moonDirLight.position.set(2.4, 6.4, -12.5);
  moonDirLight.castShadow = !isMobile;
  moonDirLight.shadow.mapSize.set(1024, 1024);
  moonDirLight.shadow.camera.near = 1;
  moonDirLight.shadow.camera.far = 26;
  moonDirLight.shadow.camera.left = -7.5;
  moonDirLight.shadow.camera.right = 7.5;
  moonDirLight.shadow.camera.top = 6.5;
  moonDirLight.shadow.camera.bottom = -2.5;
  moonDirLight.shadow.bias = -0.0014;
  scene.add(moonDirLight);

  setProgress(56);

  // 3. Procedural PBR Textures & Interactive Registry
  const textures = createEstateTextures();
  const interactives = [];
  const registerInteractive = (mesh, meta) => {
    mesh.userData.interactive = meta;
    interactives.push(mesh);
  };

  // 4. Build Rich Luxury Western Estate Scene + Real 3D Physics World + Particle Bursts
  const physics = new EstatePhysicsWorld();
  const estateRoom = buildEstateRoom(scene, textures, registerInteractive);
  const furniture = buildFurnitureAndDecor(scene, textures, registerInteractive);
  const christmasTree = buildChristmasTree(scene, textures, registerInteractive);
  const bursts = new CelebrationBurstSystem(scene, textures.softGlow);

  // Add 6 Interactive Rigid-Body Physics Holiday Ornaments/Snowballs on Floor & Stairs (Click to Kick & Bounce!)
  const physicsBodies = [];
  const physColors = [0xb81d28, 0xe0bc6e, 0x1e5c3a, 0xf2f6fa, 0xc83748, 0xe8c97a];
  [
    [-0.25, 0.25, 1.9], [0.45, 0.25, -1.6], [2.4, 0.25, -2.1],
    [-2.4, 0.25, 0.2], [-4.8, 1.2, 2.8], [3.1, 0.25, 1.8],
  ].forEach(([px, py, pz], idx) => {
    const radius = idx === 3 ? 0.13 : 0.11;
    const mat = new THREE.MeshStandardMaterial({
      color: physColors[idx],
      roughness: idx === 3 ? 0.85 : 0.18,
      metalness: idx === 3 ? 0.02 : 0.72,
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 16), mat);
    ball.position.set(px, py, pz);
    ball.castShadow = true;
    scene.add(ball);
    const body = physics.addRigidBody({ mesh: ball, radius, restitution: 0.68, friction: 0.88 });
    physicsBodies.push(body);
    registerInteractive(ball, {
      type: 'physics-ball',
      bodyIndex: idx,
      label: '点击物理彩球 · 弹跳碰撞地板、茶几与实木楼梯',
    });
  });

  setProgress(82);

  // 5. Camera Rig (with solid physics collisions, walkable stairs, footsteps & pinch/wheel zoom) & Audio
  const audio = new HolidayAudio();
  let uiRef = null;
  const cameraRig = new EstateCameraRig(
    camera,
    renderer.domElement,
    physics,
    (onSoftSurface) => audio.playFootstep(onSoftSurface),
    (pct) => uiRef?.updateZoomReadout(pct),
    clientToStage
  );
  // Unlock Web Audio SFX silently on first user gesture so footsteps & chimes always work!
  const unlockOnce = () => {
    audio.unlockSfx();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce);
  window.addEventListener('keydown', unlockOnce);

  let moodIndex = 0;
  let zeroGravity = false;
  let seatedOnSofa = false;
  const textureLoader = new THREE.TextureLoader();

  const app = {
    config,
    clientToStage,
    getStageSize() {
      return { width: currentStageWidth, height: currentStageHeight, rotation: currentRotation };
    },
    cycleOrientation() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const autoRot = resolveAutoRotation(vw, vh);
      const order = ['auto', 'upright', 'cw', 'ccw'];
      const curRot = currentRotation;
      let idx = order.indexOf(orientationMode);
      // Advance to the next mode that changes either the mode label meaningfully or the actual angle
      for (let step = 1; step <= order.length; step++) {
        const candidate = order[(idx + step) % order.length];
        const candRot =
          candidate === 'cw' ? 90 : candidate === 'ccw' ? -90 : candidate === 'upright' ? 0 : autoRot;
        // Skip redundant 'upright' right after 'auto' when auto is already 0°, or 'cw' when auto is already 90°
        if (candidate !== 'auto' && candRot === curRot && orientationMode === 'auto') {
          continue;
        }
        orientationMode = candidate;
        break;
      }
      handleStageResize();
      const labels = {
        auto: { short: '自动方向', toast: autoRot === 0 ? '已恢复智能识别：当前为正向显示' : '已恢复智能识别：手机竖屏自动横屏' },
        upright: { short: '正向 0°', toast: '已手动切换：正向显示（不旋转）' },
        cw: { short: '横屏 90°', toast: '已手动切换：顺时针横屏 90°（方向不对可再点一次反转）' },
        ccw: { short: '反转 -90°', toast: '已手动切换：逆时针横屏 -90°' },
      };
      return { mode: orientationMode, rotation: currentRotation, ...labels[orientationMode] };
    },
    toggleSitSofa() {
      seatedOnSofa = !seatedOnSofa;
      if (seatedOnSofa) {
        cameraRig.glideTo('sofaSeat', 0.95);
      } else {
        cameraRig.glideTo('overview', 0.85);
      }
      return seatedOnSofa;
    },
    toggleZeroGravity() {
      zeroGravity = !zeroGravity;
      audio.playZeroGravityWhoosh(zeroGravity);
      if (zeroGravity) {
        bursts.emit(new THREE.Vector3(0.2, 1.8, 0.2), {
          count: 100,
          colors: [0xffe59e, 0xff9eb5, 0x8ef2ff, 0xffffff],
          speed: 3.4,
          upBias: 1.4,
          gravity: 0.4,
          life: 2.2,
        });
      }
      return zeroGravity;
    },
    launchSkyLanterns() {
      estateRoom.triggerSkyLanterns(7);
      audio.playMagicSparkle(true);
    },
    cycleMood() {
      moodIndex = (moodIndex + 1) % MOODS.length;
      const m = MOODS[moodIndex];
      renderer.toneMappingExposure = m.exposure;
      hemiLight.intensity = m.ambient;
      furniture.chandelierLight.intensity = m.chand;
      moonDirLight.color.setHex(m.key === 'aurora' ? 0x62e6c0 : 0x88bef8);
      moonDirLight.intensity = m.key === 'aurora' ? 1.75 : 1.45;
      audio.playMagicSparkle();
      return m.label;
    },
    toggleTour() {
      return cameraRig.toggleTour();
    },
    toggleAudio() {
      return audio.toggle();
    },
    glideToView(key) {
      ui.showHover(null);
      // Stepping out to the snowy terrace automatically swings open the double French Doors!
      if (key === 'terrace') {
        estateRoom.toggleFrenchDoor(true);
        physics.setFrenchDoorOpen(true);
      }
      cameraRig.glideTo(key);
    },
    setJoystick(x, y) {
      if (seatedOnSofa && (Math.abs(x) > 0.08 || Math.abs(y) > 0.08)) {
        seatedOnSofa = false;
        uiRef?.syncSitState(false);
      }
      cameraRig.setJoystick(x, y);
    },
    setDpad(fwd, rgt) {
      cameraRig.setDpad(fwd, rgt);
    },
    adjustZoom(deltaFov) {
      cameraRig.adjustZoom(deltaFov);
    },
    resetZoom() {
      cameraRig.resetZoom();
    },
      refreshPhotoTexture(idx) {
      const p = app.config.photos[idx];
      if (!p) return;
      const src = p.dataUrl || renderPresetPhotoDataUrl(p.preset, p.caption);
      textureLoader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        christmasTree.updatePhotoTexture(idx, tex);
        if (idx < 4) {
          furniture.updateGalleryPhotoTexture(idx, tex);
        }
        if (idx === 0) {
          estateRoom.updateHearthPortraitTexture(tex);
        }
      });
    },
    refreshAllPhotos() {
      app.config.photos.forEach((_, idx) => app.refreshPhotoTexture(idx));
    },
  };

  const ui = initUIController(app);
  uiRef = ui;
  app.refreshAllPhotos();
  setProgress(100);

  // 6. Raycaster Hover & Click Interactions
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function pickInteractive(clientX, clientY) {
    const pt = clientToStage(clientX, clientY);
    pointer.x = (pt.x / stage.width) * 2 - 1;
    pointer.y = -(pt.y / stage.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactives, false);
    if (!hits.length) return null;
    return {
      meta: hits[0].object.userData.interactive,
      point: hits[0].point.clone(),
      object: hits[0].object,
      stagePt: pt,
    };
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const hitRes = pickInteractive(e.clientX, e.clientY);
    if (hitRes) {
      container.style.cursor = 'pointer';
      ui.showHover(hitRes.meta.label, hitRes.stagePt.x, hitRes.stagePt.y);
    } else {
      container.style.cursor = 'grab';
      ui.showHover(null);
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!cameraRig.wasClickTap()) return;
    const hitRes = pickInteractive(e.clientX, e.clientY);
    if (!hitRes) return;
    const hit = hitRes.meta;
    const hitPoint = hitRes.point;

    switch (hit.type) {
      case 'tree-shake': {
        const combo = christmasTree.triggerTreeShake();
        audio.playBellJingle(combo);
        bursts.emit(hitPoint, { count: 45, speed: 1.8, upBias: 0.9, size: 0.14 });
        const blessings = app.config.treeBlessings || ['✨ 平安喜乐 · 岁岁常欢愉'];
        const blessingText = blessings[(combo - 1 + Math.floor(Math.random() * blessings.length)) % blessings.length];
        ui.spawnFloatingBlessing(blessingText, hitRes.stagePt.x, hitRes.stagePt.y);
        if (combo >= 4) {
          ui.showToast(`🔔 连击 ×${combo}！漫天金色铃铛与祝福正在坠落`, 1900);
        }
        break;
      }
      case 'light-toggle': {
        const fairyLabel = christmasTree.cycleFairyMode();
        const label = app.cycleMood();
        document.getElementById('mood-label').textContent = label;
        bursts.emit(hitPoint, { count: 70, colors: [0xffe9a8, 0x8ef2ff, 0xffffff], speed: 2.2 });
        ui.showToast(`✨ 彩灯切换为「${fairyLabel}」· 室内氛围：${label}`);
        break;
      }
      case 'photo':
        ui.showHover(null);
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, { count: 55, colors: [0xffe5a3, 0xfff8e6], speed: 1.5, upBias: 0.8 });
        cameraRig.focusOnObject(hitPoint, 1.85, 0.65);
        setTimeout(() => ui.openPhotoModal(hit.photoIndex), 320);
        break;
      case 'gift-egg': {
        ui.showHover(null);
        const egg =
          christmasTree.triggerTreeGiftOpen(hit.giftId) ||
          furniture.triggerTableGiftOpen(hit.giftId) ||
          hit.egg;
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, {
          count: 95,
          colors: [0xffe49e, 0xff9f45, 0xe8483c, 0xfff8e6],
          speed: 2.3,
          upBias: 1.9,
          size: 0.17,
        });
        cameraRig.focusOnObject(hitPoint, 1.55, 0.68);
        if (egg) {
          setTimeout(() => {
            ui.openEggModal({
              id: hit.giftId,
              eyebrow: 'GIFT SURPRISE · 礼盒彩蛋',
              icon: egg.icon,
              title: egg.title,
              body: egg.text,
            });
          }, 560);
        }
        break;
      }
      case 'hero-gift':
        ui.showHover(null);
        christmasTree.triggerHeroGiftOpen();
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, {
          count: 115,
          colors: [0xffe49e, 0xffb347, 0xe8483c, 0xffffff],
          speed: 2.6,
          upBias: 2.2,
          size: 0.18,
        });
        cameraRig.focusOnObject(hitPoint, 1.65, 0.68);
        setTimeout(() => ui.openLetterModal(), 620);
        break;
      case 'stocking': {
        ui.showHover(null);
        estateRoom.triggerStockingSway(hit.index);
        audio.playBellJingle(hit.index + 2);
        bursts.emit(hitPoint, { count: 65, colors: [0xffe49e, 0xe85a4f, 0xfff7e0], speed: 1.9, upBias: 1.4 });
        cameraRig.focusOnObject(hitPoint, 1.95, 0.65);
        const note = app.config.stockingNotes[hit.index] || '平安喜乐，万事顺遂！';
        setTimeout(() => {
          ui.openEggModal({
            id: `stocking-${hit.index}`,
            eyebrow: `STOCKING #${hit.index + 1} · 圣诞袜纸条`,
            icon: '🧦',
            title: `第 ${hit.index + 1} 只圣诞袜彩蛋`,
            body: note,
          });
        }, 420);
        break;
      }
      case 'cocoa-mug':
        ui.showHover(null);
        furniture.triggerCocoaToast();
        audio.playPorcelainClink();
        bursts.emit(hitPoint, { count: 60, colors: [0xffe4b5, 0xffc168, 0xfffaf0], speed: 1.5, upBias: 1.4 });
        cameraRig.focusOnObject(hitPoint, 1.45, 0.65);
        setTimeout(() => {
          ui.openEggModal({
            id: 'cocoa-toast',
            eyebrow: 'WINTER COCOA · 暖冬举杯',
            icon: '☕️',
            title: '叮！热可可暖冬碰杯',
            body: '棉花糖在热巧克力里慢慢融化——敬这一年所有的努力与温柔，愿你三冬暖、春不寒，岁岁常欢愉！',
          });
        }, 520);
        break;
      case 'hearth-fire':
        ui.showHover(null);
        estateRoom.triggerStokeFire();
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, { count: 95, colors: [0xff7722, 0xffbd45, 0xffe896], speed: 2.2, upBias: 2.4 });
        ui.showToast('🔥 炉火拨得更旺啦！愿这团暖意伴你度过整个寒冬', 3200);
        break;
      case 'grandfather-clock':
        ui.showHover(null);
        audio.playClockChime();
        bursts.emit(hitPoint, { count: 75, colors: [0xffe6a3, 0xd8b266, 0xffffff], speed: 1.9, upBias: 1.3 });
        cameraRig.focusOnObject(hitPoint, 2.15, 0.7);
        setTimeout(() => {
          ui.openEggModal({
            id: 'grandfather-clock',
            eyebrow: 'MIDNIGHT CHIME · 庄园大摆钟',
            icon: '🕰️',
            title: '平安夜零点钟声已敲响',
            body: '钟摆轻轻晃过一整年的光阴：愿新年的每一分每一秒，都有好运与好消息敲响你的门！',
          });
        }, 520);
        break;
      case 'bar-cart':
        ui.showHover(null);
        audio.playChampagnePop();
        bursts.emit(hitPoint, { count: 110, colors: [0xfff4c2, 0xffe082, 0xffffff], speed: 2.5, upBias: 2.6 });
        cameraRig.focusOnObject(hitPoint, 1.75, 0.68);
        setTimeout(() => {
          ui.openEggModal({
            id: 'champagne-bar',
            eyebrow: 'CELEBRATION TOAST · 香槟礼花',
            icon: '🥂',
            title: '嘭！为你开启节日香槟',
            body: '金色气泡升腾而起——敬过往皆为序章，敬未来万事胜意、平安顺遂、前程似锦！',
          });
        }, 520);
        break;
      case 'snow-globe':
        ui.showHover(null);
        furniture.triggerSnowGlobe();
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, { count: 65, colors: [0xdff5ff, 0xffffff, 0xffe6a8], speed: 1.6, upBias: 1.2 });
        cameraRig.focusOnObject(hitPoint, 1.55, 0.65);
        setTimeout(() => {
          ui.openEggModal({
            id: 'snow-globe',
            eyebrow: 'CRYSTAL GLOBE · 水晶雪球',
            icon: '🔮',
            title: '微缩冬日暴雪已摇起',
            body: '把一整场浪漫的冬雪装进玻璃球里，愿所有的心愿都像雪花一样轻盈落地。',
          });
        }, 420);
        break;
      case 'village': {
        ui.showHover(null);
        const vMode = furniture.triggerVillageToggle();
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, { count: 65, colors: [0xffe08a, 0x8ef2ff, 0xffffff], speed: 1.7, upBias: 1.3 });
        cameraRig.focusOnObject(hitPoint, 1.65, 0.65);
        setTimeout(() => {
          ui.openEggModal({
            id: 'ceramic-village',
            eyebrow: 'WINTER VILLAGE · 发光雪村',
            icon: '🏘️',
            title: `雪村灯火：${vMode}`,
            body: '微缩圣诞小镇的每一扇窗都为你点亮了——再次点击可在暖金、冰蓝极光与壁炉琥珀三种灯色间切换。',
          });
        }, 420);
        break;
      }
      case 'gramophone': {
        ui.showHover(null);
        furniture.triggerGramophonePulse();
        const trackName = audio.cycleTrack();
        ui.syncAudioButton(true);
        bursts.emit(hitPoint, { count: 60, colors: [0xffe49e, 0xffc864, 0xffffff], speed: 1.6, upBias: 1.5 });
        cameraRig.focusOnObject(hitPoint, 1.65, 0.65);
        setTimeout(() => {
          ui.openEggModal({
            id: 'brass-gramophone',
            eyebrow: 'VINTAGE GRAMOPHONE · 复古留声机',
            icon: '🎵',
            title: `正在演奏：${trackName}`,
            body: '黄铜留声机已转动黑胶唱片！再次点击可在《平安夜》《铃儿响叮当》《圣诞祝福》三首经典八音盒旋律间切换。',
          });
        }, 420);
        break;
      }
      case 'sit-sofa': {
        ui.showHover(null);
        seatedOnSofa = true;
        ui.syncSitState(true);
        cameraRig.glideTo('sofaSeat', 0.92);
        audio.playMagicSparkle(true);
        ui.showToast('🛋️ 已坐上奶油大沙发！悠闲烤炉火、赏月光与圣诞树', 3200);
        break;
      }
      case 'gift-bag': {
        ui.showHover(null);
        const egg = furniture.triggerGiftBagOpen(hit.bagId) || hit.egg;
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, {
          count: 85,
          colors: [0xffe49e, 0xffb347, 0xe8483c, 0xffffff],
          speed: 2.1,
          upBias: 1.8,
          size: 0.16,
        });
        cameraRig.focusOnObject(hitPoint, 1.55, 0.65);
        if (egg) {
          setTimeout(() => {
            ui.openEggModal({
              id: hit.bagId,
              eyebrow: 'LUXURY GIFT BAG · 手提礼品袋',
              icon: egg.icon,
              title: egg.title,
              body: egg.text,
            });
          }, 480);
        }
        break;
      }
      case 'french-door': {
        ui.showHover(null);
        const isOpen = estateRoom.toggleFrenchDoor();
        physics.setFrenchDoorOpen(isOpen);
        audio.playBellJingle(isOpen ? 4 : 2);
        ui.showToast(
          isOpen
            ? '🚪 法式双开落地门已推开！现在可以直接走出去踩雪、逗庭院雪人啦'
            : '🚪 法式落地门已轻轻合上，锁住满室壁炉暖意',
          3400
        );
        break;
      }
      case 'library-ladder':
        ui.showHover(null);
        furniture.triggerLibraryLadder();
        audio.playBellJingle(3);
        ui.showToast('🪜 书架复古黄铜滑梯已沿轨道滑至另一侧书柜', 2600);
        break;
      case 'physics-ball': {
        ui.showHover(null);
        const body = physicsBodies[hit.bodyIndex];
        if (body) {
          const kickDir = hitPoint.clone().sub(camera.position);
          kickDir.y = 0;
          kickDir.normalize().multiplyScalar(3.4);
          kickDir.y = 3.8;
          physics.impulseBody(body, kickDir);
          audio.playBellJingle(2);
          bursts.emit(hitPoint, { count: 32, colors: [0xffe49e, 0xffffff], speed: 1.4, upBias: 0.9, size: 0.12 });
        }
        break;
      }
      case 'wish-orb':
        ui.showHover(null);
        furniture.popWishOrb(hit.orbId);
        audio.playMagicSparkle(true);
        bursts.emitHeartExplosion(hitPoint);
        ui.spawnFloatingBlessing('💖 砰！3D 爱心星光烟花为你绽放', e.clientX, e.clientY);
        break;
      case 'christmas-train':
        ui.showHover(null);
        christmasTree.triggerTrainWhistle();
        audio.playTrainWhistle();
        bursts.emit(hitPoint, { count: 55, colors: [0xffe6a3, 0xfff8e6, 0xffa63e], speed: 1.6, upBias: 1.3 });
        ui.showToast('🚂 呜——！圣诞绕树小火车拉响汽笛、加速喷起白色蒸汽烟圈！', 3200);
        break;
      case 'snowman':
        ui.showHover(null);
        estateRoom.triggerSnowmanDance();
        audio.playBellJingle(5);
        bursts.emit(hitPoint, { count: 85, colors: [0xffffff, 0xc9ebff, 0xffe49e], speed: 2.2, upBias: 2.0 });
        ui.showToast('⛄️ 庭院雪人开心地跳起了舞，礼帽都飞起来啦！', 3200);
        break;
      case 'palace-lantern':
        ui.showHover(null);
        estateRoom.triggerSkyLanterns(6);
        audio.playMagicSparkle(true);
        bursts.emit(hitPoint, { count: 75, colors: [0xff9a3c, 0xffe296, 0xe8483c], speed: 1.9, upBias: 1.6 });
        ui.showToast('🏮 中式暖光宫灯已点亮，窗外同时升起 6 盏许愿孔明灯！', 3600);
        break;
      case 'window-wish': {
        const isHeavy = estateRoom.toggleSnowIntensity();
        estateRoom.triggerWishMeteorShower();
        audio.playMagicSparkle(true);
        ui.showToast(
          isHeavy
            ? '❄️ 切换为「鹅毛大雪」+ 14 道流星雨与奔跑驯鹿雪橇飞越月空！'
            : '🌠 切换为「轻雪漫舞」+ 流星雨与圣诞驯鹿巡航 🦌🎅',
          4200
        );
        break;
      }
    }
  });

  // 7. Resize & Orientation Handling (Smart Desktop/Phone Auto-Detection + Manual Switch!)
  function handleStageResize() {
    stage = computeStageMetrics();
    camera.aspect = stage.width / stage.height;
    // Gently widen FOV when viewing upright in a narrow portrait pane so the room isn't cropped tightly
    const isPortraitAspect = stage.width < stage.height;
    const targetBaseFov = isPortraitAspect ? 62 : isMobile ? 54 : 50;
    if (Math.abs(camera.fov - targetBaseFov) > 2 && Math.abs(camera.fov - 50) < 16) {
      camera.fov = targetBaseFov;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(stage.width, stage.height);
  }
  window.addEventListener('resize', handleStageResize);
  window.addEventListener('orientationchange', () => setTimeout(handleStageResize, 120));

  // 8. Main Animation Loop (Zero-Bloom Direct ACESFilmic 60fps Mobile Rendering!)
  const clock = new THREE.Clock();
  let fpsFrames = 0;
  let fpsAccum = 0;
  window.__ESTATE_FPS__ = 60;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const moodKey = MOODS[moodIndex].key;

    fpsFrames++;
    fpsAccum += dt;
    if (fpsAccum >= 1.0) {
      window.__ESTATE_FPS__ = Math.round(fpsFrames / fpsAccum);
      fpsFrames = 0;
      fpsAccum = 0;
    }

    cameraRig.update(dt);
    physics.stepBodies(dt, zeroGravity);
    estateRoom.update(elapsed, dt, moodKey);
    furniture.update(elapsed, dt, zeroGravity);
    christmasTree.update(elapsed, dt, moodKey, zeroGravity);
    bursts.update(dt);

    renderer.render(scene, camera);
  }
  animate();

  // Smoothly reveal the room
  setTimeout(() => {
    loadingVeil.classList.add('fade-out');
  }, 360);
}

bootstrap().catch((err) => {
  console.error('Estate Noël bootstrap error:', err);
});
