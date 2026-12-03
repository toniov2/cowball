import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { Rng } from './src/core/rng';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.join(__dirname, 'server');
const DATA_FILE = path.join(DATA_DIR, 'data.json');
const MAX_BODY = 64 * 1024;
const MAX_PROFILES = 2000;
const MAX_TOURNAMENTS = 200;
const MAX_REPLAYS = 300;

interface ProfileRecord {
  id: string;
  name: string;
  rating: number;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  goals: number;
  xp: number;
  updatedAt: number;
}

interface DailyEntry {
  date: string;
  id: string;
  name: string;
  scoreFor: number;
  scoreAgainst: number;
  points: number;
  xgFor: number;
  updatedAt: number;
}

interface StoredReplay {
  id: string;
  title: string;
  author: string;
  code: string;
  createdAt: number;
}

interface TournamentRecord {
  id: string;
  name: string;
  players: number;
  entrants: string[];
  status: string;
  createdAt: number;
  creator: string;
}

interface DbStore {
  profiles: Record<string, ProfileRecord>;
  friends: Record<string, Array<{ id: string; name: string }>>;
  tournaments: TournamentRecord[];
  dailyScores: Record<string, DailyEntry[]>;
  replays: Record<string, StoredReplay>;
}

const db: DbStore = {
  profiles: {},
  friends: {},
  tournaments: [],
  dailyScores: {},
  replays: {},
};

const clamp = (n: unknown, a: number, b: number) =>
  Math.max(a, Math.min(b, Number.isFinite(Number(n)) ? Number(n) : a));

const cleanText = (v: unknown, max = 32) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, max);

const validId = (v: unknown) => {
  const s = cleanText(v, 80);
  return /^[A-Za-z0-9_.:-]{2,80}$/.test(s) ? s : '';
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildDailyChallenge(dateKey: string) {
  let seed = 20260101;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 33 + dateKey.charCodeAt(i)) >>> 0;
  }
  const rng = new Rng(seed);
  const clubs = [
    'pl_ars', 'pl_liv', 'pl_mci', 'pl_mun',
    'll_rma', 'll_bar', 'll_atm', 'bl_bay',
    'bl_bvb', 'sa_int', 'sa_mil', 'sa_juv',
    'l1_psg', 'fx_0', 'fx_5', 'fx_1',
  ];
  const opps = ['bl_bay', 'll_rma', 'pl_mci', 'l1_psg', 'sa_int', 'll_bar', 'pl_liv', 'bl_lev'];
  const weathers = ['clear', 'rain', 'snow', 'fog'] as const;
  const tods = ['day', 'dusk', 'night'] as const;
  const stadiums = ['classic', 'arena', 'dome', 'coastal', 'neon', 'royal', 'winter'] as const;
  const mutators = ['none', 'mutGoldenGoal', 'mutTurbo', 'mutSuperCurve', 'mutNoOut'] as const;

  const teamA = rng.pick(clubs);
  const oppPool = opps.filter((x) => x !== teamA);
  const teamB = rng.pick(oppPool);
  return {
    date: dateKey,
    seed,
    teamA,
    teamB,
    tAId: teamA,
    tBId: teamB,
    size: rng.next() < 0.45 ? 5 : 11,
    weather: rng.pick(weathers),
    tod: rng.pick(tods),
    stadium: rng.pick(stadiums),
    mutator: rng.pick(mutators),
    diff: rng.int(3) === 0 ? 1 : 2,
    durationSec: 90,
  };
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function persistSoon() {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try {
      await fs.promises.mkdir(DATA_DIR, { recursive: true });
      await fs.promises.writeFile(DATA_FILE, JSON.stringify(db, null, 2));
    } catch (err) {
      console.error('[Cowball] Save failed:', (err as Error).message);
    }
  }, 250);
}

async function loadDb() {
  try {
    const raw = await fs.promises.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      db.profiles = parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {};
      db.friends = parsed.friends && typeof parsed.friends === 'object' ? parsed.friends : {};
      db.tournaments = Array.isArray(parsed.tournaments) ? parsed.tournaments.slice(0, MAX_TOURNAMENTS) : [];
      db.dailyScores = parsed.dailyScores && typeof parsed.dailyScores === 'object' ? parsed.dailyScores : {};
      db.replays = parsed.replays && typeof parsed.replays === 'object' ? parsed.replays : {};
    }
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.warn('[Cowball] Starting with empty data store:', (err as Error).message);
    }
  }
}

