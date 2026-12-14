import * as THREE from 'three';

/**
 * Creates a smooth beveled / rounded box geometry (eliminates harsh 90° Lego edges on sofas, cushions, tables & frames!)
 */
export function createRoundedBoxGeometry(width, height, depth, radius = 0.04, smoothness = 3) {
  const shape = new THREE.Shape();
  const eps = 0.00001;
  const r = Math.min(radius, width * 0.45, height * 0.45, depth * 0.45);
  const w = width - r * 2;
  const h = height - r * 2;
  const x = -w / 2;
  const y = -h / 2;

  shape.moveTo(x, y - r + eps);
  shape.lineTo(x + w, y - r + eps);
  shape.absarc(x + w, y, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w + r - eps, y + h);
  shape.absarc(x + w, y + h, r, 0, Math.PI / 2, false);
  shape.lineTo(x, y + h + r - eps);
  shape.absarc(x, y + h, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x - r + eps, y);
  shape.absarc(x, y, r, Math.PI, Math.PI * 1.5, false);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, depth - r * 2),
    bevelEnabled: true,
    bevelSegments: smoothness,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: smoothness * 2,
  });
  geo.center();
  return geo;
}

/**
 * Sculpted Flowing Velvet Drapery Geometry with natural sinusoidal pleats & tied-back pinched waist!
 */
export function createPleatedCurtainGeometry(width = 1.05, height = 4.7, sideDir = 1) {
  const segX = 36;
  const segY = 24;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // +height/2 at top, -height/2 at bottom
    const u = (x + width / 2) / width; // 0..1
    const v = (y + height / 2) / height; // 0 bottom .. 1 top

    // Graceful pinch at tieback height (v ~ 0.36)
    const pinchDist = Math.abs(v - 0.36);
    const pinch = Math.exp(-pinchDist * pinchDist * 28);

    // Pull inner edge gracefully outward toward wall at tieback
    const pullX = sideDir * pinch * 0.24 * (1 - u * 0.5);
    const squeeze = 1 - pinch * 0.34;
    const pleatZ = Math.sin(u * Math.PI * 7) * (0.095 - pinch * 0.03) + Math.cos(v * Math.PI * 2) * 0.025;

    pos.setX(i, x * squeeze + pullX);
    pos.setZ(i, pleatZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Volumetric Animated GLSL Fireplace Flame Shader (Organic rising, curling, translucent hearth fire!)
 */
export function createVolumetricFireMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBoost: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uBoost;
      void main() {
        vUv = uv;
        vec3 p = position;
        float sway = sin(uTime * 5.5 + p.y * 6.0 + p.x * 4.0) * 0.055 * uv.y;
        p.x += sway * (1.0 + uBoost * 0.5);
        p.z += cos(uTime * 4.2 + p.y * 5.0) * 0.03 * uv.y;
        p.y *= (1.0 + uBoost * 0.38);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uBoost;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float n1 = fbm(vec2(uv.x * 4.2, uv.y * 3.8 - uTime * 2.6));
        float n2 = fbm(vec2(uv.x * 7.5 + 3.1, uv.y * 6.0 - uTime * 4.1));
        float shape = 1.0 - abs(uv.x - 0.5) * 2.15;
        shape = smoothstep(0.0, 0.72, shape);
        float vertical = pow(1.0 - uv.y, 1.15);
        float flame = shape * vertical * (0.55 + n1 * 0.85 + n2 * 0.45);
        flame += uBoost * 0.25 * shape * vertical;

        float mask = smoothstep(0.24, 0.78, flame);
        vec3 deepRed = vec3(0.85, 0.16, 0.03);
        vec3 warmOrange = vec3(1.0, 0.48, 0.08);
        vec3 hotGold = vec3(1.0, 0.88, 0.45);
        vec3 coreWhite = vec3(1.0, 0.97, 0.85);

        vec3 col = mix(deepRed, warmOrange, smoothstep(0.25, 0.55, flame));
        col = mix(col, hotGold, smoothstep(0.55, 0.82, flame));
        col = mix(col, coreWhite, smoothstep(0.85, 1.15, flame));

        if (mask < 0.02) discard;
        gl_FragColor = vec4(col * 1.45, mask * 0.92);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Animated Shimmering Northern Lights (Aurora Borealis) GLSL Shader outside the arched bay windows!
 */
export function createAuroraShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.35 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(p.x * 0.28 + uTime * 0.45) * 1.8 + cos(p.x * 0.14 - uTime * 0.25) * 1.2;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;
      void main() {
        float curtain = sin(vUv.x * 18.0 + uTime * 0.6) * 0.5 + 0.5;
        float ribbon = sin(vUv.x * 34.0 - uTime * 0.9) * 0.5 + 0.5;
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float alpha = vert * edgeX * (0.35 + curtain * 0.45 + ribbon * 0.3) * uIntensity;
        vec3 emerald = vec3(0.22, 0.92, 0.68);
        vec3 violet = vec3(0.45, 0.36, 0.95);
        vec3 gold = vec3(0.95, 0.82, 0.48);
        vec3 col = mix(emerald, violet, smoothstep(0.25, 0.85, vUv.y));
        col = mix(col, gold, ribbon * 0.22 * (1.0 - vUv.y));
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
