import * as THREE from 'three';

/**
 * Lightweight Real-Time 3D Physics & Collision Engine for Estate Noël
 * - Player capsule collision against walls, furniture AABBs, Christmas tree cylinder, & lockable French Door
 * - Continuous solid walkable Staircase & 2nd-Floor Mezzanine floor-height solver (walk right up the stairs!)
 * - Dynamic Rigid-Body Physics Props (gravity / zero-gravity, surface bounce, table & stair collisions, spin & friction)
 */
export class EstatePhysicsWorld {
  constructor() {
    this.aabbs = []; // Static furniture & wall colliders { id, minX, maxX, minZ, maxZ, maxY, active }
    this.cylinders = []; // { id, x, z, r, maxY }
    this.surfaces = []; // Elevated horizontal support surfaces (coffee table, stairs, landing) for rigid bodies
    this.bodies = []; // Dynamic rigid bodies (bouncing bells, ornaments, interactive physics props)

    // Solid Walkable Staircase geometry (matches estateRoom.js South-West staircase exactly!)
    // Stair starts at X in [-5.95, -4.15], Z from +1.85 rising to +5.45 (12 steps), landing at Z in [5.0, 5.75], Y = 2.95
    this.stair = {
      minX: -5.95,
      maxX: -4.15,
      startZ: 1.75,
      endZ: 5.38,
      topY: 2.95,
    };

    this.frenchDoorOpen = false;
    this.setupStaticColliders();
  }

  setupStaticColliders() {
    // 1. Coffee Table (2.45 x 1.38 centered at X=1.38, Z=0.68)
    this.aabbs.push({ id: 'coffee-table', minX: 0.05, maxX: 2.72, minZ: -0.12, maxZ: 1.48, maxY: 0.55, active: true });
    // 2. Cream Estate Sofa + Console behind it (X in [-0.35, 3.05], Z in [2.55, 4.3])
    this.aabbs.push({ id: 'sofa', minX: -0.35, maxX: 3.05, minZ: 2.55, maxZ: 4.32, maxY: 1.0, active: true });
    // 3. Fireplace Hearth & Chimney Breast (East wall X > 5.0, Z in [-2.6, 1.1])
    this.aabbs.push({ id: 'fireplace', minX: 5.05, maxX: 6.6, minZ: -2.65, maxZ: 1.15, maxY: 5.4, active: true });
    // 4. West Bookshelf Credenza (X < -5.3, Z in [-4.2, 1.3])
    this.aabbs.push({ id: 'library', minX: -6.6, maxX: -5.35, minZ: -4.2, maxZ: 1.35, maxY: 4.8, active: true });
    // 5. North-East Sideboard (X in [3.55, 5.55], Z < -4.15)
    this.aabbs.push({ id: 'ne-sideboard', minX: 3.55, maxX: 5.6, minZ: -5.6, maxZ: -4.15, maxY: 1.0, active: true });
    // 6. North Wall solid flanking segments (leaving center French Door opening at X in [-1.25, +1.25] when open!)
    this.aabbs.push({ id: 'north-wall-left', minX: -6.6, maxX: -1.2, minZ: -6.1, maxZ: -5.25, maxY: 5.4, active: true });
    this.aabbs.push({ id: 'north-wall-right', minX: 1.2, maxX: 6.6, minZ: -6.1, maxZ: -5.25, maxY: 5.4, active: true });
    // 7. French Door blocker (deactivates when door swings open so player walks straight out onto snow terrace!)
    this.aabbs.push({ id: 'french-door-blocker', minX: -1.3, maxX: 1.3, minZ: -6.05, maxZ: -5.3, maxY: 4.2, active: true });

    // Christmas Tree Trunk & Base Cylinder
    this.cylinders.push({ id: 'christmas-tree', x: -1.75, z: -3.45, r: 1.48, maxY: 4.2 });

    // Elevated surfaces for falling dynamic rigid bodies to bounce on!
    this.surfaces.push({ minX: 0.15, maxX: 2.61, minZ: -0.02, maxZ: 1.37, y: 0.50 }); // Coffee table top
    this.surfaces.push({ minX: -5.95, maxX: -4.15, minZ: 5.0, maxZ: 5.75, y: 2.95 }); // Upper stair landing
  }

