// ================== v17: responsive fixes, weather, audio unlock, names, and human-controlled restarts ==================
// Keep exactly one full-screen menu mounted/visible. Previous screens no longer remain underneath for the exit animation.
setScreen = function(name){
  _opaqueMenuRendered = false;
  if (screenAnimTimer) { clearTimeout(screenAnimTimer); screenAnimTimer=0; }
  const next = name && SCREENS.includes(name) ? name : null;
  const alreadyVisible = next ? !!$('sc-'+next) && !$('sc-'+next).classList.contains('hide') && !$('sc-'+next).classList.contains('menu-exit') : !screen;
  if (next === screen && alreadyVisible) return;
  const prev = screen;
  screen = next;
  let exitingEl = null;
  SCREENS.forEach(s=>{
    const el=$('sc-'+s); if(!el) return;
    if(s===screen){
      el.classList.remove('hide','menu-exit','menu-enter','cb-interacted');
      el.setAttribute('aria-hidden','false');
      void el.offsetWidth;
      el.classList.add('menu-enter');
    } else if(s===prev && !el.classList.contains('hide')) {
      el.classList.remove('menu-enter','cb-interacted');
      el.classList.add('menu-exit');
      el.setAttribute('aria-hidden','true');
      exitingEl = el;
    } else {
      el.classList.add('hide');
      el.classList.remove('menu-enter','menu-exit','cb-interacted');
      el.setAttribute('aria-hidden','true');
    }
  });
  if(exitingEl){
    const targetExit = exitingEl;
    screenAnimTimer = setTimeout(()=>{
      screenAnimTimer = 0;
      if(targetExit && screen !== prev){
        targetExit.classList.add('hide');
        targetExit.classList.remove('menu-exit');
      }
    }, 185);
  }
};
// Defensive localStorage sanitation for all newly introduced settings.
['vBall','vWhistle','vSteps','vGoal'].forEach(k=>{const n=Number(settings[k]);settings[k]=Number.isFinite(n)?clamp(n,0,100):DEF[k];});
['stadiumSound','anthemEnabled','cartoonSounds','realisticCamera','showFps'].forEach(k=>{if(typeof settings[k]!=='boolean')settings[k]=DEF[k];});
try{save();}catch (e) { window.__cbLog && window.__cbLog(e); }
// Do not allow stale names from old tournament/UT saves to render as "undefined".
const _assignNamesV17=assignNames;
function safeNameV17(c,i){let candidate='';try{const t=c.tdef||sideTeam[c.team]||TEAMS[0];candidate=nameFor(t,c.role||'fw',Number.isFinite(c.lk)?c.lk:(i||0));}catch (e) { window.__cbLog && window.__cbLog(e); }if(!candidate||/undefined|null/i.test(String(candidate))){const n=Math.abs(Number(c.num)||i||0);candidate=String(NM_FIRST[n%NM_FIRST.length]).charAt(0)+'. '+NM_SUR[(n*7+3)%NM_SUR.length];}return candidate;}
assignNames=function(){_assignNamesV17();for(let i=0;i<cows.length;i++){const c=cows[i];if(!c)continue;if(!c.pname||/undefined|null/i.test(String(c.pname)))c.pname=safeNameV17(c,i);if(!Number.isFinite(Number(c.num))||Number(c.num)<1)c.num=20+i;c._nameOkV17=c.pname;}cows._namesVerifiedV61=true;};

// Unlock WebAudio & music reliably on first user gesture and recover if initial boot autoplay was blocked.
let _audioGestureUnlockedV17=false;
const _wakeAudioV17=()=>{
  try{
    Audio_.init();
    if(Audio_.ctx&&Audio_.ctx.state==='suspended'){
      Audio_.ctx.resume().then(()=>{_musicBlockedV44=false;syncMusic();}).catch(()=>{});
    }
    _musicBlockedV44=false;
    syncMusic();
    if(Audio_.ctx&&Audio_.ctx.state==='running'&&(!settings.musicEnabled||CowballAssetAudioV44.active()||_musicSynthActiveV44)){
      _audioGestureUnlockedV17=true;
      document.removeEventListener('pointerdown',_wakeAudioV17);
      document.removeEventListener('touchstart',_wakeAudioV17);
      document.removeEventListener('touchend',_wakeAudioV17);
      document.removeEventListener('click',_wakeAudioV17);
      document.removeEventListener('keydown',_wakeAudioV17);
    }
  }catch (e) { window.__cbLog && window.__cbLog(e); }
};
document.addEventListener('pointerdown',_wakeAudioV17,{passive:true});
document.addEventListener('touchstart',_wakeAudioV17,{passive:true});
document.addEventListener('touchend',_wakeAudioV17,{passive:true});
document.addEventListener('click',_wakeAudioV17,{passive:true});
document.addEventListener('keydown',_wakeAudioV17);
const _realCrowdV17=RealSnd.crowd.bind(RealSnd);
RealSnd.crowd=function(level){return _realCrowdV17(settings.stadiumSound?level:0);};
const _anthemV17=SFX.anthem;
SFX.anthem=function(){if(settings.anthemEnabled&&_anthemV17)_anthemV17();};
const _musicPlayV17=Audio_.music.play.bind(Audio_.music);
Audio_.music.play=function(which){if(which==='match'&&!settings.anthemEnabled){Audio_.music.stop();return;}return _musicPlayV17(which);};

