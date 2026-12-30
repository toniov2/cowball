// ================== Звук (процедурный движок) ==================
const Audio_ = (() => {
  let ctx = null, master, comp, busM, busS, busC, verbIn, brown, white, crowdGain;
  let crowdBase = 0, crowdTarget = 0, swellT = 0, mus = null, musTimer = null;
  const vol = k => clamp((settings[k] || 0) / 100, 0, 1);

  function makeBrown(sec) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = (last + 0.02 * (_fxRandV72() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  function makeWhite(sec) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = _fxRandV72() * 2 - 1;
    return b;
  }
  function makeIR(sec, decay) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (_fxRandV72() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  
let busMDelayIn = null;
function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ctx.createGain(); master.connect(comp); comp.connect(ctx.destination);
    busM = ctx.createGain(); busS = ctx.createGain(); busC = ctx.createGain();
    busM.connect(master); busS.connect(master); busC.connect(master);
    busMDelayIn = ctx.createGain(); busMDelayIn.gain.value = 0.22;
    if (ctx.createDelay && ctx.createStereoPanner) {
      const dL = ctx.createDelay(1.0), dR = ctx.createDelay(1.0), fbL = ctx.createGain(), fbR = ctx.createGain(), lpD = ctx.createBiquadFilter(), panL = ctx.createStereoPanner(), panR = ctx.createStereoPanner();
      dL.delayTime.value = 0.24; dR.delayTime.value = 0.36; fbL.gain.value = 0.34; fbR.gain.value = 0.28; lpD.type = 'lowpass'; lpD.frequency.value = 2600;
      panL.pan.value = -0.55; panR.pan.value = 0.55;
      busMDelayIn.connect(lpD); lpD.connect(dL); lpD.connect(dR);
      dL.connect(fbL); fbL.connect(dR); dR.connect(fbR); fbR.connect(dL);
      dL.connect(panL); dR.connect(panR); panL.connect(busM); panR.connect(busM);
    }
    const conv = ctx.createConvolver(); conv.buffer = makeIR(1.6, 2.6);
    verbIn = ctx.createGain(); verbIn.gain.value = 0.25; verbIn.connect(conv); conv.connect(master);
    brown = makeBrown(3); white = makeWhite(1);
    startCrowd(); applyVolumes();
  }
  function applyVolumes() {
    if (!ctx) return; const t = ctx.currentTime;
    master.gain.setTargetAtTime(Math.pow(vol('vMaster'), 1.4), t, 0.05);
    busM.gain.setTargetAtTime(vol('vMusic') * 0.9 * (settings.musicEnabled ? 1 : 0), t, 0.05);
    busS.gain.setTargetAtTime(vol('vSfx'), t, 0.05);
    busC.gain.setTargetAtTime(vol('vCrowd'), t, 0.05);
  }
  function startCrowd() {
    const src = ctx.createBufferSource(); src.buffer = brown; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.35;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    crowdGain = ctx.createGain(); crowdGain.gain.value = 0;
    src.connect(bp); bp.connect(lp); lp.connect(crowdGain); crowdGain.connect(busC); crowdGain.connect(verbIn);
    src.start();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.23; const lg = ctx.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(crowdGain.gain); lfo.start();
    if (!window.__cbCrowdTimer) {
      let lastCrowdTarget = -1;
      window.__cbCrowdTimer = setInterval(() => {
        if (crowdGain && ctx && Math.abs(crowdTarget - lastCrowdTarget) >= 0.002) {
          lastCrowdTarget = crowdTarget;
          crowdGain.gain.setTargetAtTime(crowdTarget, ctx.currentTime, 0.4);
        }
      }, 250);
    }
  }
  // level 0..1 — «накал» на трибунах; 0 — тишина (меню)
  function crowd(level) { crowdBase = level <= 0 ? 0 : 0.03 + 0.17 * level; if (Date.now() > swellT) crowdTarget = crowdBase; }
  let swellTimer = 0;
  function swell(a, dur) {
    crowdTarget = Math.max(crowdBase, a);
    swellT = Date.now() + dur * 1000;
    if (swellTimer) clearTimeout(swellTimer);
    swellTimer = setTimeout(() => { swellTimer = 0; if (Date.now() >= swellT - 20) crowdTarget = crowdBase; }, dur * 1000 + 40);
  }

  function route(node, pan, wet) {
    let n = node;
    if (pan !== undefined && pan !== 0 && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); n.connect(p); n = p; }
    n.connect(busS);
    if (wet) { const w = ctx.createGain(); w.gain.value = wet; n.connect(w); w.connect(verbIn); }
  }
  function tone(type, f0, f1, dur, v, pan, wet, delay, attack) {
    if (!ctx) return; const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (attack || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); route(g, pan, wet); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, v, f, q, type, pan, wet, delay) {
    if (!ctx) return; const t = ctx.currentTime + (delay || 0), s = ctx.createBufferSource(); s.buffer = white;
    const bp = ctx.createBiquadFilter(); bp.type = type || 'bandpass'; bp.frequency.value = f; bp.Q.value = q || 1;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp); bp.connect(g); route(g, pan, wet); s.start(t, _fxRandV72() * 0.4); s.stop(t + dur + 0.05);
  }
  const sfx = {
    kick(power, pan) { if (!ctx) return; power = power || 0.5; tone('sine', 170 + power * 70, 46, 0.14, 0.45 + 0.35 * power, pan, 0.12); noise(0.05, 0.22 + 0.2 * power, 1800, 0.8, 'bandpass', pan); },
    pass(power, pan) { if (!ctx) return; power = clamp(power || 0.45, 0.2, 1); tone('triangle', 235 + power * 65, 82, 0.095, 0.24 + power * 0.16, pan, 0.12); noise(0.035, 0.12 + power * 0.06, 1550, 1.25, 'bandpass', pan, 0.08, 0.012); },
    shot(power, pan) { if (!ctx) return; power = clamp(power || 0.7, 0.2, 1); tone('sine', 215 + power * 80, 42, 0.2, 0.44 + power * 0.28, pan, 0.2); noise(0.065, 0.2 + power * 0.16, 2250, 0.9, 'bandpass', pan, 0.18); tone('triangle', 760, 210, 0.13, 0.11 + power * 0.07, pan, 0.12, 0.018); },
    receive(pan) { if (!ctx) return; noise(0.035, 0.16, 980, 1.4, 'bandpass', pan, 0.12); tone('triangle', 165, 105, 0.07, 0.16, pan, 0.12); },
    footstep(pan, run) { if (!ctx) return; const k = clamp(run || 0.5, 0.2, 1); noise(0.045, 0.05 + k * 0.045, 240 + k * 180, 0.85, 'lowpass', pan, 0.04); tone('sine', 94 + k * 24, 52, 0.055, 0.055 + k * 0.035, pan, 0.025); },
    glove(pan) { if (!ctx) return; noise(0.075, 0.2, 490, 0.85, 'lowpass', pan, 0.16); tone('sine', 145, 68, 0.1, 0.15, pan, 0.1); },
    net(pan, speed) { if (!ctx) return; const k = clamp((speed || 4) / 18, 0.2, 1); noise(0.19, 0.07 + k * 0.09, 1650, 2.1, 'bandpass', pan, 0.3); tone('sine', 470 + k * 180, 225, 0.17, 0.06 + k * 0.08, pan, 0.3); },
    bodyHit(pan) { if (!ctx) return; noise(0.085, 0.12, 420, 0.75, 'lowpass', pan, 0.12); tone('sine', 120, 54, 0.11, 0.15, pan, 0.08); },
    coinToss() { if (!ctx) return; tone('sine', 1100, 1750, 0.07, 0.1, 0, 0.15); tone('triangle', 1550, 720, 0.17, 0.12, 0, 0.22, 0.075); tone('sine', 820, 1180, 0.08, 0.075, 0, 0.16, 0.19); },
    handshake() { if (!ctx) return; noise(0.06, 0.055, 750, 1.2, 'bandpass', 0, 0.08); tone('triangle', 280, 205, 0.08, 0.055, 0, 0.05, 0.035); },
    moo(len, pitch, v, pan) {
      if (!ctx) return; len = len || 0.6; pitch = pitch || 140; v = v || 0.2;
      const t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o2.type = 'square';
      o.frequency.setValueAtTime(pitch * 1.25, t); o.frequency.exponentialRampToValueAtTime(pitch * 0.7, t + len);
      o2.frequency.setValueAtTime(pitch * 0.63, t); o2.frequency.exponentialRampToValueAtTime(pitch * 0.35, t + len);
      f.type = 'lowpass'; f.frequency.value = 650; f.Q.value = 4;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); o2.connect(f); f.connect(g); route(g, pan, 0.2); o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
    },
    bzz(len, v, pan) {
      if (!ctx) return; len = len || 0.45; v = v || 0.16;
      const t = ctx.currentTime, o = ctx.createOscillator(), am = ctx.createOscillator(), amg = ctx.createGain(), g1 = ctx.createGain(), env = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(95, t + len);
      am.frequency.value = 42; amg.gain.value = 0.5; g1.gain.value = 0.5; am.connect(amg); amg.connect(g1.gain);
      env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(v, t + 0.04); env.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g1); g1.connect(env); route(env, pan, 0.15); o.start(t); am.start(t); o.stop(t + len + 0.05); am.stop(t + len + 0.05);
    },
    creature(kind, big, pan) { if (kind === 'beetle') this.bzz(big ? 0.9 : 0.4, big ? 0.22 : 0.14, pan); else this.moo(big ? 1.0 : 0.35, big ? 120 : 160, big ? 0.28 : 0.12, pan); },
    whistle(len) {
      if (!ctx) return; len = len || 0.45; const t = ctx.currentTime, g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.03); g.gain.setValueAtTime(0.11, t + Math.max(0.04, len - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 32; lg.gain.value = 55; lfo.connect(lg);
      [2480, 2560].forEach(fr => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr; lg.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + len + 0.02); });
      lfo.start(t); lfo.stop(t + len + 0.02); route(g, 0, 0.35);
    },
    horn() {
      if (!ctx) return; const t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.08); g.gain.setValueAtTime(0.16, t + 1.0); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      [110, 164.8, 220].forEach(fr => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + 1.55); });
      f.connect(g); route(g, 0, 0.4);
    },
    post(pan) { tone('sine', 920, 880, 0.55, 0.35, pan, 0.4); noise(0.2, 0.2, 3200, 4, 'bandpass', pan, 0.3); },
    save(pan) { noise(0.12, 0.35, 700, 1.2, 'bandpass', pan, 0.15); tone('sine', 120, 70, 0.12, 0.3, pan); },
    cross(pan) { noise(0.2, 0.12, 1250, 0.75, 'bandpass', pan, 0.25); tone('triangle', 380, 760, 0.22, 0.12, pan, 0.18); },
    bounce(pan, impact) { const v = clamp(impact || 0.35, 0.12, 0.55); tone('triangle', 190 + v * 110, 72, 0.12, 0.12 + v * 0.24, pan, 0.08); },
    tackle(pan) { noise(0.075, 0.22, 950, 1.1, 'bandpass', pan, 0.08); tone('sine', 125, 62, 0.11, 0.18, pan); },
    goal(pan) { [523, 659, 784].forEach((f, i) => tone('triangle', f, f * 1.01, 0.48, 0.13, pan, 0.24, i * 0.11)); },
    pick() { [660, 880, 1320].forEach((f, i) => tone('triangle', f, f, 0.18, 0.18, 0, 0.3, i * 0.07)); },
    bell() { [800, 1500, 2230].forEach((f, i) => tone('sine', f, f * 0.998, 1.3, 0.16 / (i + 1), 0, 0.5)); },
    ui() { tone('triangle', 560, 700, 0.07, 0.12); },
    back() { tone('triangle', 420, 330, 0.08, 0.1); },
    beep(final) { tone('sine', final ? 880 : 440, final ? 880 : 440, final ? 0.35 : 0.14, 0.18); },
    anthem() { [392, 494, 587, 659].forEach((f, i) => tone('triangle', f, f, 1.2, 0.055, 0, 0.28, i * 0.25, 0.22)); },
    kickoff() { this.whistle(0.62); },
    cheer(a, dur) { swell(a || 0.4, dur || 2.5); },
    ooh() { swell(0.28, 1.2); }
  };

  // ---- Музыка: многоголосный процедурный движок + стерео-дилей ----
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function mnote(type, m, t, dur, v, lp, atk, detuneCents, sendDelay) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = mtof(m);
    if (detuneCents) o.detune.value = detuneCents;
    let n = o;
    if (lp) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(Math.min(7200, lp * 1.45), t);
      f.frequency.exponentialRampToValueAtTime(Math.max(140, lp * 0.72), t + dur);
      f.Q.value = 1.2; o.connect(f); n = f;
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + (atk || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(g); g.connect(busM);
    if (sendDelay && busMDelayIn) g.connect(busMDelayIn);
    o.start(t); o.stop(t + dur + 0.06);
  }
  function mkick(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(148, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(busM); o.start(t); o.stop(t + 0.24);
  }
  function mnoise(t, dur, v, f, type) {
    const s = ctx.createBufferSource(); s.buffer = white;
    const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(busM);
    s.start(t, _fxRandV72() * 0.4); s.stop(t + dur + 0.05);
  }
  function playStep(mode, step, t, trackId) {
    const song = MUSIC_LIBRARY[trackId] || MUSIC_LIBRARY.fc27_kickoff || MUSIC_LIBRARY.sunset;
    const phrase = Math.floor(step / 64) % 2, bar = Math.floor(step / 16) % 4, s = step % 16;
    const ch = song.chords[bar], sp = 60 / song.bpm / 4;
    const isUcl = document.documentElement.classList.contains('th-ucl');
    const isWorld = document.documentElement.classList.contains('th-world');
    const padW = isWorld ? 'triangle' : (song.padWave || 'triangle');
    const bassPat = song.bassPat || [0, 3, 6, 8, 11, 14];
    const arpPat = song.arpPat || [0, 1, 2, 1];
    const isFc27 = String(trackId || '').startsWith('fc27_');
    if (mode === 'match' || isFc27) {
      if (s % 4 === 0 || (isFc27 && bar === 3 && s === 14)) mkick(t, song.kick * (s % 4 === 0 ? 1 : 0.72));
      if (song.snare.indexOf(s) >= 0) {
        mnoise(t, 0.13, 0.15, 2100, 'bandpass');
        if (isFc27) mnoise(t, 0.05, 0.08, 4200, 'bandpass');
      }
      if (song.hats && (s % 2 === 1 || (isFc27 && s % 4 === 2))) mnoise(t, s % 4 === 2 ? 0.048 : 0.028, s % 4 === 2 ? 0.075 : 0.045, 7600, 'highpass');
      if (bassPat.indexOf(s) >= 0) {
        const octJump = (isFc27 && (s === 6 || s === 14)) ? -12 : -24;
        mnote(song.bassWave, ch[0] + octJump, t, sp * 2.1, song.bass, 480, 0.008);
        if (s === 0 || s === 8) mnote('sine', ch[0] - 24, t, sp * 2.8, song.bass * 0.55, 280, 0.006);
      }
      if (s % 2 === 0) {
        const arpIdx = arpPat[((s / 2) + phrase) % arpPat.length] % ch.length;
        const arp = ch[arpIdx] + (s >= 8 ? 24 : 12);
        mnote(isUcl ? 'triangle' : song.leadWave, arp, t, sp * 1.65, song.lead * 0.85, 3400, 0.01, -5, true);
        if (isFc27) mnote(song.leadWave, arp, t, sp * 1.4, song.lead * 0.52, 3200, 0.014, 6, true);
      }
      if (song.pad && (s === 0 || s === 8)) ch.forEach(m => mnote(padW, m + 12, t, sp * 7.6, song.pad * 0.54, 1550, 0.09, 0, true));
    } else {
      if (s === 0 || (mode === 'tour' && s === 8)) mkick(t, song.kick);
      if (mode === 'tour' && (s === 10 || (bar === 3 && s === 14))) mkick(t, song.kick * 0.62);
      if (song.hats && s % 2 === 1) mnoise(t, 0.032, s % 4 === 2 ? 0.055 : 0.025, 7200, 'highpass');
      if (song.snare.indexOf(s) >= 0) mnoise(t, 0.075, 0.08, 2200, 'bandpass');
      if (s === 0) {
        ch.forEach(m => mnote(padW, m, t, sp * 14.5, song.pad * 0.82, 1080, 0.42, 0, true));
        mnote('sine', ch[0] - 24, t, sp * 8, song.bass, 280, 0.02);
        mnote('triangle', ch[2 % ch.length] + 12, t, sp * 6, song.pad * 0.48, 1600, 0.18, 5, true);
      }
      if (s % 4 === 0) mnote(song.leadWave, ch[arpPat[(s / 4 + phrase) % arpPat.length] % ch.length] + 12, t, sp * 3.1, song.lead, 2800, 0.012, 0, true);
      if (phrase === 1 && (s === 6 || s === 14)) mnote('sine', ch[1 % ch.length] + 24, t, sp * 1.8, song.lead * 0.65, 3400, 0.02, 0, true);
    }
  }
  function sched() {
    if (!mus || !ctx) return;
    const song = MUSIC_LIBRARY[mus.track] || MUSIC_LIBRARY.fc27_kickoff || MUSIC_LIBRARY.sunset;
    while (mus.next < ctx.currentTime + 0.2) { playStep(mus.mode, mus.step, mus.next, mus.track); mus.next += 60 / song.bpm / 4; mus.step = (mus.step + 1) % 128; }
  }
  const music = {
    play(mode) {
      const slot = ({ menu:'musicMenu', tour:'musicTour', match:'musicMatch' })[mode] || 'musicMenu';
      const fallback = ({ musicMenu:'fc27_kickoff', musicTour:'fc27_golden', musicMatch:'fc27_kickoff' })[slot], track = MUSIC_LIBRARY[settings[slot]] ? settings[slot] : fallback;
      if (!settings.musicEnabled) { mus = null; return false; }
      if (!ctx || ctx.state !== 'running') return false;
      const changed = !mus || mus.mode !== mode || mus.track !== track;
      if (!changed) return true;
      mus = { mode, track, step: 0, next: ctx.currentTime + 0.12 }; if (!musTimer) musTimer = setInterval(sched, 60);
      return true;
    },
    stop() { mus = null; },
    duck(sec) { if (!ctx) return; const t = ctx.currentTime, v = vol('vMusic') * 0.9 * (settings.musicEnabled ? 1 : 0); busM.gain.cancelScheduledValues(t); busM.gain.setTargetAtTime(v * 0.2, t, 0.05); busM.gain.setTargetAtTime(v, t + sec, 0.4); }
  };
  return { init, applyVolumes, crowd, swell, sfx, music, ok: () => !!ctx, get ctx() { return ctx; } };
})();
const SFX = Audio_.sfx;

