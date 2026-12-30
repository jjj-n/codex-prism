/* Codex Prism · GPL-3.0-only · Modified 2026-12-30 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-27 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-27 by stone1524. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-24 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-23 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · 2026-12-14
 * The stage is a sibling of the clipped editor, never part of its editable DOM. */
const petKinds = Object.freeze(['cat','clawd','dragon','whale']);
function petLineup(pet) {
  if (pet.customTeam && pet.lineup.length) return pet.lineup;
  if (pet.group==='solo') return [pet.species];
  if (pet.group==='pair') return [pet.species,pet.species==='clawd'?'cat':'clawd'];
  return [pet.species,...petKinds.filter(k=>k!==pet.species)];
}
function mountMascotCompanion() {
  let stage, anchor, rig, sleepOnIdle, habitat, lastType = 0;
  let placementFrame;
  let previewTimer, releaseTimer, preview, live='idle', station='';
  const species = { cat: 'k', clawd: 'c', whale: 'w', dragon: 'd' };
  const camps = { cat: 'gemini', clawd: 'claude', whale: 'deepseek', dragon: 'gpt' };
  // The animation budget follows scroll activity, but hit testing and
  // opacity follow the active transcript's position, including while idle.
  let transcript=null, column=null;
  const transcriptSize=new ResizeObserver(syncGhost);
  const atBottom=rail=>rail.scrollHeight-rail.clientHeight-rail.scrollTop<=1;
  function syncGhost(){
    if(!stage)return;
    stage.toggleAttribute('data-cp-ghost',!!transcript && transcript.clientHeight>0 && !atBottom(transcript));
  }
  function followTranscript(next){
    const content=next?.firstElementChild || null;
    if(transcript===next && column===content)return;
    transcript?.removeEventListener('scroll',syncGhost);
    transcriptSize.disconnect();
    transcript=next;
    column=content;
    if(transcript){
      transcript.addEventListener('scroll',syncGhost,{passive:true});
      transcriptSize.observe(transcript);
      if(column)transcriptSize.observe(column);
    }
    syncGhost();
  }
  // A queued instruction sits on a composer rail. Once accepted, it can
  // appear as the last user bubble in the live turn. Move only the pet stage.
  let messageRoot, messageTurn, messageAnchor, messageFrame=0, messagesDirty=false;
  let rails=[], bubble=null;
  const watched=new Set();
  const messageSize=new ResizeObserver(schedulePlacement);
  const messageMove=new MutationObserver(schedulePlacement);
  function containsMessage(nodes){
    const marker='[data-composer-rail],[data-user-message-bubble]';
    for(const node of nodes)if(node.nodeType===1 &&
        (node.matches(marker) || (node.firstElementChild && node.querySelector(marker))))return true;
    return false;
  }
  const messageTree=new MutationObserver(changes=>{
    // Check changed subtrees only. Streaming text leaves the cached bubble valid.
    for(const change of changes){
      if(change.type==='attributes' || containsMessage(change.addedNodes) || containsMessage(change.removedNodes)){
        messagesDirty=true;
        schedulePlacement();
        break;
      }
    }
  });
  function schedulePlacement(){
    if(!messageFrame && (messagesDirty || watched.size))messageFrame=requestAnimationFrame(placeAboveMessages);
  }
  function clearPlacement(){
    followTranscript(null);
    cancelAnimationFrame(messageFrame);
    messageFrame=0;messagesDirty=false;
    messageTree.disconnect();
    messageMove.disconnect();
    messageSize.disconnect();
    watched.clear();
    messageRoot=messageTurn=messageAnchor=bubble=null;
    rails=[];
    stage?.style.removeProperty('top');
    stage?.style.removeProperty('visibility');
  }
  function refreshMessages(){
    messagesDirty=false;
    rails=messageRoot.querySelectorAll('[data-composer-rail]:not([data-composer-rail-placement="below"])');
    const prompts=messageTurn?.querySelectorAll('[data-user-message-bubble]');
    bubble=prompts?.[prompts.length-1] || null;
    const next=new Set(rails);
    if(bubble){next.add(messageTurn);next.add(bubble);}
    if(next.size){next.add(messageRoot);next.add(anchor);}
    messageMove.disconnect();
    for(const el of watched)if(!next.has(el)){messageSize.unobserve(el);watched.delete(el);}
    for(const el of next){
      if(!watched.has(el)){messageSize.observe(el);watched.add(el);}
      // A transform can move the turn without delivering a resize.
      messageMove.observe(el,{attributes:true,attributeFilter:['style','class','hidden','inert','aria-hidden']});
    }
  }
  function placeAboveMessages(){
    messageFrame=0;
    if(!stage || !anchor?.isConnected)return;
    if(messagesDirty)refreshMessages();
    if(!rails.length && !bubble){
      stage.style.removeProperty('top');
      stage.style.removeProperty('visibility');
      return;
    }
    const base=anchor.getBoundingClientRect(), zoom=anchor.currentCSSZoom || 1;
    // The 84px stage starts at -75px. Only its lower part contains the
    // pets and their props. Leave 4px above each obstruction, bottom up.
    const home=base.top+9*zoom;
    let bottom=home;
    function avoid(node){
      if(!node.isConnected || inactiveSurface(node) || node.closest('[inert]'))return;
      const rect=node.getBoundingClientRect();
      if(!rect.width || !rect.height || rect.right<=base.left || rect.left>=base.right ||
          rect.top>=bottom || rect.bottom<=bottom-60*zoom)return;
      bottom=rect.top-4*zoom;
    }
    for(let i=rails.length-1;i>=0;i--)avoid(rails[i]);
    if(bubble)avoid(bubble);
    // Keep the rig mounted and the text clear until the stage fits again.
    const height=bottom===home ? 0 : stage.offsetHeight;
    const visibility=height && bottom<height*zoom ? 'hidden' : '';
    const top=visibility || bottom===home ? '' : Math.floor((bottom-base.top)/zoom-height)+'px';
    if(stage.style.top!==top)stage.style.top=top;
    if(stage.style.visibility!==visibility)stage.style.visibility=visibility;
  }
  function followMessages(turn){
    const scope=anchor.closest('[data-codex-composer-root],[data-thread-composer-backdrop],[data-thread-find-composer]') || anchor;
    if(messageAnchor===anchor && messageRoot===scope && messageTurn===turn)return;
    messageTree.disconnect();
    messageAnchor=anchor;messageRoot=scope;messageTurn=turn;
    const options={childList:true,subtree:true,attributeFilter:['data-composer-rail','data-composer-rail-placement','data-user-message-bubble']};
    messageTree.observe(scope,options);
    if(turn)messageTree.observe(turn,options);
    messagesDirty=true;
    schedulePlacement();
  }
  listen(win,'resize',schedulePlacement);
  for(const event of ['transitionend','animationend'])listen(doc,event,ev=>{
    if(watched.has(ev.target))schedulePlacement();
  },{capture:true});
  function release() {
    clearPlacement();
    cancelAnimationFrame(placementFrame);
    clearTimeout(releaseTimer);
    releaseTimer = 0;
    clearTimeout(previewTimer);
    preview=null; live='idle';station='';
    rig?.dispose();
    stage?.remove();
    anchor?.removeAttribute('data-cp-stage-parent');
    stage = anchor = rig = habitat = null;
  }
  function avoidDock() {
    if (!stage) return 0;
    let offset = 0;
    if (de.dataset.codexPrismOpen && !de.dataset.codexPrismDocked) {
      const rect = stage.getBoundingClientRect();
      const covered = Math.min(rect.width - 185,rect.right - (win.innerWidth - config.dockWidth));
      offset = Math.max(0,Math.ceil(covered));
    }
    if (stage.dataset.obstacle !== String(offset)) {
      stage.style.setProperty('--cp-prop-inset', (offset + 18) + 'px');
      stage.dataset.obstacle = String(offset);
      rig?.setState({ popoverRightWidth:offset ? offset + 36 : 0 });
    }
    return offset ? offset + 36 : 0;
  }
  function react(phase, demo=false) {
    const before=stage.dataset.task;
    stage.dataset.task=phase;
    if (phase==='working' && !demo && before==='idle') notify('send');
    if (phase==='done') notify('task-finish',{preview:demo});
    if (phase==='error') notify('task-error');
    if (phase==='stopped') notify('task-stop');
  }
  function previewTask(phase) {
    if (!rig || !moving() || !config.mascot.taskReactions) return false;
    clearTimeout(previewTimer);
    preview=phase;
    rest(idle);
    rig.setState({streaming:phase==='working',streamTier:3,workbench:''});
    notify('activity');
    react(phase,true);
    previewTimer=setTimeout(()=>{
      preview=null;
      if(!rig) return;
      rig.setState({streaming:!!station || live==='working',workbench:station});
      stage.dataset.task=live;
      rest(idle);
    },2600);
    return true;
  }
  let idle=false, scrollMode=null;
  function scrollHold(mode){
    scrollMode=mode;
    if(!rig || stage.getAttribute('data-cp-scroll-hold')===mode)return;
    setAttr(stage,'data-cp-scroll-hold',mode);
    rig.scrollHold(mode);
    if(!mode && bubble)schedulePlacement();
  }
  // The first wheel event still targets the floating pet, outside the
  // transcript's scroll chain. Later events hit the transcript directly.
  function wheelOverPet(event){
    if(scrollMode!=='chat' || !event.cancelable || event.defaultPrevented ||
       event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY)return;
    const rail=event.currentTarget.closest('[data-app-action-timeline-scroll]');
    if(!rail || rail.scrollHeight<=rail.clientHeight)return;
    const unit=event.deltaMode===1 ? parseFloat(getComputedStyle(rail).lineHeight)||16 :
      event.deltaMode===2 ? rail.clientHeight : 1;
    event.preventDefault();
    rail.scrollBy({top:event.deltaY*unit,behavior:'instant'});
  }
  function rest(value) {
    idle=value;
    if (!stage || !rig) return;
    const hold=idle && !preview && live==='idle' && !station;
    if (stage.hasAttribute('data-cp-resting')===hold) return;
    setAttr(stage,'data-cp-resting',hold?'':null);
    rig.rest(hold);
  }
  function attachStage(rail){
    // Preserve the bottom only for readers already following the last turn.
    const pinned=rail?.clientHeight>0 && atBottom(rail);
    anchor.append(stage);
    rig?.resume();
    if(pinned && !atBottom(rail)) rail.scrollTop=rail.scrollHeight;
  }
  function apply(composer, task, activity, demo=false, turn=null) {
    const pet = config.mascot;
    const target = composer?.parentElement;
    if (!config.enabled || !pet.enabled) return release();
    if (!target) {
      if (stage && !releaseTimer) {
        clearPlacement();
        stage.remove();
        anchor?.removeAttribute('data-cp-stage-parent');
        anchor = null;
        rig?.park();
        releaseTimer = setTimeout(release, 500);
      }
      return;
    }
    clearTimeout(releaseTimer);
    releaseTimer = 0;
    if (!stage || sleepOnIdle !== pet.sleepOnIdle) {
      release();
      sleepOnIdle = pet.sleepOnIdle;
      stage = doc.createElement('div');
      stage.id = 'codex-prism-mascot-host';
      stage.className = 'cp-dual-stage';
      stage.addEventListener('wheel',wheelOverPet,{passive:false});
      // Layout reads can commit the left origin before the rig assigns its
      // home transforms. Give the positions one paint before enabling walks.
      stage.setAttribute('data-cp-placing','');
      placementFrame=requestAnimationFrame(()=>{
        placementFrame=requestAnimationFrame(()=>stage.removeAttribute('data-cp-placing'));
      });
    }
    const rail=target.closest('[data-thread-scroll-footer]')?.closest('[data-app-action-timeline-scroll]') || null;
    if (stage.parentElement !== target) {
      // Reuse the rig in either mode, but leave old transcript observers behind.
      if(anchor){
        clearPlacement();
        cancelAnimationFrame(placementFrame);
        stage.removeAttribute('data-cp-placing');
        anchor.removeAttribute('data-cp-stage-parent');
      }
      anchor = target;
      clearTimeout(previewTimer);
      preview = null;
      if (getComputedStyle(anchor).position === 'static') anchor.setAttribute('data-cp-stage-parent', '');
      attachStage(rail);
    }
    followTranscript(rail);
    followMessages(turn);
    const nextTask=moving() && pet.taskReactions ? task : 'idle';
    if (live!==nextTask || !moving() || !pet.taskReactions) {
      clearTimeout(previewTimer); preview=null;
    }
    live=nextTask;
    station=config.petWorkbench && moving() && task==='working' ? (activity||'working') : '';
    setAttr(stage,'data-workbench',station||null);
    setAttr(stage,'data-size',pet.size);
    const lineup=petLineup(pet);
    const roster = { minis:pet.minis };
    for(const kind of lineup)roster[species[kind]]=1;
    const snow=pet.snow && moving();
    if(!snow && stage.hasAttribute('data-snow'))stage.querySelectorAll('.cp-flake').forEach(dot=>dot.remove());
    setAttr(stage,'data-snow',snow?'1':null);
    const state = {
      mascot: mascotRig.encodeMascotSpec(roster), camp: camps[lineup[0]],
      lineup:pet.customTeam ? lineup : [],
      winterPets:pet.winterPets,
      reducedMotion: !moving(), winter: pet.winter, rightReserveWidth: 55, popoverRightWidth:avoidDock(),
      leftReserveWidth: 8, sleepOnIdle, streaming: preview ? preview==='working' : !!station || live==='working', streamTier:3, workbench:preview?'':station,
    };
    if (!rig) {
      rig = mascotRig.mountDualMascotStage(stage, state);
      scrollHold(scrollMode);
    }
    else rig.setState(state);
    rest(idle);
    if (!preview && stage.dataset.task!==live) react(live,demo);
    const next = [pet.habitat, mode(), spectrum()].join(',');
    if (habitat !== next) {
      rig.setHabitatPreview(pet.habitat);
      habitat = next;
    }
  }
  function notify(event, data) {
    if (moving()) rig?.notify(event, data);
  }
  function type(ev) {
    if (!rig || !moving() || ev.isComposing || !ev.target.matches?.(editorSel) || ev.target.parentElement?.closest(composerSel)?.parentElement !== anchor) return;
    const now = performance.now();
    const mark = ev.data?.slice(-1);
    const punctuation = /^[?？!！]$/.test(mark || '');
    if (now - lastType < (config.inputPriority ? 108 : 54) && !punctuation) return;
    lastType = now;
    rig.onUserType(punctuation ? mark : '');
    if (stage.hasAttribute('data-snow') && stage.childElementCount < 26) {
      const rect = doc.getSelection()?.rangeCount && doc.getSelection().getRangeAt(0).getBoundingClientRect();
      const x = rect?.left ? rect.left - anchor.getBoundingClientRect().left : 30;
      const right=stage.clientWidth-10;
      for (let i = 0; i < 3; i++) {
        const dot = doc.createElement('i');
        dot.className = 'cp-flake';
        dot.style.left = Math.max(10, Math.min(right, x + Math.random()*34-17)) + 'px';
        dot.style.setProperty('--drift', Math.round(Math.random()*32-16) + 'px');
        dot.setAttribute('aria-hidden','true');
        stage.append(dot);
        const anim = dot.animate([
          { translate: '0 -42px', opacity: 0 }, { opacity: 1, offset: .3 },
          { translate: dot.style.getPropertyValue('--drift') + ' 2px', opacity: 0 }
        ], { duration: 460 + Math.random()*450, easing: 'ease-in' });
        anim.oncancel = anim.onfinish = () => dot.remove();
      }
    }
  }
  listen(doc, 'input', type, { capture:true });
  listen(doc, 'compositionend', type, { capture:true });
  listen(doc, 'click', ev => {
    if (ev.target.closest?.('[data-markdown-copy]')) notify('code-copied');
    if (ev.target.closest?.('[data-model-picker-list] [role="menuitemradio"]:not([aria-checked="true"])')) notify('model-shift');
  }, { capture:true });
  return {
    apply, rest, scrollHold, notify, avoidDock, previewTask, destroy: release,
    light: rim => rig?.setRimLight(rim),
    play(kind) {
      if (!rig) return false;
      rig.triggerDemo('wake');
      if (kind === 'switch') rig.triggerDemo('campSwitch');
      else if (kind === 'slash') rig.triggerDemo('slash:plan');
      else rig.triggerDemo(kind);
      return true;
    },
    bond: () => rig?.getBondState() || bondCore.readSnapshot(win),
  };
}
