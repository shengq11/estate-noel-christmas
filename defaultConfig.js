const STORAGE_KEY = 'estate_noel_config_v2';

export const AUDIENCE_TEMPLATES = {
  universal: {
    id: 'universal',
    label: '通用暖冬版',
    title: 'ESTATE NOËL · 冬夜圣诞庄园',
    subtitle: '致珍视之人 · 岁岁安康 平安喜乐',
    fromName: '惦记你的人',
    letterTitle: '写给生命中重要的人',
    letterBody:
      '窗外瑞雪初降，屋里炉火正暖。\n\n这一年山长水阔，感谢你的每一次同行与温柔照料。这棵挂满回忆的圣诞树，藏着我们共同走过的光阴，也藏着最朴素的中国式祝愿：平安顺遂，岁岁欢愉，万事胜意。\n\n愿往后每一个冬天，都有暖灯相候、挚爱在旁。',
    letterSignature: '愿温暖常伴 · 2026 圣诞平安夜',
    treeBlessings: [
      '✨ 平安喜乐 · 岁岁常欢愉',
      '🏮 吉祥如意 · 温暖常相伴',
      '💫 万事胜意 · 好运连连来',
      '🎄 岁末将至 · 敬颂冬绥',
      '🧧 福运绵长 · 事事皆顺心',
      '❄️ 瑞雪兆丰年 · 平安顺遂',
      '🧸 愿你永远被温柔与惊喜包围',
    ],
    stockingNotes: [
      '🏮 平安福签：愿你三冬暖、春不寒，所行皆坦途。',
      '☕️ 暖冬兑换券：随时召唤我陪你喝一杯热可可或热红酒！',
      '🎬 温馨电影券：本周选一部最想看的电影，零食和陪伴我全包。',
      '🧧 吉祥好运签：2027 年财源顺遂、健康常驻、心想事成！',
      '🎁 寻宝彩蛋：树下每个礼盒里都藏着小熊或国风祥瑞摆件，快逐个拆开吧！',
    ],
    photos: [
      { id: 'p1', preset: 'family-hearth', caption: '炉火边的温暖时刻', date: '2026.12.24', message: '外面雪花飘落，只要和你坐在一起，心里就暖得像春天。', dataUrl: null },
      { id: 'p2', preset: 'snow-walk', caption: '初雪漫步记忆', date: '2026.12.10', message: '踩在咯吱作响的雪地上，回头看见你的笑脸，是冬天最好的礼物。', dataUrl: null },
      { id: 'p3', preset: 'cocoa-cheers', caption: '热可可与肉桂香', date: '2026.11.28', message: '碰杯的时候默默许愿：明年此时，我们依然并肩看灯火。', dataUrl: null },
      { id: 'p4', preset: 'sparklers', caption: '星光与烟花棒', date: '2026.12.18', message: '夜空里的星火会散，但这一刻的欢喜会被好好收藏。', dataUrl: null },
      { id: 'p5', preset: 'chalet-dusk', caption: '暮色里的归途灯火', date: '2026.12.05', message: '无论走多远，总有一盏暖黄色的灯在等你回家。', dataUrl: null },
      { id: 'p6', preset: 'golden-pup', caption: '树下的治愈瞬间', date: '2026.12.12', message: '平淡日子里的小确幸，攒起来就是发光的一整年。', dataUrl: null },
      { id: 'p7', preset: 'gingerbread', caption: '甜蜜手作时光', date: '2026.12.20', message: '生活需要一点仪式感，也需要一点刚好融化的甜。', dataUrl: null },
      { id: 'p8', preset: 'midnight-toast', caption: '敬岁岁年年', date: '2026.12.25', message: '敬我们走过的 2026，愿往后岁岁常安，万事顺意。', dataUrl: null },
    ],
  },
  couple: {
    id: 'couple',
    label: '情侣浪漫版',
    title: 'OUR WINTER · 专属冬日情书',
    subtitle: '给最爱的你 · 朝暮与年岁并往',
    fromName: '永远偏爱你的我',
    letterTitle: '给最最亲爱的你',
    letterBody:
      '见字如晤，圣诞快乐，我的宝贝。\n\n把我们今年拍下的照片一张张挂上圣诞树的时候，突然觉得这一年因为有你，每一个普通的日子都在发光。谢谢你包容我的小脾气，也谢谢你一直坚定地站在我身边。\n\n窗外有流星雨和驯鹿雪橇，屋里有永远为你留着的热可可。愿今年圣诞、明年圣诞、往后每一个冬天，身边都是你。',
    letterSignature: '只属于你的圣诞老人 · 2026.12.24',
    treeBlessings: [
      '💕 朝暮与年岁并往 · 一同雪白头',
      '✨ 遇见你以后 · 每个冬天都很暖',
      '🌹 岁岁年年 · 满心满眼都是你',
      '🧸 抱紧我的专属小熊 · 圣诞快乐',
      '💫 愿我们的故事 · 永远未完待续',
      '🏮 良缘永结 · 平安顺遂常相伴',
    ],
    stockingNotes: [
      '💋 无限期拥抱券：任何时候出示，立刻兑换一个长达 60 秒的温暖拥抱。',
      '🍽️ 浪漫晚餐券：本周带你去吃你收藏夹里最想去的那家餐厅！',
      '🛍️ 心愿清空券：偷偷告诉我你的圣诞愿望清单，我来帮你实现。',
      '🎬 深夜影院券：窝在沙发盖着毛毯，连刷两部你选的电影。',
      '💌 情话彩蛋：点击圣诞树上的每张合照翻面，我都藏了想对你说的话。',
    ],
    photos: [
      { id: 'p1', preset: 'family-hearth', caption: '我们的平安夜', date: '2026.12.24', message: '和你待在一起的每一秒，都是我最想按下暂停键的画面。', dataUrl: null },
      { id: 'p2', preset: 'snow-walk', caption: '一起看的第一场雪', date: '2026.12.10', message: '听说一起淋过雪的人，就会不小心走到白头。', dataUrl: null },
      { id: 'p3', preset: 'cocoa-cheers', caption: '约会碰杯时刻', date: '2026.11.28', message: '半糖热可可刚好，但有你在身边甜度永远超标。', dataUrl: null },
      { id: 'p4', preset: 'sparklers', caption: '为你点亮的星火', date: '2026.12.18', message: '烟花只亮了几秒，但我喜欢你这件事，想亮一辈子。', dataUrl: null },
      { id: 'p5', preset: 'chalet-dusk', caption: '想和你住进的小屋', date: '2026.12.05', message: '未来我们的家也要像这样，暖暖的、挂满合照。', dataUrl: null },
      { id: 'p6', preset: 'golden-pup', caption: '可爱日常碎片', date: '2026.12.12', message: '每次翻相册看到这张，嘴角都会忍不住扬起来。', dataUrl: null },
      { id: 'p7', preset: 'gingerbread', caption: '一起做的冬日甜点', date: '2026.12.20', message: '虽然卖相不太专业，但和你一起做的永远最好吃。', dataUrl: null },
      { id: 'p8', preset: 'midnight-toast', caption: '明年也要一起过', date: '2026.12.25', message: '敬我们越来越好的未来，圣诞快乐，我的唯一。', dataUrl: null },
    ],
  },
  family: {
    id: 'family',
    label: '温馨家人版',
    title: 'FAMILY HEARTH · 阖家圣诞庄园',
    subtitle: '致最亲爱的家人们 · 阖家安康',
    fromName: '永远爱你们的家人',
    letterTitle: '写给最亲爱的家人们',
    letterBody:
      '外面大雪纷飞，屋里炉火正暖。\n\n谢谢这一年里每一次温柔的陪伴、每一顿热气腾腾的晚饭，还有在疲惫时永远亮着的那盏灯。家里人整整齐齐、平平安安，就是世上最珍贵的礼物。\n\n愿这棵挂满全家回忆的圣诞树，把一整年的欢笑、福气与安康都留在这里。',
    letterSignature: '永远爱你们的家人 · 2026 平安夜',
    treeBlessings: [
      '🏡 阖家安康 · 岁岁团圆常相聚',
      '🏮 家和万事兴 · 福泽绵长',
      '✨ 平安顺遂 · 笑口常开',
      '🧧 福禄安康 · 喜乐常伴左右',
      '🎄 灯火可亲 · 家人闲坐皆暖意',
    ],
    stockingNotes: [
      '🍽️ 家务免单券：今晚免洗碗一次，饭后水果和热茶由我承包！',
      '📸 全家福之约：元旦/春节一定要再拍一张整整齐齐的全家福。',
      '🎬 家庭影院券：挑一部全家都爱的电影，围炉吃零食看到爽！',
      '🏮 平安顺遂签：愿全家老小身体硬朗、睡得香甜、无忧无虑。',
      '🎁 惊喜提示：树下的每个礼盒都藏着中国风小彩蛋，快逐个拆开看看！',
    ],
    photos: [
      { id: 'p1', preset: 'family-hearth', caption: '全家围炉之夜', date: '2026.12.24', message: '最幸福的事，就是听着家里人聊家常，屋里热气腾腾。', dataUrl: null },
      { id: 'p2', preset: 'snow-walk', caption: '冬日出游合影', date: '2026.12.10', message: '以后还要一起去更多地方看风景、拍更多合照。', dataUrl: null },
      { id: 'p3', preset: 'cocoa-cheers', caption: '饭后暖茶时光', date: '2026.11.28', message: '有家人在的地方，永远是最安心的避风港。', dataUrl: null },
      { id: 'p4', preset: 'sparklers', caption: '庭院里的笑声', date: '2026.12.18', message: '把这一晚的欢声笑语定格成永恒。', dataUrl: null },
      { id: 'p5', preset: 'chalet-dusk', caption: '万家灯火归处', date: '2026.12.05', message: '每次推开家门，疲惫都会瞬间消散。', dataUrl: null },
      { id: 'p6', preset: 'golden-pup', caption: '家里的小开心果', date: '2026.12.12', message: '每天都在给全家人制造快乐的小天使。', dataUrl: null },
      { id: 'p7', preset: 'gingerbread', caption: '周末厨房香气', date: '2026.12.20', message: '人间烟火气，最抚凡人心。', dataUrl: null },
      { id: 'p8', preset: 'midnight-toast', caption: '岁岁常团圆', date: '2026.12.25', message: '愿新的一年，全家平安健康，万事皆顺。', dataUrl: null },
    ],
  },
  elders: {
    id: 'elders',
    label: '敬爱长辈版',
    title: '冬日雅韵 · 恭贺安康',
    subtitle: '敬祝长辈 · 松鹤延年 平安顺遂',
    fromName: '晚辈敬上',
    letterTitle: '敬致最亲爱的长辈',
    letterBody:
      '岁暮天寒，谨以一室暖灯、满树芳华，向您致以最诚挚的冬日问候。\n\n承蒙您多年来的关怀教诲与默默守护，我们才能安心前行。这里特意为您布置了一间中西合璧的温暖客厅，挂上了珍贵的家庭影像，愿您在手机上随时都能翻看这份牵挂。\n\n敬祝您：身体健康、松柏长青、福寿绵长、笑口常开！',
    letterSignature: '晚辈诚挚敬祝 · 2026 冬月',
    treeBlessings: [
      '🏮 福寿安康 · 松鹤延年',
      '🧧 吉祥如意 · 岁岁皆平安',
      '✨ 身体硬朗 · 笑口常开',
      '🍵 顺心舒意 · 清欢常伴',
      '🌟 福泽绵长 · 阖家幸福',
    ],
    stockingNotes: [
      '🍵 孝心陪伴券：近期抽空专程陪您喝茶散步，听您讲讲过去的故事。',
      '🏮 福寿安康签：愿您寒冬保暖、起居安泰、每天都有好心情。',
      '🍲 暖冬加餐券：下次回家亲自下厨，为您炖一锅热乎乎的滋补汤！',
      '🧧 吉祥如意签：辞旧迎新，愿福星高照、百病不侵、万事顺遂。',
      '📸 温馨提示：点击树上和壁炉上的照片，都能放大看清楚哦！',
    ],
    photos: [
      { id: 'p1', preset: 'family-hearth', caption: '阖家欢聚时刻', date: '2026.12', message: '有您在身边，家才最圆满、最安心。', dataUrl: null },
      { id: 'p2', preset: 'snow-walk', caption: '冬日暖阳留影', date: '2026.11', message: '愿您像冬日暖阳一样，永远温暖康健。', dataUrl: null },
      { id: 'p3', preset: 'cocoa-cheers', caption: '围炉品茗之乐', date: '2026.11', message: '一杯清茶，几句家常，胜过人间无数风景。', dataUrl: null },
      { id: 'p4', preset: 'sparklers', caption: '佳节同乐记忆', date: '2026.10', message: '愿佳节常伴，喜乐满堂。', dataUrl: null },
      { id: 'p5', preset: 'chalet-dusk', caption: '温暖安康之家', date: '2026.09', message: '无论走得多远，您永远是我们最深的牵挂。', dataUrl: null },
      { id: 'p6', preset: 'golden-pup', caption: '庭院闲适时光', date: '2026.08', message: '愿您日子悠长舒缓，处处皆是好风景。', dataUrl: null },
      { id: 'p7', preset: 'gingerbread', caption: '甜蜜团圆滋味', date: '2026.07', message: '甜在嘴里，暖在心头。', dataUrl: null },
      { id: 'p8', preset: 'midnight-toast', caption: '敬祝福寿绵长', date: '2026.12', message: '岁岁年年，敬祝长辈安康顺遂！', dataUrl: null },
    ],
  },
  friends: {
    id: 'friends',
    label: '挚友闺蜜版',
    title: 'BESTIE NOËL · 闺蜜冬夜派对',
    subtitle: '致最好的搭子 · 永远自由快乐',
    fromName: '你的最佳损友',
    letterTitle: '给全世界最好的搭子',
    letterBody:
      '圣诞快乐呀，我最铁的伙伴！\n\n谢谢你这一年随时接住我的碎碎念、陪我吐槽、陪我大笑、陪我吃顿好的。在这个快节奏的世界里，有你这样随时可以发疯也可以交心的朋友，真的超级幸运！\n\n快点开树上的合照和底下的盲盒吧，祝我们 2027 年暴富、变美、自由、永远快乐！',
    letterSignature: '永远站你这边的搭子 · 2026 圣诞',
    treeBlessings: [
      '✨ 暴富暴美 · 自由且快乐',
      '🥂 友谊万岁 · 下次还要一起疯',
      '🧧 财源滚滚 · 好运挡都挡不住',
      '🧸 永远做彼此的快乐充电宝',
      '💫 烦心事清零 · 快乐满格上线',
    ],
    stockingNotes: [
      '🧋 奶茶/咖啡续命券：随时截图发我，立刻请你喝最爱的那一杯！',
      '🍲 火锅烤肉局：本周约起！减肥的事留给 2027 年再说！',
      '📸 专属摄影师券：下次出门逛街，保底给你拍出 9 张朋友圈大片。',
      '🧧 暴富锦鲤签：2027 升职加薪、抽盲盒必中隐藏款！',
      '🎵 派对彩蛋：去书架点一下复古留声机，把圣诞音乐开起来！',
    ],
    photos: [
      { id: 'p1', preset: 'family-hearth', caption: '年度最佳合照', date: '2026.12.24', message: '有你在的局，快乐值直接拉满 200%！', dataUrl: null },
      { id: 'p2', preset: 'snow-walk', caption: '冬日压马路', date: '2026.12.10', message: '哪怕零下五度，和你边走边聊也完全不冷。', dataUrl: null },
      { id: 'p3', preset: 'cocoa-cheers', caption: '续命下午茶', date: '2026.11.28', message: '没有一杯热可可和一场吐槽解决不了的烦恼！', dataUrl: null },
      { id: 'p4', preset: 'sparklers', caption: '夜色狂欢瞬间', date: '2026.12.18', message: '永远热烈、永远闪闪发光的我们。', dataUrl: null },
      { id: 'p5', preset: 'chalet-dusk', caption: '梦想同居小屋', date: '2026.12.05', message: '说好了等退休了一起买栋雪山小屋当邻居！', dataUrl: null },
      { id: 'p6', preset: 'golden-pup', caption: '治愈系碎片', date: '2026.12.12', message: '看到可爱东西第一时间就想分享给你。', dataUrl: null },
      { id: 'p7', preset: 'gingerbread', caption: '探店打卡记录', date: '2026.12.20', message: '吃遍全城甜品的进度条又前进了一格。', dataUrl: null },
      { id: 'p8', preset: 'midnight-toast', caption: '敬我们的友谊', date: '2026.12.25', message: '不管过多少个圣诞，你永远是我的置顶好友！', dataUrl: null },
    ],
  },
};