// ================= Cowball v44: external music + sound assets (delegated to TypeScript audioAssets module) =================
const CowballAssetAudioV44 = (() => {
  const mod = () => window.CowballModules && window.CowballModules.audioAssets;
  return {
    playTrack: (mode, trackId, onFailure) => { const m = mod(); return m ? m.playTrack(mode, trackId, onFailure) : false; },
    stopTrack: (fadeMs = 0) => { const m = mod(); if (m) m.stopTrack(fadeMs); },
    playSfx: (name, strength = 1, setting = 'vSfx', fallback = null) => {
      const m = mod();
      if (m) return m.playSfx(name, strength, setting, fallback);
      if (fallback) fallback();
      return false;
    },
    stopSfx: (name) => { const m = mod(); if (m) m.stopSfx(name); },
    crowd: (level = 0) => { const m = mod(); if (m) m.crowd(level); },
    cheer: (level = 0.5) => { const m = mod(); if (m) m.cheer(level); },
    updateVolumes: () => { const m = mod(); if (m) m.updateVolumes(); },
    active: () => { const m = mod(); return m ? m.active() : false; },
    isTrack: (id) => { const m = mod(); return m ? m.isTrack(id) : false; },
  };
})();
const _musicPlayAssetBaseV44=Audio_.music.play.bind(Audio_.music);
const _musicStopAssetBaseV44=Audio_.music.stop.bind(Audio_.music);
const _audioVolumeAssetBaseV44=Audio_.applyVolumes.bind(Audio_);
let _musicModeV44='',_musicTrackV44='',_musicSynthActiveV44=false,_musicBlockedV44=false;
Audio_.music.play=function(which){
  if(!settings.musicEnabled||(which==='match'&&!settings.anthemEnabled)){Audio_.music.stop();return;}
  const slot=which==='match'?'musicMatch':which==='tour'?'musicTour':'musicMenu';
  const fallback=which==='match'?'fc27_kickoff':which==='tour'?'fc27_golden':'fc27_kickoff';
  const trackId=MUSIC_LIBRARY[settings[slot]]?settings[slot]:fallback;
  if(!_musicBlockedV44&&_musicModeV44===which&&_musicTrackV44===trackId&&((_musicSynthActiveV44&&Audio_.ctx&&Audio_.ctx.state==='running')||CowballAssetAudioV44.isTrack(trackId))){
    CowballAssetAudioV44.updateVolumes(); if(screen==='home')updateMusicBarV72(); return;
  }
  _musicStopAssetBaseV44();
  _musicModeV44=which;_musicTrackV44=trackId;_musicSynthActiveV44=false;_musicBlockedV44=false;
  const fallbackToSynth=()=>{
    if(_musicModeV44!==which||_musicTrackV44!==trackId)return;
    let started=false;
    try{started=!!_musicPlayAssetBaseV44(which);}catch (_) { window.__cbLog && window.__cbLog(_); }
    if(started){_musicSynthActiveV44=true;_musicBlockedV44=false;}
    else{_musicSynthActiveV44=false;_musicBlockedV44=true;_musicModeV44='';_musicTrackV44='';}
    if(screen==='home')updateMusicBarV72();
  };
  const ok=CowballAssetAudioV44.playTrack(which,trackId,fallbackToSynth);
  if(!ok){fallbackToSynth();return;}
  if(screen==='home')updateMusicBarV72();
};
Audio_.music.stop=function(){
  _musicModeV44='';_musicTrackV44='';_musicSynthActiveV44=false;
  CowballAssetAudioV44.stopTrack(180); const res=_musicStopAssetBaseV44(); if(screen==='home')updateMusicBarV72(); return res;
};
Audio_.applyVolumes=function(){_audioVolumeAssetBaseV44();CowballAssetAudioV44.updateVolumes();};
const _crowdAmbientBaseV44=Audio_.crowd;
Audio_.crowd=function(level){const v=settings.stadiumSound?level:0;const r=_crowdAmbientBaseV44(v);CowballAssetAudioV44.crowd(v);return r;};
const _crowdSwellBaseV44=Audio_.swell;
Audio_.swell=function(level,duration){if(!settings.stadiumSound)return;const r=_crowdSwellBaseV44(level,duration);CowballAssetAudioV44.cheer(level);return r;};
const _sfxFallbackV44={kick:SFX.kick,pass:SFX.pass,shot:SFX.shot,receive:SFX.receive,net:SFX.net,goal:SFX.goal,whistle:SFX.whistle,ui:SFX.ui,back:SFX.back,moo:SFX.moo,anthem:SFX.anthem};
SFX.kick=(p,pan)=>CowballAssetAudioV44.playSfx('ball-impact',clamp(.55+(Number(p)||.4)*.35,0,1),'vBall',()=>_sfxFallbackV44.kick&&_sfxFallbackV44.kick(p,pan));
SFX.shot=(p,pan)=>CowballAssetAudioV44.playSfx('ball-impact',clamp(.7+(Number(p)||.6)*.3,0,1),'vBall',()=>_sfxFallbackV44.shot&&_sfxFallbackV44.shot(p,pan));
SFX.pass=(p,pan)=>CowballAssetAudioV44.playSfx('ball-pass',clamp(.5+(Number(p)||.4)*.4,0,1),'vBall',()=>_sfxFallbackV44.pass&&_sfxFallbackV44.pass(p,pan));
SFX.receive=pan=>CowballAssetAudioV44.playSfx('ball-pass',.45,'vBall',()=>_sfxFallbackV44.receive&&_sfxFallbackV44.receive(pan));
SFX.net=(pan,speed)=>CowballAssetAudioV44.playSfx('net-hit',clamp(.55+(Number(speed)||4)/28,.4,1),'vGoal',()=>_sfxFallbackV44.net&&_sfxFallbackV44.net(pan,speed));
SFX.goal=pan=>CowballAssetAudioV44.playSfx('goal-fanfare',.85,'vGoal',()=>_sfxFallbackV44.goal&&_sfxFallbackV44.goal(pan));
SFX.whistle=len=>CowballAssetAudioV44.playSfx('referee-whistle',clamp((Number(len)||.45)/.6,.3,1),'vWhistle',()=>_sfxFallbackV44.whistle&&_sfxFallbackV44.whistle(len));
SFX.ui=()=>RealSnd.click(0,false);
SFX.back=()=>RealSnd.click(0,true);
SFX.moo=(...args)=>CowballAssetAudioV44.playSfx('cow-moo',.7,'vSfx',()=>_sfxFallbackV44.moo&&_sfxFallbackV44.moo(...args));
SFX.anthem=()=>{if(settings.anthemEnabled)CowballAssetAudioV44.playSfx('goal-fanfare',.42,'vGoal',()=>_sfxFallbackV44.anthem&&_sfxFallbackV44.anthem());};
// ================= Cowball v49: realistic stadium sound events + ceremony bridge =================
(()=>{
  const A=CowballAssetAudioV44, crowdOn=()=>!!settings.stadiumSound, old=Object.assign({},SFX);
  SFX.post=pan=>A.playSfx('post-hit',.85,'vBall',()=>old.post&&old.post(pan));
  SFX.bounce=(pan,impact)=>A.playSfx('ball-bounce',clamp(.25+(Number(impact)||.3)*.9,.2,.9),'vBall',()=>old.bounce&&old.bounce(pan,impact));
  let _lastTackleMp3AtV60 = 0;
  SFX.bodyHit=(pan,impact)=>{ RealSnd.bodyBump(pan||0, impact ?? .42); };
  SFX.tackle=(pan,impact)=>{
    const str = clamp(Number(impact)||.46,.16,.92);
    RealSnd.bodyBump(pan||0, str);
    const now = typeof performance!=='undefined'?performance.now():Date.now();
    if(str>=.52 && now-_lastTackleMp3AtV60>320){ _lastTackleMp3AtV60=now; A.playSfx('tackle',.38,'vBall'); }
  };
  SFX.save=pan=>A.playSfx('glove-save',.75,'vBall',()=>old.save&&old.save(pan));
  SFX.glove=SFX.save;
  SFX.coinToss=()=>A.playSfx('coin-toss',.7,'vSfx',()=>old.coinToss&&old.coinToss());
  SFX.ooh=(pan)=>{if(crowdOn())A.playSfx('crowd-gasp',.7,'vCrowd',()=>old.ooh&&old.ooh(pan));};
  SFX.anthem=()=>{if(settings.anthemEnabled)A.playSfx('pa-chime',.6,'vGoal');};   // goal-fanfare is now a real goal roar, so the pre-match cue is a PA chime
  Object.assign(SFX,{
    boo:()=>{if(crowdOn())A.playSfx('crowd-boo',.7,'vCrowd');},
    applause:()=>{if(crowdOn())A.playSfx('crowd-applause',.8,'vCrowd');},
    chant:()=>{if(crowdOn())A.playSfx('crowd-chant',.6,'vCrowd');},
    roar:()=>{if(crowdOn())A.playSfx('crowd-roar-big',.9,'vCrowd');},
    tunnel:()=>A.playSfx('tunnel-steps',.55,'vSteps'),
    paChime:()=>A.playSfx('pa-chime',.6,'vGoal'),
    drumroll:()=>A.playSfx('drumroll',.8,'vGoal'),
    cymbal:()=>A.playSfx('cymbal-crash',.8,'vGoal'),
    fwLaunch:()=>A.playSfx('fireworks-launch',.6,'vGoal'),
    fwBurst:()=>A.playSfx('fireworks-burst',.75,'vGoal'),
    trophyLift:()=>A.playSfx('trophy-lift',.8,'vGoal'),
    trophyReveal:()=>A.playSfx('trophy-reveal',.9,'vGoal'),
    card:()=>A.playSfx('card-flick',.7,'vWhistle'),
    stopLoopFx:()=>{['crowd-chant','tunnel-steps','drumroll'].forEach(n=>A.stopSfx(n));}
  });

  // Match events: tunnel walk-out + chant before kick-off, applause after the final whistle, boos on fouls, drum roll before penalties.
  const _br=beginReady;beginReady=function(full){const r=_br.apply(this,arguments);if(full){SFX.tunnel();setTimeout(()=>{if(state==='ready'&&introFull)SFX.chant();},2600);}return r;};
  const _sk=startKickoff;startKickoff=function(){SFX.stopLoopFx();return _sk.apply(this,arguments);};
  const _bo=beginOutro;beginOutro=function(){const r=_bo.apply(this,arguments);outroTimerV50(()=>{if(state==='outro')SFX.applause();},1400);return r;};
  const _sp=startPens;startPens=function(){SFX.drumroll();return _sp.apply(this,arguments);};
  const _rs=setRestartStateV17;setRestartStateV17=function(type,team,x,y,reason){const r=_rs.apply(this,arguments);if(type==='foul'||type==='offside'){setTimeout(()=>{if(state==='rule'&&restartStateV17)SFX.boo();},250);if(/карточ/.test(String(reason||'')))SFX.card();}return r;};

  // Ceremonies setting (default on) + keep the menu soundtrack from replacing ceremony music.
  if(typeof settings.ceremonies!=='boolean')settings.ceremonies=true;
  const gt=SET_TABS.find(t=>t.id==='game');
  if(gt&&!gt.items.some(x=>x.k==='ceremonies'))gt.items.push({k:'ceremonies',label:'Церемонии открытия и закрытия',opts:onoff});
  const _mp=Audio_.music.play;Audio_.music.play=function(){if(window.__cbCeremonyOn)return;return _mp.apply(this,arguments);};
  const _ms=Audio_.music.stop;Audio_.music.stop=function(){if(window.__cbCeremonyOn)return;return _ms.apply(this,arguments);};

  // Bridge for cowball-v49-ceremony.js (the core lives inside boot(), so other scripts cannot see its variables).
  window.CowballV49Host={
    get settings(){return settings;},get comp(){return comp;},
    teamById,compStandings,COMPS,matchWinner,hex,
    trophy:(type,team)=>trophyDescriptorV19(type,team),
    audio:{play:(n,s,ch)=>A.playSfx(n,s,ch||'vGoal'),stop:n=>A.stopSfx(n),track:id=>A.playTrack('ceremony',id),stopTrack:ms=>A.stopTrack(ms||0),busy:on=>{window.__cbCeremonyOn=!!on;}},
    resumeMusic:()=>{try{syncMusic();}catch (_) { window.__cbLog && window.__cbLog(_); }}
  };
  // Opening ceremony: first visit of a brand-new competition. Closing ceremony: once the final result is known.
  const _enterHubV49=enterHub;
  enterHub=function(){
    const C=window.CowballCeremony;
    const fresh=!!(comp&&!comp.done&&!comp.ceremonyOpenedV49&&!comp.rounds.some(r=>r.matches.some(m=>m.done)));
    const want=!!(fresh&&C&&settings.ceremonies!==false);
    if(want)window.__cbCeremonyOn=true;   // keep the hub soundtrack from starting under the ceremony
    const r=_enterHubV49.apply(this,arguments);
    if(want){
      comp.ceremonyOpenedV49=true;save();let ok=false;
      try{ok=C.opening(window.CowballV49Host,comp);}catch(e){console.warn('Ceremony:',e);}
      if(!ok){window.__cbCeremonyOn=false;try{syncMusic();}catch (_) { window.__cbLog && window.__cbLog(_); }}
    }
    return r;
  };
  const _renderHubV49=renderHub;
  renderHub=function(){
    const r=_renderHubV49.apply(this,arguments);
    const C=window.CowballCeremony;
    if(comp&&comp.done&&!comp.ceremonyClosedV49&&C&&settings.ceremonies!==false){
      comp.ceremonyClosedV49=true;save();window.__cbCeremonyOn=true;let ok=false;
      try{ok=C.closing(window.CowballV49Host,comp);}catch(e){console.warn('Ceremony:',e);}
      if(!ok){window.__cbCeremonyOn=false;try{syncMusic();}catch (_) { window.__cbLog && window.__cbLog(_); }}
    }
    return r;
  };
})();

