// ================== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ v11 ==================
// Этот слой расширяет существующие функции Cowball вместо замены игрового движка.
// Стили модальных окон и профилей доступности перенесены в cowball-v72.css.
let featureModalState = null;
let photoModeState = { active: false, angle: 35, distance: 17, height: 8 };
let replayCamState = { angle: 0, distance: 15, height: 7, preset: 'auto' };
let kitEditorIndex = settings.activeFormTemplate || 0;
let subSelectOut = null, matchSubsUsed = 0, genericBench = [];
const ruleStats = { offsides: [0,0], foulsFor: [0,0], foulsAgainst: [0,0], yellows: [0,0], reds: [0,0], corners: [0,0], throwIns: [0,0], goalKicks: [0,0], penalties: [0,0], substitutions: [0,0] };
let ruleFouls = new WeakMap();
let offsidePhase = null, ruleModalState = null, nextFoulClock = 0, ruleIgnoreOffsideUntil = 0;
function cbEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
let _modalCloseTimerV85 = 0;
function cbOpenModal(kind, title, body, closeAllowed = true) {
  featureModalState = { kind };
  let host = $('cbFeatureModal');
  if (!host) {
    host = document.createElement('div');
    host.id = 'cbFeatureModal';
    document.body.appendChild(host);
  }
  host.classList.remove('hide');
  host.innerHTML = `<div class="cbFeaturePanel" role="dialog" aria-modal="true"><div class="cbFeatureHead"><h2>${title}</h2><button class="cbFeatureClose" data-a="featureClose" aria-label="Закрыть" ${closeAllowed ? '' : 'style="display:none"'}>×</button></div><div id="cbFeatureContent">${body}</div></div>`;
  const first = host.querySelector('button:not([disabled])');
  if (first) first.focus({ preventScroll: true });
}
function cbCloseModal() {
  const k = featureModalState && featureModalState.kind;
  featureModalState = null;
  const host = $('cbFeatureModal');
  if (host) {
    host.classList.add('hide');
    host.innerHTML = '';
  }
  if (k === 'photo') photoModeState.active = false;
}
function resetRuleStats(){Object.keys(ruleStats).forEach(k=>{if(Array.isArray(ruleStats[k]))ruleStats[k].fill(0);});ruleFouls=new WeakMap();offsidePhase=null;ruleModalState=null;nextFoulClock=0;ruleIgnoreOffsideUntil=0;matchSubsUsed=0;subSelectOut=null;genericBench=[];}
let _restartAutoTimerV96=0;
function cbShowRestart(type,team,x,y,reason,offender=null){
  if(state!=='play'||ruleModalState)return;
  const spotX=clamp(Number.isFinite(x)?x:ball.x,FX+CR,FX+FW-CR),spotY=type==='throwin'?clamp(Number.isFinite(y)?y:ball.y,FY+1,FY+FH-1):clamp(Number.isFinite(y)?y:ball.y,FY+CR,FY+FH-CR);
  // Freeze the scene at the whistle; players must not drift while the restart is being chosen.
  ruleModalState={type,team,x:spotX,y:spotY,reason,offender};offsidePhase=null;
  ball.carrier=null;ball.holder=null;ball.vx=ball.vy=ball.vh=0;ball.h=0;ball.curve=0;ball.crossT=0;
  ball.x=spotX;ball.y=spotY;cows.forEach(c=>{c.vx=0;c.vy=0;c.wait=Math.max(c.wait||0,8);});resetInputs();setState('rule');
  SFX.whistle(0.35);Audio_.crowd(0.18);say(type==='offside'?'foul':'tackle',true);
  const token=ruleModalState;
  const autoChoice=type==='penalty'?'shot':type==='corner'?'cross':type==='foul'?'pass':type==='throwin'?'pass':type==='goalkick'?'lob':'pass';
  if(_restartAutoTimerV96)clearTimeout(_restartAutoTimerV96);
  _restartAutoTimerV96=setTimeout(()=>{
    _restartAutoTimerV96=0;
    if(ruleModalState===token&&state==='rule') cbTakeRestart(autoChoice);
  },420);
}
function cbSecondLastLine(team){const opp=cows.filter(c=>c.team!==team&&!c.dismissed);if(opp.length<2)return team===0?FX+FW:FX;const a=opp.slice().sort((u,v)=>team===0?v.x-u.x:u.x-v.x);return a[1].x;}
function cbCaptureOffside(kicker){
  offsidePhase=null;if(!settings.rulesEnabled||clock<ruleIgnoreOffsideUntil||!kicker||state!=='play')return;
  const team=kicker.team,dir=team===0?1:-1,line=cbSecondLastLine(team),ballX=ball.x;
  const candidates=cows.filter(c=>c.team===team&&c!==kicker&&c.role!=='gk'&&!c.dismissed&&dir*c.x>dir*(W/2)&&dir*c.x>dir*ballX+0.05&&dir*c.x>dir*line+0.05);
  if(candidates.length)offsidePhase={team,candidates:new Set(candidates),clock,ballX,line};
}
function cbCheckOffside(){
  if(!offsidePhase||ruleModalState||state!=='play')return;
  if(clock-offsidePhase.clock>600){offsidePhase=null;return;}
  const phase=offsidePhase;
  const offender=cows.find(c=>phase.candidates.has(c)&&!c.dismissed&&(ball.carrier===c||ball.holder===c||lastTouch===c)&&dBall(c)<CR+BR+38&&(ball.h||0)<1.2);
  if(offender){ruleStats.offsides[offender.team]++;const awarded=1-offender.team;cbShowRestart('offside',awarded,offender.x,offender.y,'Нападающий коснулся мяча, находясь за вторым последним соперником в момент передачи.',offender);}
}
function cbOutOfBounds(dt){
  if(!settings.rulesEnabled||state!=='play'||ruleModalState||ball.carrier||ball.holder||(ball.h||0)>12)return false;
  const px=ball.x,py=ball.y,nx=px+ball.vx*dt,ny=py+ball.vy*dt;
  const L=FX-BR,R=FX+FW+BR,T=FY-BR,B=FY+FH+BR;
  const outL=nx<L,outR=nx>R,outT=ny<T,outB=ny>B;
  if(!(outL||outR||outT||outB))return false;
  const tFor=(a,b,line)=>Math.abs(b-a)<1e-9?Infinity:(line-a)/(b-a);
  const tx=outL?tFor(px,nx,L):outR?tFor(px,nx,R):Infinity;
  const ty=outT?tFor(py,ny,T):outB?tFor(py,ny,B):Infinity;
  const crossedX=tx>=0&&tx<=1,crossedY=ty>=0&&ty<=1;
  const xFirst=(outL||outR)&&(!outT&&!outB||crossedX&&(!crossedY||tx<=ty));
  const last=lastTouch&&Number.isFinite(lastTouch.team)?lastTouch.team:1;
  if(!xFirst){
    const team=1-last;ruleStats.throwIns[team]++;
    const atX=crossedY?px+(nx-px)*ty:nx,spotX=clamp(atX,FX+CR,FX+FW-CR),spotY=outT?FY+1:FY+FH-1;
    cbShowRestart('throwin',team,spotX,spotY,'Мяч полностью пересёк боковую линию.');return true;
  }
  const crossY=crossedX?py+(ny-py)*tx:ny,inGoalY=Math.abs(crossY-H/2)<GH/2-BR*.15;
  // Let updateBall advance the ball through an open goal mouth; it will score at the crossing instead of an out restart.
  if(inGoalY&&(ball.h||0)<12)return false;
  const left=outL,attacking=left?1:0,defending=1-attacking;
  const isCorner=last===defending,team=isCorner?attacking:defending;
  const spotX=isCorner?(left?FX+CR:FX+FW-CR):(left?FX+64:FX+FW-64);
  const spotY=isCorner?(crossY<H/2?FY+CR:FY+FH-CR):H/2;
  if(isCorner)ruleStats.corners[team]++;else ruleStats.goalKicks[team]++;
  cbShowRestart(isCorner?'corner':'goalkick',team,spotX,spotY,isCorner?'Последним мяча коснулся защитник перед выходом за лицевую линию.':'Последним мяча коснулся нападающий перед выходом за лицевую линию.');return true;
}
function cbSendOff(c){if(!c||c.dismissed)return;c.dismissed=true;c.g.visible=false;const ix=cows.indexOf(c);if(ix>=0)cows.splice(ix,1);disposeCow(c);players.forEach(p=>{if(p.cow===c){p.cow=null;const next=cows.find(o=>o.team===p.team&&o.role!=='gk');if(next)setActive(p,next);}});}
function cbFoul(offender,victim,impact){
  if(!settings.rulesEnabled||state!=='play'||ruleModalState||!offender||!victim||offender.team===victim.team)return false;
  const team=victim.team;ruleStats.foulsFor[team]++;ruleStats.foulsAgainst[offender.team]++;
  const count=(ruleFouls.get(offender)||0)+1;ruleFouls.set(offender,count);
  let card=null;
  if(count>=2||impact>6.4&&_simNext()<.09){
    const yellow=(offender.cbYellows||0)+1;offender.cbYellows=yellow;ruleStats.yellows[offender.team]++;offender.cbCard='yellow';card='yellow';
    if(yellow>=2||impact>8.2&&_simNext()<.08){card='red';offender.cbCard='red';ruleStats.reds[offender.team]++;}
  }
  const nearGoal=Math.abs((team===0?FX+FW:FX)-victim.x)<155&&Math.abs(victim.y-H/2)<GH/2+75;
  const type=nearGoal?'penalty':'foul';if(type==='penalty')ruleStats.penalties[team]++;
  const restartX=type==='penalty'?(team===0?FX+FW-105:FX+105):victim.x;
  const restartY=type==='penalty'?H/2:victim.y;
  cbShowRestart(type,team,restartX,restartY,card==='red'?'Опасный фол. Игрок удалён.':card==='yellow'?'Фол остановлен: показана жёлтая карточка.':'Фол при столкновении. Назначен стандарт.',offender);
  if(card==='red')cbSendOff(offender);
  return true;
}
function cbTakeRestart(choice){
  const r=ruleModalState;if(!r)return;const team=r.team,dir=team===0?1:-1;cbCloseModal();ruleModalState=null;setState('play');
  cows.forEach(c=>{c.freeze=0;c.wait=Math.max(c.wait||0,4);});
  let human=players.find(p=>p.team===team),taker=null;
  if(human){taker=human.cow;if(!taker||taker.dismissed)taker=cows.filter(c=>c.team===team&&c.role!=='gk').sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];if(taker)setActive(human,taker);}
  else taker=cows.filter(c=>c.team===team&&c.role!=='gk').sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];
  if(!taker){resetPositions();return;}
  taker.x=clamp(r.x-dir*(CR+BR+8),FX+CR,FX+FW-CR);taker.y=clamp(r.y,FY+CR,FY+FH-CR);taker.vx=taker.vy=0;taker.ang=team===0?0:Math.PI;
  ball.x=r.x;ball.y=r.y;ball.h=ball.vh=0;ball.vx=ball.vy=0;ball.carrier=taker;ball.holder=null;lastTouch=taker;ruleIgnoreOffsideUntil=clock+25;
  const goalX=team===0?FX+FW:FX;
  if(!human){const [dx,dy]=normOut(goalX-ball.x,H/2-ball.y,_normTmp0V74);kickBall(taker,dx,dy,choice==='shot'||r.type==='penalty'?14:8.2,choice==='shot'||r.type==='penalty'?'shot':'pass',choice==='lob'||choice==='cross'?.20:0);}
  else if(choice==='shot'||r.type==='penalty'){let ay=H/2-ball.y;const [dx,dy]=normOut(goalX-ball.x,ay,_normTmp0V74);kickBall(taker,dx,dy,r.type==='penalty'?17:14,'shot',r.type==='penalty'?.015:0);}
  else {
    let target=null,bs=-Infinity;cows.forEach(m=>{if(m.team!==team||m===taker||m.role==='gk'||m.dismissed)return;const dx=m.x-taker.x,dy=m.y-taker.y,d=Math.hypot(dx,dy)||1,forward=dx*dir/d,space=Math.min(...cows.filter(o=>o.team!==team&&!o.dismissed).map(o=>Math.hypot(o.x-m.x,o.y-m.y)),200);const sc=forward*.55+Math.min(space/140,1)*.35-d/900;if(sc>bs){bs=sc;target=m;}});
    const [dx,dy]=target?normOut(target.x-taker.x,target.y-taker.y,_normTmp0V74):normOut(goalX-ball.x,H/2-ball.y,_normTmp0V74);
    const lift=choice==='lob'||choice==='cross'?.18:0;kickBall(taker,dx,dy,choice==='cross'?11:choice==='lob'?10:8.2,'pass',lift);if(target){ball.recv=target;ball.recvT=95;}if(choice==='cross')stats.cross[team]++;else stats.pass[team]++;
  }
  say(r.type==='offside'?'foul':'pass',true);applyUIState();
}
function cbRuleSummaryRows(){const a=ruleStats;return `<tr><td>Офсайды</td><td>${a.offsides[0]}</td><td>${a.offsides[1]}</td></tr><tr><td>Фолы получены</td><td>${a.foulsFor[0]}</td><td>${a.foulsFor[1]}</td></tr><tr><td>Жёлтые / красные</td><td>${a.yellows[0]} / ${a.reds[0]}</td><td>${a.yellows[1]} / ${a.reds[1]}</td></tr><tr><td>Угловые</td><td>${a.corners[0]}</td><td>${a.corners[1]}</td></tr><tr><td>Вбрасывания</td><td>${a.throwIns[0]}</td><td>${a.throwIns[1]}</td></tr><tr><td>Замены</td><td>${a.substitutions[0]}</td><td>${a.substitutions[1]}</td></tr>`;}
function cbRenderKitEditor(){const t=settings.kitTemplates[kitEditorIndex]||settings.kitTemplates[0];cbOpenModal('kit','Редактор формы',`<p class="help">Шаблоны сохраняются на устройстве. Активный шаблон применяется к форме твоей команды в новых матчах.</p><div class="cbFeatureGrid">${settings.kitTemplates.map((x,i)=>`<button class="mi ${i===kitEditorIndex?'pri':''}" data-a="kitChoose" data-i="${i}">${cbEsc(x.name)}</button>`).join('')}</div><div class="cbFeatureCard"><label for="kitTemplateName">Название комплекта</label><input id="kitTemplateName" type="text" maxlength="24" value="${cbEsc(t.name)}"><label for="kitColor1">Основной цвет</label><input id="kitColor1" type="color" value="${t.c1}"><label for="kitColor2">Дополнительный цвет</label><input id="kitColor2" type="color" value="${t.c2}"><label for="kitPattern">Рисунок майки</label><select id="kitPattern"><option value="0" ${t.pat===0?'selected':''}>Однотонная</option><option value="1" ${t.pat===1?'selected':''}>Два кольца</option><option value="2" ${t.pat===2?'selected':''}>Полосы</option><option value="3" ${t.pat===3?'selected':''}>Перевязь</option><option value="4" ${t.pat===4?'selected':''}>Диагональ</option></select><div class="utActions" style="margin-top:10px"><button class="mi pri" data-a="kitSave">Сохранить шаблон</button><button class="mi" data-a="kitUse">${settings.useCustomForm?'Отключить применение':'Применить в матчах'}</button></div><p class="cbFeatureStat">${settings.useCustomForm?'Сейчас пользовательский комплект применяется к твоей команде.':'Сейчас используются цвета выбранной команды.'}</p></div>`);
}
function cbRenderSubs(){
  const field=cows.filter(c=>c.team===0&&c.role!=='gk'&&!c.dismissed);
  let body=`<p class="help">Замены доступны в паузе. Усталость накапливается во время бега и рывка и влияет на скорость и точность; после замены игрок получает полную энергию. Замены использованы: ${matchSubsUsed}/5.</p>`;
  if(matchSubsUsed<5&&field.length) body+=`<button class="mi pri" data-a="smartSub">⚡ Умная замена в 1 клик (свежий игрок вместо уставшего)</button>`;
  if(matchSubsUsed>=5)body+='<div class="cbFeatureCard">Лимит замен исчерпан.</div>';
  else if(!subSelectOut)body+=`<p><b>1. Выбери игрока, которого заменить:</b></p><div class="cbFeatureGrid">${field.map(c=>`<button class="mi" data-a="subPickOut" data-id="${c.num}"><b>#${c.num} ${cbEsc(c.pname||'Игрок')}</b><small> · энергия ${Math.round((c.matchStamina??1)*100)}%</small></button>`).join('')}</div>`;
  else {
    body+=`<p><b>Выходящий:</b> #${subSelectOut.num} ${cbEsc(subSelectOut.pname)} · выбери замену.</p>`;
    if(matchCfg&&matchCfg.utManaged){const roleMap={gk:'ВРТ',df:'ЗЩ',mf:'ПЗ',fw:'НАП'},pos=roleMap[subSelectOut.role]||'ПЗ';const _utM=window.CowballModules?.ut,_u=_utM?.getState?.();const bench=(_u?.bench||[]).map(id=>_utM?.byId?.(id)).filter(c=>c&&([pos,'ЦП'].includes(c.pos)||pos===c.pos));body+=`<div class="cbFeatureGrid">${bench.map(c=>`<button class="mi" data-a="subPickIn" data-id="${cbEsc(c.uid)}"><b>${c.rating} · ${cbEsc(c.name)}</b><small>${c.pos} · СКР ${c.pac} · УД ${c.sho} · ПАС ${c.pas}</small></button>`).join('')||'<div class="cbFeatureCard">Нет запасного игрока подходящей позиции.</div>'}</div>`;}
    else body+=`<div class="cbFeatureGrid">${genericBench.map((c,i)=>`<button class="mi" data-a="subPickIn" data-id="${i}"><b>${cbEsc(c.name)} · ${c.rating}</b><small>${c.pos} · скорость ${c.pac} · удар ${c.sho}</small></button>`).join('')}</div>`;
    body+='<button class="mi" data-a="subCancelPick">Назад к составу</button>';
  }
  body+='<p class="cbFeatureStat">Форма игрока остаётся формой команды. Фамилия, номер, рейтинг и игровые характеристики замены обновляются.</p>';
  cbOpenModal('subs','Замены и усталость',body);
}
function cbPrepareGenericBench(out){
 const roleMap={gk:'ВРТ',df:'ЗЩ',mf:'ПЗ',fw:'НАП'},pos=roleMap[out.role]||'ПЗ';
 const style=out.role==='df'?'df':out.role==='fw'?'fw':'mf';
 const jersey=[12,13,17,18,21];
 genericBench=Array.from({length:5},(_,i)=>{
  const h=hash32((matchCfg.tA.code||'cow')+'|bench|'+out.num+'|'+i+'|'+matchSubsUsed);
  const stat=(shift,base,span)=>base+((h>>>shift)%span);
  let pac,sho,pas,dri,def,phy;
  if(style==='df'){
   pac=stat(2,48,39); sho=stat(5,34,38); pas=stat(8,48,39); dri=stat(11,40,40); def=stat(13,61,35); phy=stat(17,56,38);
  } else if(style==='fw'){
   pac=stat(2,58,39); sho=stat(5,59,36); pas=stat(8,39,40); dri=stat(11,55,40); def=stat(13,27,39); phy=stat(17,45,40);
  } else {
   pac=stat(2,51,40); sho=stat(5,44,40); pas=stat(8,57,37); dri=stat(11,54,40); def=stat(13,42,40); phy=stat(17,45,39);
  }
  const weighted=style==='df' ? pac*.12+sho*.07+pas*.15+dri*.09+def*.38+phy*.19
   : style==='fw' ? pac*.22+sho*.34+pas*.10+dri*.20+def*.04+phy*.10
   : pac*.15+sho*.11+pas*.28+dri*.20+def*.13+phy*.13;
  const rating=clamp(Math.round(weighted),58,86);
  return {uid:'gen'+i,name:NM_FIRST[h%NM_FIRST.length]+' '+NM_SUR[(h>>>5)%NM_SUR.length],pos,num:jersey[i],rating,pac,sho,pas,dri,def,phy,chemBonus:0,playStyle:style};
 });
}
function cbRefreshCowNumber(c){if(!c)return;c.isCaptain=false;applyCowSkinV54(c);}
function cbPerformSub(id){if(!subSelectOut||matchSubsUsed>=5)return;const out=subSelectOut;let incoming=null;
 if(matchCfg&&matchCfg.utManaged){const _utM=window.CowballModules?.ut,_u=_utM?.getState?.();incoming=_utM?.byId?.(id);if(!incoming||!_u||!_u.bench.includes(id)){cbAlert('Карточка больше недоступна в запасе.');return;}const old=out.utCard;if(old){const ix=_u.lineup.indexOf(old.uid);if(ix>=0)_u.lineup[ix]=incoming.uid;if(!_u.bench.includes(old.uid))_u.bench.push(old.uid);}_u.bench=_u.bench.filter(x=>x!==incoming.uid);}
 else incoming=genericBench[Number(id)];
 if(!incoming)return;out.utCard=incoming;out.pname=incoming.name;out.num=incoming.num||(20+matchSubsUsed);out.matchStamina=1;out.vx=out.vy=0;out.wait=0;out.freeze=0;cbRefreshCowNumber(out);matchSubsUsed++;ruleStats.substitutions[0]++;if(matchCfg&&matchCfg.utManaged){window.CowballModules?.ut?.saveUT?.();}subSelectOut=null;cbCloseModal();if(state==='paused')setScreen('pause');
}
function cbOpenPhoto(kind){
 if(kind==='photo'&&state!=='paused'&&state!=='replay'){cbAlert('Сначала поставь матч на паузу, затем открой фоторежим.');return;}
 if(kind==='photo')photoModeState.active=true;
 const v=kind==='photo'?photoModeState:replayCamState;
 const presetsHtml=kind==='replayCamera'?`<label>Ракурс повтора</label><div class="sg" style="margin:4px 0 8px">${[['auto','Авто'],['goal','За воротами'],['top','Сверху'],['close','Крупно']].map(([id,lbl])=>`<button type="button" class="${(v.preset||'auto')===id?'on':''}" data-a="replayPreset" data-v="${id}">${lbl}</button>`).join('')}</div>`:'';
 const body=`<p class="help">${kind==='photo'?'Положение камеры фиксируется, пока открыт фоторежим.':'Настрой камеру повтора. Повтор остановлен, пока открыта панель.'} Изменяй ракурс, дистанцию и высоту ползунками или колёсиком мыши.</p>${presetsHtml}<label>Поворот камеры · <span id="cbAngleVal">${v.angle}°</span></label><input type="range" min="-180" max="180" value="${v.angle}" data-photo="angle"><label>Дистанция · <span id="cbDistVal">${v.distance}</span></label><input type="range" min="8" max="30" value="${v.distance}" data-photo="distance"><label>Высота · <span id="cbHeightVal">${v.height}</span></label><input type="range" min="3" max="24" value="${v.height}" data-photo="height"><div class="cbFeatureGrid"><button class="mi pri" data-a="featureScreenshot">Сохранить PNG</button><button class="mi" data-a="featureClose">${kind==='photo'?'Готово':'Продолжить повтор'}</button></div><p class="cbFeatureStat">Скриншот берётся непосредственно из WebGL-канваса. Горячие клавиши: <b>S / Пробел</b> — снимок, <b>колёсико мыши</b> — зум.</p>`;
 cbOpenModal(kind,kind==='photo'?'Фоторежим':'Камера повтора',body);
}
function cbSaveScreenshot(){try{if(typeof updateRimSssViewUniformsV109==='function')updateRimSssViewUniformsV109();renderer.render(scene,camera);const href=renderer.domElement.toDataURL('image/png');const a=document.createElement('a');a.href=href;a.download='cowball-'+Date.now()+'.png';document.body.appendChild(a);a.click();a.remove();}catch(e){cbAlert('Не удалось сохранить кадр. Повтори попытку после загрузки 3D-сцены.');}}
function cbApplyAccess(){const a=settings.accessProfile||'standard';document.documentElement.dataset.access=a;if(a==='reduced'&&settings.uiAnim==='full')document.documentElement.dataset.anim='reduced';}
function cbAddRecords(res){try{const row={date:new Date().toLocaleString('ru-RU'),a:res.cfg.tA.name,b:res.cfg.tB.name,score:res.score.slice(),mode:res.cfg.utManaged?('Ultimate Team · '+(res.cfg.utMode||'friendly')):res.cfg.comp?'Турнир':res.cfg.versus?'Вдвоём':'Матч',goals:res.score[0]+res.score[1]};settings.localRecords.unshift(row);settings.localRecords=settings.localRecords.slice(0,100);save();}catch (e) { window.__cbLog && window.__cbLog(e); }}


