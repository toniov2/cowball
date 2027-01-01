// ================== Состояние матча ==================
let introFull = false, introT = 0, introEv = {}, outroT = 0, outroWinner = -1, outroGreet = false, outroCheer = false;
const sideKit = [0xffffff, 0xffffff];
let score = [0, 0], timeLeft = 90, readyT = 0, flashT = 0, goalT = 0, goalFx = 0, lastScorer = 0, celeb = null;
let clock = 0, ballStuck = 0, lastTouch = null, matchFrames = 0, pickupT = 300, lastCount = 0, lastMinute = false;
let matchCfg = { tA: TEAMS[0], tB: TEAMS[1], size: 5, versus: false, ko: false };
const sideTeam = [TEAMS[0], TEAMS[1]];
const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, h: 0, holder: null, carrier: null, fire: 0, onTarget: 0, shotSide: -1, curve: 0, crossT: 0, crossTeam: -1, _shotDistV72: 0 };
const cows = [], players = [], pickups = [];
const tinfo = [{ chaser: null, support: null, human: null }, { chaser: null, support: null, human: null }];
let stats = newStats();
function newStats() { return { shots: [0, 0], on: [0, 0], saves: [0, 0], pass: [0, 0], cross: [0, 0], poss: [0, 0], pick: [0, 0], passStreak: [0, 0], bestStreak: [0, 0], xg: [0, 0], steals: [0, 0], longGoals: [0, 0] }; }
let penCamFn = null;
const _traitOfV72 = c => (window.CowballModules && window.CowballModules.traits && typeof window.CowballModules.traits.traitForCow === 'function') ? window.CowballModules.traits.traitForCow(c) : null;
const _effDiffV72 = () => (matchCfg && matchCfg.diffOverride !== undefined && matchCfg.diffOverride !== null) ? Number(matchCfg.diffOverride) : settings.diff;
const _mutTurboOnV72 = () => !!(settings.mutTurbo || (matchCfg && matchCfg.mutTurbo));

const FORM = {
  2: [['gk', 0.03, 0], ['fw', 0.64, 0]],
  3: [['gk', 0.03, 0], ['df', 0.34, -0.45], ['fw', 0.64, 0.45]],
  5: [['gk', 0.03, 0], ['df', 0.28, -0.55], ['df', 0.28, 0.55], ['fw', 0.62, -0.5], ['fw', 0.62, 0.5]],
  11: [['gk', 0.025, 0], ['df', 0.16, -0.58], ['df', 0.16, -0.2], ['df', 0.16, 0.2], ['df', 0.16, 0.58], ['mf', 0.37, -0.56], ['mf', 0.39, -0.18], ['mf', 0.39, 0.22], ['mf', 0.37, 0.56], ['fw', 0.64, -0.32], ['fw', 0.66, 0.32]]
};
const sPan = x => clamp((x - W / 2) / (W / 2) * 0.8, -0.8, 0.8);
const dBall = c => Math.hypot(ball.x - c.x, ball.y - c.y);
const canPassFrom = c => !!c && (ball.carrier === c || ball.holder === c || (!ball.holder && dBall(c) <= CR + BR + 40));
function resetFrameClockV73() {
  if (typeof _fixedLoopV72 !== 'undefined' && _fixedLoopV72) _fixedLoopV72.reset();
  if (typeof performance !== 'undefined') {
    const t = performance.now();
    if (typeof last !== 'undefined') last = t;
    if (typeof prevNow !== 'undefined') prevNow = t;
    if (typeof lastRender !== 'undefined') lastRender = t;
  }
}
function isWorldFrozenV73() {
  return state === 'paused' ||
    (typeof photoModeState !== 'undefined' && photoModeState && photoModeState.active) ||
    (state === 'replay' && (typeof replayPausedV29 !== 'undefined' && replayPausedV29)) ||
    (typeof featureModalState !== 'undefined' && featureModalState && featureModalState.kind === 'replayCamera' && state === 'replay');
}
function setState(s) {
  const wasMenu = state === 'menu'; const prevV51 = state; state = s;
  resetFrameClockV73();
  const isSmoothSwapV103 =
    prevV51 === s ||
    prevV51 === 'paused' || s === 'paused' ||
    (prevV51 === 'play' && s === 'rule') ||
    (prevV51 === 'rule' && s === 'play');
  if (typeof snapCamNowV102 === 'function' && !isSmoothSwapV103) snapCamNowV102();
  if (s !== 'play' && typeof updateShotMeterV63 === 'function') updateShotMeterV63(0, false);
  document.body.dataset.rawState = s;
  document.body.dataset.state = s === 'menu' ? 'title' : s === 'paused' ? 'paused' : s === 'end' ? 'gameover' : 'playing';
  try { const h = window.CowballV2Hook; if (h && h.onState) h.onState(prevV51, s); } catch (_) {}
  try { window.CowballModules?.net?.onSetState?.(s); } catch (_) {}
  applyUIState();
  if ((s === 'menu') !== wasMenu) { applyRes(); if (wasMenu) fpsAvg = settings.fpsCap || 60; }
}

// ================== Подготовка матча ==================
function buildMatch(cfg) {
  matchCfg = cfg; sideTeam[0] = cfg.tA; sideTeam[1] = cfg.tB;
  cows.forEach(disposeCow); cows.length = 0; players.length = 0;
  const teamA = kitVariant(sideTeam[0], cfg.kitA | 0), kitB = kitFor(sideTeam[1], teamA); sideKit[0] = teamA.c1; sideKit[1] = kitB.c1;
  if (typeof syncDugoutKitColorsV28 === 'function') syncDugoutKitColorsV28();
  for (let t = 0; t < 2; t++) {
    formFor(cfg, t).forEach(f => {
      const team = sideTeam[t], rig = makeCow(t === 1 ? kitB : teamA, f[0], (t === 0 || cfg.versus) ? settings.hat : 0);
      cows.push(Object.assign(rig, { team: t, tdef: team, role: f[0], home: [f[1], f[2]], ctrl: null, x: 0, y: 0, vx: 0, vy: 0, ang: 0,
        cd: 0, wait: 0, freeze: 0, speedBoost: 0, milk: 0, milkT: 0, hold: 0, diveT: 0, diveDir: 0 }));
    });
  }
assignNames();
if (cfg.utManaged && window.CowballModules && window.CowballModules.ut && typeof window.CowballModules.ut.applyLineupToMatch === 'function') {
  window.CowballModules.ut.applyLineupToMatch(cows, cfg);
}
if (cfg && cfg.startRedTeam0 > 0) {
  let leftRed = Number(cfg.startRedTeam0) || 0;
  for (let i = cows.length - 1; i >= 0 && leftRed > 0; i--) {
    const cc = cows[i];
    if (cc.team === 0 && cc.role !== 'gk') {
      cc.dismissed = true; cc.cbCard = 'red'; if (cc.g) cc.g.visible = false;
      leftRed--;
    }
  }
}
const captainSet = new Set();
cows.forEach((c, ci) => { c._idxV72 = ci; if (c.role !== 'gk' && !c.dismissed && !captainSet.has(c.team)) { c.isCaptain = true; captainSet.add(c.team); } });
cows.forEach(attachCowNumber);
const mk = (id, team) => ({ id, team, cow: null, stamina: 1, charge: 0, kPrev: false, pPrev: false, passBuffer: 0, crossPrev: false, crossBuffer: 0, swPrev: false, swCd: 0, pending: null, input: null });
  players.push(mk(1, 0)); if (cfg.versus) players.push(mk(2, 1));
  refreshSpectatorTeams(cfg.tA, cfg.tB); setBallStyle(settings.ballStyle);
  const compMeta = cfg && cfg.comp && comp && COMPS[comp.type] ? COMPS[comp.type] : null;
  setTheme(compMeta ? compMeta.theme : '');
  const compEl = $('sbComp');
  if (compEl) {
    const badgeMap = { ucl: 'ЛЧ', cup: 'КУБОК', world: 'ЧМ', custom: 'ТУРНИР' };
    const badgeText = compMeta ? (badgeMap[comp.type] || 'ЛИГА') : '';
    compEl.classList.toggle('hide', !badgeText);
    const sp = compEl.querySelector('span');
    if (sp) sp.textContent = badgeText;
  }
  const sbEl = $('sb'); if (sbEl) { sbEl.style.setProperty('--c0', hex(teamA.c1)); sbEl.style.setProperty('--c1', hex(kitB.c1)); }
  const nAEl = $('nA'); if (nAEl) nAEl.textContent = cfg.tA.nation ? `${cfg.tA.flag} ${cfg.tA.code}` : cfg.tA.code;
  const nBEl = $('nB'); if (nBEl) nBEl.textContent = cfg.tB.nation ? `${cfg.tB.flag} ${cfg.tB.code}` : cfg.tB.code;
  resetPositions();
  if (typeof v21ApplyAvatar === 'function') v21ApplyAvatar(true);
}
const FORMS11 = { '4-3-3': [['df', 4, .16], ['mf', 3, .38], ['fw', 3, .64]], '4-4-2': [['df', 4, .16], ['mf', 4, .38], ['fw', 2, .65]], '3-5-2': [['df', 3, .16], ['mf', 5, .38], ['fw', 2, .65]],
  '4-2-3-1': [['df', 4, .16], ['mf', 2, .30], ['mf', 3, .46], ['fw', 1, .66]], '5-3-2': [['df', 5, .15], ['mf', 3, .38], ['fw', 2, .65]], '4-5-1': [['df', 4, .16], ['mf', 5, .40], ['fw', 1, .66]] };
