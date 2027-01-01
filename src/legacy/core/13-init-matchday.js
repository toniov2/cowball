// ================== Запуск ==================

document.addEventListener('click', e => {
  const b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
  if (screen) { const active=$('sc-'+screen); if(active) active.classList.add('cb-interacted'); }
  Audio_.init(); SFX.ui();
  const f = ACT[b.dataset.a] || (window.CowballModules && window.CowballModules.actions && window.CowballModules.actions[b.dataset.a]);
  if (f) f(b.dataset, b);
  syncMusic();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && settings.uiAnim === 'full') { settings.uiAnim = 'reduced'; }

// v28 / v86: премиальные загрузочные экраны + анимация входа в стиле FC Mobile
const INIT_LBL_V28 = {
  ru: ['Инициализация 3D-движка', 'Построение газона и трибун', 'Вывод команд и освещения', 'Подготовка Matchday Hub'],
  en: ['Initializing 3D engine', 'Building pitch and stands', 'Lighting stadium & squads', 'Preparing Matchday Hub'],
  fr: ['Initialisation du moteur 3D', 'Construction du stade', 'Éclairage et équipes', 'Préparation du Matchday Hub'],
  es: ['Iniciando motor 3D', 'Construyendo estadio y césped', 'Iluminación y plantillas', 'Preparando Matchday Hub'],
  tr: ['3D motoru başlatılıyor', 'Stadyum ve çim hazırlanıyor', 'Işıklar ve kadrolar kuruluyor', 'Matchday Hub hazırlanıyor'],
  az: ['3D mühərriki işə salınır', 'Stadion və qazon qurulur', 'İşıqlandırma və heyətlər', 'Matchday Hub hazırlanır']
};
const INIT_TIPS_V86 = [
  'Удерживайте УДАР для мощного выстрела или нажмите дважды для низового мяча.',
  'Q + E запускает комбинацию «стенка 1-2» — пасующий сразу открывается вперёд.',
  'Комбинация Z + УДАР закручивает мяч в дальнюю девятку.',
  'Нажмите C в матче, чтобы переключить телекамеру, Pro-вид или динамический обзор.'
];
const COWBALL_CREST_SVG_V86 = `<svg class="cb86-crest-svg" viewBox="0 0 120 132" aria-hidden="true">
  <defs>
    <linearGradient id="cb86ShieldGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#172742"/>
      <stop offset="55%" stop-color="#0d1729"/>
      <stop offset="100%" stop-color="#080e1a"/>
    </linearGradient>
    <linearGradient id="cb86LimeGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#d4ff66"/>
      <stop offset="55%" stop-color="#b8ff3d"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
  </defs>
  <path d="M22 22 C10 10, 10 2, 20 6 C26 10, 32 16, 40 20 L80 20 C88 16, 94 10, 100 6 C110 2, 110 10, 98 22 L104 34 L100 78 C98 99, 80 116, 60 126 C40 116, 22 99, 20 78 L16 34 Z" fill="url(#cb86ShieldGrad)" stroke="url(#cb86LimeGrad)" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M28 36 L92 36 L89 75 C87 92, 74 106, 60 114 C46 106, 33 92, 31 75 Z" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
  <polygon points="60,44 73,53 68,68 52,68 47,53" fill="url(#cb86LimeGrad)" opacity="0.96"/>
  <path d="M60 44 L60 36 M73 53 L83 49 M68 68 L75 78 M52 68 L45 78 M47 53 L37 49" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
  <circle cx="60" cy="58" r="22" fill="none" stroke="#b8ff3d" stroke-width="1.6" stroke-opacity="0.45"/>
  <text x="60" y="99" text-anchor="middle" fill="#ffffff" font-weight="900" font-size="18" letter-spacing="2">27</text>
</svg>`;
const PITCH_BG_SVG_V86 = `<svg class="cb86-pitch-svg" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.09">
    <rect x="60" y="45" width="680" height="360"/>
    <line x1="400" y1="45" x2="400" y2="405"/>
    <circle cx="400" cy="225" r="76"/>
    <circle cx="400" cy="225" r="4" fill="#b8ff3d" fill-opacity="0.35" stroke="none"/>
    <rect x="60" y="130" width="96" height="190"/>
    <rect x="644" y="130" width="96" height="190"/>
    <path d="M156 175 A56 56 0 0 1 156 275"/>
    <path d="M644 175 A56 56 0 0 0 644 275"/>
  </g>
</svg>`;

function getLoadingModV86() {
  return window.CowballModules && window.CowballModules.loadingScreens;
}

const _showcaseDummyV87 = new THREE.Object3D();
const _showcaseLathePtsV87 = [
  new THREE.Vector2(0.0, 0.24),
  new THREE.Vector2(0.24, 0.24),
  new THREE.Vector2(0.14, 0.36),
  new THREE.Vector2(0.11, 0.58),
  new THREE.Vector2(0.32, 0.72),
  new THREE.Vector2(0.42, 0.96),
  new THREE.Vector2(0.38, 1.08),
  new THREE.Vector2(0.27, 1.04),
  new THREE.Vector2(0.21, 0.80),
  new THREE.Vector2(0.0, 0.74)
];

const cbShowcase3DV87 = (() => {
  const st = {
    active: false,
    mode: '',
    startMs: 0,
    durationMs: 3050,
    group: null,
    heroes: [],
    ballGroup: null,
    ballRing: null,
    trophyGroup: null,
    trophyTopBall: null,
    savedFov: 44,
    savedCamPos: new THREE.Vector3(),
    savedCamLook: new THREE.Vector3(),
    camSaved: false,
    firstFramePending: false,
    onFirstFrame: null
  };

  const trackGeo = g => { if (g) st.ownDisposables.push(g); return g; };
  const trackMat = m => { if (m) st.ownDisposables.push(m); return m; };

  function buildShowcaseBall(scaleVal) {
    const grp = new THREE.Group();
    let cloned = false;
    ballMesh.children.forEach(ch => { if (ch && ch.isMesh && ch.geometry && ch.material) { grp.add(new THREE.Mesh(ch.geometry, ch.material)); cloned = true; } });
    if (!cloned) {
      grp.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(BRW, 24, 18)), ballBaseMat));
    }
    grp.scale.setScalar(scaleVal);
    return grp;
  }

  function buildChampionshipTrophy(accentHex) {
    const grp = new THREE.Group();
    const goldMat = trackMat(new THREE.MeshLambertMaterial({ color: 0xffd54f }));
    const warmBrassMat = trackMat(new THREE.MeshLambertMaterial({ color: 0xffe082 }));
    const darkGoldMat = trackMat(new THREE.MeshLambertMaterial({ color: 0x16243d }));
    const neonMat = trackMat(new THREE.MeshBasicMaterial({ color: accentHex || 0xb8ff3d }));

    const stepBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.50, 0.56, 0.08, 12)), darkGoldMat);
    stepBase.position.y = 0.04;
    grp.add(stepBase);

    const plinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.39, 0.48, 0.18, 12)), darkGoldMat);
    plinth.position.y = 0.17;
    grp.add(plinth);

    const plaque = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.09, 0.04)), warmBrassMat);
    plaque.position.set(0, 0.16, 0.42);
    grp.add(plaque);

    const plinthGlow = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.41, 0.022, 8, 28)), neonMat);
    plinthGlow.rotation.x = Math.PI / 2;
    plinthGlow.position.y = 0.26;
    grp.add(plinthGlow);

    const cupMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(_showcaseLathePtsV87, 26)), goldMat);
    cupMesh.position.y = 0.04;
    grp.add(cupMesh);

    const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.026, 8, 24)), neonMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.70;
    grp.add(collar);

    const cupRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.38, 0.026, 8, 28)), warmBrassMat);
    cupRim.rotation.x = Math.PI / 2;
    cupRim.position.y = 1.10;
    grp.add(cupRim);

    const handleGeo = trackGeo(new THREE.TorusGeometry(0.22, 0.042, 8, 20, Math.PI * 1.12));
    [-1, 1].forEach(side => {
      const h = new THREE.Mesh(handleGeo, goldMat);
      h.position.set(side * 0.34, 0.94, 0);
      h.rotation.z = side > 0 ? -Math.PI * 0.44 : Math.PI * 0.56;
      grp.add(h);
    });

    const crownGroup = new THREE.Group();
    crownGroup.position.y = 1.32;
    const ballCrown = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.18, 1)), warmBrassMat);
    const crownHalo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.26, 0.018, 8, 28)), neonMat);
    crownHalo.rotation.x = Math.PI * 0.34;
    crownGroup.add(ballCrown);
    crownGroup.add(crownHalo);
    grp.add(crownGroup);
    st.trophyTopBall = crownGroup;

    return grp;
  }

  function start(opts) {
    stop();
    if (!scene || !camera) return;
    const mode = (opts && opts.mode) || 'launch';
    const durationMs = Math.max(400, Number(opts && opts.durationMs) || 3050);
    const teamA = (opts && opts.teamA) || teamById(settings.myTeam) || TEAMS[0];
    const teamB = (opts && opts.teamB) || TEAMS.find(t => t.id !== teamA.id) || TEAMS[1];
    const hatIdx = Number(opts && opts.hatIdx) || 0;

    const grp = new THREE.Group();
    grp.name = 'CowballShowcase3DStageV87';
    grp.userData.fieldDynamic = true;
    scene.add(grp);

    st.active = true;
    st.mode = mode;
    st.startMs = performance.now();
    st.durationMs = durationMs;
    st.firstFramePending = true;
    st.onFirstFrame = (opts && typeof opts.onFirstFrame === 'function') ? opts.onFirstFrame : null;
    st.group = grp;
    st.heroes = [];
    st.ownDisposables = [];
    _opaqueMenuRendered = false;
    st.savedFov = camera.fov;
    if (typeof camPos !== 'undefined' && camPos) st.savedCamPos.copy(camPos);
    if (typeof camLook !== 'undefined' && camLook) st.savedCamLook.copy(camLook);
    st.camSaved = true;

    const podRadius = mode === 'launch' ? 2.52 : 2.86;
    const podHeight = mode === 'launch' ? 0.34 : 0.24;
    const accentA = (teamA && teamA.c1) || 0xb8ff3d;
    const accentB = (teamB && teamB.c1) || 0x38bdf8;
    const darkMetal = trackMat(new THREE.MeshLambertMaterial({ color: 0x0d172a }));
    const rimLimeMat = trackMat(new THREE.MeshBasicMaterial({ color: mode === 'launch' ? 0xb8ff3d : 0xe2e8f0 }));

    // Dark recessed circular stage apron masks chalk lines cleanly under showcase podium
    const stageApron = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(podRadius + 1.05, 48)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x07101d, transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
    );
    stageApron.rotation.x = -Math.PI / 2;
    stageApron.position.y = 0.022;
    stageApron.renderOrder = 2;
    grp.add(stageApron);

    const baseCyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(podRadius, podRadius + 0.32, podHeight, 18)), darkMetal);
    baseCyl.position.y = podHeight * 0.5;
    grp.add(baseCyl);
    const upperPlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(podRadius - 0.16, podRadius - 0.08, 0.04, 32)), trackMat(new THREE.MeshLambertMaterial({ color: 0x182b4a })));
    upperPlate.position.y = podHeight + 0.01;
    grp.add(upperPlate);

    const neonRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(podRadius - 0.03, 0.034, 8, 44)), rimLimeMat);
    neonRim.rotation.x = Math.PI / 2;
    neonRim.position.y = podHeight + 0.016;
    grp.add(neonRim);

    const outerFloorRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(podRadius + 0.48, podRadius + 0.64, 48)),
      trackMat(new THREE.MeshBasicMaterial({ color: mode === 'launch' ? 0xb8ff3d : accentA, transparent: true, opacity: 0.64, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    );
    outerFloorRing.rotation.x = -Math.PI / 2;
    outerFloorRing.position.y = 0.026;
    outerFloorRing.renderOrder = 3;
    grp.add(outerFloorRing);


    const showcaseBall = buildShowcaseBall(mode === 'launch' ? 1.28 : 0.94);
    const ringMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xd8ff72, transparent: true, opacity: 0.84, side: THREE.DoubleSide }));
    const ballRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.018, 6, 32)), ringMat);
    ballRing.rotation.x = Math.PI * 0.36;
    showcaseBall.add(ballRing);
    grp.add(showcaseBall);
    st.ballGroup = showcaseBall;
    st.ballRing = ballRing;

    if (mode === 'launch') {
      const heroScale = 0.72;
      const heroGroundY = podHeight + 0.030 + 0.060 * heroScale;
      const hero = makeCow(teamA, 'fw', hatIdx);
      hero.isCaptain = true;
      hero.num = 27;
      applyCowSkinV54(hero);
      hero.g.scale.setScalar(heroScale);
      hero.g.position.set(-0.06, heroGroundY, 0.12);
      hero.g.rotation.y = -0.62;
      st.heroes.push({ cow: hero, baseX: -0.06, baseY: heroGroundY, baseZ: 0.12, baseAng: -0.62, phaseOffset: 0 });

      const trophy = buildChampionshipTrophy(accentA);
      trophy.position.set(-1.58, podHeight + 0.030, -0.18);
      trophy.scale.setScalar(1.16);
      grp.add(trophy);
      st.trophyGroup = trophy;

    } else {
      const capScale = 0.62;
      const capGroundY = podHeight + 0.030 + 0.060 * capScale;
      const capX = 1.72;
      const heroA = makeCow(teamA, 'fw', hatIdx);
      heroA.isCaptain = true;
      applyCowSkinV54(heroA);
      heroA.g.scale.setScalar(capScale);
      heroA.g.position.set(-capX, capGroundY, 0.14);
      heroA.g.rotation.y = -0.56;
      st.heroes.push({ cow: heroA, baseX: -capX, baseY: capGroundY, baseZ: 0.14, baseAng: -0.56, phaseOffset: 0 });

      const ringA = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.56, 0.72, 36)),
        trackMat(new THREE.MeshBasicMaterial({ color: accentA, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
      );
      ringA.rotation.x = -Math.PI / 2;
      ringA.position.set(-capX, podHeight + 0.032, 0.14);
      ringA.renderOrder = 3;
      grp.add(ringA);

      const heroB = makeCow(teamB, 'fw', 0);
      heroB.isCaptain = true;
      applyCowSkinV54(heroB);
      heroB.g.scale.setScalar(capScale);
      heroB.g.position.set(capX, capGroundY, 0.14);
      heroB.g.rotation.y = Math.PI + 0.56;
      st.heroes.push({ cow: heroB, baseX: capX, baseY: capGroundY, baseZ: 0.14, baseAng: Math.PI + 0.56, phaseOffset: 1.7 });

      const ringB = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.56, 0.72, 36)),
        trackMat(new THREE.MeshBasicMaterial({ color: accentB, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
      );
      ringB.rotation.x = -Math.PI / 2;
      ringB.position.set(capX, podHeight + 0.032, 0.14);
      ringB.renderOrder = 3;
      grp.add(ringB);

    }

    update(0.016);
    updateCamera();
    if (typeof wakeLoopNowV87 === 'function') wakeLoopNowV87();
  }

  function update(dt) {
    if (!st.active || !st.group) return;
    const elapsedSec = Math.max(0, (performance.now() - st.startMs) / 1000);
    const lsMod = getLoadingModV86();
    const mot = (lsMod && typeof lsMod.evalShowcaseHeroMotion === 'function')
      ? lsMod.evalShowcaseHeroMotion(elapsedSec)
      : {
          heroLift: 0,
          heroYawOffset: Math.sin(elapsedSec * 2.1) * 0.14,
          ballY: 1.06 + Math.abs(Math.sin(elapsedSec * 3.8 + 0.5)) * 0.42,
          ballSpinY: elapsedSec * 2.6,
          ballSpinX: elapsedSec * 1.4,
          trophyYaw: Math.sin(elapsedSec * 1.35) * 0.35 + elapsedSec * 0.55,
          beamSwing: Math.sin(elapsedSec * 1.9) * 0.18
        };

    for (let hi = 0; hi < st.heroes.length; hi++) {
      const h = st.heroes[hi];
      const c = h.cow;
      if (!c || !c.g) continue;
      const ph = elapsedSec * 3.8 + h.phaseOffset;
      const bounce = 0;
      c.g.visible = true;
      c.g.position.set(h.baseX, h.baseY, h.baseZ);
      c.g.rotation.y = h.baseAng + (st.mode === 'launch' ? mot.heroYawOffset * 0.5 : Math.sin(ph * 0.45) * 0.05);
      if (c.torsoMesh) {
        const br = Math.sin(ph * 1.2) * 0.018;
        c.torsoMesh.scale.set(1, 1 + br, 1 + br * 0.75);
      }
      if (c.legs && c.legs.length >= 4) {
        if (st.mode === 'launch') {
          const kickWave = Math.max(0, Math.sin(elapsedSec * 4.2));
          c.legs[0].rotation.z = kickWave * 0.56;
          c.legs[1].rotation.z = -kickWave * 0.16;
          c.legs[2].rotation.z = Math.sin(ph) * 0.12;
          c.legs[3].rotation.z = -Math.sin(ph) * 0.12;
          if (c.knees && c.knees.length >= 4) {
            c.knees[0].rotation.z = -kickWave * 0.42;
            c.knees[1].rotation.z = -Math.max(0, Math.cos(ph)) * 0.18;
            c.knees[2].rotation.z = Math.max(0, Math.cos(ph)) * 0.22;
            c.knees[3].rotation.z = Math.max(0, -Math.cos(ph)) * 0.22;
          }
        } else {
          c.legs[0].rotation.z = Math.sin(ph) * 0.14;
          c.legs[1].rotation.z = -Math.sin(ph) * 0.11;
          c.legs[2].rotation.z = -0.10 + Math.cos(ph) * 0.07;
          c.legs[3].rotation.z = 0.10 - Math.cos(ph) * 0.07;
          if (c.knees && c.knees.length >= 4) {
            c.knees[0].rotation.z = -Math.max(0, Math.cos(ph)) * 0.18;
            c.knees[1].rotation.z = -Math.max(0, -Math.cos(ph)) * 0.16;
            c.knees[2].rotation.z = Math.max(0, Math.sin(ph)) * 0.14;
            c.knees[3].rotation.z = Math.max(0, -Math.sin(ph)) * 0.14;
          }
        }
      }
      if (c.head) {
        c.head.rotation.y = st.mode === 'launch' ? Math.sin(elapsedSec * 1.6) * 0.24 : (hi === 0 ? 0.14 : -0.14) + Math.sin(ph * 0.7) * 0.08;
        c.head.rotation.z = Math.sin(ph * 0.85) * 0.07;
      }
      if (c.face) {
        for (let ri = 0; ri < c.face.ears.length; ri++) {
          const er = c.face.ears[ri];
          er.pivot.rotation.y = er.side * (0.14 + Math.sin(ph * 1.4) * 0.14);
        }
        if (c.face.jaw) c.face.jaw.rotation.z = -(0.06 + Math.abs(Math.sin(ph * 0.9)) * 0.08);
        const blink = ((elapsedSec + hi * 0.8) % 2.3) > 2.15 ? 0.95 : 0.12;
        for (let ei = 0; ei < c.face.eyes.length; ei++) c.face.eyes[ei].lid.scale.y = blink;
      }
      if (c.tail) {
        c.tail.rotation.x = Math.sin(elapsedSec * 5.2 + hi) * 0.34;
        c.tail.rotation.z = -0.22 + Math.cos(elapsedSec * 3.1) * 0.12;
      }
      if (c.tailTip) c.tailTip.rotation.x = Math.sin(elapsedSec * 5.2 - 1.0) * 0.42;
    }

    if (st.ballGroup) {
      if (st.mode === 'launch') {
        st.ballGroup.position.set(1.48, mot.ballY * 0.66 + 0.24, 0.42);
      } else {
        st.ballGroup.position.set(0, 1.42 + Math.sin(elapsedSec * 3.2) * 0.07, 0.34);
      }
      st.ballGroup.rotation.y = mot.ballSpinY;
      st.ballGroup.rotation.x = mot.ballSpinX * 0.6;
      if (st.ballRing) st.ballRing.rotation.z = elapsedSec * 1.8;
    }

    if (st.trophyGroup) {
      st.trophyGroup.rotation.y = mot.trophyYaw;
      if (st.trophyTopBall) {
        st.trophyTopBall.rotation.y = -mot.trophyYaw * 1.8;
        st.trophyTopBall.position.y = 1.32 + Math.sin(elapsedSec * 2.8) * 0.032;
      }
    }

  }

  function updateCamera() {
    if (!st.active || !camera) return;
    const lsMod = getLoadingModV86();
    const progress = clamp((performance.now() - st.startMs) / Math.max(1, st.durationMs), 0, 1);
    const isPortrait = window.innerHeight > window.innerWidth * 1.04;
    let pose;
    if (st.mode === 'launch' && lsMod && typeof lsMod.evalLaunch3DCamSpline === 'function') {
      pose = lsMod.evalLaunch3DCamSpline(progress, isPortrait);
    } else if (st.mode === 'matchload' && lsMod && typeof lsMod.evalMatchVs3DCam === 'function') {
      pose = lsMod.evalMatchVs3DCam(progress, isPortrait);
    } else {
      const dMul = isPortrait ? 1.45 : 1.0;
      pose = { px: Math.sin(progress * 0.9 - 0.4) * 4.5 * dMul, py: 1.7, pz: 4.6 * dMul, lx: 0, ly: 1.0, lz: 0.05, fov: isPortrait ? 55 : 44 };
    }
    camera.position.set(pose.px, pose.py, pose.pz);
    if (Math.abs(camera.fov - pose.fov) > 0.05) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(pose.lx, pose.ly, pose.lz);
    camPos.copy(camera.position);
    camLook.set(pose.lx, pose.ly, pose.lz);
  }

  function stop() {
    if (!st.active && !st.group) return;
    st.active = false;
    st.mode = '';
    for (let hi = 0; hi < st.heroes.length; hi++) {
      try { disposeCow(st.heroes[hi].cow); } catch (_) {}
    }
    st.heroes = [];
    if (st.group && st.group.parent) st.group.parent.remove(st.group);
    st.group = null;
    st.ballGroup = null;
    st.ballRing = null;
    st.trophyGroup = null;
    st.trophyTopBall = null;
    for (let di = 0; di < st.ownDisposables.length; di++) {
      const res = st.ownDisposables[di];
      if (res && typeof res.dispose === 'function') res.dispose();
    }
    st.ownDisposables = [];
    for (let ci = 0; ci < cows.length; ci++) {
      const vis = !cows[ci].dismissed;
      if (cows[ci].g) cows[ci].g.visible = vis;
    }
    if (ballMesh) ballMesh.visible = true;
    if (st.camSaved && camera) {
      camera.fov = (typeof settings !== 'undefined' && Number(settings.cameraFov)) || st.savedFov || 44;
      camera.updateProjectionMatrix();
      if (typeof camPos !== 'undefined' && camPos) { camPos.copy(st.savedCamPos); camera.position.copy(camPos); }
      if (typeof camLook !== 'undefined' && camLook) { camLook.copy(st.savedCamLook); camera.lookAt(camLook); }
      st.camSaved = false;
    }
    try { syncScene(0); if (renderer && scene && camera) renderer.render(scene, camera); } catch (_) {}
  }

  function markRendered() {
    if (!st.active || !st.firstFramePending) return;
    st.firstFramePending = false;
    st.startMs = performance.now();
    const cb = st.onFirstFrame;
    st.onFirstFrame = null;
    if (cb) {
      try { cb(); } catch (_) {}
    }
  }

  return {
    get active() { return st.active; },
    get mode() { return st.mode; },
    start,
    update,
    updateCamera,
    markRendered,
    stop
  };
})();
window.__cbShowcase3DV87 = cbShowcase3DV87;