// A) Случайные масти построены через уже существующую геометрию и кэш, без создания объектов в каждом кадре.
const cbCoats=[{fur:0xffffff,dark:0x25282d},{fur:0xd8c3a0,dark:0x6b4d32},{fur:0x777b82,dark:0x25252a},{fur:0xeee4ce,dark:0x9c6f4c},{fur:0x2b2d36,dark:0x101116}];
let _coatSlotV82=0;
const _cbMakeCow = makeCow;
makeCow = function (team, role, hat) {
  if (!settings.coatVariety || (team && team.fur != null)) return _cbMakeCow(team, role, hat);
  const tid = String((team && team.id) || '');
  let h = 0;
  for (let i = 0; i < tid.length; i++) h = (h * 31 + tid.charCodeAt(i)) | 0;
  const idx = Math.abs(h + (_coatSlotV82++)) % 3;
  const coat = cbCoats[idx];
  const variant = Object.assign({}, team, { id: tid + '-coat' + idx, fur: coat.fur, dark: coat.dark });
  return _cbMakeCow(variant, role, hat);
};

// Custom kit templates apply to the active match only when explicitly enabled.
const _cbBuildMatch = buildMatch;
buildMatch = function (cfg) {
  if (!settings.useCustomForm || cfg?.utManaged) return _cbBuildMatch(cfg);
  const t = settings.kitTemplates[settings.activeFormTemplate] || settings.kitTemplates[0];
  const patchedA = Object.assign({}, cfg.tA, {
    c1: parseInt(t.c1.slice(1), 16),
    c2: parseInt(t.c2.slice(1), 16),
    pat: t.pat
  });
  return _cbBuildMatch(Object.assign({}, cfg, { tA: patchedA }));
};

