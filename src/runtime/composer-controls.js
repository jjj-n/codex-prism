/* Codex Prism · GPL-3.0-only · Modified 2026-12-31 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-31 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-30 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-30 · Recover verified metrics and pause the capsule for questions. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Verify rollout owners and isolate conversation copies. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Local metrics preference and background usage. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Keep usage aligned during composer resize. */
/* Codex Prism · GPL-3.0-only · Local modification 2026-12-28 · Turn metrics and output split. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-27 by stone1524. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-23 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for v0.4.1. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for v0.3.11. */
/* Codex Prism · GPL-3.0-only · 2026-12-14 · Modified 2026-12-18
 * Keep native editing, removal, slider and model actions. Observe only the
 * visible composer and the tooltip that its context gauge actually describes. */
const menuTrigger='[aria-haspopup="menu"],[aria-haspopup="listbox"],[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]';
const menuSurface='[data-radix-popper-content-wrapper],[role="menu"],[role="listbox"],[role="tooltip"],[data-model-picker-view]';
const menuTarget=menuTrigger+','+menuSurface+',[data-model-picker-view-toggle],[data-cp-context]';
// Report snapshots are inclusive. Copy numeric fields only, never retain messages.
const usageCount=n=>Number.isSafeInteger(n)&&n>=0?n:null;
function usageNumbers(u){
  if(!u)return null;
  return {input:usageCount(u.inputTokens),cached:usageCount(u.cachedInputTokens),
    output:usageCount(u.outputTokens),reasoning:usageCount(u.reasoningOutputTokens),
    written:usageCount(u.cacheWriteInputTokens),total:usageCount(u.totalTokens)};
}
function usageDifference(now,base){
  if(!now||!base)return null;
  return Object.fromEntries(Object.entries(now).map(([k,n])=>[k,
    n==null||base[k]==null?null:usageCount(n-base[k])]));
}
const usageBand=value=>value>=92?'high':value>=80?'near':'normal';
function usageRate(tokens,ms){
  if(!(ms>=500 && tokens>0))return null;
  const value=tokens*1000/ms;
  return value<=600?value:null;
}
const usageShort=n=>n==null?'—':n>=1e6?+(n/1e6).toFixed(2)+'M':n>=1000?+(n/1000).toFixed(1)+'k':String(n);
const usageNumber=n=>n==null?'—':n.toLocaleString('en-US');
const usageTime=n=>n==null?'—':n<1000?Math.round(n)+'ms':(n/1000).toFixed(2)+'s';