function initStepV28(pct, idx) {
  const sp = document.getElementById('splash');
  if (sp) {
    const lsMod = getLoadingModV86();
    const L = INIT_LBL_V28[settings.lang] || INIT_LBL_V28.ru;
    const info = (lsMod && typeof lsMod.getBootStageInfo === 'function')
      ? lsMod.getBootStageInfo(settings.lang, pct, idx)
      : {
          pct: Math.max(0, Math.min(100, Math.round(Number(pct) || 0))),
          stageText: L[Math.max(0, Math.min(L.length - 1, idx | 0))],
          tip: INIT_TIPS_V86[(idx | 0) % INIT_TIPS_V86.length]
        };
    sp.classList.remove('cb86-sp-hide');
    sp.innerHTML =
      `<div class="cb86-sp-wrap">` +
        `<div class="cb86-sp-crest">${COWBALL_CREST_SVG_V86}</div>` +
        `<div class="cb86-sp-brand"><span>COW<em>BALL</em></span><b>27</b></div>` +
        `<div class="cb86-sp-bar spbar"><i style="width:${info.pct}%"></i></div>` +
        `<div class="cb86-sp-stage">${cbEsc(info.stageText)} · ${info.pct}%</div>` +
        `<div class="cb86-sp-tip">${cbEsc(info.tip)}</div>` +
      `</div>`;
  }
  return new Promise(res => { let done = false; const f = () => { if (!done) { done = true; res(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 80); });
}

function finishSplashV86(immediate) {
  const sp = $('splash');
  if (!sp || !sp.parentNode) return;
  if (immediate || settings.uiAnim === 'off') {
    sp.parentNode.removeChild(sp);
    return;
  }
  sp.classList.add('cb86-sp-hide');
  setTimeout(() => { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 360);
}

function playLaunchIntroV86(onComplete) {
  const lsMod = getLoadingModV86();
  const autostart = new URLSearchParams(location.search).get('autostart') === '1';
  const prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const plan = (lsMod && typeof lsMod.computeLaunchIntroPlan === 'function')
    ? lsMod.computeLaunchIntroPlan({ autostart, prefersReducedMotion: prefersReduced, uiAnim: settings.uiAnim })
    : {
        play: !autostart && !prefersReduced && settings.uiAnim !== 'off' && settings.uiAnim !== 'reduced',
        durationMs: 3600,
        wipeStartMs: 3060,
        skipUnlockMs: 240
      };
  if (!plan.play) {
    finishSplashV86(false);
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  const copy = (lsMod && typeof lsMod.getLoadingCopy === 'function')
    ? lsMod.getLoadingCopy(settings.lang)
    : { skipLabel: 'Пропустить', editionLabel: 'СЕЗОН 27', introTagline: 'Арена готова к матчу' };

  const myClub = teamById(settings.myTeam) || TEAMS[0];
  const oldLoad = document.getElementById('cbMatchLoadV86');
  if (oldLoad && oldLoad.parentNode) oldLoad.parentNode.removeChild(oldLoad);
  const old = document.getElementById('cbLaunchIntroV86');
  if (old && old.parentNode) old.parentNode.removeChild(old);

  const ov = document.createElement('div');
  ov.id = 'cbLaunchIntroV86';
  ov.setAttribute('role', 'region');
  ov.setAttribute('aria-label', 'Cowball 27 3D Entry Animation');
  ov.innerHTML =
    `<div class="cb86-intro-hud">` +
      `<div class="cb86-intro-top">` +
        `<div class="cb86-intro-crest-sm">${COWBALL_CREST_SVG_V86}</div>` +
        `<div class="cb86-intro-top-meta">` +
          `<div class="cb86-intro-kicker">${cbEsc(copy.editionLabel)}</div>` +
          `<div class="cb86-intro-club">${myClub && myClub.nation ? cbEsc(myClub.flag) + ' ' : ''}${cbEsc((myClub && myClub.name) || 'COWBALL XI')}</div>` +
        `</div>` +
      `</div>` +
      `<div class="cb86-intro-bottom">` +
        `<div class="cb86-intro-lockup">` +
          `<div class="cb86-intro-word"><span class="cb86-brand-lock">COW<em>BALL</em></span><b>27</b><span class="cb86-word-glint" aria-hidden="true"></span></div>` +
          `<div class="cb86-intro-sub">${cbEsc(copy.introTagline)}</div>` +
          `<div class="cb86-intro-bar"><i style="--dur:${plan.durationMs}ms"></i></div>` +
        `</div>` +
        `<button type="button" id="cbIntroSkipBtnV86" class="cb86-skip-btn" aria-label="${cbEsc(copy.skipLabel)}">${cbEsc(copy.skipLabel)} ▶</button>` +
      `</div>` +
      `<div class="cb86-intro-wipe"></div>` +
    `</div>`;
  document.body.classList.add('cb-intro-active');
  document.body.appendChild(ov);
  finishSplashV86(true);

  let finished = false;
  let endTimer = 0;
  let wipeTimer = 0;
  let unlockTimer = 0;
  let fallbackTimer = 0;
  let timersArmed = false;
  let armed = false;

  const cleanup = () => {
    if (fallbackTimer) clearTimeout(fallbackTimer);
    if (endTimer) clearTimeout(endTimer);
    if (wipeTimer) clearTimeout(wipeTimer);
    if (unlockTimer) clearTimeout(unlockTimer);
    window.removeEventListener('keydown', onKey, true);
    ov.removeEventListener('click', onTap);
  };

  const finishIntro = (fastSkip) => {
    if (finished) return;
    finished = true;
    cleanup();
    cbShowcase3DV87.stop();
    if (typeof onComplete === 'function') onComplete();
    ov.classList.add(fastSkip ? 'cb86-intro-skip-exit' : 'cb86-intro-done-exit');
    setTimeout(() => {
      document.body.classList.remove('cb-intro-active');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }, fastSkip ? 190 : 380);
  };

  const armIntroTimers = () => {
    if (finished || timersArmed) return;
    timersArmed = true;
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0; }
    ov.classList.add('is-armed');
    unlockTimer = setTimeout(() => { armed = true; }, plan.skipUnlockMs);
    wipeTimer = setTimeout(() => {
      if (finished) return;
      ov.classList.add('is-wiping');
    }, plan.wipeStartMs);
    endTimer = setTimeout(() => finishIntro(false), plan.durationMs);
  };

  const onTap = (e) => {
    const isBtn = e && e.target && e.target.closest && e.target.closest('#cbIntroSkipBtnV86');
    if (isBtn || armed) {
      if (e && e.stopPropagation) e.stopPropagation();
      finishIntro(true);
    }
  };
  const onKey = (e) => {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finishIntro(true);
    }
  };

  ov.addEventListener('click', onTap);
  window.addEventListener('keydown', onKey, true);
  fallbackTimer = setTimeout(armIntroTimers, 900);

  cbShowcase3DV87.start({
    mode: 'launch',
    durationMs: plan.durationMs,
    teamA: myClub,
    hatIdx: settings.hat || 0,
    onFirstFrame: armIntroTimers
  });
}

window.__cbMatchLoadHoldUntilV86 = 0;
let _cbMatchLoadCleanupV86 = null;
function showMatchLoadingScreenV86(cfg) {
  if (typeof _cbMatchLoadCleanupV86 === 'function') {
    try { _cbMatchLoadCleanupV86(); } catch (_) {}
    _cbMatchLoadCleanupV86 = null;
  }
  const old = document.getElementById('cbMatchLoadV86');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  cbShowcase3DV87.stop();
  window.__cbMatchLoadHoldUntilV86 = 0;
  if (settings.uiAnim === 'off' || new URLSearchParams(location.search).get('autostart') === '1') return;

  const tA = (cfg && cfg.tA) || sideTeam[0] || TEAMS[0];
  const tB = (cfg && cfg.tB) || sideTeam[1] || TEAMS[1];
  const lsMod = getLoadingModV86();
  const stadLbl = STADIUM_LABELS_V77[settings.stadium] || STADIUM_LABELS_V77.classic;
  const wLbl = WEATHER_LABELS_V70[(curEnv && curEnv.weather) || settings.weather] || WEATHER_LABELS_V70.clear;
  const tLbl = TOD_LABELS_V77[(curEnv && curEnv.tod) || settings.tod] || TOD_LABELS_V77.day;
  const fmtLbl = `${Number((cfg && cfg.size) || settings.size || 5)}×${Number((cfg && cfg.size) || settings.size || 5)}`;
  const model = (lsMod && typeof lsMod.buildMatchLoadingModel === 'function')
    ? lsMod.buildMatchLoadingModel({
        lang: settings.lang,
        teamAName: tA && tA.name,
        teamACode: tA && tA.code,
        teamBName: tB && tB.name,
        teamBCode: tB && tB.code,
        stadiumLabel: stadLbl,
        weatherLabel: wLbl,
        todLabel: tLbl,
        formatLabel: fmtLbl,
        seed: (score[0] + score[1] + Date.now()) | 0
      })
    : {
        teamAName: (tA && tA.name) || 'TEAM A',
        teamACode: (tA && tA.code) || 'TM1',
        teamBName: (tB && tB.name) || 'TEAM B',
        teamBCode: (tB && tB.code) || 'TM2',
        metaLine: `${stadLbl} · ${wLbl} · ${tLbl} · ${fmtLbl}`,
        headline: 'Дуэль капитанов на центре поля',
        tip: INIT_TIPS_V86[0]
      };
  const copy = (lsMod && typeof lsMod.getLoadingCopy === 'function')
    ? lsMod.getLoadingCopy(settings.lang)
    : { skipLabel: 'Пропустить' };

  const renderBadge = (t, c1) => {
    if (t && t.custom && t.crestSvg) return `<div class="cb86-vs-crest">${t.crestSvg}</div>`;
    return `<div class="cb86-vs-crest"><span class="kit big k${(t && t.pat) | 0}" style="--tc:${hex((t && t.c1) || c1)};--tc2:${hex((t && t.c2) || 0xffffff)}"><i></i></span></div>`;
  };

  const holdMs = settings.uiAnim === 'reduced' ? 680 : 3400;
  window.__cbMatchLoadHoldUntilV86 = performance.now() + holdMs + 900;

  let dismissed = false;
  let timer = 0;
  let fallbackTimer = 0;
  let armed = false;

  const ov = document.createElement('div');
  ov.id = 'cbMatchLoadV86';
  ov.setAttribute('role', 'status');
  ov.setAttribute('aria-label', model.headline);
  ov.innerHTML =
    `<div class="cb86-ml-top">` +
      `<div class="cb86-ml-kicker">${cbEsc(model.headline)}</div>` +
      `<div class="cb86-ml-meta">${cbEsc(model.metaLine)}</div>` +
    `</div>` +
    `<div class="cb86-ml-bottom">` +
      `<div class="cb86-ml-matchup">` +
        `<div class="cb86-ml-side home" style="--tc:${hex((tA && tA.c1) || 0x22c55e)}">${renderBadge(tA, 0x22c55e)}<div class="cb86-ml-texts"><div class="cb86-ml-code">${cbEsc(model.teamACode)}</div><div class="cb86-ml-name">${cbEsc(model.teamAName)}</div></div></div>` +
        `<div class="cb86-ml-vs"><span>VS</span></div>` +
        `<div class="cb86-ml-side away" style="--tc:${hex((tB && tB.c1) || 0x38bdf8)}">${renderBadge(tB, 0x38bdf8)}<div class="cb86-ml-texts"><div class="cb86-ml-code">${cbEsc(model.teamBCode)}</div><div class="cb86-ml-name">${cbEsc(model.teamBName)}</div></div></div>` +
      `</div>` +
      `<div class="cb86-ml-bar"><i style="--dur:${holdMs}ms"></i></div>` +
      `<div class="cb86-ml-foot">` +
        `<div class="cb86-ml-tip">${cbEsc(model.tip)}</div>` +
        `<button type="button" class="cb86-skip-btn cb86-ml-skip" aria-label="${cbEsc(copy.skipLabel)}">${cbEsc(copy.skipLabel)} ▶</button>` +
      `</div>` +
    `</div>`;
  document.body.appendChild(ov);

  const closeLoader = () => {
    if (dismissed) return;
    dismissed = true;
    if (_cbMatchLoadCleanupV86 === closeLoader) _cbMatchLoadCleanupV86 = null;
    if (fallbackTimer) clearTimeout(fallbackTimer);
    if (timer) clearTimeout(timer);
    window.__cbMatchLoadHoldUntilV86 = 0;
    cbShowcase3DV87.stop();
    window.removeEventListener('keydown', onKey, true);
    ov.removeEventListener('click', closeLoader);
    ov.classList.add('is-exit');
    if (typeof applyUIState === 'function') applyUIState();
    setTimeout(() => { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 240);
  };
  _cbMatchLoadCleanupV86 = closeLoader;
  const onKey = (e) => {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeLoader();
    }
  };
  const armHoldTimer = () => {
    if (dismissed || armed) return;
    armed = true;
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0; }
    ov.classList.add('is-armed');
    window.__cbMatchLoadHoldUntilV86 = performance.now() + holdMs;
    timer = setTimeout(closeLoader, holdMs);
  };

  cbShowcase3DV87.start({
    mode: 'matchload',
    durationMs: holdMs,
    teamA: tA,
    teamB: tB,
    hatIdx: settings.hat || 0,
    onFirstFrame: armHoldTimer
  });

  ov.addEventListener('click', closeLoader);
  window.addEventListener('keydown', onKey, true);
  fallbackTimer = setTimeout(armHoldTimer, 900);
}

async function init() {
 try {
  const autostart = new URLSearchParams(location.search).get('autostart') === '1';
  document.body.dataset.rawState = 'menu';
  document.body.dataset.state = 'title';
  await initStepV28(5, 0); resizeGL(); window.addEventListener('resize', () => { resizeGL(); applyControlsLayout(); applyUIState(); });
  applyControlsLayout(); bindInput(); setBallStyle(settings.ballStyle);
  applyVisualFilters(); camera.fov = settings.cameraFov; camera.updateProjectionMatrix();
  await initStepV28(30, 1); buildStands(); cbInstallFieldStageV19(); applyEnv(settings.tod, settings.weather);
  if (settings.comp && settings.comp.done) { settings.comp = null; }
  if (!settings.myTeam || !teamById(settings.myTeam)) settings.myTeam = TEAMS[0].id;
  await initStepV28(70, 2); enterMenuScene();
  if (!__cbIsSoftwareGl && typeof renderer.compile === 'function') { try { renderer.compile(scene, camera); } catch (_) {} }
  await initStepV28(92, 3);
  if (window.CowballModules?.ready) attachModulesV72();
  else window.addEventListener('cowball-modules-ready', attachModulesV72, { once: true });
  resizeGL._sceneReady = true;
  renderHome();
  if (autostart) {
    finishSplashV86(true);
    const tA = teamById(settings.myTeam) || TEAMS[0];
    const tB = TEAMS.find(t => t.id !== tA.id) || TEAMS[1];
    settings.tutDone = true;
    setScreen(null);
    startMatch({ tA, tB, size: settings.size || 5, versus: false, ko: false, comp: false, noTactics: true, skipIntro: true });
    applyUIState();
  } else {
    playLaunchIntroV86(() => show('home'));
  }
  requestAnimationFrame(loop);
  if (window.__TEST) window.__cowball = { settings, ACT, get state() { return state; }, cows, pens, openTeams, teamGo, get comp() { return comp; }, setComp(c) { comp = c; }, renderHub, finishComp, enterHub, renderHome, show, get screen() { return screen; }, get ut() { return window.CowballModules?.ut?.getState?.(); }, renderUT: () => window.CowballModules?.ut?.render?.(), utOpenPack: p => window.CowballModules?.ut?.actions?.utPack?.({ v: p }), utAutoLineup: () => window.CowballModules?.ut?.utAutoLineup?.(), renderer, scene, camera, ball, wx, wz, onSettingChanged, applyEnv, syncScene };
 } catch (e) { setTimeout(() => { throw e; }, 0); }
}

// ================== Cowball Matchday — реалистичный звук и церемонии ==================
// Новые настройки используют тот же объект настроек и существующее сохранение localStorage.
['vBall','vWhistle','vSteps','vGoal'].forEach(k => {
  const v = Number(settings[k]); settings[k] = Number.isFinite(v) ? clamp(v, 0, 100) : (DEF[k] || 0);
});
['stadiumSound','anthemEnabled','cartoonSounds','realisticCamera'].forEach(k => {
  if (typeof settings[k] !== 'boolean') settings[k] = !!DEF[k];
});
const _sndTab = SET_TABS.find(t => t.id === 'snd');
if (_sndTab) {
  _sndTab.items.unshift(
    { k:'stadiumSound', label:'Звуки стадиона', opts:onoff },
    { k:'anthemEnabled', label:'Гимны перед матчем', opts:onoff },
    { k:'cartoonSounds', label:'Мультяшные звуки', opts:onoff },
    { k:'vBall', label:'Удары и отскоки', type:'slider', min:0, max:100, fmt:v=>v+'%' },
    { k:'vWhistle', label:'Свисток судьи', type:'slider', min:0, max:100, fmt:v=>v+'%' },
    { k:'vSteps', label:'Шаги и дыхание', type:'slider', min:0, max:100, fmt:v=>v+'%' },
    { k:'vGoal', label:'Гол и реакции', type:'slider', min:0, max:100, fmt:v=>v+'%' }
  );
}
const _camTabReal = SET_TABS.find(t => t.id === 'camera');
if (_camTabReal && !_camTabReal.items.some(x => x.k === 'realisticCamera')) _camTabReal.items.unshift({ k:'realisticCamera', label:'Реалистичная камера церемоний', opts:onoff });

// Свой небольшой WebAudio-слой даёт более сухие и реалистичные переходные звуки.
const RealSnd = (() => {
  let ctx = null, master = null, crowdOsc = null, crowdGain = null;
  const r = (a,b)=>a+_fxRandV72()*(b-a);
  const normVol = (key, fallback=70) => clamp((Number(settings[key] ?? fallback) / 100) * (Number(settings.vSfx ?? 85) / 100) * (Number(settings.vMaster ?? 80) / 100), 0, 1);
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(()=>{}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
      const n = Math.floor(ctx.sampleRate * 1.6), b=ctx.createBuffer(1,n,ctx.sampleRate), d=b.getChannelData(0); let z=0;
      for(let i=0;i<n;i++){z=(z+0.018*(_fxRandV72()*2-1))/1.018;d[i]=z*4.2;}
      const src=ctx.createBufferSource(); src.buffer=b; src.loop=true;
      const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=430; bp.Q.value=.45;
      crowdGain=ctx.createGain(); crowdGain.gain.value=0; src.connect(bp);bp.connect(crowdGain);crowdGain.connect(master);src.start();
    } catch(e) { ctx=null; }
  }
  function route(node, pan=0, key='vBall', amp=1, wet=false) {
    if (!ctx || !master) return;
    const g=ctx.createGain(); const cp = (typeof camera!=='undefined' && camera.position) ? camera.position : null; const sx=(clamp(pan,-.8,.8)/.8)*20; const dist=cp ? Math.hypot(sx-cp.x, 1.0-cp.y, -cp.z) : 10; const attenuation=1/(1+Math.max(0,dist)*.025); g.gain.value=normVol(key)*amp*attenuation;
    let n=node; if (ctx.createStereoPanner) { const p=ctx.createStereoPanner(); p.pan.value=clamp(pan-(cp?cp.x*.018:0),-1,1); n.connect(p); p.connect(g); } else n.connect(g);
    g.connect(master);
    if (wet) { const d=ctx.createDelay(); d.delayTime.value=.055; const dg=ctx.createGain(); dg.gain.value=.09; g.connect(d);d.connect(dg);dg.connect(master); }
    return g;
  }
  let whiteNoiseBuf = null;
  function getNoiseBuffer() {
    if (!ctx) return null;
    if (whiteNoiseBuf && whiteNoiseBuf.sampleRate === ctx.sampleRate) return whiteNoiseBuf;
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = _fxRandV72() * 2 - 1;
    whiteNoiseBuf = buf;
    return buf;
  }
  function noise(dur, amp, cutoff, type='bandpass', pan=0, key='vBall', q=.8, freq=0) {
    if (!ctx) return; const t=ctx.currentTime, b=getNoiseBuffer(); if (!b) return;
    const src=ctx.createBufferSource();src.buffer=b;src.loop=true;const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=cutoff;f.Q.value=q;
    const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0002,amp),t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(f);f.connect(g); route(g,pan,key,1,true);src.start(t, _fxRandV72()*0.6, dur+.01);
  }
  function tone(f0,f1,dur,amp,pan=0,key='vBall',wave='sine',detune=0) {
    if (!ctx) return; const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;o.frequency.setValueAtTime(f0,t);o.detune.value=detune;
    if(f0!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);route(g,pan,key,1,true);o.start(t);o.stop(t+dur+.02);
  }
  function hit(power,pan,hard=false) {
    if(!ctx)return; const p=clamp(Number(power)||.4,.15,1), v=(hard?.2:.12)+p*(hard?.29:.17);
    noise(hard?.075:.048,v,hard?1250:820,'bandpass',pan,'vBall',.75);
    tone(hard?105:88,hard?42:46,hard?.12:.075,.08+p*.16,pan,'vBall','sine');
    noise(.018,.05+p*.045,2600,'highpass',pan,'vBall',.7);
  }
  function whistle(len=.45, pan=0) {
    if(!ctx)return; const dur=clamp(len,.18,1.5), t=ctx.currentTime;
    // Воздушный свисток с лёгкой модуляцией, не электронный бип.
    noise(dur,.10,2850,'bandpass',pan,'vWhistle',2.6);
    const o=ctx.createOscillator(), l=ctx.createOscillator(), lg=ctx.createGain(), g=ctx.createGain();
    o.type='sine';o.frequency.value=2650;l.frequency.value=7.2;lg.gain.value=42;l.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(normVol('vWhistle')*.11,t+.025);g.gain.setValueAtTime(normVol('vWhistle')*.11,t+dur*.76);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);route(g,pan,'vWhistle',.8,true);o.start(t);l.start(t);o.stop(t+dur+.02);l.stop(t+dur+.02);
  }
  function goalCry(pan=0) {
    if(!ctx)return;
    // Короткий многослойный крик/рев: низкий тон, среднечастотная толпа и мягкий верх без клиппинга.
    noise(.95,.15,850,'bandpass',pan,'vGoal',.72); noise(1.12,.105,1380,'bandpass',pan,'vGoal',.55); noise(.9,.085,480,'lowpass',pan,'vGoal',.82);
    tone(215,145,.92,.075,pan,'vGoal','sawtooth'); tone(560,370,.66,.032,pan,'vGoal','triangle',-6);
  }
  function net(pan=0,speed=4) { const v=clamp((speed||4)/18,.2,1); noise(.22,.05+v*.07,850,'bandpass',pan,'vBall',1.1); noise(.12,.04,1300,'lowpass',pan,'vBall',.8); }
  function crowd(level=0) {
    if (!ctx || !crowdGain) return; const t=ctx.currentTime;
    const target = settings.stadiumSound ? (level<=0?0:(.012+.105*clamp(level,0,1)) * (Number(settings.vCrowd||0)/100) * (Number(settings.vMaster||0)/100)) : 0;
    crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setTargetAtTime(target,t,.7);
  }
  function anthem() {
    if(!ctx || !settings.anthemEnabled)return;
    // Короткая последовательная фанфарная фраза с мягким медным тембром.
    const melody=[196,247,294,247,220,262,330,294,196,247,294,392];
    melody.forEach((f,i)=>{
      const t=ctx.currentTime+i*.24,o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),g=ctx.createGain();
      o.type='triangle';o.frequency.value=f;lp.type='lowpass';lp.frequency.value=1250;g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(normVol('vGoal')*.075,t+.025);g.gain.setValueAtTime(normVol('vGoal')*.075,t+.14);g.gain.exponentialRampToValueAtTime(.0001,t+.23);
      o.connect(lp);lp.connect(g);route(g,0,'vGoal',.8,true);o.start(t);o.stop(t+.25);
    });
  }
  function hand(pan=0) { noise(.055,.035,620,'lowpass',pan,'vSteps',.8); }
  function step(pan=0,run=.5) { const k=clamp(run,.2,1); noise(.043,.03+k*.045,340+k*130,'lowpass',pan,'vSteps',.65); tone(82+k*18,48,.05,.025+k*.025,pan,'vSteps','sine'); }
  function breath(pan=0,run=.7) { const k=clamp(run,.2,1); noise(.22,.018+k*.022,650,'bandpass',pan,'vSteps',.5); }
  function crowdCheer(level=.45,dur=2.5) { crowd(Math.max(level,.45)); setTimeout(()=>{if(state!=='outro'&&state!=='goal'&&state!=='pens')crowd(.35);},Math.min(6000,dur*1000)); }
  let _lastChantAt = 0;
  function chant(pan=0, level=.48) {
    if(!ctx || !settings.stadiumSound) return;
    const now = performance.now(); if(now - _lastChantAt < 2600) return; _lastChantAt = now;
    const t = ctx.currentTime, amp = normVol('vCrowd', 65) * clamp(level, .2, 1) * .042;
    if(amp <= .0002) return;
    [146.83, 185.00, 220.00].forEach((f, idx)=>{
      const o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = idx === 0 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f, t);
      bp.type = 'bandpass'; bp.frequency.setValueAtTime(520 + idx * 140, t); bp.Q.value = 1.4;
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + .35);
      g.gain.setValueAtTime(amp * .85, t + 1.3);
      g.gain.exponentialRampToValueAtTime(.0001, t + 2.15);
      o.connect(bp); bp.connect(g); route(g, pan, 'vCrowd', 1, true);
      o.start(t); o.stop(t + 2.2);
    });
    noise(1.9, amp * 1.4, 640, 'bandpass', pan, 'vCrowd', .75);
  }
  function gasp(pan=0) {
    if(!ctx || !settings.stadiumSound) return;
    const t = ctx.currentTime, amp = normVol('vCrowd', 65) * .095;
    if(amp <= .0002) return;
    const b = getNoiseBuffer(); if(!b) return;
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = b; src.loop = true;
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(840, t); bp.frequency.exponentialRampToValueAtTime(340, t + .58); bp.Q.value = 1.9;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(amp, t + .07); g.gain.exponentialRampToValueAtTime(.0001, t + .65);
    src.connect(bp); bp.connect(g); route(g, pan, 'vCrowd', 1, true);
    src.start(t, _fxRandV72() * .4, .68);
  }
  function stadiumDrum(pan=0, level=.65) {
    if(!ctx || !settings.stadiumSound) return;
    const t = ctx.currentTime, lvl = clamp(level, .15, 1);
    const amp = normVol('vCrowd', 65) * lvl;
    if(amp <= .0004) return;
    // Deep stadium bass drum thump + crisp skin slap
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(102, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(amp * .46, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .24);
    o.connect(g); route(g, pan, 'vCrowd', 1, true); o.start(t); o.stop(t + .26);
    noise(.045, amp * .22, 920, 'bandpass', pan, 'vCrowd', 1.1);
  }
  let _lastDrumChantAt = 0;
  function drumChant(pan=0, level=.55) {
    if(!ctx || !settings.stadiumSound) return;
    const now = performance.now(); if(now - _lastDrumChantAt < 3200) return; _lastDrumChantAt = now;
    // Classic "boom-boom-CLAP!" stadium terrace rhythm
    const lvl = clamp(level, .2, 1);
    stadiumDrum(pan, lvl * .9);
    setTimeout(() => { if(settings.stadiumSound) stadiumDrum(pan, lvl * 1.0); }, 230);
    setTimeout(() => {
      if(!ctx || !settings.stadiumSound) return;
      const cAmp = normVol('vCrowd', 65) * lvl * .13;
      if(cAmp <= .0003) return;
      noise(.09, cAmp, 1450, 'bandpass', pan, 'vCrowd', 1.2);
      noise(.11, cAmp * .8, 2200, 'highpass', pan + .15, 'vCrowd', .8);
    }, 470);
  }
  function applause(pan=0, dur=1.4) {
    if(!ctx || !settings.stadiumSound) return;
    const d = clamp(dur, .4, 3.2), taps = Math.min(18, Math.round(d * 8));
    const baseAmp = normVol('vCrowd', 65) * .085;
    if(baseAmp <= .0003) return;
    for(let i = 0; i < taps; i++) {
      const delayMs = Math.round((i / taps) * d * 880 + _fxRandV72() * 90);
      setTimeout(() => {
        if(!ctx || !settings.stadiumSound) return;
        const env = Math.sin((i + 1) / (taps + 1) * Math.PI);
        noise(.055 + _fxRandV72() * .035, baseAmp * (.45 + env * .75), 1150 + _fxRandV72() * 1100, 'bandpass', pan + (_fxRandV72() - .5) * .5, 'vCrowd', 1.15);
      }, delayMs);
    }
  }
  function vuvuzela(pan=0, dur=1.1) {
    if(!ctx || !settings.stadiumSound) return;
    const t = ctx.currentTime, d = clamp(dur, .4, 2.2);
    const amp = normVol('vCrowd', 65) * .028;
    if(amp <= .0002) return;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(232 + r(-8, 8), t);
    o2.type = 'triangle'; o2.frequency.setValueAtTime(235 + r(-6, 6), t);
    lp.type = 'bandpass'; lp.frequency.value = 610; lp.Q.value = 1.6;
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + .14);
    g.gain.setValueAtTime(amp * .9, t + d * .7);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(lp); o2.connect(lp); lp.connect(g); route(g, pan, 'vCrowd', 1, true);
    o.start(t); o2.start(t); o.stop(t + d + .03); o2.stop(t + d + .03);
  }
  function crowdWhistle(pan=0) {
    if(!ctx || !settings.stadiumSound) return;
    const t = ctx.currentTime, amp = normVol('vCrowd', 65) * .038;
    if(amp <= .0002) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(1650 + r(-120, 120), t); o.frequency.exponentialRampToValueAtTime(2350 + r(-150, 150), t + .22);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(amp, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + .36);
    o.connect(g); route(g, pan, 'vCrowd', 1, true); o.start(t); o.stop(t + .38);
  }
  function goalFanfare(pan=0) {
    if(!ctx) return;
    goalCry(pan);
    if(!settings.stadiumSound) return;
    stadiumDrum(pan, .95);
    setTimeout(() => { if(settings.stadiumSound) stadiumDrum(-pan * .4, 1.0); }, 220);
    setTimeout(() => { if(settings.stadiumSound) { crowdWhistle(pan * .6); applause(0, 2.2); } }, 360);
    setTimeout(() => { if(settings.stadiumSound) vuvuzela(-pan * .5, 1.25); }, 520);
  }
  return {init, hit, whistle, goalCry, net, crowd, anthem, hand, step, breath, crowdCheer, chant, gasp,
    stadiumDrum, drumChant, applause, vuvuzela, crowdWhistle, goalFanfare,
    click(pan=0,isBack=false){
      if(!ctx)return;
      if(isBack){tone(490,360,.055,.065,pan,'vSfx','sine');tone(740,560,.04,.025,pan,'vSfx','triangle');}
      else{tone(660,920,.048,.072,pan,'vSfx','sine');tone(1320,1760,.032,.024,pan,'vSfx','triangle');}
    },
    horn(){if(!ctx)return;tone(130.8,130.8,.85,.08,0,'vGoal','sawtooth');tone(196,196,.85,.065,0,'vGoal','triangle');tone(261.6,261.6,.8,.055,0,'vGoal','triangle');},
    bell(){if(!ctx)return;tone(880,874,.45,.075,0,'vSfx','sine');tone(1320,1312,.38,.05,0,'vSfx','sine');},
    post(pan=0){tone(460,380,.36,.12,pan,'vBall','triangle');tone(920,860,.28,.06,pan,'vBall','sine');noise(.065,.095,1450,'bandpass',pan,'vBall',1.2);},
    bounce(pan=0,impact=.3){tone(112,60,.085,.06+clamp(impact,.1,.6)*.14,pan,'vBall','sine');noise(.024,.04,480,'lowpass',pan,'vBall',.7);},
    bodyBump(pan=0,strength=.42){
      if(!ctx)return;
      const s=clamp(Number(strength)||.42,.12,.95);
      tone(96+s*22,42,.095,.055+s*.085,pan,'vBall','sine');
      noise(.055+s*.03,.04+s*.068,480+s*340,'bandpass',pan,'vBall',.88);
      noise(.036,.022+s*.032,1600,'bandpass',pan,'vSteps',.85);
    },
    stop(){if(crowdGain&&ctx){crowdGain.gain.setTargetAtTime(0,ctx.currentTime,.4);}}
  };
})();
const _audioInitReal = Audio_.init;
Audio_.init = function(){ try{_audioInitReal();}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.init(); };
const _crowdAudioReal = Audio_.crowd;
Audio_.crowd = function(level){ try{_crowdAudioReal(settings.stadiumSound ? level : 0);}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.crowd(settings.stadiumSound ? level : 0); };
const _swellAudioReal = Audio_.swell;
Audio_.swell = function(level,dur){ if(settings.stadiumSound){ try{_swellAudioReal(level,dur);}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.crowdCheer(level,dur); } else { try{_crowdAudioReal(0);}catch (e) { window.__cbLog && window.__cbLog(e); } RealSnd.crowd(0); } };
// Переназначаем только звуковые события: физика и триггеры матча не меняются.
SFX.kick = (p,pan)=>RealSnd.hit(p,pan,true);
SFX.pass = (p,pan)=>RealSnd.hit(p,pan,false);
SFX.shot = (p,pan)=>RealSnd.hit(p,pan,true);
SFX.receive = pan=>{RealSnd.hit(.18,pan,false);};
SFX.footstep = (pan,run)=>RealSnd.step(pan,run);
SFX.breath = (pan,run)=>RealSnd.breath(pan,run);
SFX.glove = pan=>RealSnd.hit(.35,pan,false);
SFX.net = (pan,speed)=>RealSnd.net(pan,speed);
SFX.bodyHit = pan=>RealSnd.hit(.35,pan,false);
SFX.coinToss = ()=>RealSnd.click(0,false);
SFX.handshake = ()=>RealSnd.hand(0);
SFX.moo = (len,pitch,v,pan)=>{if(settings.cartoonSounds)RealSnd.breath(pan||0,.4);};
SFX.bzz = (len,v,pan)=>{if(settings.cartoonSounds)RealSnd.breath(pan||0,.3);};
SFX.creature = (kind,big,pan)=>{if(settings.cartoonSounds)RealSnd.breath(pan||0,big?.8:.4);};
SFX.whistle = len=>RealSnd.whistle(len||.45,0);
SFX.horn = ()=>RealSnd.horn();
SFX.post = pan=>RealSnd.post(pan||0);
SFX.save = pan=>{ RealSnd.hit(.28,pan||0,false); if(settings.stadiumSound) RealSnd.applause(pan||0,1.2); };
SFX.cross = pan=>RealSnd.hit(.3,pan||0,false);
SFX.bounce = (pan,impact)=>RealSnd.bounce(pan||0,impact||.3);
SFX.tackle = pan=>RealSnd.hit(.32,pan||0,false);
SFX.goal = pan=>RealSnd.goalFanfare(pan||0);
SFX.pick = ()=>RealSnd.bell();
SFX.bell = ()=>RealSnd.bell();
SFX.ui = ()=>RealSnd.click(0,false);
SFX.back = ()=>RealSnd.click(0,true);
SFX.beep = final=>{ if(final)RealSnd.whistle(.23,0); else RealSnd.bell(); };
SFX.anthem = ()=>RealSnd.anthem();
SFX.kickoff = ()=>{ RealSnd.whistle(.42,0); if(settings.stadiumSound) setTimeout(()=>RealSnd.drumChant(0,.52),420); };
SFX.cheer = (a,d)=>{if(settings.stadiumSound)Audio_.swell(a||.4,d||2.5);};
SFX.ooh = (pan)=>{if(settings.stadiumSound){ RealSnd.gasp(pan||0); Audio_.swell(.28,1.1); }};
SFX.drum = (pan,lvl)=>RealSnd.stadiumDrum(pan||0,lvl||.65);
SFX.drumChant = (pan,lvl)=>RealSnd.drumChant(pan||0,lvl||.55);
SFX.applause = (pan,dur)=>RealSnd.applause(pan||0,dur||1.3);
SFX.vuvuzela = (pan,dur)=>RealSnd.vuvuzela(pan||0,dur||1.0);
SFX.crowdWhistle = (pan)=>RealSnd.crowdWhistle(pan||0);
// Subtle spaced-out ambient stadium atmosphere during active live play (zero cost when muted/hidden)
let _nextAmbientCrowdAtV104 = 0;
if (!window.__cbAmbientCrowdTimerV104) {
  window.__cbAmbientCrowdTimerV104 = setInterval(() => {
    if (document.hidden || !settings.stadiumSound || state !== 'play') return;
    const now = performance.now();
    if (now < _nextAmbientCrowdAtV104) return;
    _nextAmbientCrowdAtV104 = now + 9500 + _fxRandV72() * 8500;
    const pan = (_fxRandV72() - 0.5) * 1.1;
    const roll = _fxRandV72();
    if (roll < 0.34) RealSnd.drumChant(pan, 0.42);
    else if (roll < 0.60) RealSnd.applause(pan, 1.1);
    else if (roll < 0.84) RealSnd.chant(pan, 0.40);
    else RealSnd.vuvuzela(pan, 0.95);
  }, 2200);
}
RealSnd.headTouch = function(pan=0){ RealSnd.hit(.22,pan,false); };
const _collideHeadAudioReal = collide;
collide = function(){
  let airborne=false, before=0, nearest=null;
  if(!ball.holder && (ball.h||0)>.45 && (ball.h||0)<1.2){
    before=Math.hypot(ball.vx,ball.vy);
    nearest=cows.find(c=>Math.hypot(ball.x-c.x,ball.y-c.y)<CR+BR+1)||null;
    airborne=!!nearest && before>1.4;
  }
  _collideHeadAudioReal();
  if(airborne && nearest && Math.abs(Math.hypot(ball.vx,ball.vy)-before)>.8) RealSnd.headTouch(sPan(ball.x));
};