function cleanProfile(body: Record<string, unknown>, id: string): ProfileRecord {
  const prev = db.profiles[id];
  return {
    id,
    name: cleanText(body?.name ?? prev?.name ?? 'Игрок', 24) || 'Игрок',
    rating: Math.round(clamp(body?.rating ?? prev?.rating ?? 1000, 0, 4000)),
    games: Math.round(clamp(body?.games ?? prev?.games ?? 0, 0, 1e6)),
    wins: Math.round(clamp(body?.wins ?? prev?.wins ?? 0, 0, 1e6)),
    losses: Math.round(clamp(body?.losses ?? prev?.losses ?? 0, 0, 1e6)),
    draws: Math.round(clamp(body?.draws ?? prev?.draws ?? 0, 0, 1e6)),
    goals: Math.round(clamp(body?.goals ?? prev?.goals ?? 0, 0, 1e7)),
    xp: Math.round(clamp(body?.xp ?? prev?.xp ?? 0, 0, 1e7)),
    updatedAt: Date.now(),
  };
}

function leaderboard(limit = 50) {
  return Object.values(db.profiles)
    .sort((a, b) => b.rating - a.rating || b.wins - a.wins)
    .slice(0, limit);
}

function publicTournament(t: TournamentRecord) {
  return {
    id: t.id,
    name: t.name,
    players: t.players,
    entrants: t.entrants.length,
    entrantIds: t.entrants.slice(),
    status: t.status,
    createdAt: t.createdAt,
  };
}

// ---------- Express App ----------
const app = express();
app.use(express.json({ limit: MAX_BODY }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'cowball-server',
    version: '1.9.3',
    queued: queues.size,
    rooms: rooms.size,
    profiles: Object.keys(db.profiles).length,
    dailyDate: todayKey(),
  });
});

app.get('/api/leaderboard', (req, res) => {
  const limit = Math.round(clamp(req.query.limit ?? 50, 1, 100));
  res.json({ items: leaderboard(limit) });
});

app.get('/api/profiles/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid profile id' });
  res.json({ profile: db.profiles[id] || null });
});

app.put('/api/profiles/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid profile id' });
  if (!db.profiles[id] && Object.keys(db.profiles).length >= MAX_PROFILES) {
    return res.status(507).json({ error: 'Profile storage limit reached' });
  }
  db.profiles[id] = cleanProfile(req.body || {}, id);
  persistSoon();
  broadcastLeaderboard();
  res.json({ ok: true, profile: db.profiles[id] });
});

app.get('/api/friends/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid profile id' });
  res.json({ friends: db.friends[id] || [] });
});

app.put('/api/friends/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid profile id' });
  const list = Array.isArray(req.body?.friends) ? req.body.friends.slice(0, 200) : [];
  db.friends[id] = list
    .map((f: { id?: unknown; name?: unknown }) => ({
      id: validId(f?.id),
      name: cleanText(f?.name, 24),
    }))
    .filter((f: { id: string }) => !!f.id);
  persistSoon();
  res.json({ ok: true, friends: db.friends[id] });
});

app.get('/api/tournaments', (_req, res) => {
  res.json({ items: db.tournaments.slice(0, 50).map(publicTournament) });
});

app.post('/api/tournaments', (req, res) => {
  if (db.tournaments.length >= MAX_TOURNAMENTS) {
    db.tournaments = db.tournaments.slice(-MAX_TOURNAMENTS + 1);
  }
  const players = [4, 8, 16].includes(Number(req.body?.players)) ? Number(req.body.players) : 8;
  const item: TournamentRecord = {
    id: crypto.randomUUID(),
    name: cleanText(req.body?.name || 'Cowball Cup', 60) || 'Cowball Cup',
    players,
    entrants: [],
    status: 'registration',
    createdAt: Date.now(),
    creator: validId(req.body?.creator),
  };
  db.tournaments.unshift(item);
  persistSoon();
  res.status(201).json({ tournament: publicTournament(item) });
});