// Keep external assets quiet on tab switches and restore full music level on return.
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(CowballAssetAudioV44.active())Audio_.music.stop();CowballAssetAudioV44.crowd(0);}else{if(settings.stadiumSound&&state!=='menu')CowballAssetAudioV44.crowd(.25);if(state==='menu')syncMusic();}});

// Avoid the commentary strip blocking play and enforce a real-time cooldown even on forced lines.
const _sayV17=say;let _sayWallV17=0;
say=function(key,force){const now=performance.now();if(now-_sayWallV17<3600)return;_sayV17(key,force);const el=$('commentary');if(el&&el.classList.contains('on'))_sayWallV17=now;};

let _cartoonAudioCtxV17=null;
function cartoonBeepV17(final){
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return; if(!_cartoonAudioCtxV17)_cartoonAudioCtxV17=new AC();const ctx=_cartoonAudioCtxV17;if(ctx.state==='suspended')ctx.resume();const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(final?880:440,t);if(final)o.frequency.exponentialRampToValueAtTime(660,t+.28);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(clamp(settings.vSfx/100,0,1)*.07,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+(final?.32:.12));o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+(final?.34:.14));}catch (e) { window.__cbLog && window.__cbLog(e); }
}
SFX.beep=function(final){if(settings.cartoonSounds){cartoonBeepV17(!!final);return;}if(final)RealSnd.whistle(.23,0);else RealSnd.click(0);};

// Human restart workflow. No timeout auto-kicks the ball: the designated taker walks into position and the human chooses the action.
let restartStateV17=null, restartArcV55=null;
function updateRestartArcV55(sx, sy, ax, ay) {
  if (!restartArcV55) {
    const pts = new Float32Array(12 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    restartArcV55 = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb8ff3d, size: 0.24, transparent: true, opacity: 0.9, depthWrite: false }));
    restartArcV55.userData.fieldDynamic = true;
    restartArcV55.frustumCulled = false;
    scene.add(restartArcV55);
  }
  const arr = restartArcV55.geometry.attributes.position.array;
  const x0 = wx(sx), z0 = wz(sy), mag = Math.hypot(ax, ay) || 1, dx = ax / mag, dz = ay / mag;
  for (let i = 0; i < 12; i++) {
    const t = (i + 1) / 12, dist = 1.1 + t * 5.8, arcH = 0.14 + Math.sin(t * Math.PI) * 0.72;
    arr[i * 3] = x0 + dx * dist;
    arr[i * 3 + 1] = arcH;
    arr[i * 3 + 2] = z0 + dz * dist;
  }
  restartArcV55.geometry.attributes.position.needsUpdate = true;
  restartArcV55.visible = true;
}
function setRestartStateV17(type,team,x,y,reason,offender){
  const spotX=clamp(Number.isFinite(x)?x:ball.x,FX+CR,FX+FW-CR),spotY=type==='throwin'?clamp(Number.isFinite(y)?y:ball.y,FY+1,FY+FH-1):clamp(Number.isFinite(y)?y:ball.y,FY+CR,FY+FH-CR);
  ruleModalState={type,team,x:spotX,y:spotY,reason,offender};offsidePhase=null;
  ball.carrier=null;ball.holder=null;ball.vx=ball.vy=ball.vh=0;ball.h=0;ball.curve=0;ball.crossT=0;ball.x=spotX;ball.y=spotY;
  cows.forEach(c=>{c.vx=0;c.vy=0;c.wait=0;c.freeze=0;c.restartHomeV17={x:c.x,y:c.y};});resetInputs();
  const human=players.find(p=>p.team===team),list=cows.filter(c=>c.team===team&&!c.dismissed);
  const specScore=(q)=>(Number(q.utCard&&q.utCard.sho)||(Number(q.tdef&&q.tdef.pow||3)*18))+(Number(q.utCard&&q.utCard.pas)||65);
  let taker=null;
  if(type==='foul'||type==='corner'){taker=list.filter(c=>c.role!=='gk').sort((a,b)=>specScore(b)-specScore(a))[0]||null;}
  if(!taker&&type==='goalkick'){taker=list.find(c=>c.role==='gk')||null;}
  if(!taker)taker=human&&human.cow&&!human.cow.dismissed?human.cow:null;
  if(!taker){const prefersGK=type==='goalkick';taker=list.filter(c=>prefersGK?c.role==='gk':c.role!=='gk').sort((a,b)=>Math.hypot(a.x-spotX,a.y-spotY)-Math.hypot(b.x-spotX,b.y-spotY))[0]||list[0];}
  if(human&&taker)setActive(human,taker);
  if (type === 'foul') {
    const oppGoalX = team === 0 ? FX + FW : FX;
    const [gx, gy] = normOut(oppGoalX - spotX, H / 2 - spotY, _normTmp0V74);
    const wxWall = clamp(spotX + gx * 95, FX + CR + 24, FX + FW - CR - 24);
    const wyWall = clamp(spotY + gy * 95, FY + CR + 28, FY + FH - CR - 28);
    const px = -gy, py = gx;
    const defenders = cows.filter(c => c.team !== team && c.role !== 'gk' && !c.dismissed).sort((a, b) => Math.hypot(a.x - wxWall, a.y - wyWall) - Math.hypot(b.x - wxWall, b.y - wyWall)).slice(0, 3);
    defenders.forEach((d, idx) => {
      const offset = (idx - (defenders.length - 1) / 2) * (CR * 2.15);
      d.restartHomeV17 = { x: clamp(wxWall + px * offset, FX + CR, FX + FW - CR), y: clamp(wyWall + py * offset, FY + CR, FY + FH - CR) };
    });
  }
  if (type === 'corner') {
    const atkGoalX = team === 0 ? FX + FW : FX, inside = team === 0 ? 1 : -1;
    const runners = cows.filter(c => c.team === team && c.role !== 'gk' && !c.dismissed).slice(0, 3);
    runners.forEach((m, idx) => {
      const targetX = clamp(atkGoalX - inside * (72 + idx * 34), FX + CR, FX + FW - CR);
      const targetY = clamp(H / 2 + (idx - 1) * 56, FY + CR, FY + FH - CR);
      m.restartHomeV17 = { x: targetX, y: targetY };
    });
  }
  restartStateV17={type,team,x:spotX,y:spotY,reason,human,taker,action:null,prevKick:false,charge:0,wait:0,skipWalk:false};
  SFX.whistle((type==='goalkick'||type==='corner')?0.34:0.25);Audio_.crowd(.18);say(type==='offside'?'foul':'tackle',true);setState('rule');applyUIState();
}
const _cbShowRestartDefaultV17=cbShowRestart;
cbShowRestart=function(type,team,x,y,reason,offender=null){
  if(state!=='play'||ruleModalState)return;
  const hasHuman=players.some(p=>p.team===team);
  if(type==='throwin'||type==='corner'||type==='goalkick'||(hasHuman&&(type==='foul'||type==='offside'))){setRestartStateV17(type,team,x,y,reason,offender);return;}
  _cbShowRestartDefaultV17(type,team,x,y,reason,offender);
};
function stepRestart(dt){
  const r=restartStateV17;if(!r||!ruleModalState){if(restartArcV55)restartArcV55.visible=false;state='play';return;}
  clock+=dt;const team=r.team,dir=team===0?1:-1;
  cows.forEach(c=>{if(c!==r.taker){c.vx=0;c.vy=0;if(c.restartHomeV17){c.x=lerp(c.x,c.restartHomeV17.x,Math.min(1,.07*dt));c.y=lerp(c.y,c.restartHomeV17.y,Math.min(1,.07*dt));}}});
  const p=r.human;let inp={x:0,y:0,kick:false,pass:false,cross:false,sprint:false,sw:false};
  if(p){inp=gather(p);handleSwitch(p,inp,dt);if(p.cow&&!p.cow.dismissed)r.taker=p.cow;}
  let c=r.taker;if(!c||c.dismissed){c=cows.filter(q=>q.team===team&&!q.dismissed&&(r.type==='goalkick'?q.role==='gk':q.role!=='gk')).sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y))[0];r.taker=c;if(p&&c)setActive(p,c);}
  if(!c){if(restartArcV55)restartArcV55.visible=false;return;}
  const aimX = Math.hypot(inp.x || 0, inp.y || 0) >= 0.15 ? inp.x : dir;
  const aimY = Math.hypot(inp.x || 0, inp.y || 0) >= 0.15 ? inp.y : (r.type === 'corner' ? (r.y < H / 2 ? 1 : -1) : clamp((H / 2 - r.y) / 160, -0.65, 0.65));
  if (p) updateRestartArcV55(r.x, r.y, aimX, aimY); else if (restartArcV55) restartArcV55.visible = false;
  const tx=clamp(r.x-dir*(CR+BR+7),FX+CR,FX+FW-CR),ty=clamp(r.y,FY+CR,FY+FH-CR);if(r.skipWalk){c.x=tx;c.y=ty;c.vx=c.vy=0;c.ang=team===0?0:Math.PI;c.kickAnim=0;r.skipWalk=false;}const dist=Math.hypot(tx-c.x,ty-c.y);
  if(p){
    if(inp.kick&&!r.prevKick){r.charge=0;}
    if(inp.kick)r.charge=Math.min(1.5,r.charge+dt/46);
    if(r.prevKick&&!inp.kick)r.action={kind:'shot',power:lerp(8.2,20.0,Math.max(.08,clamp(r.charge,0,1)))};
    if(inp.pass&&!r.prevPass)r.action={kind:'pass'};
    if(inp.cross&&!r.prevCross)r.action={kind:'cross'};
    r.prevKick=inp.kick;r.prevPass=inp.pass;r.prevCross=inp.cross;
  }else r.wait+=dt;
  let mx=inp.x||0,my=inp.y||0,m=Math.hypot(mx,my);
  if(p&&m>.12){mx/=Math.max(1,m);my/=Math.max(1,m);}
  else {mx=tx-c.x;my=ty-c.y;m=Math.hypot(mx,my)||1;mx/=m;my/=m;}
  if(p&&Math.hypot(inp.x,inp.y)>.12){const speed=1.8;c.x=clamp(c.x+inp.x*speed*dt,FX+CR,FX+FW-CR);c.y=clamp(c.y+inp.y*speed*dt,FY+CR,FY+FH-CR);c.vx=inp.x*speed;c.vy=inp.y*speed;c.ang=Math.atan2(-inp.y,inp.x);c.kickAnim=0;}
  else if(dist>CR+BR+8){const speed=p?1.85:2.15,step=Math.min(dist,speed*dt);c.x=clamp(c.x+mx*step,FX+CR,FX+FW-CR);c.y=clamp(c.y+my*step,FY+CR,FY+FH-CR);c.vx=mx*speed;c.vy=my*speed;c.ang=Math.atan2(-my,mx);c.kickAnim=0;}
  else{c.x=lerp(c.x,tx,.24);c.y=lerp(c.y,ty,.24);c.vx=c.vy=0;c.ang=Math.atan2(-(r.y-c.y),r.x-c.x);}
  const near=Math.hypot(c.x-tx,c.y-ty)<CR+BR+12;
  if(!p&&near&&r.wait>16){r.action={kind:r.type==='corner'?'cross':'pass'};}
  if(!r.action||!near)return;
  if(restartArcV55)restartArcV55.visible=false;
  let ax=inp.x||0,ay=inp.y||0;if(Math.hypot(ax,ay)<.15){ax=dir;ay=r.type==='corner'?(r.y<H/2?1:-1):clamp((H/2-r.y)/160,-.65,.65);}
  const mag=Math.hypot(ax,ay)||1;ax/=mag;ay/=mag;
  ball.x=c.x+ax*(CR+BR+3);ball.y=c.y+ay*(CR+BR+3);ball.h=ball.vh=0;ball.holder=null;ball.carrier=c;lastTouch=c;ruleIgnoreOffsideUntil=clock+28;
  const action=r.action.kind;
  if(action==='pass'||action==='cross'){
    const ok=doPass(c,ax,ay,false,action==='cross');
    if(!ok){const [dx,dy]=normOut(ax,ay,_normTmp0V74);kickBall(c,dx,dy,action==='cross'?10.5:7.6,'pass',0);}
  }else{const [dx,dy]=kickDir(c,ax,ay);kickBall(c,dx,dy,r.action.power||9.5,'shot',0);}
  r.action=null;ruleModalState=null;restartStateV17=null;cows.forEach(q=>{q.wait=Math.max(q.wait||0,4);delete q.restartHomeV17;});setState('play');say('pass');
}
const _applyUIStateV17=applyUIState;
applyUIState = function () {
  _applyUIStateV17();
  if (state === 'rule' && restartStateV17) {
    if (screen) setScreen(null);
    if ($('hud')) $('hud').classList.remove('hide');
    if ($('tbtns')) $('tbtns').classList.toggle('hide', !touchUIOn());
    if ($('skipTag')) $('skipTag').classList.add('hide');
    if ($('replayTag')) $('replayTag').classList.add('hide');
    if ($('fps')) $('fps').classList.toggle('hide', !settings.showFps);
  }
};
// Tap anywhere during a restart to skip the slow walk-in; the ball still waits for the player's pass/shot input.
document.addEventListener('pointerdown',function(e){if(state==='rule'&&restartStateV17){if(e.target&&e.target.closest&&e.target.closest('button,[data-a],.tbtn,#hud'))return;restartStateV17.skipWalk=true;}},{passive:true});