// Небольшое добавление вращения обычному пасу; полёт, трение и перехваты остаются исходными.
const _kickBallReal = kickBall;
kickBall = function(c,dx,dy,power,kind,lift,customSpin){
  _kickBallReal(c,dx,dy,power,kind,lift,customSpin);
  if(kind==='pass' && !lift && typeof customSpin!=='number' && Math.hypot(ball.vx,ball.vy)>1){
    const side = ((c && (c.lk||0))%2 ? 1 : -1);
    ball.curve = clamp((ball.curve||0) + side * .0032 * Math.min(1,Math.hypot(ball.vx,ball.vy)/10),-.009,.009);
  }
};

// Шаги и дыхание звучат редко и только у управляемых коров, которые действительно ускоряются.
const _cowAnimExtraReal = cowAnimExtra;
cowAnimExtra = function(c,spd,dt){
  _cowAnimExtraReal(c,spd,dt);
  if(!c || state!=='play' || !c.ctrl || spd<2.35) { if(c){c.realStepT=0;c.realBreathT=0;} return; }
  c.realStepT=(c.realStepT||0)+dt; c.realBreathT=(c.realBreathT||0)+dt;
  if(c.realStepT>13){c.realStepT=0;RealSnd.step(sPan(c.x),clamp(spd/3.5,.3,1));}
  if(c.realBreathT>75){c.realBreathT=0;RealSnd.breath(sPan(c.x),clamp(spd/3.5,.3,1));}
};