// Evaluate offside and foul rules at the exact moment of touch/collision.
const _cbKickBall = kickBall;
kickBall = function (c, dx, dy, power, kind, lift) {
  if (c && ['pass', 'shot', 'kick'].includes(kind) && state === 'play' && !ruleModalState) {
    cbCaptureOffside(c);
  } else if (c && offsidePhase && c.team !== offsidePhase.team) {
    offsidePhase = null;
  }
  return _cbKickBall(c, dx, dy, power, kind, lift);
};

const _cbUpdateBall = updateBall;
updateBall = function (dt) {
  _cbUpdateBall(dt);
  cbCheckOffside();
};

const _cbCollide = collide;
collide = function () {
  const preBallX = ball.x, preBallY = ball.y;
  if (state === 'play' && !ruleModalState && settings.rulesEnabled && clock >= nextFoulClock) {
    const carrier = ball.carrier;
    let candidate = null, best = 0;
    if (carrier && !carrier.dismissed) {
      for (const c of cows) {
        if (c.team === carrier.team || c.role === 'gk' || c.dismissed) continue;
        const d = Math.hypot(c.x - carrier.x, c.y - carrier.y);
        const rel = Math.hypot(c.vx - carrier.vx, c.vy - carrier.vy);
        if (d < CR * 2 + 4 && rel > 3.1 && rel > best) {
          best = rel;
          candidate = { offender: c, victim: carrier, impact: rel };
        }
      }
    }
    if (candidate && _simNext() < 0.018) {
      nextFoulClock = clock + 110;
      cbFoul(candidate.offender, candidate.victim, candidate.impact);
      if (ruleModalState) return;
    }
  }
  _cbCollide();
  if (state === 'play') cowballCheckOutV24(preBallX, preBallY);
  if (offsidePhase && lastTouch && lastTouch.team !== offsidePhase.team) offsidePhase = null;
  cbCheckOffside();
};

