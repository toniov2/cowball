export type SupportedLocale = 'ru' | 'en' | 'fr' | 'es' | 'tr' | 'az';

export interface BootStageCopy {
  stages: readonly [string, string, string, string];
  tips: readonly string[];
  matchLoadingPrefix: string;
  skipLabel: string;
  editionLabel: string;
  introTagline: string;
  kickoffReadyLabel: string;
}

const COPY_BY_LOCALE: Record<SupportedLocale, BootStageCopy> = {
  ru: {
    stages: [
      'Инициализация 3D-движка',
      'Построение газона и трибун',
      'Вывод команд и освещения',
      'Подготовка Matchday Hub',
    ],
    tips: [
      'Удерживайте УДАР для мощного выстрела или нажмите дважды для низового мяча.',
      'Q + E запускает комбинацию «стенка 1-2» — пасующий сразу открывается вперёд.',
      'Комбинация Z + УДАР закручивает мяч в дальнюю девятку.',
      'Нажмите C в матче, чтобы переключить телекамеру, Pro-вид или динамический обзор.',
    ],
    matchLoadingPrefix: 'Выход на поле',
    skipLabel: 'Пропустить',
    editionLabel: 'MATCHDAY 3D EDITION',
    introTagline: 'ГЛАВНЫЙ СТАДИОН · ЗВЕЗДА КЛУБА · КИКОФФ 27',
    kickoffReadyLabel: 'Дуэль капитанов на центре поля',
  },
  en: {
    stages: [
      'Initializing 3D engine',
      'Building pitch and stands',
      'Lighting stadium & squads',
      'Preparing Matchday Hub',
    ],
    tips: [
      'Hold SHOOT for power or tap quickly for a driven low shot.',
      'Press Q + E for a crisp 1-2 give-and-go sprint into space.',
      'Combine Z + SHOOT to curl the ball into the top corner.',
      'Press C mid-match to cycle Broadcast, Pro, and Dynamic cameras.',
    ],
    matchLoadingPrefix: 'Tunnel Walkout',
    skipLabel: 'Skip',
    editionLabel: 'MATCHDAY 3D EDITION',
    introTagline: 'STADIUM SPOTLIGHT · CLUB HERO · KICKOFF 27',
    kickoffReadyLabel: 'Captains Faceoff at Kickoff',
  },
  fr: {
    stages: [
      'Initialisation du moteur 3D',
      'Construction du stade',
      'Éclairage et équipes',
      'Préparation du Matchday Hub',
    ],
    tips: [
      'Maintenez TIR pour la puissance ou appuyez brièvement pour une frappe rasante.',
      'Q + E déclenche un une-deux rapide avec appel en profondeur.',
      'Combinez Z + TIR pour enrouler le ballon dans la lucarne.',
      'Appuyez sur C en match pour changer d’angle de caméra.',
    ],
    matchLoadingPrefix: 'Entrée des équipes',
    skipLabel: 'Passer',
    editionLabel: 'ÉDITION MATCHDAY 3D',
    introTagline: 'PROJECTIONS 3D · CAPITAINE · COUP D’ENVOI 27',
    kickoffReadyLabel: 'Face-à-face des capitaines',
  },
  es: {
    stages: [
      'Iniciando motor 3D',
      'Construyendo estadio y césped',
      'Iluminación y plantillas',
      'Preparando Matchday Hub',
    ],
    tips: [
      'Mantén TIRO para potencia o pulsa rápido para disparo raso.',
      'Q + E activa una pared 1-2 con desmarque inmediato.',
      'Combina Z + TIRO para darle efecto al balón a la escuadra.',
      'Pulsa C durante el partido para cambiar entre cámaras de TV y Pro.',
    ],
    matchLoadingPrefix: 'Salida al campo',
    skipLabel: 'Saltar',
    editionLabel: 'EDICIÓN MATCHDAY 3D',
    introTagline: 'ESTADIO EN 3D · HÉROE DEL CLUB · SAQUE 27',
    kickoffReadyLabel: 'Duelo de capitanes en el centro',
  },
  tr: {
    stages: [
      '3D motoru başlatılıyor',
      'Stadyum ve çim hazırlanıyor',
      'Işıklar ve kadrolar kuruluyor',
      'Matchday Hub hazırlanıyor',
    ],
    tips: [
      'Güçlü vuruş için ŞUT tuşuna basılı tutun veya yerden şut için kısa dokunun.',
      'Q + E ile hızlı ver-kaç duvar pası başlatabilirsiniz.',
      'Z + ŞUT ile topu uzak köşeye falsolu gönderin.',
      'Maç içinde C tuşuyla kamera açılarını değiştirebilirsiniz.',
    ],
    matchLoadingPrefix: 'Sahaya Çıkış',
    skipLabel: 'Geç',
    editionLabel: 'MATCHDAY 3D SÜRÜMÜ',
    introTagline: '3D STADYUM · KULÜP YILDIZI · KICKOFF 27',
    kickoffReadyLabel: 'Kaptanlar Yüz Yüze',
  },
  az: {
    stages: [
      '3D mühərriki işə salınır',
      'Stadion və qazon qurulur',
      'İşıqlandırma və heyətlər',
      'Matchday Hub hazırlanır',
    ],
    tips: [
      'Güclü zərbə üçün VUR düyməsini saxlayın, yerüstü zərbə üçün qısa toxunun.',
      'Q + E ilə sürətli 1-2 divar ötürməsi başladın.',
      'Z + VUR ilə topu uzaq küncə fırladın.',
      'Matç zamanı C düyməsi ilə kamera bucaqlarını dəyişin.',
    ],
    matchLoadingPrefix: 'Meydana çıxış',
    skipLabel: 'Keç',
    editionLabel: 'MATCHDAY 3D BURAXILIŞI',
    introTagline: '3D STADİON · KLUB ULDUZU · START 27',
    kickoffReadyLabel: 'Kapitanların mərkəz dueli',
  },
};