// Небольшой кубок появляется только у капитана победителей и скрывается после церемонии.
function ensureOutroCupV16(c){
  if(!c||c.cupV16||!c.g)return;
  const group=new THREE.Group(),gold=new THREE.MeshLambertMaterial({color:0xf5c84b}),dark=new THREE.MeshLambertMaterial({color:0xc58d21});
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.11,.19,.22,8),gold);bowl.position.y=.20;group.add(bowl);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.065,.16,8),dark);stem.position.y=.015;group.add(stem);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,.07,8),gold);base.position.y=-.10;group.add(base);
  [-1,1].forEach(sign=>{const h=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,5,10),gold);h.position.set(sign*.17,.22,0);h.rotation.z=sign*.55;group.add(h);});
  group.position.set(0,2.35,0);group.visible=false;c.g.add(group);c.cupV16=group;
}
// Церемония окончания: заминка, медленный сбор, рукопожатия, реакции, статистика и уход.
beginOutro = function(){
  cancelOutroTimersV50(); setCenter(''); assignLk();
  SFX.whistle(.52);
  outroTimerV50(()=>{if(state==='outro')SFX.whistle(.55);},650);
  outroTimerV50(()=>{if(state==='outro')SFX.whistle(1.05);},1320);
  Audio_.crowd(.5); ball.carrier=null; ball.holder=null; outroT=0; outroGreet=false; outroCheer=false;
  outroWinner=score[0]===score[1]?-1:(score[0]>score[1]?0:1);
  cows.forEach(c=>{c.ox=c.x;c.oy=c.y;c.outroStartX=c.x;c.outroStartY=c.y;c.faceAng=undefined;ensureOutroCupV16(c);if(c.cupV16)c.cupV16.visible=false;});
  resetInputs();setState('outro');
  const label=t=>`${t.nation?t.flag+' ':''}${t.name}`;
  const title=outroWinner<0?'НИЧЬЯ':'ФИНАЛЬНЫЙ СВИСТОК';
  const sub=outroWinner<0?'Обе команды набрали одинаково':`${label(sideTeam[outroWinner])} · ${score[outroWinner]>0?'ПОБЕДА':'МАТЧ ЗАВЕРШЁН'}`;
  bannerEl().innerHTML=`<div class="gb" style="--tc:${hex(outroWinner>=0?sideKit[outroWinner]:0xffffff)}"><div><div class="gt">${title}</div><div class="gs">${label(sideTeam[0])} ${score[0]} : ${score[1]} ${label(sideTeam[1])}<br>${sub}</div></div></div>`;
  introEv.outroStats=false;introEv.outroTunnel=false;introEv.outroGreeting=false;introEv.outroCelebration=false;
  RealSnd.crowd(.48);
};
stepOutro = function(dt){
  outroT += dt; const T=outroT, nByTeam=[cows.filter(c=>c.team===0).length,cows.filter(c=>c.team===1).length];
  outroGreet=T>=245&&T<360; outroCheer=T>=360&&outroWinner>=0&&T<575;
  if(T>18 && T<105) cows.forEach(c=>{ c.vx*=Math.pow(.90,dt); c.vy*=Math.pow(.90,dt); });
  cows.forEach(c=>{
    if(c.cupV16){c.cupV16.visible=!!(T>=360&&T<575&&outroWinner>=0&&c===celeb);if(c.cupV16.visible)c.cupV16.rotation.z=Math.sin(clock*.11)*.08;}
    const ox=c.x,oy=c.y,n=nByTeam[c.team],idx=c.lk||0;
    let tx,ty;const teamSide=c.team?1:-1,row=idx-(n-1)/2;
    if(T<260){
      const stage=ezs((T-28)/225), sx=c.outroStartX??c.ox??c.x, sy=c.outroStartY??c.oy??c.y;
      tx=lerp(sx,W/2+teamSide*48,stage);ty=lerp(sy,H/2+row*34,stage);
    } else if(T<360){tx=W/2+teamSide*48;ty=H/2+row*34;}
    else if(T<575){
      if(outroWinner===-1){tx=W/2+teamSide*52;ty=H/2+row*36;}
      else if(c.team===outroWinner){
        const winnerSide=c.team===0?-1:1, isCaptain=c===celeb;
        tx=W/2+winnerSide*(isCaptain?30:66+Math.abs(row)*5)+Math.sin(T*.025+idx)*2;
        ty=H/2+row*36+(isCaptain?0:Math.cos(T*.025+idx)*2);
      } else {tx=W/2+teamSide*124;ty=H/2+row*38;}
    } else {
      const f=ezs((T-575)/80),fromX=outroWinner>=0&&c.team===outroWinner?(c.team===0?-66:66):teamSide*124;
      tx=lerp(W/2+fromX,W/2+teamSide*96,f);
      ty=lerp(H/2+row*38,FY+FH+42+idx*4,f);
    }
    const smooth=1-Math.pow(.90,Math.max(.1,dt));c.x=lerp(c.x,tx,smooth);c.y=lerp(c.y,ty,smooth);c.vx=(c.x-ox)/Math.max(.001,dt);c.vy=(c.y-oy)/Math.max(.001,dt);
    c.faceAng=T<245 ? -Math.atan2(c.vy,c.vx) : (T<360 ? (c.team?Math.PI:0) : (outroWinner===c.team&&outroWinner>=0 ? -Math.PI/2 : Math.PI/2));
  });
  if(T>=245 && !introEv.outroGreeting){introEv.outroGreeting=true;bannerEl().innerHTML='';SFX.handshake();}
  if(T>=360 && outroWinner>=0 && !introEv.outroCelebration){introEv.outroCelebration=true;lastScorer=outroWinner;celeb=cows.find(c=>c.team===outroWinner&&c.role!=='gk')||cows.find(c=>c.team===outroWinner);goalT=0;goalFx=0;SFX.cheer(.8,4);}
  if(T>=400 && !introEv.outroStats){
    introEv.outroStats=true; const poss=stats.poss[0]+stats.poss[1]||1,p0=Math.round(stats.poss[0]/poss*100),p1=100-p0;
    const label=t=>`${t.nation?t.flag+' ':''}${t.name}`;
    bannerEl().innerHTML=`<div class="gb s"><div><div class="gt">ИТОГИ МАТЧА</div><div class="gs">${label(sideTeam[0])} ${score[0]} : ${score[1]} ${label(sideTeam[1])}<br>Удары ${stats.shots[0]} : ${stats.shots[1]} · В створ ${stats.on[0]} : ${stats.on[1]}<br>Пасы ${stats.pass[0]} : ${stats.pass[1]} · Владение ${p0}% : ${p1}%</div></div></div>`;
  }
  if(T>=575 && !introEv.outroTunnel){introEv.outroTunnel=true;bannerEl().innerHTML='<div class="gb s"><div><div class="gt">КОМАНДЫ УХОДЯТ В ТОННЕЛЬ</div><div class="gs">Финальный свисток · Cowball Stadium</div></div></div>';RealSnd.crowd(.18);}
  if(T>=665) finishMatchNow();
};

