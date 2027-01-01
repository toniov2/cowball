// ===== Cowball v29 polish: Ultimate Team presentation, card-opening sequence, replay controls,
// saved tactics, seasonal limited cards and expanded local career features. =====

// Fresh installs start on Ultra as requested; existing saved graphics choices are preserved above.
// The existing frame-time adaptive-resolution controller remains active for mobile devices.

function registerTranslationsV97(map) {
  for (const [k, vals] of Object.entries(map)) {
    UTX_DICT[k] = vals;
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] && vals[i] !== k) UTX_FROM[vals[i]] = k;
    }
  }
}

registerTranslationsV97({
  'Сезонный пак': ['Season pack','Pack saisonnier','Sobre de temporada','Sezon paketi','Mövsüm paketi'],
  'Сезонная серия': ['Seasonal edition','Édition saisonnière','Edición de temporada','Sezon sürümü','Mövsüm buraxılışı'],
  'Вероятности': ['Odds','Probabilités','Probabilidades','Olasılıklar','Ehtimallar'],
  'Новый пак готов': ['Your pack is ready','Votre pack est prêt','Tu sobre está listo','Paketin hazır','Paketin hazırdır'],
  'Нажми, чтобы раскрыть': ['Tap to reveal','Touchez pour révéler','Toca para revelar','Açmak için dokun','Açmaq üçün toxun'],
  'Вскрываем пак…': ['Opening pack…','Ouverture du pack…','Abriendo sobre…','Paket açılıyor…','Paket açılır…'],
  'Карточка получена!': ['Player revealed!','Joueur révélé !','¡Jugador revelado!','Oyuncu açıldı!','Oyunçu açıldı!'],
  'Сезонная карточка получена!': ['Season card revealed!','Carte de saison révélée !','¡Carta de temporada revelada!','Sezon kartı açıldı!','Mövsüm kartı açıldı!'],
  'Редкость скоро будет раскрыта': ['Rarity reveal incoming','La rareté sera bientôt révélée','Pronto se revelará la rareza','Nadirlik birazdan açıklanacak','Nadirlik az sonra açıqlanacak'],
  'Забрать карточку': ['Collect player','Récupérer la carte','Añadir carta','Kartı al','Kartı götür'],
  'Открыть ещё пак': ['Open another pack','Ouvrir un autre pack','Abrir otro sobre','Başka paket aç','Başqa paket aç'],
  'Добавлена в коллекцию': ['Added to your collection','Ajouté à la collection','Añadida a la colección','Koleksiyona eklendi','Kolleksiyaya əlavə edildi'],
  'Ограниченная серия': ['Limited edition','Édition limitée','Edición limitada','Sınırlı seri','Məhdud buraxılış'],
  'Редкий сезонный дизайн': ['Rare seasonal design','Design saisonnier rare','Diseño de temporada poco común','Nadir sezon tasarımı','Nadir mövsüm dizaynı'],
  'Твой состав': ['Your squad','Votre équipe','Tu plantilla','Kadron','Heyətin'],
  'Карточки': ['Cards','Cartes','Cartas','Kartlar','Kartlar'],
  'Клубная химия': ['Club chemistry','Collectif du club','Química del club','Kulüp kimyası','Klub kimyası'],
  'Сезонный рынок': ['Season market','Marché de saison','Mercado de temporada','Sezon pazarı','Mövsüm bazarı'],
  'Старт карьеры': ['Start career','Démarrer la carrière','Iniciar carrera','Kariyere başla','Karyeraya başla'],
  'Продолжить сезон': ['Continue season','Continuer la saison','Continuar temporada','Sezonu sürdür','Mövsümü davam et'],
  'Трансферный рынок карьеры': ['Career transfer market','Marché des transferts carrière','Mercado de fichajes','Kariyer transfer pazarı','Karyera transfer bazarı'],
  'Академия': ['Academy','Académie','Academia','Akademi','Akademiya'],
  'Цели совета': ['Board objectives','Objectifs du conseil','Objetivos de la directiva','Yönetim hedefleri','Rəhbərliyin məqsədləri'],
  'Купить игрока': ['Sign player','Recruter le joueur','Fichar jugador','Oyuncuyu transfer et','Oyunçunu al'],
  'Создать молодого игрока': ['Generate youth prospect','Créer un jeune joueur','Generar juvenil','Genç oyuncu oluştur','Gənc oyunçu yarat'],
  'Подписать в основу': ['Promote to first team','Intégrer à l’équipe première','Subir al primer equipo','A takıma yükselt','Əsas heyətə götür'],
  'Тренировать +1': ['Train +1','Entraîner +1','Entrenar +1','+1 geliştir','+1 məşq etdir'],
  'Забрать награду совета': ['Claim board reward','Récupérer la récompense','Cobrar recompensa','Yönetim ödülünü al','Rəhbərlik mükafatını götür'],
  'Сохранённые тактики': ['Saved tactics','Tactiques enregistrées','Tácticas guardadas','Kayıtlı taktikler','Yadda saxlanmış taktikalar'],
  'Сохранить тактику': ['Save tactic','Enregistrer la tactique','Guardar táctica','Taktiği kaydet','Taktikanı saxla'],
  'Загрузить тактику': ['Load tactic','Charger la tactique','Cargar táctica','Taktiği yükle','Taktikanı yükle'],
  'Удалить тактику': ['Delete tactic','Supprimer la tactique','Eliminar táctica','Taktiği sil','Taktikanı sil'],
  'Пауза повтора': ['Pause replay','Pause du ralenti','Pausar repetición','Tekrarı duraklat','Təkrarı dayandır'],
  'Продолжить повтор': ['Resume replay','Reprendre le ralenti','Continuar repetición','Tekrara devam et','Təkrara davam et'],
  'Скорость повтора': ['Replay speed','Vitesse du ralenti','Velocidad de repetición','Tekrar hızı','Təkrar sürəti'],
  'Трансфер': ['Transfer','Transfert','Fichaje','Transfer','Transfer'],
  'Молодой игрок': ['Youth player','Jeune joueur','Jugador juvenil','Genç oyuncu','Gənc oyunçu'],
  'Сезонная цель выполнена!': ['Season objective complete!','Objectif de saison atteint !','¡Objetivo de temporada completado!','Sezon hedefi tamamlandı!','Mövsüm hədəfi tamamlandı!'],
  'Не хватает бюджета': ['Not enough budget','Budget insuffisant','Presupuesto insuficiente','Yeterli bütçe yok','Büdcə kifayət etmir'],
  'Этот игрок уже подписан': ['This player is already signed','Ce joueur a déjà signé','Este jugador ya está fichado','Bu oyuncu zaten transfer edildi','Bu oyunçu artıq transfer olunub'],
  'Нужна активная карьера': ['Start a career first','Commencez une carrière','Primero inicia una carrera','Önce kariyere başla','Əvvəl karyera başlat'],
  'Новый игрок академии': ['New academy player','Nouveau joueur de l’académie','Nuevo jugador de academia','Yeni akademi oyuncusu','Akademiyanın yeni oyunçusu'],
  '60% золото · 40% особая · редкий сезонный дизайн': ['60% gold · 40% special · rare seasonal design','60 % or · 40 % spéciale · design saisonnier rare','60 % oro · 40 % especial · diseño de temporada raro','%60 altın · %40 özel · nadir sezon tasarımı','60% qızıl · 40% xüsusi · nadir mövsüm dizaynı'],
  'Клуб карьеры': ['Career club','Club de carrière','Club de carrera','Kariyer kulübü','Karyera klubu'],
  'Обзор': ['Overview','Aperçu','Resumen','Genel bakış','İcmal'],
  'Сезоны, результаты, бюджет, трансферы и академия сохраняются локально в этом браузере.': ['Seasons, results, budget, transfers and academy are saved in this browser.','Les saisons, résultats, le budget, les transferts et l’académie sont sauvegardés dans ce navigateur.','Las temporadas, resultados, presupuesto, fichajes y academia se guardan en este navegador.','Sezonlar, sonuçlar, bütçe, transferler ve akademi bu tarayıcıda kaydedilir.','Mövsümlər, nəticələr, büdcə, transferlər və akademiya bu brauzerdə saxlanılır.'],
  'Сезоны, трансферы, академия и цели совета': ['Seasons, transfers, academy and board objectives','Saisons, transferts, académie et objectifs du conseil','Temporadas, fichajes, academia y objetivos de la directiva','Sezonlar, transferler, akademi ve yönetim hedefleri','Mövsümlər, transferlər, akademiya və rəhbərliyin hədəfləri'],
  'Сезон': ['Season','Saison','Temporada','Sezon','Mövsüm'],
  'Бюджет': ['Budget','Budget','Presupuesto','Bütçe','Büdcə'],
  'Локальные деньги клуба': ['Local club funds','Fonds locaux du club','Fondos locales del club','Kulübün yerel bütçesi','Klubun yerli büdcəsi'],
  'Победы в сезоне': ['Season wins','Victoires de la saison','Victorias de la temporada','Sezon galibiyetleri','Mövsüm qələbələri'],
  'подписанных игроков': ['signed players','joueurs recrutés','jugadores fichados','transfer edilen oyuncu','transfer edilmiş oyunçu'],
  'Трансферы дают бонусы скорости, удара и защиты в матчах карьеры. Молодые игроки из академии могут развиваться тренировками.': ['Transfers boost pace, shooting and defense in career matches. Academy prospects can improve through training.','Les transferts améliorent la vitesse, le tir et la défense en carrière. Les jeunes de l’académie progressent à l’entraînement.','Los fichajes mejoran velocidad, tiro y defensa en la carrera. Los juveniles pueden progresar entrenando.','Transferler kariyer maçlarında hız, şut ve savunmayı artırır. Akademi oyuncuları antrenmanla gelişebilir.','Transferlər karyera matçlarında sürət, zərbə və müdafiəni artırır. Akademiya oyunçuları məşqlə inkişaf edə bilər.'],
  'Подписывай игроков за бюджет клуба. Подписанные игроки повышают общие характеристики команды в последующих матчах карьеры.': ['Sign players with the club budget. New signings improve team attributes in later career matches.','Recrutez des joueurs avec le budget du club. Les recrues améliorent l’équipe lors des prochains matchs de carrière.','Ficha jugadores con el presupuesto del club. Los fichajes mejoran al equipo en los siguientes partidos de carrera.','Kulüp bütçesiyle oyuncu al. Yeni transferler sonraki kariyer maçlarında takım özelliklerini artırır.','Klub büdcəsi ilə oyunçu al. Yeni transferlər növbəti karyera matçlarında komanda göstəricilərini artırır.'],
  'История трансферов': ['Transfer history','Historique des transferts','Historial de fichajes','Transfer geçmişi','Transfer tarixçəsi'],
  'Пока нет трансферов.': ['No transfers yet.','Aucun transfert pour le moment.','Todavía no hay fichajes.','Henüz transfer yok.','Hələ transfer yoxdur.'],
  'Создавай молодых игроков, тренируй их и подписывай в основную команду. Академия ограничена пятью игроками.': ['Create youth players, train them and promote them to the first team. The academy holds up to five players.','Créez des jeunes, entraînez-les et faites-les passer en équipe première. L’académie accueille cinq joueurs maximum.','Crea juveniles, entrénalos y súbelos al primer equipo. La academia admite hasta cinco jugadores.','Genç oyuncular oluştur, antrenman yaptır ve A takıma al. Akademi en fazla beş oyuncu tutar.','Gənc oyunçular yarat, məşq etdir və əsas komandaya götür. Akademiyada ən çox beş oyunçu ola bilər.'],
  'Академия пока пустая.': ['The academy is empty for now.','L’académie est vide pour le moment.','La academia está vacía por ahora.','Akademi şimdilik boş.','Akademiya hələlik boşdur.'],
  'Потенциал': ['Potential','Potentiel','Potencial','Potansiyel','Potensial'],
  'тренировка': ['training','entraînement','entrenamiento','antrenman','məşq'],
  'Совет ждёт от клуба не менее 6 побед и 18 забитых голов за сезон. Награда за обе цели — 1 500 монет.': ['The board expects at least 6 wins and 18 goals this season. Completing both objectives rewards 1,500 coins.','Le conseil attend au moins 6 victoires et 18 buts cette saison. Les deux objectifs rapportent 1 500 pièces.','La directiva espera al menos 6 victorias y 18 goles esta temporada. Completar ambos objetivos otorga 1.500 monedas.','Yönetim bu sezon en az 6 galibiyet ve 18 gol bekliyor. İki hedef de tamamlanırsa 1.500 jeton verilir.','Rəhbərlik bu mövsüm ən azı 6 qələbə və 18 qol gözləyir. Hər iki hədəfə görə 1 500 sikkə verilir.'],
  'Совет ждёт от клуба не менее 6 побед и 18 забитых голов за сезон. Награда за обе цели — 1 500 монет в бюджет.': ['The board expects at least 6 wins and 18 goals this season. Completing both objectives adds 1,500 coins to the budget.','Le conseil attend au moins 6 victoires et 18 buts cette saison. Les deux objectifs ajoutent 1 500 pièces au budget.','La directiva espera al menos 6 victorias y 18 goles esta temporada. Completar ambos objetivos añade 1.500 monedas al presupuesto.','Yönetim bu sezon en az 6 galibiyet ve 18 gol bekliyor. İki hedef tamamlanınca bütçeye 1.500 jeton eklenir.','Rəhbərlik bu mövsüm ən azı 6 qələbə və 18 qol gözləyir. Hər iki hədəfə görə büdcəyə 1 500 sikkə əlavə olunur.'],
  'Забитые голы': ['Goals scored','Buts marqués','Goles marcados','Atılan goller','Vurulan qollar'],
  'цель': ['target','objectif','objetivo','hedef','hədəf'],
  'Награда уже получена': ['Reward already claimed','Récompense déjà récupérée','Recompensa ya cobrada','Ödül zaten alındı','Mükafat artıq götürülüb'],
  'Уже в клубе': ['Already at the club','Déjà au club','Ya está en el club','Zaten kulüpte','Artıq klubdadır'],
  'Название тактики': ['Tactic name','Nom de la tactique','Nombre de la táctica','Taktik adı','Taktikanın adı'],
  'На этой схеме нет сохранённой расстановки.': ['There is no saved formation for this setup.','Aucune disposition enregistrée pour ce schéma.','No hay una formación guardada para este esquema.','Bu diziliş için kaydedilmiş yerleşim yok.','Bu sxem üçün yadda saxlanmış düzülüş yoxdur.'],
  'Выбери 5×5 или 11×11 и открой вкладку «Команда».': ['Choose 5×5 or 11×11 and open the Team tab.','Choisissez 5×5 ou 11×11 puis ouvrez l’onglet Équipe.','Elige 5×5 u 11×11 y abre la pestaña Equipo.','5×5 veya 11×11 seçip Takım sekmesini aç.','5×5 və ya 11×11 seçib Komanda bölməsini aç.'],
  'Можно сохранить максимум 8 тактик. Удали одну и попробуй снова.': ['You can save up to 8 tactics. Delete one and try again.','Vous pouvez enregistrer 8 tactiques maximum. Supprimez-en une puis réessayez.','Puedes guardar un máximo de 8 tácticas. Elimina una e inténtalo de nuevo.','En fazla 8 taktik kaydedebilirsin. Birini silip tekrar dene.','Ən çox 8 taktika saxlamaq olar. Birini sil və yenidən cəhd et.'],
  'Тактика сохранена для': ['This tactic is saved for','Cette tactique est enregistrée pour','Esta táctica se guardó para','Bu taktik şu diziliş için kaydedildi:','Bu taktika bunun üçün saxlanılıb:'],
  'В настройках матча выбери такой размер состава.': ['Choose the same squad size in match settings.','Choisissez la même taille d’équipe dans les paramètres du match.','Elige el mismo tamaño de equipo en los ajustes del partido.','Maç ayarlarında aynı kadro boyutunu seç.','Matç parametrlərində eyni heyət ölçüsünü seç.'],
  'Выбери вымышленный клуб. Сезоны, результаты, бюджет, трансферы и академия сохраняются локально в этом браузере.': ['Choose a fictional club. Seasons, results, budget, transfers and academy are saved in this browser.','Choisissez un club fictif. Les saisons, résultats, budget, transferts et académie sont sauvegardés dans ce navigateur.','Elige un club fictif. Las temporadas, resultados, presupuesto, fichajes y academia se guardan en este navegador.','Kurgusal bir kulüp seç. Sezonlar, sonuçlar, bütçe, transferler ve akademi bu tarayıcıda kaydedilir.','Uydurma klub seç. Mövsümlər, nəticələr, büdcə, transferlər və akademiya bu brauzerdə saxlanılır.'],
  'Рейтинг': ['Rating','Note','Valoración','Puan','Reytinq'],
  'Академия уже заполнена: максимум пять игроков.': ['The academy is full: maximum five players.','L’académie est pleine : cinq joueurs maximum.','La academia está llena: máximo cinco jugadores.','Akademi dolu: en fazla beş oyuncu.','Akademiya doludur: maksimum beş oyunçu.']
});