const FORMS5 = { '2-2': [['df', 2, .28], ['fw', 2, .62]], '3-1': [['df', 3, .26], ['fw', 1, .62]], '1-3': [['df', 1, .26], ['fw', 3, .62]], '1-2-1': [['df', 1, .22], ['mf', 2, .42], ['fw', 1, .64]] };
const ySp = n => n === 1 ? [0] : n === 2 ? [-.34, .34] : n === 3 ? [-.5, 0, .5] : n === 4 ? [-.6, -.2, .2, .6] : [-.66, -.33, 0, .33, .66];
const makeForm = (lines, gkx) => [['gk', gkx, 0]].concat(...lines.map(l => ySp(l[1]).map(y => [l[0], l[2], y])));
function formFor(cfg, t) {
  if (cfg && cfg.customMode === 'foottennis') return [['mf', 0.24, -0.32], ['fw', 0.40, 0.32]];
  if (cfg && cfg.customMode === 'gkSurvival') return t === 0 ? [['gk', 0.03, 0]] : [['fw', 0.42, -0.45], ['fw', 0.46, 0], ['fw', 0.42, 0.45]];
  const key = t === 0 ? cfg.form : cfg.formB;
  if (cfg.size === 11 && FORMS11[key]) return makeForm(FORMS11[key], .025);
  if (cfg.size === 5 && FORMS5[key]) return makeForm(FORMS5[key], .03);
  return FORM[cfg.size];
}
const pickAIForm = cfg => { const k = Object.keys(cfg.size === 11 ? FORMS11 : cfg.size === 5 ? FORMS5 : {}); return k.length ? k[(_simNext() * k.length) | 0] : ''; };
const pickAIStyle = () => ['att', 'bal', 'bal', 'def'][(_simNext() * 4) | 0];
// Для команд имена генерируются процедурно.
const NM_FIRST = ['Alvo', 'Brix', 'Cato', 'Dario', 'Evan', 'Fabri', 'Gael', 'Hugo', 'Ivo', 'Joro', 'Kian', 'Luka', 'Milo', 'Nero', 'Orso', 'Pavo', 'Remo', 'Sasha', 'Tavi', 'Ugo', 'Vito', 'Zeno'];
const NM_SUR = ['Marenko', 'Valdez', 'Korovin', 'Bellini', 'Okafor', 'Lindqvist', 'Duarte', 'Kowal', 'Mirza', 'Tanaka', 'Brandt', 'Rossel', 'Novak', 'Haddad', 'Silvano', 'Petrak', 'Quintero', 'Varga', 'Ferrante', 'Osei'];
const hash32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const NPOOL = {
 es:[['Alejandro','Carlos','Diego','Javier','Miguel','Sergio','Pablo','Álvaro','Raúl','Iván','Adrián','Marcos','Rubén','Hugo','Mario','Óscar','Andrés','Fernando','Luis','Jorge','Daniel','Nicolás','Gonzalo','Ángel'],['García','Martínez','López','Sánchez','Pérez','Gómez','Fernández','Díaz','Moreno','Muñoz','Álvarez','Romero','Navarro','Torres','Domínguez','Ramos','Gil','Serrano','Blanco','Molina','Castro','Ortega','Rubio','Marín','Vega']],
 en:[['Jack','Harry','Oliver','George','Charlie','Tom','Jamie','Callum','Reece','Declan','Mason','Luke','Ben','Sam','Connor','Ryan','Jordan','Kyle','Liam','Aaron','Dean','Josh','Danny','Marcus'],['Smith','Jones','Taylor','Walker','Wright','Clarke','Hughes','Bennett','Fletcher','Hayes','Palmer','Cooper','Ward','Morgan','Bell','Murray','Grant','Foster','Reid','Barnes','Webb','Holland','Pearce','Dixon','Shaw']],
 de:[['Lukas','Jonas','Felix','Leon','Maximilian','Tim','Niklas','Jan','Florian','Moritz','Kai','Julian','Philipp','Tobias','David','Simon','Fabian','Marvin','Lars','Sebastian','Nico','Timo','Robin','Paul'],['Müller','Schmidt','Schneider','Fischer','Weber','Meyer','Wagner','Becker','Hoffmann','Schulz','Koch','Richter','Klein','Wolf','Neumann','Schwarz','Zimmermann','Braun','Krüger','Hartmann','Lange','Werner','Krause','Lehmann','Köhler']],
 fr:[['Lucas','Hugo','Théo','Louis','Nathan','Maxime','Antoine','Julien','Romain','Kylian','Adrien','Baptiste','Clément','Axel','Enzo','Mathis','Quentin','Rémi','Samuel','Thomas','Yanis','Alexis','Corentin','Damien'],['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand','Leroy','Moreau','Simon','Laurent','Lefebvre','Michel','Garcia','David','Bertrand','Roux','Vincent','Fournier','Morel','Girard','Andre','Mercier','Dupont']],
 it:[['Marco','Luca','Andrea','Matteo','Alessandro','Federico','Francesco','Davide','Simone','Lorenzo','Giovanni','Riccardo','Nicolò','Stefano','Gianluca','Fabio','Antonio','Roberto','Daniele','Emanuele','Giorgio','Paolo','Claudio','Mattia'],['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti','De Luca','Costa','Giordano','Mancini','Rizzo','Lombardi','Moretti','Barbieri','Fontana','Santoro','Mariani','Rinaldi']],
 pt:[['João','Pedro','Lucas','Gabriel','Rafael','Bruno','Thiago','Diogo','Rodrigo','Matheus','Felipe','Gustavo','André','Caio','Vitor','Leonardo','Renato','Tiago','Henrique','Fábio','Marcelo','Danilo','Igor','Rúben'],['Silva','Santos','Oliveira','Souza','Costa','Pereira','Rodrigues','Almeida','Nascimento','Lima','Araújo','Ribeiro','Carvalho','Gomes','Martins','Barbosa','Moreira','Cardoso','Teixeira','Correia','Moura','Ferreira','Mendes','Nunes','Rocha']],
 nl:[['Daan','Sven','Jesse','Thijs','Bram','Luuk','Joost','Stijn','Ruben','Tim','Lars','Niels','Rick','Wouter','Jeroen','Koen','Mees','Teun','Gijs','Max','Floris','Pim','Dirk','Cas'],['de Jong','van Dijk','Bakker','Janssen','Visser','Smit','Meijer','de Boer','Mulder','de Groot','Bos','Vos','Peters','Hendriks','van Leeuwen','Dekker','Brouwer','de Wit','Dijkstra','Smits','de Graaf','van der Meer','Kok','Jacobs','Verhoeven']],
 sl:[['Marko','Luka','Ivan','Nikola','Stefan','Milan','Filip','Petar','Dario','Jakub','Tomasz','Piotr','Andrij','Oleksandr','Vladimir','Dusan','Matej','Jan','Martin','Marek','Bogdan','Damir','Aleksandar','Zoran'],['Kovač','Horvat','Novak','Jovanović','Petrović','Nowak','Kowalski','Wiśniewski','Shevchenko','Melnyk','Kovalenko','Svoboda','Dvořák','Černý','Marković','Popović','Babić','Pavlović','Tkachenko','Lewandowski','Zieliński','Bondar','Horák','Kolar','Ilić']],
 nd:[['Erik','Lars','Anders','Magnus','Henrik','Jonas','Mikael','Oskar','Sven','Nils','Mads','Emil','Rasmus','Kasper','Viktor','Gunnar','Olav','Jesper','Axel','Mattias','Joakim','Simon','Elias','Tobias'],['Johansson','Andersson','Lindberg','Nilsson','Larsen','Hansen','Pedersen','Olsen','Berg','Eriksen','Sørensen','Jensen','Karlsson','Svensson','Halvorsen','Nielsen','Dahl','Lund','Strand','Holm','Gustafsson','Bakke','Mikkelsen','Aalto','Virtanen']],
 tr:[['Mehmet','Ahmet','Mustafa','Emre','Burak','Cem','Hakan','Kerem','Arda','Yusuf','Ali','Can','Deniz','Eren','Murat','Okan','Selim','Tolga','Volkan','Kaan','Orhan','Baran','Ozan','Serkan'],['Yılmaz','Kaya','Demir','Şahin','Çelik','Yıldız','Yıldırım','Öztürk','Aydın','Özdemir','Arslan','Doğan','Kılıç','Aslan','Çetin','Kara','Koç','Kurt','Özkan','Şimşek','Polat','Erdoğan','Güneş','Aksoy','Taş']],
 ar:[['Mohamed','Ahmed','Youssef','Omar','Karim','Hakim','Said','Walid','Ayman','Nabil','Rachid','Hamza','Amine','Bilal','Tarek','Samir','Yassine','Zakaria','Sofiane','Adel','Khalid','Faisal','Ali','Hassan'],['Benali','Haddad','Mansour','Said','Nasser','Hakimi','Ziyech','Amrabat','Salah','El Sayed','Mahrez','Bennacer','Al-Harbi','Al-Dosari','Karimi','Rezaei','Hosseini','Saidi','Boulahrouz','Abdallah','Tahiri','Khalil','Ibrahim','Farouk','Zaki']],
 af:[['Kwame','Kofi','Chidi','Emeka','Samuel','Thabo','Sipho','Kwesi','Ibrahim','Moussa','Samuel','Victor','Joseph','Daniel','Peter','Musa','Tendai','Lungelo','Kevin','Emmanuel','Isaac','Paul','Abdul','Femi'],['Mensah','Owusu','Boateng','Okafor','Adeyemi','Eze','Nwankwo','Okoye','Dlamini','Nkosi','Khumalo','Mokoena','Otieng','Kamau','Mwangi','Abdi','Ndlovu','Osei','Appiah','Mbeki','Diallo','Traoré','Keita','Sow','Camara']],
 jp:[['Takumi','Haruto','Ren','Sota','Yuki','Daiki','Kenta','Ryo','Shota','Hiroshi','Taro','Kaito','Naoki','Yuto','Riku','Koji','Masato','Shun','Tatsuya','Kazuki','Hayato','Satoshi','Tomoya','Junya'],['Tanaka','Suzuki','Sato','Takahashi','Watanabe','Ito','Yamamoto','Nakamura','Kobayashi','Kato','Yoshida','Yamada','Sasaki','Matsumoto','Inoue','Kimura','Hayashi','Shimizu','Mori','Ikeda','Hashimoto','Abe','Ishikawa','Ogawa','Maeda']],
 kr:[['Min-jae','Hyun-woo','Joon-ho','Seung-ho','Ji-hoon','Dong-hyun','Sung-min','Tae-yang','Woo-jin','Jin-su','Kang-in','Hee-chan','Young-jun','Ki-hyun','Do-yoon','Han-sol','Sang-ho','Yong-min','Jae-sung','Chan-woo','Gi-taek','Ha-neul','In-beom','Seung-woo'],['Kim','Lee','Park','Choi','Jung','Kang','Cho','Yoon','Jang','Lim','Han','Oh','Seo','Shin','Kwon','Hwang','Ahn','Song','Hong','Yoo','Moon','Bae','Baek','Nam','Son']],
 cn:[['Wei','Lei','Jun','Hao','Ming','Chen','Yang','Peng','Bo','Tao','Long','Feng','Jian','Qiang','Kai','Hui','Xin','Yu','Gang','Zhi','Liang','Ping','Dong','Rui'],['Wang','Li','Zhang','Liu','Chen','Yang','Huang','Zhao','Wu','Zhou','Xu','Sun','Ma','Zhu','Hu','Guo','He','Lin','Gao','Luo','Zheng','Liang','Xie','Tang','Han']],
 gr:[['Giorgos','Nikos','Dimitris','Kostas','Panagiotis','Yannis','Christos','Thanasis','Vasilis','Stelios','Alexandros','Manolis','Petros','Sokratis','Lazaros','Anastasios','Fotis','Miltos','Orestis','Pavlos','Stratos','Tasos','Zisis','Leonidas'],['Papadopoulos','Karagounis','Nikolaidis','Georgiou','Dimitriou','Vasiliou','Antoniou','Ioannou','Pappas','Alexiou','Makris','Samaras','Fortounis','Tzavellas','Mitroglou','Katsouranis','Siopis','Karelis','Zografos','Kolovos','Galanopoulos','Bakasetas','Hatzidis','Papastathopoulos','Torosidis']],
 hu:[['Gábor','Balázs','Péter','Zoltán','Attila','László','Tamás','Dániel','Ádám','Márk','Bence','Dominik','Roland','Norbert','Krisztián','Máté','Gergő','Richárd','Szabolcs','Levente','Milán','Dávid','András','Csaba'],['Nagy','Kovács','Tóth','Szabó','Horváth','Varga','Kiss','Molnár','Németh','Farkas','Balogh','Papp','Takács','Juhász','Lakatos','Mészáros','Oláh','Simon','Rácz','Fekete','Szalai','Szilágyi','Sallai','Orbán','Szoboszlai']],
 ro:[['Andrei','Alexandru','Mihai','Florin','Cristian','Marius','Gabriel','Răzvan','Ionuț','Adrian','Vlad','Daniel','Bogdan','Nicolae','Dorin','Ciprian','Valentin','Costin','Radu','Lucian','Sorin','Tudor','Darius','Claudiu'],['Popescu','Ionescu','Popa','Stan','Dumitru','Gheorghe','Constantin','Marin','Stoica','Radu','Matei','Dinu','Georgescu','Munteanu','Moldovan','Stanciu','Man','Dragomir','Ilie','Rusu','Nistor','Tănase','Cojocaru','Hagi','Drăgușin']],
 ru:[['Ivan','Alexei','Dmitri','Sergei','Andrei','Nikita','Maxim','Artem','Pavel','Denis','Igor','Roman','Kirill','Vladimir','Yuri','Anton','Egor','Oleg','Viktor','Mikhail','Timur','Stanislav','Ruslan','Konstantin'],['Ivanov','Petrov','Smirnov','Kuznetsov','Popov','Volkov','Sokolov','Lebedev','Morozov','Orlov','Fedorov','Nikitin','Zaitsev','Pavlov','Semenov','Golubev','Vinogradov','Belov','Medvedev','Kovalev','Titov','Gusev','Sorokin','Kuzmin','Frolov']],
 mix:[['Alex','Daniel','Marco','Luis','Adam','David','Leo','Max','Nico','Sam','Victor','Tom','Ben','Eric','Dylan','Noah','Elias','Ethan','Oscar','Mateo','Felix','Hugo','Jonas','Rafael'],['Moreno','Fischer','Rossi','Novak','Costa','Silva','Berg','Laurent','Santos','Kovac','Meyer','Duarte','Ortiz','Bauer','Marino','Lopez','Weber','Pires','Torres','Hansen','Ricci','Vega','Nunez','Keller','Lang']]
};
const NATPOOL = {ESP:'es',ARG:'es',URU:'es',MEX:'es',COL:'es',CHI:'es',PER:'es',CRC:'es',ECU:'es',PAR:'es',VEN:'es',BOL:'es',PAN:'es',
 POR:'pt',BRA:'pt',ENG:'en',USA:'en',SCO:'en',WAL:'en',IRL:'en',AUS:'en',NZL:'en',CAN:'en',JAM:'en',GER:'de',AUT:'de',SUI:'de',
 FRA:'fr',BEL:'fr',SEN:'fr',CIV:'fr',CMR:'fr',MLI:'fr',COD:'fr',ITA:'it',ALB:'it',NED:'nl',
 UKR:'sl',POL:'sl',CZE:'sl',SRB:'sl',CRO:'sl',SVK:'sl',SVN:'sl',BUL:'sl',BIH:'sl',MNE:'sl',MKD:'sl',KAZ:'ru',GEO:'ru',ARM:'ru',
 SWE:'nd',NOR:'nd',DEN:'nd',ISL:'nd',FIN:'nd',TUR:'tr',AZE:'tr',MAR:'ar',EGY:'ar',ALG:'ar',TUN:'ar',KSA:'ar',QAT:'ar',IRQ:'ar',JOR:'ar',IRN:'ar',
 NGA:'af',GHA:'af',RSA:'af',KEN:'af',JPN:'jp',KOR:'kr',CHN:'cn',THA:'cn',VIE:'cn',GRE:'gr',HUN:'hu',ROU:'ro'};
