/* Cowball v47 physics helpers */
(function (global) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), TAU = Math.PI * 2;
  const wrapAngle = a => { let r = (a + Math.PI) % TAU; if (r < 0) r += TAU; return r - Math.PI; };
  const shotLift = c => clamp(0.03 + clamp(+c || 0, 0, 1) * 0.175, 0.03, 0.205);
  const isGoalHeightClear = (h, br, sc) => { const r = Math.max(0, +br || 0.3); return (+h || 0) + r * (Number.isFinite(sc) ? sc : 0.92) + r < 2.31; };
  const touchesCrossbar = (h, br, sc) => { const r = Math.max(0, +br || 0.3); return Math.abs((+h || 0) + r * (Number.isFinite(sc) ? sc : 0.92) - 2.4) <= r + 0.09; };
  const dampAlpha = (rate, dt) => 1 - Math.pow(1 - clamp(+rate || 0.1, 1e-4, 0.9999), clamp(+dt || 1, 0.01, 4));
  const dribbleBallTarget = (cx, cy, ix, iy, reach, out) => { const m = Math.hypot(ix, iy), r = Math.max(1, +reach || 26), res = out || { x: 0, y: 0 }; res.x = m > 0.001 ? cx + (ix / m) * r : cx; res.y = m > 0.001 ? cy + (iy / m) * r : cy; return res; };
  const chipLift = d => clamp(0.115 + clamp(1 - Math.max(0, +d || 0) / 220, 0, 1) * 0.085, 0.115, 0.20);
  const timedShotBonus = ch => { const c = clamp(+ch || 0, 0, 1); return c >= 0.72 && c <= 0.88 ? { tier: 'perfect', powerMul: 1.12, curlMul: 1.25, spread: 0 } : c > 0.96 ? { tier: 'over', powerMul: 1.03, curlMul: 0.9, spread: 0.08 } : { tier: 'normal', powerMul: 1, curlMul: 1, spread: 0 }; };
  const shotExpectedGoals = (d, ang, open) => { const b = clamp(0.03 + 0.62 * Math.exp(-Math.max(0, +d || 0) / 185) * Math.max(0.15, Math.cos(clamp(Math.abs(+ang || 0), 0, 1.57) * 0.72)), 0.02, 0.82); return clamp(open ? b * 1.28 : b, 0.02, 0.92); };

  function computeDirectionalShadowRig(sunDir, halfW, halfD, scale, out) {
    const s = clamp(+scale || 1, 0.65, 2.5), hw = (Number.isFinite(halfW) ? Math.max(8, halfW) : 19) * s + 2.6 * s, hd = (Number.isFinite(halfD) ? Math.max(6, halfD) : 10.75) * s + 2.6 * s;
    const dxR = sunDir && Number.isFinite(sunDir[0]) ? sunDir[0] : -0.56, dyR = Math.max(0.42, sunDir && Number.isFinite(sunDir[1]) ? sunDir[1] : 0.64), dzR = sunDir && Number.isFinite(sunDir[2]) ? sunDir[2] : -0.52;
    const dLen = Math.hypot(dxR, dyR, dzR) || 1, zx = dxR / dLen, zy = dyR / dLen, zz = dzR / dLen, dist = 56 * s, lpx = zx * dist, lpy = zy * dist, lpz = zz * dist;
    let rx = zz, rz = -zx, rLen = Math.hypot(rx, rz); if (rLen < 1e-4) { rx = 1; rz = 0; rLen = 1; }
    const xx = rx / rLen, xz = rz / rLen, yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let ix = 0; ix < 2; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) {
      const vx = (ix ? hw : -hw) - lpx, vy = (iy ? 3.8 : -0.5) - lpy, vz = (iz ? hd : -hd) - lpz;
      const lx = vx * xx + vz * xz, ly = vx * yx + vy * yy + vz * yz, depth = -(vx * zx + vy * zy + vz * zz);
      if (lx < minX) minX = lx; if (lx > maxX) maxX = lx; if (ly < minY) minY = ly; if (ly > maxY) maxY = ly; if (depth < minZ) minZ = depth; if (depth > maxZ) maxZ = depth;
    }
    const pad = 1.2 * s, res = out || { lightPos: [0, 0, 0], left: 0, right: 0, top: 0, bottom: 0, near: 4, far: 100 };
    res.lightPos[0] = lpx; res.lightPos[1] = lpy; res.lightPos[2] = lpz;
    res.left = minX - pad; res.right = maxX + pad; res.bottom = minY - pad; res.top = maxY + pad; res.near = Math.max(4, minZ - 2.5); res.far = maxZ + 3.5;
    return res;
  }

  function stepRealisticDribble(st, dt, out) {
    const step = clamp(+dt || 1, 0.05, 3), reach = Math.max(10, +st.reach || 26), ix = +st.inputX || 0, iy = +st.inputY || 0, inMag = Math.hypot(ix, iy);
    const cowAng = +st.cowAng || 0, faceX = Math.cos(cowAng), faceY = -Math.sin(cowAng), inDirX = inMag > 0.01 ? ix / inMag : faceX, inDirY = inMag > 0.01 ? iy / inMag : faceY;
    const sharpTurnInput = clamp(inMag > 0.2 ? 0.48 : 0.34, 0.34, 0.52);
    let aimX = faceX * (1 - sharpTurnInput) + inDirX * sharpTurnInput, aimY = faceY * (1 - sharpTurnInput) + inDirY * sharpTurnInput;
    const aimLen = Math.hypot(aimX, aimY); if (aimLen < 0.05) { aimX = -faceY; aimY = faceX; } else { aimX /= aimLen; aimY /= aimLen; }
    const relX = st.ballX - st.cowX, relY = st.ballY - st.cowY, curDist = Math.hypot(relX, relY), curAng = curDist > 1 ? Math.atan2(relY, relX) : Math.atan2(faceY, faceX);
    let angDiff = wrapAngle(Math.atan2(aimY, aimX) - curAng); const inputDelta = wrapAngle(Math.atan2(inDirY, inDirX) - curAng);
    if (Math.abs(angDiff) > 2.85) angDiff = (inputDelta >= 0 ? 1 : -1) * Math.abs(angDiff);
    const cowSpd = Math.hypot(st.cowVx || 0, st.cowVy || 0), sprinting = !!st.sprinting && cowSpd > 1.75, sp = (+st.phase || 0) * 2;
    const strideTap = cowSpd > 0.32 ? Math.max(0, Math.sin(sp)) * 2.55 * clamp(cowSpd / 2.2, 0, 1) : 0;
    const wetSlip = clamp(+st.wetness || 0, 0, 1), sharpCut = inMag > 0.2 && Math.abs(inputDelta) > 1.25 && cowSpd > 1.35;
    const sprintKnock = (sprinting && !sharpCut) ? Math.max(0, Math.sin(sp + 0.35)) * (4.1 + wetSlip * 0.65) : 0;
    const desiredRadius = reach * (sharpCut ? 0.94 : 1) + strideTap + sprintKnock, orbitAlpha = dampAlpha((sharpCut || Math.abs(angDiff) > 1.15) ? 0.30 : 0.48, step);
    const nextAng = curAng + angDiff * orbitAlpha, nextRad = curDist > 2 ? curDist + (desiredRadius - curDist) * dampAlpha(0.36, step) : desiredRadius, effR = Math.max(reach * 0.86, nextRad);
    const arcX = st.cowX + Math.cos(nextAng) * effR, arcY = st.cowY + Math.sin(nextAng) * effR;
    const blend = sharpCut ? clamp((0.24 + wetSlip * 0.08) * clamp(cowSpd / 2.4, 0, 1), 0, 0.32) : 0.06;
    const nx = arcX * (1 - blend) + (st.ballX + (+st.ballVx || 0) * step) * blend, ny = arcY * (1 - blend) + (st.ballY + (+st.ballVy || 0) * step) * blend;
    const res = out || { x: 0, y: 0, vx: 0, vy: 0, sharpCut: false };
    res.x = nx; res.y = ny; res.vx = clamp((nx - st.ballX) / step, -12, 12); res.vy = clamp((ny - st.ballY) / step, -12, 12); res.sharpCut = sharpCut; return res;
  }

  function computeQuadrupedGait(phase, gait, isFront, isLeft, kickAmt, kickKind, out) {
    const g = clamp(+gait || 0, 0, 1), k = clamp(+kickAmt || 0, 0, 1.5);
    // Smooth 4-beat walk -> crisp diagonal trot -> athletic bounding gallop
    const gallopMix = clamp((g - 0.46) / 0.46, 0, 1);
    const gallopSmooth = gallopMix * gallopMix * (3 - 2 * gallopMix);
    const diagOff = (isFront === isLeft) ? 0 : Math.PI;
    const walkOff = isFront ? (isLeft ? 0 : Math.PI) : (isLeft ? Math.PI * 1.48 : Math.PI * 0.48);
    const gallopOff = (isFront ? 0.0 : Math.PI * 0.90) + (isLeft ? 0.0 : 0.30);
    const walkToTrot = clamp(g / 0.36, 0, 1);
    const baseOff = diagOff * walkToTrot + walkOff * (1 - walkToTrot);
    const a = (+phase || 0) + baseOff * (1 - gallopSmooth) + gallopOff * gallopSmooth;
    const s = Math.sin(a), c = Math.cos(a);
    // Slightly punchier athletic stride reach on sprint while staying grounded
    const frontAmp = 0.40 + 0.44 * g;
    const hindAmp = 0.44 + 0.48 * g + 0.14 * gallopSmooth;
    const amp = g * (isFront ? frontAmp : hindAmp);
    let rotZ = s * amp + (isFront ? 0.075 * gallopSmooth : -0.105 * gallopSmooth) * Math.max(0, s);
    // Smooth knee tuck on swing + controlled extension just before hoof strike
    const swing = c > 0 ? Math.pow(c, 0.78) * (1 - 0.14 * Math.max(0, s)) : 0;
    const stance = c <= 0 ? -c : 0;
    let kneeRot = isFront
      ? -(0.04 * g * stance + (0.32 + 0.90 * g) * swing)
      : (0.05 * g * stance + (0.26 + 0.70 * g) * swing - 0.13 * gallopSmooth * stance);
    let hoofPitch = -rotZ * 0.48 - kneeRot * 0.40 + (c > 0 ? -0.24 * swing * g : 0.06 * stance * g);
    // Keep hip socket snug inside torso and cleats flush with turf during push-off
    const posY = 0.700 - stance * 0.011 * g;
    let planted = g > 0.10 && c <= 0;
    if (k > 0.01) {
      const kSwing = kickKind === 'pass' ? 0.52 : kickKind === 'touch' ? 0.50 : kickKind === 'shot' ? 1.36 : 1.04;
      rotZ += k * kSwing;
      kneeRot += isFront ? k * 0.34 : -k * 0.28;
      hoofPitch -= k * 0.32;
      planted = false;
    }
    const res = out || { rotZ: 0, kneeRot: 0, posY: 0.700, hoofPitch: 0, planted: false };
    res.rotZ = rotZ; res.kneeRot = kneeRot; res.posY = posY; res.hoofPitch = hoofPitch; res.planted = planted; return res;
  }

  function computeRagdollPose(ragT, ragMax, ragDirX, ragDirZ, out) {
    const res = out || { active: false, roll: 0, pitch: 0, heightOffset: 0, legSplay: 0, headFlop: 0 }, t = Math.max(0, +ragT || 0), maxT = Math.max(1, +ragMax || 26);
    if (t <= 0.01) { res.active = false; res.roll = res.pitch = res.heightOffset = res.legSplay = res.headFlop = 0; return res; }
    const elapsed = clamp(1 - t / maxT, 0, 1);
    const fall = elapsed < 0.28 ? ((k => k * k * (3 - 2 * k))(elapsed / 0.28)) : elapsed < 0.64 ? 1 - Math.sin((elapsed - 0.28) / 0.36 * Math.PI) * 0.08 : ((k => k * k * (3 - 2 * k))(1 - (elapsed - 0.64) / 0.36));
    const bounce = elapsed < 0.55 ? Math.abs(Math.sin(elapsed * 16)) * 0.03 * (1 - elapsed) : 0;
    res.active = true; res.roll = ((+ragDirZ || 0) >= 0 ? 1 : -1) * 1.24 * fall; res.pitch = clamp((+ragDirX || 0) * 0.42, -0.52, 0.52) * fall;
    res.heightOffset = 0.18 * fall + bounce; res.legSplay = (0.58 + Math.sin(elapsed * 22) * 0.18) * fall; res.headFlop = -0.48 * fall; return res;
  }

  function moveVelocitySurface(vx, vy, tx, ty, surface, dt, out) {
    dt = clamp(+dt || 1, 0.1, 3); const surf = surface || {}, wet = clamp(+surf.wetness || 0, 0, 1), snow = !!surf.snow, agile = !!surf.agile, jockey = !!surf.jockey;
    const spd = Math.hypot(vx, vy), tSpd = Math.hypot(tx, ty), res = out || { vx: 0, vy: 0 };
    if (tSpd < 0.015) {
      const coast = (snow ? 0.19 : jockey ? 0.22 : agile ? 0.18 : 0.145) * (1 - wet * 0.28);
      const decay = (snow ? 0.885 : (agile || jockey ? 0.875 : 0.91)) + wet * 0.025, ns = Math.max(0, spd * Math.pow(decay, dt) - coast * dt);
      if (spd < 0.001 || ns <= 0.012) { res.vx = res.vy = 0; return res; }
      const sc = ns / spd; res.vx = vx * sc; res.vy = vy * sc; return res;
    }
    const tAng = Math.atan2(ty, tx), cAng = spd > 0.08 ? Math.atan2(vy, vx) : tAng, delta = wrapAngle(tAng - cAng), normS = clamp(spd / 2.35, 0, 1), absD = Math.abs(delta);
    const turnR = (0.13 + (1 - normS) * 0.165) * (snow ? 0.84 : 1 - wet * 0.16) * (agile ? 1.44 : jockey ? 1.30 : 1.04);
    const nAng = spd > 0.08 ? cAng + clamp(delta, -turnR * dt, turnR * dt) : tAng;
    const desS = tSpd * (absD > 1.85 ? (agile ? 0.70 : jockey ? 0.74 : 0.48) : absD > 1.1 ? (agile ? 0.86 : jockey ? 0.88 : 0.71) : 1) * (snow ? 0.93 : 1);
    const accR = (desS >= spd ? (0.152 + (1 - normS) * 0.098) : (absD > 1.4 ? 0.27 : 0.185)) * (snow ? 0.88 : 1 - wet * 0.085) * (agile ? 1.32 : jockey ? 1.22 : 1.04);
    const nSpd = spd + clamp(desS - spd, -accR * dt, accR * dt), carry = clamp(((agile ? 0.065 : jockey ? 0.088 : 0.128) + wet * 0.085) * normS * Math.sin(absD), 0, 0.28), inv = 1 - carry;
    res.vx = vx * carry + Math.cos(nAng) * nSpd * inv; res.vy = vy * carry + Math.sin(nAng) * nSpd * inv; return res;
  }

  function stepBallDynamics(vx, vy, h, vh, spin, topspin, windX, windY, weather, wetness, lowGrav, dt, out) {
    const step = clamp(+dt || 1, 0.05, 3);
    let nvx = +vx || 0, nvy = +vy || 0, nh = Math.max(0, +h || 0), nvh = +vh || 0;
    let nSpin = clamp(+spin || 0, -0.095, 0.095), nTop = clamp(+topspin || 0, -0.055, 0.055);
    const wet = clamp(+wetness || (weather === 'rain' ? 0.9 : 0), 0, 1);
    const isSnow = weather === 'snow';
    const air = nh > 0.025;
    const sp0 = Math.hypot(nvx, nvy);

    // Quadratic aerodynamic drag in air vs sliding/rolling turf resistance on ground
    if (sp0 > 0.0001) {
      if (air) {
        const drag = 0.0020 + clamp(sp0 * 0.00046 + sp0 * sp0 * 0.000012, 0, 0.0115);
        const ns = sp0 * Math.pow(1 - drag, step);
        const k = ns / sp0; nvx *= k; nvy *= k;
      } else {
        // Higher rolling resistance in snow, faster skip on wet turf, quadratic skid decay at high speed
        const baseDrag = isSnow ? 0.0142 : 0.0074 * (1 - wet * 0.40);
        const quadDrag = isSnow ? 0.00058 : clamp(sp0 * 0.00038, 0, 0.0052);
        const rollDecel = isSnow ? 0.0125 : 0.0080 * (1 - wet * 0.46);
        const ns = Math.max(0, sp0 * Math.pow(1 - (baseDrag + quadDrag), step) - rollDecel * step);
        const k = ns / sp0; nvx *= k; nvy *= k;
      }
    }

    // Perpendicular Magnus curl (cache ovx/ovy so force is strictly orthogonal to velocity!)
    const sp1 = Math.hypot(nvx, nvy);
    if (Math.abs(nSpin) > 0.0001 && sp1 > 0.30) {
      const airGain = air ? (0.92 + clamp(1 - sp1 / 24, 0, 0.34)) : 0.58;
      const mag = nSpin * clamp(sp1 / 8.5, 0.22, 1.48) * airGain * step;
      const ovx = nvx, ovy = nvy, invSp1 = 1 / sp1;
      nvx += -ovy * invSp1 * mag;
      nvy += ovx * invSp1 * mag;
      nSpin *= Math.pow(air ? 0.992 : 0.976, step);
    } else if (Math.abs(nSpin) > 0.0001) {
      nSpin *= Math.pow(0.88, step);
    } else if (air && sp1 > 13.6 && nh > 0.22 && Math.abs(nTop) < 0.015) {
      // Subtle orthogonal knuckle-ball flutter on high-speed low-spin strikes
      const fl = Math.sin(nh * 4.2 + sp1 * 0.65) * clamp((sp1 - 13.6) / 7.5, 0, 1) * 0.020 * step;
      const ovx = nvx, ovy = nvy, invSp1 = 1 / sp1;
      nvx += -ovy * invSp1 * fl;
      nvy += ovx * invSp1 * fl;
    }

    // Vertical integration with topspin dip / backspin float and realistic bounce spin transfer
    let bounced = 0;
    if (nh > 0 || nvh !== 0) {
      const grav = lowGrav ? 0.0052 : 0.0108;
      const topLift = air ? nTop * clamp(sp1 / 13.5, 0, 1.28) * 0.048 : 0;
      nvh -= (grav + topLift) * step;
      nh += nvh * step;
      nTop *= Math.pow(0.986, step);
      if (nh <= 0) {
        nh = 0;
        if (nvh < -0.052) {
          bounced = -nvh;
          // Topspin yields a lower, faster skipping bounce; backspin checks up slightly higher and slows forward speed
          const rest = isSnow ? 0.46 : clamp(0.60 + wet * 0.06 - nTop * 1.35, 0.44, 0.74);
          nvh = bounced * rest;
          const slideK = isSnow
            ? 0.88
            : clamp(0.942 + wet * 0.038 + nTop * 1.15, 0.82, 1.02) * (wet > 0.25 && sp1 > 4.2 ? 1 + wet * 0.022 : 1);
          nvx *= slideK;
          nvy *= slideK;
          // Side-spin kick on bounce (strictly orthogonal using cached ovx/ovy)
          if (Math.abs(nSpin) > 0.001) {
            const bsp = Math.hypot(nvx, nvy);
            if (bsp > 0.15) {
              const ovx = nvx, ovy = nvy, invBsp = 1 / bsp;
              const kick = nSpin * (isSnow ? 3.2 : 5.4);
              nvx += -ovy * invBsp * kick;
              nvy += ovx * invBsp * kick;
            }
            nSpin *= 0.78;
          }
          nTop *= 0.42;
        } else {
          nvh = 0;
          nTop = 0;
        }
      }
    }

    // Wind drift scaled smoothly by altitude
    if (nh > 0.08) {
      const af = clamp(0.0022 * Math.min(2.2, nh), 0, 0.006);
      nvx += (+windX || 0) * af * step;
      nvy += (+windY || 0) * af * step;
    }

    const res = out || { vx: 0, vy: 0, h: 0, vh: 0, spin: 0, topspin: 0, bounced: 0 };
    res.vx = nvx; res.vy = nvy; res.h = nh; res.vh = nvh; res.spin = nSpin; res.topspin = nTop; res.bounced = bounced;
    return res;
  }

  function computeFirstTouch(bvx, bvy, cvx, cvy, dx, dy, sprint, passStat, out) {
    const res = out || { vx: 0, vy: 0, knockDist: 0, cleanTrap: true }, rel = Math.hypot((bvx || 0) - (cvx || 0), (bvy || 0) - (cvy || 0)), sk = clamp((+passStat || 68) / 100, 0.35, 1);
    const dm = Math.hypot(dx || 0, dy || 0) || 1, ux = (dx || 0) / dm, uy = (dy || 0) / dm, bvL = Math.hypot(bvx || 0, bvy || 0);
    const mm = clamp((1 - (bvL > 0.5 ? (bvx * ux + bvy * uy) / bvL : 1)) * 0.5, 0, 1);
    if (sprint && rel > 3.2) { const k = clamp((rel - 2.4) * (0.31 - sk * 0.09) * (1 + mm * 0.24), 0.85, 3.6); res.vx = (cvx || 0) + ux * k; res.vy = (cvy || 0) + uy * k; res.knockDist = k; res.cleanTrap = false; }
    else if (rel > 8.5) { const c = clamp((rel - 8.5) * (0.26 - sk * 0.12) * (1 + mm * 0.28), 0.22, 2.35); res.vx = (cvx || 0) + ux * c; res.vy = (cvy || 0) + uy * c; res.knockDist = c; res.cleanTrap = false; }
    else { const c = 0.82 + sk * 0.06; res.vx = (cvx || 0) * c; res.vy = (cvy || 0) * c; res.knockDist = 0; res.cleanTrap = true; }
    return res;
  }

  function resolveBodyDuel(avx, avy, ma, bvx, bvy, mb, nx, ny, shA, shB, out) {
    const res = out || { impAx: 0, impAy: 0, impBx: 0, impBy: 0, stumbleA: 0, stumbleB: 0, impact: 0 }, rvx = (bvx || 0) - (avx || 0), rvy = (bvy || 0) - (avy || 0), vn = rvx * nx + rvy * ny, rel = Math.hypot(rvx, rvy);
    const eA = Math.max(0.4, +ma || 1) * (shA ? 1.32 : 1), eB = Math.max(0.4, +mb || 1) * (shB ? 1.32 : 1), inv = 1 / (eA + eB), imp = vn < 0 ? -(1 + (shA || shB ? 0.34 : 0.24)) * vn : 0;
    res.impAx = -imp * eB * inv * nx; res.impAy = -imp * eB * inv * ny; res.impBx = imp * eA * inv * nx; res.impBy = imp * eA * inv * ny;
    const impact = -vn > 1.15 ? clamp((-vn - 1.15) / 3.4, 0.16, 0.92) : (rel > 2.55 && -vn > 0.35 ? clamp((rel - 2.3) / 6, 0.12, 0.32) : 0);
    res.impact = impact; res.stumbleA = impact > 0.34 ? clamp(impact * eB * inv * 1.9, 0, 1) : 0; res.stumbleB = impact > 0.34 ? clamp(impact * eA * inv * 1.9, 0, 1) : 0; return res;
  }

  function computeAerialDeflection(bvx, bvy, bvh, bh, cvx, cvy, fx, fy, isH, phyStat, out) {
    const res = out || { vx: 0, vy: 0, vh: 0, h: 0, mode: 'chest' }, fm = Math.hypot(fx || 0, fy || 0) || 1, ux = (fx || 1) / fm, uy = (fy || 0) / fm, sk = clamp((+phyStat || 70) / 100, 0.35, 1), h = Math.max(0, +bh || 0);
    if (isH) {
      const p = clamp(5.2 + Math.hypot(bvx || 0, bvy || 0) * 0.42 + sk * 3.4, 5.5, 13.8);
      res.vx = ux * p + (cvx || 0) * 0.55; res.vy = uy * p + (cvy || 0) * 0.55; res.vh = clamp(0.06 + (1 - sk * 0.35) * 0.08, 0.05, 0.15); res.h = Math.max(0.88, h * 0.92); res.mode = 'header';
    } else {
      const d = clamp(1.1 + sk * 0.7, 1, 2.2);
      res.vx = (cvx || 0) * 0.85 + ux * d + (bvx || 0) * 0.12; res.vy = (cvy || 0) * 0.85 + uy * d + (bvy || 0) * 0.12; res.vh = Math.min(+bvh || 0, 0.015); res.h = Math.max(0.06, h * 0.44); res.mode = 'chest';
    }
    return res;
  }

  function deflectOffCylindricalPost(bvx, bvy, curve, nx, ny, out) {
    const res = out || { vx: 0, vy: 0, curve: 0, hitSpeed: 0 }, vn = (bvx || 0) * nx + (bvy || 0) * ny;
    if (vn >= 0) { res.vx = bvx || 0; res.vy = bvy || 0; res.curve = curve || 0; res.hitSpeed = Math.hypot(res.vx, res.vy); return res; }
    const tx = -ny, ty = nx, vt = (bvx || 0) * tx + (bvy || 0) * ty, rvx = (bvx || 0) - 1.78 * vn * nx + clamp(vt * 0.08, -0.8, 0.8) * tx, rvy = (bvy || 0) - 1.78 * vn * ny + clamp(vt * 0.08, -0.8, 0.8) * ty;
    res.vx = rvx; res.vy = rvy; res.curve = clamp((curve || 0) * 0.6 + vt * 0.0028, -0.075, 0.075); res.hitSpeed = Math.hypot(rvx, rvy); return res;
  }

  global.CowballPhysicsV47 = Object.freeze({
    moveVelocitySurface, shotLift, chipLift, isGoalHeightClear, touchesCrossbar, dampAlpha, dribbleBallTarget,
    stepRealisticDribble, stepBallDynamics, computeFirstTouch, resolveBodyDuel, computeAerialDeflection,
    deflectOffCylindricalPost, timedShotBonus, shotExpectedGoals, computeDirectionalShadowRig, computeQuadrupedGait, computeRagdollPose
  });
})(window);