app.post('/api/tournaments/:id/:action', (req, res) => {
  const t = db.tournaments.find((x) => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Tournament not found' });
  const id = validId(req.body?.id);
  if (!id) return res.status(400).json({ error: 'Valid player id required' });
  if (req.params.action === 'join') {
    if (t.status !== 'registration') return res.status(409).json({ error: 'Registration is closed' });
    if (!t.entrants.includes(id) && t.entrants.length < t.players) t.entrants.push(id);
    if (t.entrants.length >= t.players) t.status = 'ready';
    persistSoon();
    return res.json({ tournament: publicTournament(t) });
  }
  return res.status(202).json({ accepted: false, message: 'Official scores require authenticated match validation.' });
});

// Daily Match of the Day
app.get('/api/daily', (_req, res) => {
  const date = todayKey();
  res.json({
    challenge: buildDailyChallenge(date),
    leaderboard: (db.dailyScores[date] || []).slice(0, 30),
  });
});

app.get('/api/daily/leaderboard', (req, res) => {
  const date = cleanText(req.query.date || todayKey(), 12) || todayKey();
  res.json({ date, items: (db.dailyScores[date] || []).slice(0, 50) });
});

app.post('/api/daily/score', (req, res) => {
  const date = todayKey();
  const id = validId(req.body?.id);
  if (!id) return res.status(400).json({ error: 'Valid player id required' });
  const name = cleanText(req.body?.name || 'Игрок', 24) || 'Игрок';
  const scoreFor = Math.round(clamp(req.body?.scoreFor ?? 0, 0, 50));
  const scoreAgainst = Math.round(clamp(req.body?.scoreAgainst ?? 0, 0, 50));
  const xgFor = Number(clamp(req.body?.xgFor ?? 0, 0, 30).toFixed(2));
  const winPts = scoreFor > scoreAgainst ? 300 : scoreFor === scoreAgainst ? 100 : 25;
  const points = winPts + (scoreFor - scoreAgainst) * 40 + scoreFor * 15 + Math.round(xgFor * 10);

  if (!db.dailyScores[date]) db.dailyScores[date] = [];
  const list = db.dailyScores[date];
  const existingIdx = list.findIndex((x) => x.id === id);
  const entry: DailyEntry = {
    date,
    id,
    name,
    scoreFor,
    scoreAgainst,
    points,
    xgFor,
    updatedAt: Date.now(),
  };
  if (existingIdx >= 0) {
    if (entry.points > list[existingIdx].points) list[existingIdx] = entry;
  } else {
    list.push(entry);
  }
  list.sort((a, b) => b.points - a.points || (b.scoreFor - b.scoreAgainst) - (a.scoreFor - a.scoreAgainst));
  db.dailyScores[date] = list.slice(0, 100);
  persistSoon();
  res.json({ ok: true, entry, items: db.dailyScores[date].slice(0, 30) });
});

// Replay Share Storage
app.post('/api/replays', (req, res) => {
  const code = String(req.body?.code || '').trim();
  if (!code || code.length > 48000 || !code.startsWith('CBREP1:')) {
    return res.status(400).json({ error: 'Invalid replay payload' });
  }
  const keys = Object.keys(db.replays);
  if (keys.length >= MAX_REPLAYS) {
    delete db.replays[keys[0]];
  }
  const id = crypto.randomBytes(3).toString('hex').toUpperCase();
  const item: StoredReplay = {
    id,
    title: cleanText(req.body?.title || 'Повтор гола', 48) || 'Повтор гола',
    author: cleanText(req.body?.author || 'Игрок', 24) || 'Игрок',
    code,
    createdAt: Date.now(),
  };
  db.replays[id] = item;
  persistSoon();
  res.status(201).json({ ok: true, id, title: item.title });
});

app.get('/api/replays/:id', (req, res) => {
  const id = cleanText(req.params.id, 16).toUpperCase();
  const item = db.replays[id];
  if (!item) return res.status(404).json({ error: 'Replay not found' });
  res.json({ replay: item });
});

// ---------- WebSocket Matchmaking, Room Codes & Auto-WebRTC Signaling ----------
type WsClient = WebSocket & {
  isAlive?: boolean;
  _cowballId?: string;
  _cowballName?: string;
  _cowballPeer?: WsClient | null;
  _cowballRoom?: string | null;
};

interface QueueEntry {
  id: string;
  name: string;
  rating: number;
  ws: WsClient;
  since: number;
}

interface RoomRecord {
  id: string;
  code: string;
  hostId: string;
  hostName: string;
  hostWs: WsClient;
  guestId?: string;
  guestName?: string;
  guestWs?: WsClient;
  members: Set<string>;
}

const queues = new Map<string, QueueEntry>();
const rooms = new Map<string, RoomRecord>();
const roomByCode = new Map<string, RoomRecord>();
const profileSockets = new Map<string, WsClient>();

function sendWs(ws: WsClient | undefined | null, value: unknown) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(value));
  }
}