// Smooth broadcast camera tracks for intro/outro ceremonies (always keeps interpAlpha flowing).
const _realCamPos = new THREE.Vector3();
const _realCamLook = new THREE.Vector3();
const _realTargetPV57 = new THREE.Vector3();
const _realTargetLV57 = new THREE.Vector3();
let _realCamReady = false;

function _clampCeremonyCamV97(v, f) {
  const padX = hx * f + 2.2, padZ = hz * f + 0.9;
  if (v.z > padZ) v.y = Math.max(v.y, 9.8 + Math.max(0, v.z - (padZ + 5.0)) * 0.65);
  if (v.z < -padZ) v.y = Math.max(v.y, 13.6);
  if (Math.abs(v.x) > padX) v.y = Math.max(v.y, 9.8 + Math.max(0, Math.abs(v.x) - (padX + 5.0)) * 0.65);
}

function _evalIntroCamV97(f) {
  if (introT < 0) {
    const e = ezs(clamp((introT + SHOW) / SHOW, 0, 1));
    const a = -1.05 + 1.05 * e, r = 15.5 - 2.0 * e, h = 17.5 - 4.0 * e;
    return [
      [Math.sin(a) * r * f, h * (1 + 0.18 * (f - 1)), clamp(Math.cos(a) * r, -hz + 2.2, hz - 1.6) * f],
      [0, 0.9 + 0.5 * e, -1.5 * f]
    ];
  }
  const T = introT, I = INTRO;
  if (T < I.P1) {
    const k = ezs(T / I.P1);
    return [[lerp(0, -5.4, k) * f, lerp(13.5, 6.2, k), lerp(12.2, 11.6, k) * f], [lerp(0, -0.6, k), 1.15, lerp(-2.5, -4.5, k) * f]];
  }
  if (T < I.P2 - 75) {
    const k = ezs((T - I.P1) / Math.max(1, I.P2 - 75 - I.P1));
    return [[lerp(-5.4, 5.4, k) * f, lerp(6.2, 5.0, k), lerp(11.6, 10.6, k) * f], [lerp(-0.6, 0.8, k), 1.2, lerp(-4.5, -1.2, k) * f]];
  }
  if (T < I.P2 + 35) {
    const k = ezs((T - (I.P2 - 75)) / 110);
    return [[lerp(5.4, 2.2, k) * f, lerp(5.0, 3.6, k), lerp(10.6, 6.8, k) * f], [0, lerp(1.4, 1.8, k), 0.2]];
  }
  if (T < I.P3) {
    const k = ezs((T - (I.P2 + 35)) / Math.max(1, I.P3 - (I.P2 + 35)));
    return [[lerp(2.2, 0, k) * f, lerp(3.6, 14.8, k), lerp(6.8, 14.2, k) * f], [0, lerp(1.8, 0, k), 0.2]];
  }
  return [[0, 16.5 * (1 + 0.16 * (f - 1)), 15.6 * f], [0, 0, 0.3]];
}

