/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for Wallpaper Engine support. */
/* Renderer coordinator · Codex Prism · GPL-3.0-only · 2026-12-14 · Modified 2026-12-18 */
let config = initial, disposed = false, dock, effects, mascot, caret, paper, colors, styleEl;
let thumbs = Object.create(null), heat;
const lifetime = new AbortController();
const reducedQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
const listen = (target, event, fn, options = {}) =>
  target?.addEventListener(event, fn, { ...options, signal: lifetime.signal });
const setAttr = (el, name, val) => {
  if (val == null) el.removeAttribute(name);
  else if (el.getAttribute(name) !== String(val)) el.setAttribute(name, String(val));
};
const mode = () => config.themeMode === 'auto' ? (de.dataset.theme === 'light' ? 'light' : 'dark') : config.themeMode;
const palette = () => mode() === 'dark' ? config.darkPalette : config.lightPreset;
const spectrum = () => config.accent !== 'follow' ? config.accent :
  ['warm', 'alabaster'].includes(palette()) ? 'warm' : 'default';
const motion = () => config.enabled && !reducedQuery.matches && de.dataset.reducedMotion !== 'true' ? config.motionLevel : 'off';
const moving = () => ['smooth', 'ultra'].includes(motion());
const text = (zh, en) => (config.language === 'auto' ? de.lang || navigator.language : config.language).startsWith('zh') ? zh : en;
const composerSel = '[data-composer-surface-variant]';
const titlebarSel = 'header[data-app-shell-titlebar="true"]';
// Both the caret and the rim follow sidebar width changes, including 26.1212.
const layoutSel = '[data-app-shell-main-pane],[data-app-shell-left-panel-appearance],[data-app-shell-workspace-row] > aside:has([data-sidebar-navigation-root])';
const editorSel = composerSel + ' :is(.ProseMirror, [contenteditable="true"], textarea)';
const styleVar = (name, value) => de.style.setProperty('--codex-prism-' + name, value);

function sendHost(payload) {
  if (disposed || typeof win.__codexPrismHostCall !== 'function') return false;
  win.__codexPrismHostCall(JSON.stringify(payload));
  return true;
}