const _cbUpdateCow = updateCow;
updateCow = function (c, dt) {
  if (c.dismissed) return;
  _cbUpdateCow(c, dt);
  const moving = Math.hypot(c.vx, c.vy);
  const inp = c.ctrl && c.ctrl.input;
  if (c.matchStamina == null) c.matchStamina = 1;
  if (moving > 1.5) {
    c.matchStamina = Math.max(0.18, c.matchStamina - dt * (inp && inp.sprint ? 0.000085 : 0.000025));
  } else {
    c.matchStamina = Math.min(1, c.matchStamina + dt * 0.000045);
  }
};

function cbWrapSpeed(fn) {
  return function (c, ...args) {
    const r = fn(c, ...args);
    if (r && Number.isFinite(r.speed) && c && c.matchStamina != null) {
      r.speed *= 0.80 + 0.20 * c.matchStamina;
    }
    return r;
  };
}
humanControl = cbWrapSpeed(humanControl);
fieldAI = cbWrapSpeed(fieldAI);
keeperAI = cbWrapSpeed(keeperAI);

const _cbTackleSteal = tackleSteal;
tackleSteal = function (c, hold) {
  if (c) c.slideT = 24;
  if (hold) hold.stum = 1;
  return _cbTackleSteal(c, hold);
};

// Slide tackle and stumble animation are now integrated directly in 10-match-loop.js cowAnimExtra.

const _cbStartMatchNow = startMatchNow;
startMatchNow = function (cfg) {
  resetRuleStats();
  const r = _cbStartMatchNow(cfg);
  cows.forEach(c => {
    c.matchStamina = (c.team === 0 && cfg && Number.isFinite(cfg.careerStartStamV71)) ? cfg.careerStartStamV71 : 1;
  });
  return r;
};

const _cbOnMatchEnd = onMatchEnd;
onMatchEnd = function (res) {
  _cbOnMatchEnd(res);
  try {
    $('endBody').insertAdjacentHTML('beforeend', `<h3>Игровые правила</h3><table class="stats">${cbRuleSummaryRows()}</table>`);
  } catch (e) { window.__cbLog && window.__cbLog(e); }
};

const _cbFinishMatchNow = finishMatchNow;
finishMatchNow = function () {
  try { cbAddRecords({ cfg: matchCfg, score }); } catch (e) { window.__cbLog && window.__cbLog(e); }
  return _cbFinishMatchNow();
};

const _cbStepGame = stepGame;
stepGame = function (dt) {
  if (photoModeState && photoModeState.active) return;
  if (featureModalState && featureModalState.kind === 'replayCamera') return _cbStepGame(0);
  return _cbStepGame(dt);
};

const _cbSyncScene = syncScene;
syncScene = function (dt, interpAlpha) {
  _cbSyncScene(dt, interpAlpha);
  let opt = null;
  if (photoModeState.active) opt = photoModeState;
  else if (featureModalState && featureModalState.kind === 'replayCamera' && state === 'replay') opt = replayCamState;
  if (opt) {
    const a = opt.angle * Math.PI / 180;
    const dist = +opt.distance, h = +opt.height;
    const x = wx(ball.x), z = wz(ball.y);
    camera.position.set(x + Math.sin(a) * dist, h, z + Math.cos(a) * dist);
    camera.lookAt(x, 0.4, z);
  }
};

