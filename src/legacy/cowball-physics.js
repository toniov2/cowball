/* Cowball v47 physics helpers: small, deterministic, dependency-free primitives. */
(function (global) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const TAU = Math.PI * 2;
  const wrapAngle = a => {
    let r = (a + Math.PI) % TAU;
    if (r < 0) r += TAU;
    return r - Math.PI;
  };

  function moveVelocity(vx, vy, targetX, targetY, dt, out) {
    dt = clamp(Number(dt) || 1, 0.1, 3);
    const speed = Math.hypot(vx, vy);
    const targetSpeed = Math.hypot(targetX, targetY);
    const res = out || { vx: 0, vy: 0 };
    if (targetSpeed < 0.015) {
      // Natural grass-stride coasting deceleration when input stops.
      const coastDrag = speed > 1.2 ? 0.16 : 0.13;
      const nextSpeed = Math.max(0, speed * Math.pow(0.91, dt) - coastDrag * dt);
      if (speed < 0.001 || nextSpeed <= 0.012) { res.vx = 0; res.vy = 0; return res; }
      const scale = nextSpeed / speed;
      res.vx = vx * scale; res.vy = vy * scale;
      return res;
    }

    const targetAngle = Math.atan2(targetY, targetX);
    const currentAngle = speed > 0.08 ? Math.atan2(vy, vx) : targetAngle;
    const delta = wrapAngle(targetAngle - currentAngle);
    const normalizedSpeed = clamp(speed / 2.25, 0, 1);

    // High sprint velocity widens turning radius; slower stride turns more tightly.
    const turnRate = 0.125 + (1 - normalizedSpeed) * 0.145;
    const nextAngle = speed > 0.08
      ? currentAngle + clamp(delta, -turnRate * dt, turnRate * dt)
      : targetAngle;

    // Sharp cuts require planting a hoof and scrubbing momentum before re-accelerating.
    const absDelta = Math.abs(delta);
    const turnFactor = absDelta > 1.85 ? 0.44 : absDelta > 1.1 ? 0.68 : 1;
    const desiredSpeed = targetSpeed * turnFactor;
    const accelRate = desiredSpeed >= speed
      ? (0.145 + (1 - normalizedSpeed) * 0.085)
      : (absDelta > 1.4 ? 0.24 : 0.17);
    const nextSpeed = speed + clamp(desiredSpeed - speed, -accelRate * dt, accelRate * dt);
    const carryBlend = clamp(0.14 * normalizedSpeed * Math.sin(absDelta), 0, 0.22);
    const mvx = Math.cos(nextAngle) * nextSpeed;
    const mvy = Math.sin(nextAngle) * nextSpeed;
    const invBlend = 1 - carryBlend;
    res.vx = vx * carryBlend + mvx * invBlend;
    res.vy = vy * carryBlend + mvy * invBlend;
    return res;
  }

  function shotLift(charge) {
    const c = clamp(Number(charge) || 0, 0, 1);
    // Tap shots stay low; a charged strike can reach a realistic arc and approach the crossbar.
    return clamp(0.03 + c * 0.175, 0.03, 0.205);
  }

  function isGoalHeightClear(ballHeight, ballRadius, visualScale) {
    const r = Math.max(0, Number(ballRadius) || 0.3);
    const scale = Number.isFinite(visualScale) ? visualScale : 0.92;
    const ballCenterBase = r * scale;
    const barBottom = 2.4 - 0.09;
    return (Number(ballHeight) || 0) + ballCenterBase + r < barBottom;
  }

  function touchesCrossbar(ballHeight, ballRadius, visualScale) {
    const r = Math.max(0, Number(ballRadius) || 0.3);
    const scale = Number.isFinite(visualScale) ? visualScale : 0.92;
    const center = (Number(ballHeight) || 0) + r * scale;
    return Math.abs(center - 2.4) <= r + 0.09;
  }

  function dampAlpha(ratePerFrame, dt) {
    const r = clamp(Number(ratePerFrame) || 0.1, 0.0001, 0.9999);
    const step = clamp(Number(dt) || 1, 0.01, 4);
    return 1 - Math.pow(1 - r, step);
  }

  function dribbleBallTarget(cowX, cowY, inputX, inputY, reach, out) {
    const m = Math.hypot(inputX, inputY);
    const r = Math.max(1, Number(reach) || 26);
    const res = out || { x: 0, y: 0 };
    if (m <= 0.001) { res.x = cowX; res.y = cowY; return res; }
    res.x = cowX + (inputX / m) * r;
    res.y = cowY + (inputY / m) * r;
    return res;
  }

  function chipLift(distToKeeper) {
    const d = Math.max(0, Number(distToKeeper) || 0);
    const closeFactor = clamp(1 - d / 220, 0, 1);
    return clamp(0.115 + closeFactor * 0.085, 0.115, 0.20);
  }

  function applyBallSpin(vx, vy, spin, dt, out) {
    const step = clamp(Number(dt) || 1, 0.05, 3);
    const s = clamp(Number(spin) || 0, -0.095, 0.095);
    const speed = Math.hypot(vx, vy);
    const res = out || { vx: 0, vy: 0, spin: 0 };
    if (Math.abs(s) < 0.0001 || speed < 0.22) {
      res.vx = vx; res.vy = vy; res.spin = s * Math.pow(0.88, step);
      return res;
    }
    const nx = -vy / speed;
    const ny = vx / speed;
    const mag = s * clamp(speed / 8.5, 0.2, 1.45) * step;
    res.vx = vx + nx * mag;
    res.vy = vy + ny * mag;
    res.spin = s * Math.pow(0.986, step);
    return res;
  }

  function applyWeatherWind(vx, vy, h, windX, windY, weather, dt, out) {
    const step = clamp(Number(dt) || 1, 0.05, 3);
    const height = Number(h) || 0;
    let nvx = Number(vx) || 0;
    let nvy = Number(vy) || 0;
    if (height > 0.08) {
      const airFactor = clamp(0.0022 * Math.min(2.2, height), 0, 0.006);
      nvx += (Number(windX) || 0) * airFactor * step;
      nvy += (Number(windY) || 0) * airFactor * step;
    } else if (weather === 'snow') {
      const drag = Math.pow(0.986, step);
      nvx *= drag;
      nvy *= drag;
    } else if (weather === 'rain') {
      const slick = Math.pow(1.0035, step);
      nvx *= slick;
      nvy *= slick;
    }
    const res = out || { vx: 0, vy: 0 };
    res.vx = nvx; res.vy = nvy;
    return res;
  }

  function timedShotBonus(charge) {
    const c = clamp(Number(charge) || 0, 0, 1);
    if (c >= 0.72 && c <= 0.88) {
      return { tier: 'perfect', powerMul: 1.12, curlMul: 1.25, spread: 0 };
    }
    if (c > 0.96) {
      return { tier: 'over', powerMul: 1.03, curlMul: 0.9, spread: 0.08 };
    }
    return { tier: 'normal', powerMul: 1.0, curlMul: 1.0, spread: 0 };
  }

  function shotExpectedGoals(distToGoal, angleOffCenter, isOpenGoal) {
    const d = Math.max(0, Number(distToGoal) || 0);
    const ang = clamp(Math.abs(Number(angleOffCenter) || 0), 0, 1.57);
    const distFactor = Math.exp(-d / 185);
    const angFactor = Math.cos(ang * 0.72);
    const base = clamp(0.03 + 0.62 * distFactor * Math.max(0.15, angFactor), 0.02, 0.82);
    return clamp(isOpenGoal ? base * 1.28 : base, 0.02, 0.92);
  }

  function computeDirectionalShadowRig(sunDir, halfW, halfD, scale, out) {
    const s = clamp(Number(scale) || 1, 0.65, 2.5);
    const hw = (Number.isFinite(halfW) ? Math.max(8, halfW) : 19) * s + 2.6 * s;
    const hd = (Number.isFinite(halfD) ? Math.max(6, halfD) : 10.75) * s + 2.6 * s;
    const dxRaw = sunDir && Number.isFinite(sunDir[0]) ? sunDir[0] : -0.56;
    const dyRaw = Math.max(0.42, sunDir && Number.isFinite(sunDir[1]) ? sunDir[1] : 0.64);
    const dzRaw = sunDir && Number.isFinite(sunDir[2]) ? sunDir[2] : -0.52;
    const dLen = Math.hypot(dxRaw, dyRaw, dzRaw) || 1;
    const zx = dxRaw / dLen, zy = dyRaw / dLen, zz = dzRaw / dLen;
    const dist = 56 * s;
    const lpx = zx * dist, lpy = zy * dist, lpz = zz * dist;
    let rx = zz, rz = -zx, rLen = Math.hypot(rx, rz);
    if (rLen < 1e-4) { rx = 1; rz = 0; rLen = 1; }
    const xx = rx / rLen, xz = rz / rLen;
    const yx = zy * xz;
    const yy = zz * xx - zx * xz;
    const yz = -zy * xx;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let ix = 0; ix < 2; ix++) {
      const px = ix ? hw : -hw;
      for (let iy = 0; iy < 2; iy++) {
        const py = iy ? 3.8 : -0.5;
        for (let iz = 0; iz < 2; iz++) {
          const pz = iz ? hd : -hd;
          const vx = px - lpx, vy = py - lpy, vz = pz - lpz;
          const lx = vx * xx + vz * xz;
          const ly = vx * yx + vy * yy + vz * yz;
          const depth = -(vx * zx + vy * zy + vz * zz);
          if (lx < minX) minX = lx;
          if (lx > maxX) maxX = lx;
          if (ly < minY) minY = ly;
          if (ly > maxY) maxY = ly;
          if (depth < minZ) minZ = depth;
          if (depth > maxZ) maxZ = depth;
        }
      }
    }
    const pad = 1.2 * s;
    const res = out || { lightPos: [0, 0, 0], left: 0, right: 0, top: 0, bottom: 0, near: 4, far: 100 };
    res.lightPos[0] = lpx; res.lightPos[1] = lpy; res.lightPos[2] = lpz;
    res.left = minX - pad; res.right = maxX + pad;
    res.bottom = minY - pad; res.top = maxY + pad;
    res.near = Math.max(4, minZ - 2.5); res.far = maxZ + 3.5;
    return res;
  }

  function stepRealisticDribble(st, dt, out) {
    const step = clamp(Number(dt) || 1, 0.05, 3);
    const reach = Math.max(10, Number(st.reach) || 26);
    const ix = Number(st.inputX) || 0, iy = Number(st.inputY) || 0;
    const inMag = Math.hypot(ix, iy);
    const cowAng = Number(st.cowAng) || 0;
    const faceX = Math.cos(cowAng), faceY = -Math.sin(cowAng);
    const inDirX = inMag > 0.01 ? ix / inMag : faceX;
    const inDirY = inMag > 0.01 ? iy / inMag : faceY;

    // EA FC 27 micro-dribble blend: responsive 48% input / 52% heading so cuts and traps feel crisp at the hoof.
    const sharpTurnInput = clamp((Math.hypot(ix, iy) > 0.2 ? 0.48 : 0.34), 0.34, 0.52);
    let aimX = faceX * (1 - sharpTurnInput) + inDirX * sharpTurnInput;
    let aimY = faceY * (1 - sharpTurnInput) + inDirY * sharpTurnInput;
    const aimLen = Math.hypot(aimX, aimY);
    if (aimLen < 0.05) { aimX = -faceY; aimY = faceX; } else { aimX /= aimLen; aimY /= aimLen; }

    const relX = st.ballX - st.cowX, relY = st.ballY - st.cowY;
    const curDist = Math.hypot(relX, relY);
    const curAng = curDist > 1 ? Math.atan2(relY, relX) : Math.atan2(faceY, faceX);
    const wantAng = Math.atan2(aimY, aimX);
    let angDiff = wrapAngle(wantAng - curAng);
    const inputDelta = wrapAngle(Math.atan2(inDirY, inDirX) - curAng);
    if (Math.abs(angDiff) > 2.85) {
      angDiff = (inputDelta >= 0 ? 1 : -1) * Math.abs(angDiff);
    }
    const absAngDiff = Math.abs(angDiff);

    const cowSpd = Math.hypot(st.cowVx || 0, st.cowVy || 0);
    const sprinting = !!st.sprinting && cowSpd > 1.75;
    const stridePhase = (Number(st.phase) || 0) * 2;
    const strideTap = cowSpd > 0.32 ? Math.max(0, Math.sin(stridePhase)) * 2.55 * clamp(cowSpd / 2.2, 0, 1) : 0;

    // Close-control orbit with agile snap on R1 cuts and authentic knock-ahead only at full sprint.
    const wetSlip = clamp(Number(st.wetness) || 0, 0, 1);
    const sharpCut = inMag > 0.2 && Math.abs(inputDelta) > 1.25 && cowSpd > 1.35;
    const sprintKnock = (sprinting && !sharpCut) ? Math.max(0, Math.sin(stridePhase + 0.35)) * (4.1 + wetSlip * 0.65) : 0;
    const desiredRadius = reach * (sharpCut ? 0.94 : 1.0) + strideTap + sprintKnock;
    const orbitRate = (sharpCut || absAngDiff > 1.15) ? 0.30 : 0.48;
    const orbitAlpha = dampAlpha(orbitRate, step);
    const nextAng = curAng + angDiff * orbitAlpha;
    const nextRad = curDist > 2 ? curDist + (desiredRadius - curDist) * dampAlpha(0.36, step) : desiredRadius;

    const arcX = st.cowX + Math.cos(nextAng) * Math.max(reach * 0.86, nextRad);
    const arcY = st.cowY + Math.sin(nextAng) * Math.max(reach * 0.86, nextRad);

    // Subtle natural ball inertia on reversals before hoof hooks it back cleanly.
    const inertiaBlend = sharpCut ? clamp((0.24 + wetSlip * 0.08) * clamp(cowSpd / 2.4, 0, 1), 0, 0.32) : 0.06;
    const coastX = st.ballX + (Number(st.ballVx) || 0) * step;
    const coastY = st.ballY + (Number(st.ballVy) || 0) * step;
    const nx = arcX * (1 - inertiaBlend) + coastX * inertiaBlend;
    const ny = arcY * (1 - inertiaBlend) + coastY * inertiaBlend;

    const res = out || { x: 0, y: 0, vx: 0, vy: 0, sharpCut: false };
    res.x = nx;
    res.y = ny;
    res.vx = clamp((nx - st.ballX) / step, -12, 12);
    res.vy = clamp((ny - st.ballY) / step, -12, 12);
    res.sharpCut = sharpCut;
    return res;
  }

  function computeQuadrupedGait(phase, gait, isFront, isLeft, kickAmt, kickKind, out) {
    const g = clamp(Number(gait) || 0, 0, 1);
    const k = clamp(Number(kickAmt) || 0, 0, 1.5);
    const diag = (isFront === isLeft) ? 0 : Math.PI;
    const gallopBias = g > 0.6 ? (isFront ? 0.28 : -0.14) * ((g - 0.6) / 0.4) : 0;
    const a = (Number(phase) || 0) + diag + gallopBias;
    const s = Math.sin(a);
    const c = Math.cos(a);
    const swingAmp = 0.12 + 0.68 * g;
    let rotZ = s * swingAmp;
    let lift = 0;
    let hoofPitch = 0;
    let planted = false;

    if (c <= 0) {
      // Stance phase: hoof planted on turf, compensating arc drop so cleat contacts y=0.
      planted = g > 0.14;
      const arcDrop = 0.62 * (1 - Math.cos(rotZ));
      lift = -arcDrop * 0.82;
      hoofPitch = -rotZ * 0.92;
    } else {
      // Swing phase: lift hoof cleanly over turf and tuck ankle slightly back.
      const swingLift = Math.pow(c, 0.78);
      lift = swingLift * (0.04 + 0.14 * g);
      hoofPitch = -0.32 * swingLift * g - rotZ * 0.35;
    }

    if (k > 0.01) {
      const sw = kickKind === 'pass' ? 0.42 : kickKind === 'touch' ? 0.46 : kickKind === 'shot' ? 1.45 : 1.05;
      rotZ += k * sw;
      lift += k * 0.08;
      hoofPitch -= k * 0.38;
      planted = false;
    }

    const res = out || { rotZ: 0, posY: 0.62, hoofPitch: 0, planted: false };
    res.rotZ = rotZ;
    res.posY = 0.62 + lift;
    res.hoofPitch = hoofPitch;
    res.planted = planted;
    return res;
  }

  function computeRagdollPose(ragT, ragMax, ragDirX, ragDirZ, out) {
    const res = out || { active: false, roll: 0, pitch: 0, heightOffset: 0, legSplay: 0, headFlop: 0 };
    const t = Math.max(0, Number(ragT) || 0);
    const maxT = Math.max(1, Number(ragMax) || 26);
    if (t <= 0.01) {
      res.active = false;
      res.roll = 0; res.pitch = 0; res.heightOffset = 0; res.legSplay = 0; res.headFlop = 0;
      return res;
    }
    const elapsed = clamp(1 - t / maxT, 0, 1);
    let fallEnvelope;
    if (elapsed < 0.28) {
      const k = elapsed / 0.28;
      fallEnvelope = k * k * (3 - 2 * k);
    } else if (elapsed < 0.64) {
      fallEnvelope = 1.0 - Math.sin((elapsed - 0.28) / 0.36 * Math.PI) * 0.08;
    } else {
      const k = 1 - (elapsed - 0.64) / 0.36;
      fallEnvelope = k * k * (3 - 2 * k);
    }
    const sideSign = (Number(ragDirZ) || 0) >= 0 ? 1 : -1;
    const bounce = elapsed < 0.55 ? Math.abs(Math.sin(elapsed * 16)) * 0.16 * (1 - elapsed) : 0;
    res.active = true;
    res.roll = sideSign * 1.24 * fallEnvelope;
    res.pitch = clamp((Number(ragDirX) || 0) * 0.42, -0.52, 0.52) * fallEnvelope;
    res.heightOffset = 0.24 * fallEnvelope + bounce;
    res.legSplay = (0.58 + Math.sin(elapsed * 22) * 0.18) * fallEnvelope;
    res.headFlop = -0.48 * fallEnvelope;
    return res;
  }

  // Weather/surface-aware EA FC 27 locomotion: agile R1 dribble cuts, jockey strafe inertia, wet slip & snow drag.
  function moveVelocitySurface(vx, vy, targetX, targetY, surface, dt, out) {
    dt = clamp(Number(dt) || 1, 0.1, 3);
    const surf = surface || {};
    const wetness = clamp(Number(surf.wetness) || 0, 0, 1);
    const isSnow = !!surf.snow;
    const isAgile = !!surf.agile;
    const isJockey = !!surf.jockey;
    const speed = Math.hypot(vx, vy);
    const targetSpeed = Math.hypot(targetX, targetY);
    const res = out || { vx: 0, vy: 0 };
    if (targetSpeed < 0.015) {
      const coastBase = isSnow ? 0.19 : (isJockey ? 0.22 : isAgile ? 0.18 : 0.145) * (1 - wetness * 0.28);
      const decayBase = isSnow ? 0.885 : (isAgile || isJockey ? 0.875 : 0.91) + wetness * 0.025;
      const nextSpeed = Math.max(0, speed * Math.pow(decayBase, dt) - coastBase * dt);
      if (speed < 0.001 || nextSpeed <= 0.012) { res.vx = 0; res.vy = 0; return res; }
      const scale = nextSpeed / speed;
      res.vx = vx * scale; res.vy = vy * scale;
      return res;
    }

    const targetAngle = Math.atan2(targetY, targetX);
    const currentAngle = speed > 0.08 ? Math.atan2(vy, vx) : targetAngle;
    const delta = wrapAngle(targetAngle - currentAngle);
    const normalizedSpeed = clamp(speed / 2.35, 0, 1);

    const gripMul = (isSnow ? 0.84 : (1 - wetness * 0.16)) * (isAgile ? 1.44 : isJockey ? 1.30 : 1.04);
    const turnRate = (0.13 + (1 - normalizedSpeed) * 0.165) * gripMul;
    const nextAngle = speed > 0.08
      ? currentAngle + clamp(delta, -turnRate * dt, turnRate * dt)
      : targetAngle;

    const absDelta = Math.abs(delta);
    const cutEase = isAgile ? 0.70 : isJockey ? 0.74 : 0.48;
    const midEase = isAgile ? 0.86 : isJockey ? 0.88 : 0.71;
    const turnFactor = absDelta > 1.85 ? cutEase : absDelta > 1.1 ? midEase : 1;
    const desiredSpeed = targetSpeed * turnFactor * (isSnow ? 0.93 : 1);
    const accelBoost = isAgile ? 1.32 : isJockey ? 1.22 : 1.04;
    const accelRate = (desiredSpeed >= speed
      ? (0.152 + (1 - normalizedSpeed) * 0.098)
      : (absDelta > 1.4 ? 0.27 : 0.185)) * (isSnow ? 0.88 : (1 - wetness * 0.085)) * accelBoost;
    const nextSpeed = speed + clamp(desiredSpeed - speed, -accelRate * dt, accelRate * dt);
    const carryMul = isAgile ? 0.065 : isJockey ? 0.088 : 0.128;
    const carryBlend = clamp((carryMul + wetness * 0.085) * normalizedSpeed * Math.sin(absDelta), 0, 0.28);
    const mvx = Math.cos(nextAngle) * nextSpeed;
    const mvy = Math.sin(nextAngle) * nextSpeed;
    const invBlend = 1 - carryBlend;
    res.vx = vx * carryBlend + mvx * invBlend;
    res.vy = vy * carryBlend + mvy * invBlend;
    return res;
  }

  // FC27-style ball flight & rolling dynamics: v^2 aerodynamic drag, knuckleball micro-flutter, late Magnus curl/dip, wet hydroplaning & snow drag.
  function stepBallDynamics(vx, vy, h, vh, spin, topspin, windX, windY, weather, wetness, lowGrav, dt, out) {
    const step = clamp(Number(dt) || 1, 0.05, 3);
    let nvx = Number(vx) || 0;
    let nvy = Number(vy) || 0;
    let nh = Math.max(0, Number(h) || 0);
    let nvh = Number(vh) || 0;
    let nSpin = clamp(Number(spin) || 0, -0.095, 0.095);
    let nTop = clamp(Number(topspin) || 0, -0.05, 0.05);
    const wet = clamp(Number(wetness) || (weather === 'rain' ? 0.9 : 0), 0, 1);
    const isSnow = weather === 'snow';
    const air = nh > 0.025;

    const sp0 = Math.hypot(nvx, nvy);
    if (sp0 > 0.0001) {
      let ns;
      if (air) {
        // Quadratic aerodynamic drag: high-velocity driven shots decelerate naturally, medium passes carry cleanly.
        const aeroDrag = 0.0024 + clamp(sp0 * 0.00042, 0, 0.009);
        ns = sp0 * Math.pow(1 - aeroDrag, step);
      } else {
        const grassDrag = isSnow
          ? (0.0145 + clamp(sp0 * 0.0006, 0, 0.008))
          : (0.0076 * (1 - wet * 0.42) + clamp(sp0 * 0.00042, 0, 0.0052));
        const rollingC = isSnow ? 0.012 : (0.0082 * (1 - wet * 0.46));
        ns = Math.max(0, sp0 * Math.pow(1 - grassDrag, step) - rollingC * step);
      }
      const k = ns / sp0;
      nvx *= k;
      nvy *= k;
    }

    // Lateral Magnus curl with late-flight whip OR high-power low-spin knuckleball vortex flutter
    const sp1 = Math.hypot(nvx, nvy);
    if (Math.abs(nSpin) > 0.0001 && sp1 > 0.35) {
      const nx = -nvy / sp1;
      const ny = nvx / sp1;
      const lateWhip = air ? (0.90 + clamp(1 - sp1 / 24, 0, 0.36)) : 1;
      const mag = nSpin * clamp(sp1 / 8.5, 0.2, 1.45) * lateWhip * step;
      nvx += nx * mag;
      nvy += ny * mag;
      nSpin *= Math.pow(air ? 0.992 : 0.980, step);
    } else if (Math.abs(nSpin) > 0.0001) {
      nSpin *= Math.pow(0.88, step);
    } else if (air && sp1 > 13.8 && nh > 0.22 && Math.abs(nTop) < 0.016) {
      // Deterministic vortex-shedding knuckleball sway on ferocious low-spin strikes
      const nx = -nvy / sp1;
      const ny = nvx / sp1;
      const flutter = Math.sin(nh * 4.2 + sp1 * 0.65) * clamp((sp1 - 13.8) / 7.5, 0, 1) * 0.022 * step;
      nvx += nx * flutter;
      nvy += ny * flutter;
    }

    // Gravity + vertical Magnus lift (positive nTop = topspin dip; negative nTop = backspin float)
    let bounced = 0;
    if (nh > 0 || nvh !== 0) {
      const grav = lowGrav ? 0.0052 : 0.0105;
      const magnusY = air ? nTop * clamp(sp1 / 14, 0, 1.2) * 0.045 : 0;
      nvh = nvh - (grav + magnusY) * step;
      nh = nh + nvh * step;
      nTop *= Math.pow(0.985, step);
      if (nh <= 0) {
        nh = 0;
        if (nvh < -0.055) {
          const hit = -nvh;
          bounced = hit;
          // Wet grass hydro-skids fast balls slightly forward; snow cushions impact; topspin drives snappy forward skip.
          const bounceK = isSnow ? 0.48 : clamp(0.60 + wet * 0.06 - Math.max(0, nTop) * 1.45, 0.45, 0.72);
          nvh = hit * bounceK;
          const wetSkip = wet > 0.25 && sp1 > 4.2 ? 1.0 + wet * 0.024 : 1.0;
          const slideK = isSnow ? 0.89 : clamp(0.946 + wet * 0.036 + Math.max(0, nTop) * 0.68, 0.90, 0.992) * wetSkip;
          nvx *= slideK;
          nvy *= slideK;
          // Spin bites into turf on bounce
          if (Math.abs(nSpin) > 0.001) {
            const bsp = Math.hypot(nvx, nvy) || 1;
            nvx += (-nvy / bsp) * nSpin * 5.2;
            nvy += (nvx / bsp) * nSpin * 5.2;
          }
          nTop *= 0.45;
        } else {
          nvh = 0;
          nTop = 0;
        }
      }
    }

    if (nh > 0.08) {
      const airFactor = clamp(0.0022 * Math.min(2.2, nh), 0, 0.006);
      nvx += (Number(windX) || 0) * airFactor * step;
      nvy += (Number(windY) || 0) * airFactor * step;
    }

    const res = out || { vx: 0, vy: 0, h: 0, vh: 0, spin: 0, topspin: 0, bounced: 0 };
    res.vx = nvx; res.vy = nvy; res.h = nh; res.vh = nvh;
    res.spin = nSpin; res.topspin = nTop; res.bounced = bounced;
    return res;
  }

  // First-touch control quality: directional alignment + skill cushion calm receptions, whereas sprinting or awkward-angle traps knock ahead.
  function computeFirstTouch(ballVx, ballVy, cowVx, cowVy, dirX, dirY, isSprinting, passStat, out) {
    const res = out || { vx: 0, vy: 0, knockDist: 0, cleanTrap: true };
    const relSpd = Math.hypot((ballVx || 0) - (cowVx || 0), (ballVy || 0) - (cowVy || 0));
    const ctrlSkill = clamp((Number(passStat) || 68) / 100, 0.35, 1.0);
    const dm = Math.hypot(dirX || 0, dirY || 0) || 1;
    const ux = (dirX || 0) / dm, uy = (dirY || 0) / dm;
    const bvLen = Math.hypot(ballVx || 0, ballVy || 0);
    const align = bvLen > 0.5 ? ((ballVx * ux + ballVy * uy) / bvLen) : 1;
    const mismatch = clamp((1 - align) * 0.5, 0, 1);
    if (isSprinting && relSpd > 3.2) {
      const knock = clamp((relSpd - 2.4) * (0.31 - ctrlSkill * 0.09) * (1 + mismatch * 0.24), 0.85, 3.6);
      res.vx = (cowVx || 0) + ux * knock;
      res.vy = (cowVy || 0) + uy * knock;
      res.knockDist = knock;
      res.cleanTrap = false;
    } else if (relSpd > 8.5) {
      const cushion = clamp((relSpd - 8.5) * (0.26 - ctrlSkill * 0.12) * (1 + mismatch * 0.28), 0.22, 2.35);
      res.vx = (cowVx || 0) + ux * cushion;
      res.vy = (cowVy || 0) + uy * cushion;
      res.knockDist = cushion;
      res.cleanTrap = false;
    } else {
      const trapCarry = 0.82 + ctrlSkill * 0.06;
      res.vx = (cowVx || 0) * trapCarry;
      res.vy = (cowVy || 0) * trapCarry;
      res.knockDist = 0;
      res.cleanTrap = true;
    }
    return res;
  }

  // EA FC 27 shoulder-to-shoulder & shield leverage duel resolver (zero-allocation).
  function resolveBodyDuel(avx, avy, ma, bvx, bvy, mb, nx, ny, shieldingA, shieldingB, out) {
    const res = out || { impAx: 0, impAy: 0, impBx: 0, impBy: 0, stumbleA: 0, stumbleB: 0, impact: 0 };
    const rvx = (bvx || 0) - (avx || 0);
    const rvy = (bvy || 0) - (avy || 0);
    const vn = rvx * nx + rvy * ny;
    const relSpd = Math.hypot(rvx, rvy);
    const effMa = Math.max(0.4, Number(ma) || 1) * (shieldingA ? 1.32 : 1.0);
    const effMb = Math.max(0.4, Number(mb) || 1) * (shieldingB ? 1.32 : 1.0);
    const invSum = 1 / (effMa + effMb);
    const restitution = (shieldingA || shieldingB) ? 0.34 : 0.24;
    const imp = vn < 0 ? -(1 + restitution) * vn : 0;
    res.impAx = -imp * effMb * invSum * nx;
    res.impAy = -imp * effMb * invSum * ny;
    res.impBx = imp * effMa * invSum * nx;
    res.impBy = imp * effMa * invSum * ny;
    const approach = -vn;
    const impact = approach > 1.15 ? clamp((approach - 1.15) / 3.4, 0.16, 0.92)
      : (relSpd > 2.55 && approach > 0.35 ? clamp((relSpd - 2.3) / 6.0, 0.12, 0.32) : 0);
    res.impact = impact;
    const ratioA = effMb * invSum;
    const ratioB = effMa * invSum;
    res.stumbleA = impact > 0.34 ? clamp(impact * ratioA * 1.9, 0, 1) : 0;
    res.stumbleB = impact > 0.34 ? clamp(impact * ratioB * 1.9, 0, 1) : 0;
    return res;
  }

  // EA FC 27 aerial chest cushion vs header deflection.
  function computeAerialDeflection(bvx, bvy, bvh, bh, cvx, cvy, fx, fy, isHeader, phyStat, out) {
    const res = out || { vx: 0, vy: 0, vh: 0, h: 0, mode: 'chest' };
    const fm = Math.hypot(fx || 0, fy || 0) || 1;
    const ux = (fx || 1) / fm, uy = (fy || 0) / fm;
    const skill = clamp((Number(phyStat) || 70) / 100, 0.35, 1.0);
    const height = Math.max(0, Number(bh) || 0);
    if (isHeader) {
      const inSpd = Math.hypot(bvx || 0, bvy || 0);
      const headPow = clamp(5.2 + inSpd * 0.42 + skill * 3.4, 5.5, 13.8);
      res.vx = ux * headPow + (cvx || 0) * 0.55;
      res.vy = uy * headPow + (cvy || 0) * 0.55;
      res.vh = clamp(0.06 + (1 - skill * 0.35) * 0.08, 0.05, 0.15);
      res.h = Math.max(0.88, height * 0.92);
      res.mode = 'header';
    } else {
      // Chest cushion drops ball smoothly ahead of stride
      const dropSpd = clamp(1.1 + skill * 0.7, 1.0, 2.2);
      res.vx = (cvx || 0) * 0.85 + ux * dropSpd + (bvx || 0) * 0.12;
      res.vy = (cvy || 0) * 0.85 + uy * dropSpd + (bvy || 0) * 0.12;
      res.vh = Math.min(Number(bvh) || 0, 0.015);
      res.h = Math.max(0.06, height * 0.44);
      res.mode = 'chest';
    }
    return res;
  }

  // Metallic post restitution with tangential spin bite on grazing shots.
  function deflectOffCylindricalPost(bvx, bvy, curve, nx, ny, out) {
    const res = out || { vx: 0, vy: 0, curve: 0, hitSpeed: 0 };
    const vn = (bvx || 0) * nx + (bvy || 0) * ny;
    if (vn >= 0) {
      res.vx = bvx || 0; res.vy = bvy || 0; res.curve = curve || 0;
      res.hitSpeed = Math.hypot(res.vx, res.vy);
      return res;
    }
    const tx = -ny, ty = nx;
    const vt = (bvx || 0) * tx + (bvy || 0) * ty;
    const rest = 0.78;
    const rvx = (bvx || 0) - (1 + rest) * vn * nx + clamp(vt * 0.08, -0.8, 0.8) * tx;
    const rvy = (bvy || 0) - (1 + rest) * vn * ny + clamp(vt * 0.08, -0.8, 0.8) * ty;
    res.vx = rvx;
    res.vy = rvy;
    res.curve = clamp((curve || 0) * 0.6 + vt * 0.0028, -0.075, 0.075);
    res.hitSpeed = Math.hypot(rvx, rvy);
    return res;
  }

  global.CowballPhysicsV47 = Object.freeze({
    moveVelocity,
    moveVelocitySurface,
    shotLift,
    chipLift,
    isGoalHeightClear,
    touchesCrossbar,
    dampAlpha,
    dribbleBallTarget,
    stepRealisticDribble,
    applyBallSpin,
    applyWeatherWind,
    stepBallDynamics,
    computeFirstTouch,
    resolveBodyDuel,
    computeAerialDeflection,
    deflectOffCylindricalPost,
    timedShotBonus,
    shotExpectedGoals,
    computeDirectionalShadowRig,
    computeQuadrupedGait,
    computeRagdollPose,
  });
})(window);