/* UT v29 styling & reveal wrappers moved to /styles/cowball-v72.css and /src/modules/ut.ts */

// Replay controls: pause/continue and speed presets operate on the existing recorded replay frames.
let replayPausedV29 = false;
let replaySpeedV29 = 1;
function updateReplayControlsV29() {
  const p = $('replayPauseV29'), s = $('replaySpeedV29');
  if (p) {
    p.textContent = replayPausedV29 ? '▶' : 'Ⅱ';
    p.title = utxT(replayPausedV29 ? 'Продолжить повтор' : 'Пауза повтора');
    p.setAttribute('aria-label', p.title);
  }
  if (s) {
    s.textContent = `${replaySpeedV29}×`;
    s.title = utxT('Скорость повтора');
    s.setAttribute('aria-label', s.title);
  }
}
if ($('replayTag') && !$('replayPauseV29')) $('replayTag').insertAdjacentHTML('afterbegin', '<button class="replayControlV29" id="replayPauseV29" data-a="replayPauseV29" aria-label="Пауза повтора">Ⅱ</button><button class="replayControlV29" id="replaySpeedV29" data-a="replaySpeedV29" aria-label="Скорость повтора">1×</button>');
const scElV57 = $('replayScrubV57');
if (scElV57 && !scElV57._boundV57) {
  scElV57._boundV57 = true;
  scElV57.addEventListener('input', () => {
    if (state !== 'replay' || !replayFrames || replayFrames.length < 2) return;
    replayPausedV29 = true;
    updateReplayControlsV29();
    replayIdx = clamp(Number(scElV57.value) || 0, 0, Math.max(0, replayFrames.length - 1.001));
    applyReplay(0);
    cows.forEach(c => { c.rx = wx(c.x); c.rz = wz(c.y); });
    syncScene(0.05);
  });
}
const startReplayV29Base = startReplay;
startReplay = function() { replayPausedV29 = false; replaySpeedV29 = 1; updateReplayControlsV29(); return startReplayV29Base.apply(this, arguments); };
const endReplayV29Base = endReplay;
endReplay = function() { replayPausedV29 = false; replaySpeedV29 = 1; updateReplayControlsV29(); return endReplayV29Base.apply(this, arguments); };
const stepGameV29Base = stepGame;
stepGame = function(dt) { if (state === 'replay') { if (replayPausedV29) return; return stepGameV29Base.call(this, dt * replaySpeedV29); } return stepGameV29Base.call(this, dt); };