// Accessibility settings & custom kit editor hook.
SET_TABS.push({
  id: 'accessibility',
  name: 'Доступность',
  items: [
    {
      k: 'accessProfile',
      label: 'Профиль доступности',
      opts: [
        ['standard', 'Обычный'],
        ['large', 'Крупные кнопки'],
        ['contrast', 'Высокий контраст'],
        ['colorblind', 'Различимые команды'],
        ['reduced', 'Меньше движения']
      ]
    },
    { k: 'coatVariety', label: 'Разные масти коров', opts: onoff }
  ]
});

const _cbOnSettingChanged = onSettingChanged;
onSettingChanged = function (k) {
  _cbOnSettingChanged(k);
  if (k === 'accessProfile') cbApplyAccess();
  if (k === 'coatVariety' && state === 'menu') enterMenuScene();
  if (k === 'useCustomForm') save();
};

const _cbRenderWard = renderWard;
renderWard = function () {
  _cbRenderWard();
  $('wardBody').insertAdjacentHTML(
    'beforeend',
    '<div class="utPanel"><h3>Редактор формы</h3><p class="help">Сохраняй до восьми комплектов с отдельными цветами и рисунком майки.</p><button class="mi pri" data-a="kitEditor">Открыть редактор формы</button></div>'
  );
};

// Add actions without replacing the original action router.
let _statsFromPlayV63 = false;
function cbOpenLiveStatsV63() {
  _statsFromPlayV63 = state === 'play';
  if (_statsFromPlayV63) pauseGame();
  const st = stats || newStats();
  const p0 = st.poss[0] + st.poss[1] || 1;
  const pa = Math.round(st.poss[0] / p0 * 100);
  const row = (l, a, b) => `<tr><td>${a}</td><td>${l}</td><td>${b}</td></tr>`;
  const tA = sideTeam[0], tB = sideTeam[1];
  const html = `
    <div class="cbFeatureStat">${cbEsc(tA.name)} <b>${score[0]} : ${score[1]}</b> ${cbEsc(tB.name)} · Осталось ${koTime(Math.max(0, Math.ceil(timeLeft)))}</div>
    <table class="cbLiveStatsTable">
      <thead><tr><th>${cbEsc(tA.code)}</th><th>Показатель</th><th>${cbEsc(tB.code)}</th></tr></thead>
      <tbody>
        ${row('Владение', pa + '%', (100 - pa) + '%')}
        ${row('Удары (в створ)', `${st.shots[0]} (${st.on[0]})`, `${st.shots[1]} (${st.on[1]})`)}
        ${row('xG (ожид. голы)', (st.xg ? st.xg[0] : 0).toFixed(2), (st.xg ? st.xg[1] : 0).toFixed(2))}
        ${row('Передачи (макс. серия)', `${st.pass[0]} (${st.bestStreak ? st.bestStreak[0] : 0})`, `${st.pass[1]} (${st.bestStreak ? st.bestStreak[1] : 0})`)}
        ${row('Сейвы / Отборы', `${st.saves[0]} / ${st.steals ? st.steals[0] : 0}`, `${st.saves[1]} / ${st.steals ? st.steals[1] : 0}`)}
        ${row('Навесы / Бонусы', `${st.cross[0]} / ${st.pick[0]}`, `${st.cross[1]} / ${st.pick[1]}`)}
      </tbody>
    </table>
    <button class="mi pri" data-a="featureClose">${_statsFromPlayV63 ? 'Продолжить матч' : 'Назад в паузу'}</button>
  `;
  cbOpenModal('matchStats', 'Статистика матча', html);
}
Object.assign(ACT, {
  featureClose() {
    const k = featureModalState && featureModalState.kind;
    if (k === 'rules') return;
    cbCloseModal();
    if (k === 'matchStats' && _statsFromPlayV63) {
      _statsFromPlayV63 = false;
      resumeGame();
      return;
    }
    _statsFromPlayV63 = false;
    if (state === 'paused') setScreen('pause');
  },
  matchStats() { cbOpenLiveStatsV63(); },
  ruleRestart(d) { cbTakeRestart(d.v || 'pass'); },
  photoMode() { cbOpenPhoto('photo'); },
  replayCamera() { cbOpenPhoto('replayCamera'); },
  featureScreenshot() { cbSaveScreenshot(); },
  substitutions() {
    if (state !== 'paused') { cbAlert('Открой замены во время паузы матча.'); return; }
    subSelectOut = null;
    cbRenderSubs();
  },
  smartSub() {
    if (state !== 'paused' || matchSubsUsed >= 5) return;
    const field = cows
      .filter(c => c.team === 0 && c.role !== 'gk' && !c.dismissed)
      .sort((a, b) => (a.matchStamina ?? 1) - (b.matchStamina ?? 1));
    const out = field[0];
    if (!out) return;
    subSelectOut = out;
    if (matchCfg && matchCfg.utManaged) {
      const utM = window.CowballModules?.ut, u = utM?.getState?.();
      const bench = (u?.bench || []).map(id => utM?.byId?.(id)).filter(Boolean).sort((a, b) => (b.rating || 0) - (a.rating || 0));
      if (bench[0]) cbPerformSub(bench[0].uid);
      return;
    }
    cbPrepareGenericBench(out);
    const bestIdx = genericBench.reduce((bi, x, idx, arr) => ((x.rating || 0) > (arr[bi].rating || 0) ? idx : bi), 0);
    cbPerformSub(bestIdx);
  },
  playHighlightV56(d) {
    const h = matchHighlightsV56[Number(d && d.v)];
    if (!h || !h.frames || h.frames.length < 5) return;
    matchCfg._highlightReview = true;
    setScreen(null);
    startReplay(h.frames);
  },
  subPickOut(d) {
    const c = cows.find(x => x.team === 0 && String(x.num) === String(d.id) && x.role !== 'gk');
    if (!c) return;
    subSelectOut = c;
    if (!(matchCfg && matchCfg.utManaged)) cbPrepareGenericBench(c);
    cbRenderSubs();
  },
  subPickIn(d) { cbPerformSub(d.id); },
  subCancelPick() { subSelectOut = null; genericBench = []; cbRenderSubs(); },
  kitEditor() { kitEditorIndex = clamp(settings.activeFormTemplate || 0, 0, settings.kitTemplates.length - 1); cbRenderKitEditor(); },
  kitChoose(d) { kitEditorIndex = clamp(+d.i || 0, 0, settings.kitTemplates.length - 1); settings.activeFormTemplate = kitEditorIndex; save(); cbRenderKitEditor(); },
  kitSave() {
    const t = settings.kitTemplates[kitEditorIndex];
    if (!t) return;
    t.name = ($('kitTemplateName').value || 'Комплект').trim().slice(0, 24) || 'Комплект';
    t.c1 = $('kitColor1').value;
    t.c2 = $('kitColor2').value;
    t.pat = clamp(+$('kitPattern').value || 0, 0, 4);
    settings.activeFormTemplate = kitEditorIndex;
    settings.useCustomForm = true;
    save();
    cbRenderKitEditor();
  },
  kitUse() {
    settings.activeFormTemplate = kitEditorIndex;
    settings.useCustomForm = !settings.useCustomForm;
    save();
    if (state === 'menu') enterMenuScene();
    cbRenderKitEditor();
  },
  async clearRecords() {
    if (!(await cbConfirm('Очистить историю матчей на этом устройстве?'))) return;
    settings.localRecords = [];
    save();
    window.CowballModules?.ut?.render?.();
  }
});
cbApplyAccess();
// Camera sliders update continuously without allocating 3D objects in the render loop.
document.addEventListener('input', e => {
  const type = e.target && e.target.dataset && e.target.dataset.photo;
  if (!type || !featureModalState) return;
  const target = featureModalState.kind === 'photo' ? photoModeState : replayCamState;
  target[type] = +e.target.value;
  const span = $(type === 'angle' ? 'cbAngleVal' : type === 'distance' ? 'cbDistVal' : 'cbHeightVal');
  if (span) span.textContent = type === 'angle' ? target[type] + '°' : String(target[type]);
});

