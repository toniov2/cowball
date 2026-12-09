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
    editionLabel: 'MATCHDAY EDITION',
    introTagline: 'СТАДИОН ЗАРЯЖЕН · КИКОФФ 27',
    kickoffReadyLabel: 'Выход команд на поле',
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
    editionLabel: 'MATCHDAY EDITION',
    introTagline: 'STADIUM IGNITED · KICKOFF 27',
    kickoffReadyLabel: 'Teams entering the pitch',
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
    editionLabel: 'ÉDITION MATCHDAY',
    introTagline: 'STADE SOUS TENSION · COUP D’ENVOI 27',
    kickoffReadyLabel: 'Les équipes arrivent sur le terrain',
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
    editionLabel: 'EDICIÓN MATCHDAY',
    introTagline: 'ESTADIO ENCENDIDO · SAQUE INICIAL 27',
    kickoffReadyLabel: 'Los equipos saltan al césped',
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
    editionLabel: 'MATCHDAY SÜRÜMÜ',
    introTagline: 'STADYUM HAZIR · BAŞLAMA VURUŞU 27',
    kickoffReadyLabel: 'Takımlar sahaya çıkıyor',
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
    editionLabel: 'MATCHDAY BURAXILIŞI',
    introTagline: 'STADİON HAZIRDIR · START 27',
    kickoffReadyLabel: 'Komandalar meydana çıxır',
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
    durationMs: 2550,
    wipeStartMs: 2050,
    skipUnlockMs: 250,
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