// Save up to eight formation/style presets directly from the existing Kick-off tactics screen.
settings.tacticalPresetsV29 = Array.isArray(settings.tacticalPresetsV29) ? settings.tacticalPresetsV29.filter(p=>p&&typeof p==='object') : [];
let tacticPresetWidgetV29 = null;
function renderTacticPresetWidgetV29() {
  const ov = $('tacOv');
  if (!ov) { if (tacticPresetWidgetV29) tacticPresetWidgetV29.remove(); tacticPresetWidgetV29 = null; return; }
  if (!tacticPresetWidgetV29) { tacticPresetWidgetV29 = document.createElement('div'); tacticPresetWidgetV29.id = 'cbTacticPresetsV29'; document.body.appendChild(tacticPresetWidgetV29); }
  const tabs = Array.from(ov.querySelectorAll('.kotabs button'));
  const onTab = tabs.findIndex(b => b.classList.contains('on'));
  if (onTab !== 1) { tacticPresetWidgetV29.classList.remove('show'); return; }
  const presets = settings.tacticalPresetsV29;
  tacticPresetWidgetV29.classList.add('show');
  tacticPresetWidgetV29.innerHTML = `<div class="cbtpTitle">${utxT('Сохранённые тактики')} · ${presets.length}/8</div><div class="cbtpRow"><input id="cbtpNameV29" maxlength="22" placeholder="${utxT('Название тактики')}" aria-label="Название тактики"><button class="pri" data-cbtac="save">${utxT('Сохранить тактику')}</button></div><div class="cbtpRow" style="margin-top:6px"><select id="cbtpPickV29" aria-label="${utxT('Сохранённые тактики')}">${presets.map((p, i) => `<option value="${i}">${cbEsc(p.name)} · ${cbEsc(p.form || '—')} · ${cbEsc(p.style || 'bal')}</option>`).join('') || `<option value="">${utxT('Пусто')}</option>`}</select><button data-cbtac="load">${utxT('Загрузить тактику')}</button><button data-cbtac="delete">${utxT('Удалить тактику')}</button></div>`;
  utxTranslateDOM(tacticPresetWidgetV29);
}
const tacticPresetObserverV29 = new MutationObserver(records => {
  if (!$('tacOv') && !tacticPresetWidgetV29) return;
  if (records.length && records.every(r => tacticPresetWidgetV29 && (r.target === tacticPresetWidgetV29 || tacticPresetWidgetV29.contains(r.target)))) return;
  renderTacticPresetWidgetV29();
});
tacticPresetObserverV29.observe(document.body, { childList: true, subtree: true });
document.addEventListener('click',function(e){
  const btn=e.target.closest('[data-cbtac]');if(!btn)return;
  const op=btn.dataset.cbtac, sel=$('cbtpPickV29'), idx=sel?Number(sel.value):-1;
  if(op==='save') {
    const form=$('tacOv')?.querySelector('.fb.on')?.dataset.f||'';
    const style=$('tacOv')?.querySelector('.sty button.on[data-s]')?.dataset.s||'bal';
    const size=Number(settings.size)||5;
    if(!form){cbAlert(utxT('На этой схеме нет сохранённой расстановки.')+' '+utxT('Выбери 5×5 или 11×11 и открой вкладку «Команда».'));return;}
    const name=String(($('cbtpNameV29')&&$('cbtpNameV29').value)||`Тактика ${settings.tacticalPresetsV29.length+1}`).trim().slice(0,22)||`Тактика ${settings.tacticalPresetsV29.length+1}`;
    const entry={name,form,style,size,kitA:0,updated:Date.now()};
    const old=settings.tacticalPresetsV29.findIndex(p=>p.name.toLowerCase()===name.toLowerCase());
    if(old>=0)settings.tacticalPresetsV29[old]=entry;else if(settings.tacticalPresetsV29.length<8)settings.tacticalPresetsV29.push(entry);else{cbAlert(utxT('Можно сохранить максимум 8 тактик. Удали одну и попробуй снова.'));return;}
    save();renderTacticPresetWidgetV29();
  } else if(op==='load') {
    const p=settings.tacticalPresetsV29[idx];if(!p)return;
    if(Number(p.size)!==Number(settings.size)){cbAlert(utxT('Тактика сохранена для')+' '+p.size+'×'+p.size+'. '+utxT('В настройках матча выбери такой размер состава.'));return;}
    settings.formation=p.form;settings.style=p.style||'bal';save();
    const f=$('tacOv')?.querySelector(`.fb[data-f="${CSS.escape(p.form)}"]`);if(f)f.click();
    setTimeout(()=>{const s=$('tacOv')?.querySelector(`.sty button[data-s="${CSS.escape(p.style||'bal')}"]`);if(s)s.click();renderTacticPresetWidgetV29();},20);
  } else if(op==='delete') {
    if(idx<0||!settings.tacticalPresetsV29[idx])return;
    settings.tacticalPresetsV29.splice(idx,1);save();renderTacticPresetWidgetV29();
  }
  e.preventDefault();e.stopPropagation();
},true);

/* Career v29/v71 delegated to /src/modules/career.ts */

// Replay controls.
Object.assign(ACT, {
  replayPauseV29(){replayPausedV29=!replayPausedV29;updateReplayControlsV29();},
  replaySpeedV29(){const spds=[0.25,0.5,1,1.5];const idx=spds.indexOf(replaySpeedV29);replaySpeedV29=spds[(idx+1)%spds.length];updateReplayControlsV29();}
});

// Update dynamic UI after language changes.
const utxApplyLanguageV29Base = utxApplyLanguage;
utxApplyLanguage = function(){
  utxApplyLanguageV29Base.apply(this,arguments);
  renderTacticPresetWidgetV29(); updateReplayControlsV29();
};