// ===== Localization (clean dictionary + scoped DOM observer) =====
const UTX_LANGS = { ru: 'Русский', en: 'English', fr: 'Français', es: 'Español', tr: 'Türkçe', az: 'Azərbaycanca' };
const UTX_FLAGS = { ru: '🇷🇺', en: '🇬🇧', fr: '🇫🇷', es: '🇪🇸', tr: '🇹🇷', az: '🇦🇿' };
const UTX_LOCALES = { ru: 'ru-RU', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', tr: 'tr-TR', az: 'az-AZ' };
const UTX_LANG_CODES = ['ru', 'en', 'fr', 'es', 'tr', 'az'];
const UTX_ROWS = [
  ['Настройки', 'Settings', 'Paramètres', 'Ajustes', 'Ayarlar', 'Parametrlər'],
  ['Готово', 'Done', 'Terminé', 'Listo', 'Bitti', 'Hazır'],
  ['Язык', 'Language', 'Langue', 'Idioma', 'Dil', 'Dil'],
  ['Вкл', 'On', 'Activé', 'Activado', 'Açık', 'Açıq'],
  ['Выкл', 'Off', 'Désactivé', 'Desactivado', 'Kapalı', 'Söndürülüb'],
  ['СИНИЕ', 'BLUES', 'BLEUS', 'AZULES', 'MAVİLER', 'MAVİLƏR'],
  ['КРАСНЫЕ', 'REDS', 'ROUGES', 'ROJOS', 'KIRMIZILAR', 'QIRMIZILAR'],
  ['ВПЕРЁД!', 'GO!', 'ALLEZ !', '¡VAMOS!', 'HADİ!', 'İRƏLİ!'],
  ['Полное время', 'Full Time', 'Fin du match', 'Final del partido', 'Maç sonu', 'Matçın sonu']
];
const UTX_DICT = Object.fromEntries(UTX_ROWS.map(r => [r[0], r.slice(1)]));
const UTX_FROM = Object.assign(Object.create(null), Object.fromEntries(UTX_ROWS.flatMap(r => r.slice(1).map(v => [v, r[0]]))));
const UTX_PARTIAL_KEYS = new Set(['СИНИЕ', 'КРАСНЫЕ']);
const UTX_PARTIAL_ROWS = UTX_ROWS.filter(r => UTX_PARTIAL_KEYS.has(r[0]));
let UTX_PARTIAL_TRANSLATED = [];
let UTX_BUSY = false;

const utxLang = () => Math.max(0, UTX_LANG_CODES.indexOf(settings.lang || 'ru'));
const utxT = s => {
  const a = UTX_DICT[s];
  return a ? (settings.lang === 'ru' ? s : a[utxLang() - 1] || s) : s;
};
const utxLocale = () => UTX_LOCALES[settings.lang] || 'ru-RU';

function utxRebuildPartialCache() {
  UTX_PARTIAL_ROWS.sort((a, b) => b[0].length - a[0].length);
  UTX_PARTIAL_TRANSLATED = UTX_PARTIAL_ROWS
    .flatMap(r => r.slice(1).map(v => ({ v, src: r[0] })))
    .filter(x => x.v && x.v !== x.src)
    .sort((a, b) => b.v.length - a.v.length);
}

function utxMergeDictV74(rows, partialKeys) {
  if (Array.isArray(rows)) {
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r[0] || UTX_DICT[r[0]]) continue;
      UTX_ROWS.push(r);
      UTX_DICT[r[0]] = r.slice(1);
      for (let k = 1; k < r.length; k++) if (r[k]) UTX_FROM[r[k]] = r[0];
    }
  }
  if (Array.isArray(partialKeys)) {
    partialKeys.forEach(k => UTX_PARTIAL_KEYS.add(k));
    UTX_ROWS.forEach(r => {
      if (UTX_PARTIAL_KEYS.has(r[0]) && !UTX_PARTIAL_ROWS.some(x => x[0] === r[0])) UTX_PARTIAL_ROWS.push(r);
    });
  }
  utxRebuildPartialCache();
}
utxRebuildPartialCache();

const UTX_SKIP_TEXT_RE = /^[0-9:.,\s/%×+−–—•()[\]🪙⚽🏆⚡🥛🔔❄💨🎯🎮🔥🛡⚖🗺🏟📺▶Ⅱ]+$/u;
const UTX_STATIC = new MutationObserver(entries => {
  const roots = new Set();
  for (const e of entries) {
    const el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    const root = el?.closest?.('.scr');
    if (root) roots.add(root);
  }
  roots.forEach(utxTranslateDOM);
});

function utxTranslateText(raw) {
  const trim = raw.trim();
  if (!trim || UTX_SKIP_TEXT_RE.test(trim)) return raw;
  const src = UTX_FROM[trim] || trim;
  if (UTX_DICT[src]) {
    const target = settings.lang === 'ru' ? src : UTX_DICT[src][utxLang() - 1] || src;
    return raw.replace(trim, target);
  }
  let text = trim;
  for (let i = 0; i < UTX_PARTIAL_TRANSLATED.length; i++) {
    const x = UTX_PARTIAL_TRANSLATED[i];
    if (text.includes(x.v)) text = text.split(x.v).join(x.src);
  }
  if (settings.lang !== 'ru') {
    const li = utxLang();
    for (let i = 0; i < UTX_PARTIAL_ROWS.length; i++) {
      const r = UTX_PARTIAL_ROWS[i];
      if (text.includes(r[0]) && r[li]) text = text.split(r[0]).join(r[li]);
    }
  }
  return raw.replace(trim, text);
}

function utxTranslateDOM(root = document) {
  if (UTX_BUSY || !root) return;
  UTX_BUSY = true;
  try {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.parentElement?.closest?.('[translate="no"]')) continue;
      const next = utxTranslateText(n.nodeValue);
      if (next !== n.nodeValue) n.nodeValue = next;
    }
    if (root.querySelectorAll) {
      const attrs = ['placeholder', 'aria-label', 'title'];
      root.querySelectorAll('input[placeholder],input[aria-label],button[aria-label],select[aria-label],[title]').forEach(el => {
        if (el.closest?.('[translate="no"]')) return;
        for (const a of attrs) {
          const v = el.getAttribute(a);
          if (!v) continue;
          const next = utxTranslateText(v);
          if (next !== v) el.setAttribute(a, next);
        }
      });
    }
  } finally {
    UTX_BUSY = false;
  }
}

const UTX_OVERLAY_IDS = ['tacOv', 'cbFeatureModal', 'utReveal', 'penui', 'penhud', 'banner', 'commentary', 'center', 'hud', 'tbtns', 'skipTag', 'replayTag', 'pName'];
function utxTranslateAll() {
  document.querySelectorAll('.scr').forEach(utxTranslateDOM);
  UTX_OVERLAY_IDS.forEach(id => { const el = document.getElementById(id); if (el) utxTranslateDOM(el); });
}

function utxApplyLanguage() {
  try {
    document.documentElement.lang = settings.lang || 'ru';
    if (window.applyTeamNames) window.applyTeamNames();
    utxTranslateAll();
  } catch (e) {
    window.__cbLog && window.__cbLog(e);
  }
  if (screen === 'ut') window.CowballModules?.ut?.render?.();
  if (screen === 'settings') renderSettings();
  if (screen === 'home') renderHome();
}

const UTX_PREV_SETTINGS = renderSettings;
renderSettings = function () {
  UTX_PREV_SETTINGS();
  const body = $('setBody'), cur = SET_TABS[setTab];
  if (body && cur && cur.id === 'game') {
    const old = $('langSetting');
    if (old) old.remove();
    const opts = Object.entries(UTX_LANGS).map(([k, v]) => `<option value="${k}" ${settings.lang === k ? 'selected' : ''}>${v}</option>`).join('');
    const flags = Object.entries(UTX_LANGS).map(([k, v]) => `<button type="button" class="lf ${settings.lang === k ? 'on' : ''}" data-lang="${k}">${UTX_FLAGS[k]} <span>${v}</span></button>`).join('');
    body.insertAdjacentHTML('afterbegin', `<div id="langSetting" class="opt utxLangOpt"><div class="utxLangRow"><label for="gameLanguage">${utxT('Язык')}</label><select id="gameLanguage">${opts}</select><div class="lflags">${flags}</div></div></div>`);
  }
  utxTranslateDOM($('sc-settings'));
};

