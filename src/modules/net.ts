import type { CoreBridgeApi } from './bridge';

export interface NetRuntimeHooks {
  getCore: () => CoreBridgeApi | null;
  getState: () => string;
  getScreen: () => string;
  getMatchCfg: () => Record<string, any> | null;
  getScore: () => number[];
  setScore: (sc: number[]) => void;
  getTimeLeft: () => number;
  setTimeLeft: (tl: number) => void;
  getIntroT: () => number;
  setIntroT: (v: number) => void;
  getIntroFull: () => boolean;
  setIntroFull: (v: boolean) => void;
  addClock: (dt: number) => void;
  getCows: () => any[];
  getBall: () => any;
  getPlayers: () => any[];
  setActive: (p: any, c: any) => void;
  gatherLocal: (p: any) => Record<string, any>;
  getBannerHtml: () => string;
  setBannerHtml: (html: string) => void;
  getCenterText: () => string;
  setCenterText: (text: string) => void;
  setGameState: (s: string) => void;
  startMatchDirect: (cfg: Record<string, any>) => void;
  beginOutroDirect: () => void;
  clearParticles: () => void;
  applyUIState: () => void;
  goalInNet: (dt: number) => void;
  spawnFirework: (x: number, y: number, z: number, color: number) => void;
  burstConfetti: (color: number) => void;
  goalFlash: () => void;
  addShake: (v: number) => void;
  getSideTeam: () => any[];
  dBall: (c: any) => number;
  sPan: (x: number) => number;
  setGoalState: (team: number) => void;
  getGoalTimers: () => { goalT: number; goalFx: number };
  setGoalTimers: (goalT: number, goalFx: number) => void;
  sfxGoal: (pan: number) => void;
  stopMusic: () => void;
  getOptList: (key: string) => Array<[string, string]>;
  toMenu: () => void;
}

const NETICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };
const NX_EMO = ['👏', '😂', '🔥', '😮', '👍', '😡'];
const NX_QUICK = ['Го!', 'GG', 'Ещё раз?', 'Минутку', 'Классный гол!'];
const NX_TIMES = [60, 90, 120, 180, 240, 300, 420, 600];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const netEsc = (s: unknown) =>
  String(s == null ? '' : s).replace(/[&<>"'`]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c] || c));
export const cleanNameV50 = (v: unknown, max = 14) =>
  String(v == null ? '' : v)
    .replace(/[\u0000-\u001f\u007f<>&"'`]/g, '')
    .trim()
    .slice(0, max);
const nq = (v: number) => Math.round(v * 100) / 100;
const nxFmt = (v: number) => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');

export function createNetModule(getHooks: () => NetRuntimeHooks | null) {
  const NET: Record<string, any> = {
    role: null as 'host' | 'guest' | null,
    pc: null as RTCPeerConnection | null,
    rel: null as RTCDataChannel | null,
    fast: null as RTCDataChannel | null,
    open: false,
    inp: { x: 0, y: 0, kick: false, pass: false, cross: false, sprint: false, sw: false },
    pend: { kick: false, pass: false, cross: false, sw: false },
    snap: null as Record<string, any> | null,
    guestRun: false,
    lastBn: null as string | null,
    code: '',
    roomCode: '',
    roomId: '',
    wsState: 'idle' as 'idle' | 'connecting' | 'waiting' | 'matched' | 'room' | 'error',
    ui: 'menu' as 'menu' | 'host' | 'join' | 'ready',
    msg: '',
    matchId: '',
    ranked: false,
  };

  const NX = {
    peer: '',
    chat: [] as Array<{ sys?: number; n?: string; m: string; me?: boolean }>,
    myRdy: false,
    peerRdy: false,
    ping: 0,
    cfg: null as Record<string, any> | null,
    series: { h: 0, g: 0, d: 0, hist: [] as Array<[number, number]> },
    hello: false,
  };

  const NET3V41 = {
    view: 'lobby' as 'lobby' | 'profile' | 'leaderboard' | 'friends' | 'cup' | 'daily' | 'achievements' | 'challenge',
    peerProfile: null as Record<string, any> | null,
    globalLeaderboard: [] as Array<Record<string, any>>,
    lbLoadedAt: 0,
  };

  let ws: WebSocket | null = null;
  let wsConnecting: Promise<WebSocket> | null = null;
  let netDropTimer: number | null = null;
  let nxToastT = 0;

  const $ = (id: string) => document.getElementById(id);

  function nxToast(t: string) {
    let el = $('nxToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'nxToast';
      el.className = 'nxToast';
      document.body.appendChild(el);
    }
    el.textContent = t;
    el.classList.add('on');
    clearTimeout(nxToastT);
    nxToastT = window.setTimeout(() => el?.classList.remove('on'), 2400);
  }

  function settingsObj(): Record<string, any> {
    const core = getHooks()?.getCore();
    return core ? core.getSettings() : {};
  }

  function saveAll() {
    getHooks()?.getCore()?.saveSettings();
  }

  function netNick() {
    return cleanNameV50(settingsObj().netNick) || 'Игрок';
  }

  function netRandId() {
    try {
      if (crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch {
      // ignore
    }
    return 'cb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function netProfile() {
    const s = settingsObj();
    let p = s.netProfileV41;
    if (!p || typeof p !== 'object' || Array.isArray(p)) p = {};
    const num = (v: unknown, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
    p.id = typeof p.id === 'string' && p.id.length < 90 ? p.id : netRandId();
    p.rating = clamp(Math.round(num(p.rating, 1000)), 0, 4000);
    ['games', 'wins', 'losses', 'draws', 'goalsFor', 'goalsAgainst', 'xp', 'rankedGames', 'rankedWins', 'rankedLosses', 'seasonGames', 'seasonWins', 'seasonGoals'].forEach(
      (k) => (p[k] = Math.max(0, Math.floor(num(p[k], 0)))),
    );
    p.history = Array.isArray(p.history) ? p.history.filter((x: any) => x && typeof x === 'object').slice(0, 30) : [];
    p.processed = Array.isArray(p.processed) ? p.processed.filter((x: any) => typeof x === 'string').slice(-40) : [];
    p.cosmetics = Array.isArray(p.cosmetics) ? p.cosmetics.filter((x: any) => typeof x === 'string').slice(0, 30) : [];
    p.seasonStart = num(p.seasonStart, Date.now());
    p.seasonNo = Math.max(1, Math.floor(num(p.seasonNo, 1)));
    p.seasonXp = Math.max(0, Math.floor(num(p.seasonXp, 0)));
    p.seasonClaimed = Array.isArray(p.seasonClaimed) ? p.seasonClaimed.filter((x: any) => [100, 250, 500].includes(Number(x))) : [];
    p.seasonTaskClaimed = Array.isArray(p.seasonTaskClaimed) ? p.seasonTaskClaimed.filter((x: any) => ['games', 'wins', 'goals'].includes(String(x))) : [];
    const days = 28 * 24 * 60 * 60 * 1000;
    const computed = Math.floor(Math.max(0, Date.now() - p.seasonStart) / days) + 1;
    if (computed > p.seasonNo) {
      p.seasonNo = computed;
      p.seasonXp = 0;
      p.seasonGames = 0;
      p.seasonWins = 0;
      p.seasonGoals = 0;
      p.seasonClaimed = [];
      p.seasonTaskClaimed = [];
    }
    s.netProfileV41 = p;
    return p;
  }

  function netRankName(r: number) {
    return r < 1100 ? 'Бронза' : r < 1300 ? 'Серебро' : r < 1500 ? 'Золото' : r < 1700 ? 'Платина' : r < 1900 ? 'Алмаз' : 'Чемпион';
  }

  function netProfilePublic() {
    const p = netProfile();
    return { id: p.id, name: netNick(), rating: p.rating, games: p.games, wins: p.wins, losses: p.losses, draws: p.draws, xp: p.xp, level: Math.floor(p.xp / 250) + 1 };
  }

  function netFriends() {
    const s = settingsObj();
    if (!Array.isArray(s.netFriendsV41)) s.netFriendsV41 = [];
    return s.netFriendsV41 as Array<Record<string, any>>;
  }

  function netUpsertFriend(raw: any) {
    if (!raw || typeof raw !== 'object') return;
    const name = String(raw.name || raw.n || 'Игрок').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 14) || 'Игрок';
    const id = typeof raw.id === 'string' ? raw.id.slice(0, 90) : '';
    if (id && id === netProfile().id) return;
    const list = netFriends();
    let f = list.find((x) => (id && x.id === id) || (!id && String(x.name).toLowerCase() === name.toLowerCase()));
    if (!f) {
      f = { id, name, rating: 1000, games: 0, wins: 0, losses: 0, draws: 0, lastSeen: Date.now() };
      list.push(f);
    }
    f.id = id || f.id || '';
    f.name = name;
    ['rating', 'games', 'wins', 'losses', 'draws'].forEach((k) => {
      if (Number.isFinite(Number(raw[k]))) f![k] = Math.max(0, Math.floor(Number(raw[k])));
    });
    f.lastSeen = Date.now();
    settingsObj().netFriendsV41 = list.filter((x) => x && typeof x.name === 'string').sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)).slice(0, 100);
  }

  async function syncCloudLeaderboard(force = false) {
    if (!force && Date.now() - NET3V41.lbLoadedAt < 15000) return;
    NET3V41.lbLoadedAt = Date.now();
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          NET3V41.globalLeaderboard = data.items;
          nxRefresh();
        }
      }
      const p = netProfile();
      await fetch(`/api/profiles/${encodeURIComponent(p.id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...netProfilePublic(), goals: p.goalsFor }),
      }).catch(() => {});
    } catch {
      // offline fallback
    }
  }

  function netSafeBanner(html: unknown) {
    const source = String(html || '').slice(0, 30000);
    const root = document.createElement('div');
    try {
      root.innerHTML = source;
    } catch {
      return '';
    }
    const allowed = new Set(['DIV', 'SPAN', 'B', 'SMALL', 'I', 'EM', 'STRONG', 'BR']);
    const walk = (node: Node) =>
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType !== 1) return;
        const el = ch as HTMLElement;
        if (!allowed.has(el.tagName)) {
          el.replaceWith(document.createTextNode(el.textContent || ''));
          return;
        }
        Array.from(el.attributes).forEach((a) => {
          if (a.name === 'class') el.setAttribute('class', String(a.value).replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 100));
          else if (a.name === 'style' && /^\s*--tc\s*:\s*#[0-9a-f]{3,8}\s*;?\s*$/i.test(a.value)) {
            el.setAttribute('style', '--tc:' + (a.value.match(/#[0-9a-f]{3,8}/i) || ['#ffffff'])[0]);
          } else el.removeAttribute(a.name);
        });
        walk(el);
      });
    walk(root);
    return root.innerHTML.slice(0, 30000);
  }

  async function netEnc(s: string) {
    try {
      if ((window as any).CompressionStream) {
        const cs = new (window as any).CompressionStream('deflate');
        const w = cs.writable.getWriter();
        w.write(new TextEncoder().encode(s));
        w.close();
        const u = new Uint8Array(await new Response(cs.readable).arrayBuffer());
        let b = '';
        u.forEach((x) => {
          b += String.fromCharCode(x);
        });
        return 'z' + btoa(b);
      }
    } catch {
      // fallback
    }
    return 'r' + btoa(unescape(encodeURIComponent(s)));
  }

  async function netDec(c: string) {
    c = String(c).replace(/\s+/g, '');
    if (c[0] === 'z') {
      const u = Uint8Array.from(atob(c.slice(1)), (ch) => ch.charCodeAt(0));
      const ds = new (window as any).DecompressionStream('deflate');
      const w = ds.writable.getWriter();
      w.write(u);
      w.close();
      return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer());
    }
    return decodeURIComponent(escape(atob(c.slice(1))));
  }

  const netIce = (pc: RTCPeerConnection) =>
    new Promise<boolean>((res) => {
      if (!pc || pc.iceGatheringState === 'complete') return res(true);
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        try {
          pc.removeEventListener('icegatheringstatechange', check);
        } catch {
          // ignore
        }
        res(pc.iceGatheringState === 'complete');
      };
      const check = () => {
        if (pc.iceGatheringState === 'complete') finish();
      };
      const timer = window.setTimeout(finish, 12000);
      pc.addEventListener('icegatheringstatechange', check);
    });

  function netWatchPC(pc: RTCPeerConnection) {
    pc.onconnectionstatechange = () => {
      const st = pc.connectionState;
      if (st === 'connected') {
        if (netDropTimer) clearTimeout(netDropTimer);
        netDropTimer = null;
        return;
      }
      if (st === 'failed' || st === 'closed') {
        netLost();
        return;
      }
      if (st === 'disconnected') {
        if (netDropTimer) clearTimeout(netDropTimer);
        netDropTimer = window.setTimeout(() => {
          if (NET.pc === pc && pc.connectionState !== 'connected') netLost();
        }, 10000);
      }
    };
  }

  function netSend(o: Record<string, unknown>, rel = false) {
    const ch = rel ? NET.rel : NET.fast;
    if (ch && ch.readyState === 'open') {
      try {
        ch.send(JSON.stringify(o));
      } catch {
        // ignore
      }
    }
  }

  function nxReset() {
    NX.peer = '';
    NX.chat = [];
    NX.myRdy = false;
    NX.peerRdy = false;
    NX.ping = 0;
    NX.cfg = null;
    NX.series = { h: 0, g: 0, d: 0, hist: [] };
    NX.hello = false;
  }

  function netReset() {
    const pc = NET.pc;
    NET.open = false;
    if (netDropTimer) clearTimeout(netDropTimer);
    netDropTimer = null;
    NET.pc = NET.rel = NET.fast = null;
    NET.role = null;
    NET.guestRun = false;
    NET.snap = null;
    NET.code = '';
    NET.roomCode = '';
    NET.roomId = '';
    NET.wsState = 'idle';
    NET.lastBn = null;
    try {
      if (pc) pc.close();
    } catch {
      // ignore
    }
    nxReset();
  }

  function netBind(dc: RTCDataChannel) {
    if (dc.label === 'rel') NET.rel = dc;
    else NET.fast = dc;
    dc.onopen = () => {
      if (NET.rel && NET.fast && NET.rel.readyState === 'open' && NET.fast.readyState === 'open' && !NET.open) {
        NET.open = true;
        NET.ui = 'ready';
        NET.wsState = 'idle';
        NET.msg = '';
        renderNet();
      }
    };
    dc.onmessage = (e) => {
      try {
        netRecv(JSON.parse(e.data));
      } catch {
        // ignore
      }
    };
    dc.onclose = () => {
      window.setTimeout(() => {
        if (NET.open && dc.readyState === 'closed') netLost();
      }, 10000);
    };
  }

  function netLost() {
    if (!NET.open && NET.ui === 'menu') return;
    const was = NET.open;
    NET.open = false;
    NET.guestRun = false;
    NET.ui = 'menu';
    NET.msg = was ? 'Соединение потеряно' : '';
    const hooks = getHooks();
    if (was && hooks) {
      if (hooks.getState() !== 'menu') {
        try {
          hooks.toMenu();
        } catch {
          // ignore
        }
      }
      netReset();
      try {
        renderNet();
        hooks.getCore()?.showScreen('net');
      } catch {
        // ignore
      }
    }
  }

  async function netHostManual() {
    if (typeof RTCPeerConnection === 'undefined') throw new Error('В этом браузере нет WebRTC.');
    netReset();
    NET.role = 'host';
    const pc = new RTCPeerConnection(NETICE);
    NET.pc = pc;
    netBind(pc.createDataChannel('rel', { ordered: true }));
    netBind(pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 }));
    netWatchPC(pc);
    await pc.setLocalDescription(await pc.createOffer());
    await netIce(pc);
    NET.code = await netEnc(JSON.stringify(pc.localDescription));
  }

  async function netJoinManual(code: string) {
    code = String(code || '').trim();
    if (!code || code.length > 180000) throw new Error('Код пустой или слишком большой');
    if (typeof RTCPeerConnection === 'undefined') throw new Error('В этом браузере нет WebRTC.');
    netReset();
    NET.role = 'guest';
    const pc = new RTCPeerConnection(NETICE);
    NET.pc = pc;
    pc.ondatachannel = (e) => netBind(e.channel);
    netWatchPC(pc);
    await pc.setRemoteDescription(JSON.parse(await netDec(code)));
    await pc.setLocalDescription(await pc.createAnswer());
    await netIce(pc);
    NET.code = await netEnc(JSON.stringify(pc.localDescription));
  }

  function sendWsJson(obj: Record<string, unknown>) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
    }
  }

  async function startAutoWebRtc(role: 'host' | 'guest', roomId: string) {
    if (typeof RTCPeerConnection === 'undefined') {
      NET.msg = 'WebRTC недоступен в этом браузере.';
      NET.wsState = 'error';
      renderNet();
      return;
    }
    const prevRoomId = roomId;
    const prevRoomCode = NET.roomCode;
    const oldPc = NET.pc;
    if (oldPc) {
      try {
        oldPc.close();
      } catch {
        // ignore
      }
    }
    NET.open = false;
    NET.rel = null;
    NET.fast = null;
    NET.role = role;
    NET.roomId = prevRoomId;
    NET.roomCode = prevRoomCode;
    const pc = new RTCPeerConnection(NETICE);
    NET.pc = pc;
    netWatchPC(pc);

    pc.onicecandidate = (ev) => {
      if (ev.candidate && NET.roomId) {
        sendWsJson({ type: 'signal:relay', roomId: NET.roomId, data: { ice: ev.candidate } });
      }
    };

    if (role === 'host') {
      netBind(pc.createDataChannel('rel', { ordered: true }));
      netBind(pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 }));
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendWsJson({ type: 'signal:relay', roomId: NET.roomId, data: { sdp: pc.localDescription } });
    } else {
      pc.ondatachannel = (e) => netBind(e.channel);
    }
    NET.msg = 'Автоматическое P2P-подключение…';
    renderNet();
  }

  async function handleRelayData(data: any) {
    const pc = NET.pc as RTCPeerConnection | null;
    if (!pc || !data) return;
    if (data.sdp) {
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      if (data.sdp.type === 'offer') {
        const ans = await pc.createAnswer();
        await pc.setLocalDescription(ans);
        sendWsJson({ type: 'signal:relay', roomId: NET.roomId, data: { sdp: pc.localDescription } });
      }
    } else if (data.ice) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(data.ice));
      } catch {
        // ignore stale candidate
      }
    }
  }

  function ensureWs(): Promise<WebSocket> {
    if (ws && ws.readyState === WebSocket.OPEN) return Promise.resolve(ws);
    if (wsConnecting) return wsConnecting;
    wsConnecting = new Promise((resolve, reject) => {
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const sock = new WebSocket(`${proto}//${location.host}/ws`);
      ws = sock;
      const to = window.setTimeout(() => {
        reject(new Error('Таймаут подключения к серверу'));
      }, 6000);
      sock.onopen = () => {
        clearTimeout(to);
        wsConnecting = null;
        sendWsJson({ type: 'profile:online', id: netProfile().id });
        resolve(sock);
      };
      sock.onerror = () => {
        clearTimeout(to);
        wsConnecting = null;
        reject(new Error('Сервер сигнализации недоступен'));
      };
      sock.onclose = () => {
        if (ws === sock) ws = null;
        wsConnecting = null;
        if (NET.wsState === 'waiting' || NET.wsState === 'room') {
          NET.wsState = 'idle';
          renderNet();
        }
      };
      sock.onmessage = (ev) => {
        try {
          onWsMessage(JSON.parse(ev.data));
        } catch {
          // ignore
        }
      };
    });
    return wsConnecting;
  }

  function onWsMessage(m: any) {
    if (!m || typeof m !== 'object') return;
    if (m.type === 'queue:waiting') {
      NET.wsState = 'waiting';
      NET.msg = `Ищем соперника… (в очереди: ${m.position || 1})`;
      renderNet();
    } else if (m.type === 'queue:cancelled') {
      NET.wsState = 'idle';
      NET.msg = '';
      renderNet();
    } else if (m.type === 'match:found' || m.type === 'room:matched') {
      NET.wsState = 'matched';
      NET.roomId = String(m.roomId || '');
      if (m.code) NET.roomCode = String(m.code);
      if (m.opponent?.name) NX.peer = cleanNameV50(m.opponent.name);
      void startAutoWebRtc(m.role === 'host' ? 'host' : 'guest', NET.roomId);
    } else if (m.type === 'room:created') {
      NET.wsState = 'room';
      NET.roomId = String(m.roomId || '');
      NET.roomCode = String(m.code || '');
      NET.msg = '';
      renderNet();
    } else if (m.type === 'signal:relay') {
      void handleRelayData(m.data);
    } else if (m.type === 'leaderboard' && Array.isArray(m.items)) {
      NET3V41.globalLeaderboard = m.items;
      nxRefresh();
    } else if (m.type === 'peer:disconnected') {
      if (NET.open) netLost();
      else {
        NET.msg = 'Соперник покинул комнату';
        NET.wsState = 'idle';
        renderNet();
      }
    } else if (m.type === 'error') {
      NET.wsState = 'error';
      NET.msg = String(m.message || 'Ошибка сервера');
      renderNet();
    }
  }

  function nxRefresh() {
    if (getHooks()?.getScreen() === 'net') renderNet();
  }

  function nxMsg(n: string, m: string, me: boolean) {
    NX.chat.push({ n, m, me });
    NX.chat = NX.chat.slice(-40);
    const c = $('nxChat');
    if (c) {
      c.innerHTML = nxChatHtml();
      c.scrollTop = c.scrollHeight;
    } else if (!me) nxToast('💬 ' + n + ': ' + m);
  }
  const nxChatHtml = () =>
    NX.chat.map((x) => (x.sys ? `<div class="nxSys">${netEsc(x.m)}</div>` : `<div class="nxBub ${x.me ? 'me' : ''}"><small>${netEsc(x.n)}</small>${netEsc(x.m)}</div>`)).join('') ||
    '<div class="nxSys">Напиши первое сообщение</div>';

  function nxEmo(e: string, mine: boolean) {
    if (!NX_EMO.includes(e)) return;
    if (mine) netSend({ t: 'emo', e }, true);
    const el = document.createElement('div');
    el.className = 'nxFloat';
    el.textContent = e;
    el.style.left = 15 + Math.random() * 70 + '%';
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 2300);
  }

  function nxRecord(sc: number[], side = 0) {
    const S = NX.series;
    const a = Number(sc[side] || 0);
    const b = Number(sc[side === 0 ? 1 : 0] || 0);
    if (a > b) S.h++;
    else if (a < b) S.g++;
    else S.d++;
    S.hist.unshift([a, b]);
    S.hist = S.hist.slice(0, 8);
  }

  function nxSendCfg() {
    if (NET.role !== 'host' || !NET.open) return;
    const hooks = getHooks();
    const s = settingsObj();
    const lab = (k: string, v: unknown) => {
      const opts = hooks ? hooks.getOptList(k) : [];
      return (opts.find((o) => o[0] === v) || [0, String(v)])[1];
    };
    netSend(
      {
        t: 'cfg',
        c: {
          time: nxFmt(Number(s.time) || 90),
          stadium: lab('stadium', s.stadium),
          weather: lab('weather', s.weather),
          tod: lab('tod', s.tod),
          format: Number(s.netFormatV41) || 5,
          ranked: !!s.netRankedV41,
        },
      },
      true,
    );
  }

  function netDailyProfile() {
    const p = netProfile();
    const d = new Date();
    const key = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    if (p.dailyDate !== key) {
      p.dailyDate = key;
      p.dailyGames = 0;
      p.dailyWins = 0;
      p.dailyGoals = 0;
      p.dailyClaimed = [];
    }
    ['dailyGames', 'dailyWins', 'dailyGoals'].forEach((k) => (p[k] = Math.max(0, Math.floor(Number(p[k]) || 0))));
    if (!Array.isArray(p.dailyClaimed)) p.dailyClaimed = [];
    if (!Array.isArray(p.achievementClaimed)) p.achievementClaimed = [];
    settingsObj().netProfileV41 = p;
    return p;
  }

  function netApplyProfileResult(sc: number[], localSide: number, matchId: string) {
    const hooks = getHooks();
    const cfg = hooks?.getMatchCfg();
    if (!NET.open || !cfg || !cfg.net || !Array.isArray(sc) || sc.length < 2) return false;
    const p = netProfile();
    const mid = String(matchId || NET.matchId || cfg.netMatchId || 'match-' + Date.now());
    if (p.processed.includes(mid)) return false;
    const own = Number(sc[localSide] || 0);
    const opp = Number(sc[localSide === 0 ? 1 : 0] || 0);
    const peer = String(NX.peer || NET3V41.peerProfile?.name || 'Соперник').slice(0, 14);
    const result = own > opp ? 'Победа' : own < opp ? 'Поражение' : 'Ничья';
    p.games++;
    p.goalsFor += own;
    p.goalsAgainst += opp;
    p.seasonGames++;
    p.seasonGoals += own;
    if (own > opp) {
      p.wins++;
      p.seasonWins++;
    } else if (own < opp) p.losses++;
    else p.draws++;
    const xp = 30 + (own > opp ? 25 : own === opp ? 10 : 0) + Math.min(20, own * 2);
    p.xp += xp;
    p.seasonXp += xp;
    if (cfg.netRanked) {
      const otherRating = clamp(Number(NET3V41.peerProfile?.rating) || 1000, 0, 4000);
      const expected = 1 / (1 + Math.pow(10, (otherRating - p.rating) / 400));
      const actual = own > opp ? 1 : own < opp ? 0 : 0.5;
      p.rating = clamp(Math.round(p.rating + 32 * (actual - expected)), 0, 4000);
      p.rankedGames++;
      if (own > opp) p.rankedWins++;
      else if (own < opp) p.rankedLosses++;
    }
    p.history.unshift({ mid, result, own, opp, peer, ranked: !!cfg.netRanked, ts: Date.now(), rating: p.rating });
    p.history = p.history.slice(0, 30);
    p.processed.push(mid);
    p.processed = p.processed.slice(-40);
    const dp = netDailyProfile();
    dp.dailyGames++;
    dp.dailyGoals += Math.max(0, Math.floor(own));
    if (own > opp) dp.dailyWins++;
    settingsObj().netProfileV41 = p;
    netUpsertFriend(NET3V41.peerProfile || { name: peer });
    netCupAutoRecord(sc, localSide);
    saveAll();
    void syncCloudLeaderboard(true);
    return true;
  }

  function guestStart(m: any) {
    const hooks = getHooks();
    if (!hooks) return;
    const core = hooks.getCore();
    if (!core) return;
    const s = settingsObj();
    NET.matchId = String(m.mid || '');
    NET.ranked = !!m.ranked;
    s.netFormatV41 = [2, 3, 5, 11].includes(Number(m.size)) ? Number(m.size) : 5;
    s.netRankedV41 = !!m.ranked;
    try {
      s.time = m.time;
      if (m.stadium) s.stadium = m.stadium;
      if (m.tod) s.tod = m.tod;
      if (m.weather) s.weather = m.weather;
    } catch {
      // ignore
    }
    s.localTouchV21 = false;
    NET.snap = null;
    NET.guestRun = true;
    NET.lastBn = null;
    hooks.startMatchDirect({
      tA: core.teamById(m.a),
      tB: core.teamById(m.b),
      size: s.netFormatV41,
      versus: true,
      ko: false,
      noTactics: true,
      net: true,
      netRanked: !!m.ranked,
      netMatchId: NET.matchId,
    });
    hooks.clearParticles();
    core.setScreen(null);
    hooks.applyUIState();
  }

  function guestGoal(m: any) {
    const hooks = getHooks();
    if (!hooks) return;
    hooks.setScore(m.sc.slice());
    hooks.setGoalTimers(0, 0);
    hooks.setGoalState(m.team);
    hooks.goalFlash();
    hooks.addShake(0.36);
    hooks.sfxGoal(hooks.sPan(hooks.getBall().x));
    hooks.stopMusic();
    hooks.burstConfetti(hooks.getSideTeam()[m.team]?.c1 || 0xffffff);
  }

  function netRecv(m: any) {
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    const hooks = getHooks();
    switch (m.t) {
      case 'hi':
        NX.peer = String(m.n || 'Друг').slice(0, 14);
        NX.chat.push({ sys: 1, m: NX.peer + ' в лобби' });
        if (NET.role === 'host') nxSendCfg();
        netSend({ t: 'pf', p: netProfilePublic() }, true);
        nxRefresh();
        return;
      case 'pf': {
        const raw = m.p;
        if (!raw || typeof raw !== 'object') return;
        const pf = {
          id: typeof raw.id === 'string' ? raw.id.slice(0, 90) : '',
          name: String(raw.name || 'Игрок').replace(/[\u0000-\u001f]/g, '').slice(0, 14),
          rating: clamp(Math.floor(Number(raw.rating) || 1000), 0, 4000),
          games: Math.max(0, Math.floor(Number(raw.games) || 0)),
          wins: Math.max(0, Math.floor(Number(raw.wins) || 0)),
          losses: Math.max(0, Math.floor(Number(raw.losses) || 0)),
          draws: Math.max(0, Math.floor(Number(raw.draws) || 0)),
          xp: Math.max(0, Math.floor(Number(raw.xp) || 0)),
          level: Math.max(1, Math.floor(Number(raw.level) || 1)),
        };
        NET3V41.peerProfile = pf;
        NX.peer = pf.name;
        netUpsertFriend(pf);
        saveAll();
        if (NET.open) nxRefresh();
        return;
      }
      case 'chat':
        nxMsg(NX.peer || 'Друг', String(m.m || '').slice(0, 140), false);
        return;
      case 'rdy':
        NX.peerRdy = !!m.v;
        nxRefresh();
        return;
      case 'resetReady':
        if (NET.role === 'guest') {
          NX.myRdy = false;
          nxRefresh();
        }
        return;
      case 'emo':
        nxEmo(String(m.e || ''), false);
        return;
      case 'ping':
        netSend({ t: 'pong', ts: m.ts }, true);
        return;
      case 'pong':
        NX.ping = Math.round(performance.now() - m.ts);
        nxPingUi();
        return;
      case 'cfg':
        NX.cfg = m.c;
        nxRefresh();
        return;
      case 'inp':
        if (NET.role === 'host') {
          const o = m.o && typeof m.o === 'object' ? m.o : {};
          const clean = {
            x: clamp(Number(o.x) || 0, -1, 1),
            y: clamp(Number(o.y) || 0, -1, 1),
            kick: !!o.kick,
            pass: !!o.pass,
            cross: !!o.cross,
            sprint: !!o.sprint,
            sw: !!o.sw,
          };
          NET.inp = clean;
          ['kick', 'pass', 'cross', 'sw'].forEach((k) => {
            if ((clean as any)[k]) (NET.pend as any)[k] = true;
          });
        }
        return;
      case 'snap':
        if (NET.role === 'guest') {
          if (!Array.isArray(m.c) || m.c.length > 22 || !Array.isArray(m.b) || m.b.length < 5 || !Array.isArray(m.sc) || m.sc.length < 2) return;
          if (m.bn !== undefined) m.bn = netSafeBanner(m.bn);
          m.sc = m.sc.slice(0, 2).map((v: any) => clamp(Math.floor(Number(v) || 0), 0, 999));
          NET.snap = m;
        }
        return;
      case 'start':
        if (NET.role === 'guest') {
          NX.myRdy = false;
          guestStart(m);
        }
        return;
      case 'goal':
        if (NET.role === 'guest') guestGoal(m);
        return;
      case 'end':
        if (NET.role === 'guest' && hooks) {
          const sc = Array.isArray(m.sc) ? m.sc.slice(0, 2).map((v: any) => clamp(Math.floor(Number(v) || 0), 0, 999)) : null;
          if (sc) {
            netApplyProfileResult(sc, 1, NET.matchId || hooks.getMatchCfg()?.netMatchId);
            nxRecord(sc, 1);
            hooks.setScore(sc);
          }
          NX.myRdy = false;
          hooks.setTimeLeft(0);
          NET.guestRun = true;
          hooks.beginOutroDirect();
          if (sc) netSend({ t: 'pf', p: netProfilePublic() }, true);
        }
        return;
    }
  }

  function nxQ() {
    return NX.ping <= 0 ? '' : NX.ping < 80 ? 'good' : NX.ping < 160 ? 'mid' : 'bad';
  }
  function nxPingUi() {
    ['nxPing', 'nxHudPing'].forEach((id) => {
      const e = $(id);
      if (e) {
        e.textContent = '📶 ' + (NX.ping || '…') + ' мс';
        e.className = 'nxPing ' + nxQ();
      }
    });
  }
  function nxHud() {
    const hooks = getHooks();
    if (!hooks) return;
    let h = $('nxHud');
    if (!h) {
      h = document.createElement('div');
      h.id = 'nxHud';
      h.className = 'nxHud hide';
      h.innerHTML = '<span id="nxHudPing" class="nxPing">📶</span>' + NX_EMO.map((e) => `<button data-a="netEmo" data-v="${e}">${e}</button>`).join('');
      document.body.appendChild(h);
    }
    const cfg = hooks.getMatchCfg();
    const on = !!(NET.open && cfg && cfg.net && hooks.getState() !== 'menu' && hooks.getScreen() !== 'net');
    h.classList.toggle('hide', !on);
  }

  function netCupResetDownstream(cup: any, round: number) {
    for (let r = round + 1; r < cup.rounds.length; r++) {
      const prev = cup.rounds[r - 1];
      const cur = cup.rounds[r];
      cur.forEach((m: any, i: number) => {
        const a = (prev[i * 2] && prev[i * 2].winner) || null;
        const b = (prev[i * 2 + 1] && prev[i * 2 + 1].winner) || null;
        if (m.a !== a || m.b !== b) {
          m.a = a;
          m.b = b;
          m.scoreA = null;
          m.scoreB = null;
          m.winner = null;
        }
      });
    }
  }
  function netCupScore(round: number, idx: number, sa: number, sb: number, source = 'manual') {
    const s = settingsObj();
    const cup = s.netCupV41;
    if (!cup || !cup.rounds[round] || !cup.rounds[round][idx]) return false;
    const m = cup.rounds[round][idx];
    if (!m.a || !m.b) return false;
    sa = Number(sa);
    sb = Number(sb);
    if (!Number.isInteger(sa) || !Number.isInteger(sb) || sa < 0 || sb < 0 || sa > 99 || sb > 99) return false;
    m.scoreA = sa;
    m.scoreB = sb;
    m.winner = sa === sb ? null : sa > sb ? m.a : m.b;
    m.source = source;
    m.updated = Date.now();
    if (!Array.isArray(cup.history)) cup.history = [];
    cup.history.unshift({ round, idx, a: m.a, b: m.b, score: [sa, sb], winner: m.winner, source, ts: Date.now() });
    cup.history = cup.history.slice(0, 40);
    netCupResetDownstream(cup, round);
    s.netCupV41 = cup;
    saveAll();
    if (sa === sb) nxToast('Ничья в кубке: сыграй переигровку или введи пенальти вручную.');
    return true;
  }
  function netCupAutoRecord(sc: number[], localSide: number) {
    const cup = settingsObj().netCupV41;
    if (!cup || !Array.isArray(cup.rounds)) return false;
    const me = netNick();
    const peer = cleanNameV50(NX.peer || NET3V41.peerProfile?.name || '');
    if (!peer) return false;
    const own = Number(sc[localSide] || 0);
    const other = Number(sc[localSide === 0 ? 1 : 0] || 0);
    for (let r = 0; r < cup.rounds.length; r++) {
      for (let i = 0; i < cup.rounds[r].length; i++) {
        const m = cup.rounds[r][i];
        if (!m || !m.a || !m.b || m.winner !== null) continue;
        if (m.a === me && m.b === peer) return netCupScore(r, i, own, other, 'online');
        if (m.a === peer && m.b === me) return netCupScore(r, i, other, own, 'online');
      }
    }
    return false;
  }

  function netExtraNavHTML() {
    const tabs: Array<[string, string]> = [
      ['lobby', '🎮 Лобби'], ['profile', '👤 Профиль'], ['leaderboard', '🏆 Рейтинг'], ['friends', '👥 Друзья'],
      ['cup', '🥇 Кубок'], ['daily', '📆 Задания'], ['achievements', '🏅 Достижения'], ['challenge', '🤝 Вызов'],
    ];
    return `<div class="nxQuick c42NetNav" style="margin:0 0 12px">${tabs.map(([v, l]) => `<button data-a="netView" data-v="${v}" class="${NET3V41.view === v ? 'pri' : ''}">${l}</button>`).join('')}</div>`;
  }

  function renderNet() {
    const b = $('netBody');
    if (!b) return;
    const s = settingsObj();
    const nav = netExtraNavHTML();
    const ans = $('netAnswer') as HTMLTextAreaElement | null;
    const av = ans ? ans.value : '';
    const ci = $('nxChatIn') as HTMLInputElement | null;
    const cv = ci ? ci.value : '';
    const cf = ci && document.activeElement === ci;

    if (NET3V41.view === 'profile') {
      const p = netProfile();
      const tasks = [
        { id: 'games', n: 'Сыграй 3 онлайн-матча', v: p.seasonGames, goal: 3, xp: 100 },
        { id: 'wins', n: 'Выиграй 2 матча', v: p.seasonWins, goal: 2, xp: 100 },
        { id: 'goals', n: 'Забей 10 голов', v: p.seasonGoals, goal: 10, xp: 150 },
      ];
      const rewards = [
        { v: 100, n: 'Значок «Новичок сезона»', icon: '🌟' },
        { v: 250, n: 'Значок «Сильный соперник»', icon: '⚡' },
        { v: 500, n: 'Значок «Легенда Cowball»', icon: '👑' },
      ];
      b.innerHTML = nav + `<div class="nxHero"><div class="nxGlobe">🐮</div><div><h2>Профиль ${netEsc(netNick())}</h2><p>${netRankName(p.rating)} · уровень ${Math.floor(p.xp / 250) + 1} · сезон ${p.seasonNo}</p></div></div>
      <div class="nxPanel"><h3>Никнейм</h3><input id="nxNick" class="nxIn" maxlength="14" value="${netEsc(netNick())}" placeholder="Твой ник"></div>
      <div class="nxGrid"><div class="nxPanel"><small>Рейтинг</small><h2>${p.rating}</h2><p class="help sm">${netRankName(p.rating)}</p></div><div class="nxPanel"><small>Матчи</small><h2>${p.games}</h2><p class="help sm">${p.wins}В · ${p.draws}Н · ${p.losses}П</p></div><div class="nxPanel"><small>Голы</small><h2>${p.goalsFor}</h2><p class="help sm">Пропущено: ${p.goalsAgainst}</p></div><div class="nxPanel"><small>Опыт</small><h2>${p.xp} XP</h2></div></div>
      <div class="nxPanel"><h3>Задания сезона</h3>${tasks.map((t) => {
        const claimed = p.seasonTaskClaimed.includes(t.id);
        const done = t.v >= t.goal;
        return `<div class="nxPanel"><b>${t.n}</b><p class="help sm">${Math.min(t.v, t.goal)} / ${t.goal} · ${t.xp} XP</p><div class="uxProg"><u style="width:${Math.min(100, (t.v / t.goal) * 100)}%"></u></div><button class="nxB ${claimed ? 'wait' : 'pri'}" data-a="netClaimTask" data-v="${t.id}" ${!done || claimed ? 'disabled' : ''}>${claimed ? 'Получено' : done ? 'Забрать XP' : 'Продолжай играть'}</button></div>`;
      }).join('')}</div>
      <div class="nxPanel"><h3>Награды сезона</h3>${rewards.map((r) => `<div class="nxRow"><span>${r.icon} ${r.n} · ${r.v} XP</span><button class="nxB ${p.seasonClaimed.includes(r.v) ? 'wait' : 'pri'}" data-a="netClaimReward" data-v="${r.v}" ${p.seasonXp < r.v || p.seasonClaimed.includes(r.v) ? 'disabled' : ''}>${p.seasonClaimed.includes(r.v) ? 'Получено' : p.seasonXp < r.v ? 'Нужно ' + r.v + ' XP' : 'Забрать'}</button></div>`).join('')}</div>
      <div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    if (NET3V41.view === 'leaderboard') {
      void syncCloudLeaderboard(false);
      const self = netProfile();
      const rows: any[] = [
        { id: self.id, name: netNick(), rating: self.rating, games: self.games, wins: self.wins, isMe: true },
        ...NET3V41.globalLeaderboard.map((r) => ({ id: r.id, name: r.name, rating: Number(r.rating) || 1000, games: Number(r.games) || 0, wins: Number(r.wins) || 0 })),
        ...netFriends().map((f) => ({ id: f.id, name: f.name, rating: Number(f.rating) || 1000, games: Number(f.games) || 0, wins: Number(f.wins) || 0 })),
      ];
      if (NET3V41.peerProfile) rows.push(NET3V41.peerProfile);
      const uniq = new Map<string, any>();
      rows.forEach((x) => {
        const k = x.id || String(x.name).toLowerCase();
        if (!uniq.has(k) || x.isMe) uniq.set(k, x);
      });
      const sorted = Array.from(uniq.values()).sort((a, b) => b.rating - a.rating);
      b.innerHTML = nav + `<div class="nxHero"><div class="nxGlobe">📊</div><div><h2>Таблица лидеров</h2><p>Мировой рейтинг сервера Cowball и знакомые соперники.</p></div></div>
      <div class="nxPanel">${sorted.map((r, i) => `<div class="nxRow" style="border-bottom:1px solid var(--line);padding:8px 0"><b style="width:28px">${i + 1}</b><span style="flex:1">${r.isMe ? '⭐ ' : ''}${netEsc(r.name)}<small style="display:block;color:var(--mut)">${r.games || 0} матчей · ${r.wins || 0} побед</small></span><b>${r.rating}</b><span class="nxPing">${netRankName(r.rating)}</span></div>`).join('')}</div>
      <div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    if (NET3V41.view === 'friends') {
      const list = netFriends().slice().sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
      b.innerHTML = nav + `<div class="nxHero"><div class="nxGlobe">👥</div><div><h2>Друзья и соперники</h2><p>Создай комнату за 1 клик и отправь другу короткий 6-значный код или ссылку.</p></div></div>
      <div class="nxPanel"><h3>Недавно встречались</h3>${list.map((f) => `<div class="nxRow" style="border-bottom:1px solid var(--line);padding:8px 0"><span class="nxAv">🐮</span><span style="flex:1"><b>${netEsc(f.name)}</b><small style="display:block;color:var(--mut)">${f.games || 0} матчей · ${netRankName(Number(f.rating) || 1000)}</small></span><b>${Number(f.rating) || 1000}</b></div>`).join('') || '<p class="help">Список пока пуст.</p>'}</div>
      <div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    if (NET3V41.view === 'cup') {
      const cup = s.netCupV41;
      let ch = '';
      if (!cup) {
        ch = `<div class="nxHero"><div class="nxGlobe">🏆</div><div><h2>Онлайн-кубок</h2><p>Сетка плей-офф на 4 или 8 участников.</p></div></div><div class="nxTiles"><button class="nxT pri" data-a="netCupCreate" data-v="4"><i>🏆</i><b>Кубок на 4</b><small>Полуфиналы и финал</small></button><button class="nxT" data-a="netCupCreate" data-v="8"><i>🥇</i><b>Кубок на 8</b><small>Четвертьфиналы и далее</small></button></div>`;
      } else {
        ch = `<div class="nxHero"><div class="nxGlobe">🏆</div><div><h2>${netEsc(cup.name || 'Cowball Online Cup')}</h2><p>${cup.size} участника</p></div></div><div class="nxPanel"><h3>Имена участников</h3><div class="nxGrid">${cup.players.map((p: string, i: number) => `<label class="nxF">Участник ${i + 1}<input class="nxIn" maxlength="14" data-cup-player="${i}" value="${netEsc(p)}"></label>`).join('')}</div><div class="nxRow"><button class="nxB pri" data-a="netCupSavePlayers">Сохранить имена</button><button class="nxB danger" data-a="netCupReset">Удалить кубок</button></div></div>`;
        cup.rounds.forEach((round: any[], ri: number) => {
          const label = ri === cup.rounds.length - 1 ? 'Финал' : ri === cup.rounds.length - 2 ? 'Полуфиналы' : 'Четвертьфиналы';
          ch += `<div class="nxPanel"><h3>${label}</h3><div class="nxGrid">${round.map((m, mi) => {
            const ready = !!(m.a && m.b);
            return `<div class="nxPanel"><b>${netEsc(m.a || 'Ожидает')}</b> <span class="help sm">VS</span> <b>${netEsc(m.b || 'Ожидает')}</b>${m.winner ? `<p class="nxOk">Победитель: ${netEsc(m.winner)}</p>` : ''}<div class="nxRow"><input class="nxIn" type="number" min="0" max="99" data-cup-sa="${ri}-${mi}" value="${m.scoreA === null ? '' : m.scoreA}" style="width:64px" ${ready ? '' : 'disabled'}><span>:</span><input class="nxIn" type="number" min="0" max="99" data-cup-sb="${ri}-${mi}" value="${m.scoreB === null ? '' : m.scoreB}" style="width:64px" ${ready ? '' : 'disabled'}><button class="nxB" data-a="netCupScore" data-r="${ri}" data-i="${mi}" ${ready ? '' : 'disabled'}>Ок</button></div></div>`;
          }).join('')}</div></div>`;
        });
      }
      b.innerHTML = nav + ch + `<div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    if (NET3V41.view === 'daily') {
      const p = netDailyProfile();
      const tasks = [
        { id: 'play', title: 'Сыграй онлайн-матч', value: p.dailyGames, goal: 1, xp: 50, icon: '🎮' },
        { id: 'win', title: 'Выиграй онлайн-матч', value: p.dailyWins, goal: 1, xp: 60, icon: '🏆' },
        { id: 'goals', title: 'Забей 3 гола онлайн', value: p.dailyGoals, goal: 3, xp: 60, icon: '⚽' },
      ];
      b.innerHTML = nav + `<div class="nxHero"><div class="nxGlobe">📆</div><div><h2>Ежедневные задания</h2><p>Задания обновляются каждый день.</p></div></div>
      ${tasks.map((t) => {
        const done = t.value >= t.goal;
        const claimed = p.dailyClaimed.includes(t.id);
        return `<div class="c42Panel"><div class="c42TaskHead"><span>${t.icon} ${t.title}</span><b>+${t.xp} XP</b></div><div class="uxProg"><u style="width:${Math.min(100, (t.value / t.goal) * 100)}%"></u></div><button class="nxB ${done && !claimed ? 'pri' : ''}" data-a="netDailyClaimV42" data-v="${t.id}" ${!done || claimed ? 'disabled' : ''}>${claimed ? 'Получено' : done ? 'Забрать' : `${Math.min(t.goal, t.value)}/${t.goal}`}</button></div>`;
      }).join('')}
      <div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    if (NET3V41.view === 'achievements') {
      const p = netDailyProfile();
      const claimed = new Set(p.achievementClaimed);
      const list = [
        { id: 'debut', title: 'Первый выход в сеть', desc: 'Сыграй первый онлайн-матч', icon: '🌐', goal: p.games >= 1, xp: 40 },
        { id: 'fivewins', title: 'Пять побед', desc: 'Выиграй 5 онлайн-матчей', icon: '🔥', goal: p.wins >= 5, xp: 80 },
        { id: 'goals25', title: 'Голевая машина', desc: 'Забей 25 голов в онлайне', icon: '⚽', goal: p.goalsFor >= 25, xp: 80 },
        { id: 'ranked5', title: 'Рейтинговый игрок', desc: 'Сыграй 5 рейтинговых матчей', icon: '📈', goal: p.rankedGames >= 5, xp: 100 },
      ];
      b.innerHTML = nav + `<div class="c42AchGrid">${list.map((a) => {
        const got = claimed.has(a.id);
        return `<div class="c42Ach ${a.goal ? 'unlocked' : ''}"><div class="c42AchIcon">${a.icon}</div><b>${a.title}</b><p>${a.desc}</p><button class="nxB ${a.goal && !got ? 'pri' : ''}" data-a="netClaimAchievementV42" data-v="${a.id}" ${!a.goal || got ? 'disabled' : ''}>${got ? 'Получено' : a.goal ? 'Забрать +' + a.xp + ' XP' : 'Закрыто'}</button></div>`;
      }).join('')}</div><div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    if (NET3V41.view === 'challenge') {
      const p = netDailyProfile();
      b.innerHTML = nav + `<div class="nxPanel"><h3>Карточка игрока</h3><div class="c42ShareCard"><div class="c42ShareLogo">🐮</div><div><b>${netEsc(netNick())}</b><small>${netRankName(p.rating)} · Рейтинг ${p.rating} · ${p.wins} побед</small></div></div><div class="nxRow"><button class="nxB pri" data-a="netShareCardV42">📤 Поделиться карточкой</button><button class="nxB" data-a="netCopyDiagnosticsV42">📋 Диагностика</button></div></div><div class="nxRow"><button class="nxB" data-a="netView" data-v="lobby">← В лобби</button></div>`;
      return;
    }

    /* ---------- Lobby View (В1 Auto-WebRTC + Manual Fallback) ---------- */
    const u = NET.ui;
    const msg = NET.msg ? `<div class="nxMsg">${netEsc(NET.msg)}</div>` : '';
    let h = nav;
    if (u === 'menu') {
      const roomInvite = NET.roomCode ? `${location.origin}${location.pathname}?room=${NET.roomCode}` : '';
      h += `<div class="nxHero"><div class="nxGlobe">🌐</div><div><h2>Онлайн-арена Cowball</h2><p>Быстрый матч по рейтингу или комната с другом по 6-значному коду — без ручного копирования SDP.</p></div></div>${msg}
      <label class="nxF">Твой ник<input id="nxNick" class="nxIn" maxlength="14" value="${netEsc(netNick())}" placeholder="Игрок"></label>
      ${NET.wsState === 'waiting'
        ? `<div class="nxPanel netWsBox"><div class="nxWait"><i></i> Поиск соперника по рейтингу…</div><button class="nxB danger" data-a="netQuickCancel">Отменить поиск</button></div>`
        : NET.wsState === 'room' && NET.roomCode
        ? `<div class="nxPanel netWsBox"><h3>Комната готова! Код: <b class="netRoomCode">${netEsc(NET.roomCode)}</b></h3><p class="help sm">Отправь этот код или ссылку другу — подключение произойдёт автоматически.</p><div class="nxRow wrap"><button class="nxB pri" data-a="netCopyInvite">📋 Скопировать ссылку (${netEsc(roomInvite)})</button><button class="nxB" data-a="netLeave">Закрыть комнату</button></div></div>`
        : `<div class="nxAutoGrid">
          <button class="nxT pri" data-a="netQuickMatch"><i>⚡</i><b>Быстрый матч</b><small>Автоподбор соперника через сервер</small></button>
          <button class="nxT" data-a="netWsCreate"><i>🏠</i><b>Создать комнату</b><small>Короткий код и ссылка-приглашение</small></button>
        </div>
        <div class="nxPanel netJoinBar"><h3>Войти по коду комнаты</h3><div class="nxRow"><input id="nxRoomCodeIn" class="nxIn" maxlength="10" placeholder="Например, K7P9M2" style="text-transform:uppercase;letter-spacing:2px;font-weight:800"><button class="nxB pri" data-a="netWsJoin">Войти</button></div></div>`}
      <details class="nxManualFall"><summary>Ручной P2P-обмен кодами (резерв без сервера)</summary>
        <div class="nxTiles" style="margin-top:10px"><button class="nxT" data-a="netHost"><i>🗝️</i><b>Создать SDP-код</b><small>Без сигнализации сервера</small></button><button class="nxT" data-a="netJoinUi"><i>🔑</i><b>Ввести SDP-код</b><small>Ручной режим</small></button></div>
      </details>`;
    } else if (u === 'host') {
      h += `<p class="help"><b>1.</b> Отправь код другу. <b>2.</b> Вставь ответный код ниже.</p>${msg}
      <label class="nxF">Твой SDP-код<textarea id="netCode" class="nxIn nxTa" readonly>${netEsc(NET.code || 'Создаём код…')}</textarea></label>
      <div class="nxRow"><button class="nxB" data-a="netCopy">📋 Копировать</button></div>
      <label class="nxF">Ответ друга<textarea id="netAnswer" class="nxIn nxTa" placeholder="Вставь ответ друга…"></textarea></label>
      <div class="nxRow"><button class="nxB pri" data-a="netAccept">Подключиться</button><button class="nxB" data-a="netLeave">Отмена</button></div>`;
    } else if (u === 'join') {
      h += `<p class="help">Вставь SDP-код хоста и нажми «Создать ответ».</p>${msg}
      <label class="nxF">Код хоста<textarea id="netAnswer" class="nxIn nxTa" placeholder="Вставь код хоста…"></textarea></label>
      <div class="nxRow"><button class="nxB pri" data-a="netAnswerGo">Создать ответ</button><button class="nxB" data-a="netLeave">Отмена</button></div>
      ${NET.code ? `<label class="nxF">Твой ответ<textarea id="netCode" class="nxIn nxTa" readonly>${netEsc(NET.code)}</textarea></label><div class="nxRow"><button class="nxB" data-a="netCopy">📋 Копировать</button></div>` : ''}`;
    } else {
      const host = NET.role === 'host';
      const S = NX.series;
      const peer = NX.peer || 'Друг';
      const fmt = Number(s.netFormatV41) || 5;
      const ranked = !!s.netRankedV41;
      const hooks = getHooks();
      const sel = (k: string, lb: string, opts: Array<[string | number, string]>, val: unknown) =>
        `<label class="nxF">${lb}<select class="nxIn" data-nc="${k}">${opts.map((o) => `<option value="${o[0]}" ${String(o[0]) === String(val) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
      const cfg = NX.cfg;
      const pl = (nm: string, role: string, rdy: boolean, ic: string) =>
        `<div class="nxPl ${rdy ? 'rdy' : ''}"><div class="nxAv">${ic}</div><b>${netEsc(nm)}</b><small>${role}</small><em>${rdy ? '✅ Готов' : '⏳ Не готов'}</em></div>`;
      h += `${host ? `<div class="nxPanel"><h3>Формат и рейтинг</h3><label class="nxF">Формат команд<select class="nxIn" id="netFormatV41"><option value="2" ${fmt === 2 ? 'selected' : ''}>1 × 1 + вратари</option><option value="3" ${fmt === 3 ? 'selected' : ''}>2 × 2 + вратари</option><option value="5" ${fmt === 5 ? 'selected' : ''}>5 × 5</option><option value="11" ${fmt === 11 ? 'selected' : ''}>11 × 11</option></select></label><button class="nxB ${ranked ? 'pri' : ''}" data-a="netRankedToggle">${ranked ? '🏆 Рейтинговый: ВКЛ' : '⚔ Рейтинговый: ВЫКЛ'}</button></div>` : ''}
      <div class="nxOk">✔ Подключено ${NET.roomCode ? '(' + netEsc(NET.roomCode) + ')' : ''} <span id="nxPing" class="nxPing ${nxQ()}">📶 ${NX.ping || '…'} мс</span></div>${msg}
      <div class="nxPls">${pl(host ? netNick() : peer, 'Хост · левая команда', true, '🏠')}<div class="nxVs">VS</div>${pl(host ? peer : netNick(), 'Гость · правая команда', host ? NX.peerRdy : NX.myRdy, '🎮')}</div>
      <div class="nxSeries"><small>Счёт серии</small><div><b>${S.h}</b><span>:</span><b>${S.g}</b></div><div class="nxHist">${S.hist.map((x) => `<em>${x[0]}:${x[1]}</em>`).join('') || '<em>матчей ещё не было</em>'}</div></div>
      <div class="nxPanel"><h3>Настройки матча</h3>${host && hooks ? `<div class="nxGrid">${sel('time', 'Длительность', NX_TIMES.map((v) => [v, nxFmt(v)]), s.time)}${sel('stadium', 'Стадион', hooks.getOptList('stadium'), s.stadium)}${sel('weather', 'Погода', hooks.getOptList('weather'), s.weather)}${sel('tod', 'Время суток', hooks.getOptList('tod'), s.tod)}</div>` : cfg ? `<div class="nxChips"><span>⏱ ${netEsc(cfg.time)}</span><span>🏟 ${netEsc(cfg.stadium)}</span><span>☁ ${netEsc(cfg.weather)}</span><span>🌓 ${netEsc(cfg.tod)}</span></div>` : '<p class="help sm">Ждём настройки от хоста…</p>'}</div>
      <div class="nxPanel"><h3>Чат</h3><div id="nxChat" class="nxChat">${nxChatHtml()}</div><div class="nxRow"><input id="nxChatIn" class="nxIn" maxlength="140" placeholder="Сообщение…" autocomplete="off"><button class="nxB" data-a="netChatSend">➤</button></div><div class="nxQuick">${NX_QUICK.map((q) => `<button data-a="netQuick" data-v="${netEsc(q)}">${netEsc(q)}</button>`).join('')}</div><div class="nxQuick emo">${NX_EMO.map((e) => `<button data-a="netEmo" data-v="${e}">${e}</button>`).join('')}</div></div>
      <div class="nxRow">${host ? `<button class="nxB pri ${NX.peerRdy ? '' : 'wait'}" data-a="netPlay">${NX.peerRdy ? '▶ Выбрать команды и играть' : '⏳ Ждём готовности друга'}</button>` : `<button class="nxB pri" data-a="netReady">${NX.myRdy ? 'Отменить готовность' : '✅ Я готов'}</button>`}<button class="nxB danger" data-a="netLeave">Отключиться</button></div>`;
    }
    h += '<div class="tfoot"><button class="mi" data-a="netBack">Назад</button></div>';
    b.innerHTML = h;
    const a2 = $('netAnswer') as HTMLTextAreaElement | null;
    if (a2 && av) a2.value = av;
    const c2 = $('nxChatIn') as HTMLInputElement | null;
    if (c2) {
      c2.value = cv;
      if (cf) c2.focus();
    }
    const ch = $('nxChat');
    if (ch) ch.scrollTop = ch.scrollHeight;
  }

  function netCopyText(value: string, doneMessage: string) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        void navigator.clipboard.writeText(value).then(() => nxToast(doneMessage)).catch(() => {});
        return;
      }
    } catch {
      // ignore
    }
    const t = document.createElement('textarea');
    t.value = value;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand('copy');
      nxToast(doneMessage);
    } catch {
      nxToast('Скопируй вручную');
    }
    t.remove();
  }

  const actions: Record<string, (d?: Record<string, any>) => any> = {
    net() {
      NET.msg = NET.open ? '' : NET.msg;
      NET.ui = NET.open ? 'ready' : 'menu';
      renderNet();
      getHooks()?.getCore()?.showScreen('net');
    },
    async netQuickMatch() {
      try {
        await ensureWs();
        const p = netProfile();
        NET.wsState = 'waiting';
        NET.msg = 'Подключаемся к поиску соперника…';
        renderNet();
        sendWsJson({ type: 'queue:join', id: p.id, name: netNick(), rating: p.rating });
      } catch (e: any) {
        NET.msg = String(e?.message || e);
        NET.wsState = 'error';
        renderNet();
      }
    },
    netQuickCancel() {
      sendWsJson({ type: 'queue:cancel' });
      NET.wsState = 'idle';
      NET.msg = '';
      renderNet();
    },
    async netWsCreate() {
      try {
        await ensureWs();
        const p = netProfile();
        NET.msg = 'Создаём комнату…';
        renderNet();
        sendWsJson({ type: 'room:create', id: p.id, name: netNick() });
      } catch (e: any) {
        NET.msg = String(e?.message || e);
        NET.wsState = 'error';
        renderNet();
      }
    },
    async netWsJoin() {
      const code = (($('nxRoomCodeIn') as HTMLInputElement | null)?.value || '').trim().toUpperCase();
      if (!code || code.length < 4) {
        nxToast('Введи 6-значный код комнаты');
        return;
      }
      try {
        await ensureWs();
        const p = netProfile();
        NET.roomCode = code;
        NET.msg = `Входим в комнату ${code}…`;
        renderNet();
        sendWsJson({ type: 'room:join', id: p.id, name: netNick(), code });
      } catch (e: any) {
        NET.msg = String(e?.message || e);
        NET.wsState = 'error';
        renderNet();
      }
    },
    netCopyInvite() {
      const link = `${location.origin}${location.pathname}?room=${NET.roomCode}`;
      netCopyText(link, `Ссылка на комнату ${NET.roomCode} скопирована`);
    },
    async netHost() {
      NET.ui = 'host';
      NET.code = '';
      NET.msg = '';
      renderNet();
      try {
        await netHostManual();
      } catch (e: any) {
        NET.msg = 'Не удалось создать комнату: ' + (e?.message || e);
        NET.ui = 'menu';
      }
      renderNet();
    },
    netJoinUi() {
      netReset();
      NET.ui = 'join';
      NET.msg = '';
      renderNet();
    },
    async netAnswerGo() {
      const v = (($('netAnswer') as HTMLTextAreaElement | null)?.value || '').trim();
      if (!v || v.length > 180000) {
        NET.msg = 'Неверный или слишком большой код';
        renderNet();
        return;
      }
      NET.msg = '';
      try {
        await netJoinManual(v);
      } catch {
        NET.msg = 'Неверный код';
      }
      renderNet();
    },
    async netAccept() {
      const v = (($('netAnswer') as HTMLTextAreaElement | null)?.value || '').trim();
      if (!v || v.length > 180000 || !NET.pc) {
        NET.msg = 'Неверный ответный код';
        renderNet();
        return;
      }
      try {
        await NET.pc.setRemoteDescription(JSON.parse(await netDec(v)));
        NET.msg = 'Подключаемся…';
      } catch {
        NET.msg = 'Неверный код друга';
      }
      renderNet();
    },
    netCopy() {
      const el = $('netCode') as HTMLTextAreaElement | null;
      if (el) netCopyText(el.value, 'Код скопирован');
    },
    netPlay() {
      if (!NX.peerRdy) {
        nxToast('Друг ещё не готов');
        return;
      }
      settingsObj().localTouchV21 = false;
      getHooks()?.getCore()?.openTeams('versus');
    },
    netBack() {
      if (NET.ui !== 'ready') {
        sendWsJson({ type: 'queue:cancel' });
        sendWsJson({ type: 'room:leave' });
        netReset();
      }
      NET.ui = 'menu';
      getHooks()?.getCore()?.goHome();
    },
    netReady() {
      NX.myRdy = !NX.myRdy;
      netSend({ t: 'rdy', v: NX.myRdy }, true);
      nxRefresh();
    },
    netChatSend() {
      const i = $('nxChatIn') as HTMLInputElement | null;
      if (!i || !i.value.trim()) return;
      const m = i.value.trim().slice(0, 140);
      i.value = '';
      netSend({ t: 'chat', m }, true);
      nxMsg(netNick(), m, true);
      i.focus();
    },
    netQuick(d = {}) {
      const m = String(d.v || '').slice(0, 140);
      if (!m || !NET.open) return;
      netSend({ t: 'chat', m }, true);
      nxMsg(netNick(), m, true);
    },
    netEmo(d = {}) {
      if (NET.open) nxEmo(String(d.v || ''), true);
    },
    netLeave() {
      sendWsJson({ type: 'room:leave' });
      sendWsJson({ type: 'queue:cancel' });
      netReset();
      NET.ui = 'menu';
      NET.msg = '';
      renderNet();
    },
    netView(d = {}) {
      const v = String(d.v || 'lobby') as any;
      if (['lobby', 'profile', 'leaderboard', 'friends', 'cup', 'daily', 'achievements', 'challenge'].includes(v)) {
        NET3V41.view = v;
        renderNet();
      }
    },
    netRankedToggle() {
      const s = settingsObj();
      s.netRankedV41 = !s.netRankedV41;
      NX.peerRdy = false;
      netSend({ t: 'resetReady' }, true);
      saveAll();
      nxSendCfg();
      renderNet();
    },
    netCupCreate(d = {}) {
      const count = Number(d.v) === 8 ? 8 : 4;
      const players = Array.from({ length: count }, (_, i) => (i === 0 ? netNick() : 'Участник ' + (i + 1)));
      const rounds: any[] = [];
      let size = count;
      let ri = 0;
      while (size >= 2) {
        const matches = Array.from({ length: size / 2 }, () => ({ a: null, b: null, scoreA: null, scoreB: null, winner: null }));
        if (ri === 0) matches.forEach((m: any, i) => { m.a = players[i * 2]; m.b = players[i * 2 + 1]; });
        rounds.push(matches);
        size /= 2;
        ri++;
      }
      settingsObj().netCupV41 = { id: netRandId(), name: 'Cowball Online Cup', size: count, created: Date.now(), players, rounds, history: [] };
      saveAll();
      NET3V41.view = 'cup';
      renderNet();
    },
    netCupReset() {
      delete settingsObj().netCupV41;
      saveAll();
      renderNet();
    },
    netCupSavePlayers() {
      const cup = settingsObj().netCupV41;
      if (!cup) return;
      const inputs = Array.from(document.querySelectorAll('[data-cup-player]')) as HTMLInputElement[];
      const names = inputs.map((el, i) => String(el.value || '').trim().slice(0, 14) || 'Участник ' + (i + 1));
      cup.players = names;
      cup.rounds[0].forEach((m: any, i: number) => {
        m.a = names[i * 2];
        m.b = names[i * 2 + 1];
        m.scoreA = null;
        m.scoreB = null;
        m.winner = null;
      });
      for (let r = 1; r < cup.rounds.length; r++) {
        cup.rounds[r].forEach((m: any) => {
          m.a = null;
          m.b = null;
          m.scoreA = null;
          m.scoreB = null;
          m.winner = null;
        });
      }
      cup.history = [];
      saveAll();
      renderNet();
    },
    netCupScore(d = {}) {
      const key = `${d.r}-${d.i}`;
      const a = document.querySelector(`[data-cup-sa="${key}"]`) as HTMLInputElement | null;
      const b = document.querySelector(`[data-cup-sb="${key}"]`) as HTMLInputElement | null;
      if (!a || !b || a.value === '' || b.value === '') {
        nxToast('Введи оба счёта');
        return;
      }
      if (!netCupScore(Number(d.r), Number(d.i), Number(a.value), Number(b.value), 'manual')) {
        nxToast('Не удалось записать счёт');
        return;
      }
      renderNet();
    },
    netClaimReward(d = {}) {
      const v = Number(d.v);
      const p = netProfile();
      if (![100, 250, 500].includes(v) || p.seasonXp < v || p.seasonClaimed.includes(v)) return;
      p.seasonClaimed.push(v);
      saveAll();
      renderNet();
      nxToast('Награда получена!');
    },
    netClaimTask(d = {}) {
      const id = String(d.v || '');
      const cfg: Record<string, { key: string; goal: number; xp: number }> = {
        games: { key: 'seasonGames', goal: 3, xp: 100 },
        wins: { key: 'seasonWins', goal: 2, xp: 100 },
        goals: { key: 'seasonGoals', goal: 10, xp: 150 },
      };
      const c = cfg[id];
      const p = netProfile();
      if (!c || p.seasonTaskClaimed.includes(id) || Number(p[c.key] || 0) < c.goal) return;
      p.seasonTaskClaimed.push(id);
      p.xp += c.xp;
      p.seasonXp += c.xp;
      saveAll();
      renderNet();
      nxToast('+' + c.xp + ' XP');
    },
    netDailyClaimV42(d = {}) {
      const id = String(d.v || '');
      const p = netDailyProfile();
      const map: Record<string, { v: number; goal: number; xp: number }> = {
        play: { v: p.dailyGames, goal: 1, xp: 50 },
        win: { v: p.dailyWins, goal: 1, xp: 60 },
        goals: { v: p.dailyGoals, goal: 3, xp: 60 },
      };
      const t = map[id];
      if (!t || t.v < t.goal || p.dailyClaimed.includes(id)) return;
      p.dailyClaimed.push(id);
      p.xp += t.xp;
      p.seasonXp += t.xp;
      saveAll();
      renderNet();
      nxToast('+' + t.xp + ' XP');
    },
    netClaimAchievementV42(d = {}) {
      const id = String(d.v || '');
      const p = netDailyProfile();
      const map: Record<string, { ok: boolean; xp: number }> = {
        debut: { ok: p.games >= 1, xp: 40 },
        fivewins: { ok: p.wins >= 5, xp: 80 },
        goals25: { ok: p.goalsFor >= 25, xp: 80 },
        ranked5: { ok: p.rankedGames >= 5, xp: 100 },
      };
      const a = map[id];
      if (!a || !a.ok || p.achievementClaimed.includes(id)) return;
      p.achievementClaimed.push(id);
      p.xp += a.xp;
      p.seasonXp += a.xp;
      saveAll();
      renderNet();
      nxToast('Достижение: +' + a.xp + ' XP');
    },
    netShareCardV42() {
      const p = netProfile();
      const txt = `COWBALL ONLINE · ${netNick()}\nРанг: ${netRankName(p.rating)} (${p.rating})\nМатчи: ${p.games} · Победы: ${p.wins}`;
      netCopyText(txt, 'Карточка игрока скопирована');
    },
    netCopyDiagnosticsV42() {
      const report = `Cowball WebRTC\nConnected: ${!!NET.open}\nRole: ${NET.role || 'none'}\nRoom: ${NET.roomCode || '-'}\nPing: ${NX.ping} ms`;
      netCopyText(report, 'Диагностика скопирована');
    },
    netBackToLobbyV42() {
      const hooks = getHooks();
      if (!hooks) return;
      if (!NET.open) {
        NET.ui = 'menu';
        NET3V41.view = 'lobby';
        hooks.setGameState('menu');
        hooks.getCore()?.showScreen('net');
        renderNet();
        return;
      }
      NET.ui = 'ready';
      NET3V41.view = 'lobby';
      if (NET.role === 'host') {
        NX.peerRdy = false;
        netSend({ t: 'resetReady' }, true);
      } else {
        NX.myRdy = false;
        netSend({ t: 'rdy', v: false }, true);
      }
      hooks.setGameState('menu');
      hooks.getCore()?.showScreen('net');
      renderNet();
    },
  };

  function getInputOverride(playerId: number) {
    const hooks = getHooks();
    const cfg = hooks?.getMatchCfg();
    if (NET.open && NET.role === 'host' && cfg?.net && playerId === 2) {
      const o = Object.assign({}, NET.inp);
      (['kick', 'pass', 'cross', 'sw'] as const).forEach((k) => {
        if ((NET.pend as any)[k]) {
          (o as any)[k] = true;
          (NET.pend as any)[k] = false;
        }
      });
      return o;
    }
    return null;
  }

  function isGuestRun() {
    const hooks = getHooks();
    return !!(NET.guestRun && NET.role === 'guest' && hooks?.getState() !== 'outro');
  }

  function guestStep(dt: number) {
    const hooks = getHooks();
    if (!hooks) return;
    hooks.addClock(dt);
    const s = NET.snap;
    if (!s) return;
    const k = Math.min(1, 0.45 * dt);
    hooks.setScore(s.sc.slice());
    hooks.setTimeLeft(s.tl);
    const cows = hooks.getCows();
    s.c.forEach((d: number[], i: number) => {
      const c = cows[i];
      if (!c) return;
      if (Math.hypot(d[0] - c.x, d[1] - c.y) > 70) {
        c.x = d[0];
        c.y = d[1];
      } else {
        c.x += (d[0] - c.x) * k;
        c.y += (d[1] - c.y) * k;
      }
      c.vx = d[2];
      c.vy = d[3];
    });
    const ball = hooks.getBall();
    ball.x += (s.b[0] - ball.x) * k;
    ball.y += (s.b[1] - ball.y) * k;
    ball.h = s.b[2];
    ball.vx = s.b[3];
    ball.vy = s.b[4];
    ball.holder = cows[s.ho] || null;
    ball.carrier = cows[s.ca] || null;
    const players = hooks.getPlayers();
    s.a.forEach((ci: number, pi: number) => {
      if (ci >= 0 && players[pi] && cows[ci]) hooks.setActive(players[pi], cows[ci]);
    });
    if (s.bn !== undefined) {
      hooks.setBannerHtml(s.bn);
      s.bn = undefined;
    }
    hooks.setCenterText(s.ct || '');
    const st = hooks.getState();
    if (st === 'goal') {
      let { goalT, goalFx } = hooks.getGoalTimers();
      goalT += dt;
      hooks.goalInNet(dt);
      if (goalT > goalFx * 28) {
        goalFx++;
        const teams = hooks.getSideTeam();
        hooks.spawnFirework((Math.random() - 0.5) * 30, 7 + Math.random() * 6, -4 - Math.random() * 6, [teams[0]?.c1 || 0xffffff, 0xffffff, 0xb8ff3d][goalFx % 3]);
      }
      hooks.setGoalTimers(goalT, goalFx);
      if (s.s === 'play' || s.s === 'ready') {
        hooks.clearParticles();
        hooks.setGameState(s.s === 'ready' ? 'ready' : 'play');
      }
    } else if (s.s === 'ready') {
      if (st !== 'ready') hooks.setGameState('ready');
      hooks.setIntroFull(!!s.if);
      hooks.setIntroT(s.it);
    } else if (s.s === 'play' || s.s === 'replay' || s.s === 'paused') {
      if (st !== 'play') {
        hooks.setIntroFull(false);
        hooks.setGameState('play');
      }
    }
  }

  function onStartMatch(cfg: Record<string, any>) {
    if (NET.open && NET.role === 'host' && cfg?.versus) {
      const s = settingsObj();
      const fm = [2, 3, 5, 11].includes(Number(s.netFormatV41)) ? Number(s.netFormatV41) : 5;
      return Object.assign({}, cfg, { size: fm });
    }
    return cfg;
  }

  function onStartMatchNow(cfg: Record<string, any>) {
    if (!cfg || !(NET.open && NET.role === 'host' && cfg.versus)) {
      if (cfg) cfg.net = false;
      return cfg;
    }
    const s = settingsObj();
    const fm = [2, 3, 5, 11].includes(Number(s.netFormatV41)) ? Number(s.netFormatV41) : Number(cfg.size) || 5;
    NET.matchId = 'cowball-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    s.netFormatV41 = fm;
    s.localTouchV21 = false;
    saveAll();
    const next = Object.assign({}, cfg, {
      size: fm,
      net: true,
      netRanked: !!s.netRankedV41,
      netMatchId: NET.matchId,
    });
    netSend(
      {
        t: 'start',
        a: next.tA.id,
        b: next.tB.id,
        size: fm,
        time: s.time,
        stadium: s.stadium,
        tod: s.tod,
        weather: s.weather,
        ranked: !!next.netRanked,
        mid: NET.matchId,
      },
      true,
    );
    return next;
  }

  function onGoal(team: number, score: number[]) {
    if (NET.open && NET.role === 'host') netSend({ t: 'goal', team, sc: score.slice() }, true);
  }

  function onEndMatch(score: number[], cfg: Record<string, any> | null) {
    if (NET.open && NET.role === 'host' && cfg?.net) {
      netApplyProfileResult(score.slice(), 0, NET.matchId || cfg.netMatchId);
      if (!(cfg as any)._nxRec) {
        (cfg as any)._nxRec = 1;
        nxRecord(score.slice());
        NX.peerRdy = false;
      }
      netSend({ t: 'end', sc: score.slice() }, true);
      netSend({ t: 'pf', p: netProfilePublic() }, true);
      window.setTimeout(() => {
        const eb = $('endBtns');
        if (eb && !eb.querySelector('[data-a="netBackToLobbyV42"]')) {
          eb.insertAdjacentHTML('beforeend', '<button class="mi" data-a="netBackToLobbyV42">🌐 Вернуться в онлайн-лобби</button>');
        }
      }, 30);
    }
  }

  function onSetState(s: string) {
    if (s === 'menu' || s === 'end') NET.guestRun = false;
  }

  function onPauseCheck() {
    return NET.guestRun;
  }

  let tick40msStarted = false;
  function startBackgroundSync() {
    if (tick40msStarted) return;
    tick40msStarted = true;
    window.setInterval(() => {
      const hooks = getHooks();
      if (!hooks) return;
      const cfg = hooks.getMatchCfg();
      if (NET.open && NET.role === 'host' && cfg?.net && hooks.getState() !== 'menu') {
        const cows = hooks.getCows();
        const ball = hooks.getBall();
        const players = hooks.getPlayers();
        const bn = hooks.getBannerHtml();
        const snap: Record<string, any> = {
          t: 'snap',
          s: hooks.getState(),
          sc: hooks.getScore(),
          tl: nq(hooks.getTimeLeft()),
          it: Math.round(hooks.getIntroT()),
          if: hooks.getIntroFull() ? 1 : 0,
          ct: hooks.getCenterText() || '',
          c: cows.map((c: any) => [nq(c.x), nq(c.y), nq(c.vx), nq(c.vy)]),
          b: [nq(ball.x), nq(ball.y), nq(ball.h || 0), nq(ball.vx), nq(ball.vy)],
          ho: cows.indexOf(ball.holder),
          ca: cows.indexOf(ball.carrier),
          a: players.map((p: any) => cows.indexOf(p.cow)),
        };
        if (bn !== NET.lastBn) {
          NET.lastBn = bn;
          snap.bn = bn;
        }
        netSend(snap, false);
      } else if (NET.open && NET.role === 'guest' && NET.guestRun) {
        const p0 = hooks.getPlayers()[0];
        if (p0) {
          const o = hooks.gatherLocal(p0);
          netSend({ t: 'inp', o: { x: nq(o.x), y: nq(o.y), kick: !!o.kick, pass: !!o.pass, cross: !!o.cross, sprint: !!o.sprint, sw: !!o.sw } }, false);
        }
      }
    }, 36);

    window.setInterval(() => {
      if (NET.open && !NX.hello) {
        NX.hello = true;
        netSend({ t: 'hi', n: netNick() }, true);
        if (NET.role === 'host') nxSendCfg();
        nxRefresh();
      }
      if (NET.open) netSend({ t: 'ping', ts: performance.now() }, true);
      nxHud();
    }, 2000);
  }

  function tryAutoJoinUrl() {
    try {
      const code = new URLSearchParams(location.search).get('room')?.trim().toUpperCase();
      if (!code || code.length < 4 || code.length > 10) return;
      actions.net();
      const inp = $('nxRoomCodeIn') as HTMLInputElement | null;
      if (inp) inp.value = code;
      void actions.netWsJoin();
    } catch {
      // ignore
    }
  }

  function onDocumentInput(e: Event) {
    const t = e.target as HTMLInputElement | null;
    if (t?.id === 'nxNick') {
      settingsObj().netNick = t.value.slice(0, 14);
      saveAll();
    }
  }

  function onDocumentChange(e: Event) {
    const t = e.target as HTMLSelectElement | null;
    if (!t) return;
    if (t.id === 'netFormatV41') {
      const v = Number(t.value);
      if ([2, 3, 5, 11].includes(v)) {
        settingsObj().netFormatV41 = v;
        saveAll();
        nxSendCfg();
        nxRefresh();
      }
    } else if (t.dataset?.nc && NET.role === 'host') {
      const k = t.dataset.nc;
      settingsObj()[k] = k === 'time' ? Number(t.value) : t.value;
      saveAll();
      nxSendCfg();
    }
  }

  function onDocumentKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && (e.target as HTMLElement)?.id === 'nxChatIn') {
      e.preventDefault();
      actions.netChatSend();
    }
  }

  startBackgroundSync();

  return {
    NET,
    NX,
    actions,
    render: renderNet,
    getInputOverride,
    isGuestRun,
    guestStep,
    onStartMatch,
    onStartMatchNow,
    onGoal,
    onEndMatch,
    onSetState,
    onPauseCheck,
    tryAutoJoinUrl,
    onDocumentInput,
    onDocumentChange,
    onDocumentKeydown,
  };
}
