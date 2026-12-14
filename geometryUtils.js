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
 * Procedural Dual-Temperature Warm(2800K)/Cool(7200K) Night HDRI Environment via PMREMGenerator
 * Gives glass Christmas ornaments, antique brass, marble, and oak floor authentic warm-vs-cool reflections
 * with ZERO external HDR downloads and minimal VRAM footprint!
 */
export function createHolidayPMREMEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c1322);

  // North (-Z): Cold 7200K Glacial Moonlit Snow Window Wall
  const northCool = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5288d6).multiplyScalar(2.2), side: THREE.DoubleSide })
  );
  northCool.position.set(0, 2.5, -8);
  envScene.add(northCool);

  // East (+X): Warm 2700K Roaring Fireplace Amber Bounce
  const eastFire = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff963c).multiplyScalar(2.6), side: THREE.DoubleSide })
  );
  eastFire.position.set(8, 1.5, -1);
  eastFire.rotation.y = -Math.PI / 2;
  envScene.add(eastFire);

  // Overhead (+Y): Soft 3000K Crystal Chandelier Canopy Glow
  const topWarm = new THREE.Mesh(
    new THREE.CircleGeometry(5.5, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd796).multiplyScalar(2.4), side: THREE.DoubleSide })
  );
  topWarm.position.set(0, 8, 0);
  topWarm.rotation.x = Math.PI / 2;
  envScene.add(topWarm);

  // West (-X) & South (+Z): Warm muted walnut/lamp ambient bounce
  const westWarm = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xb87a42).multiplyScalar(1.3), side: THREE.DoubleSide })
  );
  westWarm.position.set(-8, 2.0, 0);
  westWarm.rotation.y = Math.PI / 2;
  envScene.add(westWarm);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromScene(envScene, 0.045).texture;
  pmrem.dispose();
  return envTex;
}

/**
 * 100% GPU-Driven Multi-Layer 3D Snowfall Shader (ZERO per-frame CPU array loops -> Mobile 60fps!)
 * Supports wind sway, depth-scaled bokeh particles, feathered snowflake edges, and live snow-storm toggle.
 */
export function createGPUSnowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uWind: { value: 0.65 },
      uSpeed: { value: 1.0 },
      uOpacity: { value: 0.9 },
      uBoundsY: { value: 10.5 },
    },
    vertexShader: `
      attribute float aScale;
      attribute float aSpeed;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uWind;
      uniform float uSpeed;
      uniform float uBoundsY;
      varying float vAlpha;
      varying float vPhase;

      void main() {
        vec3 p = position;
        float fall = mod(p.y - uTime * aSpeed * uSpeed, uBoundsY);
        p.y = fall - 0.3;
        p.x += sin(uTime * 0.75 + aPhase + p.y * 0.45) * 0.65 * uWind + uTime * 0.18 * uWind;
        p.x = mod(p.x + 11.0, 22.0) - 11.0;
        p.z += cos(uTime * 0.55 + aPhase * 1.3) * 0.35;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        float dist = max(1.0, -mvPosition.z);
        gl_PointSize = clamp((aScale * 140.0 * uPixelRatio) / dist, 2.0, 26.0);
        // Soft fade near top & ground + depth fog
        float fadeY = smoothstep(0.0, 1.2, fall) * smoothstep(uBoundsY, uBoundsY - 1.5, fall);
        vAlpha = fadeY * clamp(1.25 - dist * 0.032, 0.2, 1.0);
        vPhase = aPhase;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vAlpha;
      varying float vPhase;

      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float r = length(c);
        if (r > 0.5) discard;
        // Soft feathery snow bokeh disc with crisp warm-white core & cool ice fringe
        float soft = pow(1.0 - r * 2.0, 1.65);
        vec3 col = mix(vec3(0.84, 0.92, 1.0), vec3(1.0, 0.99, 0.96), soft);
        gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * 100% GPU-Driven Christmas Fairy-Light Bokeh Shader (ZERO CPU updates, ZERO full-screen Bloom cost!)
 * Renders glowing incandescent cores + warm circular optical Bokeh halos with 3 switchable rhythm modes.
 */
export function createGPUFairyLightsMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMode: { value: 0 }, // 0: Warm Classic Breath, 1: Festive Twinkle Sparkle, 2: Aurora Wave
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      attribute vec3 aColorWarm;
      attribute vec3 aColorAurora;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uMode;
      varying vec3 vColor;
      varying float vIntensity;

      void main() {
        float pulse = 0.0;
        if (uMode < 0.5) {
          // Gentle warm incandescent breathing
          pulse = 0.72 + 0.28 * sin(uTime * 2.1 + aPhase);
          vColor = aColorWarm;
        } else if (uMode < 1.5) {
          // Lively festive starlight sparkle
          float tw = pow(0.5 + 0.5 * sin(uTime * 5.2 + aPhase * 3.1), 3.0);
          pulse = 0.52 + 0.78 * tw;
          vColor = mix(aColorWarm, vec3(1.0, 0.96, 0.85), tw * 0.5);
        } else {
          // Aurora winter wave
          float wave = 0.5 + 0.5 * sin(uTime * 2.8 - position.y * 2.6 + aPhase * 0.5);
          pulse = 0.65 + 0.55 * wave;
          vColor = mix(aColorWarm, aColorAurora, 0.78);
        }

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(0.8, -mvPosition.z);
        gl_PointSize = clamp((aSize * 98.0 * uPixelRatio * (0.85 + pulse * 0.25)) / dist, 4.0, 42.0);
        vIntensity = pulse;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vIntensity;

      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float r = length(c);
        if (r > 0.5) discard;
        // Hot incandescent filament core + soft golden optical bokeh halo
        float core = smoothstep(0.2, 0.02, r);
        float halo = pow(max(0.0, 1.0 - r * 2.0), 2.3);
        vec3 col = vColor * halo * 1.15 + vec3(1.0, 0.98, 0.92) * core * 1.35;
        float alpha = clamp((halo * 0.82 + core * 0.95) * vIntensity, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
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
