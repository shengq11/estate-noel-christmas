import * as THREE from 'three';

export const CAMERA_PRESETS = {
  overview: {
    pos: new THREE.Vector3(-0.78, 2.22, 5.42),
    target: new THREE.Vector3(0.45, 1.62, -1.75),
  },
  tree: {
    pos: new THREE.Vector3(0.45, 1.98, 1.05),
    target: new THREE.Vector3(-1.75, 1.92, -3.45),
  },
  photos: {
    pos: new THREE.Vector3(-0.42, 1.82, -0.78),
    target: new THREE.Vector3(-1.72, 1.85, -3.25),
  },
  fireplace: {
    pos: new THREE.Vector3(1.15, 1.95, -0.75),
    target: new THREE.Vector3(6.0, 1.98, -0.75),
  },
  gifts: {
    pos: new THREE.Vector3(-0.48, 1.24, -0.45),
    target: new THREE.Vector3(-1.7, 0.38, -2.55),
  },
  library: {
    pos: new THREE.Vector3(-1.65, 1.92, -1.45),
    target: new THREE.Vector3(-6.05, 1.95, -1.45),
  },
  balcony: {
    pos: new THREE.Vector3(-4.95, 4.55, 5.15),
    target: new THREE.Vector3(0.65, 1.65, -1.55),
  },
  lounge: {
    pos: new THREE.Vector3(-1.35, 1.98, 5.18),
    target: new THREE.Vector3(2.35, 1.28, 4.18),
  },
  sofaSeat: {
    pos: new THREE.Vector3(1.32, 1.24, 2.84),
    target: new THREE.Vector3(0.35, 1.45, -1.95),
  },
  window: {
    pos: new THREE.Vector3(0.15, 1.92, -1.95),
    target: new THREE.Vector3(0.0, 2.25, -9.0),
  },
  terrace: {
    pos: new THREE.Vector3(-2.15, 1.92, -8.35),
    target: new THREE.Vector3(1.45, 1.62, -6.4),
  },
};