document.addEventListener('click', e => {
  const btn = e.target.closest?.('.lf[data-lang]');
  if (!btn) return;
  const code = btn.dataset.lang;
  if (!UTX_LANGS[code]) return;
  const sel = $('gameLanguage');
  if (sel) sel.value = code;
  document.querySelectorAll('.lf[data-lang]').forEach(x => x.classList.toggle('on', x === btn));
  settings.lang = code;
  save();
  utxApplyLanguage();
});

const UTX_NUMERIC_SKIP_IDS = new Set(['tm', 's0', 's1', 'fps', 'replayTimeV57', 'chips']);
const UTX_DYNAMIC_OBS_V26 = new MutationObserver(records => {
  if (UTX_BUSY || settings.lang === 'ru') return;
  const roots = new Set();
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (el && UTX_NUMERIC_SKIP_IDS.has(el.id)) continue;
    for (let j = 0; r.addedNodes && j < r.addedNodes.length; j++) {
      if (r.addedNodes[j].nodeType === 1) roots.add(r.addedNodes[j]);
    }
  }
  roots.forEach(utxTranslateDOM);
});
['sc-home', 'sc-tours', 'sc-teams', 'sc-hub', 'sc-settings', 'sc-ward', 'sc-ut', 'sc-end']
  .forEach(id => { const el = document.getElementById(id); if (el) UTX_STATIC.observe(el, { childList: true, subtree: true }); });
['hud', 'banner', 'commentary', 'center', 'penui', 'penhud', 'replayTag', 'skipTag', 'pName', 'tbtns']
  .forEach(id => { const el = document.getElementById(id); if (el) UTX_DYNAMIC_OBS_V26.observe(el, { childList: true, subtree: true }); });
utxTranslateAll();

const UTX_OLD_BUILD_MATCH = buildMatch;
buildMatch = function (cfg) {
  UTX_OLD_BUILD_MATCH(cfg);
  if (cfg && cfg.utManaged) {
    const u = window.CowballModules?.ut?.getState?.();
    const a = $('nA');
    if (a && u) a.textContent = (u.badge || '🐮') + ' ' + String(u.name || 'CLUB').slice(0, 12);
  }
};
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'gameLanguage' && UTX_LANGS[e.target.value]) {
    settings.lang = e.target.value;
    save();
    utxApplyLanguage();
  }
});
// Keep resolution sharp (100%+); adaptive tier controls LOD, shadow cadence and particles instead of downscaling.