// Existing main loop is kept, with one branch added for the live restart phase.


// ================== v19: просторное поле, карьера и музей трофеев ==================
let fieldStageRootV19 = null;
function fieldScaleForRosterV19(size){ return Number(size)===3 ? 1.0 : Number(size)===5 ? 1.55 : Number(size)===11 ? 1.95 : 1.0; }
function applyFieldScaleV19(size){ fieldVisualScale=fieldScaleForRosterV19(size); W=800*fieldVisualScale;H=450*fieldVisualScale;FX=20*fieldVisualScale;FY=10*fieldVisualScale;FW=760*fieldVisualScale;FH=430*fieldVisualScale;GH=150*fieldVisualScale;PSPOT=696*fieldVisualScale;PGX=FX+FW;if(fieldStageRootV19)fieldStageRootV19.scale.setScalar(fieldVisualScale); }
function cbInstallFieldStageV19(){
  if (!fieldStageRootV19) { fieldStageRootV19 = new THREE.Group(); scene.add(fieldStageRootV19); }
  const skip=new Set([ballMesh]);
  cows.forEach(c=>{skip.add(c.g);});
  Array.from(scene.children).forEach(o=>{
    if(o===fieldStageRootV19||skip.has(o)||o.isLight||(o.userData&&(o.userData.fieldDynamic||o.userData.isLightTarget))||o.isPoints||o.isSprite) return;
    fieldStageRootV19.add(o);
  });
  fieldStageRootV19.scale.set(1,1,1);
}
const _buildMatchFieldV19=buildMatch;
buildMatch=function(cfg){applyFieldScaleV19(cfg&&cfg.size);return _buildMatchFieldV19(cfg);};
const _buildStandsFieldV19=buildStands;
buildStands=function(){
  if(standRoot&&fieldStageRootV19&&standRoot.parent===fieldStageRootV19)fieldStageRootV19.remove(standRoot);
  else if(standRoot&&fieldStageRootV19&&standRoot.parent===scene)scene.remove(standRoot);
  const r=_buildStandsFieldV19();
  if(fieldStageRootV19&&standRoot&&standRoot.parent!==fieldStageRootV19)fieldStageRootV19.add(standRoot);
  if(fieldStageRootV19)fieldStageRootV19.scale.setScalar(fieldVisualScale);
  return r;
};
// Country-specific trophies are earned, stored with the profile, and never require a server.
const COUNTRY_CUPS_V19={
  AZE:['Кубок Полумесяца','🌙',0x00a3dd],BRA:['Золотой кубок Карнавала','🌟',0xffdf00],ENG:['Королевский кубок','👑',0xd71920],
  GER:['Стальной кубок','🛡️',0x111111],ESP:['Солнечный кубок','☀️',0xffd43b],FRA:['Триколорный кубок','🔵',0x173f8a],
  ITA:['Кубок лазурного берега','🌊',0x0877b9],ARG:['Серебряный кубок Пампасов','☁️',0x75c9ed],POR:['Кубок Атлантики','🌿',0xc51e32],
  NED:['Оранжевый кубок','🟠',0xf36c21],JPN:['Кубок восходящего солнца','🌅',0x173d8a],CRO:['Кубок шахматной доски','♟️',0xd71920],
  URU:['Кубок небесного берега','🩵',0x70c7ed],MAR:['Кубок Атласа','⭐',0xc1272d],KOR:['Кубок тигриного духа','🐯',0xcd2e3a],USA:['Кубок звёзд','⭐',0x17468a]
};
function trophyDescriptorV19(type,team){
  const cc=team&&team.nation?COUNTRY_CUPS_V19[team.code]:null;
  if(cc)return {name:cc[0],icon:cc[1],color:cc[2],country:team.name,flag:team.flag||'🏳️'};
  const meta=COMPS[type]||{name:'Турнир Cowball',icon:'🏆'};
  return {name:type==='world'?'Кубок чемпионов мира':meta.name,icon:meta.icon||'🏆',color:team&&team.c1||0xffd24a,country:team&&team.nation?team.name:'Cowball',flag:team&&team.flag||'🏆'};
}
function awardCupV19(c){
  if(!c||!c.done||!c.champion||c.champion!==c.my||c.trophyAwarded)return false;
  c.trophyAwarded=true; const winner=teamById(c.champion),d=trophyDescriptorV19(c.type,winner);
  const item={id:'cup_'+Date.now().toString(36)+'_'+Math.floor(_simNext()*1e8).toString(36).slice(0,5),type:c.type,name:d.name,icon:d.icon,color:d.color,country:d.country,flag:d.flag,team:winner?winner.name:'Клуб',date:new Date().toLocaleDateString('ru-RU'),season:settings.career&&c.type==='league'?settings.career.season:null};
  settings.trophyCabinet.unshift(item); settings.trophyCabinet=settings.trophyCabinet.slice(0,100);
  if(!Array.isArray(settings.trophies))settings.trophies=[]; if(!settings.trophies.includes(c.type))settings.trophies.push(c.type);
  save(); return true;
}
const _finishCompV19=finishComp;
finishComp=function(ures){_finishCompV19(ures);if(comp&&comp.done){window.CowballModules?.career?.recordSeasonComplete?.(comp);if(awardCupV19(comp)){if(screen==='hub')renderHub();}}};
const _oldRenderHomeV19=renderHome;
renderHome=function(){_oldRenderHomeV19();renderHomeWinsBarV72();};
const _stepOutroFieldV19 = stepOutro;
stepOutro = function (dt) {
  _stepOutroFieldV19(dt);
  const showPodium = state === 'outro' && outroT >= 340 && outroWinner >= 0 && outroT < 575;
  champPodiumV53.visible = showPodium;
  if (showPodium) {
    const rise = ezs((outroT - 340) / 30);
    champPodiumV53.position.set(0, (rise - 1) * 0.42, 0);
    podiumRimV53.material.color.setHex(sideKit[outroWinner] || 0xb8ff3d);
  }
  const curRound = comp && comp.rounds && comp.rounds[comp.cur];
  const finalCup = !!(showPodium && outroWinner === 0 && matchCfg && matchCfg.comp && matchCfg.ko && curRound && roundStage(curRound) === 'final');
  trophyPropV19.visible = finalCup;
  if (finalCup) {
    trophyPropV19.position.set(0, 0.44, 0);
    trophyPropV19.rotation.y = Math.sin(clock * 0.025) * 0.14;
    const win = sideTeam[0];
    cupBaseV19.material.color.setHex(win.c1 || 0xffd24a);
    cupBadgeV19.material.color.setHex(win.c2 || 0xffffff);
  }
};