function broadcastLeaderboard() {
  const payload = { type: 'leaderboard', items: leaderboard(50) };
  for (const ws of wss.clients) sendWs(ws as WsClient, payload);
}

function leaveQueue(ws: WsClient) {
  for (const [id, item] of queues) {
    if (item.ws === ws) queues.delete(id);
  }
}

function cleanupRoomForSocket(ws: WsClient) {
  const roomId = ws._cowballRoom;
  if (!roomId) return;
  const room = rooms.get(roomId);
  if (room) {
    if (ws._cowballId) room.members.delete(ws._cowballId);
    const peer = ws._cowballPeer;
    if (peer) {
      peer._cowballPeer = null;
      sendWs(peer, { type: 'peer:disconnected', roomId });
    }
    if (room.members.size === 0) {
      rooms.delete(roomId);
      if (room.code) roomByCode.delete(room.code);
    }
  }
  ws._cowballRoom = null;
  ws._cowballPeer = null;
}

function makeShortCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return roomByCode.has(out) ? makeShortCode() : out;
}

function pairQueue() {
  const waiting = [...queues.values()].sort((a, b) => a.since - b.since);
  for (let i = 0; i < waiting.length; i++) {
    const a = waiting[i];
    if (!queues.has(a.id)) continue;
    const waitSeconds = (Date.now() - a.since) / 1000;
    const range = Math.min(1800, 220 + waitSeconds * 35);
    const b = waiting.slice(i + 1).find((x) => queues.has(x.id) && x.id !== a.id && Math.abs(x.rating - a.rating) <= range);
    if (!b) continue;
    queues.delete(a.id);
    queues.delete(b.id);
    const roomId = crypto.randomUUID();
    const room: RoomRecord = {
      id: roomId,
      code: '',
      hostId: a.id,
      hostName: a.name,
      hostWs: a.ws,
      guestId: b.id,
      guestName: b.name,
      guestWs: b.ws,
      members: new Set([a.id, b.id]),
    };
    rooms.set(roomId, room);
    a.ws._cowballPeer = b.ws;
    b.ws._cowballPeer = a.ws;
    a.ws._cowballRoom = roomId;
    b.ws._cowballRoom = roomId;
    sendWs(a.ws, {
      type: 'match:found',
      roomId,
      role: 'host',
      opponent: { id: b.id, name: b.name, rating: b.rating },
      signaling: '/ws',
    });
    sendWs(b.ws, {
      type: 'match:found',
      roomId,
      role: 'guest',
      opponent: { id: a.id, name: a.name, rating: a.rating },
      signaling: '/ws',
    });
  }
}

const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_BODY });

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname !== '/ws') {
    if (IS_PROD) {
      socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
      socket.destroy();
    }
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
});

const pairTimer = setInterval(pairQueue, 700);