// ================== v30-v31: save portability, migration safety and recoverable saves ==================
registerTranslationsV97({
  'Сохранение и резервная копия': ['Save & backup','Sauvegarde et copie','Guardar y copia','Kayıt ve yedek','Yaddaş və ehtiyat nüsxə'],
  'Экспорт сохранения': ['Export save','Exporter la sauvegarde','Exportar guardado','Kaydı dışa aktar','Yaddaşı ixrac et'],
  'Импорт сохранения': ['Import save','Importer la sauvegarde','Importar guardado','Kaydı içe aktar','Yaddaşı idxal et'],
  'Сохранение включает настройки, турниры, карьеру и клуб Ultimate Team. Храни файл в безопасном месте.': ['The backup includes settings, tournaments, career and Ultimate Team. Keep the file somewhere safe.','La sauvegarde inclut les paramètres, tournois, carrière et Ultimate Team. Conservez le fichier en lieu sûr.','La copia incluye ajustes, torneos, carrera y Ultimate Team. Guarda el archivo en un lugar seguro.','Yedek; ayarları, turnuvaları, kariyeri ve Ultimate Team’i içerir. Dosyayı güvenli bir yerde sakla.','Ehtiyat nüsxəyə parametrlər, turnirlər, karyera və Ultimate Team daxildir. Faylı təhlükəsiz yerdə saxla.'],
  'Сохранение экспортировано.': ['Save exported.','Sauvegarde exportée.','Guardado exportado.','Kayıt dışa aktarıldı.','Yaddaş ixrac edildi.'],
  'Файл сохранения не подходит для Cowball.': ['This backup file is not valid for Cowball.','Ce fichier de sauvegarde n’est pas valide pour Cowball.','Este archivo no es válido para Cowball.','Bu yedek dosyası Cowball için geçerli değil.','Bu ehtiyat faylı Cowball üçün uyğun deyil.'],
  'Импорт заменит текущий прогресс Cowball. Продолжить?': ['Importing will replace current Cowball progress. Continue?','L’importation remplacera la progression actuelle de Cowball. Continuer ?','Importar reemplazará el progreso actual de Cowball. ¿Continuar?','İçe aktarma mevcut Cowball ilerlemesinin üzerine yazacak. Devam edilsin mi?','İdxal cari Cowball irəliləyişini əvəz edəcək. Davam edilsin?'],
  'Файл слишком большой или не читается.': ['The file is too large or cannot be read.','Le fichier est trop volumineux ou illisible.','El archivo es demasiado grande o no se puede leer.','Dosya çok büyük veya okunamıyor.','Fayl çox böyükdür və ya oxunmur.'],
  'Не удалось импортировать сохранение. Проверь файл и попробуй снова.': ['Could not import this save. Check the file and try again.','Impossible d’importer cette sauvegarde. Vérifiez le fichier et réessayez.','No se pudo importar. Revisa el archivo e inténtalo de nuevo.','Kayıt içe aktarılamadı. Dosyayı kontrol edip tekrar dene.','Yaddaşı idxal etmək olmadı. Faylı yoxlayıb yenidən cəhd et.'],
  'Восстановить резервную копию': ['Restore backup','Restaurer la sauvegarde','Restaurar copia','Yedeği geri yükle','Ehtiyat nüsxəni bərpa et'],
  'Резервная копия восстановлена. Игра перезапустится.': ['Backup restored. The game will reload.','Sauvegarde restaurée. Le jeu va redémarrer.','Copia restaurada. El juego se reiniciará.','Yedek geri yüklendi. Oyun yeniden yüklenecek.','Ehtiyat nüsxə bərpa edildi. Oyun yenidən açılacaq.'],
  'Резервной копии пока нет. Сначала сыграй или сохрани изменения.': ['No backup yet. Play or save changes first.','Aucune sauvegarde disponible. Jouez ou enregistrez des changements.','Todavía no hay copia. Juega o guarda los cambios primero.','Henüz yedek yok. Önce oyna veya değişiklikleri kaydet.','Hələ ehtiyat nüsxə yoxdur. Əvvəl oyna və ya dəyişiklikləri saxla.'],
  'Будет восстановлена предыдущая версия сохранения. Текущий прогресс сначала сохранится в отдельную копию. Продолжить?': ['The previous save will be restored. Current progress will first be saved separately. Continue?','La sauvegarde précédente sera restaurée. La progression actuelle sera d’abord copiée séparément. Continuer ?','Se restaurará la copia anterior. El progreso actual se guardará primero por separado. ¿Continuar?','Önceki kayıt geri yüklenecek. Mevcut ilerleme önce ayrı bir kopyaya kaydedilecek. Devam edilsin mi?','Əvvəlki yaddaş bərpa ediləcək. Cari irəliləyiş öncə ayrıca saxlanacaq. Davam edilsin?'],
  'Резервная копия восстановлена после ошибки сохранения.': ['A backup was recovered after a save error.','Une sauvegarde a été récupérée après une erreur.','Se recuperó una copia tras un error de guardado.','Kayıt hatasından sonra yedek kurtarıldı.','Yaddaş xətasından sonra ehtiyat nüsxə bərpa olundu.'],
  'Не удалось открыть пак. Прогресс сохранён; попробуй ещё раз.': ['Could not open the pack. Progress was saved; try again.','Impossible d’ouvrir le pack. Progression sauvegardée ; réessayez.','No se pudo abrir el sobre. El progreso se guardó; inténtalo otra vez.','Paket açılamadı. İlerleme kaydedildi; yeniden dene.','Paketi açmaq olmadı. İrəliləyiş saxlanıldı; yenidən cəhd et.']
});

/* UT v30 normalization and pack guards handled inside /src/modules/ut.ts */


function utxExportSaveV30() {
  try {
    const snapshot = { app:'Cowball', format:'cowball-save-v1', version:String(typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'v31'), exportedAt:new Date().toISOString(), settings:JSON.parse(JSON.stringify(settings)) };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {type:'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    a.href=url; a.download=`Cowball-save-${stamp}.json`; a.style.display='none'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 1500);
    cbAlert(utxT('Сохранение экспортировано.'));
  } catch (e) { console.error('Cowball save export failed:',e); cbAlert(utxT('Файл слишком большой или не читается.')); }
}
function utxReadFileV30(file) {
  if (file && typeof file.text === 'function') return file.text();
  return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result||''));r.onerror=()=>reject(r.error||new Error('read failed'));r.readAsText(file);});
}
async function utxImportSaveFileV30(file) {
  if (!file || file.size > 10*1024*1024) { cbAlert(utxT('Файл слишком большой или не читается.')); return; }
  try {
    const parsed = JSON.parse(await utxReadFileV30(file));
    if (!parsed || parsed.app !== 'Cowball' || parsed.format !== 'cowball-save-v1' || !parsed.settings || typeof parsed.settings !== 'object' || Array.isArray(parsed.settings)) {
      cbAlert(utxT('Файл сохранения не подходит для Cowball.')); return;
    }
    if (!(await cbConfirm(utxT('Импорт заменит текущий прогресс Cowball. Продолжить?')))) return;
    const imported = Object.assign({}, DEF, parsed.settings);
    // Refuse malformed data before touching the current save.
    if (!['ru','en','fr','es','tr','az'].includes(imported.lang)) imported.lang='ru';
    if (imported.utData != null && (typeof imported.utData !== 'object' || Array.isArray(imported.utData))) throw new Error('bad UT data');
    const currentRaw = localStorage.getItem('cowball');
    if (currentRaw) {
      try {
        const currentParsed = JSON.parse(currentRaw);
        if (currentParsed && typeof currentParsed === 'object' && !Array.isArray(currentParsed)) localStorage.setItem('cowball_preimport_v31', currentRaw);
      } catch (_) { /* Keep an already available backup if the current primary save is damaged. */ }
    }
    localStorage.setItem('cowball', JSON.stringify(imported));
    location.reload();
  } catch (e) {
    console.error('Cowball save import failed:',e);
    cbAlert(utxT('Не удалось импортировать сохранение. Проверь файл и попробуй снова.'));
  }
}
async function utxRestoreBackupV31() {
  let raw = null, sourceKey = '';
  for (const key of ['cowball_preimport_v31', 'cowball_backup_v31']) {
    try {
      const candidate = localStorage.getItem(key);
      if (!candidate) continue;
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) { raw = candidate; sourceKey = key; break; }
    } catch (_) { window.__cbLog && window.__cbLog(_); }
  }
  if (!raw) { cbAlert(utxT('Резервной копии пока нет. Сначала сыграй или сохрани изменения.')); return; }
  if (!(await cbConfirm(utxT('Будет восстановлена предыдущая версия сохранения. Текущий прогресс сначала сохранится в отдельную копию. Продолжить?')))) return;
  try {
    const current = localStorage.getItem('cowball');
    if (current) {
      try {
        const parsedCurrent = JSON.parse(current);
        if (parsedCurrent && typeof parsedCurrent === 'object' && !Array.isArray(parsedCurrent)) localStorage.setItem('cowball_pre_restore_v31', current);
      } catch (_) { window.__cbLog && window.__cbLog(_); }
    }
    // Validate again immediately before the destructive write.
    const recovered = JSON.parse(raw);
    if (!recovered || typeof recovered !== 'object' || Array.isArray(recovered)) throw new Error('invalid backup');
    localStorage.setItem('cowball', JSON.stringify(Object.assign({}, DEF, recovered)));
    await cbAlert(utxT('Резервная копия восстановлена. Игра перезапустится.'));
    location.reload();
  } catch (e) {
    console.error('Cowball backup restore failed:', e);
    cbAlert(utxT('Не удалось импортировать сохранение. Проверь файл и попробуй снова.'));
  }
}
function utxShowRecoveryNoticeV31() {
  if (!window.__cowballRecoveredV31 || document.getElementById('cowballRecoveredNoticeV31')) return;
  const n = document.createElement('div');
  n.id = 'cowballRecoveredNoticeV31';
  n.textContent = utxT('Резервная копия восстановлена после ошибки сохранения.');
  n.style.cssText = 'position:fixed;z-index:1000;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:90vw;padding:12px 16px;border:1px solid rgba(184,255,61,.65);border-radius:14px;background:rgba(7,11,18,.96);color:#f3f6fb;font:700 14px/1.35 Manrope,Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4);text-align:center;';
  document.body.appendChild(n);
  setTimeout(() => { if (n.isConnected) n.remove(); }, 6500);
}
if (!$('utSaveImportFileV30')) {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json'; input.id = 'utSaveImportFileV30'; input.className = 'hide';
  input.setAttribute('aria-label', utxT('Импорт сохранения'));
  input.addEventListener('change', async function () {
    const file = input.files && input.files[0];
    input.value = '';
    await utxImportSaveFileV30(file);
  });
  document.body.appendChild(input);
}
Object.assign(ACT, {
  saveExportV30(){utxExportSaveV30();},
  saveImportV30(){const input=$('utSaveImportFileV30');if(input)input.click();},
  saveRestoreBackupV31(){utxRestoreBackupV31();}
});