export function createDefaultConfig(templateKey = 'universal') {
  const tpl = AUDIENCE_TEMPLATES[templateKey] || AUDIENCE_TEMPLATES.universal;
  return JSON.parse(
    JSON.stringify({
      template: tpl.id,
      shareEndpoint: '', // Optional Cloudflare Worker / OSS endpoint for instant 1-click cloud links
      ...tpl,
    })
  );
}

export async function loadInitialConfig() {
  const fallback = createDefaultConfig('universal');

  // 0. Check embedded standalone-pack config (when delivered as single-file customizer bundle)
  if (window.__ESTATE_EMBEDDED_CONFIG__) {
    return mergeConfig(fallback, window.__ESTATE_EMBEDDED_CONFIG__);
  }

  // 1. Check URL query ?id= (Cloudflare Worker / R2 / KV remote gift link) or ?config=https://...
  try {
    const params = new URLSearchParams(window.location.search);
    const remoteUrl = params.get('config');
    if (remoteUrl && /^https?:\/\//i.test(remoteUrl)) {
      const r = await fetch(remoteUrl, { cache: 'no-store' });
      if (r.ok) return mergeConfig(fallback, await r.json());
    }
    const shareId = params.get('id');
    if (shareId) {
      const apiBase = (params.get('api') || '/api/gift').replace(/\/$/, '');
      const fetchUrl = apiBase.endsWith('.php')
        ? `${apiBase}?id=${encodeURIComponent(shareId)}`
        : `${apiBase}/${encodeURIComponent(shareId)}`;
      const r = await fetch(fetchUrl, { cache: 'no-store' });
      if (r.ok) return mergeConfig(fallback, await r.json());
    }
    // 2. Check URL ?c= base64 compact config
    const encoded = params.get('c');
    if (encoded) {
      const jsonStr = decodeURIComponent(escape(atob(encoded)));
      return mergeConfig(fallback, JSON.parse(jsonStr));
    }
  } catch (e) {
    console.warn('Remote/URL config load skipped:', e);
  }

  // 3. Check deployed static estate-config.json (seller folder-per-order delivery mode!)
  try {
    const resp = await fetch('./estate-config.json', { cache: 'no-store' });
    if (resp.ok) {
      return mergeConfig(fallback, await resp.json());
    }
  } catch (_) {}

  // 4. LocalStorage draft (for seller/buyer editing)
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return mergeConfig(fallback, JSON.parse(saved));
    }
  } catch (e) {
    console.warn('LocalStorage load skipped:', e);
  }

  return fallback;
}