export function normalizeBootLocale(lang?: string): SupportedLocale {
  if (!lang) return 'ru';
  const k = lang.toLowerCase().slice(0, 2);
  if (k === 'en' || k === 'fr' || k === 'es' || k === 'tr' || k === 'az' || k === 'ru') return k;
  return 'ru';
}

export function getLoadingCopy(lang?: string): BootStageCopy {
  return COPY_BY_LOCALE[normalizeBootLocale(lang)];
}

export function getBootStageInfo(
  lang: string | undefined,
  pct: number,
  idx: number,
): { pct: number; stageText: string; tip: string } {
  const copy = getLoadingCopy(lang);
  const clampedPct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  const safeIdx = Math.max(0, Math.min(copy.stages.length - 1, Math.floor(Number(idx) || 0)));
  const tip = copy.tips[safeIdx % copy.tips.length];
  return {
    pct: clampedPct,
    stageText: copy.stages[safeIdx],
    tip,
  };
}

export interface LaunchIntroPolicyInput {
  autostart: boolean;
  prefersReducedMotion: boolean;
  uiAnim?: string;
}

export interface LaunchIntroTimeline {
  play: boolean;
  durationMs: number;
  wipeStartMs: number;
  skipUnlockMs: number;
}

export function computeLaunchIntroPlan(input: LaunchIntroPolicyInput): LaunchIntroTimeline {
  const disabled = input.autostart || input.prefersReducedMotion || input.uiAnim === 'off' || input.uiAnim === 'reduced';
  if (disabled) {
    return { play: false, durationMs: 0, wipeStartMs: 0, skipUnlockMs: 0 };
  }
  return {
    play: true,
    durationMs: 3600,
    wipeStartMs: 3060,
    skipUnlockMs: 240,
  };
}

export interface MatchLoadingConfigInput {
  lang?: string;
  teamAName?: string;
  teamACode?: string;
  teamBName?: string;
  teamBCode?: string;
  stadiumLabel?: string;
  weatherLabel?: string;
  todLabel?: string;
  formatLabel?: string;
  modeLabel?: string;
  seed?: number;
}

export interface MatchLoadingModel {
  teamAName: string;
  teamACode: string;
  teamBName: string;
  teamBCode: string;
  metaLine: string;
  headline: string;
  tip: string;
}

export function buildMatchLoadingModel(input: MatchLoadingConfigInput): MatchLoadingModel {
  const copy = getLoadingCopy(input.lang);
  const teamAName = (input.teamAName || 'COWBALL XI').trim();
  const teamBName = (input.teamBName || 'RIVAL FC').trim();
  const teamACode = (input.teamACode || teamAName.slice(0, 3)).toUpperCase();
  const teamBCode = (input.teamBCode || teamBName.slice(0, 3)).toUpperCase();

  const metaParts = [
    input.modeLabel,
    input.stadiumLabel,
    input.weatherLabel,
    input.todLabel,
    input.formatLabel,
  ].filter((part): part is string => typeof part === 'string' && part.trim().length > 0);

  const seedNum = Math.abs(Math.floor(Number(input.seed) || 0));
  const tip = copy.tips[seedNum % copy.tips.length];

  return {
    teamAName,
    teamACode,
    teamBName,
    teamBCode,
    metaLine: metaParts.join(' · '),
    headline: copy.kickoffReadyLabel,
    tip,
  };
}