// ================== v33: PC/gamepad/iOS and GitHub release hardening ==================
// Button indices follow the standard Gamepad API mapping; users may override every action.
const PAD_BUTTONS_V33 = [
  ['0','A / Cross (0)'],['1','B / Circle (1)'],['2','X / Square (2)'],['3','Y / Triangle (3)'],
  ['4','LB / L1 (4)'],['5','RB / R1 (5)'],['6','LT / L2 (6)'],['7','RT / R2 (7)'],
  ['8','Back / Select (8)'],['9','Start / Menu (9)'],['10','LS click (10)'],['11','RS click (11)'],
  ['12','D-pad Up (12)'],['13','D-pad Down (13)'],['14','D-pad Left (14)'],['15','D-pad Right (15)']
];
const PAD_LABELS_V33 = {kick:'Удар',pass:'Пас',cross:'Навес',sprint:'Рывок',sw:'Смена игрока',pause:'Пауза'};
function gamepadStatusV33(){
  let pads=[]; try{pads=Array.from(navigator.getGamepads?navigator.getGamepads():[]).filter(Boolean);}catch (e) { window.__cbLog && window.__cbLog(e); }
  const connected=pads.filter(p=>p.connected);
  return connected.length ? 'Геймпад подключён: '+connected.map(p=>p.id||'Контроллер').join(', ') : 'Геймпад не обнаружен. Подключи контроллер, нажми любую кнопку и открой эту вкладку ещё раз.';
}
function updatePadStatusV33(){const el=$('padStatusV33');if(el){el.textContent=gamepadStatusV33();el.style.borderLeft='3px solid '+(gamepadStatusV33().startsWith('Геймпад подключён')?'#b8ff3d':'#8a9bb5');el.style.paddingLeft='10px';}}
function renderPadBindingsV33(){
  const map=settings.padBindsV33||DEF.padBindsV33;
  const rows=Object.keys(PAD_LABELS_V33).map(k=>`<label class="opt" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span style="flex:1 1 130px">${PAD_LABELS_V33[k]}</span><select id="padBindV33_${k}" style="min-width:190px;max-width:100%;padding:10px;border-radius:10px;background:#111b2c;color:#fff;border:1px solid rgba(255,255,255,.18)">${PAD_BUTTONS_V33.map(([v,n])=>`<option value="${v}" ${Number(map[k])===Number(v)?'selected':''}>${n}</option>`).join('')}</select></label>`).join('');
  cbOpenModal('padBindingsV33','Настройка кнопок геймпада',`<p class="help">Назначь отдельную кнопку для каждого действия. Если контроллер использует стандартную раскладку, начни с A/Cross — удар, X/Square — пас, B/Circle — навес, RT/R2 — рывок, Y/Triangle — смена игрока, Start — пауза.</p><div class="cbFeatureStat" id="padModalStatusV33">${gamepadStatusV33()}</div>${rows}<div class="utActions" style="margin-top:12px"><button class="mi pri" data-a="gamepadBindingsSaveV33">Сохранить управление</button><button class="mi" data-a="gamepadBindingsResetV33">Стандартная схема</button><button class="mi" data-a="featureClose">Закрыть</button></div>`);
}
function savePadBindingsV33(){
  const next={}; for(const k of Object.keys(PAD_LABELS_V33)){const el=$('padBindV33_'+k);const v=el?Number(el.value):Number(DEF.padBindsV33[k]);if(!Number.isInteger(v)||v<0||v>15){cbAlert(utxT('Некорректная кнопка геймпада.'));return;}next[k]=v;}
  settings.padBindsV33=next;save();cbCloseModal();renderSettings();updatePadStatusV33();
}
Object.assign(ACT,{
  gamepadConfigV33(){renderPadBindingsV33();},
  gamepadBindingsSaveV33(){savePadBindingsV33();},
  gamepadBindingsResetV33(){settings.padBindsV33=Object.assign({},DEF.padBindsV33);save();renderPadBindingsV33();},
  hubbackV33(){if(comp){settings.comp=comp;save();}comp=null;renderTours();show('tours');}
});
const resetSettingsV33Base=ACT.resetsettings;
ACT.resetsettings=async function(){const r=await resetSettingsV33Base.apply(this,arguments);applyUIState();applyRes();return r;};
// Device profiles never block the browser's other input paths. Gamepad and keyboard can coexist.
const onSettingChangedV33Base=onSettingChanged;
onSettingChanged=function(k){onSettingChangedV33Base(k);if(k==='inputModeV33'){applyControlsLayout();applyUIState();}if(k==='keyboardLayoutV33'){save();}};
const renderSettingsV33Base=renderSettings;
renderSettings=function(){renderSettingsV33Base.apply(this,arguments);if(SET_TABS[setTab]&&SET_TABS[setTab].id==='ctl')updatePadStatusV33();};
window.addEventListener('gamepadconnected',updatePadStatusV33);
window.addEventListener('gamepaddisconnected',updatePadStatusV33);
registerTranslationsV97({
  'Устройство управления': ['Input device','Périphérique de commande','Dispositivo de control','Kontrol cihazı','İdarəetmə qurğusu'],
  'ПК / клавиатура': ['PC / keyboard','PC / clavier','PC / teclado','PC / klavye','PC / klaviatura'],
  'Телефон / планшет': ['Phone / tablet','Téléphone / tablette','Teléfono / tableta','Telefon / tablet','Telefon / planşet'],
  'Схема клавиатуры': ['Keyboard layout','Disposition du clavier','Distribución del teclado','Klavye düzeni','Klaviatura düzümü'],
  'Настроить кнопки геймпада': ['Configure controller buttons','Configurer les boutons de la manette','Configurar botones del mando','Kontrolcü tuşlarını ayarla','Kontroller düymələrini qur'],
  'Настройка кнопок геймпада': ['Controller button mapping','Configuration des boutons de la manette','Asignación de botones del mando','Kontrolcü tuş ataması','Kontroller düymələrinin təyini'],
  'Сохранить управление': ['Save controls','Enregistrer les commandes','Guardar controles','Kontrolleri kaydet','İdarəetməni saxla'],
  'Стандартная схема': ['Default layout','Disposition standard','Esquema estándar','Varsayılan düzen','Standart sxem'],
  'Назад к турнирам': ['Back to competitions','Retour aux compétitions','Volver a competiciones','Turnuvalara dön','Turnirlərə qayıt'],
  'Некорректная кнопка геймпада.': ['Invalid controller button.','Bouton de manette invalide.','Botón de mando no válido.','Geçersiz kontrolcü tuşu.','Kontroller düyməsi düzgün deyil.']
});
// iOS Safari viewport and save tool styles moved to cowball-v72.css.
if(window.visualViewport){window.visualViewport.addEventListener('resize',()=>{requestAnimationFrame(()=>{try{resizeGL();applyUIState();if(typeof applyControlsLayout==='function')applyControlsLayout();}catch (e) { window.__cbLog && window.__cbLog(e); }});},{passive:true});}
// Make field paint layers deterministic: the grass texture stays above turf and lines stay above both.
try{
  if(renderer&&renderer.domElement){renderer.domElement.style.transform='translate3d(0,0,0)';renderer.domElement.style.webkitTransform='translate3d(0,0,0)';renderer.domElement.style.backfaceVisibility='hidden';}
}catch(e){console.warn('Cowball renderer compatibility:',e);}
// Reacquire and rebuild GPU resources after transient iOS/Safari context loss instead of silently leaving a black canvas.
const v33Canvas=renderer&&renderer.domElement;
if(v33Canvas){
  v33Canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    const n=$('v33ContextNotice')||document.createElement('div');
    n.id='v33ContextNotice';
    n.textContent='Графический контекст потерян. Браузер пытается восстановить поле…';
    n.style.cssText='position:fixed;z-index:2000;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);padding:10px 14px;border-radius:12px;background:#111b2c;color:#fff;font:600 13px/1.4 sans-serif;max-width:90vw;text-align:center';
    if(!n.parentNode)document.body.appendChild(n);
  });
  v33Canvas.addEventListener('webglcontextrestored',()=>{
    try{
      renderer.resetState();
      _appliedPixelRatioV33=0; _appliedWidthV33=_appliedHeightV33=0;
      applyRes();
      const n=$('v33ContextNotice'); if(n)n.remove();
    }catch(e){console.error('Cowball context restore failed:',e);}
  });
}
// Maximum graphics are selected at launch; adaptive render scaling is opt-in and disabled by default.
// Ultra keeps the full device pixel ratio (up to 3x); automatic shadows retain their existing performance policy.
// ================== v35: ЦЕРЕМОНИЯ ОТКРЫТИЯ ==================
const SHOW = 330;   // кадров вступительного шоу до выхода команд
function ceremonyCam() {
  const k = clamp((introT + SHOW) / SHOW, 0, 1), e = ezs(k), f = fieldVisualScale;
  const px = lerp(-9.2, 0, e) * f, py = lerp(14.8, 13.0, e) * (1 + 0.18 * (f - 1)), pz = lerp(8.2, 11.0, e) * f;
  tP.set(px, py, pz); tL.set(0, 1.0 + 0.6 * e, -2.5 * f);
}
const cerCard = (a, b, c) => `<div class="cer"><div class="cerLogo"></div><div class="cerT">${a}</div><div class="cerS">${b}</div>${c ? `<div class="cerM">${c}</div>` : ''}</div>`;
const _beginReady35 = beginReady;
beginReady = function (full) {
  _beginReady35(full);
  if (full) { introT = -SHOW; introEv = {}; cows.forEach(c => { c.g.visible = false; }); }
};
function openingShow(dt) {
  const T = introT + SHOW, ev = introEv, tA = sideTeam[0], tB = sideTeam[1];
  if (!ev.s0) { ev.s0 = 1; Audio_.swell(0.55, 4); SFX.cheer(0.5, 3); bannerEl().innerHTML = cerCard('COWBALL', 'Cowball Stadium · прямая трансляция', 'Добро пожаловать на матч!'); }
  if (T > 95 && !ev.s2) { ev.s2 = 1; bannerEl().innerHTML = cerCard(`${tA.nation ? tA.flag + ' ' : '🐄 '}${tA.name}`, 'против', `${tB.nation ? tB.flag + ' ' : '🐄 '}${tB.name}`); SFX.cheer(0.6, 3); }
  if (T > 205 && !ev.s4) { ev.s4 = 1; bannerEl().innerHTML = cerCard('ТРИБУНЫ ГОТОВЫ', 'Свет, музыка, болельщики', 'Команды выходят на поле'); Audio_.crowd(0.7); }
}
const _stepIntro35 = stepIntro;
stepIntro = function (dt) {
  if (introT < 0) {
    openingShow(dt); introT += dt;
    if (introT >= 0) { introT = 0; bannerEl().innerHTML = ''; cows.forEach(c => { c.g.visible = true; }); }
    return;
  }
  _stepIntro35(dt);
};
const _syncScene35 = syncScene;
syncScene = function (dt, interpAlpha) {
  if (dt > 0 && !isWorldFrozenV73()) {
    if (typeof adTexA !== 'undefined' && adTexA) adTexA.offset.x = (adTexA.offset.x + dt * 0.00022) % 1;
    if (typeof adTexB !== 'undefined' && adTexB) adTexB.offset.x = (adTexB.offset.x + 1 - dt * 0.00022) % 1;
  }
  _syncScene35(dt, interpAlpha);
  if (restartArcV55 && state !== 'rule') restartArcV55.visible = false;
  const gFlag = outroGreet ? 1 : 0, nCows = cows.length;
  if (state !== _lastArmsStateV61 || lastScorer !== _lastArmsScorerV61 || gFlag !== _lastArmsGreetV61 || outroWinner !== _lastArmsWinnerV61 || nCows !== _lastArmsLenV61) {
    _lastArmsStateV61 = state; _lastArmsScorerV61 = lastScorer; _lastArmsGreetV61 = gFlag; _lastArmsWinnerV61 = outroWinner; _lastArmsLenV61 = nCows;
    for (let i = 0; i < nCows; i++) {
      const c = cows[i];
      if (!c.arms) continue;
      const showArms = (state === 'goal' && c.team === lastScorer) || (state === 'outro' && (gFlag || (outroWinner >= 0 && c.team === outroWinner)));
      for (let ai = 0; ai < c.arms.length; ai++) c.arms[ai].visible = c.role === 'gk' || showArms;
    }
  }
  if (!cows._skinsSyncedV61 && (state === 'play' || state === 'ready' || state === 'goal' || state === 'outro')) {
    let missing = false;
    for (let i = 0; i < nCows; i++) {
      if (!cows[i]._skinKeyV54) { ensureCowKitLabelV24(cows[i]); missing = true; }
    }
    cows._skinsSyncedV61 = !missing;
  }
  try { v21DrawRadar(performance.now()); } catch (e) { window.__cbLog && window.__cbLog(e); }
};