function _evalOutroCamV97(f) {
  const T = outroT;
  if (T < 100) {
    const k = ezs(T / 100);
    return [[lerp(0, -4.5, k) * f, lerp(15.5, 12.5, k), lerp(14.5, 12.8, k) * f], [0, 0.8, 0]];
  }
  if (T < 245) return [[-7.5 * f, 11.0, 12.2 * f], [-1.0, 1.0, 0]];
  if (T < 360) return [[7.5 * f, 10.2, 11.6 * f], [1.0, 1.0, 0]];
  if (T < 495) {
    const c = celeb || cows.find(x => x.team === outroWinner);
    const orb = (T - 360) * 0.012;
    const cx = c ? wx(c.x) : 0, cz = c ? wz(c.y) : 0;
    return [[clamp(cx + Math.sin(orb) * 6.0, -hx + 3.5, hx - 3.5), 5.8, clamp(cz + Math.cos(orb) * 7.5, -hz + 3.0, hz - 2.4) * f], [cx, 1.3, cz]];
  }
  if (T < 575) return [[0, 16.0, -14.0 * f], [0, 1.1, 0]];
  return [[0, 17.5, 16.5 * f], [0, 0, 0]];
}

const _syncSceneReal = syncScene;
syncScene = function (dt, interpAlpha) {
  _syncSceneReal(dt, interpAlpha);
  const showcaseOn = typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active;
  if (!settings.realisticCamera || showcaseOn || !((state === 'ready' && introFull) || state === 'outro')) {
    _realCamReady = false;
    return;
  }
  const f = fieldVisualScale || 1;
  const [p, l] = state === 'ready' ? _evalIntroCamV97(f) : _evalOutroCamV97(f);
  _realTargetPV57.set(p[0], p[1], p[2]);
  _realTargetLV57.set(l[0], l[1], l[2]);
  _clampCeremonyCamV97(_realTargetPV57, f);
  if (!_realCamReady) {
    _realCamPos.copy(_realTargetPV57);
    _realCamLook.copy(_realTargetLV57);
    _realCamReady = true;
  }
  const alpha = 1 - Math.pow(0.89, Math.max(0.1, dt));
  _realCamPos.lerp(_realTargetPV57, alpha);
  _realCamLook.lerp(_realTargetLV57, alpha);
  _clampCeremonyCamV97(_realCamPos, f);
  camera.position.copy(_realCamPos);
  camera.lookAt(_realCamLook);
};