// Golden 3D trophy used during a cup final celebration.
const trophyPropV19 = new THREE.Group();
trophyPropV19.name = 'CowballCupPresentation';
trophyPropV19.userData.fieldDynamic = true;
const trophyGoldV19 = new THREE.MeshLambertMaterial({ color: 0xffd34d });
const trophyDarkV19 = new THREE.MeshLambertMaterial({ color: 0x8a6219 });
const cupBaseV19 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.17, 10), trophyDarkV19);
cupBaseV19.position.y = 0.12;
trophyPropV19.add(cupBaseV19);
const cupStemV19 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.48, 10), trophyGoldV19);
cupStemV19.position.y = 0.42;
trophyPropV19.add(cupStemV19);
const cupBowlV19 = new THREE.Mesh(
  new THREE.LatheGeometry([
    new THREE.Vector2(0, 0.56), new THREE.Vector2(0.22, 0.56), new THREE.Vector2(0.34, 0.68),
    new THREE.Vector2(0.43, 0.98), new THREE.Vector2(0.4, 1.12), new THREE.Vector2(0.28, 1.06),
    new THREE.Vector2(0.24, 0.82), new THREE.Vector2(0.13, 0.72), new THREE.Vector2(0, 0.72)
  ], 20),
  trophyGoldV19
);
trophyPropV19.add(cupBowlV19);
[-1, 1].forEach(side => {
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 18), trophyGoldV19);
  h.position.set(side * 0.39, 0.86, 0);
  h.rotation.y = side * 0.16;
  trophyPropV19.add(h);
});
const cupBadgeV19 = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 8), trophyDarkV19);
cupBadgeV19.position.set(0, 0.82, 0.405);
cupBadgeV19.rotation.x = Math.PI / 2;
trophyPropV19.add(cupBadgeV19);
trophyPropV19.visible = false;
scene.add(trophyPropV19);

function renderTrophyCardV98(icon, title, sub, col, unlocked) {
  return `<div class="cbFeatureCard cbTrophyCard ${unlocked ? 'unlocked' : 'locked'}" style="--trophy-col:${hex(col)}">
    <div class="cbTrophyStage">
      <div class="cbTrophyAura"></div>
      <div class="cbTrophyCup">${icon}</div>
      <div class="cbTrophyPedestal"></div>
    </div>
    <b>${cbEsc(title)}</b>
    <div class="cbFeatureStat">${sub}</div>
  </div>`;
}

function trophyCabinetBodyV19() {
  const won = settings.trophyCabinet || [];
  const cards = won.map(t => renderTrophyCardV98(
    t.icon || '🏆',
    t.name || 'Кубок Cowball',
    `${cbEsc(t.team || 'Чемпион')} · ${cbEsc(t.date || '')}${t.country ? '<br>' + cbEsc(t.country) : ''}`,
    Number(t.color) || 0xffd24a,
    true
  )).join('');
  const nations = TEAMS.filter(t => t.nation).map(t => {
    const d = trophyDescriptorV19('world', t);
    const got = won.some(w => w.type === 'world' && w.team === t.name && /Кубок|кубок/.test(w.name || ''));
    return renderTrophyCardV98(
      `${d.icon} ${t.flag || '🏳️'}`,
      d.name,
      got ? '✅ Получен' : '🔒 Выиграй чемпионат мира за ' + cbEsc(t.name),
      d.color,
      got
    );
  }).join('');
  const emptyCard = renderTrophyCardV98(
    '🏆',
    'Зал трофеев ждёт победителя',
    'Выиграй кубок или турнир, чтобы открыть первую награду.',
    0xffd24a,
    true
  );
  return `
    <div class="cbFeatureStat">Трофеи сохраняются в этом браузере и не пропадают при закрытии игры.</div>
    <h3>Твои награды (${won.length})</h3>
    <div class="cbFeatureGrid">${cards || emptyCard}</div>
    <h3>Национальные трофеи</h3>
    <div class="cbFeatureGrid">${nations}</div>
    <button class="mi" data-a="featureClose">Закрыть</button>
  `;
}

ACT.trophies = function () { cbOpenModal('trophies', 'Зал трофеев', trophyCabinetBodyV19()); };

/* Career modal & season recording delegated to /src/modules/career.ts */
['simround', 'simrest'].forEach(actKey => {
  const prev = ACT[actKey];
  ACT[actKey] = function () {
    prev();
    if (comp && comp.done) {
      window.CowballModules?.career?.recordSeasonComplete?.(comp);
      if (awardCupV19(comp)) renderHub();
    }
  };
});

// Arms visibility synced inside final syncScene hook without per-frame string allocations.
let _lastArmsStateV61 = '', _lastArmsScorerV61 = -9, _lastArmsGreetV61 = -1, _lastArmsWinnerV61 = -9, _lastArmsLenV61 = -1;

// Translate newly generated modals and rerender them using the active locale.
const _cbOpenModalV20 = cbOpenModal;
cbOpenModal = function (id, title, body) {
  const out = _cbOpenModalV20(id, utxT(title), body);
  const el = $('cbFeatureModal');
  if (el) utxTranslateDOM(el);
  return out;
};
if (fieldStageRootV19) fieldStageRootV19.scale.setScalar(fieldVisualScale);

// ===== Cowball v21: fullscreen, avatar, photo mode, achievements, radar, tutorial, split touch =====
const v21perf = SET_TABS.find(t => t.id === 'performance');
if (v21perf) v21perf.items.unshift({ k: 'minimapV21', label: 'Мини-карта и радар', opts: onoff });
const v21ctl = SET_TABS.find(t => t.id === 'ctl');
if (v21ctl) {
  v21ctl.items.unshift(
    { k: 'oneButtonV21', label: 'Управление одной кнопкой', opts: onoff },
    { k: 'localTouchV21', label: 'Раздельное сенсорное управление вдвоём', opts: onoff }
  );
}
const v21access = SET_TABS.find(t => t.id === 'accessibility');
if (v21access && !v21access.items.some(x => x.k === 'commentaryVoiceV21')) {
  v21access.items.push({ k: 'commentaryVoiceV21', label: 'Голосовой комментатор', opts: onoff });
}