/* Online Net / WebRTC delegated to /src/modules/net.ts */
// v50: player-controlled names are stripped of markup characters and control codes at the source, in addition to escaping at render time.
const cleanNameV50 = (v, max = 14) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>&"'`]/g, '').trim().slice(0, max);

/* Ultimate Team 2.0 delegated to /src/modules/ut.ts */


/* ===================== v40: match stability & progression hardening =====================
   Patches the existing engine in place; no screens or match systems are replaced. */

// Collision correction can move players/ball across a boundary after the movement-step check.
// Recheck the ball segment after collisions and keep every player inside the runoff zone.
const _collideV40 = collide;
collide = function () {
  const beforeX = ball.x, beforeY = ball.y;
  _collideV40.apply(this, arguments);
  if (!(Number.isFinite(ball.x) && Number.isFinite(ball.y) && Number.isFinite(ball.vx) && Number.isFinite(ball.vy) && Number.isFinite(ball.h) && Number.isFinite(ball.vh))) {
    ball.x = W / 2; ball.y = H / 2; ball.vx = 0; ball.vy = 0; ball.h = 0; ball.vh = 0;
    ball.carrier = null; ball.holder = null; ball.curve = 0; ballStuck = 0;
  } else {
    const speed = Math.hypot(ball.vx, ball.vy);
    const capSpdV57 = settings.mutTurbo ? 23.5 : 19;
    if (speed > capSpdV57) { ball.vx *= capSpdV57 / speed; ball.vy *= capSpdV57 / speed; }
    ball.h = clamp(ball.h, 0, 12);
    if (ball.carrier && !cows.includes(ball.carrier)) ball.carrier = null;
    if (ball.holder && !cows.includes(ball.holder)) ball.holder = null;
  }
  const rx = Math.max(CR * 3, 70 * fieldVisualScale), ry = Math.max(CR * 3, 55 * fieldVisualScale);
  for (const c of cows) {
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y) || !Number.isFinite(c.vx) || !Number.isFinite(c.vy)) {
      c.x = clamp(W / 2, FX, FX + FW); c.y = clamp(H / 2, FY, FY + FH); c.vx = c.vy = 0;
    }
    c.x = clamp(c.x, FX - rx, FX + FW + rx);
    c.y = clamp(c.y, FY - ry, FY + FH + ry);
  }
  if (state === 'play' && !ruleModalState && (ball.x !== beforeX || ball.y !== beforeY)) cowballCheckOutV24(beforeX, beforeY);
};

// PostFX auto-tier adaptation merged into updateCowballShaderUniforms (v60).

// Repair stale or partially written tournament data before the home screen reads it.
function repairCompetitionSaveV40() {
  const c = settings.comp;
  if (!c) return;
  const ids = new Set((TEAMS || []).map(t => String(t.id)));
  if (!c || typeof c !== 'object' || !COMPS[c.type] || !ids.has(String(c.my)) ||
      !Array.isArray(c.rounds) || c.rounds.length < 1) {
    settings.comp = null; save(); return;
  }
  c.ids = Array.isArray(c.ids) ? c.ids.map(String).filter(id => ids.has(id)) : [];
  if (!c.ids.includes(String(c.my))) c.ids.unshift(String(c.my));
  if (typeof c.customName === 'string') c.customName = c.customName.slice(0, 32);
  if (c.format && !['league', 'groups_ko', 'ko'].includes(c.format)) c.format = 'groups_ko';
  c.twoLeg = !!c.twoLeg;
  if (Array.isArray(c.groups)) c.groups = c.groups.map(String).slice(0, 8);
  c.rounds = c.rounds.filter(r => r && typeof r === 'object' && Array.isArray(r.matches));
  c.rounds.forEach(r => {
    r.name = String(r.name || 'Турнир'); r.ko = !!r.ko; r.leg2 = !!r.leg2;
    if (r.legStage != null) r.legStage = String(r.legStage);
    r.matches = r.matches.filter(m => m && ids.has(String(m.a)) && ids.has(String(m.b)) && String(m.a) !== String(m.b));
    r.matches.forEach(m => {
      m.a = String(m.a); m.b = String(m.b);
      m.ga = clamp(Math.floor(Number(m.ga) || 0), 0, 99); m.gb = clamp(Math.floor(Number(m.gb) || 0), 0, 99);
      m.pa = clamp(Math.floor(Number(m.pa) || 0), 0, 99); m.pb = clamp(Math.floor(Number(m.pb) || 0), 0, 99);
      m.done = !!m.done; m.grp = typeof m.grp === 'string' ? m.grp : '';
    });
  });
  if (!c.rounds.length || !c.rounds.some(r => r.matches.length)) { settings.comp = null; save(); return; }
  c.cur = clamp(Math.floor(Number(c.cur) || 0), 0, c.rounds.length - 1);
  c.done = !!c.done; c.out = !!c.out;
  if (c.champion != null && !ids.has(String(c.champion))) c.champion = null;
  if (!Array.isArray(settings.trophies)) settings.trophies = [];
  if (!Array.isArray(settings.trophyCabinet)) settings.trophyCabinet = [];
  settings.trophies = Array.from(new Set(settings.trophies.filter(x => typeof x === 'string')));
}
repairCompetitionSaveV40();

// A pending debounced save is flushed when the tab/app is hidden or closed, reducing lost progress.
function flushCowballSaveV40() {
  try {
    clearTimeout(saveT);
    const payload = JSON.stringify(settings);
    if (!payload || payload.length > 3 * 1024 * 1024) return;
    const previous = localStorage.getItem('cowball');
    if (previous && previous !== payload && previous.length <= 3 * 1024 * 1024) {
      try { JSON.parse(previous); localStorage.setItem('cowball_backup_v31', previous); } catch (_) { window.__cbLog && window.__cbLog(_); }
    }
    localStorage.setItem('cowball', payload);
  } catch (_) { /* Private browsing/quota restrictions must not stop the match. */ }
}
window.addEventListener('pagehide', flushCowballSaveV40);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushCowballSaveV40(); });

// Ensure tournament trophy IDs stay unique even when the same completed screen is reopened.
const _finishCompV40 = finishComp;
finishComp = function () {
  const result = _finishCompV40.apply(this, arguments);
  if (!Array.isArray(settings.trophies)) settings.trophies = [];
  settings.trophies = Array.from(new Set(settings.trophies.filter(x => typeof x === 'string')));
  if (comp) settings.comp = comp;
  save();
  return result;
};
/* ===================== v41/v42 Online Club/Challenges moved to src/modules/net.ts & modes.ts ===================== */
/* ================= Career v42/v71 moved to src/modules/career.ts ================= */