// ================== Главный цикл ==================
let last = performance.now(), lastRender = 0, fpsAvg = 60, msAvg = 16.67, fpsT = 0, lowT = 0, highT = 0, prevNow = performance.now();
function adaptQuality(now, dt) {
  const instMs = clamp(now - prevNow, 1, 250); prevNow = now;
  const inst = 1000 / instMs;
  msAvg += (instMs - msAvg) * 0.08;
  fpsAvg += (inst - fpsAvg) * 0.08;
  fpsT += dt;
  if (fpsT >= 10) {
    const rf = Math.round(fpsAvg), rm = Number(msAvg.toFixed(1));
    if (settings.showFps) { const fpsEl = _uiElV57('fps'); if (fpsEl) fpsEl.textContent = `${rf} FPS · ${rm.toFixed(1)} мс`; }
    const slot = _perfTelemetryRingV62[_perfTelHeadV62];
    slot.fps = rf; slot.ms = rm;
    _perfTelHeadV62 = (_perfTelHeadV62 + 1) % _perfTelCapV62;
    if (_perfTelCountV62 < _perfTelCapV62) _perfTelCountV62++;
    if (typeof _perfTelemetrySinkV62 === 'function') { try { _perfTelemetrySinkV62(rf, rm); } catch (_) {} }
    fpsT = 0;
  }
}
let _fixedLoopV72 = null;
function showToastV72(msg) {
  let el = document.getElementById('cbToastV72');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cbToastV72';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = String(msg || '');
  el.classList.add('on');
  clearTimeout(showToastV72.timer);
  showToastV72.timer = setTimeout(() => el.classList.remove('on'), 2400);
}
function attachModulesV72() {
  const mods = window.CowballModules;
  if (!mods || mods._coreAttachedV72) return;
  mods._coreAttachedV72 = true;
  if (typeof mods.createFixedLoop === 'function' && !_fixedLoopV72) {
    _fixedLoopV72 = mods.createFixedLoop(1 / 60);
  }
  mods.attachCore?.({
    getSettings: () => settings,
    saveSettings: () => save(),
    getTeams: () => TEAMS,
    teamById: id => teamById(id),
    registerCustomClubInTeams: club => registerCustomClubInTeams(club),
    unregisterCustomClubFromTeams: id => unregisterCustomClubFromTeams(id),
    setScreen: name => setScreen(name),
    showScreen: name => show(name),
    goHome: () => goHome(),
    enterHub: () => enterHub(),
    openTeams: (flow, compType) => openTeams(flow, compType),
    launchMatch: cfg => launchMatch(cfg),
    startMatchNow: cfg => startMatchNow(cfg),
    newComp: (type, teamId, customSpec) => newComp(type, teamId, customSpec),
    getComp: () => comp,
    setComp: c => { comp = c; },
    openFeatureModal: (id, title, html) => cbOpenModal(id, title, html),
    closeFeatureModal: () => cbCloseModal(),
    alertDialog: msg => { CowballDialog.alert(msg); },
    promptDialog: (msg, def) => CowballDialog.prompt(msg, def),
    toast: msg => showToastV72(msg),
    translate: s => utxT(s),
    translateDom: el => utxTranslateDOM(el),
    locale: () => utxLocale(),
    esc: s => cbEsc(s),
    hex: n => hex(n),
    getState: () => state,
    getMatchCfg: () => matchCfg,
    getCows: () => cows,
    applyEnv: (tod, weather) => applyEnv(tod, weather),
    renderHome: () => renderHome(),
    playReplayCode: code => playReplayCode(code),
    getLastReplayCode: () => getLastReplayCode(),
  });
  if (mods.i18nDict && Array.isArray(mods.i18nDict.UTX_FULL_ROWS)) {
    utxMergeDictV74(mods.i18nDict.UTX_FULL_ROWS, mods.i18nDict.UTX_PARTIAL_KEYS_LIST);
    if (settings.lang && settings.lang !== 'ru') utxTranslateAll();
  }
  mods.attachNetHooks?.({
    getCore: () => mods.core || null,
    getState: () => state,
    getScreen: () => screen,
    getMatchCfg: () => matchCfg,
    getScore: () => score,
    setScore: sc => { score = sc; },
    getTimeLeft: () => timeLeft,
    setTimeLeft: tl => { timeLeft = tl; },
    getIntroT: () => introT,
    setIntroT: v => { introT = v; },
    getIntroFull: () => introFull,
    setIntroFull: v => { introFull = v; },
    addClock: dt => { clock += dt; },
    getCows: () => cows,
    getBall: () => ball,
    getPlayers: () => players,
    setActive: (p, c) => setActive(p, c),
    gatherLocal: p => gather(p),
    getBannerHtml: () => bannerEl()?.innerHTML || '',
    setBannerHtml: html => { const b = bannerEl(); if (b) b.innerHTML = html; },
    getCenterText: () => setCenter.last || '',
    setCenterText: text => setCenter(text),
    setGameState: s => setState(s),
    startMatchDirect: cfg => startMatchNow(cfg),
    beginOutroDirect: () => beginOutro(),
    applyUIState: () => applyUIState(),
    goalInNet: dt => ballInNet(dt),
    getSideTeam: () => sideTeam,
    dBall: c => dBall(c),
    sPan: x => sPan(x),
    setGoalState: t => { lastScorer = t; goalT = 0; goalFx = 0; setState('goal'); },
    getGoalTimers: () => ({ goalT, goalFx }),
    setGoalTimers: (gt, gf) => { goalT = gt; goalFx = gf; },
    sfxGoal: p => SFX.goal(p),
    stopMusic: () => Audio_.music.stop(),
    getOptList: key => { for (const t of SET_TABS) { const it = t.items.find(x => x.k === key); if (it?.opts) return it.opts; } return []; },
    toMenu: () => goHome(),
  });
}
let _fpsNextAtV85 = 0;
let _swLoopTimerV87 = 0;
let _swPollTimerV87 = 0;
let _swPendingSyncV87 = null;
let _loopPendingV87 = false;
function _cancelSwPollV87() {
  if (_swPollTimerV87) { clearTimeout(_swPollTimerV87); _swPollTimerV87 = 0; }
  if (_swPendingSyncV87 && _swPendingSyncV87.gl && _swPendingSyncV87.sync) {
    try { _swPendingSyncV87.gl.deleteSync(_swPendingSyncV87.sync); } catch (_) {}
  }
  _swPendingSyncV87 = null;
}
function scheduleLoopV87(delayMs) {
  _cancelSwPollV87();
  if (_swLoopTimerV87) { clearTimeout(_swLoopTimerV87); _swLoopTimerV87 = 0; }
  _loopPendingV87 = true;
  if (delayMs > 0) {
    _swLoopTimerV87 = setTimeout(() => {
      _swLoopTimerV87 = 0;
      requestAnimationFrame(loop);
    }, delayMs);
  } else {
    requestAnimationFrame(loop);
  }
}
function wakeLoopNowV87() {
  const hadSwPoll = !!(_swPollTimerV87 || _swPendingSyncV87);
  _cancelSwPollV87();
  if (_swLoopTimerV87) {
    clearTimeout(_swLoopTimerV87);
    _swLoopTimerV87 = 0;
    _loopPendingV87 = true;
    requestAnimationFrame(loop);
  } else if (hadSwPoll || !_loopPendingV87) {
    _loopPendingV87 = true;
    requestAnimationFrame(loop);
  }
}
function loop(now) {
  _loopPendingV87 = false;
  if (document.hidden) { _fixedLoopV72?.reset(); _fpsNextAtV85 = 0; last = now; lastRender = now; prevNow = now; scheduleLoopV87(0); return; }
  const fmElLoop = _uiElV57('cbFeatureModal'), fmOpen = fmElLoop && !fmElLoop.classList.contains('hide');
  const opaqueMenuV57 = state === 'menu' && !['home', 'ward'].includes(screen) && !_uiElV57('tacOv') && !fmOpen;
  if (opaqueMenuV57 && _opaqueMenuRendered) {
    _fixedLoopV72?.reset(); _fpsNextAtV85 = 0; last = now; prevNow = now;
    scheduleLoopV87(120);
    return;
  }
  const userCap = Number(settings.fpsCap) || 0;
  const baseCap = opaqueMenuV57 ? 15 : userCap;
  // Let native display vsync pace frames cleanly; only throttle manually for explicit low caps (< 58 FPS)
  const cap = __cbIsSoftwareGl ? Math.min(baseCap || 30, 30) : (baseCap > 0 && baseCap < 58 ? baseCap : 0);
  if (cap > 0) {
    const interval = 1000 / cap;
    if (_fpsNextAtV85 > 0 && now + 1.5 < _fpsNextAtV85) {
      scheduleLoopV87(0);
      return;
    }
    _fpsNextAtV85 = now + interval;
  } else {
    _fpsNextAtV85 = 0;
  }
  const wallDeltaMs = now - lastRender;
  lastRender = now;
  const elapsedSec = Math.max(0, Math.min(0.05, (now - last) / 1000));
  const rawDt = elapsedSec * 60;
  const dt = Math.min(2.0, Math.max(0.15, rawDt)); last = now;
  if (wallDeltaMs > 0 && wallDeltaMs < 1000 && window.CowballV2Hook && window.CowballV2Hook.onFrame) {
    window.CowballV2Hook.onFrame(wallDeltaMs);
  }
  pollPadPause();
  const worldFrozen = isWorldFrozenV73();
  const showcaseActiveV87 = typeof cbShowcase3DV87 !== 'undefined' && cbShowcase3DV87 && cbShowcase3DV87.active;
  const activeSim = !showcaseActiveV87 && (state === 'pens' || (state === 'rule' && restartStateV17) || state === 'ready' || state === 'play' || state === 'goal' || state === 'replay' || state === 'outro');
  if (worldFrozen || !activeSim) {
    _fixedLoopV72?.reset();
    if (!worldFrozen && !activeSim) clock += dt;
    updateHUD(); syncScene(worldFrozen ? 0 : dt);
  } else if (_fixedLoopV72) {
    // Fixed 60 Hz simulation + interpolation alpha eliminates variable-dt judder and micro-stutter
    const alphaV96 = _fixedLoopV72.advance(elapsedSec > 0 ? elapsedSec : 1 / 60, stepSec => {
      for (let i = 0; i < cows.length; i++) { const cw = cows[i]; cw.prevX = cw.x; cw.prevY = cw.y; }
      ball.prevX = ball.x; ball.prevY = ball.y;
      const fDt = stepSec * 60;
      if (state === 'pens') stepPens(fDt);
      else if (state === 'rule' && restartStateV17) stepRestart(fDt);
      else if (state === 'ready' || state === 'play' || state === 'goal' || state === 'replay' || state === 'outro') stepGame(fDt);
    });
    updateHUD(); syncScene(dt, alphaV96);
  } else {
    if (state === 'pens') stepPens(dt);
    else if (state === 'rule' && restartStateV17) stepRestart(dt);
    else if (state === 'ready' || state === 'play' || state === 'goal' || state === 'replay' || state === 'outro') stepGame(dt);
    updateHUD(); syncScene(dt);
  }
  if (typeof renderPlanarReflectionV111 === 'function') renderPlanarReflectionV111();
  if (typeof updateRimSssViewUniformsV109 === 'function') updateRimSssViewUniformsV109();
  renderer.shadowMap.autoUpdate = (state === 'play' || state === 'ready' || state === 'goal' || state === 'replay' || state === 'pens' || state === 'rule');
  renderer.render(scene, camera);
  if (showcaseActiveV87 && typeof cbShowcase3DV87.markRendered === 'function') cbShowcase3DV87.markRendered();
  if (opaqueMenuV57) _opaqueMenuRendered = true;
  else { _opaqueMenuRendered = false; if (!worldFrozen) adaptQuality(now, dt); }
  if (__cbIsSoftwareGl) {
    const glSw = renderer && renderer.getContext ? renderer.getContext() : null;
    _cancelSwPollV87();
    if (glSw && typeof glSw.fenceSync === 'function') {
      const sync = glSw.fenceSync(glSw.SYNC_GPU_COMMANDS_COMPLETE, 0);
      glSw.flush();
      const pendingToken = { gl: glSw, sync };
      _swPendingSyncV87 = pendingToken;
      const fenceT0 = performance.now();
      const pollSw = () => {
        _swPollTimerV87 = 0;
        if (_swPendingSyncV87 !== pendingToken) return;
        const st = glSw.clientWaitSync(sync, 0, 0);
        if (st === glSw.ALREADY_SIGNALED || st === glSw.CONDITION_SATISFIED || st === glSw.WAIT_FAILED || (performance.now() - fenceT0) >= 65) {
          _cancelSwPollV87();
          scheduleLoopV87(20);
        } else {
          _swPollTimerV87 = setTimeout(pollSw, 8);
        }
      };
      _loopPendingV87 = true;
      _swPollTimerV87 = setTimeout(pollSw, 8);
    } else {
      scheduleLoopV87(24);
    }
  } else {
    scheduleLoopV87(0);
  }
}