const v21style = document.createElement('style');
v21style.textContent = `#v21FullWrap{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));z-index:1200;display:flex;flex-direction:column;align-items:flex-end;gap:5px;pointer-events:none}#v21Full{pointer-events:auto;min-width:42px;min-height:42px;padding:7px 11px;border:1px solid rgba(255,255,255,.14);border-radius:10px;background:#181b22;color:#f8fafc;font:700 16px var(--f);box-shadow:0 6px 18px rgba(0,0,0,.45)}#v21HomeHint{display:none;max-width:210px;background:#181b22;border:1px solid rgba(255,255,255,.14);padding:6px 9px;border-radius:8px;font-size:11px;line-height:1.25;pointer-events:none;text-align:right}#v21Radar{position:fixed;z-index:5;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:clamp(116px,18vw,180px);height:auto;aspect-ratio:16/9;top:calc(max(10px,env(safe-area-inset-top)) + 62px);bottom:auto;border:1px solid rgba(255,255,255,.28);border-radius:8px;background:#111318e6;opacity:.88;pointer-events:none;display:none}#v21Controls{position:fixed;inset:0;z-index:65;pointer-events:none;display:none}#v21Controls .v21side{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));width:48%;display:flex;gap:5px;pointer-events:none}#v21Controls .v21side.left{left:max(8px,env(safe-area-inset-left));justify-content:flex-start}#v21Controls .v21side.right{right:max(8px,env(safe-area-inset-right));justify-content:flex-end}#v21Controls .v21action{pointer-events:auto;touch-action:none;min-width:clamp(40px,8vw,60px);min-height:clamp(42px,8vw,60px);border-radius:50%;border:1px solid rgba(255,255,255,.35);background:#181b22e0;color:white;font:800 clamp(10px,2vw,14px) var(--f);box-shadow:0 4px 12px rgba(0,0,0,.45)}#v21Joy{position:fixed;z-index:64;width:110px;height:110px;margin:-55px 0 0 -55px;border:2px solid rgba(255,255,255,.35);border-radius:50%;background:rgba(24,27,34,.35);display:none;pointer-events:none}#v21Joy:after{content:'';position:absolute;width:40px;height:40px;left:33px;top:33px;border-radius:50%;background:rgba(34,197,94,.7)}html[data-access=large] #v21Full{font-size:19px;min-height:52px}@media(orientation:landscape) and (max-height:500px){#v21Controls .v21side{bottom:5px}#v21Controls .v21action{min-width:38px;min-height:38px}}`;
document.head.appendChild(v21style);
const v21wrap = document.createElement('div');
v21wrap.id = 'v21FullWrap';
v21wrap.innerHTML = '<button id="v21Full" aria-label="На весь экран">⛶</button><div id="v21HomeHint" aria-hidden="true"></div>';
document.body.appendChild(v21wrap);
const v21radar = document.createElement('canvas');
v21radar.id = 'v21Radar';
v21radar.width = 320;
v21radar.height = 180;
document.body.appendChild(v21radar);
const v21controls = document.createElement('div');
v21controls.id = 'v21Controls';
v21controls.innerHTML = '<div class="v21side left"><button class="v21action" data-v21action="left-switch">СМЕНА</button><button class="v21action" data-v21action="left-pass">ПАС</button><button class="v21action" data-v21action="left-kick">УДАР</button><button class="v21action" data-v21action="left-sprint">РЫВОК</button></div><div class="v21side right"><button class="v21action" data-v21action="right-sprint">РЫВОК</button><button class="v21action" data-v21action="right-kick">УДАР</button><button class="v21action" data-v21action="right-pass">ПАС</button><button class="v21action" data-v21action="right-switch">СМЕНА</button></div>';
document.body.appendChild(v21controls);
const v21joy = document.createElement('div');
v21joy.id = 'v21Joy';
document.body.appendChild(v21joy);

let v21Fullscreen = false;
const v21JoyState = {
  left: { id: null, x: 0, y: 0, ox: 0, oy: 0 },
  right: { id: null, x: 0, y: 0, ox: 0, oy: 0 }
};
const v21TouchActions = { left: {}, right: {} };
let v21PhotoDrag = null, v21TutPage = 0, v21RadarLast = 0, v21AvatarCow = null;

const v21FsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const v21FsApi = () => !!(
  document.fullscreenEnabled || document.webkitFullscreenEnabled ||
  document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen
);

function v21Resize() {
  try {
    resizeGL();
    if (typeof applyRes === 'function') applyRes();
  } catch (e) { window.__cbLog && window.__cbLog(e); }
}

function v21FsState() {
  v21Fullscreen = !!v21FsEl();
  const btn = $('v21Full');
  if (btn) {
    btn.textContent = v21Fullscreen ? '⤢' : '⛶';
    btn.title = v21Fullscreen ? 'Выйти из полного экрана' : 'На весь экран';
  }
  setTimeout(v21Resize, 100);
}

function v21FullscreenToggle() {
  const root = document.documentElement;
  try {
    let result;
    if (v21FsEl()) {
      result = (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    } else {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!req) { const h = $('v21HomeHint'); if (h) h.style.display = 'none'; return; }
      result = req.call(root);
      if (window.screen?.orientation?.lock) {
        try { window.screen.orientation.lock('landscape').catch(() => {}); } catch (e) { window.__cbLog && window.__cbLog(e); }
      }
    }
    if (result?.catch) result.catch(() => { const h = $('v21HomeHint'); if (h) h.style.display = 'none'; });
    setTimeout(v21FsState, 120);
  } catch (_) {
    const h = $('v21HomeHint'); if (h) h.style.display = 'none';
  }
}

const _v21FullBtn = $('v21Full');
if (_v21FullBtn) _v21FullBtn.addEventListener('click', v21FullscreenToggle);
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, v21FsState));
window.addEventListener('resize', () => { v21Resize(); v21FsState(); });
if (!v21FsApi()) {
  if (_v21FullBtn) _v21FullBtn.style.display = 'none';
  const hh = $('v21HomeHint');
  if (hh) { hh.style.display = 'none'; hh.textContent = 'На iPhone/iPad Safari полного экрана для страницы нет. Добавьте игру на экран «Домой».'; }
}

const _v21UiCache = {};
function _v21SetCachedFlag(key, val, apply) {
  if (_v21UiCache[key] !== val) {
    _v21UiCache[key] = val;
    apply(val);
  }
}

function v21SetControlVisibility() {
  const restartActive = state === 'rule' && !!restartStateV17 && !!ruleModalState;
  const gameplayState = ['ready', 'play', 'goal', 'pens'].includes(state);
  const touchOn = touchUIOn();
  const active = !!(settings.localTouchV21 && matchCfg && matchCfg.versus && (gameplayState || restartActive) && !(state === 'ready' && introFull) && touchOn);
  const legacyControlsAllowed = touchOn && (gameplayState || restartActive) && !(state === 'ready' && introFull);
  const simplified = !!(settings.oneButtonV21 && matchCfg && !matchCfg.versus && touchOn && ['ready', 'play', 'goal'].includes(state));
  const radarOn = !!(settings.minimapV21 && !settings.powerSave && (['play', 'goal'].includes(state) || (state === 'ready' && !introFull)));
  const overlayScreen = !!(screen && screen !== 'pause');
  const fsVisible = state === 'menu' ? screen === 'home' : (!overlayScreen && (['ready', 'play', 'goal', 'replay', 'paused', 'end', 'outro', 'pens'].includes(state) || restartActive));
  const fsRight = state === 'menu' ? 'max(12px,env(safe-area-inset-right))' : 'max(68px,env(safe-area-inset-right))';
  _v21SetCachedFlag('active', active, v => { v21controls.style.display = v ? 'block' : 'none'; });
  const hideTbtns = active || !legacyControlsAllowed;
  _v21SetCachedFlag('hideTbtns', hideTbtns, v => { const tb = $('tbtns'); if (tb) tb.classList.toggle('hide', v); });
  _v21SetCachedFlag('simplified', simplified, v => {
    ['bPass', 'bSprint', 'bSwitch', 'bCross'].forEach(id => { const el = $(id); if (el) el.style.display = v ? 'none' : ''; });
    if (v && $('jbase')) $('jbase').style.display = 'none';
  });
  _v21SetCachedFlag('radarOn', radarOn, v => { v21radar.style.display = v ? 'block' : 'none'; });
  const hideMh = state !== 'play';
  _v21SetCachedFlag('hideMateHint', hideMh, v => { const mh = _uiElV57('mateHintV56'); if (mh && v) mh.classList.add('hide'); });
  _v21SetCachedFlag('fsVisible', fsVisible, v => { v21wrap.style.display = v ? 'flex' : 'none'; });
  _v21SetCachedFlag('fsRight', fsRight, v => { v21wrap.style.right = v; });
}