// ================= Cowball v45: performance lab, diagnostics, VAR overlay =================
// APIs are deliberately read-only where possible so the external UI does not bypass game systems.
window.CowballV45 = {
  version: '45.0',
  getMetrics() {
    const r = renderer && renderer.info && renderer.info.render ? renderer.info.render : {};
    const m = renderer && renderer.info && renderer.info.memory ? renderer.info.memory : {};
    const eng = window.CowballEngine;
    return {
      fps: Math.round(Number(fpsAvg) || 0), frameMs: +(1000 / Math.max(1, Number(fpsAvg) || 1)).toFixed(1),
      calls: Number(r.calls) || 0, triangles: Number(r.triangles) || 0, points: Number(r.points) || 0,
      geometries: Number(m.geometries) || 0, textures: Number(m.textures) || 0,
      cows: cows.length, spectators: crowdInstData.length, sceneObjects: scene.children.length,
      renderScale: 100, pixelRatio: +(renderer.getPixelRatio ? renderer.getPixelRatio() : 1).toFixed(2),
      workerTactics: !!(eng && eng.tacticalWorker && eng.tacticalWorker.isWorkerActive),
      workerPoolSize: (eng && eng.tacticalWorker && eng.tacticalWorker.poolSize) || 0,
      workerFrames: (eng && eng.tacticalWorker && eng.tacticalWorker.completedFrames) || 0,
      gpuFamily: cbGpuProfileV88.family,
      gpuClass: cbGpuProfileV88.tierClass,
      gpuLabel: cbGpuProfileV88.label,
      state, screen
    };
  },
  getTelemetryHistory() {
    const out = new Array(_perfTelCountV62);
    const start = (_perfTelHeadV62 - _perfTelCountV62 + _perfTelCapV62) % _perfTelCapV62;
    for (let i = 0; i < _perfTelCountV62; i++) {
      const s = _perfTelemetryRingV62[(start + i) % _perfTelCapV62];
      out[i] = { fps: s.fps, ms: s.ms };
    }
    return out;
  },
  setTelemetrySink(fn) { _perfTelemetrySinkV62 = typeof fn === 'function' ? fn : null; },
  getSettings() { return { weather:settings.weather, tod:settings.tod, stadium:settings.stadium, fpsCap:settings.fpsCap, showFps:!!settings.showFps }; },
  setWeather(value) { if (!['auto','dynamic','clear','rain','snow','fog'].includes(value)) return false; settings.weather=value; applyEnv(settings.tod,value); save(); return true; },
  setTimeOfDay(value) { if (!['auto','day','dusk','night'].includes(value)) return false; settings.tod=value; applyEnv(value,settings.weather); save(); return true; },
  setEffects(key, value) { if (key !== 'showFps' && key !== 'rulesEnabled') return false; settings[key]=!!value; if(key==='showFps'){const el=$('fps');if(el)el.classList.toggle('hide',!value);} onSettingChanged(key); save(); return true; },
  getLocalProfile() { const p=settings.netProfileV41&&typeof settings.netProfileV41==='object'?settings.netProfileV41:{}; return { id:String(p.id||''), nickname:String(settings.netNick||settings.playerProfileV21.surname||'Игрок').slice(0,24), wins:Number(p.wins)||Number(settings.wins)||0, played:Number(p.games)||Number(settings.played)||0, goals:Number(p.goalsFor)||Number(settings.goals)||0, losses:Number(p.losses)||0, draws:Number(p.draws)||0, trophies:Array.isArray(settings.trophies)?settings.trophies.slice(0,100):[], rating:Number.isFinite(Number(p.rating))?Number(p.rating):1000, xp:Number(p.xp)||0, language:settings.lang||'ru' }; },
  applyCloudProfile(raw) { if(!raw||typeof raw!=='object')return false; const q=raw.profile&&typeof raw.profile==='object'?raw.profile:raw; const p=Object.assign({},settings.netProfileV41||{}); const num=(v,d=0)=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):d; p.id=String(q.id||p.id||'').slice(0,90);p.rating=clamp(num(q.rating,p.rating||1000),0,4000);['games','wins','losses','draws','xp'].forEach(k=>p[k]=num(q[k],num(p[k],0)));p.goalsFor=num(q.goals,num(q.goalsFor,num(p.goalsFor,0)));if(q.name||q.nickname)settings.netNick=String(q.name||q.nickname).replace(/[\u0000-\u001f]/g,'').slice(0,14);settings.netProfileV41=p;settings.wins=Math.max(Number(settings.wins)||0,p.wins);settings.played=Math.max(Number(settings.played)||0,p.games);settings.goals=Math.max(Number(settings.goals)||0,p.goalsFor);save();return true; },
  getLocalFriends() { return Array.isArray(settings.netFriendsV41)?settings.netFriendsV41.filter(f=>f&&typeof f==='object').slice(0,200).map(f=>({id:String(f.id||''),name:String(f.name||'Игрок').slice(0,24)})):[]; },
  mergeCloudFriends(raw) { if(!Array.isArray(raw))return false; const list=Array.isArray(settings.netFriendsV41)?settings.netFriendsV41.slice():[]; raw.slice(0,200).forEach(f=>{if(!f||typeof f!=='object'||!String(f.id||''))return;const id=String(f.id).slice(0,90),name=String(f.name||'Игрок').replace(/[\u0000-\u001f]/g,'').slice(0,24);let old=list.find(x=>x&&String(x.id)===id);if(!old){old={id,name,rating:1000,games:0,wins:0,losses:0,draws:0,lastSeen:Date.now()};list.push(old);}old.name=name;old.lastSeen=Date.now();});settings.netFriendsV41=list.slice(-200);save();return true; },
  exportSave() { const data={app:'Cowball',version:'45.0',exportedAt:new Date().toISOString(),settings}; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cowball-save-v45.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);return true; },
  reviewVAR(type) { if(!['offside','foul','goal'].includes(type))return false; return showVARReviewV45(type); }
};
function showVARReviewV45(type) {
  let el = document.getElementById('cbV45Var');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cbV45Var';
    el.className = 'cbV45Var';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  const text = type === 'offside' ? 'Проверка офсайда' : type === 'goal' ? 'Проверка гола' : 'Проверка нарушения';
  el.innerHTML = '<span class="cbV45VarTag">VAR · COWBALL</span><b>' + text + '</b><small>Видеоповтор эпизода · учебная игровая симуляция</small><div class="cbV45VarLine"><i></i></div>';
  el.classList.add('on');
  clearTimeout(showVARReviewV45.timer);
  showVARReviewV45.timer = setTimeout(() => el.classList.remove('on'), 1450);
  return true;
}
const _setRestartStateV45Base = setRestartStateV17;
setRestartStateV17 = function(type,team,x,y,reason,offender) {
  if(type==='offside'||type==='foul') showVARReviewV45(type);
  return _setRestartStateV45Base.apply(this,arguments);
};
// ================= end Cowball v45 upgrade hooks =================

updatePadStatusV33();

{ const _setStateV50 = setState; setState = function (s) { if (state === 'outro' && s !== 'outro') cancelOutroTimersV50(); return _setStateV50.apply(this, arguments); }; }

// v50: narrow, read-mostly hook used by automated tests (see tests/). It exposes no game-changing power beyond what the console already has.
window.CowballTest = {
  matchWinner, roundStage, newComp, compPlay, compSimRest, mkMatch, seedRng: seedRngV50, rng: rngV50, cleanName: cleanNameV50,
  get state() { return state; }, setState: s => setState(s), beginOutro: () => beginOutro(), outroTimers: () => outroTimersV50.length,
  settings: () => settings, save: () => save(), TEAMS: () => TEAMS,
  inspect: () => ({
    cam: camera ? { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2) } : null,
    hx: FW / 2, hz: FH / 2, introFull,
    adRepeatA: adTexA ? [adTexA.repeat.x, adTexA.repeat.y] : null,
    adRepeatB: adTexB ? [adTexB.repeat.x, adTexB.repeat.y] : null,
    score: score.slice(), wind: matchWindV56, highlights: matchHighlightsV56.length, ballH: ball.h,
    hasBell: typeof SFX.bell === 'function', hasHorn: typeof SFX.horn === 'function', hasRealClick: typeof RealSnd?.click === 'function'
  })
};

// ===== Cowball v47 UI (merged into the core scope in v50: it needs core variables hidden inside boot()) =====
/* Cowball v47 UI: league-first club selection, refined player indicator, career summary.
   Loaded after the core and optional navigation helpers. Keeps the classic-script/GitHub Pages setup. */
