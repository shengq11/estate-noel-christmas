import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates High-Resolution (1024px) Procedural PBR Texture Sets (Color + Bump + Roughness)
 * to eliminate flat "mosaic / low-poly" surfaces across the entire luxury estate.
 */
export function createEstateTextures() {
  // --- 1. Herringbone French Oak Parquet Floor (1024x1024 Color + Bump + Roughness) ---
  const floorCol = makeCanvas(1024, 1024);
  const floorBump = makeCanvas(1024, 1024);
  const floorRough = makeCanvas(1024, 1024);
  {
    const c = floorCol.ctx;
    const b = floorBump.ctx;
    const r = floorRough.ctx;
    c.fillStyle = '#3b2414';
    c.fillRect(0, 0, 1024, 1024);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, 1024, 1024);
    r.fillStyle = '#747474';
    r.fillRect(0, 0, 1024, 1024);

    const plankH = 64;
    const plankW = 256;
    for (let row = 0; row < 16; row++) {
      const y = row * plankH;
      const offset = (row % 2) * 128 + ((row % 4) * 32);
      for (let col = -1; col < 5; col++) {
        const x = col * plankW + offset;
        const seed = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;
        const baseR = Math.round(78 + seed * 34);
        const baseG = Math.round(50 + seed * 22);
        const baseB = Math.round(28 + seed * 14);

        // Rich satin walnut-oak plank
        const grad = c.createLinearGradient(x, y, x + plankW, y + plankH);
        grad.addColorStop(0, `rgb(${baseR + 6}, ${baseG + 4}, ${baseB + 2})`);
        grad.addColorStop(0.5, `rgb(${baseR}, ${baseG}, ${baseB})`);
        grad.addColorStop(1, `rgb(${baseR - 8}, ${baseG - 5}, ${baseB - 3})`);
        c.fillStyle = grad;
        c.fillRect(x + 1.5, y + 1.5, plankW - 3, plankH - 3);

        // Micro wood grain fibers (both color and bump!)
        for (let g = 0; g < 16; g++) {
          const gy = y + 3 + (g / 16) * (plankH - 6);
          const wave = Math.sin(seed * 12 + g) * 3.5;
          c.strokeStyle = g % 3 === 0 ? 'rgba(26, 13, 6, 0.24)' : 'rgba(135, 92, 54, 0.14)';
          c.lineWidth = 1 + (g % 2) * 0.7;
          c.beginPath();
          c.moveTo(x + 2, gy);
          c.bezierCurveTo(x + 85, gy + wave, x + 170, gy - wave, x + plankW - 2, gy);
          c.stroke();

          b.strokeStyle = g % 2 === 0 ? 'rgba(185,185,185,0.28)' : 'rgba(75,75,75,0.28)';
          b.lineWidth = 1;
          b.beginPath();
          b.moveTo(x + 2, gy);
          b.bezierCurveTo(x + 85, gy + wave, x + 170, gy - wave, x + plankW - 2, gy);
          b.stroke();
        }

        // Plank bevel dark groove in bump + matte seam in roughness
        b.strokeStyle = '#181818';
        b.lineWidth = 3;
        b.strokeRect(x + 1, y + 1, plankW - 2, plankH - 2);

        const rv = Math.round(92 + seed * 42); // Satin sheen variation per plank!
        r.fillStyle = `rgb(${rv},${rv},${rv})`;
        r.fillRect(x + 2, y + 2, plankW - 4, plankH - 4);
      }
    }
  }
  const oakFloor = finalizeTexture(floorCol.canvas, 4.5, 4.5, true);
  const oakFloorBump = finalizeTexture(floorBump.canvas, 4.5, 4.5, false);
  const oakFloorRough = finalizeTexture(floorRough.canvas, 4.5, 4.5, false);

  // --- 2. Rich Hand-Rubbed Dark Walnut Wood (Color + Bump) ---
  const walCol = makeCanvas(512, 512);
  const walBump = makeCanvas(512, 512);
  {
    const c = walCol.ctx;
    const b = walBump.ctx;
    c.fillStyle = '#2d1b11';
    c.fillRect(0, 0, 512, 512);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 140; i++) {
      const y = (i / 140) * 512;
      c.strokeStyle = i % 3 === 0 ? 'rgba(95, 62, 36, 0.28)' : 'rgba(16, 9, 4, 0.34)';
      c.lineWidth = 1.5 + (i % 4);
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(170, y + Math.sin(i * 0.4) * 6, 340, y - Math.cos(i * 0.5) * 6, 512, y);
      c.stroke();

      b.strokeStyle = i % 2 === 0 ? 'rgba(165,165,165,0.25)' : 'rgba(90,90,90,0.25)';
      b.beginPath();
      b.moveTo(0, y);
      b.bezierCurveTo(170, y + Math.sin(i * 0.4) * 6, 340, y - Math.cos(i * 0.5) * 6, 512, y);
      b.stroke();
    }
  }
  const darkWalnut = finalizeTexture(walCol.canvas, 2, 2, true);
  const darkWalnutBump = finalizeTexture(walBump.canvas, 2, 2, false);

  // --- 3. Venetian Heritage Lime-Plaster Wall (Color + Micro Bump) ---
  const plCol = makeCanvas(512, 512);
  const plBump = makeCanvas(512, 512);
  {
    const c = plCol.ctx;
    const b = plBump.ctx;
    const grad = c.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#c8b8a2');
    grad.addColorStop(0.55, '#bea98f');
    grad.addColorStop(1, '#ae987d');
    c.fillStyle = grad;
    c.fillRect(0, 0, 512, 512);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const w = 4 + Math.random() * 14;
      const h = 2 + Math.random() * 8;
      c.fillStyle = Math.random() > 0.5 ? 'rgba(255,246,232,0.032)' : 'rgba(72,54,38,0.035)';
      c.fillRect(x, y, w, h);
      b.fillStyle = Math.random() > 0.5 ? 'rgba(165,165,165,0.08)' : 'rgba(95,95,95,0.08)';
      b.fillRect(x, y, w, h);
    }
  }
  const plasterWall = finalizeTexture(plCol.canvas, 3, 2, true);
  const plasterBump = finalizeTexture(plBump.canvas, 3, 2, false);

  // --- 4. Carved French Limestone Masonry (1024px Color + Deep Mortar Bump) ---
  const stCol = makeCanvas(1024, 1024);
  const stBump = makeCanvas(1024, 1024);
  {
    const c = stCol.ctx;
    const b = stBump.ctx;
    c.fillStyle = '#a3998b';
    c.fillRect(0, 0, 1024, 1024);
    b.fillStyle = '#252525';
    b.fillRect(0, 0, 1024, 1024);
    const blockH = 128;
    const blockW = 256;
    for (let r = 0; r < 8; r++) {
      const y = r * blockH;
      const off = (r % 2) * 128;
      for (let col = -1; col < 5; col++) {
        const x = col * blockW + off;
        const v = 192 + ((r * 19 + col * 31) % 24);
        c.fillStyle = `rgb(${v + 12}, ${v + 5}, ${v - 7})`;
        c.fillRect(x + 4, y + 4, blockW - 8, blockH - 8);
        b.fillStyle = '#c8c8c8';
        b.fillRect(x + 5, y + 5, blockW - 10, blockH - 10);
      }
    }
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      c.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(85,74,60,0.09)';
      c.fillRect(x, y, 3, 3);
      b.fillStyle = Math.random() > 0.5 ? 'rgba(235,235,235,0.12)' : 'rgba(80,80,80,0.12)';
      b.fillRect(x, y, 3, 3);
    }
  }
  const limestone = finalizeTexture(stCol.canvas, 1.5, 2.2, true);
  const limestoneBump = finalizeTexture(stBump.canvas, 1.5, 2.2, false);

  // --- 5. Woven Linen & Diamond-Tufted Leather Bump Texture ---
  const fabBump = makeCanvas(256, 256);
  {
    const b = fabBump.ctx;
    b.fillStyle = '#808080';
    b.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      b.fillStyle = y % 8 === 0 ? 'rgba(195,195,195,0.32)' : 'rgba(70,70,70,0.28)';
      b.fillRect(0, y, 256, 2);
    }
    for (let x = 0; x < 256; x += 4) {
      b.fillStyle = x % 8 === 0 ? 'rgba(190,190,190,0.26)' : 'rgba(75,75,75,0.22)';
      b.fillRect(x, 0, 2, 256);
    }
  }
  const fabricBump = finalizeTexture(fabBump.canvas, 8, 8, false);

  // --- 6. Ornate 1024x1024 Vintage Persian / Oushak Estate Rug ---
  const rugC = makeCanvas(1024, 768);
  {
    const { ctx } = rugC;
    ctx.fillStyle = '#5c1b1d';
    ctx.fillRect(0, 0, 1024, 768);

    const drawBorder = (pad, color, lw) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.strokeRect(pad, pad, 1024 - pad * 2, 768 - pad * 2);
    };
    drawBorder(18, '#cbb07b', 6);
    drawBorder(42, '#1c2b3a', 30);
    drawBorder(68, '#dec89e', 5);
    drawBorder(82, '#8a2b2b', 10);

    ctx.fillStyle = '#681f20';
    ctx.fillRect(92, 92, 1024 - 184, 768 - 184);

    // Intricate border filigree rosettes
    for (let x = 44; x <= 980; x += 32) {
      ctx.fillStyle = '#d9be89';
      ctx.beginPath();
      ctx.arc(x, 42, 7, 0, Math.PI * 2);
      ctx.arc(x, 726, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6c2022';
      ctx.beginPath();
      ctx.arc(x, 42, 3, 0, Math.PI * 2);
      ctx.arc(x, 726, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = 44; y <= 724; y += 32) {
      ctx.fillStyle = '#d9be89';
      ctx.beginPath();
      ctx.arc(42, y, 7, 0, Math.PI * 2);
      ctx.arc(982, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center Ornate Oushak Medallion with radiating floral filigree
    ctx.save();
    ctx.translate(512, 384);
    const drawDiamond = (rx, ry, fill, stroke, lw = 4) => {
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.quadraticCurveTo(rx * 0.52, -ry * 0.52, rx, 0);
      ctx.quadraticCurveTo(rx * 0.52, ry * 0.52, 0, ry);
      ctx.quadraticCurveTo(-rx * 0.52, ry * 0.52, -rx, 0);
      ctx.quadraticCurveTo(-rx * 0.52, -ry * 0.52, 0, -ry);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    drawDiamond(260, 185, '#1a2a38', '#d9bc86', 5);
    drawDiamond(195, 136, '#cbb082', '#5e1d1e', 4);
    drawDiamond(115, 82, '#6b2021', '#e6cf9e', 4);
    drawDiamond(52, 38, '#e5cf9d', '#1c2b3a', 3);

    // Subtle botanical vines around inner field
    ctx.strokeStyle = 'rgba(218, 192, 138, 0.25)';
    ctx.lineWidth = 2;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 190, Math.sin(ang) * 130);
      ctx.lineTo(Math.cos(ang) * 330, Math.sin(ang) * 230);
      ctx.stroke();
    }

    [[-345, -230], [345, -230], [-345, 230], [345, 230]].forEach(([cx, cy]) => {
      ctx.fillStyle = '#1e2e3c';
      ctx.beginPath();
      ctx.arc(cx, cy, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d8bc84';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#d4b47c';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Fine hand-knotted wool carpet texture
    for (let y = 0; y < 768; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,244,225,0.045)' : 'rgba(20,10,8,0.05)';
      ctx.fillRect(0, y, 1024, 1);
    }
  }
  const persianRug = finalizeTexture(rugC.canvas, 1, 1, true);

  // --- 7. Ralph Lauren Heritage Tartan Plaid ---
  const tartanC = makeCanvas(256, 256);
  {
    const { ctx } = tartanC;
    ctx.fillStyle = '#173828';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(18, 30, 56, 0.65)';
    ctx.fillRect(0, 48, 256, 54);
    ctx.fillRect(48, 0, 54, 256);
    ctx.fillStyle = 'rgba(136, 24, 30, 0.85)';
    ctx.fillRect(0, 156, 256, 28);
    ctx.fillRect(156, 0, 28, 256);
    ctx.fillStyle = 'rgba(218, 184, 108, 0.9)';
    ctx.fillRect(0, 168, 256, 4);
    ctx.fillRect(168, 0, 4, 256);
    ctx.fillRect(0, 72, 256, 2);
    ctx.fillRect(72, 0, 2, 256);
  }
  const tartan = finalizeTexture(tartanC.canvas, 2, 2, true);

  // --- 8. Honed Calacatta Marble with Golden Veining ---
  const marbleC = makeCanvas(512, 512);
  {
    const { ctx } = marbleC;
    ctx.fillStyle = '#f0eae0';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(184, 154, 108, 0.28)' : 'rgba(128, 122, 116, 0.2)';
      ctx.lineWidth = 1.2 + Math.random() * 4.5;
      ctx.beginPath();
      let x = Math.random() * 512;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < 512) {
        y += 42;
        x += (Math.random() - 0.45) * 68;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  const marble = finalizeTexture(marbleC.canvas, 1, 1, true);

  // --- 9. Feathery Noble-Fir Pine Needle Frond Alpha Texture (512x512 RGBA for realistic Christmas tree!) ---
  const pineC = makeCanvas(512, 512);
  {
    const { ctx } = pineC;
    ctx.clearRect(0, 0, 512, 512);

    const drawBranchlet = (sx, sy, angle, length, spread) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      // Woody stem
      ctx.strokeStyle = '#3b2818';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -length);
      ctx.stroke();

      // Hundreds of crisp feathery pine needles fanning outward along stem!
      const needleCount = Math.floor(length * 0.55);
      for (let n = 0; n < needleCount; n++) {
        const t = n / needleCount;
        const ny = -t * length;
        const nLen = (1 - t * 0.52) * spread * (0.78 + ((n * 17) % 5) * 0.08);
        const shade = n % 3 === 0 ? '#18422b' : n % 3 === 1 ? '#225236' : '#10311f';
        ctx.strokeStyle = shade;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        // Left & right needle pair
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(0, ny);
          ctx.lineTo(dir * nLen * 0.85, ny - nLen * 0.55);
          ctx.stroke();
        });
        // Delicate frosty/warm highlight tip on outer needles
        if (n % 5 === 0) {
          ctx.strokeStyle = 'rgba(130, 178, 138, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(nLen * 0.55, ny - nLen * 0.35);
          ctx.lineTo(nLen * 0.88, ny - nLen * 0.56);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    // Main central frond + 4 lush side sub-fronds
    drawBranchlet(256, 488, 0, 440, 74);
    drawBranchlet(256, 395, -0.58, 250, 56);
    drawBranchlet(256, 395, 0.58, 250, 56);
    drawBranchlet(256, 265, -0.48, 195, 48);
    drawBranchlet(256, 265, 0.48, 195, 48);
  }
  const pineFrond = new THREE.CanvasTexture(pineC.canvas);
  pineFrond.colorSpace = THREE.SRGBColorSpace;
  pineFrond.anisotropy = 8;
  pineFrond.needsUpdate = true;

  // --- 10. Soft Radial Glow Sprite ---
  const glowC = makeCanvas(128, 128);
  {
    const { ctx } = glowC;
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(255,244,218,0.75)');
    g.addColorStop(0.7, 'rgba(255,220,165,0.2)');
    g.addColorStop(1, 'rgba(255,220,165,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const softGlow = finalizeTexture(glowC.canvas, 1, 1, true);
  softGlow.wrapS = THREE.ClampToEdgeWrapping;
  softGlow.wrapT = THREE.ClampToEdgeWrapping;

  // --- 11. Textured Birch Firewood Bark ---
  const birchC = makeCanvas(256, 256);
  {
    const { ctx } = birchC;
    ctx.fillStyle = '#8b7359';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      const y = (i / 65) * 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(54, 38, 26, 0.52)' : 'rgba(210, 192, 168, 0.28)';
      ctx.fillRect(Math.random() * 60, y, 60 + Math.random() * 140, 2 + (i % 3));
    }
  }
  const birchBark = finalizeTexture(birchC.canvas, 1, 1, true);

  // --- 12. Detailed Frosted Winter Window Pane with Ice-Crystal Edges & Warm Interior Condensation Droplets ---
  const frostC = makeCanvas(512, 512);
  {
    const { ctx } = frostC;
    ctx.clearRect(0, 0, 512, 512);
    // Soft icy frost vignette framing the edges & corners
    const fg = ctx.createRadialGradient(256, 256, 130, 256, 256, 350);
    fg.addColorStop(0, 'rgba(205, 228, 255, 0.02)');
    fg.addColorStop(0.68, 'rgba(218, 236, 255, 0.14)');
    fg.addColorStop(0.88, 'rgba(235, 245, 255, 0.36)');
    fg.addColorStop(1, 'rgba(248, 252, 255, 0.62)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, 512, 512);

    // Delicate crystalline frost speckles & condensation micro-droplets near perimeter
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const dx = (x - 256) / 256;
      const dy = (y - 256) / 256;
      const edgeDist = Math.hypot(dx, dy);
      if (edgeDist < 0.56) continue;
      const r = 0.8 + Math.random() * 2.4;
      ctx.fillStyle = `rgba(242, 249, 255, ${0.14 + (edgeDist - 0.56) * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const windowFrost = new THREE.CanvasTexture(frostC.canvas);
  windowFrost.colorSpace = THREE.SRGBColorSpace;
  windowFrost.needsUpdate = true;

  // --- 12b. Soft Baked Contact Shadow / AO Decal Texture (Zero-Cost Grounding under ALL Furniture!) ---
  const aoC = makeCanvas(256, 256);
  {
    const { ctx } = aoC;
    ctx.clearRect(0, 0, 256, 256);
    const ag = ctx.createRadialGradient(128, 128, 18, 128, 128, 126);
    ag.addColorStop(0, 'rgba(10, 6, 3, 0.72)');
    ag.addColorStop(0.55, 'rgba(12, 7, 4, 0.38)');
    ag.addColorStop(0.85, 'rgba(14, 9, 5, 0.10)');
    ag.addColorStop(1, 'rgba(14, 9, 5, 0.0)');
    ctx.fillStyle = ag;
    ctx.fillRect(0, 0, 256, 256);
  }
  const contactShadow = new THREE.CanvasTexture(aoC.canvas);
  contactShadow.needsUpdate = true;

  // --- 13. Realistic Snow-Frosted Outdoor Spruce Frond Alpha Texture (512x512 RGBA) ---
  const spC = makeCanvas(512, 512);
  {
    const { ctx } = spC;
    ctx.clearRect(0, 0, 512, 512);
    const drawSnowBranch = (sx, sy, angle, length, spread) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.strokeStyle = '#2c1e14';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -length);
      ctx.stroke();

      const cnt = Math.floor(length * 0.55);
      for (let n = 0; n < cnt; n++) {
        const t = n / cnt;
        const ny = -t * length;
        const nLen = (1 - t * 0.45) * spread * (0.8 + ((n * 13) % 5) * 0.08);
        ctx.strokeStyle = n % 3 === 0 ? '#112a20' : n % 3 === 1 ? '#193a2b' : '#0c2018';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(0, ny);
          ctx.lineTo(dir * nLen * 0.9, ny - nLen * 0.5);
          ctx.stroke();
        });
        // Crisp thick winter snow clinging along outer/upper needle clusters!
        if (t > 0.18 && n % 2 === 0) {
          ctx.strokeStyle = n % 4 === 0 ? 'rgba(235, 244, 255, 0.94)' : 'rgba(205, 224, 245, 0.82)';
          ctx.lineWidth = 4.6;
          [-1, 1].forEach((dir) => {
            ctx.beginPath();
            ctx.moveTo(dir * nLen * 0.25, ny - nLen * 0.16);
            ctx.lineTo(dir * nLen * 0.92, ny - nLen * 0.52);
            ctx.stroke();
          });
        }
      }
      ctx.restore();
    };
    drawSnowBranch(256, 490, 0, 445, 82);
    drawSnowBranch(256, 390, -0.58, 260, 62);
    drawSnowBranch(256, 390, 0.58, 260, 62);
    drawSnowBranch(256, 255, -0.46, 200, 52);
    drawSnowBranch(256, 255, 0.46, 200, 52);
  }
  const snowPineFrond = new THREE.CanvasTexture(spC.canvas);
  snowPineFrond.colorSpace = THREE.SRGBColorSpace;
  snowPineFrond.anisotropy = 8;
  snowPineFrond.needsUpdate = true;

  // --- 14. Pleated Silk/Linen Lampshade Texture (Color + Bump) ---
  const shadeCol = makeCanvas(512, 256);
  const shadeBump = makeCanvas(512, 256);
  {
    const c = shadeCol.ctx;
    const b = shadeBump.ctx;
    // Vertical warm incandescent translucency gradient (brightest near bulb center)
    const vg = c.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0, '#c8a678');
    vg.addColorStop(0.28, '#f5dfb2');
    vg.addColorStop(0.55, '#fff3d6');
    vg.addColorStop(0.82, '#ecd19c');
    vg.addColorStop(1, '#ba9362');
    c.fillStyle = vg;
    c.fillRect(0, 0, 512, 256);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, 512, 256);

    // Fine vertical silk pleats
    for (let x = 0; x < 512; x += 8) {
      c.fillStyle = 'rgba(92, 62, 30, 0.16)';
      c.fillRect(x, 0, 3, 256);
      c.fillStyle = 'rgba(255, 250, 236, 0.2)';
      c.fillRect(x + 4, 0, 2, 256);
      b.fillStyle = '#383838';
      b.fillRect(x, 0, 3, 256);
      b.fillStyle = '#d8d8d8';
      b.fillRect(x + 4, 0, 3, 256);
    }
    // Top & bottom gold-braid trim bands
    c.fillStyle = '#9a753a';
    c.fillRect(0, 0, 512, 8);
    c.fillRect(0, 248, 512, 8);
  }
  const pleatedShade = finalizeTexture(shadeCol.canvas, 2, 1, true);
  const pleatedShadeBump = finalizeTexture(shadeBump.canvas, 2, 1, false);

  // --- 15. Heirloom Gold-Embossed Leather Book Spine Texture (Color + Bump) ---
  const bkCol = makeCanvas(512, 512);
  const bkBump = makeCanvas(512, 512);
  {
    const c = bkCol.ctx;
    const b = bkBump.ctx;
    c.fillStyle = '#dfd8cc';
    c.fillRect(0, 0, 512, 512);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, 512, 512);
    // Horizontal raised spine bands + gold-foil decorative fillets & title plate
    const bandYs = [52, 118, 224, 340, 442];
    bandYs.forEach((by) => {
      c.fillStyle = 'rgba(222, 184, 102, 0.92)';
      c.fillRect(0, by, 512, 10);
      c.fillStyle = 'rgba(28, 16, 10, 0.45)';
      c.fillRect(0, by + 10, 512, 5);
      b.fillStyle = '#e8e8e8';
      b.fillRect(0, by, 512, 12);
    });
    // Embossed gold title label box
    c.strokeStyle = 'rgba(232, 196, 114, 0.95)';
    c.lineWidth = 6;
    c.strokeRect(48, 140, 416, 66);
    c.fillStyle = 'rgba(232, 196, 114, 0.72)';
    c.fillRect(102, 164, 308, 7);
    c.fillRect(148, 182, 216, 5);
    // Fine leather grain
    for (let i = 0; i < 3200; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      b.fillStyle = Math.random() > 0.5 ? 'rgba(170,170,170,0.22)' : 'rgba(85,85,85,0.22)';
      b.fillRect(gx, gy, 2, 2);
    }
  }
  const bookSpine = finalizeTexture(bkCol.canvas, 1, 1, true);
  const bookSpineBump = finalizeTexture(bkBump.canvas, 1, 1, false);

  // --- 16. Realistic Cratered Luminous Full Moon Texture ---
  const moonC = makeCanvas(512, 512);
  {
    const { ctx } = moonC;
    const mg = ctx.createRadialGradient(220, 220, 30, 256, 256, 256);
    mg.addColorStop(0, '#fffdf5');
    mg.addColorStop(0.55, '#f2e8d0');
    mg.addColorStop(0.88, '#d4c8ae');
    mg.addColorStop(1, '#b8ab92');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle lunar maria & craters
    const maria = [
      [185, 195, 72, 0.16], [285, 165, 58, 0.14], [315, 275, 84, 0.17],
      [215, 315, 52, 0.12], [140, 275, 42, 0.13], [260, 235, 38, 0.1],
    ];
    maria.forEach(([x, y, r, a]) => {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, `rgba(110, 102, 92, ${a})`);
      g.addColorStop(1, 'rgba(110, 102, 92, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const fullMoon = finalizeTexture(moonC.canvas, 1, 1, true);

  const botanicalArtUrl = renderPresetPhotoDataUrl('snow-walk', '');
  const triptychArtUrls = [
    renderPresetPhotoDataUrl('chalet-dusk', ''),
    renderPresetPhotoDataUrl('family-hearth', ''),
    renderPresetPhotoDataUrl('sparklers', ''),
  ];

  return {
    oakFloor,
    oakFloorBump,
    oakFloorRough,
    darkWalnut,
    darkWalnutBump,
    plasterWall,
    plasterBump,
    limestone,
    limestoneBump,
    fabricBump,
    persianRug,
    tartan,
    marble,
    pineFrond,
    snowPineFrond,
    pleatedShade,
    pleatedShadeBump,
    bookSpine,
    bookSpineBump,
    fullMoon,
    softGlow,
    birchBark,
    windowFrost,
    contactShadow,
    botanicalArtUrl,
    triptychArtUrls,
  };
}

/**
 * Generates artistic, warm, cohesive default holiday memory card visuals
 */
export function renderPresetPhotoDataUrl(preset, caption = '') {
  const { canvas, ctx } = makeCanvas(512, 512);

  const palettes = {
    'family-hearth': ['#2c1612', '#8f3a1c', '#f5b867'],
    'snow-walk': ['#14233b', '#365882', '#d7e8f7'],
    'cocoa-cheers': ['#331c12', '#844b2a', '#f2cf9e'],
    'sparklers': ['#121629', '#3b2442', '#ffd98a'],
    'chalet-dusk': ['#111c33', '#2d456b', '#f7c57c'],
    'golden-pup': ['#3a2414', '#9a6133', '#f7dfb9'],
    'gingerbread': ['#3d1c16', '#9d4c26', '#f7d9a8'],
    'midnight-toast': ['#161826', '#4a2232', '#f3ce88'],
  };
  const [c0, c1, c2] = palettes[preset] || palettes['family-hearth'];

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, c0);
  bg.addColorStop(0.58, c1);
  bg.addColorStop(1, c2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 24; i++) {
    const x = ((i * 83) % 480) + 16;
    const y = ((i * 59) % 340) + 20;
    const r = 10 + (i % 5) * 9;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(255, 245, 214, 0.55)');
    g.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  if (preset === 'family-hearth' || preset === 'midnight-toast') {
    ctx.fillStyle = 'rgba(255, 215, 130, 0.85)';
    ctx.beginPath();
    ctx.arc(256, 340, 115, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(34, 18, 12, 0.85)';
    [[170, 315, 34], [256, 295, 38], [342, 320, 32]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y - 55, r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + 65, r * 1.45, r * 2.2, 0, 0, Math.PI * 2); ctx.fill();
    });
  } else if (preset === 'snow-walk' || preset === 'chalet-dusk') {
    ctx.fillStyle = '#ddebf7';
    ctx.beginPath();
    ctx.moveTo(0, 385);
    ctx.quadraticCurveTo(180, 330, 512, 395);
    ctx.lineTo(512, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    ctx.fillStyle = '#18332c';
    [88, 155, 395, 452].forEach((px, idx) => {
      const h = 110 + (idx % 2) * 45;
      ctx.beginPath();
      ctx.moveTo(px, 380 - h);
      ctx.lineTo(px - 42, 385);
      ctx.lineTo(px + 42, 385);
      ctx.fill();
    });
    ctx.fillStyle = '#2d1c14';
    ctx.fillRect(216, 290, 120, 92);
    ctx.beginPath(); ctx.moveTo(200, 294); ctx.lineTo(276, 232); ctx.lineTo(352, 294); ctx.fill();
    ctx.fillStyle = '#ffd685';
    ctx.fillRect(242, 316, 28, 34);
    ctx.fillRect(284, 316, 28, 34);
  } else if (preset === 'cocoa-cheers' || preset === 'gingerbread') {
    ctx.fillStyle = '#f5ebd8';
    ctx.fillRect(145, 295, 92, 115);
    ctx.fillRect(278, 295, 92, 115);
    ctx.fillStyle = '#5c2d16';
    ctx.fillRect(154, 304, 74, 18);
    ctx.fillRect(287, 304, 74, 18);
    ctx.strokeStyle = 'rgba(255,248,236,0.65)';
    ctx.lineWidth = 5;
    [190, 324].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx, 275);
      ctx.bezierCurveTo(sx - 18, 235, sx + 18, 195, sx, 155);
      ctx.stroke();
    });
  } else {
    ctx.strokeStyle = 'rgba(255, 232, 165, 0.9)';
    ctx.lineWidth = 3;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const len = a % 2 === 0 ? 115 : 68;
      ctx.beginPath();
      ctx.moveTo(256, 240);
      ctx.lineTo(256 + Math.cos(ang) * len, 240 + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(256, 240, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const vig = ctx.createRadialGradient(256, 256, 120, 256, 256, 360);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(18, 10, 6, 0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 512, 512);

  if (caption) {
    ctx.fillStyle = 'rgba(255, 248, 236, 0.88)';
    ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption, 256, 476);
  }

  return canvas.toDataURL('image/jpeg', 0.86);
}
