import * as THREE from 'three';

/**
 * Reusable high-craft 3D Celebration Particle Burst & 3D Heart Firework System
 */
export class CelebrationBurstSystem {
  constructor(scene, glowTexture) {
    this.scene = scene;
    this.bursts = [];
    this.heartBursts = [];
    this.glowTexture = glowTexture;

    // Extruded 3D Heart Geometry for Wish-Sphere Explosions!
    const hs = new THREE.Shape();
    hs.moveTo(0, 0.04);
    hs.bezierCurveTo(0, 0.075, -0.055, 0.075, -0.055, 0.032);
    hs.bezierCurveTo(-0.055, -0.01, 0, -0.042, 0, -0.068);
    hs.bezierCurveTo(0, -0.042, 0.055, -0.01, 0.055, 0.032);
    hs.bezierCurveTo(0.055, 0.075, 0, 0.075, 0, 0.04);
    this.heartGeo = new THREE.ExtrudeGeometry(hs, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    this.heartGeo.center();
  }

  emit(worldPos, options = {}) {
    const {
      count = 75,
      colors = [0xffe59e, 0xffb85c, 0xfff7e0, 0xe85a4f],
      speed = 2.1,
      upBias = 1.6,
      size = 0.16,
      life = 1.65,
      gravity = 3.2,
    } = options;

    const positions = new Float32Array(count * 3);
    const colArr = new Float32Array(count * 3);
    const velocities = [];
    const cTmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      positions[i * 3] = worldPos.x + (Math.random() - 0.5) * 0.12;
      positions[i * 3 + 1] = worldPos.y + (Math.random() - 0.5) * 0.08;
      positions[i * 3 + 2] = worldPos.z + (Math.random() - 0.5) * 0.12;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.65;
      const spd = speed * (0.4 + Math.random() * 0.85);
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.cos(phi) * spd + upBias * (0.5 + Math.random() * 0.7),
          Math.sin(phi) * Math.sin(theta) * spd
        )
      );

      cTmp.setHex(colors[i % colors.length]);
      colArr[i * 3] = cTmp.r;
      colArr[i * 3 + 1] = cTmp.g;
      colArr[i * 3 + 2] = cTmp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));

    const mat = new THREE.PointsMaterial({
      map: this.glowTexture,
      size,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    this.bursts.push({ points, geo, mat, velocities, age: 0, life, gravity });
  }

  /**
   * Explodes into a 3D constellation of 28 sculpted glowing crimson & champagne-gold HEARTS!
   */
  emitHeartExplosion(worldPos) {
    // Accompanying golden starlight burst
    this.emit(worldPos, {
      count: 90,
      colors: [0xff4d6d, 0xff9eb5, 0xffe49e, 0xffffff],
      speed: 2.2,
      upBias: 0.9,
      size: 0.16,
      life: 1.8,
      gravity: 1.2,
    });

    const count = 26;
    const group = new THREE.Group();
    group.position.copy(worldPos);
    this.scene.add(group);

    const items = [];
    const palette = [0xe83350, 0xff6b8b, 0xffd166, 0xff94a8];

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        emissive: palette[i % palette.length],
        emissiveIntensity: 0.85,
        roughness: 0.22,
        metalness: 0.35,
        transparent: true,
        opacity: 1,
      });
      const heart = new THREE.Mesh(this.heartGeo, mat);
      // Parametric heart-ring burst formation + random 3D depth!
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.085;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.085;
      const hz = (Math.random() - 0.5) * 1.1;

      heart.scale.setScalar(0.85 + Math.random() * 0.65);
      group.add(heart);

      items.push({
        mesh: heart,
        mat,
        vel: new THREE.Vector3(hx * 1.15, hy * 1.15 + 0.55, hz),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 3),
      });
    }

    this.heartBursts.push({ group, items, age: 0, life: 2.8 });
  }

  update(dt) {
    // 1. Standard particle bursts
    for (let b = this.bursts.length - 1; b >= 0; b--) {
      const burst = this.bursts[b];
      burst.age += dt;
      if (burst.age >= burst.life) {
        this.scene.remove(burst.points);
        burst.geo.dispose();
        burst.mat.dispose();
        this.bursts.splice(b, 1);
        continue;
      }
      const t = burst.age / burst.life;
      burst.mat.opacity = t < 0.2 ? t / 0.2 : Math.pow(1 - (t - 0.2) / 0.8, 1.4);

      const arr = burst.geo.attributes.position.array;
      for (let i = 0; i < burst.velocities.length; i++) {
        const v = burst.velocities[i];
        v.y -= burst.gravity * dt;
        v.multiplyScalar(Math.exp(-1.15 * dt));
        arr[i * 3] += v.x * dt;
        arr[i * 3 + 1] += v.y * dt;
        arr[i * 3 + 2] += v.z * dt;
      }
      burst.geo.attributes.position.needsUpdate = true;
    }

    // 2. Sculpted 3D Heart Firework Constellations
    for (let h = this.heartBursts.length - 1; h >= 0; h--) {
      const hb = this.heartBursts[h];
      hb.age += dt;
      if (hb.age >= hb.life) {
        hb.items.forEach((it) => it.mat.dispose());
        this.scene.remove(hb.group);
        this.heartBursts.splice(h, 1);
        continue;
      }
      const t = hb.age / hb.life;
      const alpha = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.5) / 0.5);
      hb.items.forEach((it) => {
        it.vel.multiplyScalar(Math.exp(-1.55 * dt));
        it.vel.y += 0.22 * dt; // Gentle romantic upward float!
        it.mesh.position.addScaledVector(it.vel, dt);
        it.mesh.rotation.x += it.rotVel.x * dt;
        it.mesh.rotation.y += it.rotVel.y * dt;
        it.mesh.rotation.z += it.rotVel.z * dt;
        it.mat.opacity = alpha;
      });
    }
  }
}