// A signed UI can run on the unmodified 0.2.0 daemon. It only understands
// the old, combined winter flag. Keep that flag intact for offline rollback.
// This key contains appearance choices only, never host state or media.
function viewPreferences() {
  const key='codex-prism:view-v1';
  const legacy=!Object.hasOwn(initial.mascot,'winterPets');
  // Keep 0.2.x rollback independent of the 0.2.0 appearance migration.
  // Persist only display choices. Usage samples never leave the renderer.
  const usageKey='codex-prism:usage-v1';
  // All hosts through 0.3.6 filter this field. Keep the independent choice
  // separate so a rollback can still update the original three switches.
  const ringKey='codex-prism:ring-v1';
  const oldRing=!Object.hasOwn(initial,'hideNativeRing');
  function readRing(){
    try{
      const value=win.localStorage.getItem(ringKey);
      if(value==='1' || value==='0')return value==='1';
    }catch{}
    return null;
  }
  let pendingRing=readRing();
  function clearRing(){
    pendingRing=null;
    try{win.localStorage.removeItem(ringKey);}catch{}
  }
  const switches=['contextCapsule','cacheHitRate','outputTps'];
  const usageKeys=[...switches,'cacheScope'];
  const oldUsage=!Object.hasOwn(initial,'cacheScope');
  const topKeys=['dotBackground','immersiveTitle','titleStyle'];
  const petKeys=['customTeam','lineup','winter','winterPets','snow'];
  const pick=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,obj[k]]));
  const select=cfg=>({...pick(cfg,topKeys),mascot:pick(cfg.mascot,petKeys)});
  const list=items=>Array.isArray(items) && items.length<=petKinds.length &&
    new Set(items).size===items.length && items.every(k=>petKinds.includes(k));
  function read() {
    try {
      const raw=win.localStorage.getItem(key);
      if(!raw || raw.length>1024)return null;
      const obj=JSON.parse(raw), pet=obj?.mascot;
      if(!pet || !['clear','mist','veil'].includes(obj.titleStyle) ||
        ![obj.dotBackground,obj.immersiveTitle,pet.customTeam,pet.winter,pet.snow].every(v=>typeof v==='boolean') ||
        !list(pet.lineup) || (pet.customTeam && !pet.lineup.length) ||
        !list(pet.winterPets) || (pet.winter && !pet.winterPets.length))return null;
      return select(obj);
    } catch { return null; }
  }
  function readSwitches() {
    try {
      const raw=win.localStorage.getItem(usageKey);
      if(!raw || raw.length>160)return null;
      const data=JSON.parse(raw);
      if(switches.every(k=>typeof data?.[k]==='boolean'))return {
        ...pick(data,switches),cacheScope:data.cacheScope==='request'?'request':'session'
      };
    } catch {}
    return null;
  }
  function clearSwitches(){
    pending=null;
    try { win.localStorage.removeItem(usageKey); } catch {}
  }
  let saved=read(), pending=readSwitches(), host=initial;
  const usage=()=>pending || {
    contextCapsule:host.contextCapsule!==false,cacheHitRate:host.cacheHitRate!==false,
    outputTps:host.outputTps!==false,cacheScope:host.cacheScope==='request'?'request':'session'
  };
  const merge=(cfg,view)=>({...cfg,...view,mascot:{...cfg.mascot,...view.mascot}});
  function receive(next) {
    host=next;
    next={...next,...usage(),hideNativeRing:pendingRing??(!oldRing && host.hideNativeRing===true)};
    if(saved)return merge(next,saved);
    if(!legacy)return next;
    return merge(next,{dotBackground:true,immersiveTitle:true,titleStyle:'veil',
      mascot:{customTeam:false,lineup:[],winterPets:petKinds,snow:next.mascot.winter}});
  }
  function clear() {
    saved=null;
    try { win.localStorage.removeItem(key); } catch {}
  }
  function reset() {
    if(sendHost({type:'resetConfig'})){
      win.__codexPrismEnginePanel?.disable();
      clear();clearSwitches();clearRing();
      if(heat.prefs.enabled)heat.change({enabled:false,show:true,range:'all'});
    }
    else dock.offline();
  }
  function save(patch) {
    if(oldRing && Object.hasOwn(patch,'hideNativeRing')){
      pendingRing=config.hideNativeRing;
      try {win.localStorage.setItem(ringKey,pendingRing?'1':'0');}
      catch {dock.toast(text('仅在当前窗口生效','Changes apply to this window only.'));}
      patch={...patch};
      delete patch.hideNativeRing;
      if(!Object.keys(patch).length)return;
    }
    if(oldUsage && usageKeys.some(k=>Object.hasOwn(patch,k))){
      pending=pick(config,usageKeys);
      try {win.localStorage.setItem(usageKey,JSON.stringify(pending));}
      catch {dock.toast(text('仅在当前窗口生效','Changes apply to this window only.'));}
      patch={...patch};
      for(const k of usageKeys)delete patch[k];
      if(!Object.keys(patch).length)return;
    }
    const migrate=!oldUsage && pending;
    if(migrate)patch={...patch,...pick(config,usageKeys)};
    const migrateRing=!oldRing && pendingRing!==null;
    if(migrateRing)patch={...patch,hideNativeRing:config.hideNativeRing};
    if(!legacy){
      // After installing the full build, carry over the hot UI choices on
      // the first explicit save. No writes during startup or host sync.
      const out=saved ? merge(patch,select(config)) : patch;
      if(!sendHost({type:'patchConfig',patch:out,...(Object.hasOwn(out,'localMetrics')?{access:updateAccess}:{})}))return dock.offline();
      if(saved)clear();
      if(migrate)clearSwitches();
      if(migrateRing)clearRing();
      return;
    }
    const out={...patch,mascot:{...patch.mascot}};
    let changed=false;
    for(const [obj,keys] of [[out,topKeys],[out.mascot,petKeys]]){
      for(const k of keys)if(Object.hasOwn(obj,k)){delete obj[k];changed=true;}
    }
    if(!Object.keys(out.mascot).length)delete out.mascot;
    if(changed){
      saved=select(config);
      try {win.localStorage.setItem(key,JSON.stringify(saved));}
      catch {dock.toast(text('本地存储不可用，本次调整仅在当前窗口生效','Storage unavailable. Changes apply to this window only.'));}
    }
    if(Object.keys(out).length && !sendHost({type:'patchConfig',patch:out}))dock.offline();
  }
  listen(win,'storage',event=>{
    if(event.key===ringKey && !disposed){
      if(!oldRing && (pendingRing===null || event.newValue!==null))return;
      pendingRing=readRing();
      config={...config,hideNativeRing:pendingRing??(!oldRing && host.hideNativeRing===true)};
      applyAll();
      return;
    }
    if(event.key===usageKey && !disposed){
      if(!oldUsage && (!pending || event.newValue!==null))return;
      pending=readSwitches();
      config={...config,...usage()};
      applyAll();
      return;
    }
    if(event.key!==key || disposed)return;
    if(!legacy){
      // A sibling can reset or migrate first. The daemon broadcast and
      // the storage event arrive independently, in either order.
      if(!saved || event.newValue!==null)return;
      saved=null;
      config={...host,...usage(),hideNativeRing:config.hideNativeRing};
    }else{
      saved=read();
      // Do not undo ordinary settings changed since the last host sync.
      config=receive({...config,mascot:{...config.mascot,winter:host.mascot.winter}});
    }
    applyAll();
  });
  return {receive,save,reset};
}
const preferences=viewPreferences();
config=preferences.receive(initial);