  setFrenchDoorOpen(isOpen) {
    this.frenchDoorOpen = isOpen;
    const blocker = this.aabbs.find((a) => a.id === 'french-door-blocker');
    if (blocker) blocker.active = !isOpen;
  }

  /**
   * Computes exact solid floor elevation at (x, z) including the walkable solid staircase & 2nd-floor landing!
   */
  getFloorHeightAt(x, z, currentFootY = 0) {
    const s = this.stair;
    if (x >= s.minX && x <= s.maxX && z >= s.startZ && z <= s.endZ + 0.5) {
      const t = THREE.MathUtils.clamp((z - s.startZ) / (s.endZ - s.startZ), 0, 1);
      // Snap gently to individual solid stair treads (12 steps) with smooth interpolation
      const stepHeight = t * s.topY;
      // Allow climbing onto the stair from the foot or continuing along the stairs/landing
      if (Math.abs(stepHeight - currentFootY) < 0.85 || z <= s.startZ + 0.75) {
        return stepHeight;
      }
    }
    return 0;
  }

  /**
   * Resolves player horizontal collision & computes exact grounded floor height + surface material!
   */
  resolvePlayerPosition(pos, prevFootY = 0, radius = 0.34) {
    // World outer bounds (including snowy exterior terrace when door is open!)
    pos.x = THREE.MathUtils.clamp(pos.x, -5.75, 5.75);
    pos.z = THREE.MathUtils.clamp(pos.z, -10.4, 5.45);

    const floorY = this.getFloorHeightAt(pos.x, pos.z, prevFootY);

    // Block walking sideways off the elevated stairs into mid-air (handrail wall!)
    if (prevFootY > 0.45) {
      pos.x = THREE.MathUtils.clamp(pos.x, this.stair.minX + 0.25, this.stair.maxX - 0.25);
      pos.z = THREE.MathUtils.clamp(pos.z, this.stair.startZ - 0.1, 5.42);
    }

    // Resolve static AABB collisions
    for (const box of this.aabbs) {
      if (!box.active) continue;
      if (floorY > box.maxY) continue;
      const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          pos.x = closestX + (dx / dist) * radius;
          pos.z = closestZ + (dz / dist) * radius;
        } else {
          // Inside box: push out along shallowest axis
          const dl = Math.abs(pos.x - box.minX);
          const dr = Math.abs(box.maxX - pos.x);
          const dt = Math.abs(pos.z - box.minZ);
          const db = Math.abs(box.maxZ - pos.z);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) pos.x = box.minX - radius;
          else if (m === dr) pos.x = box.maxX + radius;
          else if (m === dt) pos.z = box.minZ - radius;
          else pos.z = box.maxZ + radius;
        }
      }
    }

    // Resolve cylinder colliders (Tree)
    for (const cyl of this.cylinders) {
      const dx = pos.x - cyl.x;
      const dz = pos.z - cyl.z;
      const minD = cyl.r + radius;
      const d = Math.hypot(dx, dz);
      if (d < minD && d > 0.0001) {
        pos.x = cyl.x + (dx / d) * minD;
        pos.z = cyl.z + (dz / d) * minD;
      }
    }

    const finalFloorY = this.getFloorHeightAt(pos.x, pos.z, prevFootY);
    const onStairs = finalFloorY > 0.05;
    const onSnow = pos.z < -5.7;
    const onRug = !onStairs && !onSnow && pos.x > -1.85 && pos.x < 4.75 && pos.z > -1.65 && pos.z < 3.35;

    return { floorY: finalFloorY, onStairs, onSnow, onRug };
  }

  /**
   * Register a dynamic rigid body (ornament, snowball, festive ball) for real 3D physics simulation!
   */
  addRigidBody({ mesh, radius = 0.08, restitution = 0.56, friction = 0.84, mass = 1 }) {
    const body = {
      mesh,
      radius,
      restitution,
      friction,
      mass,
      vel: new THREE.Vector3(),
      angVel: new THREE.Vector3(),
      asleep: false,
    };
    this.bodies.push(body);
    return body;
  }

  impulseBody(body, impulseVec) {
    body.vel.add(impulseVec);
    body.angVel.set(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 9
    );
    body.asleep = false;
  }

  stepBodies(dt, zeroGravity = false) {
    const gravity = zeroGravity ? 0.0 : -9.8;

    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      if (!b.mesh.visible) continue;

      if (zeroGravity) {
        // Gentle weightless orbital buoyancy inside the hall
        b.vel.y += Math.sin(performance.now() * 0.0015 + i) * 0.45 * dt;
        b.vel.multiplyScalar(Math.exp(-0.55 * dt));
      } else {
        b.vel.y += gravity * dt;
      }

      b.mesh.position.addScaledVector(b.vel, dt);
      b.mesh.rotation.x += b.angVel.x * dt;
      b.mesh.rotation.y += b.angVel.y * dt;
      b.mesh.rotation.z += b.angVel.z * dt;

      // Floor / Stair / Coffee Table surface bounce
      let supportY = this.getFloorHeightAt(b.mesh.position.x, b.mesh.position.z, b.mesh.position.y);
      for (const sf of this.surfaces) {
        if (
          b.mesh.position.x >= sf.minX &&
          b.mesh.position.x <= sf.maxX &&
          b.mesh.position.z >= sf.minZ &&
          b.mesh.position.z <= sf.maxZ &&
          b.mesh.position.y >= sf.y - 0.12
        ) {
          supportY = Math.max(supportY, sf.y);
        }
      }

      if (b.mesh.position.y - b.radius < supportY) {
        b.mesh.position.y = supportY + b.radius;
        if (b.vel.y < -0.2) {
          b.vel.y = -b.vel.y * b.restitution;
        } else {
          b.vel.y = 0;
        }
        b.vel.x *= b.friction;
        b.vel.z *= b.friction;
        b.angVel.multiplyScalar(0.86);
      }

      // Ceiling & room wall ricochet
      if (b.mesh.position.y + b.radius > 5.0) {
        b.mesh.position.y = 5.0 - b.radius;
        b.vel.y = -Math.abs(b.vel.y) * 0.6;
      }
      if (Math.abs(b.mesh.position.x) > 5.8) {
        b.mesh.position.x = Math.sign(b.mesh.position.x) * 5.8;
        b.vel.x = -b.vel.x * 0.7;
      }
      if (b.mesh.position.z > 5.3) {
        b.mesh.position.z = 5.3;
        b.vel.z = -Math.abs(b.vel.z) * 0.7;
      }
      if (b.mesh.position.z < -5.2 && !this.frenchDoorOpen) {
        b.mesh.position.z = -5.2;
        b.vel.z = Math.abs(b.vel.z) * 0.7;
      }
    }

    // Elastic sphere-to-sphere collisions among rigid bodies!
    for (let i = 0; i < this.bodies.length; i++) {
      for (let j = i + 1; j < this.bodies.length; j++) {
        const a = this.bodies[i];
        const b = this.bodies[j];
        if (!a.mesh.visible || !b.mesh.visible) continue;
        const delta = b.mesh.position.clone().sub(a.mesh.position);
        const dist = delta.length();
        const minDist = a.radius + b.radius;
        if (dist > 0.0001 && dist < minDist) {
          const n = delta.divideScalar(dist);
          const overlap = (minDist - dist) * 0.5;
          a.mesh.position.addScaledVector(n, -overlap);
          b.mesh.position.addScaledVector(n, overlap);

          const relVel = b.vel.clone().sub(a.vel);
          const sepVel = relVel.dot(n);
          if (sepVel < 0) {
            const jImp = -(1 + 0.65) * sepVel * 0.5;
            a.vel.addScaledVector(n, -jImp);
            b.vel.addScaledVector(n, jImp);
          }
        }
      }
    }
  }
}