const _radarWpV57 = new THREE.Vector3();
let _radarBgV63 = null, _radarBgW63 = 0, _radarBgH63 = 0;
function v21DrawRadar(now) {
  if (now - v21RadarLast < 75) return;
  v21RadarLast = now;
  if (!_v21UiCache.radarOn || !v21radar.getContext) {
    if (!_v21UiCache.hideMateHint) {
      _v21UiCache.hideMateHint = true;
      const mh = _uiElV57('mateHintV56');
      if (mh) mh.classList.add('hide');
    }
    return;
  }
  const c = v21radar.getContext('2d');
  if (!c) return;
  const w = v21radar.width, h = v21radar.height;
  if (!_radarBgV63 || _radarBgW63 !== w || _radarBgH63 !== h) {
    _radarBgW63 = w; _radarBgH63 = h;
    _radarBgV63 = document.createElement('canvas');
    _radarBgV63.width = w; _radarBgV63.height = h;
    const bg = _radarBgV63.getContext('2d');
    bg.fillStyle = 'rgba(15,52,33,.92)'; bg.fillRect(0, 0, w, h);
    bg.strokeStyle = '#ffffff99'; bg.lineWidth = 1.8; bg.strokeRect(7, 7, w - 14, h - 14);
    const bw = (w - 14) * 0.16, bh = (h - 14) * 0.48;
    bg.strokeRect(7, h / 2 - bh / 2, bw, bh);
    bg.strokeRect(w - 7 - bw, h / 2 - bh / 2, bw, bh);
    bg.beginPath(); bg.moveTo(w / 2, 7); bg.lineTo(w / 2, h - 7); bg.stroke();
    bg.beginPath(); bg.arc(w / 2, h / 2, h * 0.17, 0, Math.PI * 2); bg.stroke();
  }
  c.clearRect(0, 0, w, h);
  c.drawImage(_radarBgV63, 0, 0);
  const px = x => 7 + clamp((x - FX) / Math.max(1, FW), 0, 1) * (w - 14);
  const py = y => 7 + clamp((y - FY) / Math.max(1, FH), 0, 1) * (h - 14);
  const cb = (x, y, col, r) => { c.fillStyle = col; c.beginPath(); c.arc(px(x), py(y), r, 0, Math.PI * 2); c.fill(); };
  const activeCow = players && players[0] && players[0].cow;
  let passMate = null, openMate = null, bestPassDistSq = Infinity, bestOpenScore = -Infinity;
  const col0 = settings.accessProfile === 'colorblind' ? '#56b4e9' : '#39b7ff';
  const col1 = settings.accessProfile === 'colorblind' ? '#e69f00' : '#ff9b37';
  if (cows && cows.length) {
    for (let i = 0; i < cows.length; i++) {
      const q = cows[i];
      if (!q.g || !q.g.visible || q.dismissed) continue;
      if (q.team === 0 && q !== activeCow && q.role !== 'gk') {
        const dx = q.x - ball.x, dy = q.y - ball.y, dsq = dx * dx + dy * dy;
        if (dsq < bestPassDistSq) { bestPassDistSq = dsq; passMate = q; }
        const oScore = q.x - Math.sqrt(dsq) * 0.25;
        if (oScore > bestOpenScore) { bestOpenScore = oScore; openMate = q; }
      }
    }
    if (!openMate) openMate = passMate;
    for (let i = 0; i < cows.length; i++) {
      const q = cows[i];
      if (!q.g || !q.g.visible || q.dismissed) continue;
      cb(q.x, q.y, q.team === 0 ? col0 : col1, q === activeCow ? 4.5 : 3.5);
      if (q === activeCow) { c.strokeStyle = '#22c55e'; c.lineWidth = 2; c.beginPath(); c.arc(px(q.x), py(q.y), 7.5, 0, Math.PI * 2); c.stroke(); }
      else if (q === passMate) { c.strokeStyle = '#f6ff69'; c.lineWidth = 1.8; c.beginPath(); c.arc(px(q.x), py(q.y), 6.5, 0, Math.PI * 2); c.stroke(); }
    }
  }
  cb(ball.x, ball.y, '#ffffff', 4.5);
  let mh = _uiElV57('mateHintV56');
  if (!mh) { mh = document.createElement('div'); mh.id = 'mateHintV56'; mh.className = 'hide'; document.body.appendChild(mh); }
  if (state === 'play' && openMate && activeCow && ball.carrier === activeCow && camera) {
    const wp = _radarWpV57.set(wx(openMate.x), 1.2, wz(openMate.y)).project(camera);
    if (Math.abs(wp.x) > 0.96 || Math.abs(wp.y) > 0.94 || wp.z > 1) {
      const dir = wp.x >= 0 ? '→' : '←';
      mh.textContent = `${dir} Партнёр #${openMate.num || ''} открыт`;
      mh.classList.remove('hide');
      _v21UiCache.hideMateHint = false;
    } else if (!_v21UiCache.hideMateHint) {
      mh.classList.add('hide');
      _v21UiCache.hideMateHint = true;
    }
  } else if (!_v21UiCache.hideMateHint) {
    mh.classList.add('hide');
    _v21UiCache.hideMateHint = true;
  }
}

function v21SafeProfile() {
  const d = DEF.playerProfileV21 || {};
  if (!settings.playerProfileV21 || typeof settings.playerProfileV21 !== 'object') {
    settings.playerProfileV21 = Object.assign({}, d);
  }
  return settings.playerProfileV21;
}

let _v21AvatarCacheV61 = null, _v21AvatarCacheKeyV61 = '';
function v21ApplyAvatar(force) {
  if (!v21AvatarCow || v21AvatarCow.dismissed || !cows.includes(v21AvatarCow)) {
    v21AvatarCow = cows.find(q => q.team === 0 && q.role !== 'gk' && !q.dismissed) || null;
  }
  const c = v21AvatarCow;
  if (!c || !c.g) return;
  const a = v21SafeProfile();
  const key = `${a.coat}|${a.customCoat ? 1 : 0}|${a.scarf}|${a.scarfOn ? 1 : 0}|${a.number || 10}|${a.surname || ''}`;
  if (!force && _v21AvatarCacheV61 === c && c._v21AvatarKey === key) return;
  _v21AvatarCacheV61 = c;
  _v21AvatarCacheKeyV61 = key;
  if (force) c._skinKeyV54 = '';
  applyCowSkinV54(c, a);
  c._v21AvatarKey = key;
}

const V21_CELEBRATIONS = ['Прыжок', 'Вращение', 'Танец', 'Поклон', 'Указать на трибуны', 'Скольжение на коленях', 'Поднять руки', 'Командный жест'];
function v21ProfileEditor() {
  const a = v21SafeProfile();
  const celebOpts = V21_CELEBRATIONS.map((n, i) => `<option value="${i}" ${+a.celebration === i ? 'selected' : ''}>${n}</option>`).join('');
  cbOpenModal('playerProfileV21', 'Редактор внешности', `
    <div class="cbFeatureGrid">
      <div class="cbFeatureCard"><label>Цвет меха</label><input id="v21Coat" type="color" value="${a.coat}"></div>
      <div class="cbFeatureCard"><label>Цвет шарфа</label><input id="v21Scarf" type="color" value="${a.scarf}"></div>
    </div>
    <label>Номер игрока</label><input id="v21Number" type="number" min="1" max="99" value="${a.number}">
    <label>Фамилия</label><input id="v21Surname" type="text" maxlength="12" value="${cbEsc(a.surname)}">
    <label>Любимое празднование</label><select id="v21Celebration">${celebOpts}</select>
    <label><input id="v21ScarfOn" type="checkbox" ${a.scarfOn ? 'checked' : ''}> Шарф</label>
    <button class="mi pri" data-a="v21ProfileSave">Сохранить внешний вид</button>
    <p class="cbFeatureStat">Внешность применяется к управляемой корове и сохраняется на этом устройстве.</p>
  `);
}

const v21Achievements = [
  { id: 'match1', name: 'Первый матч', desc: 'Заверши первый матч', icon: '⚽', ok: () => settings.played >= 1 },
  { id: 'win1', name: 'Первая победа', desc: 'Выиграй матч', icon: '🥇', ok: () => settings.wins >= 1 },
  { id: 'goals10', name: 'Бомбардир', desc: 'Забей 10 голов', icon: '🎯', ok: () => settings.goals >= 10 },
  { id: 'wins5', name: 'Серия побед', desc: 'Добейся 5 побед', icon: '🔥', ok: () => settings.wins >= 5 },
  { id: 'cup1', name: 'Обладатель кубка', desc: 'Выиграй турнирный трофей', icon: '🏆', ok: () => Array.isArray(settings.trophyCabinet) && settings.trophyCabinet.length > 0 }
];

function v21UnlockAchievements() {
  const arr = settings.achievementsV21 || (settings.achievementsV21 = []);
  let changed = false;
  v21Achievements.forEach(a => {
    if (a.ok() && !arr.includes(a.id)) { arr.push(a.id); changed = true; }
  });
  if (changed) save();
}

function v21AchievementsModal() {
  v21UnlockAchievements();
  const unlock = settings.achievementsV21 || [];
  const cards = v21Achievements.map(a => {
    const done = unlock.includes(a.id);
    return `<div class="cbFeatureCard" style="opacity:${done ? 1 : 0.45}">
      <div style="font-size:32px">${a.icon}</div>
      <b>${a.name}</b>
      <div class="cbFeatureStat">${a.desc}</div>
      <small>${done ? '✅ Открыто' : '🔒 Не открыто'}</small>
    </div>`;
  }).join('');
  cbOpenModal('achievementsV21', 'Достижения', `
    <p class="cbFeatureStat">Значки открываются автоматически и сохраняются вместе с прогрессом.</p>
    <div class="cbFeatureGrid">${cards}</div>
    <h3>Трофеи (${(settings.trophyCabinet || []).length})</h3>
    <button class="mi pri" data-a="trophies">Открыть полку трофеев</button>
    <button class="mi" data-a="featureClose">Закрыть</button>
  `);
}

function v21RecordsModal() {
  const rows = settings.localRecords || [];
  const totalGoals = rows.reduce((n, r) => n + (+r.goals || 0), 0);
  const bestScore = rows.length ? Math.max(0, ...rows.map(r => (r.score ? +r.score[0] || 0 : 0))) : 0;
  const list = rows.slice(0, 25).map(r => `
    <div class="cbFeatureCard">
      <b>${cbEsc(r.a || 'Команда')} ${(r.score && r.score[0]) || 0} : ${(r.score && r.score[1]) || 0} ${cbEsc(r.b || 'Соперник')}</b>
      <div class="cbFeatureStat">${cbEsc(r.date || '')} · ${cbEsc(r.mode || 'Матч')}</div>
    </div>
  `).join('');
  cbOpenModal('recordsV21', 'Локальные рекорды', `
    <div class="cbFeatureGrid">
      <div class="cbFeatureCard"><b>Матчи</b><div style="font-size:24px">${rows.length}</div></div>
      <div class="cbFeatureCard"><b>Голы</b><div style="font-size:24px">${totalGoals}</div></div>
      <div class="cbFeatureCard"><b>Лучший счёт</b><div style="font-size:24px">${bestScore}</div></div>
    </div>
    ${list || '<p class="cbFeatureStat">Сыграй матч, чтобы начать историю.</p>'}
    <button class="mi" data-a="featureClose">Закрыть</button>
  `);
}

