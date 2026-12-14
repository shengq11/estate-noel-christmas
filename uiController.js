import {
  clearLocalConfig,
  compressImageFile,
  createDefaultConfig,
  mergeConfig,
  publishConfigToCloud,
  saveConfigLocally,
} from './defaultConfig.js';
import { renderPresetPhotoDataUrl } from './textures.js';

export function initUIController(app) {
  const els = {
    title: document.getElementById('hud-title'),
    subtitle: document.getElementById('hud-subtitle'),
    blessingLayer: document.getElementById('blessing-layer'),
    hoverPill: document.getElementById('hover-pill'),
    toast: document.getElementById('event-toast'),
    btnSit: document.getElementById('btn-sit'),
    sitLabel: document.getElementById('sit-label'),
    btnFloat: document.getElementById('btn-float'),
    floatLabel: document.getElementById('float-label'),
    btnLanterns: document.getElementById('btn-lanterns'),
    btnCustomize: document.getElementById('btn-customize'),
    btnMood: document.getElementById('btn-mood'),
    moodLabel: document.getElementById('mood-label'),
    btnTour: document.getElementById('btn-tour'),
    tourLabel: document.getElementById('tour-label'),
    btnOrient: document.getElementById('btn-orient'),
    orientLabel: document.getElementById('orient-label'),
    btnAudio: document.getElementById('btn-audio'),
    audioOff: document.getElementById('audio-icon-off'),
    audioOn: document.getElementById('audio-icon-on'),
    dockBtns: Array.from(document.querySelectorAll('.dock-btn')),
    dpadBtns: Array.from(document.querySelectorAll('.dpad-btn')),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnZoomReset: document.getElementById('btn-zoom-reset'),
    joystickBase: document.getElementById('joystick-base'),
    joystickKnob: document.getElementById('joystick-knob'),
    portraitGuard: document.getElementById('portrait-guard'),
    dismissPortrait: document.getElementById('dismiss-portrait-btn'),

    // Polaroid modal
    photoModal: document.getElementById('photo-modal'),
    polaroidCard: document.getElementById('polaroid-card'),
    polaroidImg: document.getElementById('polaroid-img'),
    polaroidCaption: document.getElementById('polaroid-caption'),
    polaroidDate: document.getElementById('polaroid-date'),
    polaroidMessage: document.getElementById('polaroid-message'),
    polaroidSign: document.getElementById('polaroid-sign'),
    btnFlip: document.getElementById('btn-flip-card'),
    btnReplaceThis: document.getElementById('btn-replace-this-photo'),
    btnClosePhoto: document.getElementById('btn-close-photo'),
    btnPhotoPrev: document.getElementById('photo-prev'),
    btnPhotoNext: document.getElementById('photo-next'),

    // Letter modal
    letterModal: document.getElementById('letter-modal'),
    letterTitle: document.getElementById('letter-title'),
    letterPhoto: document.getElementById('letter-photo'),
    letterContent: document.getElementById('letter-content'),
    letterSign: document.getElementById('letter-signature'),
    btnCloseLetter: document.getElementById('btn-close-letter'),

    // Surprise / Easter Egg modal
    eggModal: document.getElementById('egg-modal'),
    eggEyebrow: document.getElementById('egg-eyebrow'),
    eggIcon: document.getElementById('egg-icon'),
    eggTitle: document.getElementById('egg-title'),
    eggBody: document.getElementById('egg-body'),
    eggProgress: document.getElementById('egg-progress'),
    btnCloseEgg: document.getElementById('btn-close-egg'),

    // Studio drawer
    studioDrawer: document.getElementById('studio-drawer'),
    btnCloseStudio: document.getElementById('btn-close-studio'),
    tplPills: Array.from(document.querySelectorAll('.tpl-pill')),
    studioTabs: Array.from(document.querySelectorAll('.studio-tab')),
    tabPhotos: document.getElementById('tab-photos'),
    tabTexts: document.getElementById('tab-texts'),
    tabDeliver: document.getElementById('tab-deliver'),
    batchUpload: document.getElementById('batch-upload-input'),
    singlePhotoInput: document.getElementById('single-photo-input'),
    photoEditorList: document.getElementById('photo-editor-list'),
    inputTitle: document.getElementById('input-estate-title'),
    inputSubtitle: document.getElementById('input-estate-subtitle'),
    inputLetterTitle: document.getElementById('input-letter-title'),
    inputLetterBody: document.getElementById('input-letter-body'),
    inputLetterSign: document.getElementById('input-letter-sign'),
    stockingInputs: document.getElementById('stocking-inputs'),
    btnSaveTexts: document.getElementById('btn-save-texts'),
    inputCloudEndpoint: document.getElementById('input-cloud-endpoint'),
    btnPublishCloud: document.getElementById('btn-publish-cloud'),
    cloudLinkBox: document.getElementById('cloud-link-box'),
    cloudLinkOutput: document.getElementById('cloud-link-output'),
    btnCopyCloudLink: document.getElementById('btn-copy-cloud-link'),
    btnExportJson: document.getElementById('btn-export-json'),
    importJsonInput: document.getElementById('import-json-input'),
    btnCopyShare: document.getElementById('btn-copy-share'),
    btnResetDefault: document.getElementById('btn-reset-default'),
  };

  let currentPhotoIndex = 0;
  let pendingReplaceIndex = 0;
  let toastTimer = null;
  let portraitDismissed = false;

  function showToast(text, duration = 3200) {
    els.toast.textContent = text;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, duration);
  }

  function spawnFloatingBlessing(text, clientX, clientY) {
    if (!els.blessingLayer) return;
    const pill = document.createElement('div');
    pill.className = 'blessing-float';
    pill.textContent = text;
    const size = app.getStageSize ? app.getStageSize() : { width: window.innerWidth, height: window.innerHeight };
    const pt = clientX != null && clientY != null && app.clientToStage
      ? app.clientToStage(clientX, clientY)
      : null;
    const x = pt
      ? Math.max(110, Math.min(size.width - 110, pt.x + (Math.random() - 0.5) * 140))
      : size.width * (0.28 + Math.random() * 0.44);
    const y = pt
      ? Math.max(100, Math.min(size.height - 110, pt.y - 20))
      : size.height * (0.38 + Math.random() * 0.22);
    pill.style.left = `${x}px`;
    pill.style.top = `${y}px`;
    els.blessingLayer.appendChild(pill);
    setTimeout(() => pill.remove(), 2650);
  }

  function showHover(label, x, y) {
    if (!label) {
      els.hoverPill.classList.add('hidden');
      return;
    }
    const pt = app.clientToStage ? app.clientToStage(x, y) : { x, y };
    els.hoverPill.textContent = label;
    els.hoverPill.style.left = `${pt.x}px`;
    els.hoverPill.style.top = `${pt.y}px`;
    els.hoverPill.classList.remove('hidden');
  }

  function getPhotoSource(photo) {
    if (photo.dataUrl) return photo.dataUrl;
    if (!photo._cachedPresetUrl) {
      photo._cachedPresetUrl = renderPresetPhotoDataUrl(photo.preset, photo.caption);
    }
    return photo._cachedPresetUrl;
  }

  function syncHeaderAndForms() {
    const cfg = app.config;
    els.title.textContent = cfg.title;
    els.subtitle.textContent = cfg.subtitle;

    els.inputTitle.value = cfg.title;
    els.inputSubtitle.value = cfg.subtitle;
    els.inputLetterTitle.value = cfg.letterTitle;
    els.inputLetterBody.value = cfg.letterBody;
    els.inputLetterSign.value = cfg.letterSignature;
    if (els.inputCloudEndpoint) els.inputCloudEndpoint.value = cfg.shareEndpoint || '';
    els.tplPills.forEach((p) => p.classList.toggle('active', p.dataset.tpl === (cfg.template || 'universal')));

    els.stockingInputs.innerHTML = '';
    cfg.stockingNotes.forEach((note, idx) => {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = note;
      inp.dataset.idx = idx;
      els.stockingInputs.appendChild(inp);
    });

    renderPhotoEditorList();
  }

  function renderPhotoEditorList() {
    const cfg = app.config;
    els.photoEditorList.innerHTML = '';
    cfg.photos.forEach((p, idx) => {
      const row = document.createElement('div');
      row.className = 'photo-editor-item';

      const thumbBtn = document.createElement('button');
      thumbBtn.className = 'photo-thumb-btn';
      thumbBtn.type = 'button';
      thumbBtn.innerHTML = `<img src="${getPhotoSource(p)}" alt="照片 ${idx + 1}" /><span>更换 #${idx + 1}</span>`;
      thumbBtn.addEventListener('click', () => {
        pendingReplaceIndex = idx;
        els.singlePhotoInput.click();
      });

      const fields = document.createElement('div');
      fields.className = 'photo-fields';

      const capInp = document.createElement('input');
      capInp.type = 'text';
      capInp.placeholder = '照片标题';
      capInp.value = p.caption;
      capInp.addEventListener('change', () => {
        p.caption = capInp.value.trim() || `回忆 #${idx + 1}`;
        p._cachedPresetUrl = null;
        saveConfigLocally(app.config);
        app.refreshPhotoTexture(idx);
      });

      const msgInp = document.createElement('input');
      msgInp.type = 'text';
      msgInp.placeholder = '照片背面寄语';
      msgInp.value = p.message;
      msgInp.addEventListener('change', () => {
        p.message = msgInp.value.trim();
        saveConfigLocally(app.config);
      });

      fields.appendChild(capInp);
      fields.appendChild(msgInp);
      row.appendChild(thumbBtn);
      row.appendChild(fields);
      els.photoEditorList.appendChild(row);
    });
  }

  // --- Polaroid Photo Modal ---
  function openPhotoModal(index) {
    currentPhotoIndex = (index + app.config.photos.length) % app.config.photos.length;
    const p = app.config.photos[currentPhotoIndex];
    els.polaroidCard.classList.remove('flipped');
    els.polaroidImg.src = getPhotoSource(p);
    els.polaroidCaption.textContent = p.caption;
    els.polaroidDate.textContent = p.date || '2026.12';
    els.polaroidMessage.textContent = p.message || '愿今年圣诞，所有温暖都与你相伴。';
    els.polaroidSign.textContent = `— ${app.config.subtitle}`;
    els.photoModal.classList.remove('hidden');
  }

  function closePhotoModal() {
    els.photoModal.classList.add('hidden');
  }

  els.polaroidCard.addEventListener('click', () => {
    els.polaroidCard.classList.toggle('flipped');
  });
  els.btnFlip.addEventListener('click', () => {
    els.polaroidCard.classList.toggle('flipped');
  });
  els.btnPhotoPrev.addEventListener('click', () => openPhotoModal(currentPhotoIndex - 1));
  els.btnPhotoNext.addEventListener('click', () => openPhotoModal(currentPhotoIndex + 1));
  els.btnClosePhoto.addEventListener('click', closePhotoModal);
  els.photoModal.addEventListener('click', (e) => {
    if (e.target === els.photoModal) closePhotoModal();
  });
  els.btnReplaceThis.addEventListener('click', () => {
    pendingReplaceIndex = currentPhotoIndex;
    els.singlePhotoInput.click();
  });

  // --- Hero Gift Letter Modal ---
  function openLetterModal() {
    const cfg = app.config;
    els.letterTitle.textContent = cfg.letterTitle;
    els.letterContent.textContent = cfg.letterBody;
    els.letterSign.textContent = cfg.letterSignature;
    els.letterPhoto.src = getPhotoSource(cfg.photos[0]);
    els.letterModal.classList.remove('hidden');
  }

  els.btnCloseLetter.addEventListener('click', () => els.letterModal.classList.add('hidden'));
  els.letterModal.addEventListener('click', (e) => {
    if (e.target === els.letterModal) els.letterModal.classList.add('hidden');
  });

  // --- Surprise / Easter Egg Modal ---
  const discoveredEggs = new Set();
  function openEggModal({ id, eyebrow, icon, title, body }) {
    if (id) discoveredEggs.add(id);
    els.eggEyebrow.textContent = eyebrow || 'CHRISTMAS SURPRISE';
    els.eggIcon.textContent = icon || '🎁';
    els.eggTitle.textContent = title || '圣诞惊喜彩蛋';
    els.eggBody.textContent = body || '';
    els.eggProgress.textContent = `已探索彩蛋 ${discoveredEggs.size} / 24`;
    els.eggModal.classList.remove('hidden');
  }
  els.btnCloseEgg.addEventListener('click', () => els.eggModal.classList.add('hidden'));
  els.eggModal.addEventListener('click', (e) => {
    if (e.target === els.eggModal) els.eggModal.classList.add('hidden');
  });

  function syncAudioButton(on) {
    els.btnAudio.classList.toggle('active', on);
    els.audioOff.classList.toggle('hidden', on);
    els.audioOn.classList.toggle('hidden', !on);
  }

  // --- Top HUD Creative World Controls (Sit on Sofa, Magic Zero-Gravity & Sky Lanterns!) ---
  let isSeated = false;
  function syncSitState(seated) {
    isSeated = seated;
    els.btnSit?.classList.toggle('active', seated);
    if (els.sitLabel) els.sitLabel.textContent = seated ? '起身漫步' : '坐上沙发';
  }

  els.btnSit?.addEventListener('click', () => {
    const seated = app.toggleSitSofa();
    syncSitState(seated);
    showToast(
      seated
        ? '🛋️ 已窝进奶油大沙发！可以环顾赏壁炉、碰杯热可可，或拉动摇杆随时起身'
        : '已起身继续自由漫步庄园'
    );
  });

  els.btnFloat?.addEventListener('click', () => {
    const active = app.toggleZeroGravity();
    els.btnFloat.classList.toggle('active', active);
    els.floatLabel.textContent = active ? '恢复重力' : '奇幻悬浮';
    showToast(
      active
        ? '✨ 奇幻失重魔法已开启！抱枕、礼盒、热可可与气球正在空中漂浮'
        : '引力已恢复，一切温暖归位'
    );
  });

  els.btnLanterns?.addEventListener('click', () => {
    app.launchSkyLanterns();
    showToast('🏮 7 盏暖金中式许愿天灯正飞向窗外雪夜星空！');
  });

  // --- Top HUD Controls ---
  els.btnCustomize.addEventListener('click', () => {
    els.studioDrawer.classList.toggle('hidden');
  });
  els.btnCloseStudio.addEventListener('click', () => {
    els.studioDrawer.classList.add('hidden');
  });

  els.btnMood.addEventListener('click', () => {
    const label = app.cycleMood();
    els.moodLabel.textContent = label;
    showToast(`已切换光影氛围：${label}`);
  });

  els.btnTour.addEventListener('click', () => {
    const active = app.toggleTour();
    els.btnTour.classList.toggle('active', active);
    els.tourLabel.textContent = active ? '停止导览' : '电影导览';
    if (active) showToast('电影级环绕运镜已开启，可直接录屏分享');
  });

  els.btnOrient?.addEventListener('click', () => {
    const res = app.cycleOrientation();
    if (els.orientLabel) els.orientLabel.textContent = res.short;
    els.btnOrient.classList.toggle('active', res.mode !== 'auto');
    showToast(`🔄 ${res.toast}`, 3000);
  });

  els.btnAudio.addEventListener('click', () => {
    const on = app.toggleAudio();
    syncAudioButton(on);
    showToast(on ? '圣诞八音盒与壁炉柴火声已开启' : '声音已静音');
  });

  // --- Bottom Camera Dock ---
    els.dockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      syncSitState(false);
      app.glideToView(view);
      els.dockBtns.forEach((b) => b.classList.toggle('active', b === btn));
      els.btnTour.classList.remove('active');
      els.tourLabel.textContent = '电影导览';
    });
  });

  // --- Mobile & Desktop On-Screen Directional D-Pad Movement Keys ---
  const activeDirs = new Set();
  const pushDpadState = () => {
    const fwd = (activeDirs.has('up') ? 1 : 0) - (activeDirs.has('down') ? 1 : 0);
    const rgt = (activeDirs.has('right') ? 1 : 0) - (activeDirs.has('left') ? 1 : 0);
    app.setDpad(fwd, rgt);
  };
  els.dpadBtns.forEach((btn) => {
    const dir = btn.dataset.dir;
    const press = (e) => {
      e.preventDefault();
      e.stopPropagation();
      activeDirs.add(dir);
      btn.classList.add('pressed');
      pushDpadState();
    };
    const release = (e) => {
      e.stopPropagation();
      activeDirs.delete(dir);
      btn.classList.remove('pressed');
      pushDpadState();
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  });

  // --- Screen Zoom In / Out / Reset Controls ---
  els.btnZoomIn?.addEventListener('click', () => app.adjustZoom(-7));
  els.btnZoomOut?.addEventListener('click', () => app.adjustZoom(7));
  els.btnZoomReset?.addEventListener('click', () => app.resetZoom());

  function updateZoomReadout(pct) {
    if (els.btnZoomReset) els.btnZoomReset.textContent = `${pct}%`;
  }

  // --- Virtual Thumb Joystick (Supports Both Native Landscape & Auto-Forced 90° Portrait-Phone Landscape!) ---
  let joyPointerId = null;
  let joyCenter = { x: 0, y: 0 };
  const joyMax = 28;

  els.joystickBase.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    joyPointerId = e.pointerId;
    const rect = els.joystickBase.getBoundingClientRect();
    joyCenter = app.clientToStage(rect.left + rect.width / 2, rect.top + rect.height / 2);
    els.joystickBase.setPointerCapture(e.pointerId);
  });

  els.joystickBase.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joyPointerId) return;
    e.stopPropagation();
    const pt = app.clientToStage(e.clientX, e.clientY);
    let dx = pt.x - joyCenter.x;
    let dy = pt.y - joyCenter.y;
    const dist = Math.hypot(dx, dy);
    if (dist > joyMax) {
      dx = (dx / dist) * joyMax;
      dy = (dy / dist) * joyMax;
    }
    els.joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    app.setJoystick(dx / joyMax, dy / joyMax);
  });

  const resetJoy = (e) => {
    if (e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    els.joystickKnob.style.transform = 'translate(0px, 0px)';
    app.setJoystick(0, 0);
  };
  els.joystickBase.addEventListener('pointerup', resetJoy);
  els.joystickBase.addEventListener('pointercancel', resetJoy);

  // --- Universal Audience Template Switcher (Preserves user's uploaded photos!) ---
  els.tplPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const tplKey = pill.dataset.tpl;
      const fresh = createDefaultConfig(tplKey);
      // Keep any custom uploaded dataUrls & cloud endpoint!
      fresh.shareEndpoint = app.config.shareEndpoint || '';
      fresh.photos.forEach((p, idx) => {
        if (app.config.photos[idx]?.dataUrl) {
          p.dataUrl = app.config.photos[idx].dataUrl;
        }
      });
      app.config = fresh;
      saveConfigLocally(app.config);
      syncHeaderAndForms();
      app.refreshAllPhotos();
      showToast(`已切换为「${fresh.label}」文案与祝福体系（已保留你的自定义照片）`);
    });
  });

  // --- Studio Tabs ---
  els.studioTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      els.studioTabs.forEach((t) => t.classList.toggle('active', t === tab));
      els.tabPhotos.classList.toggle('hidden', target !== 'photos');
      els.tabTexts.classList.toggle('hidden', target !== 'texts');
      els.tabDeliver.classList.toggle('hidden', target !== 'deliver');
    });
  });

  // --- Single & Batch Photo Uploads ---
  els.singlePhotoInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640, 0.82);
      app.config.photos[pendingReplaceIndex].dataUrl = compressed;
      saveConfigLocally(app.config);
      app.refreshPhotoTexture(pendingReplaceIndex);
      renderPhotoEditorList();
      if (!els.photoModal.classList.contains('hidden')) {
        els.polaroidImg.src = compressed;
      }
      showToast(`已将照片 #${pendingReplaceIndex + 1} 实时挂上圣诞树`);
    } catch (err) {
      console.error(err);
      showToast('图片处理失败，请重试');
    }
    els.singlePhotoInput.value = '';
  });

  els.batchUpload.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, app.config.photos.length);
    if (!files.length) return;
    showToast(`正在压缩并挂上 ${files.length} 张照片…`, 2200);
    for (let i = 0; i < files.length; i++) {
      try {
        const compressed = await compressImageFile(files[i], 640, 0.8);
        app.config.photos[i].dataUrl = compressed;
        app.refreshPhotoTexture(i);
      } catch (err) {
        console.error(err);
      }
    }
    saveConfigLocally(app.config);
    renderPhotoEditorList();
    showToast(`已成功挂上 ${files.length} 张专属照片到圣诞树与画廊！`);
    els.batchUpload.value = '';
  });

  // --- Save Texts ---
  els.btnSaveTexts.addEventListener('click', () => {
    app.config.title = els.inputTitle.value.trim() || app.config.title;
    app.config.subtitle = els.inputSubtitle.value.trim() || app.config.subtitle;
    app.config.letterTitle = els.inputLetterTitle.value.trim() || app.config.letterTitle;
    app.config.letterBody = els.inputLetterBody.value.trim() || app.config.letterBody;
    app.config.letterSignature = els.inputLetterSign.value.trim() || app.config.letterSignature;
    const sInputs = els.stockingInputs.querySelectorAll('input');
    app.config.stockingNotes = Array.from(sInputs).map((el) => el.value.trim() || '圣诞快乐！');
    saveConfigLocally(app.config);
    syncHeaderAndForms();
    showToast('庄园标题、信件与圣诞袜彩蛋已生效');
  });

  // --- Cloud Publish (True Cross-Device Photo Sharing!) ---
  els.btnPublishCloud?.addEventListener('click', async () => {
    const ep = (els.inputCloudEndpoint?.value || '').trim();
    if (!ep || !/^https?:\/\//i.test(ep)) {
      showToast('请先填入已部署的云端分享接口 URL，或点击下方导出 JSON 交付', 3600);
      return;
    }
    app.config.shareEndpoint = ep;
    saveConfigLocally(app.config);
    els.btnPublishCloud.textContent = '正在上传压缩照片到云端…';
    try {
      const shareUrl = await publishConfigToCloud(app.config, ep);
      els.cloudLinkOutput.value = shareUrl;
      els.cloudLinkBox.classList.remove('hidden');
      showToast('已生成跨设备永久分享链接！发给对方即可看到全部照片');
    } catch (err) {
      console.error(err);
      showToast(`云端上传失败：${err.message}`, 4000);
    } finally {
      els.btnPublishCloud.textContent = '上传照片并生成跨设备分享链接';
    }
  });

  els.btnCopyCloudLink?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(els.cloudLinkOutput.value);
      showToast('已复制跨设备专属链接，可直接发微信/抖音');
    } catch (_) {
      showToast('请手动复制上方输入框中的链接');
    }
  });

  // --- Commercial Export / Import / Share ---
  els.btnExportJson.addEventListener('click', () => {
    const clean = {
      ...app.config,
      photos: app.config.photos.map(({ _cachedPresetUrl, ...rest }) => rest),
    };
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'estate-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出 estate-config.json，可直接用于买家交付');
  });

  els.importJsonInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      app.config = mergeConfig(createDefaultConfig(), parsed);
      saveConfigLocally(app.config);
      syncHeaderAndForms();
      app.refreshAllPhotos();
      showToast('已成功导入客户配置文件');
    } catch (err) {
      console.error(err);
      showToast('配置文件格式无效');
    }
    els.importJsonInput.value = '';
  });

  els.btnCopyShare.addEventListener('click', async () => {
    // Share lightweight text config via URL hash/query (photos stay in JSON deployment for speed)
    const lite = {
      title: app.config.title,
      subtitle: app.config.subtitle,
      letterTitle: app.config.letterTitle,
      letterBody: app.config.letterBody,
      letterSignature: app.config.letterSignature,
      stockingNotes: app.config.stockingNotes,
      photos: app.config.photos.map(({ caption, date, message }) => ({ caption, date, message })),
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(lite))));
    const shareUrl = `${window.location.origin}${window.location.pathname}?c=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('已复制文字定制链接（含照片请使用导出 JSON 部署）');
    } catch (_) {
      showToast('链接已生成，请使用导出 JSON 打包交付');
    }
  });

  els.btnResetDefault.addEventListener('click', () => {
    clearLocalConfig();
    app.config = createDefaultConfig(app.config.template || 'universal');
    syncHeaderAndForms();
    app.refreshAllPhotos();
    showToast('已恢复当前模板默认内容');
  });

  // --- Auto-Forced Landscape Mode (Eliminates portrait blocking modal — rotates cleanly to landscape automatically!) ---
  els.portraitGuard?.classList.add('hidden');

  syncHeaderAndForms();

  return {
    showToast,
    showHover,
    spawnFloatingBlessing,
    openPhotoModal,
    openLetterModal,
    openEggModal,
    syncAudioButton,
    syncSitState,
    updateZoomReadout,
    getPhotoSource,
    syncHeaderAndForms,
  };
}