function patchConfig(patch, save = true) {
  config = { ...config, ...patch,
    wallpaper: { ...config.wallpaper, ...patch.wallpaper },
    mascot: { ...config.mascot, ...patch.mascot },
  };
  applyAll(save);
  if (save) preferences.save(patch);
}

function applyAll(refreshDock = true) {
  if (disposed) return;
  const on = config.enabled;
  const attrs = {
    enabled: +on, palette: config.darkPalette, 'light-preset': config.lightPreset,
    theme: mode(), skin: palette(), accent: config.accent, motion: motion(),
    'perf-mode': config.performanceMode ? 'performance' : null,
    'reduce-codex-motion': config.reduceCodexMotion ? '1' : null,
    'dot-background':config.dotBackground?'1':null,
    'title-style':config.immersiveTitle?config.titleStyle:null,
    corners: config.cornerStyle, bubble: config.bubbleStyle, glow: +(config.ambientGlow && config.intensity > 0),
    ligatures: +config.codeLigatures, 'ui-font': +(config.uiFont !== 'default'),
    'code-font': +(config.codeFont !== 'default'),
  };
  for (const [k, v] of Object.entries(attrs)) setAttr(de, 'data-codex-prism-' + k, on || k === 'enabled' ? v : null);
  styleVar('ui-font', config.uiFont);
  styleVar('code-font', config.codeFont);
  styleVar('intensity', config.intensity / 100);
  styleVar('spring', moving() ? springLinear(motion() === 'ultra' ? 'default' : 'snappy').easing : 'ease-out');
  paper.apply(config);
  colors.apply(paper.media);
  caret.apply();
  effects.apply();
  if (refreshDock) dock.apply();
}