export interface ShowcaseCamPose {
  px: number;
  py: number;
  pz: number;
  lx: number;
  ly: number;
  lz: number;
  fov: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothStep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Evaluates the FC Mobile-style 3D camera sweep during the Launch Intro:
 * 1) Low stadium fly-in across the illuminated center circle (t: 0 -> 0.34)
 * 2) Heroic 3/4 orbit spotlighting the 3D Cow captain, 3D Trophy & 3D Ball (t: 0.34 -> 0.85)
 * 3) Smooth crane pullback toward Matchday Hub overview right as the curtain wipes (t: 0.85 -> 1.0)
 */
export function evalLaunch3DCamSpline(progress: number, isPortrait: boolean): ShowcaseCamPose {
  const u = clamp01(Number.isFinite(progress) ? progress : 0);
  const distMul = isPortrait ? 1.96 : 1.0;
  const baseFov = isPortrait ? 60 : 43;

  if (u < 0.34) {
    const k = smoothStep(u / 0.34);
    return {
      px: lerpNum(-4.2 * distMul, -1.55 * distMul, k),
      py: lerpNum(2.75, 1.48, k),
      pz: lerpNum(6.8 * distMul, 4.05 * distMul, k),
      lx: lerpNum(-0.25, 0.0, k),
      ly: lerpNum(1.18, 0.98, k),
      lz: lerpNum(-0.4, 0.08, k),
      fov: lerpNum(baseFov + 4, baseFov, k),
    };
  }

  if (u < 0.85) {
    const k = smoothStep((u - 0.34) / 0.51);
    const orbitAng = lerpNum(-0.37, 0.40, k);
    const radius = lerpNum(4.32, 4.05, k) * distMul;
    return {
      px: Math.sin(orbitAng) * radius,
      py: lerpNum(1.48, 1.78, k),
      pz: Math.cos(orbitAng) * radius,
      lx: lerpNum(0.0, -0.04, k),
      ly: lerpNum(0.98, 1.02, k),
      lz: 0.08,
      fov: lerpNum(baseFov, baseFov - 2, k),
    };
  }

  const k = smoothStep((u - 0.85) / 0.15);
  const startAng = 0.40;
  const endAng = 0.24;
  const radius = lerpNum(4.05 * distMul, 7.2 * distMul, k);
  const ang = lerpNum(startAng, endAng, k);
  return {
    px: Math.sin(ang) * radius,
    py: lerpNum(1.78, 3.1, k),
    pz: Math.cos(ang) * radius,
    lx: lerpNum(-0.04, -0.8, k),
    ly: lerpNum(1.02, 1.05, k),
    lz: 0.05,
    fov: lerpNum(baseFov - 2, baseFov + 3, k),
  };
}

/**
 * Evaluates the low-angle broadcast Versus camera during the Pre-Match 3D Faceoff.
 * Portrait aspect pulls camera back & opens FOV so both 3D captains + center ball frame cleanly.
 */
export function evalMatchVs3DCam(progress: number, isPortrait: boolean): ShowcaseCamPose {
  const u = clamp01(Number.isFinite(progress) ? progress : 0);
  const k = smoothStep(u);
  const distMul = isPortrait ? 2.12 : 1.0;
  const fov = isPortrait ? 60 : 44;
  const swayX = Math.sin(k * Math.PI * 1.15) * (isPortrait ? 0.30 : 0.72);
  return {
    px: lerpNum(-0.78 * distMul, 0.78 * distMul, k) + swayX * 0.25,
    py: lerpNum(1.46, 1.70, k) + (isPortrait ? 0.44 : 0),
    pz: lerpNum(5.25 * distMul, 4.60 * distMul, k),
    lx: 0,
    ly: isPortrait ? 0.96 : 0.94,
    lz: 0.08,
    fov,
  };
}

export interface ShowcaseHeroMotion {
  heroLift: number;
  heroYawOffset: number;
  ballY: number;
  ballSpinY: number;
  ballSpinX: number;
  trophyYaw: number;
  beamSwing: number;
}

/**
 * Evaluates zero-allocation procedural motion parameters for the 3D showcase props & heroes.
 */
export function evalShowcaseHeroMotion(elapsedSec: number): ShowcaseHeroMotion {
  const t = Number.isFinite(elapsedSec) ? Math.max(0, elapsedSec) : 0;
  const hop = Math.abs(Math.sin(t * 4.4)) * 0.14;
  return {
    heroLift: hop,
    heroYawOffset: Math.sin(t * 2.1) * 0.14,
    ballY: 1.06 + Math.abs(Math.sin(t * 3.8 + 0.5)) * 0.42,
    ballSpinY: t * 2.6,
    ballSpinX: t * 1.4,
    trophyYaw: Math.sin(t * 1.35) * 0.35 + t * 0.55,
    beamSwing: Math.sin(t * 1.9) * 0.18,
  };
}