wss.on('connection', (ws: WsClient) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });
  sendWs(ws, { type: 'connected', version: '1.9.3' });

  ws.on('message', (raw) => {
    const rawStr = raw.toString();
    if (rawStr.length > MAX_BODY) return ws.close(1009, 'Message too large');
    let m: Record<string, unknown>;
    try {
      m = JSON.parse(rawStr);
    } catch {
      return sendWs(ws, { type: 'error', message: 'Invalid JSON' });
    }
    if (!m || typeof m !== 'object') return;

    if (m.type === 'queue:join') {
      const id = validId(m.id);
      if (!id) return sendWs(ws, { type: 'error', message: 'Invalid profile id' });
      const name = cleanText(m.name || 'Игрок', 24) || 'Игрок';
      const rating = Math.round(clamp(m.rating, 0, 4000));
      leaveQueue(ws);
      cleanupRoomForSocket(ws);
      ws._cowballId = id;
      ws._cowballName = name;
      queues.set(id, { id, name, rating, ws, since: Date.now() });
      sendWs(ws, { type: 'queue:waiting', position: queues.size });
      pairQueue();
    } else if (m.type === 'queue:cancel') {
      leaveQueue(ws);
      sendWs(ws, { type: 'queue:cancelled' });
    } else if (m.type === 'room:create') {
      const id = validId(m.id);
      if (!id) return sendWs(ws, { type: 'error', message: 'Invalid profile id' });
      const name = cleanText(m.name || 'Хост', 24) || 'Хост';
      leaveQueue(ws);
      cleanupRoomForSocket(ws);
      const roomId = crypto.randomUUID();
      const code = makeShortCode();
      const room: RoomRecord = {
        id: roomId,
        code,
        hostId: id,
        hostName: name,
        hostWs: ws,
        members: new Set([id]),
      };
      rooms.set(roomId, room);
      roomByCode.set(code, room);
      ws._cowballId = id;
      ws._cowballName = name;
      ws._cowballRoom = roomId;
      sendWs(ws, { type: 'room:created', roomId, code });
    } else if (m.type === 'room:join') {
      const id = validId(m.id);
      const code = cleanText(m.code, 12).toUpperCase();
      if (!id || !code) return sendWs(ws, { type: 'error', message: 'Room code and profile id required' });
      const room = roomByCode.get(code);
      if (!room) return sendWs(ws, { type: 'error', message: 'Комната с таким кодом не найдена' });
      if (room.hostId === id) return sendWs(ws, { type: 'error', message: 'Нельзя зайти в свою же комнату' });
      if (room.guestId && room.guestId !== id) return sendWs(ws, { type: 'error', message: 'Комната уже заполнена' });
      leaveQueue(ws);
      cleanupRoomForSocket(ws);
      const name = cleanText(m.name || 'Гость', 24) || 'Гость';
      room.guestId = id;
      room.guestName = name;
      room.guestWs = ws;
      room.members.add(id);
      ws._cowballId = id;
      ws._cowballName = name;
      ws._cowballRoom = room.id;
      ws._cowballPeer = room.hostWs;
      room.hostWs._cowballPeer = ws;
      sendWs(room.hostWs, {
        type: 'room:matched',
        roomId: room.id,
        code: room.code,
        role: 'host',
        opponent: { id, name },
      });
      sendWs(ws, {
        type: 'room:matched',
        roomId: room.id,
        code: room.code,
        role: 'guest',
        opponent: { id: room.hostId, name: room.hostName },
      });
    } else if (m.type === 'signal:relay') {
      const roomId = String(m.roomId || '').slice(0, 80);
      const room = rooms.get(roomId);
      if (!room || !ws._cowballId || !room.members.has(ws._cowballId)) {
        return sendWs(ws, { type: 'error', message: 'Not a member of signaling room' });
      }
      const peer = ws._cowballPeer;
      if (peer && peer.readyState === WebSocket.OPEN) {
        sendWs(peer, { type: 'signal:relay', roomId, from: ws._cowballId, data: m.data });
      }
    } else if (m.type === 'room:leave') {
      cleanupRoomForSocket(ws);
    } else if (m.type === 'leaderboard:get') {
      sendWs(ws, { type: 'leaderboard', items: leaderboard(50) });
    } else if (m.type === 'profile:online') {
      const id = validId(m.id);
      if (id) {
        profileSockets.set(id, ws);
        ws._cowballId = id;
        sendWs(ws, { type: 'profile:online-ok', id });
      }
    } else if (m.type === 'ping') {
      sendWs(ws, { type: 'pong', ts: m.ts || Date.now() });
    } else {
      sendWs(ws, { type: 'error', message: 'Unsupported message type' });
    }
  });

  ws.on('close', () => {
    leaveQueue(ws);
    if (ws._cowballId && profileSockets.get(ws._cowballId) === ws) {
      profileSockets.delete(ws._cowballId);
    }
    cleanupRoomForSocket(ws);
  });

  ws.on('error', () => {
    leaveQueue(ws);
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    const c = ws as WsClient;
    if (c.isAlive === false) {
      c.terminate();
      continue;
    }
    c.isAlive = false;
    c.ping();
  }
}, 30000);

async function start() {
  await loadDb();
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
  server.listen(PORT, HOST, () => {
    console.log(`[Cowball] Full-stack server listening on http://${HOST}:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Cowball] Fatal startup error:', err);
  process.exit(1);
});

function shutdown() {
  clearInterval(pairTimer);
  clearInterval(heartbeat);
  for (const ws of wss.clients) ws.close();
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