function poolOf(tm) { if (tm.nation) return NATPOOL[tm.code] || 'mix'; if (tm.league) return ({ premier:'en', laliga:'es', bundesliga:'de', seriea:'it', ligue1:'fr' })[tm.league] || 'mix'; return tm.pool || 'ru'; }
const REAL_XI = {"ESP": "Unai Simón|Dani Carvajal|Robin Le Normand|Aymeric Laporte|Marc Cucurella|Rodri|Pedri|Fabián Ruiz|Lamine Yamal|Álvaro Morata|Nico Williams", "ARG": "Emiliano Martínez|Nahuel Molina|Cristian Romero|Nicolás Otamendi|Nicolás Tagliafico|Rodrigo De Paul|Enzo Fernández|Alexis Mac Allister|Lionel Messi|Lautaro Martínez|Julián Álvarez", "BRA": "Alisson Becker|Danilo|Marquinhos|Gabriel Magalhães|Wendell|Bruno Guimarães|Lucas Paquetá|Casemiro|Vinícius Júnior|Rodrygo|Raphinha", "FRA": "Mike Maignan|Jules Koundé|Dayot Upamecano|William Saliba|Theo Hernández|Aurélien Tchouaméni|N'Golo Kanté|Antoine Griezmann|Kylian Mbappé|Ousmane Dembélé|Marcus Thuram", "ENG": "Jordan Pickford|Kyle Walker|John Stones|Marc Guéhi|Trent Alexander-Arnold|Declan Rice|Jude Bellingham|Phil Foden|Bukayo Saka|Harry Kane|Cole Palmer", "GER": "Manuel Neuer|Joshua Kimmich|Antonio Rüdiger|Jonathan Tah|Maximilian Mittelstädt|İlkay Gündoğan|Robert Andrich|Florian Wirtz|Jamal Musiala|Kai Havertz|Leroy Sané", "POR": "Diogo Costa|João Cancelo|Rúben Dias|Gonçalo Inácio|Nuno Mendes|Bruno Fernandes|Vitinha|Bernardo Silva|Cristiano Ronaldo|Rafael Leão|Gonçalo Ramos", "ITA": "Gianluigi Donnarumma|Giovanni Di Lorenzo|Alessandro Bastoni|Riccardo Calafiori|Federico Dimarco|Nicolò Barella|Jorginho|Sandro Tonali|Federico Chiesa|Mateo Retegui|Gianluca Scamacca", "NED": "Bart Verbruggen|Denzel Dumfries|Virgil van Dijk|Nathan Aké|Micky van de Ven|Frenkie de Jong|Tijjani Reijnders|Xavi Simons|Cody Gakpo|Memphis Depay|Donyell Malen", "BEL": "Thibaut Courtois|Timothy Castagne|Wout Faes|Zeno Debast|Arthur Theate|Kevin De Bruyne|Amadou Onana|Youri Tielemans|Jérémy Doku|Romelu Lukaku|Leandro Trossard", "CRO": "Dominik Livaković|Josip Stanišić|Joško Gvardiol|Josip Šutalo|Borna Sosa|Luka Modrić|Mateo Kovačić|Marcelo Brozović|Andrej Kramarić|Ivan Perišić|Ante Budimir", "URU": "Sergio Rochet|Nahitan Nández|José María Giménez|Ronald Araújo|Mathías Olivera|Federico Valverde|Manuel Ugarte|Rodrigo Bentancur|Darwin Núñez|Facundo Pellistri|Maximiliano Araújo", "COL": "Camilo Vargas|Daniel Muñoz|Davinson Sánchez|Jhon Lucumí|Johan Mojica|Jefferson Lerma|Richard Ríos|James Rodríguez|Luis Díaz|Jhon Córdoba|Luis Sinisterra", "MEX": "Guillermo Ochoa|Jorge Sánchez|César Montes|Johan Vásquez|Jesús Gallardo|Edson Álvarez|Luis Chávez|Orbelín Pineda|Hirving Lozano|Santiago Giménez|Raúl Jiménez", "USA": "Matt Turner|Sergiño Dest|Chris Richards|Tim Ream|Antonee Robinson|Tyler Adams|Weston McKennie|Giovanni Reyna|Christian Pulisic|Ricardo Pepi|Timothy Weah", "JPN": "Zion Suzuki|Takehiro Tomiyasu|Ko Itakura|Hiroki Itō|Yukinari Sugawara|Wataru Endō|Hidemasa Morita|Takefusa Kubo|Kaoru Mitoma|Ayase Ueda|Daichi Kamada", "KOR": "Jo Hyeon-woo|Seol Young-woo|Kim Min-jae|Kim Young-gwon|Lee Ki-je|Hwang In-beom|Lee Jae-sung|Lee Kang-in|Son Heung-min|Hwang Hee-chan|Cho Gue-sung", "MAR": "Yassine Bounou|Achraf Hakimi|Nayef Aguerd|Romain Saïss|Noussair Mazraoui|Sofyan Amrabat|Azzedine Ounahi|Selim Amallah|Hakim Ziyech|Youssef En-Nesyri|Brahim Díaz", "SEN": "Édouard Mendy|Krépin Diatta|Kalidou Koulibaly|Abdou Diallo|Ismail Jakobs|Idrissa Gueye|Nampalys Mendy|Pape Matar Sarr|Sadio Mané|Nicolas Jackson|Ismaïla Sarr", "NGA": "Stanley Nwabali|Ola Aina|William Troost-Ekong|Calvin Bassey|Zaidu Sanusi|Wilfred Ndidi|Alex Iwobi|Frank Onyeka|Victor Osimhen|Ademola Lookman|Samuel Chukwueze", "EGY": "Mohamed El Shenawy|Mohamed Hany|Ahmed Hegazi|Mohamed Abdelmonem|Ramy Rabia|Mohamed Elneny|Hamdi Fathi|Trézéguet|Mohamed Salah|Omar Marmoush|Mostafa Mohamed", "TUR": "Uğurcan Çakır|Zeki Çelik|Merih Demiral|Abdülkerim Bardakcı|Ferdi Kadıoğlu|Hakan Çalhanoğlu|Orkun Kökçü|Arda Güler|Kenan Yıldız|Barış Alper Yılmaz|Kerem Aktürkoğlu", "POL": "Wojciech Szczęsny|Jakub Kiwior|Jan Bednarek|Przemysław Wiśniewski|Matty Cash|Piotr Zieliński|Sebastian Szymański|Jakub Moder|Robert Lewandowski|Arkadiusz Milik|Krzysztof Piątek", "UKR": "Anatolii Trubin|Oleksandr Zinchenko|Illia Zabarnyi|Mykola Matviienko|Vitaliy Mykolenko|Taras Stepanenko|Mykola Shaparenko|Georgiy Sudakov|Mykhailo Mudryk|Artem Dovbyk|Viktor Tsyhankov", "SUI": "Yann Sommer|Silvan Widmer|Manuel Akanji|Fabian Schär|Ricardo Rodríguez|Granit Xhaka|Remo Freuler|Denis Zakaria|Breel Embolo|Xherdan Shaqiri|Ruben Vargas", "DEN": "Kasper Schmeichel|Joachim Andersen|Andreas Christensen|Victor Nelsson|Joakim Mæhle|Pierre-Emile Højbjerg|Christian Eriksen|Thomas Delaney|Rasmus Højlund|Jonas Wind|Mikkel Damsgaard", "SWE": "Robin Olsen|Emil Holm|Victor Lindelöf|Isak Hien|Ludwig Augustinsson|Dejan Kulusevski|Jesper Karlström|Albin Ekdal|Alexander Isak|Viktor Gyökeres|Anthony Elanga", "NOR": "Ørjan Nyland|Julian Ryerson|Kristoffer Ajer|Leo Østigård|Fredrik Bjørkan|Martin Ødegaard|Sander Berge|Patrick Berg|Erling Haaland|Alexander Sørloth|Oscar Bobb", "AUT": "Patrick Pentz|Stefan Posch|David Alaba|Kevin Danso|Phillipp Mwene|Marcel Sabitzer|Konrad Laimer|Nicolas Seiwald|Christoph Baumgartner|Marko Arnautović|Michael Gregoritsch", "SRB": "Predrag Rajković|Strahinja Pavlović|Nikola Milenković|Miloš Veljković|Filip Mladenović|Sergej Milinković-Savić|Nemanja Gudelj|Dušan Tadić|Aleksandar Mitrović|Dušan Vlahović|Filip Kostić", "SCO": "Angus Gunn|Anthony Ralston|Grant Hanley|Scott McKenna|Andy Robertson|John McGinn|Callum McGregor|Billy Gilmour|Scott McTominay|Che Adams|Lyndon Dykes", "CAN": "Maxime Crépeau|Alistair Johnston|Kamal Miller|Moïse Bombito|Alphonso Davies|Stephen Eustáquio|Jonathan Osorio|Ismaël Koné|Jonathan David|Cyle Larin|Tajon Buchanan", "AUS": "Mathew Ryan|Nathaniel Atkinson|Harry Souttar|Kye Rowles|Aziz Behich|Jackson Irvine|Ajdin Hrustic|Riley McGree|Mitchell Duke|Craig Goodwin|Martin Boyle", "ECU": "Hernán Galíndez|Ángelo Preciado|Piero Hincapié|Willian Pacho|Pervis Estupiñán|Moisés Caicedo|Alan Franco|Gonzalo Plata|Enner Valencia|Kendry Páez|Kevin Rodríguez", "CHI": "Brayan Cortés|Mauricio Isla|Guillermo Maripán|Gary Medel|Gabriel Suazo|Erick Pulgar|Charles Aránguiz|Marcelino Núñez|Alexis Sánchez|Ben Brereton|Darío Osorio", "GHA": "Lawrence Ati-Zigi|Tariq Lamptey|Alexander Djiku|Mohammed Salisu|Gideon Mensah|Thomas Partey|Mohammed Kudus|Salis Abdul Samed|Jordan Ayew|Iñaki Williams|Antoine Semenyo", "CMR": "André Onana|Nouhou Tolo|Jean-Charles Castelletto|Christopher Wooh|Collins Fai|André-Frank Zambo Anguissa|Martin Hongla|Samuel Gouet|Vincent Aboubakar|Eric Maxim Choupo-Moting|Bryan Mbeumo", "ALG": "Anthony Mandrea|Youcef Atal|Aïssa Mandi|Ramy Bensebaini|Rayan Aït-Nouri|Ismaël Bennacer|Nabil Bentaleb|Houssem Aouar|Riyad Mahrez|Baghdad Bounedjah|Mohamed Amoura", "CIV": "Yahia Fofana|Serge Aurier|Odilon Kossounou|Evan Ndicka|Ghislain Konan|Franck Kessié|Seko Fofana|Ibrahim Sangaré|Sébastien Haller|Simon Adingra|Nicolas Pépé", "KSA": "Mohammed Al-Owais|Saud Abdulhamid|Ali Al-Bulaihi|Hassan Tambakti|Yasser Al-Shahrani|Salman Al-Faraj|Mohamed Kanno|Salem Al-Dawsari|Firas Al-Buraikan|Saleh Al-Shehri|Abdulrahman Ghareeb", "IRN": "Alireza Beiranvand|Sadegh Moharrami|Hossein Kanaanizadegan|Shojae Khalilzadeh|Ehsan Hajsafi|Saeid Ezatolahi|Ali Gholizadeh|Saman Ghoddos|Mehdi Taremi|Sardar Azmoun|Alireza Jahanbakhsh", "GRE": "Odysseas Vlachodimos|Giorgos Tzavellas|Konstantinos Mavropanos|Panagiotis Retsos|Dimitris Giannoulis|Andreas Bouchalakis|Petros Mantalos|Anastasios Bakasetas|Fotis Ioannidis|Vangelis Pavlidis|Dimitris Pelkas", "CZE": "Matěj Kovář|Vladimír Coufal|Ladislav Krejčí|Robin Hranáč|David Jurásek|Tomáš Souček|Lukáš Provod|Antonín Barák|Patrik Schick|Adam Hložek|Tomáš Chorý", "HUN": "Péter Gulácsi|Ádám Lang|Willi Orbán|Attila Szalai|Loïc Nego|Dominik Szoboszlai|Ádám Nagy|András Schäfer|Roland Sallai|Barnabás Varga|Kevin Csoboth", "ROU": "Florin Niță|Andrei Rațiu|Radu Drăgușin|Ionuț Nedelcearu|Nicușor Bancu|Răzvan Marin|Nicolae Stanciu|Ianis Hagi|Denis Drăguș|George Pușcaș|Dennis Man", "WAL": "Danny Ward|Neco Williams|Joe Rodon|Ben Davies|Connor Roberts|Ethan Ampadu|Aaron Ramsey|Harry Wilson|Brennan Johnson|Daniel James|Kieffer Moore", "IRL": "Gavin Bazunu|Seamus Coleman|Nathan Collins|Dara O'Shea|Matt Doherty|Josh Cullen|Jayson Molumby|Will Smallbone|Evan Ferguson|Troy Parrott|Adam Idah", "pl_ars": "David Raya|Ben White|William Saliba|Gabriel Magalhães|Riccardo Calafiori|Martin Ødegaard|Declan Rice|Mikel Merino|Bukayo Saka|Viktor Gyökeres|Gabriel Martinelli", "pl_liv": "Alisson Becker|Conor Bradley|Virgil van Dijk|Ibrahima Konaté|Andrew Robertson|Alexis Mac Allister|Ryan Gravenberch|Dominik Szoboszlai|Mohamed Salah|Cody Gakpo|Florian Wirtz", "pl_mci": "Gianluigi Donnarumma|Rúben Dias|Joško Gvardiol|John Stones|Nathan Aké|Rodri|Bernardo Silva|Phil Foden|Erling Haaland|Jérémy Doku|Savinho", "pl_mun": "Altay Bayındır|Diogo Dalot|Lisandro Martínez|Matthijs de Ligt|Luke Shaw|Casemiro|Bruno Fernandes|Kobbie Mainoo|Bryan Mbeumo|Matheus Cunha|Benjamin Šeško", "fx_0": "Robert Sánchez|Reece James|Levi Colwill|Wesley Fofana|Marc Cucurella|Moisés Caicedo|Enzo Fernández|Cole Palmer|Pedro Neto|João Pedro|Nicolas Jackson", "fx_5": "Guglielmo Vicario|Pedro Porro|Cristian Romero|Micky van de Ven|Destiny Udogie|Rodrigo Bentancur|James Maddison|Pape Matar Sarr|Mohammed Kudus|Dominic Solanke|Brennan Johnson", "fx_10": "Nick Pope|Kieran Trippier|Sven Botman|Fabian Schär|Dan Burn|Bruno Guimarães|Sandro Tonali|Joelinton|Anthony Gordon|Nick Woltemade|Harvey Barnes", "fx_15": "Emiliano Martínez|Matty Cash|Ezri Konsa|Pau Torres|Lucas Digne|Youri Tielemans|Boubacar Kamara|John McGinn|Morgan Rogers|Ollie Watkins|Leon Bailey", "ll_rma": "Thibaut Courtois|Trent Alexander-Arnold|Antonio Rüdiger|Éder Militão|Ferland Mendy|Aurélien Tchouaméni|Federico Valverde|Jude Bellingham|Vinícius Júnior|Kylian Mbappé|Rodrygo", "ll_bar": "Wojciech Szczęsny|Jules Koundé|Pau Cubarsí|Ronald Araújo|Alejandro Balde|Pedri|Frenkie de Jong|Gavi|Lamine Yamal|Robert Lewandowski|Raphinha", "ll_atm": "Jan Oblak|Nahuel Molina|José María Giménez|Robin Le Normand|Marcos Llorente|Koke|Rodrigo De Paul|Pablo Barrios|Antoine Griezmann|Julián Álvarez|Alexander Sørloth", "ll_sev": "Ørjan Nyland|Juanlu Sánchez|Loïc Badé|Kike Salas|Adrià Pedrosa|Nemanja Gudelj|Lucien Agoumé|Djibril Sow|Isaac Romero|Alexis Sánchez|Dodi Lukébakio", "fx_6": "Álex Remiro|Aritz Elustondo|Igor Zubeldia|Jon Aramburu|Aihen Muñoz|Brais Méndez|Luka Sučić|Takefusa Kubo|Mikel Oyarzabal|Sheraldo Becker|Ander Barrenetxea", "fx_11": "Luiz Júnior|Logan Costa|Rafa Marín|Alfonso Pedraza|Juan Foyth|Dani Parejo|Santi Comesaña|Alberto Moleiro|Ayoze Pérez|Georges Mikautadze|Nicolas Pépé", "fx_16": "Álvaro Valles|Héctor Bellerín|Marc Bartra|Natan|Junior Firpo|Isco|Giovani Lo Celso|Pablo Fornals|Antony|Abde Ezzalzouli|Cucho Hernández", "fx_21": "Unai Simón|Óscar de Marcos|Dani Vivian|Aymeric Laporte|Yuri Berchiche|Mikel Vesga|Beñat Prados|Iñaki Williams|Nico Williams|Gorka Guruzeta|Oihan Sancet", "bl_bay": "Manuel Neuer|Josip Stanišić|Dayot Upamecano|Jonathan Tah|Alphonso Davies|Joshua Kimmich|Leon Goretzka|Michael Olise|Harry Kane|Luis Díaz|Serge Gnabry", "bl_bvb": "Gregor Kobel|Julian Ryerson|Waldemar Anton|Nico Schlotterbeck|Daniel Svensson|Emre Can|Felix Nmecha|Julian Brandt|Karim Adeyemi|Serhou Guirassy|Maximilian Beier", "bl_lev": "Mark Flekken|Jeanuël Belocian|Jarell Quansah|Piero Hincapié|Alejandro Grimaldo|Granit Xhaka|Exequiel Palacios|Aleix García|Patrik Schick|Nathan Tella|Malik Tillman", "fx_2": "Kevin Trapp|Rasmus Kristensen|Robin Koch|Arthur Theate|Nathaniel Brown|Ellyes Skhiri|Hugo Larsson|Mario Götze|Jonathan Burkardt|Ansgar Knauff|Can Uzun", "fx_17": "Alexander Nübel|Josha Vagnoman|Jeff Chabot|Finn Jeltsch|Maximilian Mittelstädt|Angelo Stiller|Atakan Karazor|Chris Führich|Ermedin Demirović|Deniz Undav|Jamie Leweling", "sa_int": "Yann Sommer|Denzel Dumfries|Alessandro Bastoni|Francesco Acerbi|Federico Dimarco|Nicolò Barella|Hakan Çalhanoğlu|Henrikh Mkhitaryan|Lautaro Martínez|Marcus Thuram|Piotr Zieliński", "sa_mil": "Mike Maignan|Davide Calabria|Fikayo Tomori|Matteo Gabbia|Pervis Estupiñán|Luka Modrić|Adrien Rabiot|Youssouf Fofana|Christian Pulisic|Rafael Leão|Santiago Giménez", "sa_juv": "Michele Di Gregorio|Pierre Kalulu|Gleison Bremer|Federico Gatti|Andrea Cambiaso|Manuel Locatelli|Khéphren Thuram|Teun Koopmeiners|Kenan Yıldız|Dušan Vlahović|Jonathan David", "sa_nap": "Alex Meret|Giovanni Di Lorenzo|Alessandro Buongiorno|Amir Rrahmani|Mathías Olivera|Stanislav Lobotka|Scott McTominay|Kevin De Bruyne|Romelu Lukaku|Rasmus Højlund|David Neres", "fx_3": "Mile Svilar|Zeki Çelik|Gianluca Mancini|Evan Ndicka|Angeliño|Bryan Cristante|Lorenzo Pellegrini|Paulo Dybala|Artem Dovbyk|Matías Soulé|Stephan El Shaarawy", "fx_8": "Ivan Provedel|Nuno Tavares|Alessio Romagnoli|Mario Gila|Adam Marušić|Matías Vecino|Nicolò Rovella|Mattia Zaccagni|Boulaye Dia|Pedro|Gustav Isaksen", "fx_13": "Marco Carnesecchi|Berat Djimsiti|Isak Hien|Sead Kolašinac|Raoul Bellanova|Marten de Roon|Éderson|Charles De Ketelaere|Ademola Lookman|Gianluca Scamacca|Mario Pašalić", "l1_psg": "Lucas Chevalier|Achraf Hakimi|Marquinhos|Willian Pacho|Nuno Mendes|Vitinha|João Neves|Fabián Ruiz|Ousmane Dembélé|Bradley Barcola|Désiré Doué", "l1_om": "Gerónimo Rulli|Jonathan Clauss|Leonardo Balerdi|CJ Egan-Riley|Quentin Merlin|Pierre-Emile Højbjerg|Geoffrey Kondogbia|Matteo Guendouzi|Mason Greenwood|Amine Gouiri|Pierre-Emerick Aubameyang", "l1_mon": "Philipp Köhn|Vanderson|Thilo Kehrer|Mohammed Salisu|Caio Henrique|Denis Zakaria|Lamine Camara|Maghnes Akliouche|Folarin Balogun|Takumi Minamino|Eliesse Ben Seghir", "l1_lil": "Berke Özer|Thomas Meunier|Aïssa Mandi|Nathan Ngoy|Ismaily|Benjamin André|Ayyoub Bouaddi|Hákon Haraldsson|Olivier Giroud|Matías Fernández-Pardo|Félix Correia", "fx_4": "Lucas Perri|Ainsley Maitland-Niles|Moussa Niakhaté|Clinton Mata|Nicolás Tagliafico|Corentin Tolisso|Tanner Tessmann|Rayan Cherki|Alexandre Lacazette|Ernest Nuamah|Malick Fofana", "fiction_tier_8": "Remko Pasveer|Devyne Rensch|Josip Šutalo|Jorrel Hato|Owen Wijndal|Jordan Henderson|Kenneth Taylor|Davy Klaassen|Brian Brobbey|Mika Godts|Steven Berghuis", "fiction_tier_9": "Anatolii Trubin|Alexander Bah|Nicolás Otamendi|António Silva|Samuel Dahl|Florentino Luís|Orkun Kökçü|Fredrik Aursnes|Ángel Di María|Vangelis Pavlidis|Kerem Aktürkoğlu", "fiction_tier_10": "Diogo Costa|Alberto Costa|Jakub Kiwior|Nehuén Pérez|Martim Fernandes|Alan Varela|Victor Froholdt|Gabri Veiga|Samu Aghehowa|William Gomes|Pepê", "fiction_tier_11": "Rui Silva|Geovany Quenda|Gonçalo Inácio|Ousmane Diomande|Maxi Araújo|Morten Hjulmand|Pedro Gonçalves|Daniel Bragança|Conrad Harder|Francisco Trincão|Geny Catamo", "fiction_tier_12": "Matej Kovář|Jordan Teze|Ryan Flamingo|Armel Bella-Kotchap|Mauro Júnior|Jerdy Schouten|Ismael Saibari|Malik Tillman|Luuk de Jong|Johan Bakayoko|Couhaib Driouech", "fiction_tier_13": "Kasper Schmeichel|Alistair Johnston|Cameron Carter-Vickers|Liam Scales|Greg Taylor|Callum McGregor|Reo Hatate|Arne Engels|Kyogo Furuhashi|Daizen Maeda|Nicolas Kühn", "fiction_tier_15": "Ederson|Nélson Semedo|Milan Škriniar|Çağlar Söyüncü|Jayden Oosterwolde|İsmail Yüksek|Fred|Sofyan Amrabat|İrfan Can Kahveci|Dušan Tadić|Youssef En-Nesyri", "fiction_tier_16": "Uğurcan Çakır|Wilfried Singo|Davinson Sánchez|Abdülkerim Bardakcı|Ismail Jakobs|Lucas Torreira|Gabriel Sara|Mario Lemina|Victor Osimhen|Leroy Sané|Barış Alper Yılmaz", "fiction_tier_17": "Leandro Brey|Luis Advíncula|Nicolás Figal|Lautaro Blanco|Marcos Rojo|Ander Herrera|Rodrigo Battaglia|Milton Giménez|Miguel Merentiel|Edinson Cavani|Exequiel Zeballos", "fiction_tier_18": "Franco Armani|Gonzalo Montiel|Lucas Martínez Quarta|Germán Pezzella|Marcos Acuña|Enzo Pérez|Nicolás Fonseca|Franco Mastantuono|Facundo Colidio|Maximiliano Salas|Sebastián Driussi", "fiction_tier_19": "Agustín Rossi|Guillermo Varela|Léo Pereira|Léo Ortiz|Alex Sandro|Erick Pulgar|Jorginho|Giorgian de Arrascaeta|Bruno Henrique|Pedro|Luiz Araújo"};
function nameFor(team, role, k) {
  const RX = REAL_XI[team.id] || REAL_XI[team.code];
  if (RX) { const a = RX.split('|'), g = role === 'gk' ? [0] : role === 'df' ? [1, 2, 3, 4] : role === 'mf' ? [5, 6, 7] : [8, 9, 10]; return a[g[(k | 0) % g.length]] || a[0]; }
  const P = NPOOL[poolOf(team)] || NPOOL.mix, h = hash32(team.code + '|' + team.name0), idx = ['gk', 'df', 'mf', 'fw'].indexOf(role) * 6 + (k | 0);
  return P[0][(h + idx * 7) % P[0].length] + ' ' + P[1][((h >>> 9) + idx * 11 + (idx >> 2)) % P[1].length];
}
function assignNames() {
  const cnt = [{}, {}], nums = { gk: [1], df: [2, 3, 4, 5, 15], mf: [6, 8, 10, 14, 16], fw: [9, 11, 7] };
  cows.forEach(c => {
    const k = cnt[c.team][c.role] = cnt[c.team][c.role] === undefined ? 0 : cnt[c.team][c.role] + 1;
    c.pname = nameFor(c.tdef, c.role, k);
    const fallback = (nums[c.role] || [])[k] || 20 + k;
    c.num = window.CowballRostersV47 && typeof window.CowballRostersV47.numberFor === 'function'
      ? window.CowballRostersV47.numberFor(c.pname, fallback, c.tdef && c.tdef.id, c.tdef && c.tdef.code) : fallback;
  });
}
let pNameLast = '', pNameStamLast = -1, pNameStamTierLast = '', vigOn = true;
function updatePName() {
  const vOn = effParts() > 0; if (vOn !== vigOn) { vigOn = vOn; const vig = _uiElV57('vig'); if (vig) vig.style.display = vOn ? '' : 'none'; }
  const el = _uiElV57('pName'), p = players[0], c = p && p.cow;
  const active = !!(c && c.pname && (state === 'play' || state === 'goal'));
  const tr = active ? _traitOfV72(c) : null;
  const key = active ? (`${c.num}|${c.pname}|${tr ? tr.id : ''}`) : '';
  if (el && key !== pNameLast) {
    pNameLast = key;
    if (!active) { el.textContent = ''; el.classList.add('hide'); }
    else {
      const trApi = window.CowballModules && window.CowballModules.traits;
      const badge = (tr && trApi && typeof trApi.traitBadgeHtml === 'function') ? ' ' + trApi.traitBadgeHtml(tr) : '';
      el.innerHTML = cbEsc('#' + c.num + ' ' + c.pname) + badge;
      el.classList.remove('hide');
    }
  }
}
// ===== Экран тактики перед матчем =====
function startMatch(cfg) {
  const netMod = window.CowballModules?.net;
  const nextCfg = (netMod && typeof netMod.onStartMatch === 'function') ? netMod.onStartMatch(cfg || {}) : (cfg || {});
  if (nextCfg && nextCfg.noTactics) startMatchNow(nextCfg); else showTactics(nextCfg || {});
}
const STY = {
  att: ['⚔️', 'Атака', 'Линии выше, больше игроков впереди'],
  bal: ['⚖️', 'Баланс', 'Равновесие обороны и атаки'],
  def: ['🛡️', 'Оборона', 'Плотная защита у своих ворот'],
  ctr: ['⚡', 'Контратака', 'Отбор и стремительный выпад']
};
const MUTATORS_V57 = [
  ['mutNoOut', '🚫 Без аутов'],
  ['mutGoldenGoal', '🥇 Золотой гол'],
  ['mutLowGrav', '🌙 Лунная гравитация'],
  ['mutBigBall', '⚽ Гигантский мяч'],
  ['mutTurbo', '⚡ Турбо'],
  ['mutSuperCurve', '🌀 Супер-подкрутка'],
  ['mutMagnet', '🧲 Магнит мяча']
];
const KO_TABS = ['Превью матча', 'Команда', 'Настройки игры', 'Управление', 'Статистика'], KIT_NAMES = ['Домашняя', 'Гостевая', 'Запасная'];
const STAD_COL = { classic: 0x2c3a66, arena: 0x34476e, dome: 0x4a5170, coastal: 0x1d6a82, neon: 0x3b2a78, royal: 0x4a2d62, desert: 0x8a5a3c, winter: 0x5a7690 };
function kitVariant(team, k) {   // 0 домашняя, 1 гостевая (цвета наоборот и другой рисунок), 2 запасная (светлая/тёмная)
  if (!k) return team;
  const lum = ((team.c1 >> 16) & 255) * 0.3 + ((team.c1 >> 8) & 255) * 0.59 + (team.c1 & 255) * 0.11;
  return Object.assign({}, team, { id: team.id + '~v' + k, c1: k === 1 ? team.c2 : (lum > 140 ? 0x1a1f2b : 0xffffff), c2: k === 1 ? team.c1 : team.c1, pat: k === 1 ? ((team.pat | 0) + 2) % 5 : 0 });
}
const koTime = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
const koItem = k => { if (k === 'time') return { label: 'Длительность матча', opts: [90, 120, 180, 300, 480, 600].map(v => [v, koTime(v)]) }; for (const t of SET_TABS) { const it = t.items.find(x => x.k === k && x.opts); if (it) return it; } return null; };
const koLabel = k => { const it = koItem(k), o = it && it.opts.find(x => x[0] === settings[k]); return o ? o[1] : (k === 'time' ? koTime(settings.time) : String(settings[k])); };
const koRat = t => ({ att: Math.min(99, 52 + t.pow * 8 + t.spd * 2), mid: Math.min(99, 52 + t.spd * 6 + t.pow * 3 + t.def * 3), def: Math.min(99, 52 + t.def * 8 + t.spd * 2) });
const koStars = t => { const o = Math.max(1, Math.min(5, Math.round((t.spd + t.pow + t.def) / 3))); return '★'.repeat(o) + '☆'.repeat(5 - o); };
function showTactics(cfg) {
  const old = document.getElementById('tacOv');
  if (old) old.remove();
  const c = Object.assign({}, matchCfg, cfg);
  let tab = 0, an = true;
  const forms = () => (c.size === 11 ? FORMS11 : c.size === 5 ? FORMS5 : null);
  const initForm = () => {
    const f = forms();
    const req = c.utManaged && f && f[c.form] ? c.form : settings.formation;
    c.form = f && f[req] ? req : (f ? Object.keys(f)[0] : '');
  };
  initForm();
  c.style = settings.style || 'bal';
  c.kitA = c.kitA | 0;

  const ov = document.createElement('div');
  ov.id = 'tacOv';
  ov.className = 'ko-enter';
  document.body.appendChild(ov);

  const kitHtml = (t, cls) =>
    `<div class="kit ${cls || ''} k${t.pat | 0}" style="--tc:${hex(t.c1)};--tc2:${hex(t.c2)}"><i></i></div>`;
  const panel = (t, role, kv) => {
    const r = koRat(t), kt = kitVariant(t, kv);
    return `<div class="kot">
      <small class="kor">${role}</small>${kitHtml(kt, 'big')}
      <h3>${t.nation ? t.flag + ' ' : ''}${t.name}</h3>
      <div class="stars">${koStars(t)}</div>
      <div class="rat"><div><small>ATT</small><b>${r.att}</b></div><div><small>MID</small><b>${r.mid}</b></div><div><small>DEF</small><b>${r.def}</b></div></div>
    </div>`;
  };
  const pitchSvg = k => {
    const pts = makeForm(forms()[k], c.size === 11 ? 0.025 : 0.03);
    const dots = pts.map((p, i) =>
      `<circle cx="${(5 + p[1] * 126).toFixed(1)}" cy="${(32 + p[2] * 29).toFixed(1)}" r="3.4" fill="${i ? hex(c.tA.c1) : '#ffd43b'}" stroke="#000" stroke-opacity=".5" stroke-width=".8"/>`
    ).join('');
    return `<svg viewBox="0 0 100 64"><rect width="100" height="64" fill="#2e8f3f"/><rect x="2" y="2" width="96" height="60" fill="none" stroke="#fff" stroke-opacity=".5"/><line x1="50" y1="2" x2="50" y2="62" stroke="#fff" stroke-opacity=".4"/>${dots}</svg>`;
  };
  const rows = keys => keys.map(k => {
    const it = koItem(k);
    if (!it) return '';
    const opts = it.opts.map((o, i) => `<button class="${o[0] === settings[k] ? 'on' : ''}" data-opt="${k}" data-i="${i}">${o[1]}</button>`).join('');
    return `<div class="korow"><span>${it.label}</span><div class="sgg">${opts}</div></div>`;
  }).join('');
  const h2h = () => {
    const k = [c.tA.id, c.tB.id].sort().join('|');
    const r = (settings.h2h && settings.h2h[k]) || {};
    return [r[c.tA.id] | 0, r.d | 0, r[c.tB.id] | 0];
  };
  const bar = (lab, a, b) =>
    `<div class="cmp"><span>${a}</span><div><small>${lab}</small><i><u style="width:${a * 20}%;background:${hex(c.tA.c1)}"></u></i><i><u style="width:${b * 20}%;background:${hex(c.tB.c1)}"></u></i></div><span>${b}</span></div>`;

  const renderOverviewTab = () => {
    const w = h2h();
    const midBtns = [
      '<button class="mi pri" data-go="1">▶ Начать матч</button>',
      c.comp ? '' : '<button class="mi" data-teams="1">Выбрать команды</button>',
      `<button class="mi" data-kit="1">Форма: ${KIT_NAMES[c.kitA]}</button>`,
      c.comp ? '' : '<button class="mi" data-swap="1">Поменять команды</button>'
    ].join('');
    return `<div class="kopv">${panel(c.tA, 'ИГРОК 1', c.kitA)}<div class="kom">${midBtns}</div>${panel(c.tB, c.versus ? 'ИГРОК 2' : 'ИИ · ' + DIFF[settings.diff].n, 0)}</div>
      <div class="koh2h"><div class="h"><small>Победы</small><b>${w[0]}</b></div><div class="h"><small>Ничьи</small><b>${w[1]}</b></div><div class="h"><small>Победы</small><b>${w[2]}</b></div></div>`;
  };
  const renderTeamTab = () => {
    const f = forms();
    const kits = KIT_NAMES.map((n, i) => `<button class="${i === c.kitA ? 'on' : ''}" data-kv="${i}">${kitHtml(kitVariant(c.tA, i), 'mini')}<b>${n}</b></button>`).join('');
    const formGrid = f ? `<div class="tl">Схема игры</div><div class="fgrid">${Object.keys(f).map(k => `<button class="fb ${k === c.form ? 'on' : ''}" data-f="${k}">${pitchSvg(k)}<span>${k}</span></button>`).join('')}</div>` : '';
    const styles = Object.keys(STY).map(k => `<button class="${k === c.style ? 'on' : ''}" data-s="${k}"><i>${STY[k][0]}</i><b>${STY[k][1]}</b><small>${STY[k][2]}</small></button>`).join('');
    return `<div class="tl">Форма</div><div class="sty">${kits}</div>${formGrid}<div class="tl">Стиль игры</div><div class="sty">${styles}</div>`;
  };
  const renderMatchTab = () => {
    const st = koItem('stadium');
    const stHtml = st
      ? `<div class="tl">Стадион</div><div class="stg">${st.opts.map((o, i) => `<button class="${o[0] === settings.stadium ? 'on' : ''}" style="--sc:${hex(STAD_COL[o[0]] || 0x2c3a66)}" data-opt="stadium" data-i="${i}">${o[1]}</button>`).join('')}</div>`
      : '';
    const mutHtml = MUTATORS_V57.map(([k, lbl]) => `<button type="button" class="mutBtnV57 ${settings[k] ? 'on' : ''}" data-mut="${k}">${lbl}</button>`).join('');
    return `${stHtml}<div class="tl">Матч</div>${rows(['time', 'diff', 'size', 'tod', 'weather', 'stadiumSeatPal', 'stadiumNetColor'])}<div class="tl">Модификаторы матча</div><div class="mutBarV57">${mutHtml}</div>`;
  };
  const renderCompareTab = () => {
    const A = c.tA, B = c.tB;
    return `<div class="tl">Сравнение команд</div><div class="cmpt"><b style="color:${hex(A.c1)}">${A.name}</b><b style="color:${hex(B.c1)}">${B.name}</b></div>`
      + bar('Скорость', A.spd, B.spd) + bar('Сила удара', A.pow, B.pow) + bar('Защита', A.def, B.def)
      + `<div class="tl">Особенность</div><div class="korow"><span>${A.feat || '—'}</span><span>${B.feat || '—'}</span></div>`;
  };
  const body = () => {
    if (tab === 0) return renderOverviewTab();
    if (tab === 1) return renderTeamTab();
    if (tab === 2) return renderMatchTab();
    if (tab === 3) return `<div class="tl">Управление</div>${rows(['hand', 'joyMode', 'btn', 'opac', 'vib', 'touchUI', 'cam']) || '<div class="korow">Настройки управления доступны в главном меню.</div>'}`;
    return renderCompareTab();
  };

  const typeLab = c.comp ? 'Турнир' : c.versus ? 'Против друга' : 'Быстрый матч';
  const refreshWidgets = () => { if (typeof renderTacticPresetWidgetV29 === 'function') renderTacticPresetWidgetV29(); };
  const animateRatings = () => {
    if (!an) return;
    ov.querySelectorAll('.rat b').forEach(el => {
      const target = +el.textContent, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / 700);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  const render = () => {
    const tabsHtml = KO_TABS.map((n, i) => `<button class="${i === tab ? 'on' : ''}" data-tab="${i}">${n}</button>`).join('');
    ov.innerHTML = `<div class="ko">
      <div class="kotop"><b class="kologo">COWBALL</b><span class="kotitle">Кик-офф</span><nav class="kotabs">${tabsHtml}</nav><button class="koclose" data-back="1">✕</button></div>
      <div class="kobody ${an ? 'an' : ''}">${body()}</div>
      <div class="kobar">
        <button data-cyc="stadium">Стадион: <b>${koLabel('stadium')}</b></button>
        <button data-cyc="time">Длительность: <b>${koLabel('time')}</b></button>
        <button data-cyc="diff">Сложность: <b>${koLabel('diff')}</b></button>
        <span>Тип игры: <b>${typeLab}</b></span>
        <button data-cyc="tod">Время: <b>${koLabel('tod')}</b></button>
        <button data-cyc="weather">Погода: <b>${koLabel('weather')}</b></button>
      </div>
    </div>`;
    animateRatings();
    an = false;
    refreshWidgets();
  };
  const setOpt = (k, i) => {
    const it = koItem(k);
    if (!it) return;
    settings[k] = it.opts[i][0];
    save();
    onSettingChanged(k);
    if (k === 'size') { c.size = Number(settings.size); initForm(); }
  };
  const dismissTac = () => {
    ov.classList.remove('ko-enter');
    ov.classList.add('ko-exit');
    ov.style.pointerEvents = 'none';
    setTimeout(() => { if (ov.parentNode) ov.remove(); }, 165);
  };
  ov.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.tab !== undefined) { tab = +d.tab; an = true; }
    else if (d.f) c.form = d.f;
    else if (d.s) c.style = d.s;
    else if (d.kv !== undefined) c.kitA = +d.kv;
    else if (d.kit) c.kitA = (c.kitA + 1) % 3;
    else if (d.mut) { settings[d.mut] = !settings[d.mut]; save(); }
    else if (d.opt) setOpt(d.opt, +d.i);
    else if (d.cyc) {
      const it = koItem(d.cyc);
      if (it) setOpt(d.cyc, (it.opts.findIndex(o => o[0] === settings[d.cyc]) + 1) % it.opts.length);
    } else if (d.swap) {
      [c.tA, c.tB] = [c.tB, c.tA];
      settings.myTeam = c.tA.id;
      save();
    } else if (d.teams) {
      dismissTac(); refreshWidgets(); openTeams(c.versus ? 'versus' : 'quick'); return;
    } else if (d.back) {
      dismissTac(); refreshWidgets(); if (c.comp) enterHub(); else goHome(); return;
    } else if (d.go) {
      settings.formation = c.form; settings.style = c.style; save();
      dismissTac(); refreshWidgets(); startMatchNow(c); return;
    }
    render();
  };
  render();
}
function kickoffPos(c) {
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const inside = c.team === 0 ? 1 : -1;
    c.x = W / 2 - inside * (95 + (c.home[0] || 0.3) * 160);
    c.y = H / 2 + (c.home[1] || 0) * 115;
    return;
  }
  const inside = c.team === 0 ? 1 : -1, ownX = c.team === 0 ? FX : FX + FW;
  c.x = ownX + inside * (26 + c.home[0] * 300) * fieldVisualScale; c.y = H / 2 + c.home[1] * (matchCfg.size === 11 ? 174 : 140) * fieldVisualScale;
}
function resetCowPoseState(c) {
  if (!c) return;
  c.vx = c.vy = 0; c.cd = 0; c.wait = 0; c.freeze = 0; c.speedBoost = 0; c.milk = 0; c.milkT = 0; c.hold = 0;
  c.diveT = 0; c.getUp = 0; c.diveCd = 0; c.trkX = undefined; c.gkStill = 0; c.kickAnim = 0; c.kE = 0;
  c.headAnim = 0; c.chestAnim = 0; c.tackleAnim = 0; c.slideT = 0; c.skid = 0; c.wallHopT = 0; c.hopY = 0;
  c.lift = 0; c.hd = 0; c.lean = 0; c.turn = 0; c.stum = 0;
  c.ragT = 0; c.ragMax = 26; c.ragDirX = 0; c.ragDirZ = 0; c._cutFxT = 0;
  if (c.face) c.face.mouthAmt = 0;
  if (c.fl) c.fl.rotation.set(0, 0, 0);
  if (c.body) { c.body.rotation.set(0, 0, 0); c.body.position.y = -1; }
  if (c.knees) for (let ki = 0; ki < c.knees.length; ki++) c.knees[ki].rotation.set(0, 0, 0);
  if (c.legs) for (let li = 0; li < c.legs.length; li++) { c.legs[li].rotation.set(0, 0, 0); c.legs[li].position.y = 0.700; }
  if (c.g) c.g.position.y = 0.008;
}
function resetPositions() {
  cows.forEach(c => {
    kickoffPos(c); resetCowPoseState(c); c.ang = c.team === 0 ? 0 : Math.PI;
    if (c.dismissed && c.g) c.g.visible = false;
  });
  if (matchCfg && matchCfg.customMode === 'foottennis') {
    const serveTeam = (matchCfg._ftServe === 1) ? 1 : 0;
    ball.x = W / 2 + (serveTeam === 0 ? -120 : 120); ball.y = H / 2; ball.h = 1.05; ball.vh = 0.08;
    ball.vx = 0; ball.vy = 0; ball.holder = null; ball.carrier = null; ball.fire = 0; ball.onTarget = 0; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1; ball._ftBounces = 0; ball._ftSide = serveTeam;
  } else if (matchCfg && matchCfg.customMode === 'gkSurvival') {
    ball.x = FX + FW * 0.62; ball.y = H / 2; ball.h = 0; ball.vh = 0; ball.vx = 0; ball.vy = 0; ball.holder = null; ball.carrier = null; ball.fire = 0; ball.onTarget = 0; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1;
  } else {
    ball.x = W / 2; ball.y = H / 2; ball.h = ball.vh = 0; ball.vx = ball.vy = 0; ball.holder = null; ball.carrier = null; ball.fire = 0; ball.onTarget = 0; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1;
  }
  ballStuck = 0; lastTouch = null;
  pickups.length = 0; PICK_TYPES.forEach(k => { pickupMeshes[k].visible = false; }); pickupT = 300;
  if (stats && stats.passStreak) stats.passStreak[0] = stats.passStreak[1] = 0;
  players.forEach(p => { p.stamina = 1; p.charge = 0; p.perfectShotT = 0; p.pending = null; if (p.cow) p.cow.ctrl = null; p.cow = null; });
  assignHumans();
}
function assignHumans() {
  players.forEach(p => {
    if (matchCfg && matchCfg.customMode === 'gkSurvival' && p.team === 0) {
      const gk = cows.find(c => c.team === 0 && c.role === 'gk' && !c.dismissed);
      if (gk) { setActive(p, gk); return; }
    }
    const list = cows.filter(c => c.team === p.team && c.role !== 'gk' && !c.dismissed).sort((a, b) => dBall(a) - dBall(b));
    setActive(p, list[0]);
  });
}
function setActive(p, cow) { if (!cow || cow === p.cow) return; if (p.cow) p.cow.ctrl = null; p.cow = cow; cow.ctrl = p; p.charge = 0; if (p.id === 1 && typeof v21ApplyAvatar === 'function') v21ApplyAvatar(); }
function menuPositions() {
  const idx = [0, 0];
  cows.forEach(c => {
    const i = idx[c.team]++, sgn = c.team === 0 ? -1 : 1;
    c.x = W / 2 + sgn * (55 + i * 48); c.y = H / 2 + (i % 3 - 1) * 58; resetCowPoseState(c); c.ang = c.team === 0 ? -0.3 : Math.PI + 0.3;
  });
  ball.x = W / 2; ball.y = H / 2 + 6; ball.h = ball.vh = 0; ball.vx = ball.vy = 0; ball.holder = null; ball.carrier = null; ball.curve = 0; ball.crossT = 0; ball.crossTeam = -1;
}