// Numeric, per-window history. Keep the newest 20 turns per host-qualified
// conversation. Disk reads require both IDs, never a guess from recency.
function createUsageJournal(){
  const threads=new Map(),limit=256,depth=20;
  let opening,epoch=0,enabled=false;
  const eligible=thread=>/^(local|durable):/.test(thread) && taskUUID(thread.split(':')[1]) &&
    thread.indexOf(':')===thread.lastIndexOf(':');
  const active=version=>version===epoch && enabled && !disposed && config.localMetrics && config.enabled;
  function configure(on){
    if(enabled===on)return;
    enabled=on;
    epoch++;
    if(opening)opening.then(db=>db.close(),()=>{});
    opening=null;
  }
  function database(){
    return opening??=new Promise((resolve,reject)=>{
      const req=win.indexedDB.open('codex-prism-usage-v1',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('threads').createIndex('updated','updated');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
  }
  async function digest(id){
    const data=new TextEncoder().encode('codex-prism-usage-v1/'+id);
    const bytes=await win.crypto.subtle.digest('SHA-256',data);
    return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  }
  // Whitelist counts and timing values in both directions. Never store raw
  // events, message IDs, sidebar titles, DOM references or lookup keys.
  const fields=['input','cached','output','reasoning','total','written'];
  function numbers(row){
    const result={};
    for(const key of ['totals','last','round']){
      if(row?.[key])result[key]=Object.fromEntries(fields.map(f=>[f,usageCount(row[key][f])]));
    }
    for(const key of ['capacity','duration','ttft','estimate','messageMs','messageTokens','reports']){
      if(usageCount(row?.[key])!=null)result[key]=row[key];
    }
    if(Number.isFinite(row?.speed) && row.speed>0)result.speed=row.speed;
    return result;
  }
  async function access(thread,turn,write,version){
    const [owner,key,db]=await Promise.all([digest(thread),digest(thread+'/'+turn),database()]);
    if(!active(version))return;
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('threads',write?'readwrite':'readonly');
      const store=tx.objectStore('threads'),req=store.get(owner);
      let value;
      tx.onabort=()=>reject(tx.error);
      tx.oncomplete=()=>resolve(value);
      req.onsuccess=()=>{
        const rows=Array.isArray(req.result?.rows)?req.result.rows.slice(-depth):[];
        const prev=rows.find(x=>x?.key===key);
        if(!write){
          if(prev)value=numbers(prev);
          return;
        }
        if(!active(version) || prev?.totals?.total>write.totals?.total)return;
        // One transaction also serializes writes from detached windows.
        const row={key,...numbers(prev),...write};
        if(prev && JSON.stringify(row)===JSON.stringify(prev))return;
        const keep=rows.filter(x=>x?.key!==key).slice(1-depth);
        store.put({updated:Date.now(),rows:[...keep,row]},owner);
        const count=store.count();
        count.onsuccess=()=>{
          let excess=count.result-limit;
          if(excess<=0)return;
          const cursor=store.index('updated').openKeyCursor();
          cursor.onsuccess=()=>{
            const current=cursor.result;
            if(!current)return;
            if(current.primaryKey!==owner){store.delete(current.primaryKey);excess--;}
            if(excess>0)current.continue();
          };
        };
      };
    });
  }
  function get(thread,turn){return threads.get(thread)?.get(turn);}
  function record(thread,turn,report,clock,done=false){
    if(!eligible(thread)||!taskUUID(turn))return;
    const rows=threads.get(thread)??new Map();
    let row=rows.get(turn);
    if(!row){
      row={};
      rows.set(turn,row);
      if(rows.size>depth)rows.delete(rows.keys().next().value);
    }
    threads.delete(thread);threads.set(thread,rows);
    if(threads.size>limit)threads.delete(threads.keys().next().value);
    if(report?.turn===turn){
      if(row.totals?.total>report.totals?.total)return;
      const advanced=report.totals?.total!=null && report.totals.total!==row.totals?.total;
      if(advanced)row.reports=(row.reports||0)+1;
      Object.assign(row,numbers(report));
    }
    if(clock?.key===turn){
      if(clock.ms!=null)row[clock.official?'ttft':'estimate']=Math.round(clock.ms);
      if(clock.messageMs>0 && clock.messageTokens!=null){
        row.messageMs=clock.messageMs;row.messageTokens=clock.messageTokens;
      }
    }
    if(done)row.finished=true;
    // Completion may lead the last counters. Reconcile a late report and
    // suppress repeated completion notifications with identical readings.
    if(!row.finished || !active(epoch) || !row.totals || !(row.totals.total>0 || row.totals.input>0))return;
    const entry=numbers(row),signature=JSON.stringify(entry);
    if(row.signature===signature)return;
    row.signature=signature;
    access(thread,turn,entry,epoch).catch(()=>{row.signature=null;});
  }
  function restore(thread,turn,receive){
    if(!active(epoch)||!eligible(thread)||!taskUUID(turn))return;
    const version=epoch;
    access(thread,turn,null,version).then(row=>{
      if(active(version) && row?.totals)receive(row);
    }).catch(()=>{}); // Private windows may deny storage. Live readings still work.
  }
  return {get,record,restore,configure};
}

// Durable threads have no local rollout. Read a numeric snapshot from the
// native gauge only when the editor belongs to this exact conversation.
// A snapshot has no turn ID and cannot establish turn totals or a speed.
function nativeDurableUsage(v,box,meter){
  if(!meter || !box.contains(meter) || conversationOwner(box)!==v.thread)return;
  try{
    let fiber=meter[Object.keys(meter).find(k=>k.startsWith('__reactFiber'))];
    const label=meter.getAttribute('aria-label')?.match(/(\d{1,3}(?:[.,]\d+)?)\s*[%％]/);
    for(let i=0;fiber && i<24;i++,fiber=fiber.return){
      let hook=fiber.memoizedState;
      for(let j=0;hook && j<40;j++,hook=hook.next){
        const usage=hook.memoizedState?.[0]?.last;
        const capacity=usageCount(usage?.modelContextWindow);
        if(!capacity || !usage?.last || !usage.total)continue;
        const last=usageNumbers(usage.last),totals=usageNumbers(usage.total);
        if(!(last.total>0 && totals.total>=last.total && totals.input>0 && last.input>0) ||
           last.input>totals.input || last.cached>last.input || totals.cached>totals.input)continue;
        const context=Math.min(100,100*last.total/capacity);
        if(label && Math.abs(Number(label[1].replace(',','.'))-context)>1)continue;
        return {totals,last,capacity,context,native:true};
      }
    }
  }catch{} // The renderer may change its private layout.
}

function conversationOwner(node){
  let fiber=node?.[Object.keys(node||{}).find(k=>k.startsWith('__reactFiber'))];
  for(let i=0;fiber && i<64;i++,fiber=fiber.return){
    const p=fiber.memoizedProps;
    if((p?.hostId==='local' || p?.hostId==='durable') && taskUUID(p.conversationId))
      return taskThread(p.hostId,p.conversationId);
  }
  return '';
}
// Host replies arrive on one window binding. A new request invalidates
// only that composer's previous serial, including after a pane is closed.
const metricReceivers=new Map();
let metricSerial=Math.floor(Math.random()*1e9);
function receiveMetric(id,data){metricReceivers.get(id)?.(id,data);}
function localUsageBridge(schedule,previewState){
  let target,serial,timer,snapshot;
  // A completed turn can arrive before its token counters are flushed.
  function incomplete(){
    if(!target)return false;
    if(!snapshot?.complete)return true;
    const cache=config.cacheScope==='request'?snapshot.last:snapshot.session;
    return (config.cacheHitRate && (cache?.input==null || cache.cached==null)) ||
      (config.outputTps && (snapshot.ttft==null || (!(snapshot.messageMs>0 && snapshot.messageTokens!=null) &&
        !(snapshot.duration>0 && snapshot.round?.output!=null)))) ||
      (config.contextCapsule && (!snapshot.capacity || snapshot.last?.total==null));
  }
  function receive(id,data){
    if(disposed||!config.localMetrics||!target||id!==serial||doc.hidden)return;
    if(!data)return;
    // Keep verified readings from this exact turn across partial refreshes.
    // Never divide a token count by a different message's duration.
    if(snapshot){
      data={...data};
      // An explicit null invalidates a count. Only reuse a group that
      // was omitted entirely, never one field of a newer token report.
      if(!('session' in data || 'last' in data || 'round' in data)){
        for(const key of ['session','last','round'])data[key]=snapshot[key];
        if(data.capacity===undefined)data.capacity=snapshot.capacity;
      }
      if(data.ttft===undefined)data.ttft=snapshot.ttft;
      if(data.duration===undefined)data.duration=snapshot.duration;
      if(!(data.messageMs>0 && data.messageTokens!=null) && snapshot.messageMs>0 && snapshot.messageTokens!=null){
        data.messageMs=snapshot.messageMs;
        data.messageTokens=snapshot.messageTokens;
      }
    }
    snapshot=data;
    previewState(target.thread).snapshot={turn:target.turn,data};
    schedule();
  }
  function request(){
    timer=null;
    if(!target||disposed||!config.localMetrics||doc.hidden)return;
    const {thread,turn,side}=target;
    metricReceivers.delete(serial);
    serial=++metricSerial;
    metricReceivers.set(serial,receive);
    win.__codexPrismMetrics=receiveMetric;
    sendHost({type:'metricsSnapshot',access:updateAccess,thread:thread.slice(6),turn,side,serial});
  }
  function release(){
    clearTimeout(timer);timer=null;
    metricReceivers.delete(serial);
    if(!metricReceivers.size && win.__codexPrismMetrics===receiveMetric)delete win.__codexPrismMetrics;
    target=snapshot=serial=null;
  }
  function refresh(finish=false){
    if(!incomplete() || (timer && !finish))return;
    clearTimeout(timer);
    timer=setTimeout(request,finish?100:350);
  }
  function read(v,live,recheck){
    const thread=config.localMetrics && v?.uuid && !v.conflict && !doc.hidden ?
      (live?.thread || v.thread) : '';
    if(!thread || !thread.startsWith('local:') || !taskUUID(thread.slice(6))){
      if(target)release();
      return null;
    }
    if(thread!==target?.thread||v.key!==target?.turn){
      release();
      target={thread,turn:v.key,side:v.side};
      // Restore the exact turn during the round trip back to the daemon.
      const saved=previewState(thread).snapshot;
      if(saved?.turn===v.key)snapshot=saved.data;
      timer=setTimeout(request,80);
    }else if(recheck && !timer && incomplete()){
      timer=setTimeout(request,80);
    }
    return snapshot && {thread,turn:v.key,...snapshot};
  }
  return {read,refresh,release,incomplete};
}
let dismissUsageDetails;
function mountUsageCapsule(schedule,windowStats,primary) {
  let box, bar, fields, anchor, listener=false, flags='', sample=null;
  let normalWidth=0;
  let view=null, displayed=null;
  let localEnabled=false;
  // Keep numeric readings in this window only. A UUID on the active page
  // can identify a detached chat even when it has no selected sidebar row.
  // The primary receiver survives unmounts and deep sleep. A newly opened
  // side pane starts with the window's numeric samples, never its DOM or local data.
  const samples=map=>primary?map:new Map(Array.from(map,([k,v])=>[k,{...v}]));
  const {journal}=windowStats;
  const history=samples(windowStats.history), previews=new Map(), timings=samples(windowStats.timings);
  if(primary)listen(win,'message',onUsage);
  function remember(map,thread,reading){
    map.delete(thread);
    map.set(thread,reading);
    if(map.size>256)map.delete(map.keys().next().value);
  }
  function previewState(thread){
    const state=previews.get(thread)||{};
    remember(previews,thread,state);
    return state;
  }
  // A second chat may start while this one is still awaiting its first report.
  // Keep previews separate from cumulative counters and timing baselines.
  function beginPreview(thread,key){
    const pair=previews.get(thread);
    if(!pair?.latest || pair.latest.turn===key || pair.previous?.nextTurn===key)return;
    pair.previous={...pair.latest,nextTurn:key};
    return true;
  }
  const keepCache=(fresh,prior)=>fresh?.rate!=null?fresh:(prior??fresh??null);
  const size=new ResizeObserver(schedule);
  // A model label can push a fixed-size ring sideways without resizing the box.
  let watched=new Set();
  function watchControls(nodes){
    const next=new Set(nodes);
    for(const node of watched)if(!next.has(node))size.unobserve(node);
    for(const node of next)if(!watched.has(node))size.observe(node);
    watched=next;
  }
  // One bounded sequence per visible turn. Re-resolve its owner before
  // reading again: hydration can replace a row without changing the turn ID.
  const delays=[1250,1750,3500,7500];
  let checkTimer,checkKey='',attempt=0,recheck=false;
  function cancelChecks(){
    clearTimeout(checkTimer);
    checkTimer=null;checkKey='';attempt=0;recheck=false;
  }
  function revisit(){
    checkTimer=null;
    if(!listener || disposed || doc.hidden || !box?.isConnected)return;
    recheck=true;
    invalidate();
  }
  function wakeMetrics(){
    if(!listener || doc.hidden)return;
    cancelChecks();
    revisit();
  }
  function planCheck(v){
    const key=v?.uuid && config.localMetrics && !doc.hidden &&
      (bridge.incomplete() || v.conflict || !v.thread || v.thread.startsWith('local:client-new-thread:')) ?
      v.thread+'/'+v.key : '';
    if(key!==checkKey){cancelChecks();checkKey=key;}
    if(key && !checkTimer && attempt<delays.length)checkTimer=setTimeout(revisit,delays[attempt++]);
  }
  const identity=new MutationObserver(invalidate);
  const currentPage=()=>taskPage(box,box?.closest('main') || box?.parentElement);
  function invalidate(){
    view=null;
    if(listener)schedule();
  }
  function checkView(){
    if(view && (view.node?.isConnected===false || view.row?.isConnected===false))invalidate();
  }
  function reset(){
    cancelChecks();
    bridge.release();
    closeDetails();
    identity.disconnect();
    stopHydration();
    sample=view=displayed=null;
    clearRestored();
    metrics={};
    for(const field of Object.values(fields||{})){
      if(field.textContent!=='—')field.textContent='—';
    }
  }
  // Read the latest visible key once for the whole capsule, never per field
  // or tooltip. A synchronous host report can precede observer delivery.
  function locate(){
    identity.disconnect();
    const page=currentPage();
    if(!page || inactiveSurface(box))return view=null;
    const nodes=page.querySelectorAll(taskKeyNode);
    let node=null,before='';
    for(let i=nodes.length-1;i>=0;i--){
      const candidate=nodes[i];
      if(inactiveSurface(candidate))continue;
      if(!node){node=candidate;continue;}
      if(taskKey(candidate)===taskKey(node))continue;
      before=taskKey(candidate);
      break;
    }
    const row=selectedTaskRow(box);
    if(row)identity.observe(row,{attributes:true,attributeFilter:['data-app-action-sidebar-thread-id',
      'data-app-action-sidebar-thread-selected','data-app-action-sidebar-thread-host-id']});
    const key=taskKey(node)||'';
    const side=!!box.closest(sideChatPane);
    const next={page,node,key,before,row,thread:rowThread(row),uuid:taskUUID(key),side};
    if(side){
      // A tab can replace its transcript before committing a new editor.
      // Never pair two different local owners during that handoff.
      const editor=conversationOwner(box),turn=conversationOwner(node);
      next.conflict=!!(editor && turn && editor!==turn);
      next.thread=turn||editor;
    }else if(next.uuid && next.thread.startsWith('durable:')){
      const turn=conversationOwner(node),editor=conversationOwner(box);
      next.conflict=!!((turn && turn!==next.thread) || (editor && editor!==next.thread));
    }else if(next.uuid && (!next.thread || next.thread.startsWith('local:'))){
      const owner=conversationOwner(node);
      if(next.thread && taskUUID(next.thread.slice(6))){
        // A copy and its parent may have the same turn UUID. Wait for
        // the sidebar and transcript to agree before using either one.
        next.conflict=!!owner && next.thread!==owner;
      }else next.thread=owner||next.thread;
    }
    return view=next;
  }
  function forTurn(entry,key){
    if(entry?.turn===key)return entry;
    if(entry?.deferred?.turn===key)return entry.deferred;
    return entry?.nextTurn===key?entry:null;
  }
  function accepts(v,thread,turn){
    if(!v || v.conflict)return false;
    if(v.thread && v.thread!==thread){
      // Copies may share a turn UUID. Never override an identified local
      // owner with a sibling's sample. A lagging row can catch up via history.
      if(v.side || (v.thread.startsWith('local:') && taskUUID(v.thread.slice(6))) ||
         v.thread.split(':',1)[0]!==thread.split(':',1)[0])return false;
    }
    if(!v.key)return v.thread===thread;
    if(v.key!==turn)return false;
    if(v.thread===thread)return true;
    if(!v.thread){
      // A detached window can use a unique turn, but a live sample must
      // not bypass the same ambiguity check as a restored reading.
      if(v.uuid)for(const entry of history.values()){
        if(entry.thread!==thread && forTurn(entry,turn))return false;
      }
      return true;
    }
    // Forks may share a turn UUID. A stable thread ID or an existing
    // reading for this row takes priority over a sibling's report.
    const split=v.thread.lastIndexOf(':');
    if(v.thread.slice(0,split)!==thread.slice(0,thread.lastIndexOf(':')))return false;
    return v.uuid && !taskUUID(v.thread.slice(split+1)) && !retained(v);
  }
  function retained(v){
    if(!v?.uuid || v.conflict)return null;
    if(v.thread)return forTurn(history.get(v.thread),v.key);
    let found=null;
    for(const entry of history.values()){
      const reading=forTurn(entry,v.key);
      if(!reading)continue;
      if(found)return null; // Ambiguous across hosts.
      found=reading;
    }
    return found;
  }
  let restoreKey='',restored,ringSnapshot,ringMeter,ringView,ringLabel;
  function clearRestored(){
    restoreKey='';restored=ringSnapshot=ringMeter=ringView=ringLabel=null;
  }
  function restoredReading(v,meter,live){
    if(!v?.uuid || v.conflict || !v.thread || !v.key || doc.hidden)return;
    const thread=v.thread,turn=v.key;
    const key=thread+'/'+turn;
    if(restoreKey!==key){
      restoreKey=key;
      restored=ringSnapshot=ringMeter=null;
      if(!live && !journal.get(thread,turn)?.totals)journal.restore(thread,turn,row=>{
        if(restoreKey!==key || !listener || !config.localMetrics)return;
        restored=row;schedule();
      });
    }
    if(live?.turn===turn)return;
    const remembered=journal.get(thread,turn);
    let row=remembered?.totals?remembered:restored;
    if(!row?.totals && config.localMetrics && thread.startsWith('durable:') && meter && !live){
      // No polling. Reconsider only when the gauge or the selected view changes.
      const label=meter.getAttribute('aria-label');
      if(ringMeter!==meter || ringView!==v || ringLabel!==label){
        ringView=v;ringMeter=meter;ringLabel=label;
        ringSnapshot=nativeDurableUsage(v,box,meter);
      }
      row=ringSnapshot;
    }
    if(!row?.totals)return;
    const {totals,last,capacity}=row;
    return {...row,thread,turn,session:cacheData(totals),request:cacheData(last),
      archived:row===restored,context:capacity>0 && last?.total!=null?Math.min(100,100*last.total/capacity):null};
  }
  function reading(meter){
    if(!listener)return displayed=null;
    const v=view||locate();
    if(sample && (sample.page!==v?.page || sample.node!==v?.node ||
        !accepts(v,sample.thread,sample.turn)))sample=null;
    const existing=sample || retained(v);
    const live=restoredReading(v,meter,existing) || existing;
    const local=bridge.read(v,live,recheck);
    recheck=false;
    planCheck(v);
    let next=live;
    if(local){
      const repeated=local.previous?.session?.total>0 && live?.totals?.total===local.previous.session.total;
      const same=live?.turn===local.turn && !repeated?live:null;
      const newer=local.complete || !same || (local.session?.total??-1)>=(same.totals?.total??0);
      const data=newer && local.session?{
        totals:local.session,last:local.last,round:local.round,capacity:local.capacity,
        session:cacheData(local.session),request:cacheData(local.last),
        context:local.capacity>0 && local.last?.total!=null ? Math.min(100,100*local.last.total/local.capacity):null
      }:{};
      next={...same,...local,...data,session:data.session??same?.session,request:data.request??same?.request,
        round:newer?local.round??same?.round:same.round,capacity:local.capacity||same?.capacity,
        last:data.last??same?.last,local:true};
    }
    if(metrics.thread && metrics.thread!==(next?.thread||v?.thread))closeDetails();
    return displayed=next;
  }
  function cacheData(counts){
    if(!config.cacheHitRate)return null;
    const input=counts?.inputTokens??counts?.input, cached=counts?.cachedInputTokens??counts?.cached;
    if(!Number.isSafeInteger(input) || !Number.isSafeInteger(cached) || cached<0 || cached>input)return null;
    return {input,cached,rate:input>0?cached/input*100:null};
  }
  const format=v=>v==null?'—':Math.round(v*10)/10+'%';
  const bridge=localUsageBridge(schedule,previewState);
  let details=null,openTimer,hideTimer,exitMotion,metrics={},tabAt=0;
  function trackTab(ev){
    tabAt=ev.isTrusted && ev.key==='Tab' && !ev.ctrlKey && !ev.altKey && !ev.metaKey ? Date.now() : 0;
  }
  function cancelOpen(){
    clearTimeout(openTimer);
    openTimer=null;
    win.removeEventListener('blur',cancelOpen);
  }
  function closeDetails(){
    cancelOpen();clearTimeout(hideTimer);
    exitMotion?.cancel();exitMotion=null;
    if(!details)return;
    if(dismissUsageDetails===closeDetails)dismissUsageDetails=null;
    details.trigger.removeAttribute('aria-describedby');
    details.panel.remove();
    details=null;
    win.removeEventListener('keydown',dismiss,true);
    win.removeEventListener('resize',positionDetails);
    win.removeEventListener('blur',closeDetails);
    box?.removeEventListener('scroll',closeDetails);
  }
  function dismiss(ev){
    if(ev.key==='Escape' && !ev.isComposing){
      ev.preventDefault();ev.stopPropagation();closeDetails();
    }
  }
  function positionDetails(){
    if(!details)return;
    const {panel}=details;
    const r=bar.getBoundingClientRect();
    if(!r.width || !r.height)return closeDetails();
    const zoom=panel.currentCSSZoom || 1, gap=8*zoom;
    const bounds=box.getBoundingClientRect();
    const toolbar=bar.dataset.cpStats==='row' &&
      (anchor?.closest('[data-composer-trailing-controls]')||anchor)?.getBoundingClientRect();
    const top=toolbar?.height?Math.min(r.top,toolbar.top-gap):r.top;
    panel.style.maxWidth=Math.max(0,innerWidth/zoom-16)+'px';
    const space=Math.max(top,innerHeight-r.bottom);
    panel.style.maxHeight=Math.max(0,space/zoom-16)+'px';
    const {width:w,height:h}=panel.getBoundingClientRect();
    const start=bounds.width>=w?Math.max(gap,bounds.left):gap;
    const end=bounds.width>=w?Math.min(innerWidth-gap,bounds.right):innerWidth-gap;
    const above=top>=h+2*gap || top>innerHeight-r.bottom;
    panel.dataset.side=above?'top':'bottom';
    panel.style.left=Math.max(start,Math.min(r.left+(r.width-w)/2,end-w))/zoom+'px';
    panel.style.top=Math.max(gap,Math.min(above?top-h-gap:r.bottom+gap,innerHeight-h-gap))/zoom+'px';
  }
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const visible=(node,show)=>setAttr(node,'hidden',show?null:'');
  const previous=(node,old)=>setAttr(node,'data-cp-previous',old?'1':null);
  const fillTo=(node,pct)=>{
    const width=Math.max(0,Math.min(100,pct))+'%';
    if(node.style.width!==width)node.style.width=width;
  };
  function outputSplit(compact){
    const label=el('span'),think=el('b'),rest=el('b'),fill=el('i','cp-split-fill');
    const row=el('div','cp-output-split',label,el('div','cp-split-values',think,
      el('span','cp-split-track',fill),rest));
    return {row,update({round,last},prior){
      // Never divide a request's reasoning count by the turn's output.
      const data=round?.reasoning!=null?round:last;
      const valid=data?.reasoning!=null && data.output>0 && data.reasoning<=data.output;
      visible(row,valid);
      if(!valid)return;
      const ratio=100*data.reasoning/data.output, pct=Math.round(ratio);
      const other=data.output-data.reasoning;
      previous(row,prior);
      write(label,data!==round?text('最近比例','Last request'):
        prior?text('上次比例','Prior split'):text('输出比例','Output split'));
      write(think,text('思考链 ','Think ')+(compact?pct+'%':usageNumber(data.reasoning)+' ('+format(ratio)+')'));
      write(rest,text('正文/工具 ','Text/tools ')+(compact?(100-pct)+'%':usageNumber(other)+' ('+format(100-ratio)+')'));
      fillTo(fill,ratio);
    }};
  }

  // Keep the same nodes throughout a hover. Refresh only values whose scope
  // can be verified, including when a new turn still has prior readings.
  function compactDetails(panel,split){
    const heading=el('strong'),meta=el('span'),head=el('div','cp-cache-heading',heading,meta);
    const body=el('div','cp-metric-body');
    const line=()=>{
      const key=el('span'),value=el('strong'),row=el('div','cp-metric-line',key,value);
      body.append(row);
      return (label,content,old)=>{
        visible(row,!!content);
        previous(row,old);
        write(key,label);write(value,content);
      };
    };
    const speed=line(),latency=line();
    const net=el('strong'),badge=el('b','cp-cache-badge'),netLabel=el('span');
    const input=el('div','cp-metric-line cp-net-input',netLabel,el('div','cp-net-values',net,badge));
    const count=el('span'),summary=el('div','cp-cache-heading cp-summary-heading',
      el('strong','',text('会话总计','Session total')),count);
    const fill=el('i'),volume=el('b'),gauge=el('div','cp-summary-gauge',el('span','cp-cache-track',fill),volume);
    const hit=el('b'),average=el('div','cp-summary-cache',el('span'),hit);
    const footer=el('div','cp-summary-footer',gauge,average);
    body.append(input,split.row);
    panel.append(head,body,summary,footer);
    const tint=(node,rate)=>setAttr(node,'data-hit',rate>=95?'good':rate>=90?'fair':rate>=50?'low':'bad');
    return (u,m)=>{
      const {round,totals,duration,tools,messageMs}=u;
      const {rate,stream,stale,official,ms,priorSummary:prior,request,session,percent,capacity,tokens,estimated}=m;
      const info=[];
      if(u.sessionTurns>0)info.push(text('第'+u.sessionTurns+'轮','Turn '+u.sessionTurns));
      if(tools!=null)info.push(text('工具 '+tools+' 次',tools+' tools'));
      if(duration!=null)info.push(text('共耗时 ','Total ')+(duration/1000).toFixed(duration<10000?1:0)+'s');
      write(heading,prior?text('上一轮次','Previous turn'):text('当前轮次','Current turn'));
      write(meta,info.join('  '));
      const speeds=[],times=[];
      if(config.outputTps){
        const avg=duration>0 && round?.output!=null && prior===stale.speed?round.output*1000/duration:null;
        if(stream)speeds.push(text('回复 ','Reply ')+stream.toFixed(1)+' tok/s');
        else if(rate!=null && rate!==avg)speeds.push(text('区间 ','Interval ')+rate.toFixed(1)+' tok/s');
        if(avg!=null)speeds.push(text('整轮 ','Turn ')+avg.toFixed(1)+' tok/s');
        if(ms!=null)times.push((official?'TTFT ':text('TTFT 估算 ','Est. TTFT '))+usageTime(ms));
        if(messageMs>0 && prior===stale.ttft)times.push(text('回复 ','Reply ')+usageTime(messageMs));
      }
      speed(stale.speed?text('上次速度','Last speed'):text('生成速度','Speed'),speeds.join(' | '),stale.speed);
      latency(stale.ttft?text('上次耗时','Last latency'):text('响应耗时','Latency'),times.join(' | '),stale.ttft);
      const known=round?.input!=null && round.cached!=null && round.input>=round.cached;
      const cached=request?.rate!=null;
      visible(input,known || cached);
      visible(net,known);visible(badge,cached);
      write(netLabel,known?(prior?text('上次净增','Prior input'):text('本轮净增','Net input')):text('最近请求','Last request'));
      if(known)write(net,'+'+usageShort(round.input-round.cached));
      if(cached){
        previous(badge,stale.request);
        write(badge,(stale.request?text('上次缓存 ','Prior cache '):text('缓存率 ','Cache '))+request.rate.toFixed(1)+'%');
        tint(badge,request.rate);
      }
      const hasContext=percent!=null || capacity>0, hasAverage=session?.rate!=null;
      visible(head,!!(info.length || speeds.length || times.length || known || cached || !split.row.hidden));
      visible(body,!!(speeds.length || times.length || known || cached || !split.row.hidden));
      visible(summary,totals?.total!=null || hasContext || hasAverage);
      const counts=u.sessionTurns>0 && u.sessionReports>0;
      write(count,counts?text(u.sessionTurns+' 轮 / '+u.sessionReports+' 次用量报告',
        u.sessionTurns+' turns / '+u.sessionReports+' reports'):totals?.total!=null?usageShort(totals.total)+' tok':'');
      visible(footer,hasContext || hasAverage);visible(gauge,hasContext);visible(average,hasAverage);
      if(hasContext){
        previous(gauge,stale.context);
        const amount=capacity>0?(tokens!=null?(estimated?'≈':'')+usageShort(tokens)+'/':'')+usageShort(capacity):'';
        write(volume,amount+(percent==null?'':amount?' ('+Math.round(percent)+'%)':format(percent)));
        fillTo(fill,percent??0);
        visible(fill.parentNode,percent!=null);
      }
      if(hasAverage){
        previous(average,stale.session);
        write(average.firstChild,stale.session?text('上次平均缓存','Prior avg. cache'):text('全轮次平均缓存','Avg. cache'));
        write(hit,session.rate.toFixed(1)+'%');tint(hit,session.rate);
      }
    };
  }
  function updateDetails(){
    if(!details)return;
    const {panel,rows,body}=details;
    const {percent,band,rate,stream,official,ms,local,current,stale,waiting,priorSummary}=metrics;
    const u=current||{},last=u.last,round=u.round,total=u.totals;
    setAttr(panel,'data-cp-band',band);
    details.split.update(u,priorSummary);
    if(details.compact){
      details.compact(u,metrics);
      positionDetails();
      return;
    }
    const rowsText=[];
    const add=(label,value,previous=priorSummary)=>rowsText.push([label,value,previous]);
    if(config.outputTps){
      const avg=(!priorSummary || stale.speed) && u.duration>0 && round?.output!=null?round.output*1000/u.duration:null;
      const latency=official || ms==null?'TTFT':text('TTFT 估算','TTFT estimate');
      const speeds=[];
      if(stream)speeds.push(text('回复 ','Reply ')+stream.toFixed(2));
      else if(rate!=null && rate!==avg)speeds.push(text('区间 ','Interval ')+rate.toFixed(2));
      if(avg!=null)speeds.push(text('整轮 ','Turn ')+avg.toFixed(2));
      add(stale.speed?text('上次速度','Last speed'):text('生成速度','Speed'),speeds.length?speeds.join(' · ')+' tok/s':'—',stale.speed);
      add(stale.ttft?text('上次耗时','Last latency'):text('响应耗时','Latency'),latency+' '+usageTime(ms)+
        (u.messageMs>0 && priorSummary===stale.ttft?text(' · 回复 ',' · Reply ')+usageTime(u.messageMs):''),stale.ttft);
    }
    const info=[];
    if(u.duration!=null)info.push(usageTime(u.duration));
    if(config.outputTps && u.messageTokens!=null)
      info.push(text('回复 ','Reply ')+usageNumber(u.messageTokens)+' tok');
    if(u.tools!=null)info.push(text('工具 ','Tools ')+u.tools);
    if(config.usageMode==='full' && u.reports)info.push(text('用量报告 ','Reports ')+u.reports);
    if(u.compactions)info.push(text('压缩 ','Compactions ')+u.compactions);
    const turnLabel=(zh,en,prev)=>priorSummary?text('上次'+zh,prev):text('本轮'+zh,en);
    if(info.length)add(turnLabel('统计','Turn','Previous turn'),info.join(' · '));
    const io=x=>text('输入 ','In ')+usageNumber(x.input)+text('  ·  输出 ','  ·  Out ')+usageNumber(x.output);
    if(round?.output!=null){
      add(turnLabel('用量','This turn','Previous usage'),io(round));
      if(round.cached!=null && round.input>=round.cached && round.input!=null)
        add(turnLabel('输入','Turn input','Previous input'),text('新增 ','New ')+usageNumber(round.input-round.cached)+
          text(' · 缓存 ',' · Cached ')+usageNumber(round.cached));
    }
    // Compare the actual counters shown in the two rows, never rounded labels.
    const duplicate=round?.input!=null && round.output!=null &&
      last?.input===round.input && last.output===round.output;
    if(last && !duplicate)add(text('最近请求','Latest request'),io(last));
    if(config.usageMode==='full' && last?.written>0)add(text('最近缓存写入','Cache written'),usageNumber(last.written));
    if(total){
      add(text('会话用量','Session'),io(total));
      if(total.total!=null)add(text('会话总计','Total tokens'),usageNumber(total.total)+' tok'+
        (total.reasoning==null?'':text(' · 推理 ',' · Reasoning ')+usageNumber(total.reasoning)));
    }
    // Stable nodes keep the panel and its progress tracks in place while streaming.
    rowsText.forEach(([label,value,previous],i)=>{
      let line=body.children[i];
      if(!line){
        line=el('div','cp-metric-line',el('span'),el('strong'));
        body.append(line);
      }
      write(line.children[0],label);
      write(line.children[1],value);
      setAttr(line,'data-cp-previous',previous?'1':null);
    });
    while(body.childElementCount>rowsText.length)body.lastChild.remove();
    const source=local?text('本地增强','Local metrics'):
      displayed?.archived?text('本地统计记录','Saved usage'):
      displayed?.native?text('原生用量','Native usage'):
      metrics.thread?.startsWith('durable:')?text('窗口统计','Window metrics'):
      config.localMetrics?text('窗口统计 · 本地数据暂缺','Window · local data unavailable'):text('窗口统计','Window metrics');
    write(details.source,waiting?text('含上次读数','Includes prior readings'):source);
    for(const [scope,row] of Object.entries(rows)){
      const data=metrics[scope];
      setAttr(row.item,'data-cp-previous',stale[scope]?'1':null);
      write(row.item.firstChild,scope==='session'?text('会话累计','Session'):
        stale.request?text('上次请求','Previous request'):text('本次请求','Latest request'));
      write(row.value,format(data?.rate));
      write(row.tokens,data ? usageNumber(data.cached)+' / '+usageNumber(data.input) : '— / —');
      row.fill.style.width=(data?.rate??0)+'%';
      setAttr(row.item,'data-current',config.cacheScope===scope?'true':null);
    }
    const {capacity:cap,tokens,estimated}=metrics;
    setAttr(details.context,'data-cp-previous',stale.context?'1':null);
    details.context.hidden=percent==null && !cap;
    write(details.percent,format(percent));
    write(details.capacity,cap>0?(tokens!=null?(estimated?'≈ ':'')+usageNumber(tokens)+' / '+usageNumber(cap)+
      text('  ·  剩余 ','  ·  Left ')+usageNumber(Math.max(0,cap-tokens)):usageNumber(cap)+' tok'):'');
    details.fill.style.width=(percent??0)+'%';
    positionDetails();
  }
  function bindDetails(trigger){
    trigger.tabIndex=0;
    const hold=()=>{
      clearTimeout(hideTimer);
      exitMotion?.cancel();exitMotion=null;
    };
    function leave(delay){
      cancelOpen();hold();
      if(!details || trigger.matches(':focus-visible'))return;
      hideTimer=setTimeout(()=>{
        if(!details || !moving())return closeDetails();
        exitMotion=details.panel.animate([{opacity:1},{opacity:0,transform:'translateY(4px)'}],
          {duration:120,fill:'forwards',easing:'ease-in'});
        exitMotion.onfinish=closeDetails;
      },delay);
    }
    function show(){
      cancelOpen();hold();
      if(details || disposed || !trigger.isConnected || trigger.tabIndex<0)return;
      dismissUsageDetails?.();
      dismissUsageDetails=closeDetails;
      bridge.refresh();
      const panel=el('div','cp-cache-details');
      panel.id='codex-prism-cache-details';
      panel.setAttribute('role','tooltip');
      panel.dataset.mode=config.usageMode;
      const compact=config.usageMode==='compact',split=outputSplit(compact);
      if(compact){
        details={trigger,panel,split,compact:compactDetails(panel,split)};
      }else{
        const source=el('span'),body=el('div','cp-metric-body');
        panel.append(el('div','cp-cache-heading',el('strong','',text('对话用量','Conversation usage')),source),body,split.row);
        const rows={};
        if(config.cacheHitRate){
          panel.append(el('div','cp-cache-heading cp-cache-section',el('strong','',text('缓存命中率','Cache hit rate')),
            el('span','',text('已缓存 / 总输入 · token','Cached / input · tokens'))));
          for(const [scope,label] of [['session',text('会话累计','Session')],['request',text('本次请求','Latest request')]]){
            const value=el('strong'), tokens=el('span','cp-cache-tokens'), fill=el('i');
            const item=el('div','cp-cache-line',el('span','',label),value,tokens,el('span','cp-cache-track',fill));
            rows[scope]={item,value,tokens,fill};
            panel.append(item);
          }
        }
        const percent=el('strong'),capacity=el('div','cp-capacity'),fill=el('i');
        const context=el('div','cp-metric-context',el('div','cp-cache-heading',
          el('strong','',text('上下文容量','Context window')),percent),el('span','cp-cache-track',fill),capacity);
        panel.append(context);
        details={trigger,panel,rows,body,source,context,percent,capacity,fill,split};
      }
      doc.body.append(panel);
      trigger.setAttribute('aria-describedby',panel.id);
      panel.onpointerenter=hold;
      panel.onpointerleave=()=>leave(120);
      win.addEventListener('keydown',dismiss,true);
      win.addEventListener('resize',positionDetails);
      win.addEventListener('blur',closeDetails);
      box.addEventListener('scroll',closeDetails,{passive:true});
      updateDetails();
    }
    // Layout changes can dispatch pointerenter without any pointer motion.
    // Only actual movement starts the timer. Crossing back from the panel
    // still cancels its pending dismissal immediately.
    bar.onpointerenter=hold;
    bar.onpointermove=ev=>{
      if(trigger.tabIndex<0 || !ev.isTrusted || ev.buttons || ev.pointerType==='touch' || details || openTimer)return;
      win.addEventListener('blur',cancelOpen);
      openTimer=setTimeout(()=>{
        cancelOpen();
        if(!doc.hidden && trigger.isConnected && bar?.matches(':hover'))show();
      },260);
    };
    bar.onpointerleave=()=>leave(160);
    bar.onpointerdown=cancelOpen;
    bar.onpointercancel=closeDetails;
    trigger.onfocus=()=>{
      if(tabAt && Date.now()-tabAt<200 && trigger.matches(':focus-visible'))show();
      tabAt=0;
    };
    trigger.onkeydown=ev=>{
      if(!ev.isComposing && (ev.key==='Enter' || ev.key===' ')){
        ev.preventDefault();ev.stopPropagation();show();
      }
    };
    trigger.onblur=closeDetails;
  }
  // On late attachment only, recover numeric timestamps from the visible
  // turn. React internals are optional; never keep the fiber or message body.
  // A historical page often starts halfway through a response. Observe
  // that turn only until its beginning arrives, without retaining its items.
  const hydration=new MutationObserver(schedule);
  let recoveredNode,recoveredClock;
  function stopHydration(){
    hydration.disconnect();
    recoveredNode=recoveredClock=null;
  }
  function recoverTiming(active,thread,running){
    const node=active?.node;
    if(!node || !thread || !active.uuid || active.conflict){
      if(recoveredNode)stopHydration();
      return;
    }
    if(running)hydration.disconnect();
    if(node!==recoveredNode){
      stopHydration();
      recoveredNode=node;
    }
    if(recoveredClock?.key===active.key && recoveredClock.thread===thread)return recoveredClock;
    try{
      const fiber=node[Object.keys(node).find(k=>k.startsWith('__reactFiber'))];
      for(const root of [fiber,fiber?.alternate]){
        const turn=root?.child?.memoizedProps?.turn;
        if(turn?.turnId!==active.key)continue;
        const clock={thread,key:active.key};
        if(usageCount(turn.timeToFirstTokenMs)!=null){
          hydration.disconnect();
          return recoveredClock={...clock,ms:turn.timeToFirstTokenMs,official:true};
        }
        // A user message at the beginning, not the first agent message
        // of an arbitrary page, establishes the start of this history.
        const start=turn.turnStartedAtMs,items=turn.items;
        if(!Number.isFinite(start) || start<=0 || !Array.isArray(items) ||
           items[0]?.type!=='userMessage' || turn.hasMoreBefore || turn.isPartial)break;
        const first=items.find(item=>item.type==='agentMessage')?.startedAtMs;
        if(!Number.isFinite(first) || first<start)break;
        hydration.disconnect();
        return recoveredClock={...clock,ms:first-start};
      }
      if(fiber && !running)hydration.observe(node,{childList:true,subtree:true});
    }catch{ /* Fall back to host events on different desktop builds. */ }
  }
  function keepTiming(thread,clock){
    timings.delete(thread);
    timings.set(thread,clock);
    if(timings.size>64)timings.delete(timings.keys().next().value);
  }
  function onUsage(event){
    const msg=event.data;
    if(msg?.type!=='mcp-notification' || !['thread/tokenUsage/updated','turn/started','item/agentMessage/delta',
       'item/started','item/completed','turn/completed'].includes(msg.method))return;
    if(event.source!==win || event.origin!==win.location.origin || disposed || !config.enabled ||
       !(config.cacheHitRate || config.outputTps || config.contextCapsule))return;
    const mounted=listener && !doc.hidden && box?.isConnected;
    const {threadId:id,turnId,turn,tokenUsage}=msg.params||{};
    const key=turnId || turn?.id;
    if(![id,key].every(s=>typeof s==='string' && /^[\w-]{1,100}$/.test(s)))return;
    if(!mounted && !taskUUID(key))return;
    const thread=taskThread(msg.hostId,id);
    const saved=history.get(thread);
    if(msg.method==='turn/completed'){
      const ms=turn?.timeToFirstTokenMs;
      const clock=timings.get(thread);
      if(config.outputTps && usageCount(ms)!=null){
        if(clock?.key===key){
          clock.ms=ms;
          clock.official=true;
        }else if(taskUUID(key) && (!saved?.nextTurn || saved.nextTurn===key)){
          // A resumed fork may deliver completion without a start event.
          // A sidebar selection alone cannot identify the completed turn.
          const active=mounted && locate();
          if(saved?.turn===key || (active?.key===key && active.thread===thread && !active.conflict))
            keepTiming(thread,{key,ms,official:true,reported:true});
        }
      }
      if(saved?.turn===key)saved.duration=usageCount(turn?.durationMs);
      if(primary)journal.record(thread,key,{turn:key,duration:usageCount(turn?.durationMs),ttft:usageCount(ms)},timings.get(thread),true);
      if(sample?.turn===key && sample.thread===thread)sample.duration=usageCount(turn?.durationMs);
      if(mounted && accepts(view||locate(),thread,key)){cancelChecks();bridge.refresh(true);schedule();}
      return;
    }
    if(msg.method==='item/completed'){
      const {item,completedAtMs,contentTokenCount}=msg.params;
      const clock=timings.get(thread);
      if(clock?.key===key && item?.type==='agentMessage' && item.phase==='final_answer' && clock.item===item.id){
        clock.messageMs=usageCount(completedAtMs-clock.messageStart);
        clock.messageTokens=usageCount(contentTokenCount);
        if(primary)journal.record(thread,key,null,clock);
        if(mounted)schedule();
      }
      return;
    }
    if(msg.method==='item/agentMessage/delta' || msg.method==='item/started'){
      const clock=timings.get(thread);
      if(!config.outputTps || clock?.key!==key)return;
      const {item,delta,startedAtMs}=msg.params;
      const started=msg.method==='item/started';
      if(started ? item?.type!=='agentMessage' : typeof delta!=='string' || !delta.trim())return;
      const stamp=startedAtMs??item?.startedAtMs;
      if(started && Number.isFinite(stamp)){
        clock.item=item.id;clock.messageStart=stamp;
      }
      if(clock.ms!=null)return;
      const at=started && Number.isFinite(stamp) ? stamp-performance.timeOrigin : performance.now();
      clock.ms=Math.max(0,at-clock.start);
      if(mounted)schedule();
      return;
    }
    if(msg.method==='turn/started'){
      if(!view?.key && !view?.thread)view=null;
      if(config.outputTps && timings.get(thread)?.key!==key){
        const stamp=turn?.startedAtMs;
        const start=Number.isFinite(stamp) && stamp>0 ? stamp-performance.timeOrigin : performance.now();
        keepTiming(thread,{key,start,ms:null});
        if(mounted)schedule();
      }
      // A start can precede React committing the new turn. Do not move the
      // timing baseline, or show another thread's readings, on this hint.
      if(taskUUID(key) && beginPreview(thread,key))invalidate();
      if(saved && taskUUID(key)){
        if(saved.nextTurn && saved.nextTurn!==saved.turn && saved.nextTurn!==key){
          history.delete(thread);
          return;
        }
        saved.nextTurn=key;
        if(!view || view.key===key)invalidate();
      }
      return;
    }
    const before=view,v=mounted?locate():null;
    const visible=accepts(v,thread,key);
    const verified=visible?v.uuid:taskUUID(key);
    // The host supplies an inclusive cumulative total. Never add snapshots
    // or average percentages across requests of different sizes.
    const totals=usageNumbers(tokenUsage?.total), recent=usageNumbers(tokenUsage?.last);
    const same=verified && saved?.turn===key?saved:
      verified && saved?.deferred?.turn===key?saved.deferred:null;
    const defer=!visible && v?.uuid && v.key===key && saved && saved.turn!==key && saved.nextTurn!==key;
    // Reject older counters on the foreground path too. Replayed snapshots
    // must not roll back usage or change the speed baseline.
    if((totals?.output!=null && totals.output<same?.totals?.output && same.totals.output!=null) ||
       (totals?.total!=null && totals.total<same?.totals?.total && same.totals.total!=null))return;
    if(!visible){
      if(mounted && (before?.node!==v?.node || before?.key!==v?.key || before?.thread!==v?.thread))schedule();
      // Only an exact turn can supply deferred readings. Ignore delayed reports
      // for past turns and partial counters which would roll a sample back.
      if(!verified || !totals || (totals.output==null && totals.input==null && totals.total==null))return;
      if(saved?.nextTurn && saved.nextTurn!==saved.turn && saved.nextTurn!==key)return;
      if(saved && !same && saved.nextTurn!==key && !defer){
        if(v?.thread===thread)return;
        // A missed turn/started can be recovered only if the session
        // cumulative count advanced. Never reuse the older turn's speed.
        const metric=totals.total!=null && saved.totals?.total!=null?'total':'output';
        const last=saved.totals?.[metric];
        if(timings.get(thread)?.key!==key && !(last!=null && totals[metric]>last))return;
      }
    }
    const preview=previews.get(thread)?.previous;
    const priorTotal=(saved?.nextTurn===key && saved.turn!==key?saved.totals?.total:null) ??
      (preview?.nextTurn===key?preview.current.totals?.total:null) ??
      (displayed?.thread===thread && displayed.turn===key?displayed.previous?.session?.total:null);
    if(verified && priorTotal>0 && priorTotal===totals?.total){
      // A retry may echo last.outputTokens from the preceding turn.
      if(visible)bridge.refresh();
      return;
    }
    const session=cacheData(tokenUsage?.total), request=cacheData(tokenUsage?.last);
    const total=totals?.output;
    const count=v=>Number.isSafeInteger(v) && v>=0;
    // The native context ring may be turned off; derive the same percentage
    // from the latest request's token usage and the reported context window.
    let context=null;
    const capacity=tokenUsage?.modelContextWindow;
    const last=tokenUsage?.last;
    const used=count(last?.totalTokens) ? last.totalTokens :
      count(last?.inputTokens) && count(last?.outputTokens) ? last.inputTokens+last.outputTokens : null;
    if(count(capacity) && capacity>0 && count(used))context=Math.min(100,used/capacity*100);
    let at=performance.now();
    const prev=visible && sample?.turn===key && sample.thread===thread &&
      sample.page===v.page && sample.node===v.node ? sample : same;
    let speed=null;
    if(config.outputTps && count(total) && count(prev?.total)){
      const elapsed=at-prev.at;
      // A cache-only update must not restart the output timer.
      if(total===prev.total){at=prev.at;if(verified)speed=prev.speed;}
      // Bursts during reconnect are not meaningful timing samples.
      if(total>prev.total && elapsed>=250)speed=(total-prev.total)*1000/elapsed;
    }
    // A short reply may have only one report. Use the first request's
    // output count, never the cumulative total, for that initial interval.
    const timer=timings.get(thread);
    if(config.outputTps && !prev && timer?.key===key && count(last?.outputTokens) &&
       last.outputTokens>0 && at-timer.start>=250 && !timer.reported){
      speed=last.outputTokens*1000/(at-timer.start);
    }
    if(timer?.key===key && last?.outputTokens>0)timer.reported=true;
    // Short IDs can supply fresh counters only for the visible composer.
    const prior=verified?same??saved:null;
    // A known first request establishes zero for the *entire* first turn.
    // Otherwise require the observed transition from the preceding turn.
    const baseline=prior?.turn===key ? prior.base : prior?.nextTurn===key?prior.totals:null;
    const base=baseline??(totals?.total>0 && totals.total===recent?.total ?
      {input:0,cached:0,output:0,reasoning:0,total:0,written:0}:null);
    const round=usageDifference(totals,base);
    const data={thread,turn:key,totals,base,last:recent,round,capacity:usageCount(capacity),
      session:keepCache(session,same?.session),
      request:keepCache(request,same?.request),speed:speed??same?.speed??null,
      context:verified ? context??same?.context??null : null,
      total:config.outputTps?total:null,at};
    if(verified || (!taskUUID(saved?.turn) && (session?.rate!=null || request?.rate!=null || speed!=null))){
      // Retain a single early report until the sidebar catches up.
      if(defer)saved.deferred=data;
      else {
        if(saved?.turn===key && saved.deferred)data.deferred=saved.deferred;
        remember(history,thread,data);
      }
    }
    if(primary && verified)journal.record(thread,key,data,timer);
    if(!visible)return;
    sample={...data,page:v.page,node:v.node};
    bridge.refresh();
    schedule();
  }
  const questionSelector='[data-question-open]:not([data-question-open="false"])';
  function unmount(){
    closeDetails();
    size.disconnect();
    watched.clear();
    bar?.remove();
    bar=fields=anchor=null;
  }
  function visibility(){
    if(doc.hidden)reset();
    else wakeMetrics();
  }
  function release(){
    if(listener && !primary)win.removeEventListener('message',onUsage);
    win.removeEventListener('keydown',trackTab,true);
    tabAt=0;
    doc.removeEventListener('visibilitychange',visibility);
    win.removeEventListener('focus',wakeMetrics);
    listener=false;
    if(disposed || !config.enabled){history.clear();previews.clear();timings.clear();}
    reset();unmount();box=null;flags='';
  }
  function apply(next){
    if(primary)journal.configure(config.enabled && config.localMetrics);
    const options=[config.hideNativeRing,config.contextCapsule,config.cacheHitRate,config.cacheScope,config.outputTps,config.usageMode,config.localMetrics,config.language,de.lang].join('/');
    if(box===next && flags===options){
      if(view && view.page!==currentPage())invalidate();
      else checkView();
      return;
    }
    if(!config.localMetrics){cancelChecks();bridge.release();}
    if(localEnabled!==config.localMetrics)clearRestored();
    if(localEnabled && !config.localMetrics)previews.clear();
    localEnabled=config.localMetrics;
    if(box!==next)release();
    else unmount();
    box=next;flags=options;
    if(!box)return;
    const needed=config.cacheHitRate || config.outputTps || config.contextCapsule;
    if(!needed){history.clear();previews.clear();}
    if(!config.outputTps)timings.clear();
    if(!config.outputTps && sample){sample.total=null;sample.speed=null;}
    if(!config.cacheHitRate && sample)sample.session=sample.request=null;
    if(needed!==listener){
      listener=needed;
      if(needed){
        if(!primary)win.addEventListener('message',onUsage);
        win.addEventListener('keydown',trackTab,true);
        doc.addEventListener('visibilitychange',visibility);
        win.addEventListener('focus',wakeMetrics);
      }else{
        if(!primary)win.removeEventListener('message',onUsage);
        win.removeEventListener('keydown',trackTab,true);
        doc.removeEventListener('visibilitychange',visibility);
        win.removeEventListener('focus',wakeMetrics);
        reset();
      }
    }
    schedule();
  }
  function build(){
    fields={};
    bar=el('span','cp-usage');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',text('对话用量','Conversation usage'));
    bar.dataset.mode=config.usageMode||'standard';
    const add=(name,label,suffix=false)=>{
      const value=el(name==='ttft'?'strong':'b','', '—');
      const caption=el('span','',label);
      const part=el('span','cp-usage-'+name,...(suffix?[value,caption]:[caption,value]));
      fields[name]=value;
      bar.append(part);
      return part;
    };
    if(config.outputTps || config.contextCapsule){
      const ns='http://www.w3.org/2000/svg';
      const ring=doc.createElementNS(ns,'svg');
      ring.setAttribute('viewBox','0 0 16 16');
      ring.setAttribute('aria-hidden','true');
      for(let i=0;i<2;i++){
        const circle=doc.createElementNS(ns,'circle');
        for(const [key,value] of Object.entries({cx:8,cy:8,r:6,pathLength:100}))circle.setAttribute(key,value);
        ring.append(circle);
      }
      bar.append(ring);
    }
    const compact=config.usageMode==='compact' && config.outputTps;
    if(config.cacheHitRate && !compact)add('cache',text('缓存','Cache'));
    if(config.outputTps){
      add('speed','tok/s',true);
      add('ttft','TTFT');
    }
    if(!compact && (config.contextCapsule || config.usageMode==='full'))add('context',config.usageMode==='full'?'Ctx':text('上下文','Context'));
    if(config.usageMode==='full')add('out','Out');
    bindDetails(bar);
    box.append(bar);
    size.observe(bar);
  }
  function describeTurn(data,clock,percent,verified){
    const ms=data?.ttft??clock?.ms??data?.estimate;
    const messageMs=data?.messageMs??clock?.messageMs;
    const messageTokens=data?.messageTokens??clock?.messageTokens;
    const stream=usageRate(messageTokens,messageMs);
    const avg=data?.duration>0 && data.round?.output!=null ? data.round.output*1000/data.duration : null;
    const rate=stream??(data?.complete?avg:null)??data?.speed??avg;
    const last=data?.last, capacity=data?.capacity;
    const reported=verified && capacity>0 ? last?.total ??
      (last?.input!=null && last.output!=null ? usageCount(last.input+last.output) : null) : null;
    const tokens=reported??(capacity>0 && percent!=null?Math.round(capacity*percent/100):null);
    if(reported!=null)percent=Math.min(100,100*reported/capacity);
    const current={last,capacity,round:data?.round,totals:data?.totals,duration:data?.duration,
      tools:data?.tools,compactions:data?.compactions,reports:data?.reports,messageMs,messageTokens,
      sessionTurns:data?.sessionTurns,sessionReports:data?.sessionReports};
    return {turn:data?.turn,local:data?.local,current,percent,tokens,estimated:reported==null,
      rate,stream,ms,official:data?.ttft!=null||clock?.official,session:data?.session,request:data?.request};
  }
  // Only combine values for display. Even after several empty turns the last
  // known speed, latency and cache rates can come from different reports.
  function withLastReadings(fresh,last){
    if(!last)return fresh;
    const keepContext=fresh.tokens==null && last.tokens!=null && !fresh.current.totals;
    return {...fresh,
      rate:fresh.rate??last.rate,stream:fresh.rate==null?last.stream:fresh.stream,
      ms:fresh.ms??last.ms,official:fresh.ms==null?last.official:fresh.official,
      session:keepCache(fresh.session,last.session),request:keepCache(fresh.request,last.request),
      current:fresh.current.totals?fresh.current:last.current,
      percent:keepContext?last.percent:fresh.percent,tokens:keepContext?last.tokens:fresh.tokens,
      estimated:keepContext?last.estimated:fresh.estimated};
  }
  function previousTurn(active,thread,running,current){
    if(!active?.uuid || !thread || (active.thread && active.thread!==thread))return null;
    const pair=previews.get(thread);
    // A missed start can be verified by two adjacent turns in the active page.
    // A sidebar selection or a new UUID alone cannot authorize a preview.
    if(running && active.before && active.before===pair?.latest?.turn)beginPreview(thread,active.key);
    const saved=pair?.previous?.nextTurn===active.key?pair.previous:null;
    const old=current?.previous;
    if(!config.localMetrics || !current?.local || !old?.complete)return saved;
    // Switching away before completion can leave the window with just a
    // cache report. Prefer the finished local measurements for that turn.
    const prior=describeTurn({...old,local:true,totals:old.session,session:cacheData(old.session),
      request:cacheData(old.last)},null,null,true);
    return withLastReadings(prior,saved);
  }
  function render(meter,model,percent,band,running){
    if(!box || !(config.contextCapsule || config.cacheHitRate || config.outputTps))return;
    if(box.closest(questionSelector)){
      // Keep collecting reports while the question replaces the toolbar.
      closeDetails();
      if(bar)setAttr(bar,'hidden','');
      return;
    }
    if(!meter && ((!model && !displayed) || !box.closest('[data-composer-placement="thread"],[data-thread-scroll-footer],[data-thread-find-composer]'))){
      unmount();return;
    }
    if(!bar?.isConnected){unmount();build();}
    const put=(field,value)=>{
      if(!field || field.textContent===value)return;
      if(field.childNodes.length===1 && field.firstChild.nodeType===3)field.firstChild.data=value;
      else field.textContent=value;
    };
    const active=view||locate();
    const thread=displayed?.thread||active?.thread;
    const current=active?.key && active.key!==displayed?.turn?null:displayed;
    let clock=timings.get(thread);
    if(fields.ttft && current?.ttft==null && (!clock || clock.key!==active?.key || clock.ms==null)){
      const recovered=recoverTiming(active,thread,running);
      if(recovered)clock=recovered;
    }else if(recoveredNode)stopHydration();
    if(active?.conflict || (active?.key && active.key!==clock?.key))clock=null;
    const prior=active?.conflict?null:previousTurn(active,thread,running,current);
    const live=describeTurn(current,clock,percent,active?.uuid);
    const {rate:liveRate,ms:liveMs,stream:liveStream,current:summary}=live;
    const {last,capacity:cap}=summary;
    let {tokens}=live;
    percent=live.percent;
    const rate=liveRate??prior?.rate??displayed?.speed;
    const ms=liveMs??prior?.ms;
    const official=liveMs==null?prior?.official:live.official;
    const session=keepCache(current?.session,prior?.session??displayed?.session);
    const request=keepCache(current?.request,prior?.request??displayed?.request);
    const cache=config.cacheScope==='request'?request:session;
    if(active?.uuid && thread && (!active.thread || active.thread===thread) &&
       (prior || current?.totals || liveRate!=null || liveMs!=null)){
      const pair=previewState(thread);
      // Retain verified local history if the next snapshot is still pending.
      if(prior && current?.previous)pair.previous={...prior,nextTurn:active.key};
      pair.latest=withLastReadings({...live,turn:active.key},prior);
    }
    const priorSummary=!!(prior?.current.totals && !current?.totals);
    const priorContext=!!(priorSummary && prior.tokens!=null && tokens==null);
    if(priorContext){tokens=prior.tokens;percent=prior.percent;}
    const capacity=priorContext?prior.current.capacity:cap;
    const output=last?.output??prior?.current.last?.output;
    band=usageBand(percent);
    const stale={
      speed:liveRate==null && rate!=null,ttft:liveMs==null && ms!=null,
      session:current?.session?.rate==null && session?.rate!=null,
      request:current?.request?.rate==null && request?.rate!=null,
      context:priorContext,out:last?.output==null && output!=null
    };
    const waiting=priorSummary || Object.values(stale).some(Boolean);
    metrics={thread,percent,band,tokens,capacity,estimated:priorContext?prior.estimated:live.estimated,
      rate,stream:stale.speed?prior?.stream:liveStream,ms,official,session,request,stale,waiting,priorSummary,
      local:current?.local??prior?.local,current:priorSummary?prior.current:summary};
    const volume=tokens!=null ? usageShort(tokens)+'/'+usageShort(capacity) : format(percent);
    put(fields.context,config.usageMode==='full'?volume:format(percent));
    put(fields.cache,format(cache?.rate));
    put(fields.out,usageShort(output));
    put(fields.ttft,ms==null?'—':ms<1000?Math.round(ms)+'ms':(ms/1000).toFixed(1)+'s');
    put(fields.speed,rate==null?'—':rate<0.1?'<0.1':rate.toFixed(rate<100?1:0));
    // Only real values participate in the visible row. Tab order and the
    // hover target stay on the group even when the cache field is missing.
    const contextKnown=percent>0 || (!live.estimated && live.tokens===0 && (current?.totals?.total>0 || current?.totals?.input>0));
    const visible={speed:rate!=null,ttft:ms!=null,cache:cache?.rate!=null,context:contextKnown,out:output!=null};
    let count=0;
    for(const name of ['speed','ttft','cache','context','out']){
      const part=fields[name]?.parentElement;
      if(!part)continue;
      const hidden=!visible[name];
      if(part.hidden!==hidden)normalWidth=0;
      setAttr(part,'hidden',hidden?'':null);
      setAttr(part,'data-cp-separator',visible[name] && count>0?'1':null);
      if(visible[name])count++;
      setAttr(part,'data-cp-previous',stale[name==='cache'?config.cacheScope:name]?'1':null);
    }
    const hasReading=count>0 || (config.usageMode==='compact' &&
      ((config.contextCapsule && contextKnown) || (config.cacheHitRate && cache?.rate!=null)));
    setAttr(bar,'hidden',hasReading?null:'');
    setAttr(bar,'tabindex',hasReading?'0':'-1');
    if(!hasReading){closeDetails();return;}
    setAttr(bar,'aria-label',waiting?text('对话用量，含上次读数','Conversation usage, includes prior readings'):
      text('对话用量','Conversation usage'));
    bar.style.setProperty('--cp-ring',String(100-(percent??0)));
    setAttr(bar,'data-cp-band',band);
    const zoom=box.currentCSSZoom || 1;
    const measure=tight=>{
      setAttr(bar,'data-cp-tight',tight?'1':null);
      // Reserve spare digits at the end using the selected font size.
      if(fields.ttft && visible.ttft){
        bar.style.setProperty('--cp-time-width',fields.ttft.getBoundingClientRect().width/zoom+'px');
      }else bar.style.removeProperty('--cp-time-width');
      return bar.offsetWidth;
    };
    anchor=meter || model;
    const actions=box.querySelectorAll('button,[role="button"],[data-composer-leading-controls],'+menuTrigger);
    watchControls([...(anchor?[anchor]:[]),...actions,...box.querySelectorAll('[data-composer-trailing-controls],[data-composer-input-layout],.ProseMirror')]);
    // Pin the left edge to Permissions so changing counters grow toward
    // the model picker. Older composers only have the trailing anchor.
    const permissions=box.querySelector('[data-composer-navigation-target="permissions"]');
    const start=permissions?.getBoundingClientRect();
    const slot=anchor?.getBoundingClientRect();
    const rect=box.getBoundingClientRect();
    const leading=!!(start?.width && start.height);
    const ref=leading?start:slot;
    let inline=false;
    if(ref?.width && ref.height && getComputedStyle(box).position!=='static'){
      const y=ref.top+ref.height/2;
      // Leave room for the next reading before moving a wrapped capsule
      // back beside Permissions. Only the fit check consumes this reserve.
      const reserve=leading && bar.dataset.cpStats==='row' ? 6 : 0;
      const origin=leading?start.right+7*zoom:slot.left-9*zoom;
      let room=leading?rect.right-origin-9*zoom:origin-rect.left-9*zoom;
      // Count the hidden native ring as usable space, up to the model button.
      if(leading && !(meter && config.hideNativeRing) && slot?.width && slot.left>start.right)
        room=Math.min(room,slot.left-origin-6*zoom);
      // Measure only controls sharing the toolbar, including single-line editors.
      const avoid=r=>{
        if(!r?.width || r.bottom<=y-11*zoom || r.top>=y+11*zoom)return;
        if(leading && r.right>origin-6*zoom)room=Math.min(room,r.left-origin-6*zoom);
        if(!leading && r.left<origin+6*zoom)room=Math.min(room,origin-r.right-6*zoom);
      };
      avoid(box.querySelector('[data-composer-input-layout],.ProseMirror')?.getBoundingClientRect());
      for(const item of actions){
        if(leading && item.contains(permissions))continue;
        avoid(item.getBoundingClientRect());
      }
      const available=room/zoom-reserve;
      // Don't toggle fonts on every streaming update in a narrow pane.
      const tight=bar.hasAttribute('data-cp-tight') && available<normalWidth;
      let width=measure(tight);
      if(!tight){
        normalWidth=width;
        if(width>available)width=measure(true);
      }
      inline=width<=available && origin>rect.left+9*zoom && origin<rect.right-9*zoom &&
        y>rect.top+11*zoom && y<rect.bottom-11*zoom;
      if(inline){
        bar.style.left=(origin-rect.left)/zoom-box.clientLeft+'px';
        bar.style.setProperty('--cp-usage-y',(y-rect.top)/zoom-box.clientTop+box.scrollTop+'px');
      }
    }
    setAttr(bar,'data-cp-after-permissions',inline && leading?'1':null);
    setAttr(bar,'data-cp-stats',inline?'inline':'row');
    // Absolute toolbars leave no space in the flow. Always measure from
    // the row's original position so repeated readings don't add margins.
    if(inline){
      bar.style.marginTop='';
      setAttr(bar,'data-cp-grow',null);
    }else{
      const tools=box.querySelector('[data-composer-body]');
      const row=bar.getBoundingClientRect();
      const prior=parseFloat(bar.style.marginTop)||0;
      let gap=0;
      if(tools && getComputedStyle(tools).position==='absolute'){
        const bounds=tools.getBoundingClientRect();
        const offset=(bounds.bottom-row.top)/zoom+prior;
        gap=Math.max(0,Math.min(Math.ceil(bounds.height/zoom)+12,Math.ceil(offset)));
      }
      bar.style.marginTop=gap?gap+'px':'';
      // A fixed-height editor may have less than one line left. Only
      // relax its minimum when the row actually overflows the surface.
      if(row.bottom+(gap-prior)*zoom>box.getBoundingClientRect().bottom)
        setAttr(bar,'data-cp-grow','1');
    }
    updateDetails();
  }
  return {apply,render,release,reading,invalidate,checkView};
}

// Keep both control sets mounted when focus moves. The active composer
// alone owns the mascot, glow and task feedback.
function mountComposerGroup(onPicker){
  const windowStats={history:new Map(),timings:new Map(),journal:createUsageJournal()};
  const primary=mountComposerControls(onPicker,windowStats,true);
  let side,mainBox,sideBox;
  function apply(visible,active,running){
    const target=isSide=>visible.find(b=>b===active && !!b.closest(sideChatPane)===isSide) ||
      visible.find(b=>!!b.closest(sideChatPane)===isSide);
    mainBox=target(false);
    sideBox=target(true);
    const busy=box=>box===active?running:!!box?.querySelector(stopControl);
    primary.apply(mainBox,busy(mainBox));
    if(sideBox){
      side??=mountComposerControls(onPicker,windowStats,false);
      side.apply(sideBox,busy(sideBox));
    }else if(side){
      side.destroy();side=null;
    }
  }
  function destroy(){
    windowStats.journal.configure(false);
    primary.destroy();side?.destroy();
    side=mainBox=sideBox=null;
  }
  return {apply,destroy,split:()=>!!side,
    detached:()=>mainBox?.isConnected===false || sideBox?.isConnected===false,
    turnChanged(){primary.turnChanged();side?.turnChanged();},
    checkView(){primary.checkView();side?.checkView();},
    scrollHold(value){primary.scrollHold(value);side?.scrollHold(value);}
  };
}
function mountComposerControls(onPicker,windowStats,primary) {
  const usageBar=mountUsageCapsule(schedule,windowStats,primary);
  let expanded=false, held=false, pending=false, running=false;
  let box, meter, tip, strip, frame=0, railDirty=false;
  const traySel='[data-composer-attachments]';
  const tileSel='[class~="group/composer-attachment"],[data-composer-attachment],.composer-attachment-surface';
  const controls='[data-composer-trailing-controls],[data-composer-navigation-target="permissions"],'+menuTrigger;
  const removeSel=':is(button,[role="button"]):is([aria-label*="移除"],[aria-label*="删除"],[aria-label*="刪除"],[aria-label*="Remove" i],[aria-label*="Delete" i],[title^="移除"],[title^="删除"],[title^="Remove" i],[data-attachment-remove],[data-testid*="remove-attachment"])';
  const marked=new Set();
  const resize=new ResizeObserver(()=>{railDirty=true;schedule();});
  const changes=new MutationObserver(events=>{
    for(const ev of events) {
      if(ev.attributeName==='data-question-open'){schedule();continue;}
      if (ev.target.closest?.('.ProseMirror,.cp-rig-mascot-actor,.cp-usage')) continue;
      const nodes=[...ev.addedNodes,...ev.removedNodes];
      const affects=selector=>ev.target.closest?.(selector) ||
        nodes.some(n=>n.nodeType===1 && (n.matches(selector)||n.querySelector(selector)));
      if (affects(traySel)) {railDirty=true;schedule();}
      else if(ev.target===meter || ev.attributeName?.includes('layout') || affects(controls)) schedule();
    }
  });
  function schedule(){
    if(held){pending=true;return;}
    if(box && !frame && !disposed) frame=requestAnimationFrame(update);
  }
  function scrollHold(value){
    held=value;
    if(held && frame){
      cancelAnimationFrame(frame);frame=0;pending=true;
    }else if(!held && pending){
      pending=false;schedule();
    }
  }
  function unmarkTip(){
    tip?.removeAttribute('data-cp-context-panel');
    tip?.style.removeProperty('--cp-usage');
    tip=null;
  }
  function gauge() {
    const model=box.querySelector('[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]');
    const trigger=model?.parentElement?.querySelector('span[aria-label]:has(svg circle[stroke-dasharray])') ||
      box.querySelector('[aria-label^="上下文用量"],[aria-label^="Context usage" i],[data-context-usage]');
    if (meter!==trigger) {
      meter?.removeAttribute('data-cp-context');
      meter?.removeAttribute('data-cp-context-source');
      meter=trigger;
    }
    const label=meter?.getAttribute('aria-label') || '';
    const percentage=label.match(/(\d{1,3}(?:[.,]\d+)?)\s*[%％]/);
    let usage=percentage ? Math.min(100,Number(percentage[1].replace(',','.'))) : null;
    const data=usageBar.reading(meter);
    if(usage==null && (config.contextCapsule || config.outputTps || config.usageMode==='full'))usage=data?.context??null;
    const band=usageBand(usage);
    if (meter) {
      setAttr(meter,'data-cp-context',band);
      setAttr(meter,'data-cp-context-source',config.hideNativeRing?'prism':null);
    }
    usageBar.render(meter,model,usage,band,running);
    const current=usage==null || !meter ? null : (meter.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean)
      .map(id=>doc.getElementById(id)).find(n=>n?.matches('[role="tooltip"]:not([hidden])')) || null;
    // Read expansion from the current box so dismissed or replaced triggers
    // (including keyboard-opened permissions) cannot leave the optics on hold.
    // Descriptions may persist after hover. Only expanded menus warrant
    // a sustained hold. Tooltip changes get the short transition budget.
    const open=!!box.querySelector(':is('+menuTrigger+')[aria-expanded="true"]');
    if (open!==expanded || tip!==current) {expanded=open;onPicker(open);}
    if (tip!==current) { unmarkTip(); tip=current; }
    if (!tip) return;
    setAttr(tip,'data-cp-context-panel',band);
    tip.style.setProperty('--cp-usage',usage+'%');
  }

  function mark(el,attr){
    marked.add(el);
    setAttr(el,'data-cp-'+attr,'');
  }
  function clearRail(){
    for(const el of marked) {
      for(const key of ['rail','tile','thumb','remove','remove-wrap']) el.removeAttribute('data-cp-'+key);
      el.style.removeProperty('--cp-thumb-size');
    }
    marked.clear();
  }
  function reveal(tile){
    if(!strip || !tile || strip.scrollWidth<=strip.clientWidth) return;
    const outer=strip.getBoundingClientRect(), inner=tile.getBoundingClientRect();
    const shift=inner.right>outer.right-9 ? inner.right-outer.right+10 :
      inner.left<outer.left+9 ? inner.left-outer.left-10 : 0;
    if (Math.abs(shift)>1) strip.scrollBy({left:shift,behavior:'instant'});
  }
  function rail() {
    const tray=box.querySelector(traySel);
    const nodes=tray?[...tray.querySelectorAll(tileSel)]:[];
    const markers=nodes.filter(n=>!n.parentElement?.closest(tileSel) && n.getClientRects().length);
    if (!markers.length && tray) {
      for(const img of tray.querySelectorAll('img,video')) {
        const card=img.parentElement;
        if(img.offsetWidth>=60 && card && card!==tray &&
          !card.hasAttribute('data-composer-attachments-scroll-container') &&
          card.querySelectorAll('img,video').length===1) markers.push(card);
      }
    }
    // A preview and its remove button can be siblings. Use a separate
    // containing block per card, never the row shared by multiple previews.
    const tiles=[...new Set(markers.map(n=>{
      for(let outer=n.parentElement;outer && outer!==tray && !outer.hasAttribute('data-composer-attachments-scroll-container');outer=outer.parentElement){
        if (n.querySelector(removeSel) || markers.some(m=>m!==n && outer.contains(m))) break;
        if (outer.querySelector(removeSel) && outer.offsetWidth<=n.offsetWidth+18) return outer;
      }
      return n;
    }))];
    const tail=tiles.at(-1);
    // A removal or a responsive resize can change the last visible card
    // without adding a new attachment. Preserve the user's scroll position.
    const added=tail && !marked.has(tail);
    // Width measurements must start from the host's own boxes after removal.
    clearRail();
    if(!tail) {
      if(strip) resize.unobserve(strip);
      strip=null;
      return;
    }
    let row=tail.parentElement;
    while (row!==tray && !tiles.every(el=>row.contains(el))) row=row.parentElement;
    let viewport=tray.querySelector('[data-composer-attachments-scroll-container]');
    for(let el=row;el && el!==tray;el=el.parentElement) {
      if (/^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) {viewport=el;break;}
    }
    viewport ||= row;
    if(strip!==viewport) {
      if(strip) resize.unobserve(strip);
      strip=viewport;
      resize.observe(strip);
    }
    const rowStyle=getComputedStyle(row);
    const gap=parseFloat(rowStyle.columnGap)||8;
    const inset=Math.max(12,parseFloat(rowStyle.paddingInlineStart)||0,parseFloat(rowStyle.paddingInlineEnd)||0);
    const count=Math.min(6,tiles.length);
    const space=Math.min(strip.clientWidth||box.clientWidth,tray.clientWidth||box.clientWidth,box.clientWidth);
    const dim=Math.max(76,Math.floor((space-2*inset-gap*(count-1)-4)/count));
    const records=tiles.map(tile=>{
      const rect=tile.getBoundingClientRect();
      const square=rect.width>=60 && rect.width<190 && Math.abs(rect.width-rect.height)<16;
      const staticTile=getComputedStyle(tile).position==='static';
      const targets=[];
      // Only shrink square media, never a rectangular file name, chip or control.
      if (square && rect.width>dim) {
        for(let el=tile;el && el!==row;el=el.parentElement) {
          const r=el.getBoundingClientRect();
          if(Math.abs(r.width-rect.width)<6 && Math.abs(r.height-rect.height)<6) targets.push(el);
        }
      }
      const remove=tile.querySelector(removeSel) ||
        [...tile.querySelectorAll('button[aria-label],[role="button"][aria-label]')].find(n=>{
          const r=n.getBoundingClientRect();
          return r.width>0 && r.width<=32 && r.height<=32 && getComputedStyle(n).position==='absolute';
        });
      const wrapper=remove?.parentElement;
      const absolute=wrapper && wrapper!==tile && getComputedStyle(wrapper).position==='absolute' &&
        wrapper.offsetWidth<=40 && wrapper.offsetHeight<=40;
      return {tile,targets,remove,staticTile,cover:absolute?wrapper:null};
    });
    mark(strip,'rail');
    for(const {tile,targets,remove,cover,staticTile} of records) {
      mark(tile,'tile');
      if (staticTile) setAttr(tile,'data-cp-tile','relative');
      for(const node of targets) {
        mark(node,'thumb');
        node.style.setProperty('--cp-thumb-size',dim+'px');
      }
      if(remove) mark(remove,'remove');
      if(cover) mark(cover,'remove-wrap');
    }
    if (added) reveal(tail);
  }
  function update(){
    frame=0;
    if (!box?.isConnected || disposed) return;
    gauge();
    if (railDirty) {railDirty=false;rail();}
  }
  function focus(ev) {
    const tile=ev.target.closest?.('[data-cp-tile]');
    if(tile && strip?.contains(tile)) reveal(tile);
  }
  function release(){
    cancelAnimationFrame(frame);frame=0;
    usageBar.release();
    changes.disconnect();resize.disconnect();
    box?.removeEventListener('focusin',focus);
    meter?.removeAttribute('data-cp-context');
    meter?.removeAttribute('data-cp-context-source');
    clearRail();unmarkTip();
    box=meter=strip=null;expanded=false;
  }
  function apply(next,busy) {
    if(running!==busy){running=busy;schedule();}
    if (box===next) {if(box)usageBar.apply(box);return;}
    release();
    if(!next) return;
    box=next;
    usageBar.apply(box);
    railDirty=true;
    changes.observe(box,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-describedby','aria-label','aria-expanded','data-visible-attachments','data-composer-layout','data-composer-input-layout','data-rich-text-layout','data-question-open']});
    // Only observe the anchor chain of this composer, never sibling panes.
    for(let n=box.parentElement;n && n!==doc.body;n=n.parentElement){
      changes.observe(n,{attributes:true,attributeFilter:['data-question-open']});
      if(n.matches('[data-thread-scroll-footer],[data-app-shell-main-surface]'))break;
    }
    resize.observe(box);
    box.addEventListener('focusin',focus);
    if(config.performanceMode)schedule();else update();
  }
  return {apply,scrollHold,destroy:release,turnChanged:usageBar.invalidate,checkView:usageBar.checkView};
}

// Opt-in, renderer-only calendar. Only [tokens, session visits] per local
// calendar day reach disk. Cumulative snapshots, IDs and per-window ownership
// are transient and never cross the host binding.
function mountTokenCalendar(){
  const key='codex-prism:heat-v1', history='codex-prism:heat-days-v1';
  const ranges=['7','30','all'];
  const count=n=>Number.isSafeInteger(n) && n>=0;
  const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  function dayOffset(offset,date=new Date()){
    return new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset,12);
  }
  function load(name){
    try{
      const raw=win.localStorage.getItem(name);
      if(raw && raw.length<=32768)return JSON.parse(raw);
    }catch{}
    return null;
  }
  function readPrefs(){
    const x=load(key);
    return {enabled:x?.enabled===true,show:x?.show!==false,range:ranges.includes(x?.range)?x.range:'all',
      revision:count(x?.revision)?x.revision:0};
  }
  function readDays(){
    const data=load(history), result={};
    if(!data || typeof data!=='object')return result;
    const oldest=dayKey(dayOffset(-364)),today=dayKey(new Date());
    for(const [day,pair] of Object.entries(data)){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<oldest||day>today||
         !Array.isArray(pair)||pair.length!==2||!pair.every(count)||!pair[0])continue;
      result[day]=pair;
    }
    return result;
  }
  let prefs=readPrefs(),days=prefs.enabled?readDays():{},box,area,root,dirty=false,saveTimer,clock;
  const cursors=new Map();
  const warn=()=>dock?.toast(text('本机存储不可用，未能保存用量。','Local storage unavailable. Usage could not be saved.'));
  const active=()=>prefs.enabled && config.enabled && !disposed;
  function save(){
    clearTimeout(saveTimer);saveTimer=0;
    if(!dirty)return;
    const live=readPrefs();
    if(!live.enabled || live.revision!==prefs.revision)return;
    const cutoff=dayKey(dayOffset(-364));
    for(const day of Object.keys(days))if(day<cutoff)delete days[day];
    try{win.localStorage.setItem(history,JSON.stringify(days));dirty=false;}
    catch{warn();}
  }
  function change(patch,erase=false){
    save();
    const before=readPrefs(),next={...before,...patch};
    if(erase || before.enabled!==next.enabled)next.revision++;
    try{
      win.localStorage.setItem(key,JSON.stringify(next));
      if(erase)win.localStorage.removeItem(history);
    }catch{warn();return;}
    sync();
  }
  function sync(){
    const next=readPrefs();
    if(next.revision!==prefs.revision || next.enabled!==prefs.enabled){
      clearTimeout(saveTimer);saveTimer=0;dirty=false;cursors.clear();
      days=next.enabled?readDays():{};
    }
    prefs=next;
    refresh(true);
    dock?.apply();
  }
  listen(win,'storage',e=>{
    if(e.key===key || e.key===null)sync();
    if(e.key===history && prefs.enabled && !dirty){days=readDays();render();}
  });
  listen(win,'pagehide',save);
  listen(doc,'visibilitychange',()=>{if(doc.hidden)save();else refresh();});

  // Codex reports a thread-wide cumulative total. Never book earlier history
  // on startup. A first snapshot without a last request is only a baseline.
  function tokens(sample){
    if(count(sample?.inputTokens) && count(sample.outputTokens)){
      const sum=sample.inputTokens+sample.outputTokens;
      return count(sum)?sum:null;
    }
    return count(sample?.totalTokens)?sample.totalTokens:null;
  }
  function record(owner,total,last){
    const prev=cursors.get(owner);
    if(prev && total<=prev.total)return;
    const delta=prev ? total-prev.total : (last!=null && last<=total ? last : 0);
    const day=dayKey(new Date());
    cursors.delete(owner);
    cursors.set(owner,{total,day:delta?day:prev?.day});
    if(cursors.size>512)cursors.delete(cursors.keys().next().value);
    if(!delta || !writer)return;
    const [used,visits]=days[day]||[0,0];
    if(!count(used+delta))return;
    days[day]=[used+delta,visits+Number(prev?.day!==day)];
    dirty=true;
    if(!saveTimer)saveTimer=setTimeout(save,250);
    render();
  }
  // Only one window writes. Mirrors retain the same in-memory high-water
  // marks so the next writer can take over when a window closes. No thread
  // names or identifiers travel over the channel, only a per-process digest.
  let bus,writer=false,lease,release,serial=Promise.resolve();
  function disconnect(){
    save();
    lease?.abort();release?.();bus?.close();
    lease=release=bus=null;writer=false;cursors.clear();
  }
  function connect(){
    if(!active()){if(lease)disconnect();return;}
    if(lease)return;
    lease=new AbortController();
    const {signal}=lease;
    win.addEventListener('message',report,{signal});
    const name='codex-prism:heat:'+instance;
    try{
      bus=new win.BroadcastChannel(name);
      bus.onmessage=({data})=>{
        if(!active() || signal.aborted || !data || data.revision!==prefs.revision ||
           typeof data.owner!=='string' || !/^[0-9a-f]{32}$/.test(data.owner) ||
           !count(data.total) || !(data.last===null || count(data.last)))return;
        record(data.owner,data.total,data.last);
      };
    }catch{}
    const fallback=()=>{if(!signal.aborted)writer=location.pathname==='/index.html';};
    if(!win.navigator.locks || !bus){fallback();return;}
    win.navigator.locks.request(name,{signal},()=>{
      if(signal.aborted)return;
      days=readDays();writer=true;render();
      return new Promise(done=>{release=done;});
    }).catch(fallback);
  }
  function publish(id,total,last){
    if(!bus || !win.crypto?.subtle){if(writer)record(id,total,last);return;}
    const {revision}=prefs,{signal}=lease;
    serial=serial.then(async()=>{
      if(signal.aborted || revision!==prefs.revision)return;
      const bytes=new TextEncoder().encode(instance+'\nheat\n'+id);
      const hash=await win.crypto.subtle.digest('SHA-256',bytes);
      if(signal.aborted || revision!==prefs.revision || !active())return;
      const owner=Array.from(new Uint8Array(hash,0,16),n=>n.toString(16).padStart(2,'0')).join('');
      bus.postMessage({owner,total,last,revision});
      record(owner,total,last);
    }).catch(()=>{});
  }
  function report(e){
    const msg=e.data;
    if(!active() || e.source!==win || e.origin!==win.location.origin ||
       msg?.type!=='mcp-notification' || msg.method!=='thread/tokenUsage/updated')return;
    const {threadId,tokenUsage}=msg.params||{},host=msg.hostId||'local';
    if(![threadId,host].every(id=>typeof id==='string' && /^[\w.:-]{1,160}$/.test(id)))return;
    const total=tokens(tokenUsage?.total);
    if(total!=null && lease)publish(taskThread(host,threadId),total,tokens(tokenUsage?.last));
  }

  // The home view owns a single static calendar. A changing token counter
  // updates the totals and cell shades without rebuilding the grid or focus.
  let view,paint=0;
  // The calendar is optional. Remember the space it needed before hiding it
  // so that the resulting layout change cannot immediately show it again.
  let fitFrame=0, restoreSpace=null;
  const fitObserver=new ResizeObserver(scheduleFit);
  function scheduleFit(){
    if(!fitFrame && root)fitFrame=requestAnimationFrame(()=>{
      fitFrame=0;
      if(!root?.isConnected || !box?.isConnected)return;
      const home=root.nextElementSibling;
      if(!home)return;
      const editor=box.getBoundingClientRect(), group=home.getBoundingClientRect();
      const space=innerHeight-Math.max(editor.height,group.height);
      if(restoreSpace!==null){
        if(space<restoreSpace)return;
        restoreSpace=null;
        root.hidden=false;
        scheduleFit();
        return;
      }
      const excess=Math.max(editor.bottom,group.bottom)-innerHeight+8;
      if(excess>0 && root.getBoundingClientRect().height>0){
        restoreSpace=space+excess+2;
        root.hidden=true;
      }
    });
  }
  function clearCard(){
    if(!root)return;
    fitObserver.disconnect();
    win.removeEventListener('resize',scheduleFit);
    cancelAnimationFrame(fitFrame);fitFrame=0;restoreSpace=null;
    clearTimeout(clock);cancelAnimationFrame(paint);paint=0;
    root.remove();root=view=null;
  }
  function calendar(today,locale){
    const cn=locale==='zh-CN';
    const format=new Intl.NumberFormat(locale);
    const compact=new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:2});
    const dateFormat=new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',year:'numeric'});
    const total=el('strong'),active=el('strong'),sessions=el('strong');
    active.dataset.active='';sessions.dataset.sessions='';
    const metric=(label,value,title)=>{const m=el('div','cp-heat-metric',el('span','',label),value);m.title=title;return m;};
    const tabs=el('div','cp-heat-ranges');
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label',text('统计范围','Period'));
    for(const [i,label] of [text('近 7 天','7 days'),text('近 30 天','30 days'),text('全部','All')].entries()){
      const b=button('',label,()=>change({range:ranges[i]}));
      tabs.append(b);
    }
    const head=el('div','cp-heat-head',
      metric(text('Token 用量','Tokens'),total,text('输入与输出合计，缓存输入仅计一次','Input plus output, cached input counted once')),
      metric(text('活跃天数','Active days'),active,text('收到新增用量的日期数','Days with new usage')),
      metric(text('会话次数','Sessions'),sessions,text('同一会话每天计一次，重启后重新计次','Once per session per day. Restarts start a new count.')),tabs);
    const grid=el('div','cp-heat-grid'),months=el('div','cp-heat-months');
    const labels=el('div','cp-heat-labels');
    for(const label of cn?['一','','三','','五','','日']:['M','','W','','F','','S'])labels.append(el('span','',label));
    const canvas=el('div','cp-heat-canvas',months,grid);
    const scroller=el('div','cp-heat-scroll',canvas);
    const legend=el('div','cp-heat-key',text('少','Less'));
    for(let i=0;i<=4;i++){const swatch=el('i');swatch.dataset.level=i;legend.append(swatch);}
    legend.append(text('多','More'));
    const readout=el('output'),cells=[];
    const now=new Date(),weekday=(now.getDay()+6)%7;
    const monthFormat=new Intl.DateTimeFormat(locale,{month:'short'});
    for(let pos=0;pos<53*7;pos++){
      const age=364+weekday-pos;
      if(age<0 || age>364){grid.append(el('span'));continue;}
      const d=dayOffset(-age,now),day=dayKey(d),col=Math.floor(pos/7);
      if(d.getDate()===1 && col<51){
        const label=el('span','',monthFormat.format(d));
        label.style.gridColumn=String(col+1);months.append(label);
      }
      const cell=el('span');cell.dataset.day=day;
      cell.setAttribute('role','img');cell.tabIndex=age===0?0:-1;
      if(!age)cell.setAttribute('aria-current','date');
      cells.push({day,cell,age});grid.append(cell);
    }
    const summary=()=>days[today]
      ?text('今天','Today')+'  ·  '+format.format(days[today][0])+' tokens'
      :text('从开启时开始统计','Counts start when enabled');
    const describe=day=>dateFormat.format(new Date(day+'T12:00:00'))+'  ·  '+format.format(days[day]?.[0]||0)+' tokens';
    const show=e=>{if(e.target.dataset.day)readout.textContent=describe(e.target.dataset.day);};
    const reset=()=>{readout.textContent=summary();};
    grid.onpointerover=show;grid.onpointerleave=reset;
    grid.addEventListener('focusin',show);grid.addEventListener('focusout',reset);
    grid.onkeydown=e=>{
      const n=({ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7})[e.key];
      if(!n)return;
      const i=cells.findIndex(({cell})=>cell===e.target);
      if(i<0)return;
      e.preventDefault();e.stopPropagation();
      const next=cells[Math.max(0,Math.min(i+n,cells.length-1))].cell;
      e.target.tabIndex=-1;next.tabIndex=0;next.focus();
    };
    root.setAttribute('aria-label',text('每日 Token 用量热力图','Daily token heatmap'));
    root.replaceChildren(head,el('div','cp-heat-chart',labels,scroller),el('div','cp-heat-foot',readout,legend));
    scroller.scrollLeft=scroller.scrollWidth;
    clearTimeout(clock);
    clock=setTimeout(()=>{if(!disposed && root)render();},new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime()-now.getTime()+100);
    return {today,locale,update(){
      let sum=0,visits=0,used=0,peak=1;
      const span=prefs.range==='all'?365:Number(prefs.range);
      for(const {day,age} of cells){
        const pair=days[day];
        if(age>=span || !pair)continue;
        sum+=pair[0];visits+=pair[1];used++;peak=Math.max(peak,pair[0]);
      }
      total.dataset.total=sum;total.title=format.format(sum)+' tokens';
      total.textContent=sum>=1000000?compact.format(sum):format.format(sum);
      active.textContent=format.format(used);sessions.textContent=format.format(visits);
      ranges.forEach((range,i)=>pressed(tabs.children[i],prefs.range===range));
      for(const {day,age,cell} of cells){
        const n=days[day]?.[0]||0;
        const level=age>=span?'off':n?Math.ceil(4*Math.sqrt(n/peak)):0;
        setAttr(cell,'data-level',level);
        if(cell.dataset.count!==String(n)){
          cell.dataset.count=n;
          cell.setAttribute('aria-label',describe(day));
        }
      }
      const focused=grid.querySelector(':focus')||grid.querySelector('[data-day]:hover');
      if(focused)show({target:focused});else reset();
    }};
  }
  function render(){
    if(!root || doc.hidden || paint)return;
    paint=requestAnimationFrame(()=>{
      paint=0;
      if(!root || disposed || doc.hidden)return;
      const today=dayKey(new Date()),locale=text('zh-CN','en-US');
      if(view?.today!==today || view.locale!==locale){
        view=calendar(today,locale);
      }
      view.update();
    });
  }
  function refresh(force=false){
    connect();
    if(!active() || !prefs.show || !box?.isConnected || !area || doc.hidden)return clearCard();
    const home=box.closest('[data-composer-placement="home"]');
    if(!home || home.closest('[data-floating-chat-surface],[data-question-open]'))return clearCard();
    // Keep the entire native composer (including its rail and pet stage)
    // together. The below-composer slot belongs to Codex's suggestions.
    if(root?.isConnected && root.nextElementSibling===home){
      if(force || view?.locale!==text('zh-CN','en-US'))render();
      return;
    }
    clearCard();
    root=el('section','cp-heat');
    root.id='codex-prism-heatmap';
    home.before(root);
    fitObserver.observe(root);fitObserver.observe(home);fitObserver.observe(box);
    win.addEventListener('resize',scheduleFit);
    scheduleFit();
    render();
  }
  return {
    get prefs(){return prefs;},
    change,place(node,pane){box=node;area=pane;refresh();},
    destroy(){disconnect();clearCard();},
  };
}