function dispose() {
  if (disposed) return;
  disposed = true;
  lifetime.abort();
  for (const object of [dock, effects, heat, mascot, caret, colors, paper]) {
    try { object?.destroy(); } catch (error) { console.warn('Prism cleanup', error.name); }
  }
  styleEl?.remove();
  // The host may preserve cloned, inactive pages across route transitions.
  for (const el of doc.querySelectorAll('[data-codex-prism-prism-box], [data-codex-prism-prism-mirror], [data-cp-stage-parent]')) {
    for (const attr of ['data-codex-prism-prism-box','data-codex-prism-prism-mirror','data-cp-stage-parent']) el.removeAttribute(attr);
  }
  for (const name of de?.getAttributeNames() || []) if (name.startsWith('data-codex-prism-')) de.removeAttribute(name);
  for (const name of [...(de?.style || [])]) if (name.startsWith('--codex-prism-')) de.style.removeProperty(name);
  for (const key of ['Version', 'Instance', 'StateRevision', 'Dispose', 'ApplyHostState', 'IncomingMedia', 'MediaError', 'UpdateState']) {
    delete win['__codexPrism' + key];
  }
}

function boot() {
  de = doc.documentElement;
  if (disposed || excluded() || !doc.getElementById('root')) return dispose();
  try {
    styleEl = doc.createElement('style');
    styleEl.id = 'codex-prism-styles';
    styleEl.textContent = STYLE_CSS;
    doc.head.append(styleEl);
    paper = mountWallpaperEngine({ doc, win });
    colors = mountWallpaperColors();
    caret = mountSmoothCaret();
    mascot = mountMascotCompanion();
    heat = mountTokenCalendar();
    effects = mountConversation();
    dock = mountPrismDock();
    const hostChanges = new MutationObserver(() => excluded() ? dispose() : applyAll());
    hostChanges.observe(de, { attributes: true, attributeFilter: ['data-theme', 'lang', 'data-codex-window-type', 'data-reduced-motion'] });
    const styleChanges = new MutationObserver(() => {
      if (!disposed && !styleEl.isConnected) doc.head.append(styleEl);
    });
    styleChanges.observe(doc.head, { childList: true });
    lifetime.signal.addEventListener('abort', () => { hostChanges.disconnect(); styleChanges.disconnect(); });
    listen(reducedQuery, 'change', applyAll);
    win.__codexPrismApplyHostState = (next, includesMedia, engineSupport=false) => {
      if (disposed || !next) return false;
      dock.engineSupport=engineSupport===true;
      const { _revision, _thumbs, ...settings } = next;
      if (_thumbs) thumbs = _thumbs;
      config = preferences.receive(settings);
      win.__codexPrismStateRevision = String(_revision || '');
      if (includesMedia) {
        const parts = win.__codexPrismIncomingMedia;
        delete win.__codexPrismIncomingMedia;
        const mime = config.wallpaper.mime;
        // Decode each aligned chunk separately to bound peak video memory.
        const decode = list => list?.length && config.wallpaper.file ? new Blob(list.map(chunk =>
          Uint8Array.fromBase64 ? Uint8Array.fromBase64(chunk) : Uint8Array.from(atob(chunk), c => c.charCodeAt(0))
        ), { type: mime }) : null;
        paper.setMediaBlob(decode(parts), mime, config, parts?.index, decode(parts?.low));
      }
      applyAll();
      const wp = config.wallpaper;
      if (includesMedia && config.enabled && wp.enabled && !wp.scene &&
          wp.file === catalogs.spectrum.file && !paper.getPreviewUrl(wp.file)) {
        dock.mediaError('spectrum');
      } else dock.synced(includesMedia);
      return true;
    };
    win.__codexPrismMediaError = reason => dock.mediaError(reason);
    win.__codexPrismUpdateState = dock.updateState;
    applyAll();
    win.__codexPrismInstance = instance;
    win.__codexPrismVersion = VERSION;
    sendHost({ type: 'requestSync' });
  } catch (error) {
    dispose();
    throw error;
  }
}
win.__codexPrismDispose = dispose;
if (doc.readyState === 'loading') listen(doc, 'DOMContentLoaded', boot, { once: true });
else boot();