export function mergeConfig(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  return {
    ...base,
    template: incoming.template || base.template || 'universal',
    shareEndpoint: incoming.shareEndpoint ?? base.shareEndpoint ?? '',
    title: incoming.title || base.title,
    subtitle: incoming.subtitle || base.subtitle,
    fromName: incoming.fromName || base.fromName,
    letterTitle: incoming.letterTitle || base.letterTitle,
    letterBody: incoming.letterBody || base.letterBody,
    letterSignature: incoming.letterSignature || base.letterSignature,
    treeBlessings:
      Array.isArray(incoming.treeBlessings) && incoming.treeBlessings.length
        ? incoming.treeBlessings
        : base.treeBlessings,
    stockingNotes:
      Array.isArray(incoming.stockingNotes) && incoming.stockingNotes.length === 5
        ? incoming.stockingNotes
        : base.stockingNotes,
    photos: base.photos.map((item, idx) => {
      const inc = Array.isArray(incoming.photos) ? incoming.photos[idx] : null;
      if (!inc) return item;
      return {
        ...item,
        caption: inc.caption ?? item.caption,
        date: inc.date ?? item.date,
        message: inc.message ?? item.message,
        dataUrl: inc.dataUrl ?? item.dataUrl,
      };
    }),
  };
}

export function saveConfigLocally(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch (e) {
    console.warn('LocalStorage quota reached:', e);
    return false;
  }
}

export function clearLocalConfig() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Compress uploaded image via Canvas to keep cloud share & WeChat mobile WebGL blazing fast (<95KB)
 */
export function compressImageFile(file, maxSize = 600, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Upload full customized config (including all compressed customer photos) to a configured cloud share API
 * Returns a permanent shareable URL like https://your-domain.com/?id=abc12345
 */
export async function publishConfigToCloud(config, endpointUrl) {
  const clean = {
    ...config,
    photos: config.photos.map(({ _cachedPresetUrl, ...rest }) => rest),
  };
  const resp = await fetch(endpointUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(clean),
  });
  if (!resp.ok) {
    throw new Error(`云端发布失败 (HTTP ${resp.status})`);
  }
  const data = await resp.json();
  if (data.url) return data.url;
  if (data.id) {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?id=${encodeURIComponent(data.id)}&api=${encodeURIComponent(endpointUrl.replace(/\/$/, ''))}`;
  }
  throw new Error('云端接口未返回 id 或 url');
}