export class EstateCameraRig {
  constructor(camera, domElement, physicsWorld, onFootstep, onZoomChange, getStageCoords) {
    this.camera = camera;
    this.dom = domElement;
    this.physics = physicsWorld;
    this.onFootstep = onFootstep || (() => {});
    this.onZoomChange = onZoomChange || (() => {});
    this.getStageCoords = getStageCoords || ((x, y) => ({ x, y }));

    this.yaw = 0;
    this.pitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.eyeHeight = 1.72;
    this.footY = 0;
    this.position = CAMERA_PRESETS.overview.pos.clone();

    // Cinematic Zoom (FOV) smooth interpolation
    this.defaultFov = camera.fov;
    this.targetFov = camera.fov;
    this.minFov = 32;
    this.maxFov = 72;

    // Realistic walking head-bob & footstep stride
    this.walkPhase = 0;
    this.bobBlend = 0;
    this.lastStepHalfCycle = 0;

    this.keys = new Set();
    this.joystick = { x: 0, y: 0 };
    this.dpad = { forward: 0, right: 0 };

    this.transition = null;
    this.tourActive = false;
    this.tourT = 0;
    this.tourCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.5, 2.05, 5.1),
        new THREE.Vector3(3.4, 1.85, 3.8),
        new THREE.Vector3(2.8, 1.78, -1.6),
        new THREE.Vector3(0.1, 1.85, -1.9),
        new THREE.Vector3(-2.4, 1.9, -0.8),
        new THREE.Vector3(-4.85, 4.45, 5.05),
      ],
      true
    );

    // Multi-touch pointer tracking (Single-finger look + Two-finger Pinch-to-Zoom!)
    this.activePointers = new Map();
    this.dragPointerId = null;
    this.lastX = 0;
    this.lastY = 0;
    this.dragMoved = 0;
    this.pinchStartDist = 0;
    this.pinchStartFov = this.targetFov;

    this.applyLookAt(CAMERA_PRESETS.overview.pos, CAMERA_PRESETS.overview.target);
    this.bindInputs();
  }

  applyLookAt(pos, target) {
    this.position.copy(pos);
    this.footY = Math.max(0, pos.y - this.eyeHeight);
    this.camera.position.copy(pos);
    const dir = target.clone().sub(pos).normalize();
    this.yaw = Math.atan2(-dir.x, -dir.z);
    this.pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.82, 0.78));
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;
    this.updateCameraTransform(0, 0);
  }

  updateCameraTransform(bobY = 0, bobSide = 0) {
    const rightX = Math.cos(this.yaw) * bobSide;
    const rightZ = -Math.sin(this.yaw) * bobSide;
    this.camera.position.set(
      this.position.x + rightX,
      this.position.y + bobY,
      this.position.z + rightZ
    );
    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }

  adjustZoom(deltaFov) {
    this.targetFov = THREE.MathUtils.clamp(this.targetFov + deltaFov, this.minFov, this.maxFov);
    this.notifyZoom();
  }

  resetZoom() {
    this.targetFov = this.defaultFov;
    this.notifyZoom();
  }

  getZoomPercent() {
    return Math.round((this.defaultFov / this.targetFov) * 100);
  }

  notifyZoom() {
    this.onZoomChange(this.getZoomPercent());
  }

  glideToPose(endPos, lookTarget, duration = 0.95) {
    this.tourActive = false;
    const dir = lookTarget.clone().sub(endPos).normalize();
    const endYaw = Math.atan2(-dir.x, -dir.z);
    const endPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.88, 0.85));

    let dYaw = endYaw - this.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;

    this.transition = {
      elapsed: 0,
      duration,
      startPos: this.position.clone(),
      endPos: endPos.clone(),
      startYaw: this.yaw,
      endYaw: this.yaw + dYaw,
      startPitch: this.pitch,
      endPitch,
    };
  }

  glideTo(presetKey, duration = 1.15) {
    const p = CAMERA_PRESETS[presetKey];
    if (!p) return;
    this.glideToPose(p.pos, p.target, duration);
  }

  focusOnObject(worldTarget, standDist = 1.65, duration = 0.72) {
    const toCam = this.position.clone().sub(worldTarget);
    toCam.y = 0;
    if (toCam.lengthSq() < 0.04) toCam.set(0, 0, 1);
    toCam.normalize();
    const desired = worldTarget.clone().addScaledVector(toCam, standDist);
    desired.y = THREE.MathUtils.clamp(worldTarget.y + 0.35, 1.12, 4.6);
    if (this.physics) {
      this.physics.resolvePlayerPosition(desired, Math.max(0, desired.y - this.eyeHeight));
    }
    this.glideToPose(desired, worldTarget, duration);
  }

  toggleTour() {
    this.tourActive = !this.tourActive;
    if (this.tourActive) {
      this.transition = null;
    }
    return this.tourActive;
  }

  setJoystick(nx, ny) {
    this.joystick.x = nx;
    this.joystick.y = ny;
    if (Math.abs(nx) > 0.05 || Math.abs(ny) > 0.05) {
      this.tourActive = false;
      this.transition = null;
    }
  }

  setDpad(forward, right) {
    this.dpad.forward = forward;
    this.dpad.right = right;
    if (forward !== 0 || right !== 0) {
      this.tourActive = false;
      this.transition = null;
    }
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      this.keys.add(e.code);
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        this.tourActive = false;
        this.transition = null;
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Mouse Wheel Zoom (Desktop smooth magnification & wide-angle zoom!)
    this.dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.adjustZoom(e.deltaY * 0.035);
      },
      { passive: false }
    );

    this.dom.addEventListener('pointerdown', (e) => {
      const pt = this.getStageCoords(e.clientX, e.clientY);
      this.activePointers.set(e.pointerId, pt);

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        this.pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        this.pinchStartFov = this.targetFov;
        this.dragPointerId = null;
        this.dragMoved = 99;
      } else if (this.activePointers.size === 1) {
        this.dragPointerId = e.pointerId;
        this.lastX = pt.x;
        this.lastY = pt.y;
        this.dragMoved = 0;
      }
    });

    window.addEventListener('pointermove', (e) => {
      const pt = this.getStageCoords(e.clientX, e.clientY);
      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, pt);
      }

      if (this.activePointers.size === 2 && this.pinchStartDist > 10) {
        const pts = Array.from(this.activePointers.values());
        const currDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const scale = this.pinchStartDist / Math.max(10, currDist);
        this.targetFov = THREE.MathUtils.clamp(this.pinchStartFov * scale, this.minFov, this.maxFov);
        this.notifyZoom();
        return;
      }

      if (e.pointerId !== this.dragPointerId) return;
      const dx = pt.x - this.lastX;
      const dy = pt.y - this.lastY;
      this.lastX = pt.x;
      this.lastY = pt.y;
      this.dragMoved += Math.hypot(dx, dy);

      if (this.dragMoved > 4) {
        this.tourActive = false;
        this.transition = null;
        const sens = (e.pointerType === 'touch' ? 0.0042 : 0.0032) * (this.camera.fov / this.defaultFov);
        this.targetYaw += dx * sens;
        this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * sens, -0.78, 0.72);
      }
    });

    const endPtr = (e) => {
      this.activePointers.delete(e.pointerId);
      if (e.pointerId === this.dragPointerId) {
        this.dragPointerId = null;
      }
      if (this.activePointers.size < 2) {
        this.pinchStartDist = 0;
      }
    };
    window.addEventListener('pointerup', endPtr);
    window.addEventListener('pointercancel', endPtr);
  }

  wasClickTap() {
    return this.dragMoved < 9;
  }

  update(dt) {
    // Smooth FOV zoom interpolation
    if (Math.abs(this.camera.fov - this.targetFov) > 0.04) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.targetFov, Math.min(1, dt * 10));
      this.camera.updateProjectionMatrix();
    }

    if (this.tourActive) {
      this.tourT = (this.tourT + dt * 0.032) % 1;
      const p = this.tourCurve.getPointAt(this.tourT);
      const lookTarget = new THREE.Vector3(
        Math.sin(this.tourT * Math.PI * 2) * 1.4 - 0.2,
        1.75,
        -1.95
      );
      this.applyLookAt(p, lookTarget);
      return;
    }

    if (this.transition) {
      this.transition.elapsed += dt;
      const rawT = Math.min(1, this.transition.elapsed / this.transition.duration);
      const ease = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      this.position.lerpVectors(this.transition.startPos, this.transition.endPos, ease);
      this.footY = Math.max(0, this.position.y - this.eyeHeight);
      this.yaw = THREE.MathUtils.lerp(this.transition.startYaw, this.transition.endYaw, ease);
      this.pitch = THREE.MathUtils.lerp(this.transition.startPitch, this.transition.endPitch, ease);
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.bobBlend = THREE.MathUtils.lerp(this.bobBlend, 0, Math.min(1, dt * 8));
      this.updateCameraTransform(0, 0);
      if (rawT >= 1) this.transition = null;
      return;
    }

    // Velvety Apple-style camera look damping (enableDamping feel!)
    const damp = 1 - Math.exp(-13.5 * dt);
    this.yaw = THREE.MathUtils.lerp(this.yaw, this.targetYaw, damp);
    this.pitch = THREE.MathUtils.lerp(this.pitch, this.targetPitch, damp);

    let forward = this.dpad.forward;
    let right = this.dpad.right;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    forward -= this.joystick.y;
    right += this.joystick.x;

    const moveMag = Math.min(1, Math.hypot(forward, right));
    const isMoving = moveMag > 0.04;
    const isSprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    if (isMoving) {
      const speed = (isSprinting ? 4.2 : 2.65) * dt;
      const fwdVec = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const rightVec = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      this.position.addScaledVector(fwdVec, forward * speed);
      this.position.addScaledVector(rightVec, right * speed);

      // Physics Engine Solid Collision + Walkable Stair Elevation Solver!
      let surfaceInfo = { floorY: 0, onRug: false, onStairs: false, onSnow: false };
      if (this.physics) {
        surfaceInfo = this.physics.resolvePlayerPosition(this.position, this.footY);
      }
      this.footY = THREE.MathUtils.lerp(this.footY, surfaceInfo.floorY, Math.min(1, dt * 11));
      const targetCamY = this.footY + this.eyeHeight;
      this.position.y = THREE.MathUtils.lerp(this.position.y, targetCamY, Math.min(1, dt * 9));

      const strideRate = isSprinting ? 11.2 : 7.8;
      this.walkPhase += dt * strideRate * moveMag;
      this.bobBlend = THREE.MathUtils.lerp(this.bobBlend, moveMag, Math.min(1, dt * 9));

      const halfCycle = Math.floor((this.walkPhase + Math.PI * 0.5) / Math.PI);
      if (halfCycle !== this.lastStepHalfCycle) {
        this.lastStepHalfCycle = halfCycle;
        this.onFootstep(surfaceInfo.onRug || surfaceInfo.onSnow);
      }
    } else {
      this.bobBlend = THREE.MathUtils.lerp(this.bobBlend, 0, Math.min(1, dt * 8));
    }

    const bobY = Math.abs(Math.sin(this.walkPhase)) * 0.042 * this.bobBlend;
    const bobSide = Math.cos(this.walkPhase) * 0.022 * this.bobBlend;
    this.updateCameraTransform(bobY, bobSide);
  }
}