const V21_TUTORIAL_PAGES = [
  ['Движение', 'Веди стиком на своей стороне экрана или используй WASD. Стрелки работают для второго игрока.'],
  ['Удар и пас', '«УДАР» завершает атаку, «ПАС» отдаёт мяч партнёру. Удерживай рывок только когда нужно ускориться.'],
  ['Защита', 'Кнопка «СМЕНА» переключает управляемую корову. Двигайся к сопернику и перекрывай направление передачи.'],
  ['Сохраняй прогресс', 'Карьера, рекорды, внешний вид и трофеи сохраняются локально в браузере.']
];
function v21OpenTutorial() { v21TutPage = 0; v21TutorialRender(); }
function v21TutorialRender() {
  const p = V21_TUTORIAL_PAGES[v21TutPage];
  const isLast = v21TutPage === V21_TUTORIAL_PAGES.length - 1;
  cbOpenModal('tutorialV21', `Обучение · ${v21TutPage + 1}/${V21_TUTORIAL_PAGES.length}`, `
    <p>${p[0]}</p>
    <p class="cbFeatureStat">${p[1]}</p>
    <div class="cbFeatureGrid">
      <button class="mi" data-a="v21TutPrev" ${v21TutPage === 0 ? 'disabled' : ''}>Назад</button>
      <button class="mi pri" data-a="v21TutNext">${isLast ? 'Завершить' : 'Далее'}</button>
    </div>
  `);
}

const V21_SPEECH_LANG = { ru: 'ru-RU', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', tr: 'tr-TR', az: 'az-AZ' };
let v21LastSpoken = 0;
const v21OldSay = say;
say = function (key, force) {
  const r = v21OldSay(key, force);
  try {
    if (!settings.commentaryVoiceV21 || !settings.comment || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return r;
    const now = Date.now();
    if (!force && now - v21LastSpoken < 5500) return r;
    const phrase = String(($('commentary') && $('commentary').textContent) || '').trim();
    if (!phrase) return r;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(phrase);
    u.lang = V21_SPEECH_LANG[settings.lang] || 'ru-RU';
    u.rate = 0.96;
    u.pitch = 0.9;
    u.volume = clamp((settings.vMaster || 80) / 100, 0, 1);
    window.speechSynthesis.speak(u);
    v21LastSpoken = now;
  } catch (e) { window.__cbLog && window.__cbLog(e); }
  return r;
};

const v21OldSettingChanged = onSettingChanged;
onSettingChanged = function (k) {
  v21OldSettingChanged(k);
  if (k === 'commentaryVoiceV21' && !settings.commentaryVoiceV21 && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (e) { window.__cbLog && window.__cbLog(e); }
  }
  if (k === 'accessProfile') cbApplyAccess();
  if (k === 'touchUI' || k === 'localTouchV21') v21SetControlVisibility();
};

Object.assign(ACT, {
  v21Profile() { v21ProfileEditor(); },
  v21ProfileSave() {
    const n = $('v21Number'), s = $('v21Surname'), co = $('v21Coat'), sc = $('v21Scarf'), ce = $('v21Celebration');
    const nextCoat = (co && co.value) || '#d8dce2';
    const customCoat = nextCoat.toLowerCase() !== String(DEF.playerProfileV21.coat).toLowerCase();
    settings.playerProfileV21 = {
      coat: nextCoat,
      customCoat,
      scarf: (sc && sc.value) || '#22c55e',
      scarfOn: !!$('v21ScarfOn')?.checked,
      horns: !!$('v21Horns')?.checked,
      number: clamp(+(n && n.value) || 10, 1, 99),
      surname: String((s && s.value) || 'PLAYER').trim().slice(0, 12) || 'PLAYER',
      celebration: clamp(+(ce && ce.value) || 0, 0, 7)
    };
    save();
    v21ApplyAvatar(true);
    cbCloseModal();
  },
  v21Achievements() { v21AchievementsModal(); },
  v21Records() { v21RecordsModal(); },
  v21Photo() { cbOpenPhoto('photo'); },
  v21Tutorial() { v21OpenTutorial(); },
  v21TutPrev() { v21TutPage = Math.max(0, v21TutPage - 1); v21TutorialRender(); },
  v21TutNext() {
    if (v21TutPage >= V21_TUTORIAL_PAGES.length - 1) { settings.tutDone = true; save(); cbCloseModal(); return; }
    v21TutPage++;
    v21TutorialRender();
  },
  v21LocalVersus() { settings.localTouchV21 = true; save(); openTeams('versus'); },
  v21DisableLocal() { settings.localTouchV21 = false; save(); v21SetControlVisibility(); }
});

// Keep the player's chosen celebration for team 0.
const v21OldGoal = goal;
goal = function (team) {
  v21OldGoal(team);
  const a = v21SafeProfile();
  if (team === 0 && celeb) celeb.celebrationV15 = clamp(+a.celebration || 0, 0, 7);
};

// Single-button assist and split local two-player touch input.
const v21OldGather = gather;
gather = function (p) {
  const o = v21OldGather(p);
  if (settings.oneButtonV21 && p && p.id === 1 && state === 'play' && !(matchCfg && matchCfg.versus)) {
    const c = p.cow || cows.find(q => q.team === 0 && q.role !== 'gk');
    if (c) {
      const hasPoss = ball.carrier && ball.carrier.team === 0;
      const tx = hasPoss ? FX + FW - 8 : ball.x;
      const ty = hasPoss ? H / 2 : ball.y;
      const dx = tx - c.x, dy = ty - c.y, m = Math.hypot(dx, dy) || 1;
      o.x = dx / m;
      o.y = dy / m;
    }
    o.pass = o.cross = o.sw = false;
  }
  const splitActive = settings.localTouchV21 && matchCfg && matchCfg.versus &&
    (['play', 'ready', 'goal', 'pens'].includes(state) || (state === 'rule' && !!restartStateV17 && !!ruleModalState));
  if (splitActive) {
    const side = p.id === 1 ? 'left' : 'right';
    const v = v21JoyState[side], a = v21TouchActions[side];
    if (v.id !== null) { o.x = v.x; o.y = v.y; }
    if (a.kick) o.kick = true;
    if (a.pass) o.pass = true;
    if (a.sprint) o.sprint = true;
    if (a.switch) o.sw = true;
  }
  return o;
};

// Drag-orbit camera in photo mode.
document.addEventListener('pointerdown', e => {
  if (!photoModeState.active || e.target.closest('input,button,select') || !e.target.closest('#cbFeatureModal')) return;
  v21PhotoDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
document.addEventListener('pointermove', e => {
  if (!v21PhotoDrag || e.pointerId !== v21PhotoDrag.id) return;
  const dx = e.clientX - v21PhotoDrag.x, dy = e.clientY - v21PhotoDrag.y;
  photoModeState.angle = (photoModeState.angle + dx * 0.45 + 360) % 360;
  photoModeState.height = clamp(photoModeState.height - dy * 0.035, 2, 22);
  v21PhotoDrag.x = e.clientX;
  v21PhotoDrag.y = e.clientY;
  const el = $('cbAngleVal'); if (el) el.textContent = Math.round(photoModeState.angle) + '°';
  const h = $('cbHeightVal'); if (h) h.textContent = photoModeState.height.toFixed(1);
});
document.addEventListener('pointerup', e => {
  if (v21PhotoDrag && e.pointerId === v21PhotoDrag.id) v21PhotoDrag = null;
});

// Two local touch sticks/actions (capturing background touches only).
document.addEventListener('pointerdown', e => {
  if (!(settings.localTouchV21 && matchCfg && matchCfg.versus && touchUIOn() && ['play', 'ready', 'goal'].includes(state))) return;
  if (e.target.closest('.v21action,[data-a],input,button')) return;
  const side = e.clientX < innerWidth / 2 ? 'left' : 'right';
  const v = v21JoyState[side];
  if (v.id !== null) return;
  v.id = e.pointerId; v.ox = e.clientX; v.oy = e.clientY; v.x = v.y = 0;
  v21joy.style.display = 'block';
  v21joy.style.left = e.clientX + 'px';
  v21joy.style.top = e.clientY + 'px';
  e.preventDefault(); e.stopPropagation();
}, true);
document.addEventListener('pointermove', e => {
  for (const side of ['left', 'right']) {
    const v = v21JoyState[side];
    if (v.id !== e.pointerId) continue;
    let dx = e.clientX - v.ox, dy = e.clientY - v.oy;
    const m = Math.hypot(dx, dy), R = 52;
    if (m > R) { dx = (dx / m) * R; dy = (dy / m) * R; }
    v.x = clamp(dx / R, -1, 1);
    v.y = clamp(dy / R, -1, 1);
    v21joy.style.left = v.ox + 'px';
    v21joy.style.top = v.oy + 'px';
    e.preventDefault(); e.stopPropagation();
  }
}, true);
function v21ReleasePointer(e) {
  for (const side of ['left', 'right']) {
    const v = v21JoyState[side];
    if (v.id === e.pointerId) { v.id = null; v.x = v.y = 0; v21joy.style.display = 'none'; }
  }
}
document.addEventListener('pointerup', v21ReleasePointer, true);
document.addEventListener('pointercancel', v21ReleasePointer, true);

v21controls.querySelectorAll('.v21action').forEach(b => {
  const [side, key] = b.dataset.v21action.split('-');
  const down = e => {
    e.preventDefault();
    v21TouchActions[side][key] = true;
    try { b.setPointerCapture(e.pointerId); } catch (err) { window.__cbLog && window.__cbLog(err); }
  };
  const up = () => { v21TouchActions[side][key] = false; };
  b.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, up));
});

const v21OldApplyUI = applyUIState;
applyUIState = function () { v21OldApplyUI(); v21SetControlVisibility(); };
const v21OldFinish = finishMatchNow;
finishMatchNow = function () { const r = v21OldFinish(); v21UnlockAchievements(); return r; };
const v21OldStartMatch = startMatch;
startMatch = function (cfg) { const r = v21OldStartMatch(cfg); v21AvatarCow = null; return r; };

