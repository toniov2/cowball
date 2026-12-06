/* Asset resolver for the single-file build.
 * - textures (WebP), banner art (JPEG/PNG/WebP), and short SFX are embedded into the HTML as data URIs;
 * - long music beds are streamed from the CDN mirror of the repository (kept out of the bundle). */
const texModules = import.meta.glob('./tex/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const imageModules = import.meta.glob('./images/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const audioModules = import.meta.glob('./audio/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const byBase = (mods: Record<string, string>): Record<string, string> => {
  const out: Record<string, string> = Object.create(null);
  for (const k of Object.keys(mods)) out[k.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '')] = mods[k]!;
  return out;
};
const TEX: Record<string, string> = { ...byBase(texModules), ...byBase(imageModules) };
const AUDIO = byBase(audioModules);

const findPrefix = (prefix: string): string | undefined => {
  const key = Object.keys(TEX).find((k) => k.startsWith(prefix));
  return key ? TEX[key] : undefined;
};

const bannerAliases: Record<string, string | undefined> = {
  'banner-hero': findPrefix('banner_stadium_hero'),
  'banner-jumbotron': findPrefix('banner_jumbotron_cup'),
  'banner-led-a': findPrefix('banner_led_sponsors_a'),
  'banner-led-b': findPrefix('banner_led_sponsors_b'),
  'banner-tunnel': findPrefix('banner_tunnel_walkout'),
};

for (const [alias, url] of Object.entries(bannerAliases)) {
  if (url) TEX[alias] = url;
}

if (typeof document !== 'undefined') {
  const rootStyle = document.documentElement.style;
  if (bannerAliases['banner-hero']) rootStyle.setProperty('--cb-hero-img', `url("${bannerAliases['banner-hero']}")`);
  if (bannerAliases['banner-tunnel']) rootStyle.setProperty('--cb-tunnel-img', `url("${bannerAliases['banner-tunnel']}")`);
  if (bannerAliases['banner-jumbotron']) rootStyle.setProperty('--cb-jumbotron-img', `url("${bannerAliases['banner-jumbotron']}")`);
}

const CDN_AUDIO = 'https://cdn.jsdelivr.net/gh/toniov2/cowball@main/assets/audio/';

export function resolveTextureUrl(input: string): string {
  if (/^(data:|blob:|https?:)/.test(input)) return input;
  const base = input.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '');
  return TEX[base] ?? input;
}

export function resolveAudioUrl(file: string): string {
  const base = file.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '');
  return AUDIO[base] ?? CDN_AUDIO + file.replace(/^.*\//, '');
}

(window as unknown as { __cbTexURL: (u: string) => string }).__cbTexURL = resolveTextureUrl;