(function () {
  'use strict';

  const LEAGUES_V47 = [
    { id: 'premier', name: 'Премьер-лига', country: 'АНГЛИЯ', flag: '🇬🇧', color: '#50a8ff', symbol: '⚡', subtitle: 'Темп, прессинг и быстрые атаки' },
    { id: 'laliga', name: 'Ла Лига', country: 'ИСПАНИЯ', flag: '🇪🇸', color: '#ff8759', symbol: '☀️', subtitle: 'Техника и контроль мяча' },
    { id: 'bundesliga', name: 'Бундеслига', country: 'ГЕРМАНИЯ', flag: '🇩🇪', color: '#f04455', symbol: '🛡️', subtitle: 'Интенсивность и вертикальный футбол' },
    { id: 'seriea', name: 'Серия A', country: 'ИТАЛИЯ', flag: '🇮🇹', color: '#68a8ff', symbol: '🌑', subtitle: 'Тактика и организованная оборона' },
    { id: 'ligue1', name: 'Лига 1', country: 'ФРАНЦИЯ', flag: '🇫🇷', color: '#ad8aff', symbol: '🚀', subtitle: 'Скорость и молодые таланты' }
  ];
  const leagueInfoV47 = id => LEAGUES_V47.find(l => l.id === id) || null;

  // Restrict club results to the league selected in the new first screen.
  const eligibleTeamsV47Base = teamsEligibleForFlow;
  teamsEligibleForFlow = function (flow) {
    const all = eligibleTeamsV47Base.apply(this, arguments);
    if (flow && !flow.comp && teamCategory === 'club' && flow.leaguePick) {
      return all.filter(team => team.league === flow.leaguePick);
    }
    return all;
  };

  const renderTeamsV47Base = renderTeams;
  renderTeams = function () {
    const flow = teamFlow;
    if (!flow) return renderTeamsV47Base.apply(this, arguments);

    // Keep tournament-defined team pools unchanged. The league-first screen is for free selection only.
    if (flow.comp || teamCategory !== 'club') return renderTeamsV47Base.apply(this, arguments);

    if (flow.leaguePick) {
      renderTeamsV47Base.apply(this, arguments);
      const league = leagueInfoV47(flow.leaguePick);
      const grid = document.getElementById('teamGrid');
      if (grid && league) {
        const count = TEAMS.filter(team => team.league === league.id && !team.nation).length;
        grid.insertAdjacentHTML('afterbegin', `<div class="cb47LeagueHead"><button class="cb47LeagueBack" type="button" data-a="teamleagueback" aria-label="Вернуться к списку лиг">‹ Все лиги</button><div><small>${league.flag} ${league.country}</small><b>${league.name}</b></div><span>${count} клубов</span></div>`);
        const title = document.getElementById('teamsTitle');
        if (title) {
          const prefix = flow.step === 0
            ? (flow.mode === 'versus' ? 'Игрок 1: выбери команду' : 'Выбери свою команду')
            : (flow.mode === 'versus' ? 'Игрок 2: выбери команду' : 'Выбери соперника');
          title.textContent = `${prefix} · ${league.name}`;
        }
      }
      const go = document.getElementById('teamGo');
      if (go) go.disabled = false;
      const screen = document.getElementById('sc-teams');
      if (screen) screen.classList.add('cb47-team-list');
      return;
    }

    // League overview: no team may be committed until a league has been opened.
    renderTeamsV47Base.apply(this, arguments);
    if (typeof renderTeamsAtmoBarV77 === 'function') renderTeamsAtmoBarV77();
    const grid = document.getElementById('teamGrid');
    if (!grid) return;
    const prompt = flow.step === 0
      ? (flow.mode === 'versus' ? 'Игрок 1: выбери лигу' : 'Выбери лигу для своей команды')
      : (flow.mode === 'versus' ? 'Игрок 2: выбери лигу' : 'Выбери лигу соперника');
    const cards = LEAGUES_V47.map((league, index) => {
      const clubs = TEAMS.filter(team => team.league === league.id && !team.nation);
      const avg = clubs.length ? clubs.reduce((sum, team) => sum + teamPower(team), 0) / clubs.length : 0;
      const samples = clubs.slice(0, 3).map(team => cbEsc(team.name)).join(' · ');
      return `<button class="cb47LeagueCard" type="button" role="listitem" data-a="teamleague" data-v="${league.id}" style="--cb47-league:${league.color};--cb47-i:${index}" aria-label="Открыть лигу ${cbEsc(league.name)}">
        <span class="cb47LeagueMeta"><span class="cb47LeagueSymbol">${league.symbol}</span><span>${league.flag} ${league.country}</span></span>
        <strong>${league.name}</strong><span class="cb47LeagueSubtitle">${league.subtitle}</span>
        <span class="cb47LeagueClubs">${clubs.length} клубов <i>·</i> средняя сила ${avg.toFixed(1)}/5</span>
        <span class="cb47LeagueExamples">${samples || 'Команды Cowball'}</span>
        <span class="cb47LeagueOpen">СМОТРЕТЬ КЛУБЫ <b>↗</b></span>
      </button>`;
    }).join('');
    grid.innerHTML = `<div class="cb47LeagueWrap"><div class="cb47LeagueIntro"><span>СОРЕВНОВАНИЯ / КЛУБЫ</span><small>Сначала выбери лигу — затем клуб из её списка.</small></div><div class="cb47LeagueGrid" role="list">${cards}</div></div>`;

    const title = document.getElementById('teamsTitle');
    if (title) title.textContent = prompt;
    const info = document.getElementById('teamInfo');
    if (info) info.innerHTML = '<b>Выбор по лигам</b><br>Открой лигу, чтобы увидеть её клубы и выбрать команду.';
    const preview = document.getElementById('matchupPreview');
    if (preview) preview.classList.add('hide');
    const go = document.getElementById('teamGo');
    if (go) {
      go.textContent = 'Сначала выбери лигу';
      go.disabled = true;
      go.classList.add('dis');
    }
    const screen = document.getElementById('sc-teams');
    if (screen) screen.classList.remove('cb47-team-list');
  };

  // Prevent stale team selections from bypassing the new league screen.
  const teamGoV47Base = teamGo;
  teamGo = function () {
    if (teamFlow && !teamFlow.comp && teamCategory === 'club' && !teamFlow.leaguePick) return;
    return teamGoV47Base.apply(this, arguments);
  };

  // New league navigation actions are added to the existing delegated action router.
  ACT.teamleague = function (data) {
    if (!teamFlow || teamFlow.comp) return;
    const league = leagueInfoV47(String(data && data.v || ''));
    if (!league) return;
    teamFlow.leaguePick = league.id;
    teamFlow.balancedOpp = null;
    const pool = TEAMS.filter(team => team.league === league.id && !team.nation && (teamFlow.step === 0 || team.id !== teamFlow.my));
    const saved = teamFlow.step === 0 ? pool.find(team => team.id === settings.myTeam) : null;
    teamFlow.cur = (saved || pool[0] || {}).id || null;
    renderTeams();
  };
  ACT.teamleagueback = function () {
    if (!teamFlow || teamFlow.comp) return;
    teamFlow.leaguePick = null;
    teamFlow.cur = null;
    teamFlow.balancedOpp = null;
    renderTeams();
  };

  const teamCatV47Base = ACT.teamcat;
  ACT.teamcat = function (data) {
    if (teamFlow && !teamFlow.comp && data && data.v === 'club') {
      teamCategory = 'club';
      teamFlow.leaguePick = null;
      teamFlow.cur = null;
      teamFlow.balancedOpp = null;
      renderTeams();
      return;
    }
    if (teamFlow) teamFlow.leaguePick = null;
    return teamCatV47Base.apply(this, arguments);
  };

  const teamBackV47Base = ACT.teamback;
  ACT.teamback = function () {
    if (teamFlow && !teamFlow.comp && teamCategory === 'club' && teamFlow.leaguePick) {
      teamFlow.leaguePick = null;
      teamFlow.cur = null;
      teamFlow.balancedOpp = null;
      renderTeams();
      return;
    }
    return teamBackV47Base.apply(this, arguments);
  };

  // Single crisp active-player marker ring only (duplicate second halo removed).

  // Career summary moved to src/modules/career.ts

  // The current card flip stays fully interactive; these styles only enrich its presentation.
  document.documentElement.classList.add('cb47-ui-ready');
})();
// ===== end v47 UI =====

init().then(() => {
  window.__cowballBooted = true;
  if (window.__cowballRecoveredV31) setTimeout(utxShowRecoveryNoticeV31, 450);
});
}
window.addEventListener('error', function (e) {
  if (window.__cbLog) window.__cbLog(e.error || e.message);
  // After a successful start a stray error must not replace a running game with the "startup error" screen.
  if (window.__cowballBooted) return;
  var sp = document.getElementById('splash');
  if (!sp || !sp.parentNode) return;
  sp.style.display = 'flex';
  sp.innerHTML = 'Ошибка запуска Cowball.<br><small style="font-size:14px;font-weight:600;max-width:90vw;text-align:center;line-height:1.5">' + String(e.message || 'Неизвестная ошибка').replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}) + '<br>Закройте игру и откройте HTML ещё раз.</small>';
});
window.addEventListener('unhandledrejection', function (e) { if (window.__cbLog) window.__cbLog(e.reason); });
window.__loadThree(function (ok) {
  var sp = document.getElementById('splash');
  if (!ok) {
    if (sp) sp.innerHTML = 'Не удалось загрузить 3D-движок Three.js.<br><small style="font-size:15px;font-weight:600;max-width:90vw;text-align:center;line-height:1.5">Нужен интернет для первого запуска или файл three.min.js рядом с index.html. Проверьте соединение и откройте файл снова.</small>';
    return;
  }
  try { boot(); }
  catch (err) {
    console.error('Cowball boot error:', err);
    if (sp) { sp.style.display = 'flex'; sp.innerHTML = 'Ошибка запуска Cowball.<br><small style="font-size:14px;font-weight:600;max-width:90vw;text-align:center;line-height:1.5">' + String(err && err.message || err).replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}) + '</small>'; }
  }
});