// Gentle ceremony gestures layered onto outro cows without altering controls or models.
const _cowAnimCeremonyReal = cowAnimExtra;
cowAnimExtra = function (c, spd, dt) {
  _cowAnimCeremonyReal(c, spd, dt);
  if (!c || state !== 'outro') return;
  const id = c.lk || 0;
  if (outroGreet) {
    const wave = Math.sin(clock * 0.18 + id);
    c.body.rotation.z += wave * 0.045;
    c.body.rotation.x += Math.abs(wave) * 0.025;
    if (c.arms) c.arms.forEach((a, i) => { a.rotation.x += Math.sin(clock * 0.16 + i * Math.PI) * 0.22; });
    return;
  }
  if (outroT < 360 || outroT >= 575 || outroWinner < 0) return;
  if (c.team === outroWinner && c === celeb) {
    c.body.rotation.z -= 0.08 + Math.max(0, Math.sin(clock * 0.2 + id)) * 0.10;
    c.body.rotation.y += Math.sin(clock * 0.04 + id) * 0.08;
    if (c.arms) c.arms.forEach((a, i) => { a.rotation.z += (i ? 1 : -1) * 0.24; });
  } else if (c.team === outroWinner) {
    c.body.rotation.z -= 0.035;
    if (c.arms) c.arms.forEach((a, i) => { a.rotation.x += Math.max(0, Math.sin(clock * 0.12 + id + i * Math.PI)) * 0.11; });
  } else {
    c.body.rotation.z += 0.045;
    c.body.rotation.x += 0.02;
  }
};

const _settingChangedReal = onSettingChanged;
const _realSndKeysV97 = new Set(['vMaster', 'vSfx', 'vBall', 'vWhistle', 'vSteps', 'vGoal', 'vCrowd', 'stadiumSound', 'anthemEnabled', 'cartoonSounds', 'realisticCamera']);
onSettingChanged = function (k) {
  _settingChangedReal(k);
  if (!_realSndKeysV97.has(k) || k !== 'stadiumSound') return;
  if (!settings.stadiumSound) {
    try { _crowdAudioReal(0); } catch (e) { window.__cbLog && window.__cbLog(e); }
    RealSnd.crowd(0);
  } else {
    Audio_.crowd(0.35);
  }
};


