/* Codex Prism · GPL-3.0-only · Modified 2026-12-31 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-31 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-30 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-30 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-30 · Recover verified metrics and pause the capsule for questions. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Verify rollout owners and isolate conversation copies. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Local metrics preference and background usage. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Keep usage aligned during composer resize. */
/* Codex Prism · GPL-3.0-only · Local modification 2026-12-28 · Turn metrics and output split. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-27 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-27 by stone1524. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-27 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-26 by jayjay9191. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-25 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-24 by jjj-n. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-23 by XiGuaOhh. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for v0.4.2. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for v0.4.1. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for v0.3.11. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-21 by XiGuaOhh for Wallpaper Engine support. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-20. Rendering optimizations by wmy5555 (#13). */
/* Codex Prism · GPL-3.0-only · desktop renderer regressions.
 * Run with npm run test:renderer. Only this optional suite uses playwright-core.
 * It creates an isolated browser context, never connects to a Codex session. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { BASE_VERSION, UI_PARTS, compileRuntimeBundle } from '../src/runtime/bundle-compiler.mjs';
import { SPECTRUM } from '../src/config/spectrum.mjs';
import { transferWallpaper } from '../src/daemon/wallpaper-media.mjs';
import { normalizeConfig } from '../src/config/schema.mjs';
import { inspectPrismLayout } from '../src/tools/probe-codex-compat.mjs';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const previous = process.env.PRISM_PREVIOUS_DIR;
const previousCompiler = previous ? await import(pathToFileURL(path.join(previous,'src/runtime/bundle-compiler.mjs')).href) : null;
const uiSources = () => Object.fromEntries(UI_PARTS.map(name =>
  [name,fs.readFileSync(new URL('../src/runtime/'+name,import.meta.url),'utf8')]));
const launch = process.env.PRISM_BROWSER_PATH
  ? { executablePath:process.env.PRISM_BROWSER_PATH } : { channel:process.platform === 'linux' ? 'chrome' : 'msedge' };
// The 60 fps video test needs hardware compositing on Linux. With software
// rendering the player can legitimately skip its high-rate presentation path.
if (process.platform === 'linux' && process.env.DISPLAY) launch.args = ['--enable-gpu', '--use-angle=gl'];
let browser;
before(async () => { browser = await chromium.launch({ ...launch, headless:true }); });
after(async () => { await browser?.close(); });

// The windows app paints a sibling behind main and two inset pseudo-elements
// on a wrapper outside the footer. A simple <main> fixture misses all three.
const html = `<!doctype html><html data-theme="dark" lang="zh-CN"><style>
  *{box-sizing:border-box} body,p{margin:0} body{font:14px/20px system-ui}
  [data-app-shell-frame]{display:flex;height:100vh;padding-top:36px}
  header{position:absolute;inset:0 0 auto;height:36px}
  [data-app-shell-surface-backing]{position:absolute;inset:36px 0 0 268px;background:#0e0e11}
  /* 26.1218 paints the chat background on a second surface. */
  [data-app-shell-surface-backing]::before{content:"";position:absolute;inset:0;background:#0e0e11;border-radius:inherit}
  aside{width:268px} main{flex:1;position:relative;isolation:isolate}
  [data-app-shell-fade]{position:absolute;inset:46px 0 auto;height:40px;background:linear-gradient(#0e0e11,transparent)}
  .host-footer{position:absolute;inset:auto 0 0;pointer-events:none}
  .host-footer::before,.host-footer::after{content:"";position:absolute;inset:49px 16px 16px;background:linear-gradient(transparent,#0e0e11)}
  .host-footer::after{inset:auto 16px 0;height:16px;background:#0e0e11}
  [data-thread-scroll-footer]{position:relative;padding:0 16px 16px}
  [data-composer-surface-variant]{position:relative;pointer-events:auto;margin:auto;max-width:736px;min-height:98px;padding-top:12px}
  [data-composer-input-layout]{overflow:auto;padding:0 12px;max-height:72px}
  /* Desktop applies its two-row minimum to every child, including overlays. */
  [data-rich-text-layout] > * {min-height:var(--composer-editor-min-height,40px)}
  .vertical-scroll-fade-mask {mask-image:linear-gradient(black calc(100% - 10px),transparent)}
  .ProseMirror{min-height:40px;outline:0;white-space:pre-wrap;overflow-wrap:anywhere}
</style><div id="root"><div data-app-shell-frame data-app-shell-page-surface="true">
  <header data-app-shell-titlebar></header><div data-app-shell-surface-backing></div>
  <aside data-app-shell-left-panel-appearance></aside><main data-app-shell-main-surface>
  <div data-app-shell-fade="true"></div><div data-app-action-timeline-scroll>
    <div class="host-footer"><div data-thread-scroll-footer><div data-thread-composer-backdrop>
      <div data-composer-placement="thread"><div data-composer-surface-variant="default">
        <div data-composer-input-layout data-rich-text-layout class="vertical-scroll-fade-mask"><div class="ProseMirror" contenteditable="true"><p><br></p></div></div>
      </div></div>
    </div></div></div>
  </div></main></div></div></html>`;

async function fixture(t, settings={}, markup=html, compile=compileRuntimeBundle) {
  const page = await browser.newPage({viewport:{width:1920,height:1032}});
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors,[]); });
  await page.setContent(markup);
  const { script } = compile({ motionLevel:'ultra', mascot:{enabled:false}, ...settings });
  await page.evaluate(source => {
    window.__codexPrismHostCall = () => {};
    // Supply a synthetic renderer location to the unmodified production script.
    Function('location', source)({ protocol:'app:',host:'-',pathname:'/index.html',search:'' });
  }, script);
  await page.waitForSelector('#codex-prism-dock-host',{state:'attached',timeout:3000});
  return page;
}

test('System shows local support codes only on request and leaves starring to GitHub',async t => {
  const page = await fixture(t,{language:'zh-CN',dockWidth:380});
  page.setDefaultTimeout(4000);
  const requests = [];
  page.on('request',request=>requests.push(request.url()));
  await page.setViewportSize({width:1060,height:550});
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=system]').click();
  const repo='https://github.com/XiGuaOhh/codex-prism';
  const star=page.getByRole('link',{name:'GitHub Star'});
  assert.equal(await star.getAttribute('href'),repo);
  assert.equal(await star.getAttribute('target'),'_blank');
  assert.equal(await star.getAttribute('rel'),'noopener noreferrer');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{
    configurable:true, value:{writeText:async value=>{window.copied=value;}}
  }));
  await page.getByRole('button',{name:'复制仓库链接'}).click();
  assert.equal(await page.evaluate(()=>window.copied),repo);
  const open=page.getByRole('button',{name:'赞助',exact:true});
  const code=page.locator('.support-code img');
  assert.equal(await open.getAttribute('aria-expanded'),'false');
  assert.equal(await code.getAttribute('src'),null);
  await open.press('Enter');
  assert.equal(await open.getAttribute('aria-expanded'),'true');
  // A fractional Y translation during the tab transition rounds opposite
  // edges differently in Chromium. Measure the final layout at rest.
  await page.locator('.dock-main').evaluate(main=>Promise.allSettled(
    main.getAnimations().map(animation=>animation.finished)));
  for (const [method,w,h] of [['微信赞赏',1037,1037],['支付宝',1080,1620],['微信赞赏',1037,1037]]) {
    const option=page.getByRole('button',{name:method,exact:true});
    await option.press('Space');
    assert.equal(await option.getAttribute('aria-pressed'),'true');
    assert.deepEqual(await code.evaluate(async img=>{
      await img.decode();
      return [img.src.startsWith('data:image/'),img.naturalWidth,img.naturalHeight];
    }),[true,w,h]);
    const box=await page.locator('.support-paper').boundingBox();
    assert.ok(box.y>0 && box.y+box.height<=550 && box.width===box.height);
  }
  await open.click();
  assert.equal(await code.getAttribute('src'),null);
  await open.click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Alt+Shift+p');
  assert.equal(await open.getAttribute('aria-expanded'),'false');
  assert.equal(await code.getAttribute('src'),null);
  assert.deepEqual(requests,[]);
});


test('Prism Spectrum goes from an offline poster to the actual looping MP4 and back to a landscape',async t=>{
  const page=await fixture(t,{language:'zh-CN',dockWidth:380});
  page.setDefaultTimeout(8000);
  const requests=[];
  page.on('request',request=>{if (/^https?:/.test(request.url())) requests.push(request.url());});
  await page.evaluate(()=>{
    window.patches=[];
    window.__codexPrismHostCall=raw=>window.patches.push(JSON.parse(raw).patch);
  });
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=wallpaper]').click();
  const tile=page.getByRole('button',{name:'极光流光',exact:true});
  assert.equal(await page.locator('.scene-tile').count(),7);
  assert.equal(await page.locator('.scene-tile').first().locator('.preview').getAttribute('aria-label'),'极光流光');
  assert.equal(await page.locator('video').count(),0);
  await tile.locator('img').evaluate(img=>img.decode());
  await page.getByRole('button',{name:'收藏 极光流光'}).click();
  await page.getByRole('button',{name:'收藏',exact:true}).click();
  await tile.click();
  const patches=await page.evaluate(()=>window.patches);
  assert.deepEqual(patches[0].wallpaper.favorites,[SPECTRUM.file]);
  assert.deepEqual(patches[1].wallpaper.recent,[SPECTRUM.file]);
  assert.equal(patches[1].wallpaper.file,SPECTRUM.file);
  const cfg=normalizeConfig({language:'zh-CN',dockWidth:380,mascot:{enabled:false},
    wallpaper:{...patches[0].wallpaper,...patches[1].wallpaper}});
  const poster=page.locator('img.cp-wp-media');
  await poster.evaluate(img=>img.decode());
  assert.equal(await poster.evaluate(img=>img.naturalWidth),640);
  // Exercise the daemon's actual local chunk transport in this isolated page.
  await transferWallpaper({evaluate:expression=>page.evaluate(expression)},cfg);
  await page.evaluate(settings=>window.__codexPrismApplyHostState(settings,true),cfg);
  const video=page.locator('video.cp-wp-media');
  await page.waitForFunction(()=>document.querySelector('video.cp-wp-media')?.currentTime>0);
  assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.loop,v.muted,v.paused,
    v.src.startsWith('blob:'),window.__codexPrismIncomingMedia===undefined]),[1920,1080,12,true,true,false,true,true]);
  await page.waitForSelector('html[data-codex-prism-tint="1"]');
  const hide=hidden=>page.evaluate(value=>{
    Object.defineProperty(document,'hidden',{configurable:true,value});
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  await hide(true);
  assert.equal(await video.evaluate(v=>v.paused),true);
  await hide(false);
  await page.waitForFunction(()=>!document.querySelector('video.cp-wp-media').paused);
  // Watch playback cross the original 12 s boundary without a native seek.
  // Speed up this regression, but don't alter currentTime or skip the seam.
  await video.evaluate(v=>{
    window.seam={src:v.src,seeks:0};
    v.addEventListener('seeking',()=>window.seam.seeks++);
    v.playbackRate=2;
  });
  await page.waitForFunction(()=>document.querySelector('video.cp-wp-media')?.currentTime>12.25,null,{timeout:13000});
  assert.deepEqual(await video.evaluate(v=>[v.src===window.seam.src,window.seam.seeks,v.buffered.length,
    v.buffered.start(0)>0,v.buffered.end(0)>13,v.buffered.end(0)<20,v.paused]),[true,0,1,true,true,true,false]);
  await page.getByRole('button',{name:'最近',exact:true}).click();
  assert.equal(await tile.getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'本地',exact:true}).click();
  assert.equal(await tile.count(),0);
  await page.getByRole('button',{name:'精选',exact:true}).click();
  await page.getByRole('button',{name:'极光湾',exact:true}).click();
  await poster.evaluate(img=>img.decode());
  assert.equal(await poster.getAttribute('data-source'),'aurora');
  assert.equal(await video.count(),0);
  assert.deepEqual(requests,[]);
});

test('Prism Spectrum falls back to a muted native loop when the stream cannot open',async t=>{
  const cfg=normalizeConfig({mascot:{enabled:false},wallpaper:{...SPECTRUM,enabled:true}});
  const page=await fixture(t,cfg);
  await page.evaluate(()=>{
    window.streamAttempts=0;
    MediaSource.prototype.addSourceBuffer=()=>{window.streamAttempts++;throw new Error('buffer unavailable');};
  });
  await transferWallpaper({evaluate:expression=>page.evaluate(expression)},cfg);
  await page.evaluate(settings=>window.__codexPrismApplyHostState(settings,true),cfg);
  await page.waitForFunction(()=>document.querySelector('video.cp-wp-media')?.currentTime>0.1,null,{timeout:8000});
  const native=page.locator('video.cp-wp-media');
  assert.deepEqual(await native.evaluate(v=>[window.streamAttempts,v.duration,v.muted,v.loop,v.paused,v.error]),[1,12,true,true,false,null]);
  await page.waitForSelector('html[data-codex-prism-tint="1"]');
});

// 26.1212 dropped the appearance attribute and can retain an earlier page
// before the current one. The row resizes in flow, the header is viewport-fixed.
const workspace = `<!doctype html><html data-theme="dark"><style>
  *{box-sizing:border-box}body{margin:0}
  [data-app-shell-workspace-row]{display:flex;height:calc(100vh - 36px);margin-top:36px}
  #sidebar{position:relative;width:260px;flex:none;transition:width 300ms}
  [data-sidebar-navigation-root]{height:100%}
  main{flex:1}
  header{position:fixed;inset:36px 0 auto 260px;height:46px}
  header button{position:absolute;right:15px;top:9px;width:28px;height:28px}
</style><div id="root"><div data-app-shell-frame data-app-shell-sidebar-open="true">
  <div data-app-shell-workspace-row>
    <aside id="sidebar"><div><div data-sidebar-navigation-root data-sidebar-flat="true"><nav></nav></div></div></aside>
    <section data-app-shell-active-page="false" hidden><header data-app-shell-titlebar="true"></header></section>
    <main data-app-shell-main-surface data-app-shell-active-page="true">
      <header data-app-shell-titlebar="true"><button>+</button></header>
      <aside id="other"><div data-sidebar-navigation-root></div></aside>
    </main>
  </div>
</div></div></html>`;

const transparent = 'rgba(0, 0, 0, 0)';
test('26.1212 sidebar paints once, honors optical settings and leaves other panes alone',async t=>{
  const cfg={themeMode:'dark',darkPalette:'obsidian',reduceCodexMotion:true,mascot:{enabled:false},
    wallpaper:{enabled:true,scene:'aurora',panelAlpha:56}};
  const page=await fixture(t,cfg,workspace);
  const paint=(sel='#sidebar')=>page.locator(sel).evaluate(node=>{
    const s=getComputedStyle(node);
    const layer=getComputedStyle(node,'::before');
    const paint=layer.content==='""'?layer:s;
    return [paint.backgroundColor,paint.backdropFilter,s.transitionDuration,paint.backgroundImage!=='none'];
  });
  await page.waitForSelector('html[data-codex-prism-wallpaper="1"]');
  const glass=await paint();
  assert.match(glass[0],/0\.56\)$/);
  assert.deepEqual(glass.slice(1),['blur(18px) saturate(1.18)','0s',false]);
  assert.deepEqual((await paint('#other')).slice(0,2),[transparent,'none']);
  await hostPatch(page,{...cfg,performanceMode:true,reduceCodexMotion:false});
  assert.deepEqual(await paint(),[glass[0],'none','0.3s',false]);
  await hostPatch(page,{...cfg,themeMode:'light'});
  assert.notEqual((await paint())[0],glass[0]);
  await hostPatch(page,{...cfg,wallpaper:{enabled:false}});
  assert.deepEqual(await paint(),[transparent,'none','0s',true]);
  await hostPatch(page,cfg);
  // A legacy wrapper inside the aside already paints the panel.
  await page.locator('#sidebar > div').evaluate(n=>n.setAttribute('data-app-shell-left-panel-appearance',''));
  assert.deepEqual((await paint()).slice(0,2),[transparent,'none']);
  assert.deepEqual((await paint('#sidebar > div')).slice(0,2),glass.slice(0,2));
  await page.locator('#sidebar > div').evaluate(n=>n.removeAttribute('data-app-shell-left-panel-appearance'));
  await hostPatch(page,{...cfg,enabled:false});
  assert.deepEqual(await paint(),[transparent,'none','0.3s',false]);
});

// Desktop rows delegate hit testing to the title and action buttons. The
// native browser-only hover rule doesn't paint these rows in Electron.
async function threadRows(t) {
  const markup=workspace.replace('<html data-theme','<html data-codex-window-type="electron" data-theme')
    .replace('<nav></nav>',`<style>
      #sidebar .sidebar-item{position:relative;isolation:isolate;pointer-events:none;display:flex;
        margin:1px 18px 0 8px;height:30px;padding:5px 8px;border-radius:10px}
      #sidebar button{pointer-events:auto}
      .thread-title{flex:1}
      .thread-title::before{content:"";position:absolute;inset:0;z-index:-1}
      .actions{visibility:hidden}
      .sidebar-item:hover .actions{visibility:visible}
      [data-codex-window-type="browser"] .sidebar-item:hover{background-color:rgb(30,40,50)}
    </style><nav>${['A','B'].map(title=>`<div class="sidebar-item" data-app-action-sidebar-thread-row
      data-app-action-sidebar-thread-selected="false"><button class="thread-title">${title}</button>
      <button class="actions" aria-haspopup="menu">…</button></div>`).join('')}</nav>`);
  const page=await fixture(t,{themeMode:'dark',reduceCodexMotion:true},markup);
  page.setDefaultTimeout(3000);
  return page;
}

test('sidebar thread hover paints the whole row and preserves action hit targets and exceptions',async t=>{
  const page=await threadRows(t);
  const row=page.locator('#sidebar .sidebar-item').first();
  const bg=()=>row.evaluate(n=>getComputedStyle(n).backgroundColor);
  assert.equal(await bg(),transparent);
  await row.locator('.thread-title').hover();
  const hover=await bg();
  assert.match(hover,/0\.08\)$/);
  await row.locator('.actions').click();
  assert.equal(await bg(),hover);
  assert.equal((await row.boundingBox()).height,30);
  for(const attr of ['aria-disabled','data-file-drop-active']) {
    await row.evaluate((n,k)=>n.setAttribute(k,'true'),attr);
    assert.equal(await bg(),transparent);
    await row.evaluate((n,k)=>n.removeAttribute(k),attr);
  }
  await row.locator('.actions').evaluate(n=>n.setAttribute('aria-expanded','true'));
  assert.equal(await bg(),transparent);
  await row.locator('.actions').evaluate(n=>n.removeAttribute('aria-expanded'));
  await page.mouse.move(500,400);
  assert.equal(await bg(),transparent);
  await hostPatch(page,{themeMode:'light',lightPreset:'crystal'});
  await row.locator('.thread-title').hover();
  assert.match(await bg(),/0\.08\)$/);
  assert.notEqual(await bg(),hover);
  await hostPatch(page,{themeMode:'dark',darkPalette:'host',motionLevel:'off'});
  assert.equal(await bg(),transparent);
  await hostPatch(page,{themeMode:'dark',motionLevel:'off'});
  await page.locator('html').evaluate(n=>n.dataset.codexWindowType='browser');
  assert.equal(await bg(),'rgb(30, 40, 50)');
});

test('sidebar selections keep the same gradient and stripe with either marker, even on hover',async t=>{
  const page=await threadRows(t);
  const row=page.locator('#sidebar .sidebar-item').last();
  const paint=()=>row.evaluate(n=>{
    const s=getComputedStyle(n),bar=getComputedStyle(n,'::before');
    return [s.backgroundColor,s.backgroundImage,s.boxShadow,bar.content,bar.width,bar.pointerEvents];
  });
  await row.evaluate(n=>n.setAttribute('aria-current','page'));
  const selected=await paint();
  assert.match(selected[1],/linear-gradient/);
  assert.deepEqual(selected.slice(3),['""','2px','none']);
  await row.locator('.thread-title').hover();
  assert.deepEqual(await paint(),selected);
  await row.evaluate(n=>n.dataset.appActionSidebarThreadSelected='true');
  assert.deepEqual(await paint(),selected);
  await row.evaluate(n=>n.removeAttribute('aria-current'));
  assert.deepEqual(await paint(),selected);
  await page.mouse.move(500,400);
  assert.deepEqual(await paint(),selected);
  await row.evaluate(n=>n.dataset.appActionSidebarThreadSelected='false');
  assert.deepEqual((await paint()).slice(0,4),[transparent,'none','none','none']);
});

test('26.1212 pinned dock follows the visible header across cached pages and resizes',async t=>{
  const page=await fixture(t,{keepOpen:true,dockWidth:424,motionLevel:'off'},workspace);
  page.setDefaultTimeout(3000);
  await page.setViewportSize({width:1082,height:744});
  await page.keyboard.press('Alt+Shift+p');
  const check=async (tag,end)=>{
    await page.waitForFunction(([tag,end])=>{
      const right=selector=>Math.round(document.querySelector(selector).getBoundingClientRect().right);
      return right('[data-app-shell-workspace-row]')===end && right(tag+' header')===end;
    },[tag,end]);
    assert.equal(await page.locator('[hidden] [data-cp-fixed-title]').count(),0);
  };
  await check('main',680);
  await page.locator('#root main header button').click({trial:true});
  await page.evaluate(()=>{
    for(const el of document.querySelectorAll('[data-app-shell-active-page]')){
      el.hidden=!el.hidden;
      el.dataset.appShellActivePage=String(!el.hidden);
    }
  });
  await check('section',680);
  await page.setViewportSize({width:940,height:744});
  await check('section',940);
  await page.setViewportSize({width:1380,height:744});
  await check('section',956);
  await page.keyboard.press('Alt+Shift+p');
  await check('section',1380);
  assert.equal(await page.locator('[data-cp-fixed-title]').count(),0);
});

test('26.1212 pinned dock picks up a replacement header after a route gap',async t=>{
  const page=await fixture(t,{keepOpen:true,dockWidth:424,motionLevel:'off'},workspace);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('#root main header').evaluate(h=>h.remove());
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
  await page.locator('#root main').evaluate(m=>m.insertAdjacentHTML('afterbegin','<header data-app-shell-titlebar="true"></header>'));
  await page.waitForSelector('#root main header[data-cp-fixed-title]',{timeout:2000});
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('[data-cp-fixed-title],[data-codex-prism-titlebar-anchor]').count(),0);
});

test('26.1212 probe distinguishes layout failures from intentional opt-outs',async t=>{
  const cfg={keepOpen:true,motionLevel:'off',wallpaper:{enabled:true,scene:'aurora'}};
  const page=await fixture(t,cfg,workspace);
  await page.keyboard.press('Alt+Shift+p');
  await page.waitForSelector('html[data-codex-prism-docked="1"] main header[data-cp-fixed-title]');
  const inspect=()=>page.evaluate(inspectPrismLayout);
  assert.deepEqual(await inspect(),{sidebar:'workspace',sidebarBlur:true,visibleTitlebars:1,issues:[]});
  await page.addStyleTag({content:'#root #sidebar, #root #sidebar::before{backdrop-filter:none!important}'});
  await page.locator('#root main header').evaluate(h=>h.style.setProperty('right','0px','important'));
  assert.deepEqual((await inspect()).issues,['sidebarBlur','titlebarOverlap']);
  await page.keyboard.press('Alt+Shift+p');
  await hostPatch(page,{...cfg,performanceMode:true});
  assert.deepEqual((await inspect()).issues,[]);
  await page.locator('#sidebar nav').evaluate(el=>el.parentElement.removeAttribute('data-sidebar-navigation-root'));
  assert.deepEqual((await inspect()).issues,['sidebarSurface']);
  await page.locator('#sidebar').evaluate(el=>el.hidden=true);
  assert.deepEqual((await inspect()).issues,[]);
});

test('settings wallpaper reaches the scrolling pane while menus, controls and navigation stay native',async t=>{
  const markup=html.replace('<html ','<html data-codex-window-type="electron" ')
    .replace('</style>','[class~="electron:bg-surface"]{background-color:rgb(14,14,17)} [data-settings-panel],#settings-page{height:100%} #settings-page>div{height:100%;overflow-y:auto}</style>')
    .replace('<aside data-app-shell-left-panel-appearance></aside>',
      '<aside><nav><div data-settings-nav-scroll-container>'+['account','general','appearance','notifications','code-review'].map(id=>
        '<button class="sidebar-item" data-settings-panel-slug="'+id+'">'+id+'</button>').join('')+'</div></nav></aside>')
    .replace(/<div data-app-shell-fade[\s\S]*?<\/main>/,
      '<div data-settings-panel="true"><div class="flex h-full min-h-0 flex-col electron:overflow-hidden electron:bg-surface windows:rounded-tl-lg" id="settings-page">'+
      '<div class="flex-1 scrollbar-stable scroll-py-1 overflow-y-auto"><button class="electron:bg-surface">Switch</button>'+
      '<div role="dialog"><div class="flex h-full min-h-0 flex-col electron:bg-surface settings-dialog-content">Dialog</div></div>'+
      '<div style="height:1400px"></div></div></div></div></main>');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}},markup);
  const pane=page.locator('#settings-page');
  const bg=el=>el.evaluate(n=>getComputedStyle(n).backgroundColor);
  const issues=async()=> (await page.evaluate(inspectPrismLayout)).issues;
  for(const [width,height] of [[1090,784],[1920,1032]]){
    await page.setViewportSize({width,height});
    await pane.evaluate((n,profile)=>{
      n.toggleAttribute('data-settings-search-root',profile);
      for(const c of ['relative','min-w-0','flex-1'])n.classList.toggle(c,profile);
    },width===1920);
    assert.equal(await page.locator('[data-settings-panel-slug]:visible').count(),5);
    assert.deepEqual(await issues(),[]);
    assert.equal(await bg(pane),'rgba(0, 0, 0, 0)');
    assert.equal(await bg(pane.locator('button')),'rgb(14, 14, 17)');
    assert.equal(await bg(pane.locator('.settings-dialog-content')),'rgb(14, 14, 17)');
    assert.equal(await pane.evaluate(n=>{n.firstChild.scrollTop=90;return n.firstChild.scrollTop}),90);
  }
  await pane.evaluate(n=>n.style.setProperty('background-color','#0e0e11','important'));
  assert.deepEqual(await issues(),['settingsSurface']);
  await pane.evaluate(n=>n.style.removeProperty('background-color'));
  await hostPatch(page,{wallpaper:{enabled:false}});
  assert.equal(await bg(pane),'rgb(14, 14, 17)');
  assert.deepEqual(await issues(),[]);
});

test('wallpaper shows through the backing and the conversation, then restores the shell',async t => {
  const page = await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  await page.locator('.cp-wp-media').evaluate(img=>img.decode());
  // Compare rendered pixels to catch an opaque sibling even if the main
  // element's computed background looks correct.
  async function sample() {
    const png = await page.screenshot({clip:{x:0,y:495,width:1920,height:4}});
    return page.evaluate(async encoded => {
      const img = new Image();
      img.src='data:image/png;base64,'+encoded;
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=img.width;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      return [125,780,1600].map(x=>[...ctx.getImageData(x,1,1,1).data].slice(0,3));
    },png.toString('base64'));
  }
  const painted=await sample();
  const paint = () => page.evaluate(() => {
    const style = sel => getComputedStyle(document.querySelector(sel));
    return [style('[data-app-shell-surface-backing]').backgroundColor,
      style('main').backgroundColor,style('[data-app-shell-fade]').backgroundImage];
  });
  const [back,main,fade] = await paint();
  assert.equal(back,transparent);
  assert.doesNotMatch(main,/^rgb\(/);
  assert.doesNotMatch(fade,/\brgb\(/);
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({mascot:{enabled:false}}));
  assert.equal((await paint())[0],'rgb(14, 14, 17)');
  assert.equal(await page.locator('[data-app-shell-surface-backing]').evaluate(el=>getComputedStyle(el,'::before').backgroundColor),'rgb(14, 14, 17)');
  assert.equal(await page.locator('#codex-prism-wallpaper-layer').count(),0);
  const plain=await sample();
  painted.forEach((sample,i)=>{
    const delta=sample.reduce((sum,channel,k)=>sum+Math.abs(channel-plain[i][k]),0);
    assert.ok(delta>10,'no scene behind sample '+i);
  });
});

test('Linux wallpaper feathers the menu, clipped transcript, sidebar and footer without masking controls',async t=>{
  const markup=`<!doctype html><html data-codex-os="linux" data-theme="light"><style>
    body{margin:0}
    [data-app-shell-frame]{position:relative;height:100vh}
    .h-toolbar-sm{display:flex;position:relative;z-index:40;height:36px;app-region:drag}
    button{color:var(--color-text-tertiary);app-region:no-drag}
    button:disabled{opacity:.4}
    [data-app-shell-workspace-row]{position:relative;isolation:isolate;display:flex;height:calc(100% - 36px)}
    aside{position:relative;width:260px}
    [data-app-shell-sidebar-open="false"] aside{display:none}
    main{position:relative;flex:1;isolation:isolate;overflow:hidden;border-top-left-radius:12px}
    [data-app-shell-main-pane]{position:absolute;inset:46px 0 0;overflow:hidden}
    [data-app-shell-fade]{position:absolute;inset:0 0 auto;height:40px;pointer-events:none}
    .host-footer{position:absolute;inset:auto 0 0;height:114px}
    [data-app-action-timeline-scroll]{height:100%;overflow:auto}
  </style><div id="root"><div data-app-shell-frame data-app-shell-application-menu-bar="true" data-app-shell-sidebar-open="true">
    <div class="h-toolbar-sm"><button disabled>›</button><div role="menubar"><button>File</button></div></div>
    <div data-app-shell-workspace-row>
      <aside><nav data-sidebar-navigation-root></nav></aside>
      <main data-app-shell-main-surface><div data-app-shell-main-pane>
        <div data-app-shell-fade></div><div data-app-shell-focus-area><div data-app-action-timeline-scroll>
          <div class="host-footer"><div data-thread-scroll-footer><button>Send</button></div></div>
        </div></div>
      </div></main><header data-app-shell-titlebar="true"></header>
    </div>
  </div></div></html>`;
  const cfg={themeMode:'light',motionLevel:'off',reduceCodexMotion:false,intensity:0,mascot:{enabled:false},
    wallpaper:{enabled:true,scene:'aurora',panelAlpha:0,convOverlay:0,dim:0}};
  const page=await fixture(t,cfg,markup);
  await page.setViewportSize({width:900,height:520});
  await page.waitForSelector('html[data-codex-prism-wallpaper="1"]');
  await page.mouse.move(700,300);
  // Sharp stripes make both a one-pixel cutoff and a missing blur measurable.
  await page.addStyleTag({content:`
    #codex-prism-wallpaper-layer{background:repeating-conic-gradient(black 0 25%,white 0 50%) 0 0/6px 6px}
    #codex-prism-wallpaper-layer>*{visibility:hidden}
  `});
  const profile=async()=>page.evaluate(async png=>{
    const img=new Image();
    img.src='data:image/png;base64,'+png;
    await img.decode();
    const ctx=Object.assign(document.createElement('canvas'),{width:img.width,height:img.height}).getContext('2d');
    ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,img.width,img.height).data;
    const contrast=(x,y,dx,dy)=>{
      const at=(x,y)=>pixels[4*(y*img.width+x)];
      return Math.abs(at(x,y)-at(x+dx,y+dy));
    };
    const column=Array.from({length:img.height},(_,y)=>contrast(601,y,3,0));
    const row=y=>Array.from({length:img.width},(_,x)=>contrast(x,y,0,3));
    const step=a=>Math.max(...a.slice(1).map((v,i)=>Math.abs(v-a[i])));
    return {vertical:step(column),sidebar:step(row(271)),footer:step(row(481)),
      top:column[82],bottom:column[481],center:column[271],left:row(271)[100],right:row(481)[899]};
  },(await page.screenshot()).toString('base64'));
  const check=async()=>{
    const p=await profile();
    assert.ok(Math.max(p.vertical,p.sidebar,p.footer)<25,JSON.stringify(p));
    assert.ok(p.center>220 && p.right>170 && p.top<25 && p.bottom<25,JSON.stringify(p));
    return p;
  };
  assert.ok((await check()).left<25);
  const style=(selector,property,pseudo)=>page.locator(selector).evaluate(
    (node,[key,k])=>getComputedStyle(node,k)[key],[property,pseudo]);
  assert.equal(await style('[data-app-action-timeline-scroll]','maskImage'),'none');
  assert.equal(await style('#root main','pointerEvents','::after'),'none');
  assert.equal(await style('.h-toolbar-sm','webkitAppRegion'),'drag');
  assert.equal(await style('[role=menubar] button','webkitAppRegion'),'no-drag');
  assert.equal(await style('[role=menubar]','opacity'),'0.96');
  assert.equal(await style('#root button:disabled','opacity'),'0.4');
  assert.equal(await style('#root main','borderTopLeftRadius'),'12px');
  await page.locator('#root aside').evaluate(n=>n.setAttribute('data-app-shell-left-panel-appearance',''));
  assert.equal((await page.evaluate(inspectPrismLayout)).sidebarBlur,true);
  assert.equal(await style('#root aside','maskImage'),'none');
  assert.ok((await check()).left<25);
  await page.locator('[data-app-shell-frame]').evaluate(n=>n.dataset.appShellSidebarOpen='false');
  for(const titleStyle of ['clear','mist']){
    await hostPatch(page,{...cfg,titleStyle});
    assert.ok((await check()).left>220);
  }
  assert.equal(await style('#root main','borderTopLeftRadius'),'0px');
  assert.match(await style('[data-app-shell-frame]','backdropFilter','::before'),/blur/);
  await hostPatch(page,{...cfg,titleStyle:'mist',performanceMode:true});
  assert.equal(await style('[data-app-shell-frame]','backdropFilter','::before'),'none');
  assert.equal(await style('#root main','backdropFilter','::after'),'none');
  assert.equal(await style('.host-footer','backdropFilter','::before'),'none');
  await hostPatch(page,{...cfg,reduceCodexMotion:true});
  assert.equal(await style('#root main','backdropFilter','::after'),'none');
  assert.equal(await style('.host-footer','backdropFilter','::before'),'none');
});

test('Linux scrolling text fades out before the editor without a full-width wallpaper filter',async t=>{
  // The desktop editor is an absolute sibling of the long scrolling column.
  // A static footer over wallpaper alone cannot expose text leaking through it.
  const markup=html.replace('<html ','<html data-codex-os="linux" ').replace('</style>',`
    [data-app-action-timeline-scroll]{height:100%;overflow:auto;padding-top:32px;scrollbar-width:none}
    .column{display:flex;flex-direction:column;overflow:clip;min-height:100%}
    article{height:5600px;margin-left:84px;width:40px;background:black}
    .spacer{height:114px}
    #codex-prism-wallpaper-layer{background:#ffdded!important}
    #codex-prism-wallpaper-layer>*{visibility:hidden}
  </style>`).replace('<div class="host-footer">',`
    <div class="column"><article data-thread-user-message-navigation-content></article><div class="spacer"></div></div>
    <div class="host-footer">`);
  const cfg={wallpaper:{enabled:true,scene:'aurora',dim:0,panelAlpha:0,convOverlay:0},
    themeMode:'light',intensity:0,motionLevel:'off',mascot:{enabled:false},reduceCodexMotion:false};
  const page=await fixture(t,cfg,markup);
  page.setDefaultTimeout(4000);
  await page.setViewportSize({width:1180,height:620});
  const scroll=page.locator('[data-app-action-timeline-scroll]'),column=page.locator('.column');
  await page.waitForSelector('[data-cp-thread-fade]');
  const measure=async top=>{
    await scroll.evaluate((s,t)=>{s.scrollTop=t;},top);
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const y=(await page.locator('.host-footer').boundingBox()).y;
    const png=await page.screenshot({clip:{x:368,y:y-52,width:144,height:52}});
    const values=await page.evaluate(async src=>{
      const image=new Image();
      image.src='data:image/png;base64,'+src;
      await image.decode();
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.drawImage(image,0,0);
      const channel=x=>Array.from(ctx.getImageData(x,0,1,52).data).filter((_,i)=>i%4===0);
      const ink=channel(4),paper=channel(132);
      const step=a=>Math.max(...a.slice(1).map((v,i)=>Math.abs(v-a[i])));
      return {start:ink[6],mid:ink[32],end:ink[50],textJump:step(ink),paperJump:step(paper)};
    },png.toString('base64'));
    assert.ok(values.start<12 && values.mid>60 && values.mid<195 && values.end>228,JSON.stringify(values));
    assert.ok(values.textJump<22 && values.paperJump<4,JSON.stringify(values));
  };
  assert.equal(await page.locator('.host-footer').evaluate(e=>getComputedStyle(e,'::before').content),'none');
  assert.equal(await column.evaluate(c=>getComputedStyle(c,'::after').pointerEvents),'none');
  assert.equal(await scroll.evaluate(s=>s.scrollHeight),32+5600+114);
  await measure(0);
  await measure(3111);
  await page.setViewportSize({width:1180,height:544});
  await page.locator('[data-composer-surface-variant]').evaluate(c=>c.style.minHeight='156px');
  await page.locator('.spacer').evaluate(c=>c.style.height='172px');
  await measure(2277);
  await scroll.evaluate(s=>{s.scrollTop=s.scrollHeight;});
  await page.locator('.ProseMirror').click();
  assert.ok(await page.locator('.ProseMirror').evaluate(e=>document.activeElement===e));
  await hostPatch(page,{...cfg,enabled:false});
  assert.equal(await column.getAttribute('data-cp-thread-fade'),null);
  assert.equal(await column.evaluate(c=>getComputedStyle(c).maskImage),'none');
  assert.equal(await scroll.evaluate(s=>s.scrollHeight),32+5600+172);
});

test('composer glow has no opaque inset strips across window sizes',async t => {
  const page = await fixture(t);
  for (const width of [1920,1081]) {
    await page.setViewportSize({width,height:800});
    const layers = await page.locator('.host-footer').evaluate(footer =>
      ['::before','::after'].map(pseudo=>{
        const cs=getComputedStyle(footer,pseudo);
        return [cs.content,cs.left,cs.right,cs.backgroundColor,cs.backgroundImage];
      }));
    for (const [content,left,right,color,image] of layers) {
      if (content==='none' || content==='normal') continue;
      assert.deepEqual([left,right],['0px','0px']);
      assert.equal(color,transparent);
      assert.doesNotMatch(image,/\brgb\(/);
    }
  }
});

async function editor(t) {
  const page=await fixture(t,{intensity:0});
  await page.locator('.ProseMirror').focus();
  await page.waitForSelector('[data-codex-prism-caret-visible]',{timeout:2500});
  return page;
}
async function caret(page) {
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  return page.evaluate(()=>{
    const node=document.querySelector('[data-codex-prism-caret-visible]');
    const pos=getSelection().getRangeAt(0).getBoundingClientRect();
    return { visible:!!node, native:getComputedStyle(document.querySelector('.ProseMirror p')).caretColor,
      x:node?.getBoundingClientRect().left, target:pos.left, y:node?.getBoundingClientRect().top };
  });
}
test('Chinese composition keeps one moving caret, commits in place and respects selection',async t => {
  const page=await editor(t);
  const ime=await page.context().newCDPSession(page);
  await page.keyboard.type('abc');
  for (const text of ['n','ni','nihao']) {
    await ime.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});
    const state=await caret(page);
    assert.equal(state.visible,true,'lost the Prism caret while composing '+text);
    assert.equal(state.native,transparent);
  }
  await ime.send('Input.insertText',{text:'你好'});
  await page.waitForTimeout(210);
  const end=await caret(page);
  assert.equal(await page.locator('.ProseMirror').textContent(),'abc你好');
  assert.ok(Math.abs(end.target-end.x)<1.5);
  await page.keyboard.press('Shift+ArrowLeft');
  assert.equal((await caret(page)).visible,false);
  await page.keyboard.press('ArrowRight');
  assert.equal((await caret(page)).visible,true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('.cp-smooth-caret',{state:'detached',timeout:2000});
  assert.notEqual((await caret(page)).native,transparent);
});

test('hard line break and empty paragraph do not lose the caret',async t => {
  const page=await editor(t);
  await page.keyboard.type('text');
  const start=await caret(page);
  await page.keyboard.press('Shift+Enter');
  const next=await caret(page);
  assert.equal(next.visible,true);
  assert.ok(next.y>start.y+12);
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Backspace');
  assert.equal((await caret(page)).visible,true);
});

test('continuous typing animates horizontally and stays aligned after a multiline scroll',async t => {
  const page=await editor(t);
  await page.keyboard.type('alpha');
  await page.waitForTimeout(220);
  await page.evaluate(()=>{
    window.motionSeen = false;
    document.addEventListener('transitionrun',ev=>{
      if (ev.target.matches('.cp-smooth-caret') && ev.propertyName==='transform') window.motionSeen=true;
    });
  });
  await page.keyboard.type('beta');
  await page.waitForFunction(()=>window.motionSeen,null,{timeout:2000});
  await page.keyboard.insertText(('\n测试换行').repeat(10));
  await page.keyboard.type('xy');
  await page.waitForTimeout(200);
  const pos=await page.evaluate(()=>{
    const r=document.querySelector('[data-codex-prism-caret-visible]').getBoundingClientRect();
    const line=getSelection().getRangeAt(0).getBoundingClientRect();
    const parent=document.querySelector('[data-composer-input-layout]');
    return {dy:Math.abs((r.y+r.height/2)-(line.y+line.height/2)),dx:Math.abs(r.x-line.x),scroll:parent.scrollTop};
  });
  assert.ok(pos.scroll>0);
  assert.ok(pos.dx<1.5 && pos.dy<1.5,JSON.stringify(pos));
});

test('14px editor keeps a compact caret even next to a tall placeholder and attachments',async t=>{
  const page=await editor(t);
  const size=()=>page.evaluate(()=>{
    const ed=document.querySelector('.ProseMirror');
    const mark=document.querySelector('[data-codex-prism-caret-visible]');
    const r=mark?.getBoundingClientRect();
    return [r?.height,r?.width,r?.top-ed.getBoundingClientRect().top];
  });
  await page.evaluate(()=>{
    const ed=document.querySelector('.ProseMirror');
    const attachment=document.createElement('div');
    attachment.style.height='132px';
    ed.closest('[data-composer-surface-variant]').prepend(attachment);
    ed.innerHTML='<p><span style="font:30px/40px system-ui"><br></span></p>';
    getSelection().collapse(ed.firstChild.firstChild,0);
    ed.dispatchEvent(new InputEvent('input',{bubbles:true}));
  });
  await caret(page);
  await page.waitForTimeout(170);
  const [h,w,top]=await size();
  assert.ok(h>=13 && h<=15 && w<=1.6 && top>=0 && top+h<=21,JSON.stringify({h,w,top}));
  await page.evaluate(()=>{
    const ed=document.querySelector('.ProseMirror');
    ed.innerHTML='<p><br></p>';
    getSelection().collapse(ed.firstChild,0);
  });
  const ime=await page.context().newCDPSession(page);
  await ime.send('Input.imeSetComposition',{text:'ni',selectionStart:2,selectionEnd:2});
  await caret(page);
  const [height,width,y]=await size();
  assert.ok(height<=15 && width<=1.6 && y+height<=20);
});

test('wallpaper sample drives the host and dock, respects overrides and clears stale color',async t=>{
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  const palette=()=>page.evaluate(()=>{
    const root=document.documentElement;
    const dock=document.getElementById('codex-prism-dock-host');
    return [root.dataset.codexPrismTint || '',getComputedStyle(root).getPropertyValue('--cp-tint').trim(),
      getComputedStyle(dock).getPropertyValue('--accent').trim(),root.style.getPropertyValue('--codex-prism-tone-1')];
  });
  const ready=()=>page.waitForSelector('html[data-codex-prism-tint="1"]',{timeout:3600});
  await ready();
  const cold=await palette();
  assert.equal(cold[1],cold[2]);
  assert.equal(cold[1],cold[3]);
  const change=cfg=>page.evaluate(c=>window.__codexPrismApplyHostState(c,false),normalizeConfig({mascot:{enabled:false},...cfg}));
  const wallpaper={enabled:true,scene:'ember'};
  await change({wallpaper});
  await ready();
  assert.notEqual((await palette())[1],cold[1]);
  await change({wallpaper,accent:'iris'});
  assert.equal((await palette())[0],'');
  await change({wallpaper,autoTint:false});
  assert.equal((await palette())[3],'');
  await change({});
  assert.equal((await palette())[3],'');
});

test('glass follows the pointer, resizes with attachments and releases its filter',async t=>{
  const page=await fixture(t,{intensity:0});
  const box=page.locator('[data-composer-surface-variant]');
  const r=await box.boundingBox();
  const map=()=>page.locator('#codex-prism-lens feImage').getAttribute('href');
  assert.equal(await box.getAttribute('data-cp-glass'),'lens');
  const initial=await map();
  assert.ok(initial.startsWith('data:image/png;base64,'));
  await page.mouse.move(r.x+100,r.y+40);
  await page.waitForFunction(()=>document.querySelector('.cp-glass-light').style.getPropertyValue('--cp-hot')==='1.00');
  assert.equal(await page.locator('.ProseMirror .cp-glass-light').count(),0);
  await box.evaluate(el=>el.style.minHeight='230px');
  await page.waitForFunction(src=>document.querySelector('#codex-prism-lens feImage').getAttribute('href')!==src,initial);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!document.querySelector('.cp-glass-light').style.getPropertyValue('--cp-hot'));
  await box.evaluate(el=>{
    const copy=el.cloneNode(true);
    copy.hidden=true;
    el.parentElement.append(copy);
  });
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({liquidGlass:false,mascot:{enabled:false}}));
  assert.equal(await page.locator('#codex-prism-lens-defs,.cp-glass-light,[data-cp-glass]').count(),0);
});

test('task reactions follow the current turn, not history or manual stop',async t=>{
  const page=await fixture(t,{intensity:0,mascot:{enabled:true,group:'solo',species:'dragon'}});
  const phase=value=>page.waitForSelector('#codex-prism-mascot-host[data-task="'+value+'"]',{state:'attached',timeout:2600});
  const begin=()=>page.evaluate(()=>{
    const turn=document.createElement('div');
    turn.setAttribute('data-turn-transcript','');
    turn.innerHTML='<div data-live-response-surface></div>';
    document.querySelector('main').append(turn);
    const stop=document.createElement('button');
    stop.setAttribute('aria-label','停止');
    document.querySelector('[data-composer-surface-variant]').append(stop);
  });
  const finish=value=>page.evaluate(status=>{
    const last=[...document.querySelectorAll('[data-turn-transcript]')].at(-1);
    const stop=document.querySelector('button[aria-label="停止"]');
    if (status==='cancel') stop.click();
    if (status==='error') last.setAttribute('data-turn-error','true');
    if (status==='done' || status==='cancel') last.firstChild.setAttribute('data-final-response','true');
    stop.remove();
  },value);
  await page.evaluate(()=>{
    const prev=document.createElement('div');
    prev.dataset.turnTranscript='';
    prev.setAttribute('data-turn-error','true');
    document.querySelector('main').append(prev);
  });
  await phase('idle');
  for(const [event,expect] of [['done','done'],['error','error'],['cancel','stopped']]){
    await begin();await phase('working');await finish(event);await phase(expect);
  }
  await begin();await phase('working');
  await finish('unknown');
  await phase('idle');
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({mascot:{taskReactions:false}}));
  await begin();
  await page.waitForTimeout(250);
  await phase('idle');
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('[id^=codex-prism-],.cp-glass-light').count(),0);
});

test('a 14px caret never creates overflow or a tapered second line in the real frame',async t=>{
  const page=await editor(t);
  await page.locator('[data-composer-input-layout]').evaluate(n=>n.style.maxHeight='40px');
  const read=async()=>{
    await caret(page);
    return page.evaluate(()=>{
      const el=document.querySelector('[data-codex-prism-caret-visible]');
      const frame=document.querySelector('[data-composer-input-layout]');
      const a=el.getBoundingClientRect(),b=frame.getBoundingClientRect();
      return {height:a.height,overflow:frame.scrollHeight-frame.clientHeight,scroll:frame.scrollTop,
        top:a.top-b.top,base:a.bottom-b.top,mask:getComputedStyle(frame).maskImage};
    });
  };
  const empty=await read();
  assert.ok(empty.height<=14.5 && empty.overflow===0,JSON.stringify(empty));
  await page.keyboard.insertText('第一行');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.insertText('第二行');
  const two=await read();
  assert.ok(two.overflow===0 && two.top>=20 && two.base<=40 && two.mask==='none',JSON.stringify(two));
  await page.locator('.ProseMirror').blur();
  assert.equal(await page.locator('[data-composer-input-layout]').evaluate(el=>getComputedStyle(el).maskImage),'none');
  await page.locator('.ProseMirror').focus();
  // Simulate IMEs updating a document before the platform scrolls the editor.
  await page.evaluate(()=>{
    const ed=document.querySelector('.ProseMirror');
    ed.innerHTML='<p>一</p><p>二</p><p>三</p><p>四</p>';
    getSelection().collapse(ed.lastChild.firstChild,1);
    ed.parentElement.scrollTop=0;
    ed.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertCompositionText'}));
  });
  const end=await read();
  assert.ok(end.scroll>=39 && end.top>=19 && end.base<=40,JSON.stringify(end));
});

test('soft wrapping Chinese text keeps the whole second line visible alongside attachments',async t=>{
  const page=await editor(t);
  await page.locator('[data-composer-input-layout]').evaluate(el=>{
    el.style.maxHeight='40px';
    el.insertAdjacentHTML('beforebegin','<div data-composer-attachments style="height:132px"></div>');
  });
  await page.keyboard.insertText('这是一段用来验证自动换行的中文。'.repeat(4));
  await caret(page);
  const result=await page.evaluate(()=>{
    const frame=document.querySelector('[data-composer-input-layout]'),r=frame.getBoundingClientRect();
    const glyph=getSelection().getRangeAt(0).getBoundingClientRect();
    const mark=document.querySelector('[data-codex-prism-caret-visible]').getBoundingClientRect();
    return {overflow:frame.scrollHeight-frame.clientHeight,offset:mark.top-r.top,
      bottom:Math.max(glyph.bottom,mark.bottom)-r.bottom,height:mark.height};
  });
  assert.ok(result.overflow===0 && result.offset>=19 && result.bottom<=.5 && result.height<=14.5,JSON.stringify(result));
});

async function usageFixture(t,settings={}) {
  const page=await fixture(t,{language:'zh-CN',intensity:0,liquidGlass:false,motionLevel:'off',...settings});
  await page.evaluate(()=>{
    document.querySelector('aside').innerHTML='<div data-app-action-sidebar-thread-id="local:one" data-app-action-sidebar-thread-selected="true" data-app-action-sidebar-thread-host-id="local"></div>';
    const box=document.querySelector('[data-composer-surface-variant]');
    box.insertAdjacentHTML('beforeend',`<div data-composer-body style="position:relative;z-index:10;display:flex;align-items:center;justify-content:space-between;height:36px">
       <div data-composer-leading-controls><button style="width:98px">Attach</button></div>
       <div data-composer-trailing-controls style="display:flex;gap:6px;align-items:center">
       <span id="ring" aria-label="上下文用量：63%" style="width:16px;height:16px"><svg width="16" height="16"><circle cx="8" cy="8" r="6" stroke-dasharray="15 4"/></svg></span>
       <button data-selected-reasoning-effort style="width:110px">Model</button><button id="send">Send</button>
       </div></div>`);
    window.report=({id='one',key='a',total=100,input=1000,cached=760,sessionInput=input,sessionCached=cached,
      contextWindow=0,lastTotal=0,
      origin=location.origin,hostId='local',method='thread/tokenUsage/updated',source=true}={})=>{
      const data={type:'mcp-notification',method,hostId,params:{threadId:id,turnId:key,
        tokenUsage:{total:{outputTokens:total,inputTokens:sessionInput,cachedInputTokens:sessionCached},
          last:{inputTokens:input,cachedInputTokens:cached,totalTokens:lastTotal},modelContextWindow:contextWindow}}};
      window.dispatchEvent(new MessageEvent('message',{source:source?window:null,origin,data}));
    };
  });
  await page.waitForSelector('.cp-usage:is([data-cp-stats="inline"],[hidden])',{state:'attached',timeout:2500});
  return page;
}

// Geometry and hit tests need a populated capsule. With no reports a
// new chat intentionally has no metric placeholders to measure.
async function populateUsage(page){
  await page.evaluate(()=>{
    const start=Date.now()-5000;
    const emit=(method,params)=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method,hostId:'local',params:{threadId:'one',turnId:'a',...params}}}));
    const item={type:'agentMessage',phase:'final_answer',id:'first'};
    emit('turn/started',{turn:{id:'a',startedAtMs:start}});
    emit('item/started',{item,startedAtMs:start+1800});
    emit('item/completed',{item,completedAtMs:start+3800,contentTokenCount:110});
    report({contextWindow:8000,lastTotal:5000});
  });
  await page.waitForSelector('.cp-usage-speed b:text-is("55.0")',{timeout:2500});
}
test('retained usage follows turn identity after wake, even without the sidebar',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3500);
  const a='aaaaaaaa-1111-1111-1111-111111111111',b='bbbbbbbb-2222-2222-2222-222222222222';
  const values=()=>page.locator('.cp-usage b').allTextContents();
  const settled=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))));
  const wake=async()=>{
    for(const value of [true,false]){
      await page.evaluate(value=>{
        Object.defineProperty(document,'hidden',{configurable:true,value});
        document.dispatchEvent(new Event('visibilitychange'));
      },value);
      await settled();
    }
  };
  await page.evaluate(key=>{
    document.querySelector('#ring').remove();
    const node=document.createElement('article');
    node.dataset.turnTranscript='';node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    window.tick=1000;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>window.tick});
    report({key,total:100,contextWindow:1000,lastTotal:400});
    window.tick+=1000;report({key,total:160,contextWindow:1000,lastTotal:450});
  },a);
  const readings=['76%','60.0','45%'],empty=['—','—','—'];
  await settled();assert.deepEqual(await values(),readings);
  await wake();assert.deepEqual(await values(),readings);
  await page.evaluate(key=>{
    document.querySelector('article').dataset.contentSearchTurnKey=key;
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:two';
  },b);
  await settled();assert.deepEqual(await values(),empty);
  assert.equal(await page.locator('.cp-usage').isVisible(),false);
  assert.equal(await page.locator('#codex-prism-cache-details').count(),0);
  await page.evaluate(key=>{
    document.querySelector('aside div').remove();
    document.querySelector('article').dataset.contentSearchTurnKey=key;
  },a);
  await settled();assert.deepEqual(await values(),readings);
  await wake();assert.deepEqual(await values(),readings);
  await page.evaluate(key=>report({method:'turn/started',key}),b);
  await settled();assert.deepEqual(await values(),readings);
  await page.evaluate(key=>document.querySelector('article').dataset.contentSearchTurnKey=key,b);
  await settled();assert.deepEqual(await values(),readings);
  await page.evaluate(key=>report({key,total:40,cached:120,contextWindow:1000,lastTotal:110}),b);
  await settled();assert.deepEqual(await values(),['12%','60.0','11%']);
  await page.evaluate(()=>document.querySelector('article').remove());
  await settled();assert.deepEqual(await values(),empty);
});

test('retained usage renders in a detached composer with neither a model picker nor a ring',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(2200);
  await page.evaluate(()=>{
    document.querySelector('aside').remove();
    document.querySelector('[data-composer-trailing-controls]').remove();
    const key='aaaabbbb-1111-2222-3333-444444444444';
    const turn=document.createElement('article');
    turn.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(turn);
    report({key,contextWindow:1000,lastTotal:550});
  });
  const target='.cp-usage-context b:text-is("55%")';
  await page.waitForSelector(target);
  for(const value of [true,false]){
    await page.evaluate(value=>{
      Object.defineProperty(document,'hidden',{configurable:true,value});
      document.dispatchEvent(new Event('visibilitychange'));
    },value);
    await page.waitForSelector(target,{state:value?'detached':'visible'});
  }
});

test('replacing the selected sidebar row invalidates a row-only sample immediately',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(2200);
  await page.evaluate(()=>{
    document.querySelector('aside').dataset.sidebarNavigationRoot='';
    report();
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("76%")');
  await page.evaluate(()=>{
    const row=document.querySelector('aside div');
    const next=row.cloneNode();
    next.dataset.appActionSidebarThreadId='local:two';
    row.replaceWith(next);
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("—")',{state:'attached'});
  assert.equal(await page.locator('.cp-usage-cache').isVisible(),false);
});

test('usage reads the active turn once across context, cache, speed and hover details',async t=>{
  const page=await usageFixture(t);
  await page.evaluate(()=>{
    const main=document.querySelector('main');
    const turns=document.createDocumentFragment();
    for(let i=0;i<500;i++){
      const node=document.createElement('div');node.dataset.contentSearchTurnKey='turn'+i;
      turns.append(node);
    }
    turns.lastChild.dataset.contentSearchTurnKey='aaaaaaaa-1111-1111-1111-111111111111';
    main.append(turns);
    document.querySelector('#ring').remove();
  });
  await page.waitForTimeout(100);
  await page.evaluate(()=>{
    window.usageScans=0;
    const query=Element.prototype.querySelectorAll;
    Element.prototype.querySelectorAll=function(sel){
      if(sel==='[data-content-search-turn-key],[data-turn-transcript][data-turn-id]')window.usageScans++;
      return query.call(this,sel);
    };
    report({key:'aaaaaaaa-1111-1111-1111-111111111111',contextWindow:1000,lastTotal:560});
  });
  await page.waitForFunction(()=>document.querySelector('.cp-usage-context b')?.textContent==='56%',null,{timeout:2500});
  await page.locator('.cp-usage-cache').hover();
  await page.locator('.cp-cache-line').first().waitFor({timeout:1500});
  assert.equal(await page.evaluate(()=>window.usageScans),1);
});

test('empty short-key reports cannot restore usage from another screen',async t=>{
  const page=await usageFixture(t);
  await page.evaluate(()=>{
    document.querySelector('#ring').remove();
    const key='aaaaaaaa-1111-1111-1111-111111111111';
    const node=document.createElement('div');node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    report({key,contextWindow:1000,lastTotal:500});
  });
  await page.waitForSelector('.cp-usage-context b:text-is("50%")',{timeout:3000});
  await page.evaluate(()=>{
    document.querySelector('[data-content-search-turn-key]').remove();
    report({key:'x',sessionInput:0,sessionCached:0,input:0,cached:0,total:0});
  });
  await page.waitForTimeout(120);
  assert.deepEqual(await page.locator('.cp-usage b').allTextContents(),['—','—','—']);
});

test('Usage capsule scopes metrics to the active thread, handles missing counters and samples output over time',async t=>{
  const page=await usageFixture(t);
  const values=()=>page.locator('.cp-usage b').allTextContents();
  assert.deepEqual(await values(),['—','—','63%']);
  await page.evaluate(()=>{
    report({id:'other'});report({source:false});report({hostId:'remote'});report({origin:'https://example.invalid'});
  });
  await page.waitForTimeout(75);
  assert.deepEqual(await values(),['—','—','63%']);
  await page.evaluate(()=>{
    let delta=0;
    window.tick=(ms)=>{delta+=ms;};
    Object.defineProperty(performance,'now',{configurable:true,value:()=>delta});
    report();tick(1000);report();tick(1000);report({total:184,cached:920});
    delete performance.now;
    document.querySelector('#ring').setAttribute('aria-label','Context usage: 93%');
  });
  await page.waitForSelector('.cp-usage[data-cp-band="high"]',{timeout:1500});
  assert.deepEqual(await values(),['92%','42.0','93%']);
  await page.evaluate(()=>report({key:'b',total:220,cached:0}));
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='0%');
  assert.deepEqual(await values(),['0%','—','93%']);
  await page.evaluate(()=>report({key:'c',input:0,cached:500,total:null}));
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));
  assert.deepEqual(await values(),['—','—','93%']);
  await page.evaluate(()=>report());
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='76%');
  await page.evaluate(()=>document.querySelector('aside div').dataset.appActionSidebarThreadSelected='false');
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='—');
  await page.evaluate(()=>{
    const key=document.createElement('div');
    key.dataset.contentSearchTurnKey='detached';
    document.querySelector('main').prepend(key);
    report({id:'two',key:'detached',cached:850});
  });
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='85%');
  await page.evaluate(()=>report({id:'two',key:'detached',method:'turn/started'}));
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));
  assert.deepEqual(await values(),['85%','—','93%']);
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('.cp-usage').count(),0);
});
test('Cache scope compares exact request and session inputs, refreshes on hover and keeps the total between turns',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  const cache=page.locator('.cp-usage-cache');
  const panel=page.locator('#codex-prism-cache-details');
  const waitRate=value=>page.waitForFunction(v=>document.querySelector('.cp-usage-cache b')?.textContent===v,value);
  await page.evaluate(()=>report({input:1000,cached:100,sessionInput:20000,sessionCached:18100}));
  await waitRate('90.5%');
  await cache.hover();
  await panel.waitFor({state:'visible'});
  assert.deepEqual(await panel.locator('.cp-cache-line strong').allTextContents(),['90.5%','10%']);
  assert.deepEqual(await panel.locator('.cp-cache-tokens').allTextContents(),['18,100 / 20,000','100 / 1,000']);
  assert.equal(await panel.locator('[data-current] > span:first-child').innerText(),'会话累计');
  const above=await panel.boundingBox(), target=await cache.boundingBox();
  assert.ok(above.y>=0 && above.y+above.height<=target.y);
  await page.evaluate(()=>report({input:2000,cached:200,sessionInput:40000,sessionCached:36200}));
  await page.waitForFunction(()=>document.querySelector('.cp-cache-tokens')?.textContent==='36,200 / 40,000');
  await panel.hover();
  await page.keyboard.press('Escape');
  await panel.waitFor({state:'detached'});
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=appearance]').click();
  const picker=page.getByRole('group',{name:'缓存统计范围'});
  assert.equal(await picker.getByRole('button',{name:'会话累计'}).getAttribute('aria-pressed'),'true');
  await picker.getByRole('button',{name:'本次请求'}).click();
  await waitRate('10%');
  await page.keyboard.press('Alt+Shift+p');
  await page.setViewportSize({width:690,height:610});
  await page.waitForSelector('.cp-usage[data-cp-stats="row"]');
  await page.locator('.cp-usage').press('Enter');
  await panel.waitFor({state:'visible'});
  const rect=await panel.boundingBox();
  assert.ok(rect.x>=0 && rect.x+rect.width<=690 && rect.y>=0 && rect.y+rect.height<=610);
  assert.ok(rect.y+rect.height<=(await page.locator('[data-selected-reasoning-effort]').boundingBox()).y);
  assert.equal(await panel.locator('[data-current] > span:first-child').innerText(),'本次请求');
  await page.evaluate(()=>report({method:'turn/started',key:'next'}));
  await page.waitForTimeout(75);
  assert.equal(await cache.locator('b').innerText(),'10%');
  assert.deepEqual(await panel.locator('.cp-cache-line strong').allTextContents(),['90.5%','10%']);
  await page.evaluate(()=>report({key:'next',sessionInput:100,sessionCached:200,input:100,cached:0}));
  await waitRate('0%');
  assert.deepEqual(await panel.locator('.cp-cache-line strong').allTextContents(),['—','0%']);
  await page.evaluate(()=>document.querySelector('aside div').dataset.appActionSidebarThreadSelected='false');
  await panel.waitFor({state:'detached'});
  await waitRate('—');
});
test('Cache scope never substitutes a request for an unavailable session and disposes its tooltip',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>report({sessionInput:null,sessionCached:null}));
  const cache=page.locator('.cp-usage-cache');
  await page.locator('.cp-usage').hover();
  const panel=page.locator('#codex-prism-cache-details');
  await panel.waitFor({state:'visible'});
  assert.equal(await cache.locator('b').innerText(),'—');
  assert.deepEqual(await panel.locator('.cp-cache-line strong').allTextContents(),['—','76%']);
  await page.mouse.move(1,1);
  await panel.waitFor({state:'detached'});
  await page.locator('.cp-usage').hover();
  await panel.waitFor({state:'visible'});
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await panel.count(),0);
});
test('Usage capsule leaves the ring and actions interactive, wraps below narrow controls and honors all switches',async t=>{
  const page=await usageFixture(t);
  await populateUsage(page);
  const assertClear=async()=>{
    const items=await page.evaluate(()=>{
      const bar=document.querySelector('.cp-usage').getBoundingClientRect();
      const box=document.querySelector('[data-composer-surface-variant]').getBoundingClientRect();
      return [bar.left>=box.left,bar.right<=box.right,bar.bottom<=box.bottom,
        document.querySelector('.cp-usage').contains(document.elementFromPoint(bar.left+bar.width/2,bar.top+bar.height/2)),
        ...Array.from(document.querySelectorAll('#ring,[data-composer-leading-controls] button,[data-selected-reasoning-effort],#send'),n=>{
          const r=n.getBoundingClientRect();
          return (bar.right<=r.left||bar.left>=r.right||bar.top>=r.bottom||bar.bottom<=r.top) &&
            n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })];
    });
    assert.deepEqual(items,items.map(()=>true));
  };
  await assertClear();
  await page.setViewportSize({width:690,height:610});
  await page.waitForSelector('.cp-usage[data-cp-stats="row"]',{timeout:2500});
  await assertClear();
  await page.setViewportSize({width:1350,height:780});
  await page.waitForSelector('.cp-usage[data-cp-stats="inline"]',{timeout:2500});
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=appearance]').click();
  for(const [label,name] of [['缓存命中率','cache'],['上下文胶囊','context'],['输出速度 · TPS','speed']]){
    await page.getByRole('switch',{name:label,exact:true}).click();
    await page.locator('.cp-usage-'+name).waitFor({state:'detached',timeout:1500});
  }
  assert.equal(await page.locator('.cp-usage').count(),0);
  await page.getByRole('switch',{name:'上下文胶囊',exact:true}).click();
  await page.waitForSelector('.cp-usage-context');
  assert.deepEqual(await page.locator('.cp-usage b').allTextContents(),['63%']);
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('[data-cp-context],.cp-usage').count(),0);
});
test('Usage capsule independently hides the native ring, derives context from token reports and keeps last values across turns and deep sleep',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  const values=()=>page.locator('.cp-usage b').allTextContents();
  const ringStyle=()=>page.evaluate(()=>{
    const ring=document.querySelector('#ring');
    return ring?{source:ring.getAttribute('data-cp-context-source'),visibility:getComputedStyle(ring).visibility}:null;
  });
  assert.deepEqual(await ringStyle(),{source:null,visibility:'visible'});
  assert.equal(await page.locator('.cp-usage-context b').innerText(),'63%');
  const TURN='99999999-9999-9999-9999-999999999999';
  await page.evaluate(turn=>{
    const node=document.createElement('div');
    node.dataset.contentSearchTurnKey=turn;
    document.querySelector('main').append(node);
  },TURN);

  // Visibility of the native control and the Prism chip is independent.
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=appearance]').click();
  const chip=page.getByRole('switch',{name:'上下文胶囊',exact:true});
  const hide=page.getByRole('switch',{name:'隐藏原生上下文圆环',exact:true});
  assert.equal(await hide.getAttribute('aria-checked'),'false');
  await hide.click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#ring')).visibility==='hidden');
  await chip.click();
  await page.locator('.cp-usage-context').waitFor({state:'detached',timeout:1500});
  assert.deepEqual(await ringStyle(),{source:'prism',visibility:'hidden'});
  await hide.click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#ring')).visibility==='visible');
  await chip.click();
  await page.waitForSelector('.cp-usage-context');
  assert.deepEqual(await ringStyle(),{source:null,visibility:'visible'});
  await hide.click();
  await page.keyboard.press('Alt+Shift+p');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#ring')).visibility==='hidden');
  const blocked=await page.evaluate(()=>{
    const ring=document.querySelector('#ring'),r=ring.getBoundingClientRect();
    window.hovers=[];
    for(const type of ['pointerover','pointermove','pointerout','pointerleave'])
      ring.addEventListener(type,()=>hovers.push(type));
    return !ring.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  });
  assert.equal(blocked,true);
  await page.mouse.move(1,1);
  await page.evaluate(()=>hovers.length=0);
  await page.locator('.cp-usage-context').hover();
  await page.locator('#codex-prism-cache-details .cp-metric-context').waitFor({state:'visible'});
  assert.match(await page.locator('.cp-metric-context').innerText(),/63%/);
  await page.mouse.move(1,1);
  // The unified panel must not summon a second native popover underneath.
  assert.deepEqual(await page.evaluate(()=>hovers),[]);

  // The context chip is a single flat pill (no fill block cutting through its label) with breathing room from TPS.
  const style=await page.evaluate(()=>({
    bg:getComputedStyle(document.querySelector('.cp-usage-context')).backgroundImage,
    gap:Math.round(document.querySelector('.cp-usage-context').getBoundingClientRect().left-
      document.querySelector('.cp-usage-speed > span').getBoundingClientRect().right),
  }));
  assert.equal(style.bg,'none');
  assert.ok(style.gap>=12,JSON.stringify(style));

  // Token reports fill all three values; the context chip survives the native ring disappearing.
  await page.evaluate(()=>{
    window.__tick=1000;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>window.__tick});
    report({key:'99999999-9999-9999-9999-999999999999',total:100,input:400,cached:300,sessionInput:1000,sessionCached:760,contextWindow:1000,lastTotal:400});
  });
  // Verified raw usage takes priority over the native label, even if the DOM is behind.
  await page.waitForFunction(()=>document.querySelector('.cp-usage-context b')?.textContent==='40%');
  assert.equal(await page.locator('#ring').getAttribute('aria-label'),'上下文用量：63%');
  await page.evaluate(()=>document.querySelector('#ring').remove());
  await page.waitForFunction(()=>document.querySelector('.cp-usage-context b')?.textContent==='40%');
  assert.deepEqual(await values(),['76%','—','40%']);
  await page.evaluate(()=>{
    window.__tick=2000;
    report({key:'99999999-9999-9999-9999-999999999999',total:160,input:400,cached:300,sessionInput:1000,sessionCached:760,contextWindow:1000,lastTotal:450});
  });
  await page.waitForFunction(()=>document.querySelector('.cp-usage-speed b')?.textContent==='60.0');
  assert.deepEqual(await values(),['76%','60.0','45%']);

  // A new turn keeps the last known values instead of flashing back to dashes.
  await page.evaluate(()=>{
    const key='88888888-8888-8888-8888-888888888888';
    report({method:'turn/started',key});
    document.querySelector('[data-content-search-turn-key]').dataset.contentSearchTurnKey=key;
  });
  await page.waitForTimeout(75);
  assert.deepEqual(await values(),['76%','60.0','45%']);

  // Deep sleep releases the capsule; restoring the window brings the sticky values back.
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.cp-usage').count(),0);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('.cp-usage',{timeout:3000});
  await page.waitForTimeout(100);
  assert.deepEqual(await values(),['76%','60.0','45%']);
  // The hover details use the same retained values as the pill.
  await page.locator('.cp-usage-cache').hover();
  await page.locator('#codex-prism-cache-details').waitFor({state:'visible'});
  assert.deepEqual(await page.locator('#codex-prism-cache-details .cp-cache-line strong').allTextContents(),['76%','75%']);
  assert.deepEqual(await page.locator('#codex-prism-cache-details .cp-cache-tokens').allTextContents(),['760 / 1,000','300 / 400']);
  await page.mouse.move(1,1);
  await page.locator('#codex-prism-cache-details').waitFor({state:'detached'});
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('[data-cp-context],.cp-usage').count(),0);
});
test('Usage capsule still consumes usage reports when only the context chip is enabled',async t=>{
  const page=await usageFixture(t,{cacheHitRate:false,outputTps:false});
  page.setDefaultTimeout(3000);
  assert.equal(await page.locator('.cp-usage-cache').count(),0);
  assert.equal(await page.locator('.cp-usage-speed').count(),0);
  assert.equal(await page.locator('#ring').isVisible(),true);
  assert.deepEqual(await page.locator('.cp-usage b').allTextContents(),['63%']);
  await page.evaluate(()=>{
    const turn='33333333-3333-3333-3333-333333333333';
    const node=document.createElement('div');
    node.dataset.contentSearchTurnKey=turn;
    document.querySelector('main').append(node);
    report({key:turn,total:100,input:400,cached:300,sessionInput:1000,sessionCached:760,contextWindow:1000,lastTotal:400});
  });
  await page.evaluate(()=>document.querySelector('#ring').remove());
  await page.waitForFunction(()=>document.querySelector('.cp-usage-context b')?.textContent==='40%');
  assert.deepEqual(await page.locator('.cp-usage b').allTextContents(),['40%']);
  await page.evaluate(()=>window.__codexPrismDispose());
});
test('Usage capsule validates report-derived context against the visible turn',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>document.querySelector('#ring').removeAttribute('aria-label'));
  // A row-validated short-key sample is not shown while no UUID turn confirms the composer.
  await page.evaluate(()=>report({contextWindow:1000,lastTotal:400}));
  await page.waitForTimeout(75);
  assert.equal(await page.locator('.cp-usage-context b').innerText(),'—');
  // Rendering a different UUID turn must not expose the row-validated sample's context.
  const turn='44444444-4444-4444-4444-444444444444';
  await page.evaluate(turn=>{
    const node=document.createElement('div');
    node.dataset.contentSearchTurnKey=turn;
    document.querySelector('main').append(node);
  },turn);
  await page.waitForTimeout(75);
  assert.equal(await page.locator('.cp-usage-context b').innerText(),'—');
  // A report resolved against that visible UUID turn shows its own context.
  await page.evaluate(turn=>report({key:turn,contextWindow:1000,lastTotal:450}),turn);
  await page.waitForFunction(()=>document.querySelector('.cp-usage-context b').textContent==='45%');
  await page.evaluate(()=>window.__codexPrismDispose());
});
test('Usage capsule suppresses retained values while the visible UUID turn disagrees with the selected sidebar row',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>report({input:400,cached:300,sessionInput:1000,sessionCached:760}));
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='76%');
  // The sidebar still selects thread one while a different UUID turn is rendered.
  await page.evaluate(()=>{
    const node=document.createElement('div');
    node.setAttribute('data-turn-transcript','');
    node.dataset.turnId='11111111-1111-1111-1111-111111111111';
    document.querySelector('main').append(node);
  });
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(100);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('.cp-usage',{timeout:3000});
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.cp-usage-cache b').innerText(),'—');
  assert.equal(await page.locator('.cp-usage-speed b').innerText(),'—');
  // A report that resolves against the visible UUID turn fills that thread's own values.
  await page.evaluate(()=>report({id:'two',key:'11111111-1111-1111-1111-111111111111',input:400,cached:100,sessionInput:1000,sessionCached:500}));
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='50%');
  await page.evaluate(()=>window.__codexPrismDispose());
});
test('Usage capsule rejects retained values for a mismatched non-UUID turn and restores them on a validated turn start',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>report({input:400,cached:300,sessionInput:1000,sessionCached:760}));
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='76%');
  // No visible keyed turn: the retained values cannot be tied to the composer and stay suppressed.
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(100);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('.cp-usage',{timeout:3000});
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.cp-usage-cache b').innerText(),'—');
  // Visible non-UUID turn key reused from another chat while the sidebar still
  // selects thread one: key equality alone must not reuse thread one's values.
  await page.evaluate(()=>{
    const node=document.createElement('div');
    node.dataset.contentSearchTurnKey='a';
    document.querySelector('main').append(node);
  });
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(100);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('.cp-usage',{timeout:3000});
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.cp-usage-cache b').innerText(),'—');
  // A validated turn start for thread one advances the retained turn key and brings its values back.
  const key='22222222-2222-2222-2222-222222222222';
  await page.evaluate(key=>{
    document.querySelector('[data-content-search-turn-key]').dataset.contentSearchTurnKey=key;
    report({key,method:'turn/started'});
  },key);
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b').textContent==='76%');
  assert.deepEqual(await page.locator('.cp-usage b').allTextContents(),['76%','—','63%']);
  await page.evaluate(()=>window.__codexPrismDispose());
});

async function controls(t) {
  const page=await fixture(t,{intensity:0,darkPalette:'warm'});
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    box.insertAdjacentHTML('beforeend',`<div data-composer-trailing-controls>
      <span><span class="icon-xs" aria-label="上下文用量：79%" aria-describedby="context">
        <svg width="16" height="16"><circle cx="8" cy="8" r="6" stroke-dasharray="10 2"/></svg></span>
        <button data-selected-reasoning-effort>Model</button></span>
      <button class="size-token-button-composer rounded-full" aria-label="提交消息">↑</button>
      <button class="size-token-button-composer rounded-full" aria-label="停止">■</button>
      <button data-dictation-button>Voice</button>
    </div>`);
    document.body.insertAdjacentHTML('beforeend',`<div role="tooltip" id="context" data-side="top"><div><span>上下文窗口</span><span>79% 已用</span>已用 203k，共 258k</div></div>
      <div role="tooltip" id="other">Other</div>
      <div role="menu" id="models" data-state="open"><div data-model-picker-view="simple">
        <div data-model-picker-power-slider><span class="Track-example"><span class="Range-example"></span></span></div>
        <div data-active="true"><div data-model-picker-list><div role="menuitemradio" aria-checked="true">Model</div></div></div>
      </div></div><div role="menu" id="files">Files</div>`);
  });
  await page.waitForSelector('[data-cp-context-panel]',{timeout:1800});
  return page;
}
test('primary action, usage tooltip and model picker share the accent without recoloring other controls',async t=>{
  const page=await controls(t);
  const snap=()=>page.evaluate(()=>{
    const css=(selector,pseudo)=>getComputedStyle(document.querySelector(selector),pseudo);
    return {send:css('[aria-label="提交消息"]').backgroundImage,stop:css('[aria-label="停止"]').backgroundImage,
      voice:css('[data-dictation-button]').backgroundImage,slider:css('.Range-example').backgroundImage,
      panel:css('#models').animationName,other:css('#files').animationName,tip:css('#context').animationName,
      plain:css('#other').animationName,progress:css('#context').getPropertyValue('--cp-usage').trim()};
  });
  const one=await snap();
  assert.match(one.send,/linear-gradient/);
  assert.equal(one.send,one.slider);
  assert.deepEqual([one.stop,one.voice,one.other,one.plain],['none','none','none','none']);
  assert.equal(one.tip,'cp-panel-in');
  assert.equal(one.panel,one.tip);
  assert.equal(one.progress,'79%');
  assert.equal(await page.locator('#context > div').evaluate(el=>getComputedStyle(el,'::before').backgroundSize),'79% 100%, auto');
  const fills=new Set([one.send]);
  for (const accent of ['cobalt','iris','amber','mono']) {
    await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({intensity:0,accent,mascot:{enabled:false}}));
    const state=await snap();
    assert.equal(state.send,state.slider);
    fills.add(state.send);
  }
  for(const palette of [{themeMode:'dark',darkPalette:'obsidian'},{themeMode:'light'},{themeMode:'light',lightPreset:'alabaster'}]) {
    await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({...palette,intensity:0,mascot:{enabled:false}}));
    const state=await snap();
    assert.equal(state.send,state.slider);
    fills.add(state.send);
  }
  assert.equal(fills.size,8);
  await page.locator('.icon-xs').evaluate(el=>el.setAttribute('aria-label','Context usage: 93%'));
  await page.waitForSelector('[data-cp-context-panel="high"]',{timeout:1200});
  assert.equal((await snap()).progress,'93%');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>document.documentElement.dataset.codexPrismMotion==='off');
  assert.equal((await snap()).panel,'none');
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('[data-cp-context],[data-cp-context-panel]').count(),0);
});

test('six image cards fit, later attachments auto-reveal, and native delete buttons remain hit-testable',async t=>{
  const page=await fixture(t,{intensity:0});
  await page.addStyleTag({content:`
    [data-composer-attachments-scroll-container]{display:flex;gap:8px;overflow-x:auto;padding-inline:12px;mask-image:linear-gradient(90deg,black 90%,transparent)}
    .tile{position:relative;flex:none;width:122px;height:122px;background:tan}
    .tile button{position:absolute;right:-6px;top:0;opacity:0;pointer-events:none;}
    .tile:hover button{opacity:1;pointer-events:auto}
  `});
  await page.evaluate(()=>{
    const b=document.querySelector('[data-composer-surface-variant]');
    b.insertAdjacentHTML('afterbegin','<div data-composer-attachments><div data-composer-attachments-scroll-container></div></div>');
    window.addTiles=count=>{
      for(let i=0;i<count;i++){
        const tile=document.createElement('div');
        tile.className='tile group/composer-attachment';
        tile.innerHTML='<div class="composer-attachment-surface"></div><button aria-label="删除图片">×</button>';
        tile.querySelector('button').onclick=()=>tile.remove();
        document.querySelector('[data-composer-attachments-scroll-container]').append(tile);
      }
    };
    window.addTiles(6);
  });
  await page.waitForSelector('[data-cp-rail]',{timeout:1800});
  const verify=async()=>{
    const tile=page.locator('.tile').last();
    const inside=await tile.evaluate(el=>{
      const rail=el.parentElement.getBoundingClientRect(),a=el.getBoundingClientRect(),b=el.querySelector('button').getBoundingClientRect();
      return a.left>=rail.left && a.right<=rail.right && b.right<=a.right && b.top>=a.top;
    });
    assert.equal(inside,true);
    await tile.hover();
    await tile.locator('button').click({timeout:1600});
  };
  assert.equal(await page.locator('[data-cp-rail]').evaluate(el=>el.scrollWidth-el.clientWidth),0);
  await verify();
  assert.equal(await page.locator('.tile').count(),5);
  await page.setViewportSize({width:660,height:720});
  await page.waitForTimeout(120);
  await page.evaluate(()=>window.addTiles(3));
  await page.waitForFunction(()=>{
    const rail=document.querySelector('[data-cp-rail]');
    return rail.lastElementChild.hasAttribute('data-cp-tile') && rail.scrollLeft>0;
  },null,{timeout:1600});
  await verify();
  assert.equal(await page.locator('.tile').count(),7);
  // Removing a tail card must not be mistaken for appending a new one.
  // The preceding scroll offset can be nonzero before our observer runs.
  await page.locator('[data-cp-rail]').evaluate(el=>{
    el.scrollLeft=0;
    el.lastElementChild.remove();
  });
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  assert.equal(await page.locator('[data-cp-rail]').evaluate(el=>el.scrollLeft),0);
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('[data-cp-tile],[data-cp-remove],[data-cp-rail],[data-cp-thumb]').count(),0);
});

test('a separately wrapped remove button stays inside its own preview',async t=>{
  const page=await fixture(t,{intensity:0});
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    const slot=`<div class="slot" style="flex:none;width:122px;height:122px">
      <button class="composer-attachment-surface" style="display:block;width:122px;height:122px"></button>
      <span style="position:absolute;width:22px;height:22px;right:-6px;top:-5px"><button aria-label="Remove image">×</button></span>
    </div>`;
    box.insertAdjacentHTML('afterbegin','<div data-composer-attachments><div data-composer-attachments-scroll-container style="display:flex;overflow-x:auto;gap:8px;padding-inline:12px">'+slot.repeat(6)+'</div></div>');
    for(const tile of box.querySelectorAll('.slot')) tile.querySelector('[aria-label]').onclick=()=>tile.remove();
  });
  await page.waitForSelector('[data-cp-remove-wrap]',{state:'attached',timeout:1600});
  const last=page.locator('.slot').last();
  assert.equal(await last.evaluate(el=>{
    const b=el.querySelector('[aria-label]').getBoundingClientRect(), a=el.firstElementChild.getBoundingClientRect();
    const edge=el.parentElement.getBoundingClientRect();
    return b.right<=a.right && a.right<=edge.right && b.top>=a.top && b.left>=a.left;
  }),true);
  await last.locator('[aria-label]').click({timeout:1500});
  assert.equal(await page.locator('.slot').count(),5);
});

test('localized context usage clears the heading and the picker animates as a single list',async t=>{
  const page=await controls(t);
  await page.evaluate(()=>{
    document.querySelector('#context>div').innerHTML='<span>背景信息窗口:</span><span>36% 已用（剩余 64%）</span>已用 93k 标记，共 258k';
    document.querySelector('.icon-xs').setAttribute('aria-label','上下文用量：36%');
    const list=document.querySelector('[data-model-picker-list]');
    list.innerHTML+='<div role="menuitemradio" aria-checked="false">Option</div>'.repeat(30);
  });
  await page.waitForTimeout(300);
  // Collapse the desktop sidebar at phone widths just as the host does.
  // Otherwise the fixture leaves a zero-width composer and detaches its tooltip.
  await page.addStyleTag({content:'@media(max-width:500px){aside{display:none}}'});
  for(const width of [1366,240]){
    await page.setViewportSize({width,height:720});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    assert.ok(await page.locator('[data-composer-surface-variant]').evaluate(el=>el.offsetWidth>90));
    const metrics=await page.evaluate(()=>{
      const el=document.querySelector('#context'),a=el.querySelector('span'),b=a.nextElementSibling;
      const rect=span=>{ const r=document.createRange();r.selectNodeContents(span);return r.getBoundingClientRect(); };
      const ar=rect(a),br=rect(b);
      return {gap:Math.round(br.left-ar.right),below:br.top>=ar.bottom,overflow:el.scrollWidth-el.clientWidth,
        layer:getComputedStyle(document.querySelector('#models')).backdropFilter,
        items:[...document.querySelectorAll('[role=menuitemradio]')].filter(e=>getComputedStyle(e).animationName!=='none').length};
    });
    assert.ok((metrics.gap>=10 || metrics.below) && !metrics.overflow,JSON.stringify(metrics));
    assert.equal(metrics.items,0);
    assert.equal(metrics.layer,'none');
  }
});

const rippleHome=html.replaceAll('data-thread-scroll-footer','data-home-footer')
  .replace('data-composer-placement="thread"','data-composer-placement="home"')
  .replace('data-app-shell-left-panel-appearance','data-app-shell-left-panel-appearance data-sidebar-navigation-root');

async function homeRipples(t){
  const page=await fixture(t,{ripple:'home',motionLevel:'ultra',inputPriority:true,adaptiveFps:true,
    onDemand:true,blurSaver:true,deepSleep:false,ambientGlow:true},rippleHome);
  page.setDefaultTimeout(4000);
  await page.waitForSelector('.cp-runes');
  await page.evaluate(()=>{
    window.draws={field:0,sky:0};
    for(const [proto,key] of [[WebGL2RenderingContext.prototype,'drawArrays'],[CanvasRenderingContext2D.prototype,'putImageData'],[CanvasRenderingContext2D.prototype,'clearRect']]){
      const original=proto[key];
      proto[key]=function(...args){
        if(this.canvas.matches?.('.cp-runes')&&key!=='clearRect')draws.field++;
        if(this.canvas.matches?.('.cp-horizon')&&key!=='putImageData')draws.sky++;
        return original.apply(this,args);
      };
    }
    window.moveOver=(selector,x,y)=>document.querySelector(selector).dispatchEvent(
      new PointerEvent('pointermove',{clientX:x,clientY:y,pointerType:'mouse',bubbles:true}));
    window.moveOver('main',450,175);
  });
  await page.waitForFunction(()=>draws.field>0);
  return page;
}

test('home ripples keep moving through typing, composition and sidebar sweeps without waking the horizon',async t=>{
  const page=await homeRipples(t);
  const editor=page.locator('.ProseMirror');
  await editor.focus();
  const observe=async fn=>{
    await page.evaluate(()=>{draws.field=draws.sky=0;});
    await fn();
    const sample=await page.evaluate(()=>draws);
    assert.ok(sample.field>=2 && sample.field<=15,JSON.stringify(sample));
    assert.equal(sample.sky,0);
  };
  await editor.dispatchEvent('compositionstart');
  await observe(()=>page.waitForTimeout(760));
  await editor.dispatchEvent('compositionend');
  await observe(()=>page.evaluate(async()=>{
    const editor=document.querySelector('.ProseMirror');
    for(let i=0;i<11;i++){
      editor.dispatchEvent(new InputEvent('input',{bubbles:true,data:'a'}));
      await new Promise(r=>setTimeout(r,65));
    }
  }));
  await page.waitForTimeout(400);
  await page.evaluate(()=>{moveOver('aside',50,90);moveOver('aside',50,160)});
  await observe(()=>page.waitForTimeout(800));
  await page.evaluate(()=>moveOver('main',430,172));
  await page.waitForFunction(()=>draws.sky>0);
});

test('home ripples honor focus, visibility, reduced motion, static mode and cleanup',async t=>{
  const page=await homeRipples(t);
  const quiet=async()=>{
    const n=await page.evaluate(()=>draws.field);
    await page.waitForTimeout(460);
    assert.equal(await page.evaluate(()=>draws.field),n);
  };
  const moving=async()=>{
    const n=await page.evaluate(()=>draws.field);
    await page.waitForFunction(n=>draws.field>n+1,n);
  };
  const focus=on=>page.evaluate(on=>{
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>on});
    window.dispatchEvent(new Event(on?'focus':'blur'));
  },on);
  await focus(false);await quiet();
  await focus(true);await moving();
  const hide=on=>page.evaluate(on=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:on});
    document.dispatchEvent(new Event('visibilitychange'));
  },on);
  await hide(true);await quiet();
  await hide(false);await moving();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(200);await quiet();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await moving();
  await hostPatch(page,{performanceMode:true});
  await quiet();
  assert.equal(await page.locator('.cp-runes').count(),0);
  await hostPatch(page,{performanceMode:false,ripple:'home',ambientGlow:false});
  await moving();
  await hostPatch(page,{ripple:'off'});
  await quiet();
  assert.equal(await page.locator('.cp-runes').count(),0);
  await hostPatch(page,{ripple:'all'});
  await moving();
  await page.evaluate(()=>document.querySelector('[data-composer-placement]').dataset.composerPlacement='thread');
  await page.waitForSelector('.cp-atmosphere[data-home="0"]',{state:'attached'});
  await moving(); // All includes an existing thread, even after leaving the home screen.
  await page.evaluate(()=>document.querySelector('[data-composer-placement]').dataset.composerPlacement='home');
  await moving();
  await page.evaluate(()=>window.__codexPrismDispose());
  await quiet();
});

test('new chat ripples survive idle and resume after actual scrolling without a pointer event',async t=>{
  const page=await homeRipples(t);
  await page.evaluate(()=>moveOver('aside',60,125));
  await page.waitForTimeout(5100);
  const field=()=>page.evaluate(()=>draws.field);
  const idle=await field();
  await page.waitForTimeout(800);
  const count=await field()-idle;
  assert.ok(count>=1 && count<=7,String(count));
  await page.locator('aside').dispatchEvent('wheel',{deltaY:120});
  const paused=await field();
  await page.waitForTimeout(140);
  assert.equal(await field(),paused);
  await page.waitForFunction(n=>draws.field>n+1,paused);
  await hostPatch(page,{inputPriority:false,freezeOnScroll:false,adaptiveFps:false,ambientGlow:false,ripple:'home'});
  await page.locator('.ProseMirror').dispatchEvent('input');
  await page.waitForFunction(n=>draws.field>n+1,await field());
});

test('all dock switches explain their effect and the motion page fits a narrow dock in both languages',async t=>{
  for(const language of ['zh-CN','en']){
    const page=await fixture(t,{language,dockWidth:380});
    page.setDefaultTimeout(3500);
    await page.keyboard.press('Alt+Shift+p');
    for(const tab of ['appearance','motion','wallpaper','mascot','system']){
      await page.locator('[data-tab='+tab+']').click();
      const switches=page.locator('#prism-panel [role=switch]');
      const missing=await switches.evaluateAll(list=>list.filter(n=>!n.title || n.title!==n.getAttribute('aria-description')).map(n=>n.getAttribute('aria-label')));
      assert.ok(await switches.count()>1,tab);
      assert.deepEqual(missing,[],language+' '+tab+' '+missing.join(', '));
      if(tab==='motion'){
        assert.match(await page.locator('[data-setting=inputPriority]').getAttribute('aria-label'),/打字时暂停视频|Pause video while typing/);
        assert.match(await page.locator('[data-setting=freezeOnScroll]').getAttribute('aria-description'),/快速划过左栏|sidebar sweeps/);
        assert.equal(await page.locator('.dock-main').evaluate(n=>n.scrollWidth<=n.clientWidth+1),true);
      }
    }
  }
});

test('typing, swapping send and opening the model picker do not restart the horizon or rescan the shell',async t=>{
  const page=await fixture(t,{ambientGlow:true,motionLevel:'ultra',ripple:'off'});
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    box.insertAdjacentHTML('beforeend','<div data-composer-trailing-controls><button data-selected-reasoning-effort>Max</button><button aria-label="Voice">○</button></div>');
    document.querySelector('.ProseMirror').focus();
  });
  await page.waitForTimeout(900);
  await page.evaluate(()=>{
    window.counts={scans:0,draws:0,encodes:0};
    const root=document.getElementById('root'),query=root.querySelectorAll;
    root.querySelectorAll=function(s){if(s==='[data-composer-surface-variant]') counts.scans++;return query.call(this,s)};
    for(const [proto,key] of [[WebGL2RenderingContext.prototype,'drawArrays'],[CanvasRenderingContext2D.prototype,'clearRect']]){
      const prev=proto[key];proto[key]=function(...args){if(this.canvas.matches?.('.cp-horizon')) counts.draws++;return prev.apply(this,args)};
    }
    const png=HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL=function(...args){counts.encodes++;return png.apply(this,args)};
  });
  await page.keyboard.insertText('你');
  await page.evaluate(()=>{
    const node=document.querySelector('[data-composer-trailing-controls]');
    node.lastElementChild.outerHTML='<button aria-label="发送">↑</button>';
    node.firstElementChild.focus();
    node.firstElementChild.setAttribute('aria-expanded','true');
  });
  await page.waitForTimeout(220);
  assert.deepEqual(await page.evaluate(()=>window.counts),{scans:0,draws:0,encodes:0});
});

test('lightweight optics and Codex transitions can be toggled independently without losing settings',async t=>{
  const page=await fixture(t,{performanceMode:true,ripple:'all',mascot:{enabled:true,group:'solo'}});
  const state=()=>page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    return {glass:!!document.querySelector('#codex-prism-lens-defs'),canvases:document.querySelectorAll('.cp-atmosphere canvas,.cp-prism-rim-cv').length,
      light:document.documentElement.dataset.codexPrismPerfMode,pet:!!document.querySelector('#codex-prism-mascot-host'),
      blur:getComputedStyle(box).backdropFilter,fade:getComputedStyle(document.querySelector('.sidebar-item')).transitionDuration};
  });
  await page.evaluate(()=>document.querySelector('aside').innerHTML='<button class="sidebar-item" style="transition:background 350ms">Item</button>');
  assert.deepEqual(await state(),{glass:false,canvases:0,light:'performance',pet:true,blur:'none',fade:'0.35s'});
  await page.locator('.ProseMirror').focus();
  await page.waitForSelector('[data-codex-prism-caret-visible]',{timeout:1800});
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({reduceCodexMotion:true}));
  await page.waitForSelector('#codex-prism-lens-defs',{state:'attached',timeout:1800});
  const regular=await state();
  assert.ok(regular.glass && regular.canvases>0 && regular.fade==='0s',JSON.stringify(regular));
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({enabled:false,performanceMode:true,reduceCodexMotion:true}));
  assert.equal((await state()).fade,'0.35s');
  assert.equal((await state()).light,undefined);
});

async function scrollFixture(t, settings={}) {
  const page=await fixture(t,{ambientGlow:true,liquidGlass:true,...settings});
  await page.evaluate(()=>{
    const scroller=document.querySelector('[data-app-action-timeline-scroll]');
    scroller.style.cssText='height:100%;overflow:auto;scrollbar-width:none';
    scroller.insertAdjacentHTML('afterbegin','<div style="height:4400px"></div>');
  });
  await page.waitForSelector('[data-cp-glass="lens"]',{timeout:2500});
  return page;
}

test('scrolling the transcript pauses refraction without changing the footer, glass tint or blur',async t=>{
  const page=await scrollFixture(t);
  const state=()=>page.evaluate(()=>{
    const box=getComputedStyle(document.querySelector('[data-composer-surface-variant]'));
    const footer=getComputedStyle(document.querySelector('.host-footer'),'::before');
    return {lens:box.backdropFilter,tint:box.backgroundColor,paint:box.backgroundImage,
      footer:footer.backdropFilter,overlay:footer.backgroundImage,base:footer.backgroundColor};
  });
  const before=await state();
  assert.match(before.lens,/codex-prism-lens/);
  assert.match(before.footer,/blur/);
  const scroller=page.locator('[data-app-action-timeline-scroll]');
  await scroller.evaluate(el=>el.scrollTop=480);
  await page.waitForSelector('[data-cp-scrolling]',{state:'attached',timeout:1700});
  assert.deepEqual(await state(),{...before,lens:before.lens.split(' url(')[0]});
  await page.waitForSelector('[data-cp-scrolling]',{state:'detached',timeout:1700});
  assert.deepEqual(await state(),before);
  assert.equal(await scroller.evaluate(el=>el.scrollTop),480);
});

test('warm glow and particles stay equally bright during a scroll without a shell rescan',async t=>{
  const page=await scrollFixture(t,{darkPalette:'warm',accent:'amber',intensity:81,glassStrength:58,reduceCodexMotion:true});
  const clip={x:268,y:1032-278,width:1920-268,height:278};
  async function brightness() {
    const png=await page.screenshot({clip});
    return page.evaluate(async encoded=>{
      const img=new Image();
      img.src='data:image/png;base64,'+encoded;
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=img.width;canvas.height=img.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      // Left and right glow, inside the glass, and the particle field above it.
      return [[150,190],[img.width-300,190],[img.width/2-240,202],[150,74]].map(([x,y])=>{
        const px=ctx.getImageData(x,y,128,40).data;
        let sum=0;
        for(let i=0;i<px.length;i+=4) sum+=.213*px[i]+.715*px[i+1]+.072*px[i+2];
        return sum/(px.length/4);
      });
    },png.toString('base64'));
  }
  await page.waitForTimeout(650);
  const before=await brightness();
  assert.ok(before[0]>25 && before[1]>25,'expected a visible glow');
  await page.evaluate(()=>{
    const root=document.getElementById('root'),query=root.querySelectorAll;
    window.scans=0;
    root.querySelectorAll=function(s){if(s==='[data-composer-surface-variant]') window.scans++;return query.call(this,s)};
    const scroller=document.querySelector('[data-app-action-timeline-scroll]');
    function move(){scroller.scrollTop+=5;window.scrollFrame=requestAnimationFrame(move)}
    move();
  });
  await page.waitForSelector('[data-cp-scrolling]',{state:'attached',timeout:1700});
  const during=await brightness();
  await page.evaluate(()=>cancelAnimationFrame(window.scrollFrame));
  await page.waitForSelector('[data-cp-scrolling]',{state:'detached',timeout:1700});
  const after=await brightness();
  for(const sample of [during,after]) {
    assert.ok(sample.every((v,i)=>Math.abs(v-before[i])<3),JSON.stringify({before,during,after}));
  }
  assert.equal(await page.evaluate(()=>window.scans),0);
});

test('intermediate composer heights do not encode new lens maps and returning to a cached size reuses it',async t=>{
  const page=await fixture(t,{intensity:0});
  await page.evaluate(()=>{
    const src=HTMLCanvasElement.prototype.toDataURL;window.encodes=0;
    HTMLCanvasElement.prototype.toDataURL=function(...args){window.encodes++;return src.apply(this,args)};
  });
  const size=h=>page.locator('[data-composer-surface-variant]').evaluate((el,h)=>el.style.minHeight=h+'px',h);
  for(const h of [113,127,154,170]){await size(h);await page.waitForTimeout(40)}
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(()=>window.encodes),1);
  await size(98);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>window.encodes),1);
});

test('native picker changes height once without stacking transitions and particle loops',async t=>{
  const page=await controls(t);
  const result=await page.evaluate(()=>{
    const menu=document.querySelector('#models [data-model-picker-view]'), layer=menu.querySelector('[data-active]');
    menu.dataset.transitionsReady='true';
    menu.style.transition='height .32s ease';
    layer.style.transition='opacity .18s ease,translate .32s ease';
    const slider=menu.querySelector('[data-model-picker-power-slider]');
    slider.innerHTML+='<div class="FastTrackParticles-test"><i class="FastTrackParticlePath-test" style="animation:cp-blink 2s infinite"></i></div>';
    const find=node=>getComputedStyle(node);
    return [find(menu).transitionDuration,find(layer).transitionDuration,find(slider.querySelector('i')).animationName,
      find(layer.firstElementChild).animationName];
  });
  assert.deepEqual(result,['0s','0s','none','cp-choice-in']);
  // Chromium expands a nested :has() parent into each selector below it.
  // Verify the real stylesheet's structure instead of asserting a machine-
  // specific frame time. A portal condition must stay on the surface alone.
  const nested=await page.evaluate(()=>[...document.getElementById('codex-prism-styles').sheet.cssRules]
    .filter(r=>r.selectorText?.includes('[role="menu"]:has(') && r.cssRules.length)
    .map(r=>r.cssRules.length));
  assert.deepEqual(nested,[]);
});

test('an empty composer aligns the caret with the first line on either side of a suggestion',async t=>{
  const page=await editor(t);
  await page.addStyleTag({content:`
    .ProseMirror{font:14px/20px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    .ProseMirror p.placeholder{position:relative;display:flow-root}
    .placeholder::before{content:attr(data-placeholder);position:absolute;inset:0;white-space:nowrap}
    .placeholder:has([data-cumberbatch])::before{content:none}
    .ProseMirror [data-cumberbatch]{float:inline-start;width:100%;margin-inline-end:-100%}
    .cumberbatch-content>p:last-child{display:inline}
  `});
  const ed=page.locator('.ProseMirror');
  const snap=async()=>{
    await caret(page);
    return ed.evaluate(el=>{
      const row=el.firstElementChild, area=row.getBoundingClientRect();
      const mark=el.parentElement.querySelector('[data-codex-prism-caret-visible]')?.getBoundingClientRect();
      const hint=row.querySelector('[data-cumberbatch]');
      const css=hint?getComputedStyle(hint):getComputedStyle(row,'::before');
      return {x:mark?.left-area.left,y:mark?.top-area.top,h:mark?.height,gap:parseFloat(css.paddingInlineStart),
        height:el.parentElement.scrollHeight,offset:getSelection().anchorOffset};
    });
  };
  const hint=async(offset,tall=false)=>{
    await ed.evaluate((el,{offset,tall})=>{
      el.innerHTML='<p class="placeholder" data-empty-paragraph="true" data-placeholder="输入消息"><br></p>';
      const row=el.firstElementChild;
      if(offset!==null){
        const ghost=document.createElement('span');
        ghost.setAttribute('contenteditable','false');
        ghost.setAttribute('data-cumberbatch','');
        ghost.innerHTML='<span class="cumberbatch-content"><p>试试另一种配色</p></span>';
        if(tall)ghost.style.height='40px';
        row.prepend(ghost);
      }
      getSelection().collapse(row,offset??0);
      el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'deleteContentBackward'}));
    },{offset,tall});
    return snap();
  };
  for(const [offset,tall] of [[0,false],[1,false],[0,true],[null,false]]){
    const pos=await hint(offset,tall);
    assert.ok(pos.x===0 && pos.y===3 && pos.h===14 && pos.height===40,JSON.stringify(pos));
    assert.equal(pos.offset,offset??0);
    assert.ok(pos.gap>=2 && pos.gap<=4,JSON.stringify(pos));
  }
  // During IME composition the placeholder attributes may survive a commit.
  await ed.evaluate(el=>{
    const row=el.firstElementChild;
    row.textContent='中文';
    getSelection().collapse(row.firstChild,2);
    el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertCompositionText'}));
  });
  await page.waitForTimeout(190);
  const typed=await snap();
  assert.ok(typed.x>20 && Math.abs(typed.y-3)<=1,JSON.stringify(typed));
  const cleared=await hint(0);
  assert.equal(cleared.x,0);
  assert.equal(cleared.y,3);
  await hint(null);
  const ime=await page.context().newCDPSession(page);
  await ime.send('Input.imeSetComposition',{text:'ni',selectionStart:2,selectionEnd:2});
  await page.waitForTimeout(185);
  const active=await snap();
  assert.ok(active.x>0 && active.h===14,JSON.stringify(active));
  await ime.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0});
  const cancelled=await snap();
  assert.equal(await ed.textContent(),'');
  assert.ok(cancelled.x===0 && cancelled.y===3 && cancelled.h===14,JSON.stringify(cancelled));
});

const workSettings={language:'zh-CN',darkPalette:'warm',accent:'amber',reduceCodexMotion:true,motionLevel:'ultra',
  mascot:{enabled:true,group:'solo',species:'dragon',taskReactions:false}};
const hostPatch=(page,extra)=>page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({...workSettings,...extra}));
async function taskStart(page) {
  await page.evaluate(()=>{
    const t=document.createElement('article');t.dataset.turnTranscript='';
    t.innerHTML='<div data-live-response-surface><span data-activity-text-slot>正在编辑</span></div>';
    document.querySelector('main').append(t);
    const button=document.createElement('button');
    button.setAttribute('aria-label','停止');document.querySelector('[data-composer-surface-variant]').append(button);
  });
}
const secondsInChip=page=>page.locator('.cp-status-clock').evaluate(n=>
  n.textContent.split(':').reduce((seconds,part)=>seconds*60+Number(part),0));
const untilTask=(page,phase)=>page.waitForSelector('#codex-prism-task-island[data-phase="'+phase+'"]',{timeout:3500});
async function runningTab(page,id,turn,caption,sidebar=true){
  await page.evaluate(({id,turn,caption,sidebar})=>{
    let main=document.querySelector('main');
    if(main.id && main.id!==id){
      const copy=main.cloneNode(true);
      copy.querySelector('[data-content-search-turn-key]').remove();
      copy.querySelector('button[aria-label="停止"]').remove();
      main.after(copy);
      main=copy;
    }
    main.id=id;
    for(const n of document.querySelectorAll('main')){
      n.hidden=n!==main;
      n.dataset.appShellActivePage=String(n===main);
    }
    if(sidebar)document.querySelector('aside').innerHTML='<div data-app-action-sidebar-thread-id="local:'+id+
      '" data-app-action-sidebar-thread-host-id="local" data-app-action-sidebar-thread-selected="true"></div>';
    const item=document.createElement('div');
    item.dataset.contentSearchTurnKey=turn;
    item.innerHTML='<article data-turn-transcript><div data-live-response-surface><span data-activity-text-slot></span></div></article>';
    item.querySelector('span').textContent=caption;
    main.append(item);
    main.querySelector('[data-composer-surface-variant]').insertAdjacentHTML('beforeend','<button aria-label="停止"></button>');
  },{id,turn,caption,sidebar});
}
const turnA='550e8400-e29b-41d4-a716-446655440001',turnB='550e8400-e29b-41d4-a716-446655440002';
const taskNotice=(page,threadId,id,seconds,method='turn/started')=>page.evaluate(({threadId,id,seconds,method})=>{
  window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
    data:{type:'mcp-notification',method,hostId:'local',params:{threadId,
      turn:{id,startedAtMs:Date.now()-seconds*1000}}}}));
},{threadId,id,seconds,method});
test('approval follows its own page through reuse, remount and wake without a Stop button',async t=>{
  const page=await fixture(t,{...workSettings,deepSleep:true});
  await taskNotice(page,'one',turnA,71);
  await runningTab(page,'one',turnA,'正在编辑');
  await untilTask(page,'editing');
  await page.evaluate(()=>{
    document.querySelector('article').dataset.approvalPending='true';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await untilTask(page,'approval');
  await page.evaluate(()=>{
    const a=document.getElementById('one'),b=a.cloneNode(true);
    b.id='two';b.querySelector('[data-content-search-turn-key]').remove();
    b.querySelector('[data-composer-surface-variant]').replaceWith(a.querySelector('[data-composer-surface-variant]'));
    a.hidden=true;a.dataset.appShellActivePage='false';a.after(b);
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:two';
  });
  await page.waitForSelector('#codex-prism-task-island',{state:'detached',timeout:1200});
  await page.evaluate(()=>{
    const a=document.getElementById('one'),b=document.getElementById('two');
    a.querySelector('[data-thread-scroll-footer]').append(b.querySelector('[data-composer-surface-variant]').cloneNode(true));
    b.remove();a.hidden=false;a.dataset.appShellActivePage='true';
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:one';
  });
  await untilTask(page,'approval');
  for(const hidden of [true,false])await page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  await untilTask(page,'approval');
  assert.ok(await secondsInChip(page)>=71);
});

test('a task starting mid-scroll sees newly inserted approval and failure before scroll settles',async t=>{
  const page=await fixture(t,{...workSettings,freezeOnScroll:false});
  await taskNotice(page,'A',turnA,45);
  await page.evaluate(key=>{
    const timeline=document.querySelector('[data-app-action-timeline-scroll]');
    const scroll=()=>timeline.dispatchEvent(new Event('scroll'));
    scroll();window.scrollLoop=setInterval(scroll,40);
    const item=document.createElement('div');
    item.dataset.contentSearchTurnKey=key;
    item.innerHTML='<article data-turn-transcript><div data-live-response-surface><span data-activity-text-slot>正在编辑</span></div></article>';
    timeline.append(item);
    document.querySelector('[data-composer-surface-variant]').insertAdjacentHTML('beforeend','<button aria-label="停止"></button>');
  },turnA);
  const whileScrolling=phase=>page.waitForFunction(phase=>document.querySelector('[data-cp-scrolling]') &&
    document.querySelector('#codex-prism-task-island')?.dataset.phase===phase,phase,{timeout:1700});
  await whileScrolling('editing');
  assert.ok(await secondsInChip(page)>=45);
  await page.locator('article').evaluate(n=>n.insertAdjacentHTML('beforeend','<div data-approval-pending="true"></div>'));
  await whileScrolling('approval');
  await page.evaluate(()=>{
    const t=document.querySelector('article');
    t.querySelector('[data-approval-pending]').remove();
    t.dataset.turnStatus='failed';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await whileScrolling('error');
  await page.evaluate(()=>clearInterval(window.scrollLoop));
  await page.waitForTimeout(550);
  assert.equal(await page.locator('#codex-prism-task-island').getAttribute('data-phase'),'error');
});

test('a question frees the usage row and hover details while reports keep arriving',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(2200);
  const cache=page.locator('.cp-usage-cache');
  const details=page.locator('#codex-prism-cache-details');
  await page.evaluate(()=>{
    const sibling=document.createElement('div');
    sibling.dataset.questionOpen='true';
    document.querySelector('[data-composer-placement]').after(sibling);
  });
  await page.evaluate(()=>report({cached:710}));
  await page.waitForSelector('.cp-usage-cache b:text-is("71%")');
  await cache.hover();
  await details.waitFor({state:'visible'});
  const settled=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    window.question=box.closest('[data-composer-placement]');
    window.question.dataset.questionOpen='true';
    document.querySelector('#ring').remove();
    document.querySelector('[data-selected-reasoning-effort]').remove();
  });
  await settled();
  assert.equal(await page.locator('.cp-usage').isVisible(),false);
  assert.equal(await details.count(),0);
  await page.evaluate(()=>report({cached:850}));
  await settled();
  assert.equal(await page.locator('.cp-usage').isVisible(),false);
  await page.evaluate(()=>question.removeAttribute('data-question-open'));
  await page.waitForSelector('.cp-usage-cache b:text-is("85%")');
  await page.evaluate(()=>question.dataset.questionOpen='');
  await settled();
  assert.equal(await cache.isVisible(),false);
  await page.evaluate(()=>question.dataset.questionOpen='false');
  await cache.waitFor({state:'visible'});
});

test('forked usage keeps its cache, speed baseline and context across a late parent report',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  const values=()=>page.locator('.cp-usage b').allTextContents();
  await page.evaluate(()=>{
    document.querySelector('#ring').remove();
    const key='33333333-1111-4111-8111-111111111111';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    const fork='22222222-1111-4111-8111-111111111111';
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:'+fork;
    let tick=0;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>tick});
    window.forkReport=(total,id=fork)=>{
      tick+=1000;
      report({id,key,total,cached:id===fork?740:810,contextWindow:1000,lastTotal:total});
    };
    forkReport(100);
    forkReport(160);
  });
  await page.waitForSelector('.cp-usage-speed b:text-is("60.0")');
  await page.evaluate(()=>forkReport(400,'11111111-1111-4111-8111-111111111111'));
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  assert.deepEqual(await values(),['74%','60.0','16%']);
  await page.evaluate(()=>forkReport(240));
  await page.waitForSelector('.cp-usage-context b:text-is("24%")');
  assert.deepEqual(await values(),['74%','40.0','24%']);
  // The same transcript node can survive a switch back to the parent.
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:11111111-1111-4111-8111-111111111111';
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("81%")');
  assert.deepEqual(await values(),['81%','—','40%']);
});

test('usage waits for a stable thread ID to match when a fork shares the visible turn',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>{
    const key='33333333-1111-4111-8111-111111111111';
    const parent='11111111-1111-4111-8111-111111111111';
    const fork='22222222-1111-4111-8111-111111111111';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    const row=document.querySelector('aside div');
    window.selectFork=()=>{row.dataset.appActionSidebarThreadId='local:'+fork;};
    row.dataset.appActionSidebarThreadId='local:'+parent;
    report({id:fork,key,cached:740});
  });
  // A fresh report can beat the sidebar. Keep it for the matching row only.
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  assert.equal(await page.locator('.cp-usage-cache b').innerText(),'—');
  await page.evaluate(()=>selectFork());
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")');
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:11111111-1111-4111-8111-111111111111';
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("—")',{state:'attached'});
});

test('Persistent usage survives wake with a local-prefixed durable row and stays separate from local usage',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(4000);
  await page.evaluate(()=>{
    const id='11111111-1111-4111-8111-111111111111',key='22222222-2222-4222-8222-222222222222';
    const row=document.querySelector('aside div');
    row.dataset.appActionSidebarThreadId='local:'+id;
    row.dataset.appActionSidebarThreadHostId='durable';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    let tick=1000;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>tick});
    report({id,key,hostId:'durable',cached:740,total:100});
    tick+=1000;
    report({id,key,hostId:'durable',cached:740,total:160});
    report({id,key,hostId:'local',cached:810,total:400});
  });
  const check=async()=>{
    await page.waitForSelector('.cp-usage-speed b:text-is("60.0")');
    assert.equal(await page.locator('.cp-usage-cache b').innerText(),'74%');
  };
  await check();
  for(const value of [true,false])await page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
    document.dispatchEvent(new Event('visibilitychange'));
  },value);
  await check();
  const select=host=>page.evaluate(h=>{document.querySelector('aside div').dataset.appActionSidebarThreadHostId=h;},host);
  await select('local');
  await page.waitForSelector('.cp-usage-cache b:text-is("81%")');
  await select('durable');
  await check();
});

test('shared usage cannot claim a remote selection or an ambiguous detached view',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(2500);
  const cache=page.locator('.cp-usage-cache b');
  const settled=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  await page.evaluate(()=>{
    const key='33333333-1111-4111-8111-111111111111';
    const parent='11111111-1111-4111-8111-111111111111';
    const fork='22222222-1111-4111-8111-111111111111';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    const row=document.querySelector('aside div');
    const hostId='ssh:example';
    row.dataset.appActionSidebarThreadHostId=hostId;
    row.dataset.appActionSidebarThreadId=hostId+':pending';
    report({id:parent,hostId:'local',key,cached:850});
    window.selectRemote=()=>{row.dataset.appActionSidebarThreadId=hostId+':'+fork;};
    window.sendShared=(fromParent)=>report({id:fromParent?parent:fork,hostId,key,cached:fromParent?810:740});
  });
  await settled();
  assert.equal(await cache.innerText(),'—');
  await page.evaluate(()=>{selectRemote();sendShared(true);});
  await settled();
  assert.equal(await cache.innerText(),'—');
  await page.evaluate(()=>sendShared(false));
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")');
  await page.evaluate(()=>{document.querySelector('aside').remove();sendShared(true);});
  await settled();
  assert.equal(await cache.innerText(),'—');
});

test('early usage for a shared new turn survives a missed start without replacing the old turn',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(2500);
  const cache=page.locator('.cp-usage-cache b');
  const settled=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  await page.evaluate(()=>{
    const first='44444444-1111-4111-8111-111111111111';
    const shared='33333333-1111-4111-8111-111111111111';
    const parent='11111111-1111-4111-8111-111111111111';
    const fork='22222222-1111-4111-8111-111111111111';
    const node=document.createElement('article');
    document.querySelector('main').append(node);
    const row=document.querySelector('aside div');
    window.visit=(old,other)=>{
      row.dataset.appActionSidebarThreadId='local:'+(other?parent:fork);
      node.dataset.contentSearchTurnKey=old?first:shared;
    };
    visit(true,false);report({id:fork,key:first,cached:610});
    visit(false,true);report({id:parent,key:shared,cached:810});
    report({id:fork,key:shared,cached:740});
  });
  await settled();assert.equal(await cache.innerText(),'81%');
  await page.evaluate(()=>visit(true,false));
  await settled();assert.equal(await cache.innerText(),'61%');
  await page.evaluate(()=>visit(false,false));
  await settled();assert.equal(await cache.innerText(),'74%');
});

test('usage rejects a background update while the selected row lags behind the visible turn',async t=>{
  const page=await usageFixture(t);
  const cache=page.locator('.cp-usage-cache b');
  await page.evaluate(key=>{
    const n=document.createElement('div');
    n.dataset.contentSearchTurnKey=key;
    n.innerHTML='<article data-turn-transcript></article>';
    document.querySelector('main').prepend(n);
    report({id:'two',key,cached:350});
  },turnB);
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b')?.textContent==='35%');
  await page.evaluate(key=>report({id:'one',key,cached:880}),turnA);
  await page.waitForTimeout(100);
  assert.equal(await cache.innerText(),'35%');
  await page.evaluate(()=>document.querySelector('aside div').dataset.appActionSidebarThreadId='local:two');
  await page.waitForTimeout(100);
  assert.equal(await cache.innerText(),'35%');
});

test('task clock binds the visible UUID before the sidebar catches up and accepts a late start without a sidebar',async t=>{
  const page=await fixture(t,workSettings);
  await taskNotice(page,'first',turnA,74);
  await taskNotice(page,'second',turnB,32);
  await runningTab(page,'first',turnA,'正在编辑');
  await untilTask(page,'editing');
  // Second page mounted, row still first.
  await runningTab(page,'second',turnB,'正在测试',false);
  await untilTask(page,'testing');
  assert.ok(Math.abs(await secondsInChip(page)-32)<5);
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:second';
    document.querySelector('#second article').dataset.changedFileCount='2';
  });
  await page.waitForTimeout(140);
  assert.ok(Math.abs(await secondsInChip(page)-32)<5);
  await page.evaluate(()=>{
    document.querySelector('aside').remove();
    document.querySelector('#second [data-content-search-turn-key]').dataset.contentSearchTurnKey='550e8400-e29b-41d4-a716-446655440003';
  });
  await page.waitForFunction(()=>document.querySelector('.cp-status-clock')?.textContent==='0:00',null,{timeout:2200});
  await taskNotice(page,'second','550e8400-e29b-41d4-a716-446655440003',56);
  assert.ok(await secondsInChip(page)>=56);
});

test('a host start supersedes an earlier UI estimate across windows without accepting a later estimate',async t=>{
  const open=await taskWindows(t);
  const a=await open('index'),b=await open('detached-window');
  await runningTab(a,'one',turnA,'正在编辑');
  await untilTask(a,'editing');
  await a.waitForTimeout(2200);
  assert.ok(await secondsInChip(a)>=2);
  await runningTab(b,'one',turnA,'正在编辑',false);
  await untilTask(b,'editing');
  await b.waitForFunction(()=>Number(document.querySelector('.cp-status-clock')?.textContent.split(':')[1])>=2,null,{timeout:2400});
  await taskNotice(a,'one',turnA,0);
  await b.waitForFunction(()=>document.querySelector('.cp-status-clock')?.textContent==='0:00',null,{timeout:1300});
  assert.ok(await secondsInChip(a)<2);
  // An event without a usable host time must not override the corrected start.
  await taskNotice(b,'one',turnA,8640000);
  await b.waitForTimeout(130);
  assert.ok(Math.abs(await secondsInChip(a)-await secondsInChip(b))<=1);
});

test('task clock protects a running turn through 65 background turns even without completion notifications',async t=>{
  const page=await fixture(t,workSettings);
  await taskNotice(page,'one',turnA,100);
  await runningTab(page,'one',turnA,'正在编辑');
  await untilTask(page,'editing');
  for(const completed of [true,false]){
    await page.evaluate(completed=>{
      for(let i=0;i<65;i++){
        const params={threadId:'background',turn:{id:'quick-'+completed+'-'+i}};
        for(const method of completed?['turn/started','turn/completed']:['turn/started']){
          window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
            data:{type:'mcp-notification',method,hostId:'local',params}}));
        }
      }
      const main=document.getElementById('one');
      main.replaceWith(main.cloneNode(true));
    },completed);
    await page.waitForTimeout(240);
    await untilTask(page,'editing');
    assert.ok(await secondsInChip(page)>=100,'background history evicted the active task');
  }
});

test('a late transcript keeps the pending thread time and an explicit failure beats a lingering Stop button',async t=>{
  const page=await fixture(t,workSettings);
  await taskNotice(page,'first',turnA,75);
  await taskNotice(page,'second',turnB,26);
  await page.evaluate(()=>{
    document.querySelector('aside').innerHTML='<div data-app-action-sidebar-thread-id="local:second" data-app-action-sidebar-thread-selected="true"></div>';
    document.querySelector('[data-composer-surface-variant]').insertAdjacentHTML('beforeend','<button aria-label="停止"></button>');
  });
  await untilTask(page,'working');
  assert.ok(Math.abs(await secondsInChip(page)-26)<5);
  await page.evaluate(key=>{
    const wrapper=document.createElement('div');
    wrapper.dataset.contentSearchTurnKey=key;
    wrapper.innerHTML='<article data-turn-transcript><div data-live-response-surface><span data-activity-text-slot>正在测试</span></div></article>';
    document.querySelector('main').append(wrapper);
  },turnB);
  await untilTask(page,'testing');
  await page.locator('article').evaluate(n=>n.dataset.turnStatus='failed');
  await untilTask(page,'error');
  await page.locator('article').evaluate(n=>n.dataset.changedFileCount='2');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('#codex-prism-task-island').getAttribute('data-phase'),'error');
  assert.ok(Math.abs(await secondsInChip(page)-26)<5);
});

test('lightweight switches retain the clock text and reuse one pet across cached pages',async t=>{
  const page=await fixture(t,{...workSettings,performanceMode:true});
  await runningTab(page,'first','turn-a','正在编辑');
  await untilTask(page,'editing');
  await page.evaluate(()=>{
    window.firstTick=document.querySelector('.cp-status-clock').firstChild;
    window.firstPet=document.querySelector('#codex-prism-mascot-host');
  });
  await page.waitForFunction(()=>document.querySelector('.cp-status-clock').textContent!=='0:00',null,{timeout:3000});
  assert.ok(await page.evaluate(()=>window.firstTick===document.querySelector('.cp-status-clock').firstChild));
  await page.evaluate(()=>{
    const a=document.querySelector('main'), b=a.cloneNode(true);
    b.id='second';
    b.querySelector('#codex-prism-mascot-host')?.remove();
    b.querySelector('[data-activity-text-slot]').textContent='正在测试';
    b.querySelector('[data-content-search-turn-key]').dataset.contentSearchTurnKey='turn-b';
    a.after(b); a.hidden=true; a.dataset.appShellActivePage='false';
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:second';
  });
  await untilTask(page,'testing');
  assert.ok(await page.evaluate(()=>!!window.firstPet && window.firstPet.closest('main')?.id==='second'));
  assert.equal(await page.locator('#codex-prism-mascot-host').count(),1);
});

test('lightweight scrolling defers recycled turns even with video freezing off',async t=>{
  const page=await fixture(t,{...workSettings,performanceMode:true,freezeOnScroll:false});
  const during=await page.evaluate(async()=>{
    const timeline=document.querySelector('[data-app-action-timeline-scroll]');
    const turn=document.createElement('article');
    turn.setAttribute('data-turn-transcript','');
    turn.innerHTML='<div data-user-message-bubble>Recycled</div>';
    const matches=turn.matches;
    let scans=0;
    turn.matches=function(selector){
      if(selector.includes('[data-composer-rail]'))scans++;
      return matches.call(this,selector);
    };
    timeline.dispatchEvent(new Event('scroll'));
    timeline.prepend(turn);
    await Promise.resolve();
    return [!!document.querySelector('[data-cp-scrolling]'),scans];
  });
  assert.deepEqual(during,[true,0]);
  await page.waitForSelector('[data-cp-scrolling]',{state:'detached',timeout:1800});
});

test('lightweight switches update the task and pet during continuous sidebar scrolling',async t=>{
  const page=await fixture(t,{...workSettings,performanceMode:true,freezeOnScroll:true});
  await runningTab(page,'first','turn-a','正在编辑');
  await untilTask(page,'editing');
  await page.evaluate(()=>{
    const a=document.querySelector('main'), b=a.cloneNode(true);
    b.id='second';
    b.querySelector('#codex-prism-mascot-host')?.remove();
    b.querySelector('[data-activity-text-slot]').textContent='正在测试';
    b.querySelector('[data-content-search-turn-key]').dataset.contentSearchTurnKey='turn-b';
    const nav=document.querySelector('aside');
    nav.setAttribute('data-app-action-sidebar-scroll','');
    a.after(b); a.hidden=true; a.dataset.appShellActivePage='false';
    nav.querySelector('div').dataset.appActionSidebarThreadId='local:second';
    const scroll=()=>nav.dispatchEvent(new WheelEvent('wheel',{deltaY:15,bubbles:true}));
    queueMicrotask(()=>{scroll();window.keepScrolling=setInterval(scroll,60);});
  });
  await untilTask(page,'testing');
  assert.equal(await page.locator('#second #codex-prism-mascot-host').count(),1);
  await page.evaluate(()=>clearInterval(window.keepScrolling));
});

test('task clock survives switching between running sessions and replacing the editor, resets on the next turn',async t=>{
  const page=await fixture(t,workSettings);
  await runningTab(page,'first','turn-a','正在编辑');
  await untilTask(page,'editing');
  await page.waitForTimeout(2150);
  const elapsed=await secondsInChip(page);
  assert.ok(elapsed>=2);
  await runningTab(page,'second','turn-b','正在测试');
  await untilTask(page,'testing');
  assert.ok(await secondsInChip(page)<elapsed);
  await page.waitForTimeout(1050);
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:first';
    for(const n of document.querySelectorAll('main')){
      n.hidden=n.id!=='first';n.dataset.appShellActivePage=String(!n.hidden);
    }
  });
  await untilTask(page,'editing');
  assert.ok(await secondsInChip(page)>=elapsed+1,'the first session lost its start');
  await page.locator('#first [data-composer-surface-variant]').evaluate(n=>n.replaceWith(n.cloneNode(true)));
  await page.waitForTimeout(260);
  assert.ok(await secondsInChip(page)>=elapsed+1);
  await page.locator('#first [data-content-search-turn-key]').evaluate(n=>n.dataset.contentSearchTurnKey='turn-c');
  await page.waitForTimeout(300);
  assert.ok(await secondsInChip(page)<elapsed,'new turn inherited the old clock');
});

async function taskWindows(t,markup=html,compile=compileRuntimeBundle){
  const ctx=await browser.newContext();
  t.after(()=>ctx.close());
  await ctx.route('**/*',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:markup}));
  const cfg={...workSettings,language:'zh-CN',outputTps:false,cacheHitRate:false,contextCapsule:false};
  const {script}=compile(cfg);
  const open=async name=>{
    const p=await ctx.newPage();
    await p.goto('https://prism.invalid/'+name+'.html');
    await p.evaluate(source=>{
      window.sent=[];
      const post=BroadcastChannel.prototype.postMessage;
      BroadcastChannel.prototype.postMessage=function(value){sent.push([this.name,value]);return post.call(this,value);};
      window.__codexPrismHostCall=()=>{};
      Function('location',source)({protocol:'app:',host:'-',pathname:location.pathname,search:''});
    },script);
    return p;
  };
  return open;
}
test('task clocks keep unowned short IDs inside their own view and window',async t=>{
  const open=await taskWindows(t);
  const a=await open('index'),b=await open('detached-window');
  await runningTab(a,'one','turn-1','正在编辑',false);
  await untilTask(a,'editing');
  await a.waitForTimeout(1410);
  await runningTab(b,'two','turn-1','正在测试',false);
  await untilTask(b,'testing');
  await b.waitForTimeout(230);
  assert.equal(await secondsInChip(b),0);
  assert.equal(await a.evaluate(()=>sent.length),0);
  await runningTab(a,'two','turn-1','正在测试',false);
  await untilTask(a,'testing');
  assert.equal(await secondsInChip(a),0);
});
test('task clocks synchronize late windows without sharing unrelated turns, persisting IDs or relying on the usage capsule',async t=>{
  const open=await taskWindows(t);
  const a=await open('index');
  const id='private-thread',key='10000001-0102-4000-8000-000000000003';
  await a.evaluate(({id,key})=>{
    window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
      data:{type:'mcp-notification',hostId:'local',method:'turn/started',
        params:{threadId:id,turn:{id:key,startedAt:Math.floor(Date.now()/1000)-12}}}}));
  },{id,key});
  await runningTab(a,id,key,'正在编辑');
  await untilTask(a,'editing');
  assert.ok(await secondsInChip(a)>=12);
  const b=await open('detached-window');
  await runningTab(b,id,key,'正在编辑',false);
  await untilTask(b,'editing');
  await b.waitForFunction(()=>Number(document.querySelector('.cp-status-clock')?.textContent.split(':')[1])>=12,null,{timeout:3000});
  assert.ok(Math.abs(await secondsInChip(a)-await secondsInChip(b))<=1);
  // Neither the source nor its sidebar-free peer may pass A's time to C.
  const c=await open('index');
  await runningTab(c,'another-thread',key,'正在测试');
  await untilTask(c,'testing');
  await c.waitForTimeout(320);
  assert.ok(await secondsInChip(c)<5);
  for(const p of [a,b,c]){
    const sample=await p.evaluate(()=>({messages:sent,stored:[{...localStorage},{...sessionStorage}]}));
    assert.ok(sample.messages.length>0 && sample.messages.length<10);
    assert.doesNotMatch(JSON.stringify(sample),/private-thread|another-thread|10000001-0102/);
    await p.evaluate(()=>window.__codexPrismDispose());
  }
});

test('task clock ignores foreign starts and restores after sleep without a window channel',async t=>{
  const page=await fixture(t,{...workSettings,deepSleep:true});
  await page.evaluate(()=>{
    Object.defineProperty(window,'BroadcastChannel',{value:undefined});
    const notify=(origin,id,age)=>window.dispatchEvent(new MessageEvent('message',{source:window,origin,
      data:{type:'mcp-notification',method:'turn/started',params:{threadId:'sleep',
        turn:{id,startedAtMs:Date.now()-age}}}}));
    notify('https://wrong.invalid','turn-1',60000);
    notify(location.origin,'turn-1',8000);
  });
  await runningTab(page,'sleep','turn-1','正在编辑');
  await untilTask(page,'editing');
  const before=await secondsInChip(page);
  assert.ok(before>=8 && before<60);
  const hide=value=>page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
    document.dispatchEvent(new Event('visibilitychange'));
  },value);
  await hide(true);
  assert.equal(await page.locator('.cp-status-clock').count(),0);
  await page.locator('#sleep').evaluate(n=>n.replaceWith(n.cloneNode(true)));
  await page.waitForTimeout(1100);
  await hide(false);
  await untilTask(page,'editing');
  assert.ok(await secondsInChip(page)>=before+1);
});

test('task status responds to approval and failure while scrolling continuously',async t=>{
  const page=await fixture(t,workSettings);
  await taskStart(page);
  await untilTask(page,'editing');
  await page.evaluate(()=>{
    const scroll=()=>document.querySelector('[data-app-action-timeline-scroll]').dispatchEvent(new Event('scroll'));
    window.rolling=setInterval(scroll,40);
    scroll();
    document.querySelector('article').dataset.approvalPending='true';
  });
  const duringScroll=phase=>page.waitForFunction(p=>!!document.querySelector('[data-cp-scrolling]') &&
    document.querySelector('#codex-prism-task-island')?.dataset.phase===p,phase,{timeout:1500});
  await duringScroll('approval');
  await page.evaluate(()=>{
    const turn=document.querySelector('article');
    turn.dataset.approvalPending='false';turn.dataset.turnStatus='failed';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await duringScroll('error');
  await page.evaluate(()=>clearInterval(window.rolling));
  await page.waitForSelector('[data-cp-scrolling]',{state:'detached'});
  assert.equal(await page.locator('#codex-prism-task-island').getAttribute('data-phase'),'error');
});

test('a visible task stays animated on blur while reduced motion and hidden windows stay quiet',async t=>{
  const page=await fixture(t,{...workSettings,blurSaver:true});
  await taskStart(page);
  await untilTask(page,'editing');
  await page.evaluate(()=>{
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false});
    window.dispatchEvent(new Event('blur'));
  });
  assert.equal(await page.locator('html').getAttribute('data-codex-prism-win-blur'),'1');
  const bar=page.locator('.cp-status-glyph i').first();
  assert.equal(await bar.evaluate(n=>getComputedStyle(n).animationPlayState),'running');
  const time=()=>bar.evaluate(n=>n.getAnimations()[0]?.currentTime);
  const first=await time();
  await page.waitForTimeout(260);
  assert.ok(await time()>first);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('#codex-prism-task-island[data-still]');
  assert.equal(await bar.evaluate(n=>n.getAnimations().length),0);
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await page.locator('#codex-prism-task-island').count(),0);
});

test('task status settles after a scroll even when the window loses focus before the last frame',async t=>{
  const page=await fixture(t,{...workSettings,blurSaver:true,freezeOnScroll:false});
  const chip=page.locator('#codex-prism-task-island');
  await taskStart(page);
  await page.waitForSelector('#codex-prism-task-island[data-phase=editing]');
  await page.evaluate(()=>{
    document.querySelector('[data-app-action-timeline-scroll]').dispatchEvent(new Event('scroll'));
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false});
    window.dispatchEvent(new Event('blur'));
    document.querySelector('article').dataset.turnStatus='completed';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await page.waitForSelector('[data-cp-scrolling]',{state:'detached',timeout:1800});
  await page.waitForSelector('#codex-prism-task-island[data-phase=done]',{timeout:1600});
  assert.equal(await page.locator('html').getAttribute('data-codex-prism-win-blur'),'1');
  assert.equal(await page.locator('.cp-task-flow').count(),0,'blur saver must keep the decorative sweep off');
  const clock=chip.locator('.cp-status-clock');
  const end=await clock.textContent();
  await page.waitForTimeout(1050);
  assert.equal(await clock.textContent(),end);
  await chip.waitFor({state:'detached',timeout:2500});
});

test('hidden task details skip caption scans and still track completion',async t=>{
  const hidden={...workSettings,taskIsland:false,petWorkbench:true,mascot:{enabled:false}};
  const page=await fixture(t,hidden);
  await taskStart(page);
  await page.waitForSelector('.cp-task-flow',{state:'attached',timeout:2200});
  const counts=await page.evaluate(async()=>{
    const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await settle();
    const root=document.getElementById('root'), turn=root.querySelector('[data-turn-transcript]');
    const slot=turn.querySelector('[data-activity-text-slot]');
    let scans=0,details=0;
    const find=root.querySelectorAll, query=turn.querySelectorAll;
    root.querySelectorAll=function(s){if(s==='[data-composer-surface-variant]')scans++;return find.call(this,s)};
    turn.querySelectorAll=function(s){details++;return query.call(this,s)};
    try {
      slot.firstChild.data='Running command';await settle();
      slot.textContent='正在测试';await settle();
      turn.dataset.changedFileCount='6';
      turn.insertAdjacentHTML('beforeend','<span data-turn-summary-slot aria-label="Changed 6 files"></span>');
      await settle();
      return {scans,details};
    } finally { root.querySelectorAll=find;turn.querySelectorAll=query; }
  });
  assert.deepEqual(counts,{scans:0,details:0});
  await hostPatch(page,{...hidden,taskIsland:true});
  await untilTask(page,'testing');
  assert.match(await page.locator('#codex-prism-task-island').innerText(),/6 个文件/);
  await hostPatch(page,hidden);
  await page.evaluate(()=>{
    document.querySelector('article').dataset.turnStatus='completed';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await page.waitForSelector('.cp-task-flow[data-finish=true]',{state:'attached',timeout:2200});
});

test('the island, a single perimeter sweep and workbench use live evidence and separate switches',async t=>{
  const page=await fixture(t,workSettings);
  await taskStart(page);
  const island=page.locator('#codex-prism-task-island'),pet=page.locator('#codex-prism-mascot-host');
  await page.waitForSelector('.cp-task-flow',{state:'attached',timeout:2200});
  await page.waitForSelector('[data-workbench="editing"]',{state:'attached',timeout:2200});
  assert.equal(await island.getAttribute('data-phase'),'editing');
  assert.equal(await island.evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  assert.doesNotMatch(await island.innerText(),/文件|通过/);
  assert.equal(await pet.getAttribute('data-task'),'idle');
  await hostPatch(page,{taskFlow:false});
  assert.equal(await page.locator('.cp-task-flow').count(),0);
  await page.evaluate(()=>{
    const t=document.querySelector('article');
    t.dataset.testStatus='running';t.dataset.changedFileCount='3';
  });
  await page.waitForSelector('[data-workbench="testing"]',{timeout:1800});
  assert.match(await island.innerText(),/3 个文件/);
  await hostPatch(page,{taskIsland:false});
  assert.equal(await island.count(),0);
  assert.equal(await pet.getAttribute('data-workbench'),'testing');
  await hostPatch(page,{petWorkbench:false});
  assert.equal(await pet.getAttribute('data-workbench'),null);
  assert.equal(await island.getAttribute('data-phase'),'testing');
  await hostPatch(page,{});
  await page.locator('article').evaluate(n=>n.dataset.approvalPending='true');
  await page.waitForSelector('[data-workbench="approval"]',{timeout:1800});
  await page.evaluate(()=>{
    const t=document.querySelector('article');
    t.dataset.approvalPending='false';t.dataset.testStatus='passed';t.dataset.turnStatus='completed';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await page.waitForSelector('.cp-task-flow[data-finish=true]',{state:'attached',timeout:1800});
  assert.equal(await island.getAttribute('data-phase'),'done');
  assert.match(await island.innerText(),/测试通过/);
  await page.waitForSelector('#codex-prism-task-island',{state:'detached',timeout:3600});
  assert.equal(await page.locator('.cp-task-flow').count(),0);
});
test('Pets stand above the active composer rail as steering messages wrap and collapse',async t=>{
  const page=await fixture(t,{motionLevel:'off',mascot:{enabled:true,group:'pair',size:'sm'}});
  page.setDefaultTimeout(3000);
  const stage=page.locator('#codex-prism-mascot-host');
  await stage.waitFor();
  await page.evaluate(()=>{
    const host=document.querySelector('#codex-prism-mascot-host');
    window.originalStage=host;
    const anchor=host.parentElement;
    const root=anchor.parentElement;
    root.dataset.codexComposerRoot='';
    root.style.zoom='1.25';
    anchor.insertAdjacentHTML('beforebegin','<div data-composer-rail data-composer-rail-placement="above" style="margin-bottom:-6px"><div data-composer-rail-item style="height:42px">Steer</div></div>');
  });
  const rail=page.locator('[data-composer-rail]');
  const clear=()=>page.waitForFunction(()=>{
    const pets=document.getElementById('codex-prism-mascot-host').getBoundingClientRect();
    const area=document.querySelector('[data-composer-rail]').getBoundingClientRect();
    return area.top-pets.bottom>=2 && area.top-pets.bottom<12;
  });
  await clear();
  assert.equal(await stage.locator('[data-mascot-id]').count(),2);
  await rail.locator('[data-composer-rail-item]').evaluate(n=>n.style.height='112px');
  await clear();
  await rail.locator('[data-composer-rail-item]').evaluate(n=>n.style.height='32px');
  await clear();
  const home=()=>page.waitForFunction(()=>getComputedStyle(originalStage).top==='-75px');
  await rail.evaluate(n=>n.dataset.composerRailPlacement='below');
  await home();
  await rail.evaluate(n=>n.dataset.composerRailPlacement='above');
  await clear();
  await rail.evaluate(n=>{
    n.dataset.composerRailPlacement='below';
    n.parentElement.append(n);
  });
  await home();
  await rail.evaluate(n=>{
    n.dataset.composerRailPlacement='above';
    n.parentElement.prepend(n);
  });
  await clear();
  await rail.evaluate(n=>n.remove());
  await home();
  assert.ok(await stage.evaluate(n=>n===originalStage));
});

async function steeringFixture(t){
  const page=await fixture(t,workSettings);
  page.setDefaultTimeout(3000);
  await runningTab(page,'local',turnA,'Working');
  await untilTask(page,'working');
  await page.evaluate(()=>{
    const turn=document.querySelector('[data-turn-transcript]');
    const surface=document.querySelector('[data-composer-surface-variant]').getBoundingClientRect();
    turn.style.cssText='position:fixed;right:'+(innerWidth-surface.right)+'px;bottom:'+(innerHeight-surface.top+7)+'px;width:300px';
    turn.insertAdjacentHTML('beforeend','<div data-user-message-bubble style="height:48px">Steer</div>');
  });
  const check=()=>page.waitForFunction(()=>{
    const stage=document.getElementById('codex-prism-mascot-host').getBoundingClientRect();
    const bubble=[...document.querySelectorAll('[data-user-message-bubble]')].at(-1).getBoundingClientRect();
    return bubble.top-stage.bottom>=2 && bubble.top-stage.bottom<12;
  });
  await check();
  await page.locator('[data-user-message-bubble]').evaluate(n=>n.style.height='128px');
  await check();
  const home=()=>page.waitForFunction(()=>{
    const style=getComputedStyle(document.getElementById('codex-prism-mascot-host'));
    return style.visibility==='visible' && style.top==='-75px';
  });
  return {page,check,home};
}

test('Pets clear a steering bubble at the foot of the live turn and return once it moves away',async t=>{
  const {page,home}=await steeringFixture(t);
  await page.locator('article').evaluate(n=>n.insertAdjacentHTML('beforeend','<div style="height:110px">Reply</div>'));
  await home();
});

test('Pets yield when a steering bubble leaves no room and return when it shrinks',async t=>{
  const {page,check}=await steeringFixture(t);
  const stage=page.locator('#codex-prism-mascot-host');
  const bubble=page.locator('[data-user-message-bubble]');
  const editor=page.locator('[data-composer-surface-variant]');
  const before=await editor.boundingBox();
  await bubble.evaluate(n=>n.style.height='1150px');
  await stage.waitFor({state:'hidden'});
  assert.equal(await stage.count(),1);
  assert.deepEqual(await editor.boundingBox(),before);
  await bubble.evaluate(n=>n.style.height='128px');
  await stage.waitFor({state:'visible'});
  await check();
});

test('Pets return home when a steering turn moves without resizing',async t=>{
  const {page,check,home}=await steeringFixture(t);
  const turn=page.locator('[data-turn-transcript]');
  await turn.evaluate(n=>n.style.transform='translateY(-180px)');
  await home();
  await turn.evaluate(n=>n.style.transform='');
  await check();
});

test('Streaming activity reuses the steering bubble until a newer message arrives',async t=>{
  const {page,check}=await steeringFixture(t);
  const counts=await page.evaluate(async()=>{
    const turn=document.querySelector('[data-turn-transcript]');
    const slot=turn.querySelector('[data-activity-text-slot]');
    const bubble=turn.querySelector('[data-user-message-bubble]');
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    await frame();await frame();
    const query=turn.querySelectorAll,rect=bubble.getBoundingClientRect;
    let scans=0,reads=0;
    turn.querySelectorAll=function(selector){
      if(selector==='[data-user-message-bubble]')scans++;
      return query.call(this,selector);
    };
    bubble.getBoundingClientRect=function(){reads++;return rect.call(this);};
    for(let i=0;i<10;i++){
      slot.textContent='Working '+i;
      await frame();await frame();
    }
    return {scans,reads};
  });
  assert.deepEqual(counts,{scans:0,reads:0});
  const turn=page.locator('[data-turn-transcript]');
  await turn.evaluate(n=>n.insertAdjacentHTML('beforeend','<div data-user-message-bubble style="height:80px">Next</div>'));
  await check();
  await turn.evaluate(n=>n.lastElementChild.remove());
  await check();
});

test('draft controls keep the current task running until its final response',async t=>{
  const page=await fixture(t,workSettings);
  const island=page.locator('#codex-prism-task-island');
  const editing=page.locator('[data-workbench="editing"]');
  const editor=page.locator('[data-composer-surface-variant]');
  await taskStart(page);
  await editing.waitFor();
  await editor.evaluate(el=>{
    el.querySelector('.ProseMirror').textContent='Next draft';
    el.querySelector('button[aria-label="停止"]').outerHTML='<button aria-label="Steer"></button>';
  });
  // Wait past the grace period for a Stop control that disappeared.
  await page.waitForTimeout(1300);
  assert.equal(await editing.count(),1);
  assert.equal(await island.getAttribute('data-phase'),'editing');
  await editor.getByRole('button',{name:'Steer'}).evaluate(el=>el.setAttribute('aria-label','Queue'));
  await page.locator('article').evaluate(el=>el.dataset.turnStatus='completed');
  await page.waitForSelector('#codex-prism-task-island[data-phase="done"]',{timeout:1800});
  assert.equal(await page.getByRole('button',{name:'Queue'}).count(),1);
});

test('a reused button starts a task during auto-scroll, but a draft alone stays idle',async t=>{
  const page=await fixture(t,workSettings);
  await page.evaluate(()=>{
    const timeline=document.querySelector('[data-app-action-timeline-scroll]');
    const editor=document.querySelector('[data-composer-surface-variant]');
    editor.insertAdjacentHTML('beforeend','<button id="reuse" aria-label="Queue"></button>');
    timeline.insertAdjacentHTML('beforeend','<article data-turn-transcript><span data-activity-text-slot>正在编辑</span></article>');
    window.prismTestScroll=setInterval(()=>timeline.dispatchEvent(new Event('scroll')),25);
  });
  try {
    await page.waitForSelector('[data-cp-scrolling]',{state:'attached',timeout:1800});
    await page.waitForTimeout(190);
    assert.equal(await page.locator('#codex-prism-task-island').count(),0);
    await page.locator('#reuse').evaluate(el=>el.setAttribute('aria-label','Stop'));
    await untilTask(page,'editing');
    await page.locator('#reuse').evaluate(el=>el.setAttribute('aria-label','排队'));
    await page.waitForTimeout(1400);
    assert.equal(await page.locator('#codex-prism-task-island[data-phase="editing"]').count(),1);
    await page.locator('article').evaluate(el=>el.dataset.turnStatus='failed');
    await untilTask(page,'error');
    assert.equal(await page.locator('[data-cp-scrolling]').count(),1);
  } finally {
    await page.evaluate(()=>clearInterval(window.prismTestScroll));
  }
});

test('a draft returning to Send during continuous scroll releases an unconfirmed task',async t=>{
  const page=await fixture(t,{...workSettings,freezeOnScroll:false});
  await page.evaluate(()=>{
    const timeline=document.querySelector('[data-app-action-timeline-scroll]');
    const scroll=()=>timeline.dispatchEvent(new Event('scroll'));
    scroll();window.prismTestScroll=setInterval(scroll,35);
    timeline.insertAdjacentHTML('beforeend','<article data-turn-transcript><span data-activity-text-slot>正在编辑</span></article>');
    const editor=document.querySelector('[data-composer-surface-variant]');
    editor.insertAdjacentHTML('beforeend','<button id="reuse" aria-label="Stop"></button>');
  });
  try {
    await untilTask(page,'editing');
    const relabel=label=>page.locator('#reuse').evaluate((el,value)=>el.setAttribute('aria-label',value),label);
    await relabel('Queue');
    await page.waitForTimeout(250);
    await relabel('Send');
    await page.waitForSelector('#codex-prism-task-island',{state:'detached',timeout:2500});
    assert.equal(await page.locator('[data-cp-scrolling]').count(),1);
    assert.equal(await page.locator('.cp-task-flow').count(),0);
  } finally {
    await page.evaluate(()=>clearInterval(window.prismTestScroll));
  }
});

test('cancelling a turn takes priority over an active draft',async t=>{
  const page=await fixture(t,workSettings);
  await taskStart(page);await untilTask(page,'editing');
  await page.locator('button[aria-label="停止"]').evaluate(el=>el.setAttribute('aria-label','引導'));
  await page.waitForTimeout(1300);
  assert.equal(await page.locator('#codex-prism-task-island[data-phase="editing"]').count(),1);
  await page.locator('article').evaluate(el=>el.dataset.turnStatus='cancelled');
  await untilTask(page,'stopped');
  assert.equal(await page.locator('.cp-task-flow').count(),0);
});

test('manual stop and reduced motion never trigger a success sweep',async t=>{
  const page=await fixture(t,workSettings);
  await page.emulateMedia({reducedMotion:'reduce'});
  await taskStart(page);
  await page.waitForSelector('#codex-prism-task-island[data-still]',{timeout:1800});
  assert.equal(await page.locator('.cp-task-flow,[data-workbench]').count(),0);
  await page.evaluate(()=>{
    const stop=document.querySelector('button[aria-label="停止"]');
    stop.click();stop.remove();
    document.querySelector('article').dataset.turnStatus='completed';
  });
  await page.waitForSelector('#codex-prism-task-island[data-phase="stopped"]',{timeout:1800});
  assert.equal(await page.locator('.cp-task-flow').count(),0);
});

test('the dock persists each motion switch and previews stay local',async t=>{
  const page=await fixture(t,workSettings);
  await page.evaluate(()=>{
    window.requests=[];window.__codexPrismHostCall=s=>window.requests.push(JSON.parse(s));
    window.sends=0;document.querySelector('main').addEventListener('click',()=>window.sends++);
  });
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=motion]').click({timeout:2400});
  const controls=page.locator('[data-setting]');
  assert.deepEqual((await controls.evaluateAll(list=>list.map(b=>b.dataset.setting))).sort(),
    ['adaptiveFps','highRefresh','longChat','deepSleep','taskFlow','taskIsland','petWorkbench','blurSaver','inputPriority','onDemand','smartVideo','freezeOnScroll'].sort());
  for(const key of await controls.evaluateAll(list=>list.map(b=>b.dataset.setting))){
    const control=page.locator('[data-setting="'+key+'"]');
    await control.click({timeout:2000});
    assert.equal(await control.getAttribute('aria-checked'),'false');
    assert.deepEqual(await page.evaluate(()=>window.requests.at(-1)),{type:'patchConfig',patch:{[key]:false}});
    await control.click({timeout:2000});
    assert.equal(await control.getAttribute('aria-checked'),'true');
  }
  await page.locator('[data-activity=testing]').click();
  await page.waitForSelector('#codex-prism-task-island[data-phase=testing]',{timeout:1800});
  assert.match(await page.locator('#codex-prism-task-island').innerText(),/预览/);
  assert.equal(await page.evaluate(()=>window.sends),0);
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('.cp-task-flow,#codex-prism-task-island,#codex-prism-mascot-host').count(),0);
});

test('waking a window places pets at home on the first painted frame',async t=>{
  const page=await fixture(t,{motionLevel:'smooth',deepSleep:true,mascot:{enabled:true,group:'pair'}});
  await page.waitForSelector('[data-mascot-id]');
  await page.waitForTimeout(400);
  const samples=await page.evaluate(async()=>{
    const positions=()=>[...document.querySelectorAll('[data-mascot-id]')].map(n=>Math.round(n.getBoundingClientRect().x));
    const frames=[positions()];
    for(const value of [true,false]){
      Object.defineProperty(document,'hidden',{configurable:true,value});
      document.dispatchEvent(new Event('visibilitychange'));
    }
    for(let i=0;i<5;i++){
      await new Promise(requestAnimationFrame);
      frames.push(positions());
    }
    return frames;
  });
  assert.equal(samples[0].length,2);
  assert.ok(samples.every(frame=>frame.length===2 && frame.every((x,i)=>Math.abs(x-samples[0][i])<12)),JSON.stringify(samples));
});

test('sidebar traversal does not measure pets or light the composer on every pointer move',async t=>{
  const list='<div data-sidebar-navigation-root style="height:280px;overflow:auto">'+
    '<div class="sidebar-item" data-app-action-sidebar-thread-row><button>Thread</button></div>'.repeat(160)+'</div>';
  const page=await fixture(t,{...workSettings,reduceCodexMotion:false},html.replace('</aside>',list+'</aside>'));
  await page.waitForSelector('[data-mascot-id]');
  await page.waitForSelector('.cp-glass-light',{state:'attached'});
  const result=await page.evaluate(async()=>{
    const nav=document.querySelector('[data-sidebar-navigation-root]'),pet=document.getElementById('codex-prism-mascot-host');
    const box=document.querySelector('[data-composer-surface-variant]');
    const rect=pet.getBoundingClientRect.bind(pet);
    let reads=0;
    pet.getBoundingClientRect=()=>{reads++;return rect()};
    const frame=()=>new Promise(requestAnimationFrame);
    const pos=box.getBoundingClientRect();
    const move=(n,x,y)=>n.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,bubbles:true,pointerType:'mouse'}));
    move(box,pos.x+40,pos.y+20);await frame();await frame();
    const lit=()=>!!box.querySelector('.cp-glass-light').style.getPropertyValue('--cp-hot');
    const wasLit=lit();
    reads=0;
    for(let i=0;i<120;i++){
      move(nav.children[i].firstChild,30,100);
      if(i%20===0){nav.scrollTop+=32;await frame();}
    }
    await frame();await frame();
    return {reads,wasLit,lit:lit(),scrolled:nav.scrollTop};
  });
  assert.equal(result.reads,0,JSON.stringify(result));
  assert.ok(result.wasLit&&!result.lit&&result.scrolled>0,JSON.stringify(result));
});

test('wheel bursts share one quiet period across navigation and transcript without toggling the lens or video',async t=>{
  const {page}=await playingPaper(t,{...workSettings,freezeOnScroll:true,onDemand:true});
  const stats=await page.evaluate(async()=>{
    const nav=document.querySelector('aside'), rail=document.querySelector('[data-app-action-timeline-scroll]');
    const video=document.querySelector('video'), box=document.querySelector('[data-composer-surface-variant]');
    const pet=document.getElementById('codex-prism-mascot-host');
    nav.setAttribute('data-app-action-sidebar-scroll','');
    const wheel=(el,ctrlKey=false)=>el.dispatchEvent(new WheelEvent('wheel',{deltaY:70,ctrlKey,bubbles:true,cancelable:true}));
    const scroll=el=>el.dispatchEvent(new Event('scroll'));
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const events={pause:0,play:0,lens:0,reads:0};
    for(const type of ['pause','play'])video.addEventListener(type,()=>events[type]++);
    const observer=new MutationObserver(entries=>events.lens+=entries.length);
    observer.observe(box,{attributes:true,attributeFilter:['data-cp-scrolling']});
    wheel(box);wheel(rail,true);
    const excluded=!video.paused;
    const native=wheel(nav);
    const navOnly=video.paused&&!box.hasAttribute('data-cp-scrolling');
    scroll(nav);
    const rect=pet.getBoundingClientRect.bind(pet);
    pet.getBoundingClientRect=()=>{events.reads++;return rect()};
    for(let i=0;i<3;i++){
      await wait(195);
      wheel(rail);scroll(rail);
      for(let j=0;j<20;j++)rail.dispatchEvent(new PointerEvent('pointermove',{clientX:450,clientY:150,bubbles:true}));
    }
    const held=video.paused && box.hasAttribute('data-cp-scrolling') && pet.hasAttribute('data-cp-scroll-hold');
    await wait(900);
    observer.disconnect();
    const resumed=!video.paused && !box.hasAttribute('data-cp-scrolling') && !pet.hasAttribute('data-cp-scroll-hold');
    return {excluded,native,navOnly,held,resumed,...events};
  });
  assert.deepEqual(stats,{excluded:true,native:true,navOnly:true,held:true,resumed:true,pause:1,play:1,lens:2,reads:0});
});

test('idle companions stay asleep on sidebar traversal and wake on deliberate input',async t=>{
  const page=await fixture(t,{...workSettings,onDemand:true,smartVideo:false});
  const stage=page.locator('#codex-prism-mascot-host');
  await page.waitForSelector('#codex-prism-mascot-host[data-cp-resting]',{state:'attached',timeout:8000});
  const nav=page.locator('aside');
  await nav.evaluate(n=>n.setAttribute('data-sidebar-navigation-root',''));
  await nav.dispatchEvent('pointermove',{clientX:90,clientY:120});
  assert.equal(await stage.getAttribute('data-cp-resting'),'');
  await nav.dispatchEvent('pointerdown');
  assert.equal(await stage.getAttribute('data-cp-resting'),null);
});

test('scroll bursts defer usage layout and virtualized turn scans and flush the newest values',async t=>{
  const page=await usageFixture(t);
  const stats=await page.evaluate(async()=>{
    const rail=document.querySelector('[data-app-action-timeline-scroll]'),ring=document.querySelector('#ring');
    const root=document.createElement('article');
    root.setAttribute('data-turn-transcript','');
    rail.prepend(root);
    const frame=()=>new Promise(requestAnimationFrame);
    await frame();await frame();
    let reads=0,queries=0;
    const rect=ring.getBoundingClientRect.bind(ring);
    ring.getBoundingClientRect=()=>{reads++;return rect()};
    for(let i=0;i<12;i++){
      rail.dispatchEvent(new Event('scroll'));
      const node=document.createElement('div');
      node.innerHTML='<div data-user-message-bubble>fixture</div>';
      const find=node.querySelector.bind(node);
      node.querySelector=s=>{queries++;return find(s)};
      root.append(node);
      report({cached:800+i*10});
      ring.setAttribute('aria-label','Context usage: '+(70+i)+'%');
      await frame();
    }
    return {reads,queries};
  });
  await page.waitForFunction(()=>document.querySelector('.cp-usage-cache b')?.textContent==='91%');
  assert.equal(await page.locator('.cp-usage-context b').textContent(),'81%');
  assert.deepEqual(stats,{reads:0,queries:0});
});

test('fast sidebar sweeps hold only adaptive effects, respect opt-outs and leave the selected row intact',async t=>{
  const {page,update}=await playingPaper(t,{...workSettings,adaptiveFps:true,freezeOnScroll:true});
  const sweep=()=>page.evaluate(()=>{
    const nav=document.querySelector('aside'),pet=document.getElementById('codex-prism-mascot-host');
    nav.setAttribute('data-sidebar-navigation-root','');
    nav.innerHTML='<div class="sidebar-item" data-app-action-sidebar-thread-selected="true"></div><div class="sidebar-item"></div>';
    const box=document.querySelector('[data-composer-surface-variant]');
    const blur=()=>getComputedStyle(box).backdropFilter;
    const before=blur();
    const move=(row,y)=>row.dispatchEvent(new PointerEvent('pointermove',{clientX:65,clientY:y,bubbles:true,pointerType:'mouse'}));
    move(nav.firstElementChild,90);
    move(nav.lastElementChild,148);
    return [document.querySelector('video').paused,pet.hasAttribute('data-cp-scroll-hold'),before===blur(),
      nav.firstElementChild.dataset.appActionSidebarThreadSelected];
  });
  const settle=()=>page.waitForFunction(()=>!document.querySelector('[data-cp-scroll-hold]')&&!document.querySelector('video').paused);
  assert.deepEqual(await sweep(),[true,true,true,'true']);
  await settle();
  await update({freezeOnScroll:false});
  assert.deepEqual(await sweep(),[false,true,true,'true']);
  await settle();
  await update({freezeOnScroll:true,adaptiveFps:false});
  assert.deepEqual(await sweep(),[false,false,true,'true']);
});

test('an overdue scroll timer waits for actual frames, accepts fresh input and cleans up on disposal',async t=>{
  const page=await scrollFixture(t);
  const held=await page.evaluate(async()=>{
    const rail=document.querySelector('[data-app-action-timeline-scroll]');
    const scroll=()=>rail.dispatchEvent(new Event('scroll'));
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const active=()=>!!document.querySelector('[data-cp-scrolling]');
    const raf=window.requestAnimationFrame;
    try{
      window.requestAnimationFrame=()=>987654;
      scroll();
      await wait(335);
      const stalled=active();
      scroll();
      await wait(335);
      const extended=active();
      await wait(460);
      return [stalled,extended,!active()];
    }finally{window.requestAnimationFrame=raf;}
  });
  assert.deepEqual(held,[true,true,true]);
  await page.evaluate(()=>{
    document.querySelector('[data-app-action-timeline-scroll]').dispatchEvent(new Event('scroll'));
    window.__codexPrismDispose();
  });
  await page.waitForTimeout(380);
  assert.equal(await page.locator('[data-cp-scroll-hold],[data-cp-scrolling],#codex-prism-mascot-host').count(),0);
});

test('navigation scroll freezes only the wallpaper, without disturbing the editor',async t=>{
  const {page,video,update}=await playingPaper(t);
  const nav=page.locator('aside');
  await nav.evaluate(n=>n.setAttribute('data-app-action-sidebar-scroll',''));
  const scroll=()=>nav.dispatchEvent('scroll');
  await scroll();
  assert.equal(await video.evaluate(v=>v.paused),true);
  assert.equal(await page.locator('[data-cp-scrolling]').count(),0);
  await page.waitForFunction(()=>!document.querySelector('video').paused);
  await update({freezeOnScroll:false});
  await scroll();
  assert.equal(await video.evaluate(v=>v.paused),false);
});

test('fast thread traversal leaves no lingering highlight on previous rows',async t=>{
  const page=await threadRows(t);
  await hostPatch(page,{themeMode:'dark',motionLevel:'smooth',reduceCodexMotion:false});
  const row=page.locator('#sidebar .sidebar-item').first();
  await row.locator('.thread-title').hover();
  await page.waitForTimeout(300);
  await page.mouse.move(500,400);
  assert.equal(await row.evaluate(n=>getComputedStyle(n).backgroundColor),transparent);
});

test('cached sidebar surfaces cannot steal glass or shift fixed popovers',async t=>{
  const page=await fixture(t,{themeMode:'dark',wallpaper:{enabled:true,scene:'aurora',panelAlpha:56}},workspace);
  const metrics=()=>page.locator('#sidebar').evaluate(side=>{
    const pop=side.querySelector('#pop').getBoundingClientRect();
    const layers=[side,...side.querySelectorAll('*')].filter(n=>n.checkVisibility()).flatMap(n=>
      [null,'::before','::after'].map(p=>getComputedStyle(n,p)).filter(s=>s.backdropFilter.includes('blur(18px)')));
    return [layers.length,Math.round(pop.y),Math.round(innerWidth-pop.right)];
  });
  await page.locator('#sidebar').evaluate(side=>side.insertAdjacentHTML('beforeend',
    '<div hidden data-app-shell-left-panel-appearance><div data-sidebar-navigation-root></div></div>'+
    '<div id="pop" style="position:fixed;top:100px;right:10px;width:30px;height:30px"></div>'));
  assert.deepEqual(await metrics(),[1,100,10]);
  await page.locator('#sidebar [hidden]').evaluate(el=>el.remove());
  assert.deepEqual(await metrics(),[1,100,10]);
  assert.deepEqual((await page.evaluate(inspectPrismLayout)).issues,[]);
});

test('layout probe catches zero blur, lost tint and a renamed navigation container',async t=>{
  const page=await fixture(t,{themeMode:'dark',wallpaper:{enabled:true,scene:'aurora',panelAlpha:56}},workspace);
  const style=await page.addStyleTag({content:'#root #sidebar,#root #sidebar::before {backdrop-filter:blur(0px)!important;background:transparent!important}'});
  assert.deepEqual((await page.evaluate(inspectPrismLayout)).issues,['sidebarBlur','sidebarTint']);
  await style.evaluate(n=>n.remove());
  await page.locator('#sidebar').evaluate(e=>e.outerHTML=e.outerHTML.replaceAll('aside','section'));
  assert.deepEqual((await page.evaluate(inspectPrismLayout)).issues,['sidebarSurface']);
});

test('pinned panel follows a hidden then revealed header and ignores transparent cached pages',async t=>{
  const page=await fixture(t,{keepOpen:true,dockWidth:424,motionLevel:'off'},workspace);
  await page.setViewportSize({width:1082,height:740});
  const check=async()=>{
    await page.waitForFunction(()=>document.querySelector('main header').getBoundingClientRect().right===680,null,{timeout:1800});
    await page.locator('#root main header button').click({trial:true,timeout:1500});
    assert.deepEqual((await page.evaluate(inspectPrismLayout)).issues,[]);
  };
  await page.keyboard.press('Alt+Shift+p');
  await check();
  for(const replace of [false,true]){
    await page.locator('#root main header').evaluate(h=>{
      h.hidden=true;
    });
    await page.waitForFunction(()=>!document.querySelector('main header[data-cp-fixed-title]'),null,{timeout:1800});
    if(replace)await page.locator('main header').evaluate(h=>h.replaceWith(h.cloneNode(true)));
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await page.locator('main header').evaluate(h=>h.hidden=false);
    await check();
  }
  await page.locator('#root section').evaluate(n=>{
    n.style.cssText='opacity:0;pointer-events:none';
    n.removeAttribute('data-app-shell-active-page'); n.hidden=false;
  });
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await check();
});

test('update card distinguishes local preview from released UI and explains legacy failures',async t=>{
  const page=await fixture(t,{language:'zh-CN',dockWidth:380,motionLevel:'off'});
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=system]').click();
  const card=page.locator('.update-card');
  const report=async(phase,extra={})=>{
    await page.evaluate(s=>window.__codexPrismUpdateState(s),{current:BASE_VERSION,phase,...extra});
    assert.equal(await card.evaluate(c=>c.scrollWidth<=c.clientWidth+1),true);
    return card.innerText();
  };
  const local=await report('current',{published:'0.2.2',base:BASE_VERSION});
  assert.match(local,/本机.*高于.*0\.2\.2/);
  assert.doesNotMatch(local,/正在使用最新正式版/);
  for(const [phase,re] of [['timeout',/超时/],['denied',/拒绝/],['network',/GitHub/],['rate',/限制/],['download',/下载/]]){
    assert.match(await report(phase),re);
    assert.equal(await card.getByRole('button',{name:'检查更新'}).isEnabled(),true);
  }
  assert.match(await report('installed',{base:'0.2.0'}),/后台.*0\.2\.0/);
  assert.doesNotMatch(await report('current'),/undefined|null/);
});

test('hidden windows release renderers, restore once and respect the opt-out',async t=>{
  const page=await fixture(t,workSettings);
  const hidden=flag=>page.evaluate(value=>{
    Object.defineProperty(document,'hidden',{configurable:true,value});
    document.dispatchEvent(new Event('visibilitychange'));
  },flag);
  const list=['.cp-horizon','.cp-glass-light','#codex-prism-lens-defs','#codex-prism-mascot-host'];
  const count=()=>page.evaluate(keys=>keys.map(k=>document.querySelectorAll(k).length),list);
  await taskStart(page);await page.waitForSelector('#codex-prism-task-island',{timeout:2000});
  for(let i=0;i<2;i++){
    await hidden(true);assert.deepEqual(await count(),[0,0,0,1]);
    assert.equal(await page.locator('.cp-prism-rim-cv,.cp-task-flow,#codex-prism-task-island').count(),0);
    assert.equal(await page.locator('#codex-prism-mascot-host canvas').evaluateAll(items=>
      items.length>0 && items.every(canvas=>canvas.width===0 && canvas.height===0)),true);
    await hidden(false);assert.deepEqual(await count(),[1,1,1,1]);
    assert.equal(await page.locator('#codex-prism-task-island').count(),1);
    assert.equal(await page.locator('.cp-task-flow').count(),0);
  }
  await hostPatch(page,{deepSleep:false});
  await hidden(true);assert.deepEqual(await count(),[1,1,1,1]);
  await hidden(false);
  await page.evaluate(()=>window.__codexPrismDispose());
  await hidden(true);await hidden(false);
  assert.deepEqual(await count(),[0,0,0,0]);
});

test('a rim rescan reuses its geometry and clears the canvas on pointerleave',async t=>{
  const settings=normalizeConfig({motionLevel:'ultra',intensity:80,mascot:{enabled:false}});
  const page=await fixture(t,settings);
  const box=await page.locator('[data-composer-surface-variant]').boundingBox();
  await page.mouse.move(box.x+40,box.y+2);
  await page.waitForSelector('.cp-prism-rim-cv',{state:'visible',timeout:2400});
  const result=await page.evaluate(async cfg=>{
    const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await settle();
    const cv=document.querySelector('.cp-prism-rim-cv'), query=document.querySelectorAll;
    let scans=0;
    document.querySelectorAll=function(s){
      if(s==='[data-codex-prism-prism-box="1"]')scans++;
      return query.call(this,s);
    };
    try {
      window.__codexPrismApplyHostState(cfg,false);
      await settle();
      return {scans,lit:cv.isConnected && cv.style.display!=='none'};
    } finally { document.querySelectorAll=query; }
  },settings);
  assert.deepEqual(result,{scans:1,lit:true});
  await page.locator('html').dispatchEvent('pointerleave');
  await page.waitForSelector('.cp-prism-rim-cv',{state:'hidden',timeout:2400});
});

test('long conversations bound bubble queries and keep native scroll height and selection',async t=>{
  const page=await fixture(t,workSettings);
  const rail=page.locator('[data-app-action-timeline-scroll]');
  const height=await rail.evaluate(el=>{
    el.style.cssText='height:100%;overflow:auto';
    const rows=Array.from({length:160},(_,i)=>'<section data-turn-transcript style="height:220px"><div data-user-message-bubble>Turn '+i+'</div></section>');
    el.insertAdjacentHTML('afterbegin',rows.join(''));
    return el.scrollHeight;
  });
  await page.waitForSelector('[data-cp-distant]',{state:'attached',timeout:2200});
  const visible=()=>page.locator('[data-turn-transcript]:not([data-cp-distant])').count();
  const n=await visible();
  assert.ok(n<16 && n>=4,String(n));
  await page.evaluate(()=>{
    const query=document.querySelectorAll;
    window.fullBubbles=0;
    document.querySelectorAll=function(selector){if(selector==='[data-user-message-bubble]')window.fullBubbles++;return query.call(this,selector)};
  });
  await rail.evaluate(el=>el.scrollTop=220*83);
  await page.waitForFunction(()=>document.querySelectorAll('section')[0].hasAttribute('data-cp-distant') && !document.querySelectorAll('section')[83].hasAttribute('data-cp-distant'));
  await page.mouse.move(600,160);
  await page.waitForTimeout(310);
  assert.ok(await visible()<16);
  assert.equal(await page.evaluate(()=>window.fullBubbles),0);
  assert.equal(await rail.evaluate(el=>el.scrollHeight),height);
  assert.equal(await rail.evaluate(el=>el.scrollTop),220*83);
  const selected=await rail.evaluate(el=>{
    const selection=getSelection();selection.selectAllChildren(el.querySelector('section'));return selection.toString();
  });
  assert.equal(selected,'Turn 0');
  await hostPatch(page,{longChat:false});
  assert.equal(await visible(),160);
  assert.equal(await rail.evaluate(el=>el.scrollHeight),height);
});


test('New chat reuses the glow, ripple renderer and four pets across pane replacements',async t=>{
  const page=await fixture(t,{motionLevel:'smooth',ambientGlow:true,ripple:'home',
    mascot:{enabled:true,customTeam:true,lineup:['whale','clawd','dragon','cat']}});
  page.setDefaultTimeout(4000);
  const result=await page.evaluate(async markup=>{
    const frame=()=>new Promise(requestAnimationFrame);
    const original=new DOMParser().parseFromString(markup,'text/html').querySelector('main');
    const sky=document.querySelector('.cp-horizon');
    const stage=document.querySelector('#codex-prism-mascot-host');
    const pane=home=>{
      const main=original.cloneNode(true);
      if(home){
        main.querySelector('[data-composer-placement]').dataset.composerPlacement='home';
        main.querySelector('[data-thread-scroll-footer]').removeAttribute('data-thread-scroll-footer');
      }
      return main;
    };
    document.querySelector('main').replaceWith(pane(true));
    await frame(); await frame();
    const field=document.querySelector('.cp-runes');
    document.querySelector('main').replaceWith(pane(false));
    await frame(); await frame();
    const parked=!field.isConnected && field.width===1;
    const parent=document.querySelector('main').parentElement;
    document.querySelector('main').remove();
    await frame(); await frame();
    parent.append(pane(true));
    await frame(); await frame();
    return {
      parked, glow:sky===document.querySelector('.cp-horizon'),
      field:field===document.querySelector('.cp-runes') && field.width>1,
      stage:stage===document.querySelector('#codex-prism-mascot-host'),
      pets:stage.querySelectorAll('[data-mascot-id] canvas').length,
      layers:document.querySelectorAll('.cp-atmosphere').length,
    };
  },html);
  assert.deepEqual(result,{parked:true,glow:true,field:true,stage:true,pets:4,layers:1});
});

test('a new thread can replace the home editor during send and report activity without a stop button while awaiting approval',async t=>{
  const page=await fixture(t,workSettings);
  await page.locator('.ProseMirror').focus();
  await page.keyboard.press('Enter');
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    box.replaceWith(box.cloneNode(true));
  });
  await taskStart(page);
  await page.waitForSelector('.cp-task-flow',{state:'attached',timeout:1800});
  const turn=page.locator('article');
  await turn.evaluate(n=>{
    n.insertAdjacentHTML('beforeend','<div data-turn-summary-slot aria-label="已修改 4 个文件"></div>');
    n.querySelector('[data-activity-text-slot]').firstChild.data='正在测试';
  });
  await page.waitForSelector('[data-workbench=testing]',{timeout:1700});
  assert.match(await page.locator('#codex-prism-task-island').innerText(),/4 个文件/);
  await turn.evaluate(n=>n.querySelector('[data-activity-text-slot]').firstChild.data='Running command');
  await page.waitForSelector('[data-workbench=running]',{timeout:1700});
  await turn.evaluate(n=>{
    n.dataset.approvalPending='true';
    document.querySelector('button[aria-label="停止"]').remove();
  });
  await page.waitForSelector('[data-workbench=approval]',{timeout:1700});
  await page.waitForTimeout(1260);
  assert.equal(await page.locator('#codex-prism-task-island').getAttribute('data-phase'),'approval');
  await turn.evaluate(n=>{n.dataset.approvalPending='false';n.dataset.turnStatus='failed';});
  await page.waitForSelector('#codex-prism-task-island[data-phase=error]',{timeout:1800});
  assert.equal(await page.locator('.cp-task-flow').count(),0);
});

async function homeAndDot(t) {
  const page=await fixture(t,{language:'zh-CN',darkPalette:'warm',accent:'amber',intensity:0});
  await page.addStyleTag({content:`
    .mock-rail {margin-inline:13px;display:flex;background:var(--color-background-composer-action-bar);border-radius:16px 16px 0 0}
    [data-composer-utility-bar-scroll-area] {display:flex;gap:6px;min-width:0;padding:6px 8px;overflow-x:auto}
    [data-composer-utility-bar-scroll-area] button {border:none;background:none;display:flex;align-items:center;height:28px;gap:6px;white-space:nowrap;padding:0 8px;font:13px/1.3 system-ui}
    [data-composer-dropdown-foreground]{--composer-dropdown-label-color:var(--color-text-tertiary);color:var(--composer-dropdown-label-color)}
    .bg-composer-primary {background:rgb(0,177,255);color:#fff;border:0;width:28px;height:28px}
    .opacity-50 {opacity:.5}
  `});
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    const wrapper=box.parentElement;
    wrapper.dataset.composerPlacement='home';
    wrapper.style.cssText='max-width:736px;margin:100px auto 0';
    document.querySelector('main').append(wrapper);
    const stage=document.createElement('div');
    stage.style.position='relative';wrapper.append(stage);stage.append(box);
    wrapper.insertAdjacentHTML('afterbegin',`<div class="mock-rail" data-composer-utility-rail data-composer-rail-placement="responsive">
      <div data-responsive-home-utility-bar><div data-composer-utility-bar-scroll-area>
        <button id="device" data-composer-navigation-target="environment" aria-haspopup="menu">
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none"><rect x="2" y="3" width="12" height="9" rx="1.5"/><path d="M1 14h14"/></svg>此计算机</button>
        <button id="project" data-composer-navigation-target="project" aria-expanded="false">
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none"><path d="M1.5 4q0-1.5 1.5-1.5h4l1.5 2H13q1.5 0 1.5 1.5v6q0 1.5-1.5 1.5H3q-1.5 0-1.5-1.5Z M2 6h12"/></svg>
          <span data-composer-dropdown-foreground="tertiary">选择项目</span></button>
      </div></div></div>`);
    const dot=document.createElement('div');
    dot.className='composer-wrap';
    dot.innerHTML=`<div data-role="composer"><div data-codex-composer-root><div data-composer-surface-variant="default">
      <div data-composer-body><div data-composer-trailing-controls>
        <button id="dot-send" aria-label="发送" class="size-token-button-composer rounded-full bg-composer-primary opacity-50" disabled aria-disabled="true">
          <svg class="icon-primary-action" width="20" height="20"><path d="M10 16V4M4 10l6-6 6 6" fill="none" stroke="currentColor"/></svg></button>
        <button id="dictation" data-dictation-button disabled>Mic</button><button id="stop-dot" class="size-token-button-composer rounded-full" aria-label="停止" disabled>■</button>
      </div></div></div></div></div>`;
    document.querySelector('main').prepend(dot);
    document.querySelector('aside').innerHTML='<button id="other-project" aria-label="选择项目">选择项目</button>';
  });
  return page;
}

test('Dot send follows the accent while empty, aria-disabled and ready without enabling other actions',async t=>{
  const page=await homeAndDot(t);
  const send=page.locator('#dot-send');
  const style=()=>send.evaluate(b=>{
    const s=getComputedStyle(b);
    return [s.backgroundColor,s.backgroundImage,s.color,s.opacity,b.offsetWidth,b.offsetHeight];
  });
  const warm=await style();
  assert.notEqual(warm[0],'rgb(0, 177, 255)');
  assert.equal(await send.isDisabled(),true);
  assert.deepEqual(warm.slice(4),[28,28]);
  await send.evaluate(b=>{b.disabled=false;b.classList.remove('opacity-50');b.setAttribute('aria-label','Send')});
  assert.deepEqual(await style(),warm);
  await send.evaluate(b=>b.removeAttribute('aria-disabled'));
  const ready=await style();
  assert.match(ready[1],/linear-gradient/);
  assert.notDeepEqual(ready,warm);
  await send.evaluate(b=>b.disabled=true);
  await hostPatch(page,{themeMode:'light',accent:'iris'});
  assert.notDeepEqual(await style(),warm);
  for(const id of ['#dictation','#stop-dot'])assert.equal(await page.locator(id).evaluate(b=>getComputedStyle(b).backgroundImage),'none');
  await hostPatch(page,{enabled:false});
  assert.equal((await style())[0],'rgb(0, 177, 255)');
});

test('new chat utility bar follows palette and focus without changing the native layout',async t=>{
  const page=await homeAndDot(t);
  page.setDefaultTimeout(2500);
  const project=page.locator('#project'),bar=page.locator('.mock-rail');
  const state=()=>page.evaluate(()=>{
    const css=s=>getComputedStyle(document.querySelector(s));
    return {face:css('.mock-rail').backgroundImage,inside:css('[data-responsive-home-utility-bar]').backgroundImage,
      icon:css('#device svg').color,text:css('#device').color,project:css('#project').backgroundColor};
  });
  const start=await state();
  assert.match(start.face,/gradient/);
  assert.equal(start.inside,'none');
  assert.equal(await page.locator('#other-project').evaluate(n=>getComputedStyle(n).backgroundImage),'none');
  assert.notEqual(start.icon,start.text);
  const dims=await project.boundingBox();
  await project.hover();
  await page.waitForTimeout(260);
  assert.notEqual((await state()).project,start.project);
  await page.mouse.move(4,4);
  await project.evaluate(b=>b.setAttribute('aria-expanded','true'));
  await page.waitForTimeout(260);
  assert.notEqual((await state()).project,start.project);
  assert.deepEqual(await project.boundingBox(),dims);
  await hostPatch(page,{themeMode:'light',accent:'iris',performanceMode:true});
  const light=await state();
  assert.notEqual(light.face,start.face);assert.notEqual(light.icon,start.icon);
  assert.equal(await bar.evaluate(b=>getComputedStyle(b).backdropFilter),'none');
  await page.setViewportSize({width:674,height:680});
  assert.ok(await project.isVisible());
  await bar.evaluate(b=>b.dataset.composerRailPlacement='below');
  const width=await bar.evaluate(b=>b.offsetWidth);
  assert.deepEqual(await bar.evaluate(b=>{
    const s=getComputedStyle(b);return [s.borderTopLeftRadius,s.borderBottomLeftRadius];
  }),['0px','18px']);
  await hostPatch(page,{accent:'follow',wallpaper:{enabled:true,scene:'aurora'}});
  await page.waitForSelector('[data-codex-prism-tint="1"]');
  assert.notEqual((await state()).icon,start.icon);
  await bar.evaluate(b=>b.removeAttribute('data-composer-utility-rail'));
  assert.match((await state()).inside,/gradient/);
  await hostPatch(page,{enabled:false});
  assert.equal((await state()).face,'none');
  assert.equal((await state()).inside,'none');
  assert.equal(await bar.evaluate(b=>b.offsetWidth),width);
});

async function playingPaper(t,overrides={}) {
  const cfg=normalizeConfig({language:'zh-CN',mascot:{enabled:false},wallpaper:{...SPECTRUM,enabled:true,pauseOnBlur:false},...overrides});
  const page=await fixture(t,cfg);
  page.setDefaultTimeout(4500);
  await transferWallpaper({evaluate:s=>page.evaluate(s)},cfg);
  const update=async(patch={},load=false)=>page.evaluate(([c,media])=>window.__codexPrismApplyHostState(c,media),[Object.assign(cfg,patch),load]);
  await update({},true);
  await page.waitForFunction(()=>document.querySelector('video.cp-wp-media')?.currentTime>0);
  const video=page.locator('video.cp-wp-media');
  const scroll=()=>page.locator('[data-app-action-timeline-scroll]').dispatchEvent('scroll');
  return {page,video,scroll,update};
}

test('zero blur releases the wallpaper filter without replacing the playing video',async t=>{
  const {video,update}=await playingPaper(t,{smartVideo:false});
  const original=await video.elementHandle();
  const src=await video.evaluate(v=>v.src);
  for(const blur of [0,24,0]){
    await update({wallpaper:normalizeConfig({wallpaper:{...SPECTRUM,enabled:true,pauseOnBlur:false,blur}}).wallpaper});
    assert.deepEqual(await video.evaluate((v,first)=>[
      v===first,v.src,v.paused,v.playbackRate,getComputedStyle(v).filter
    ],original),[true,src,false,1,blur?'blur(24px)':'none']);
  }
});

test('scroll freeze holds the current frame and resumes the same video even with lightweight optics',async t=>{
  const {page,video,scroll,update}=await playingPaper(t,{performanceMode:true});
  const src=await video.evaluate(v=>v.src);
  await page.locator('.ProseMirror').dispatchEvent('scroll');
  assert.equal(await video.evaluate(v=>v.paused),false);
  await scroll();
  assert.deepEqual(await video.evaluate(v=>[v.paused,v.readyState>=2,v.src]),[true,true,src]);
  await page.waitForFunction(()=>!document.querySelector('video').paused);
  assert.equal(await video.evaluate(v=>v.src),src);
  await scroll();
  await update({freezeOnScroll:false});
  await scroll();
  assert.equal(await video.evaluate(v=>v.paused),false);
});

test('blur saver keeps the last visible frame and never overrides a manual pause or an active scroll',async t=>{
  const {page,video,scroll,update}=await playingPaper(t);
  const focus=value=>page.evaluate(focused=>{
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>focused});
    window.dispatchEvent(new Event(focused?'focus':'blur'));
  },value);
  const paused=()=>video.evaluate(v=>v.paused);
  await focus(false);
  assert.equal(await paused(),true);
  assert.equal(await page.locator('.cp-horizon').count(),1);
  await update({blurSaver:false});
  assert.equal(await paused(),false);
  await update({blurSaver:true});
  await scroll();
  await focus(true);
  assert.equal(await paused(),true);
  await page.waitForFunction(()=>!document.querySelector('video').paused);
  await update({blurSaver:false,wallpaper:{...SPECTRUM,enabled:true,kind:'video',pauseOnBlur:true}});
  await focus(false);
  assert.equal(await paused(),true);
  await focus(true);
  assert.equal(await paused(),false);
});

test('input priority protects IME composition, keeps the caret line and releases on cancel or opt-out',async t=>{
  const {page,video,update}=await playingPaper(t,{freezeOnScroll:false});
  const editor=page.locator('.ProseMirror');
  const paused=()=>video.evaluate(v=>v.paused);
  await editor.focus();
  await editor.dispatchEvent('compositionstart');
  await page.waitForTimeout(460);
  assert.equal(await paused(),true);
  await editor.dispatchEvent('compositionend');
  await page.waitForFunction(()=>!document.querySelector('video').paused);
  await page.keyboard.insertText('打字测试');
  assert.equal(await paused(),true);
  assert.equal(await editor.innerText(),'打字测试');
  await update({inputPriority:false});
  await page.keyboard.insertText('A');
  assert.equal(await paused(),false);
  await update({inputPriority:true});
  await editor.dispatchEvent('compositionstart');
  await editor.blur();
  await page.waitForFunction(()=>!document.querySelector('video').paused);
  assert.equal(await editor.innerText(),'打字测试A');
});

test('on demand holds idle pet frames without removing the scene, wakes for work and respects opt-out',async t=>{
  const page=await fixture(t,{...workSettings,smartVideo:false});
  const stage=page.locator('#codex-prism-mascot-host');
  const rest=()=>page.waitForSelector('#codex-prism-mascot-host[data-cp-resting]',{state:'attached',timeout:7800});
  await stage.evaluate(s=>window.petReference=s);
  await rest();
  assert.equal(await page.locator('.cp-horizon').count(),1);
  await page.mouse.move(400,275);
  assert.equal(await stage.getAttribute('data-cp-resting'),null);
  await rest();
  await page.locator('[data-composer-surface-variant]').evaluate(b=>b.insertAdjacentHTML('beforeend','<button data-stop-response>Stop</button>'));
  await page.waitForSelector('#codex-prism-mascot-host[data-workbench]',{state:'attached',timeout:2200});
  assert.equal(await stage.getAttribute('data-cp-resting'),null);
  await hostPatch(page,{onDemand:false,smartVideo:false});
  await page.locator('[data-stop-response]').evaluate(b=>b.remove());
  assert.equal(await stage.evaluate(s=>s===window.petReference),true);
  assert.equal(await stage.getAttribute('data-cp-resting'),null);
});

test('smart Spectrum really switches decode cadence on one timeline and keeps normal speed',async t=>{
  const {page,video,update}=await playingPaper(t,{onDemand:false});
  const src=await video.evaluate(v=>{window.seeks=0; v.addEventListener('seeking',()=>window.seeks++); return v.src;});
  const sample=()=>video.evaluate(async v=>{
    const start=v.currentTime, q=v.getVideoPlaybackQuality();
    await new Promise(r=>setTimeout(r,1350));
    const dt=v.currentTime-start;
    return (v.getVideoPlaybackQuality().totalVideoFrames-q.totalVideoFrames)/dt;
  });
  await page.mouse.move(430,260);
  assert.ok(await sample()>49);
  await page.waitForTimeout(5450);
  const idle=await sample();
  assert.ok(idle>=25 && idle<=36,'expected about 30 decoded frames/s, got '+idle);
  await page.mouse.move(460,280);
  await page.waitForTimeout(1650);
  assert.ok(await sample()>49);
  await update({smartVideo:false});
  await page.waitForTimeout(5100);
  assert.ok(await sample()>49);
  assert.deepEqual(await video.evaluate(v=>[v.src,v.playbackRate,window.seeks,v.currentTime>12]),[src,1,0,true]);
});

test('native theme export is explicit, theme-only, supports light, auto tint and clipboard fallback',async t=>{
  const page=await fixture(t,{...workSettings,uiFont:'Inter',codeFont:'Cascadia Code'});
  page.setDefaultTimeout(3500);
  const external=[];
  page.on('request',req=>{if (/^https?:/.test(req.url())) external.push(req.url());});
  await page.evaluate(()=>{
    window.copies=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.copies.push(v)}});
  });
  await page.keyboard.press('Alt+Shift+p');
  const toggle=page.getByRole('switch',{name:'原生主题导出',exact:true});
  const copy=page.getByRole('button',{name:'复制原生主题',exact:true});
  assert.equal(await toggle.getAttribute('aria-checked'),'true');
  await toggle.click();
  assert.equal(await copy.count(),0);
  await toggle.click();
  assert.deepEqual(await page.evaluate(()=>window.copies),[]);
  await copy.click();
  const unpack=s=>{
    assert.ok(s.startsWith('codex-theme-v1:'));
    const json=JSON.parse(s.slice('codex-theme-v1:'.length));
    assert.deepEqual(Object.keys(json).sort(),['codeThemeId','theme','variant']);
    assert.deepEqual(Object.keys(json.theme).sort(),['accent','contrast','fonts','ink','opaqueWindows','semanticColors','surface']);
    assert.equal(json.codeThemeId,'codex');
    return json;
  };
  const dark=unpack(await page.evaluate(()=>window.copies.at(-1)));
  assert.equal(dark.variant,'dark');assert.equal(dark.theme.surface,'#141413');
  assert.equal(dark.theme.accent,'#f5bc67');assert.equal(dark.theme.ink,'#f5f0e6');
  assert.deepEqual(dark.theme.fonts,{ui:'Inter',code:'Cascadia Code'});
  await hostPatch(page,{themeMode:'light',accent:'follow',wallpaper:{enabled:true,scene:'aurora',name:'private-file.png'}});
  await page.waitForSelector('html[data-codex-prism-tint="1"]');
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('not available')}});
  await copy.click();
  const value=await page.getByRole('textbox',{name:'主题导入码'}).inputValue();
  assert.ok(!value.includes('private-file') && !value.includes('aurora'));
  const light=unpack(value);
  assert.equal(light.variant,'light');assert.equal(light.theme.surface,'#f4f7fb');
  assert.equal(light.theme.accent,await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--codex-prism-tone-1').trim()));
  assert.deepEqual(external,[]);
});

test('standalone theme picker produces four offline imports without the daemon, network or automatic clipboard use',async t=>{
  const page=await browser.newPage({viewport:{width:380,height:730},locale:'zh-CN'});
  t.after(()=>page.close());
  const traffic=[];
  page.on('request',r=>{if(!r.url().startsWith('file:'))traffic.push(r.url())});
  await page.addInitScript(()=>{
    window.copies=[];
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.copies.push(s)}});
  });
  await page.goto(new URL('../native-themes.html',import.meta.url).href);
  page.setDefaultTimeout(1800);
  for(const [skin,surface,mode] of [
    ['obsidian','#0e0e11','dark'],['warm','#141413','dark'],['crystal','#f4f7fb','light'],['alabaster','#f6f4ee','light']]){
    await page.locator('[data-skin="'+skin+'"]').click();
    await page.locator('[data-accent="iris"]').click();
    const code=await page.locator('#code').inputValue();
    assert.equal(code.slice(0,15),'codex-theme-v1:');
    const obj=JSON.parse(code.slice(15));
    assert.deepEqual([obj.variant,obj.theme.surface,obj.theme.accent],[mode,surface,mode==='light'?'#7543bd':'#b398fa']);
  }
  assert.deepEqual(await page.evaluate(()=>[window.copies,window.__codexPrismVersion,document.body.scrollWidth<=innerWidth]),[[],undefined,true]);
  await page.locator('#copy').click();
  assert.deepEqual(await page.evaluate(()=>window.copies),[await page.locator('#code').inputValue()]);
  assert.deepEqual(traffic,[]);
});

for(const [condition,fps] of [
  ['follows the delivered frame rate',null],
  ['caps presentation for steady 60 fps input',60],
  ['keeps native playback when delivery drops to 20 fps',20],
])test('a high-rate local import '+condition,async t=>{
  const settings=normalizeConfig({mascot:{enabled:false},onDemand:false,
    wallpaper:{enabled:true,file:'local.mp4',name:'local.mp4',mime:'video/mp4'}});
  const page=await fixture(t,settings);
  // Reuse the known 60 fps fixture as an ordinary import, with no companion rendition.
  await transferWallpaper({evaluate:expression=>page.evaluate(expression)},normalizeConfig({wallpaper:{...SPECTRUM,enabled:true}}));
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,true),settings);
  const video=await page.locator('video.cp-wp-media').elementHandle({timeout:5000});
  await page.waitForFunction(v=>v.currentTime>.1,video,{timeout:5000});
  await page.mouse.move(400,460);
  const src=await video.evaluate((v,fps)=>{
    // Keep real decoding and frame callbacks. Only the two fixed-rate cases
    // substitute media timestamps for the initial ten-frame reading probe.
    const request=v.requestVideoFrameCallback.bind(v);
    let first,count=0;
    v.requestVideoFrameCallback=callback=>request((now,frame)=>{
      const mediaTime=fps ? count/fps : frame.mediaTime;
      if(!count || mediaTime<first){first=mediaTime;count=0;}
      const last=++count===10;
      if(last)delete v.requestVideoFrameCallback;
      callback(now,fps ? {...frame,mediaTime} : frame);
      if(!last)return;
      // Snapshot the decision before a later slow canvas copy can trigger a bailout.
      const canvas=document.querySelector('canvas.cp-reading-frame');
      v.readingSample={
        span:mediaTime-first,capped:!!canvas,
        visible:(canvas || v).checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),
        opacity:v.style.opacity,paused:v.paused,rate:v.playbackRate,time:v.currentTime,
      };
    });
    return v.src;
  },fps);
  const probe=await page.waitForFunction(v=>v.readingSample,video,{timeout:7500});
  const sample=await probe.jsonValue();
  const shouldCap=fps===null ? sample.span<=9/38 : fps===60;
  if(fps===null)t.diagnostic('Delivered '+(9/sample.span).toFixed(1)+' fps over the reading probe');
  assert.equal(sample.capped,shouldCap);
  assert.equal(sample.visible,true);
  assert.equal(sample.opacity,shouldCap ? '0' : '');
  assert.equal(sample.paused,false);
  assert.equal(sample.rate,1);
  await page.mouse.move(460,430);
  assert.equal(await page.locator('canvas.cp-reading-frame').count(),0);
  await page.waitForFunction(v=>v.currentTime!==v.readingSample.time,video,{timeout:3000});
  assert.deepEqual(await video.evaluate(v=>[
    v===document.querySelector('video.cp-wp-media'),v.src,v.paused,v.style.opacity,v.playbackRate,
  ]),[true,src,false,'',1]);
});

test('30 fps imports stay on the original presentation surface',async t=>{
  const cfg=normalizeConfig({onDemand:false,mascot:{enabled:false},wallpaper:{enabled:true,file:'already-30.mp4',mime:'video/mp4'}});
  const page=await fixture(t,cfg);
  await transferWallpaper({evaluate:expression=>page.evaluate(expression)},normalizeConfig({wallpaper:{...SPECTRUM,enabled:true}}));
  await page.evaluate(settings=>{
    window.__codexPrismIncomingMedia=window.__codexPrismIncomingMedia.low;
    window.__codexPrismApplyHostState(settings,true);
  },cfg);
  await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.1,null,{timeout:5000});
  await page.mouse.move(200,200);
  await page.waitForTimeout(5700);
  assert.equal(await page.locator('canvas.cp-reading-frame').count(),0);
  assert.deepEqual(await page.locator('video').evaluate(v=>[v.style.opacity,v.paused,v.currentTime>4]),['',false,true]);
});

test('on demand keeps the scheduled sleeping pose without recurring idle draws',async t=>{
  const page=await fixture(t,{onDemand:false,smartVideo:false});
  await page.clock.install({time:new Date('2026-06-18T11:15:00')});
  await hostPatch(page,{smartVideo:false,mascot:{enabled:true,species:'dragon',group:'solo',sleepOnIdle:true}});
  const pose=()=>page.evaluate(()=>document.querySelector('[data-mascot-id] canvas').toDataURL());
  await page.clock.fastForward(5500);
  await page.clock.runFor(1800);
  const idle=await pose();
  await page.clock.fastForward(46500);
  await page.clock.runFor(2500);
  assert.ok((await pose())!==idle,'the pet should still enter its sleeping pose');
  await page.mouse.move(300,280);
  assert.equal(await page.locator('#codex-prism-mascot-host').getAttribute('data-cp-resting'),null);
});

test('temporary menu masking preserves the visible editor, optics, live task and pet on open and close',async t=>{
  const page=await fixture(t,workSettings);
  await taskStart(page);
  await page.waitForSelector('#codex-prism-task-island[data-phase="editing"]',{timeout:2400});
  const result=await page.evaluate(async()=>{
    const wait=async phase=>{
      const until=performance.now()+750;
      do { await new Promise(r=>requestAnimationFrame(r)); }
      while (original[3]?.dataset.phase!==phase && performance.now()<until);
    };
    const root=document.getElementById('root'), box=root.querySelector('[data-composer-surface-variant]');
    const turn=root.querySelector('[data-turn-transcript]');
    const surfaces=['.cp-horizon','#codex-prism-lens-defs','#codex-prism-mascot-host','#codex-prism-task-island'];
    const original=surfaces.map(s=>document.querySelector(s));
    const stable=()=>original.every((node,i)=>node?.isConnected && document.querySelector(surfaces[i])===node);
    const results=[];
    for(const type of ['model','permission','quota']){
      const button=document.createElement('button');button.setAttribute('aria-haspopup','menu');
      if(type==='model')button.setAttribute('data-selected-reasoning-effort','');
      (type==='quota'?root.querySelector('aside'):box).append(button);
      button.focus();button.setAttribute('aria-expanded','true');
      const mask=type==='permission'?box.closest('main'):root;
      mask.setAttribute('aria-hidden','true');
      if(mask!==root)mask.setAttribute('data-aria-hidden','true');
      document.body.dataset.scrollLocked='1';
      document.body.insertAdjacentHTML('beforeend','<div data-radix-popper-content-wrapper><div role="menu" tabindex="-1" data-state="open"><div role="menuitemradio">Choice</div></div></div>');
      const menu=document.querySelector('[role=menu]');menu.focus();
      turn.setAttribute('data-tool-kind','test');
      await wait('testing');
      results.push([stable(),original[3]?.dataset.phase]);
      menu.parentNode.remove();mask.removeAttribute('aria-hidden');mask.removeAttribute('data-aria-hidden');
      delete document.body.dataset.scrollLocked;
      button.setAttribute('aria-expanded','false');button.focus();turn.setAttribute('data-tool-kind','edit');
      await wait('editing');
      results.push([stable(),original[3]?.dataset.phase]);button.remove();
    }
    return results;
  });
  for(const [index,state] of result.entries())assert.deepEqual(state,[true,index%2===0?'testing':'editing']);
  await page.locator('[data-composer-placement]').evaluate(e=>{
    e.setAttribute('aria-hidden','true');
    e.setAttribute('data-app-shell-active-page','false');
  });
  await page.waitForSelector('#codex-prism-lens-defs',{state:'detached',timeout:1800});
});

test('menu triggers and portals leave pointer optics still, then release them on dismissal',async t=>{
  const page=await fixture(t,{motionLevel:'ultra',liquidGlass:true});
  await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    box.insertAdjacentHTML('beforeend','<button data-selected-reasoning-effort>Model</button><button aria-haspopup="menu" id="permissions">Permissions</button><span data-context-usage aria-label="Context usage 45%">Gauge</span>');
    document.querySelector('aside').innerHTML='<button aria-haspopup="menu" id="quota">Quota</button>';
    document.body.insertAdjacentHTML('beforeend','<div data-radix-popper-content-wrapper><div role="menu"><span role="menuitem">Option</span></div></div>');
    window.point=(selector,x)=>{
      const r=box.getBoundingClientRect();
      document.querySelector(selector).dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:r.left+x,clientY:r.top+30}));
    };
  });
  await page.waitForSelector('[data-cp-context]',{timeout:1800});
  const regular='.ProseMirror';
  const light=()=>page.locator('.cp-glass-light').evaluate(el=>el.style.getPropertyValue('--cp-x'));
  const point=async(selector,x)=>{
    await page.evaluate(([s,x])=>window.point(s,x),[selector,x]);
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  };
  await page.waitForFunction(s=>{
    window.point(s,80);
    return document.querySelector('.cp-glass-light')?.style.getPropertyValue('--cp-x')==='80px';
  },regular,{timeout:2000});
  assert.equal(await light(),'80px');
  for(const selector of ['[data-selected-reasoning-effort]','#permissions','#quota','[data-cp-context]','[role=menuitem]']){
    await point(selector,240);
    assert.equal(await light(),'80px',selector);
  }
  // Keyboard-driven opening produces no pointerdown. Keep the light still
  // even after the short click budget, and release it if the trigger unmounts.
  await page.locator('#permissions').evaluate(el=>el.setAttribute('aria-expanded','true'));
  await page.waitForTimeout(350);
  await point(regular,280);
  assert.equal(await light(),'80px');
  await page.locator('#permissions').evaluate(el=>{
    el.remove();
    // An accessible description can outlive the visible tooltip.
    document.body.insertAdjacentHTML('beforeend','<div hidden role="tooltip" id="usage">Usage</div>');
    document.querySelector('[data-cp-context]').setAttribute('aria-describedby','usage');
  });
  await page.waitForTimeout(300);
  await point(regular,320);
  assert.equal(await light(),'320px');
});

test('shortcut icon card offers a standalone tool on older hosts and only sends a trusted local repair on capable hosts',async t=>{
  const page=await fixture(t,{language:'zh-CN',dockWidth:380});
  page.setDefaultTimeout(3000);
  await page.setViewportSize({width:920,height:600});
  const requests=[];
  page.on('request',request=>requests.push(request.url()));
  await page.evaluate(()=>{
    window.actions=[];
    window.__codexPrismHostCall=s=>actions.push(JSON.parse(s));
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.copied=s;}}});
  });
  const state=iconRepair=>page.evaluate(s=>window.__codexPrismUpdateState(s),{phase:'idle',current:BASE_VERSION,iconRepair});
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=system]').click();
  const card=page.locator('.shortcut-card');
  await state('unsupported');
  assert.equal(await card.count(),0);
  await state(undefined);
  const url='https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd';
  assert.equal(await card.getByRole('link',{name:'下载修复工具'}).getAttribute('href'),url);
  await card.getByRole('button',{name:'复制下载链接'}).click();
  assert.equal(await page.evaluate(()=>window.copied),url);
  assert.deepEqual(await page.evaluate(()=>actions),[]);
  await state('ready');
  assert.equal(await card.locator('a').count(),0);
  const fix=card.getByRole('button',{name:'修复图标'});
  await fix.evaluate(b=>{b.click();b.onclick({isTrusted:true,currentTarget:b})});
  assert.deepEqual(await page.evaluate(()=>actions),[]);
  await fix.click();
  const {UPDATE_ACCESS}=await import('../src/runtime/bundle-compiler.mjs');
  assert.deepEqual(await page.evaluate(()=>actions),[{type:'repairShortcutIcon',access:UPDATE_ACCESS}]);
  assert.equal(await card.locator('button').isDisabled(),true);
  for(const [value,expected] of [['repaired',/已修复/],['current',/已使用/],['custom',/自定义/],['missing',/未找到/],['failed',/失败/]]){
    await state(value);
    assert.match(await card.getByRole('status').textContent(),expected);
    assert.ok(await card.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  }
  assert.equal(await fix.isEnabled(),true);
  assert.deepEqual(requests,[]);
});

test('the System card checks only on trusted clicks, confirms updates and can roll back without a page reload',async t=>{
  const page=await fixture(t,{language:'zh-CN',dockWidth:380});
  page.setDefaultTimeout(4800);
  const {UPDATE_ACCESS}=await import('../src/runtime/bundle-compiler.mjs');
  const files=uiSources();
  const version='8001.0.1',bytes=835205;
  const requests=[];
  page.on('request',req=>requests.push(req.url()));
  await page.setViewportSize({width:900,height:670});
  await page.evaluate(()=>{
    window.changes=[];
    window.__codexPrismHostCall=s=>{const msg=JSON.parse(s);if(msg.type==='uiUpdate')window.changes.push(msg);};
    window.savedEditor=document.querySelector('.ProseMirror');
    savedEditor.firstChild.textContent='保留输入';
  });
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=system]').click();
  const card=page.locator('.update-card');
  const check=card.getByRole('button',{name:'检查更新'});
  const actions=()=>page.evaluate(()=>window.changes.map(m=>m.action));
  await check.evaluate(b=>{b.click();b.onclick({isTrusted:true,currentTarget:b});});
  assert.deepEqual(await actions(),[]);
  await check.click();
  assert.deepEqual(await actions(),['check']);
  assert.equal(await check.isDisabled(),true);
  const state={phase:'available',available:version,current:BASE_VERSION,bytes};
  await page.evaluate(s=>window.__codexPrismUpdateState(s),state);
  const install=card.getByRole('button',{name:/更新到/});
  await install.click();
  await page.getByRole('button',{name:'取消',exact:true}).click();
  assert.deepEqual(await actions(),['check']);
  await install.click();
  await page.getByRole('alertdialog').getByRole('button',{name:/更新到/}).click();
  assert.deepEqual(await actions(),['check','install']);
  const valid=await page.evaluate(({access,version})=>changes.every(m=>m.access===access)&&changes[1].version===version,
    {access:UPDATE_ACCESS,version});
  assert.equal(valid,true);
  const switchTo=async(ui,state)=>{
    const {script}=compileRuntimeBundle(normalizeConfig({language:'zh-CN',dockWidth:380}),ui);
    await page.evaluate(({source,state})=>{
      Function('location',source)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
      window.__codexPrismUpdateState(state,true);
    },{source:script,state});
    assert.equal(await page.locator('#codex-prism-dock-host').count(),1);
    assert.equal(await page.locator('#codex-prism-styles').count(),1);
    assert.ok(await page.evaluate(()=>savedEditor===document.querySelector('.ProseMirror') && savedEditor.textContent==='保留输入'));
    assert.equal(await card.evaluate(c=>c.scrollWidth<=c.clientWidth+1),true);
  };
  await switchTo({version,files},{phase:'installed',current:version,previous:BASE_VERSION,bytes:0});
  await card.getByRole('button',{name:/回退到/}).click();
  await page.getByRole('alertdialog').getByRole('button',{name:/回退到/}).click();
  assert.deepEqual(await actions(),['check','install','rollback']);
  await switchTo(null,{phase:'rolledBack',current:BASE_VERSION,bytes:0});
  assert.equal(await card.getByRole('button',{name:/回退到/}).count(),0);
  assert.deepEqual(requests.filter(url=>/^https?:/.test(url)),[]);
});

test('a new daemon instance rebinds a surviving Dock once even for an identical build',async t=>{
  const page=await fixture(t);
  const fresh=await import('../src/runtime/bundle-compiler.mjs?restart');
  const built=fresh.compileRuntimeBundle();
  const result=await page.evaluate(({script,version,instance})=>{
    const before=document.getElementById('codex-prism-dock-host');
    for(let i=0;i<2;i++){
      Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
      if(!i)window.secondDock=document.getElementById('codex-prism-dock-host');
    }
    return [!before.isConnected,secondDock.isConnected,window.__codexPrismInstance===instance,window.__codexPrismVersion===version];
  },{...built,instance:fresh.UI_INSTANCE});
  assert.deepEqual(result,[true,true,true,true]);
});

test('Dot wallpaper crosses nested panes without erasing bubbles or leaking onto other screens',async t=>{
  const cfg={language:'zh-CN',themeMode:'dark',wallpaper:{enabled:true,scene:'aurora'},mascot:{enabled:false}};
  const page=await fixture(t,cfg);
  page.setDefaultTimeout(4000);
  await page.addStyleTag({content:`
    .messaging-root,.thread-pane,.message-list,.conversation-footer{background:#fff}
    .messaging-root .messaging-root,.messaging-root .thread-pane{background:#0e0e11}
    .message-bubble{background:#723456;color:white}
    .combined-test{background:linear-gradient(transparent,black)}
  `});
  await page.locator('[data-app-shell-main-surface]').evaluate(main=>main.insertAdjacentHTML('beforeend',`
    <div class="thread-pane" id="other"></div>
    <div class="messaging-root messaging-embedded"><div class="workspace"><main class="thread-pane">
      <div class="messaging-root messaging-embedded"><div class="thread-pane">
        <div class="message-list"><div class="message-bubble"></div></div>
        <div class="conversation-footer"><div class="composer-wrap" data-role="composer">
          <div data-codex-composer-root><div class="transcriptBackdrop-test">
            <div class="pointer-events-none background-test combined-test"></div>
          </div></div>
        </div></div>
      </div></div>
    </main></div></div>`));
  const colors=()=>page.locator('.messaging-root,.messaging-root :is(.workspace,.thread-pane,.message-list,.conversation-footer)')
    .evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundColor));
  const paint=sel=>page.locator(sel).evaluate(n=>getComputedStyle(n).backgroundColor);
  const backdrop=()=>page.locator('.combined-test').evaluate(n=>getComputedStyle(n).backgroundImage);
  await page.waitForSelector('html[data-codex-prism-wallpaper="1"]');
  assert.deepEqual(await colors(),Array(7).fill(transparent));
  assert.equal(await backdrop(),'none');
  assert.equal(await paint('.message-bubble'),'rgb(114, 52, 86)');
  assert.equal(await paint('#other'),'rgb(255, 255, 255)');
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=appearance]').click();
  await page.getByRole('switch',{name:'Dot 背景适配',exact:true}).click();
  assert.equal((await colors())[0],'rgb(255, 255, 255)');
  assert.equal((await colors())[3],'rgb(14, 14, 17)');
  assert.match(await backdrop(),/linear-gradient/);
  assert.equal(await page.locator('html').getAttribute('data-codex-prism-title-style'),'veil');
  await hostPatch(page,{...cfg,themeMode:'light',immersiveTitle:false});
  assert.deepEqual(await colors(),Array(7).fill(transparent));
  await hostPatch(page,{...cfg,wallpaper:{enabled:false}});
  assert.notEqual((await colors())[0],transparent);
  assert.equal((await colors())[3],transparent);
});

test('Immersive title bar keeps the host menu and drag region live in each style',async t=>{
  const cfg={language:'zh-CN',themeMode:'dark',wallpaper:{enabled:true,scene:'aurora'},mascot:{enabled:false}};
  const page=await fixture(t,cfg);
  page.setDefaultTimeout(4000);
  await page.addStyleTag({content:`
    .h-toolbar-sm{position:absolute;inset:0 0 auto;height:36px;z-index:99;background:var(--codex-titlebar-tint,#050505);-webkit-app-region:drag}
    .h-toolbar-sm button{-webkit-app-region:no-drag}
  `});
  await page.locator('[data-app-shell-frame]').evaluate(frame=>{
    frame.dataset.appShellApplicationMenuBar='true';
    frame.insertAdjacentHTML('afterbegin','<div class="h-toolbar-sm"><div role="menubar"><button>文件</button></div></div>');
    frame.querySelector('button').onclick=e=>e.target.dataset.used='1';
  });
  const bar=page.locator('.h-toolbar-sm');
  const view=()=>bar.evaluate(node=>{
    const s=getComputedStyle(node);
    return [s.backgroundColor,s.backdropFilter,s.webkitAppRegion,getComputedStyle(node.firstChild).opacity,
      getComputedStyle(node.parentElement).backgroundImage];
  });
  await page.mouse.move(200,250);
  await page.waitForSelector('html[data-codex-prism-wallpaper="1"]');
  const veil=await view();
  assert.deepEqual(veil.slice(0,4),[transparent,'none','drag','0.84']);
  await bar.locator('button').click();
  assert.equal(await bar.locator('button').getAttribute('data-used'),'1');
  await page.mouse.move(200,250);
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[role=menubar]')).opacity==='1');
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=appearance]').click();
  const modes=page.getByRole('group',{name:'标题栏样式'});
  await modes.getByRole('button',{name:'通透'}).click();
  const clear=await view();
  assert.notEqual(clear[4],veil[4]);
  assert.deepEqual(clear.slice(0,4),[transparent,'none','drag','1']);
  await modes.getByRole('button',{name:'磨砂'}).click();
  const mist=await view();
  assert.notEqual(mist[0],transparent);
  assert.match(mist[1],/blur\(12px\)/);
  await page.getByRole('switch',{name:'沉浸式标题栏'}).click();
  assert.equal(await modes.count(),0);
  assert.notEqual((await view())[0],transparent);
  assert.equal(await page.locator('html').getAttribute('data-codex-prism-dot-background'),'1');
  await hostPatch(page,{...cfg,titleStyle:'mist',performanceMode:true});
  assert.equal((await view())[1],'none');
});

test('Free team supports 1–4 members, keyboard and drag reorder, per-pet outfits and the old solo preset',async t=>{
  const cfg={language:'zh-CN',dockWidth:380,motionLevel:'off',mascot:{enabled:true,group:'solo',species:'dragon'}};
  const page=await fixture(t,cfg);
  page.setDefaultTimeout(4500);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=mascot]').click();
  const toggle=name=>page.getByRole('switch',{name,exact:true});
  const actor=kind=>page.locator('[data-mascot-id="'+kind+'"]');
  const add=kind=>page.locator('.pet-gallery button[data-species="'+kind+'"]').click();
  const chip=kind=>page.locator('.team-slot[data-species="'+kind+'"]');
  const order=()=>page.locator('[data-mascot-id]').evaluateAll(els=>els
    .sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).map(a=>a.dataset.mascotId));
  const pose=kind=>actor(kind).locator('canvas').evaluate(c=>c.toDataURL());
  assert.deepEqual(await order(),['dragon']);
  await toggle('自由编队').click();
  await add('dragon');
  assert.deepEqual(await order(),['dragon']);
  await add('whale');
  await add('cat');
  assert.deepEqual(await order(),['dragon','whale','cat']);
  assert.equal(await actor('clawd').count(),0);
  await chip('cat').press('ArrowLeft');
  assert.deepEqual(await order(),['dragon','cat','whale']);
  await chip('whale').click();
  assert.deepEqual(await order(),['whale','dragon','cat']);
  await add('clawd');
  await chip('clawd').dragTo(chip('dragon'));
  assert.deepEqual(await order(),['whale','clawd','dragon','cat']);
  assert.equal(await page.locator('.team-slots').evaluate(row=>row.scrollWidth<=row.clientWidth),true);
  const plain=await Promise.all(['cat','whale','clawd','dragon'].map(pose));
  await toggle('全员冬装').click();
  const warm=await Promise.all(['cat','whale','clawd','dragon'].map(pose));
  assert.ok(plain.every((p,i)=>p!==warm[i]),'each actor must repaint in its own costume');
  assert.equal(await toggle('打字落雪').getAttribute('aria-checked'),'false');
  await page.getByRole('button',{name:'紫猫冬装',exact:true}).click();
  assert.equal(await pose('cat'),plain[0]);
  assert.equal(await pose('dragon'),warm[3]);
  await toggle('自由编队').click();
  assert.deepEqual(await order(),['dragon']);
  assert.equal(await pose('dragon'),warm[3]);
  await toggle('自由编队').click();
  assert.deepEqual(await order(),['whale','clawd','dragon','cat']);
  await toggle('全员冬装').click();
  assert.equal(await pose('dragon'),plain[3]);
});

test('Typing snow can run without costumes, stops on disable and respects reduced motion',async t=>{
  const cfg={motionLevel:'smooth',mascot:{enabled:true,group:'solo',species:'dragon',snow:true,winter:false}};
  const page=await fixture(t,cfg);
  page.setDefaultTimeout(4000);
  const stage=page.locator('#codex-prism-mascot-host');
  await stage.waitFor({state:'attached'});
  const type=()=>page.locator('.ProseMirror').evaluate(editor=>{
    editor.dispatchEvent(new InputEvent('input',{bubbles:true,data:'!'}));
    return document.querySelectorAll('.cp-flake').length;
  });
  assert.equal(await type(),3);
  await hostPatch(page,{...cfg,mascot:{...cfg.mascot,winter:true,snow:false}});
  assert.equal(await type(),0);
  await hostPatch(page,{...cfg,motionLevel:'off'});
  assert.equal(await type(),0);
});

test('Dot wallpaper reaches the anchored header and the 16px space under the editor',async t=>{
  const cfg={themeMode:'dark',wallpaper:{enabled:true,scene:'aurora'},mascot:{enabled:false}};
  const page=await fixture(t,cfg);
  page.setDefaultTimeout(4500);
  await page.waitForSelector('html[data-codex-prism-wallpaper="1"]');
  // Deliberately show one flat color behind Dot so a one-pixel seam is visible.
  // The pinned header belongs to the main pane, outside both messaging roots.
  await page.addStyleTag({content:`
    #dot-pane{position:relative;height:480px;background:#3286a8;isolation:isolate}
    #dot-pane .conversation-footer{position:absolute;inset:auto 0 0}
    #dot-pane .thread-pane{position:static}
    .composer-wrap{border-bottom:16px solid #0e0e11}
    .bg-surface{background:#0e0e11}
    .text-surface{position:absolute;inset:0 0 auto;height:144px;color:#0e0e11;
      background-image:var(--app-shell-content-fade,linear-gradient(currentColor,transparent))}
  `});
  await page.locator('[data-app-shell-main-surface]').evaluate(main=>main.insertAdjacentHTML('beforeend',`
    <div data-app-shell-main-pane id="dot-pane">
      <div class="messaging-root messaging-embedded"><main class="thread-pane">
        <div class="messaging-root messaging-embedded"></div>
        <div class="conversation-footer"><div class="composer-wrap"><div style="height:44px"></div></div></div>
      </main></div>
      <div style="display:contents">
        <div class="header-test pointer-events-none text-surface bg-[image:var(--app-shell-content-fade)]"
          style="position-anchor:--orbit-messaging-header-test"></div>
        <div class="header-test pointer-events-none" style="position-anchor:--orbit-messaging-header-test">
          <div class="group/orbit-profile"><span class="pointer-events-none absolute bg-surface"></span></div>
        </div>
      </div>
    </div>
    <div id="outside" hidden>
      <div class="header-test pointer-events-none text-surface bg-[image:var(--app-shell-content-fade)]" style="position-anchor:--other"></div>
      <div class="conversation-footer"><div class="composer-wrap"></div></div>
    </div>`));
  const styles=()=>page.evaluate(()=>{
    const css=s=>getComputedStyle(document.querySelector(s));
    const footer=css('#dot-pane .composer-wrap');
    return [css('#dot-pane .text-surface').backgroundImage,footer.borderBottomColor,
      footer.borderBottomWidth,css('#dot-pane .bg-surface').backgroundColor,
      css('#outside .text-surface').backgroundImage,css('#outside .composer-wrap').borderBottomColor];
  });
  const strip=async()=>{
    const rect=await page.locator('#dot-pane').boundingBox();
    const png=await page.screenshot({clip:{x:rect.x+50,y:rect.y,width:2,height:rect.height}});
    return page.evaluate(async encoded=>{
      const image=new Image();
      image.src='data:image/png;base64,'+encoded;
      await image.decode();
      const canvas=document.createElement('canvas');
      canvas.height=image.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(image,0,0);
      const color=y=>Array.from(ctx.getImageData(0,y,1,1).data).slice(0,3);
      return [0,72,240,464,479].map(color);
    },png.toString('base64'));
  };
  assert.deepEqual(await strip(),Array(5).fill([50,134,168]));
  const [top,bottom,height,pill,otherTop,otherBottom]=await styles();
  assert.deepEqual([top,bottom,height],['none',transparent,'16px']);
  assert.notEqual(pill,'rgb(14, 14, 17)');
  assert.match(otherTop,/linear-gradient/);
  assert.equal(otherBottom,'rgb(14, 14, 17)');
  await hostPatch(page,{...cfg,themeMode:'light',immersiveTitle:false,performanceMode:true});
  assert.deepEqual((await styles()).slice(0,3),['none',transparent,'16px']);
  for(const reset of [{dotBackground:false},{wallpaper:{enabled:false}},{enabled:false}]){
    await hostPatch(page,{...cfg,...reset});
    assert.deepEqual((await styles()).slice(0,4),[otherTop,otherBottom,'16px',otherBottom]);
  }
});

if(previousCompiler) test('26.1212 sidebar and dock update and roll back on the previous host',async t=>{
  assert.deepEqual(previousCompiler.UI_PARTS,UI_PARTS);
  const cfg={keepOpen:true,motionLevel:'off',wallpaper:{enabled:true,scene:'aurora'},mascot:{enabled:false}};
  const compile=previousCompiler.compileRuntimeBundle;
  const page=await fixture(t,cfg,workspace,compile);
  const original=await page.evaluate(inspectPrismLayout);
  const apply=async ui=>{
    const {script}=compile(cfg,ui);
    await page.evaluate(source=>Function('location',source)({protocol:'app:',host:'-',pathname:'/index.html',search:''}),script);
    await page.waitForSelector('html[data-codex-prism-wallpaper="1"]');
    assert.equal(await page.locator('#codex-prism-dock-host').count(),1);
    assert.equal(await page.locator('#codex-prism-styles').count(),1);
  };
  await apply({version:BASE_VERSION,files:uiSources()});
  await page.keyboard.press('Alt+Shift+p');
  await page.waitForSelector('#root main header[data-cp-fixed-title]',{timeout:3000});
  assert.deepEqual((await page.evaluate(inspectPrismLayout)).issues,[]);
  await apply(null);
  assert.deepEqual(await page.evaluate(inspectPrismLayout),original);
});

test('Usage switches and cache scope sync on an old UI host, survive rollback and migrate only display preferences',async t=>{
  const cfg=normalizeConfig({language:'zh-CN',motionLevel:'off',mascot:{enabled:false}});
  const legacy={...cfg};
  for(const key of ['cacheHitRate','outputTps','contextCapsule','cacheScope','hideNativeRing'])delete legacy[key];
  const ui={version:BASE_VERSION,files:uiSources()};
  const old=previousCompiler && previousCompiler.BASE_VERSION.startsWith('0.2.') ? previousCompiler : null;
  const preview=old ? old.compileRuntimeBundle(legacy,ui).script :
    compileRuntimeBundle(cfg,ui).script.replace('const initial = '+JSON.stringify(cfg)+';',()=> 'const initial = '+JSON.stringify(legacy)+';');
  const ctx=await browser.newContext();
  t.after(()=>ctx.close());
  await ctx.route('**/*',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
  const pages=await Promise.all([ctx.newPage(),ctx.newPage()]);
  const [main,second]=pages;
  const open=async (p,source)=>{
    await p.evaluate(src=>{
      window.patches=[];
      window.__codexPrismHostCall=raw=>{
        const message=JSON.parse(raw);
        if(message.type==='patchConfig')window.patches.push(message.patch);
      };
      Function('location',src)({protocol:'app:',host:'-',pathname:location.pathname,search:''});
    },source);
    await p.waitForSelector('#codex-prism-dock-host',{state:'attached'});
    await p.keyboard.press('Alt+Shift+p');
    await p.locator('[data-tab=appearance]').click();
  };
  for(const [index,p] of pages.entries()){
    p.setDefaultTimeout(4500);
    await p.goto('https://prism.invalid/'+(index?'detached-window':'index')+'.html');
    await open(p,preview);
  }
  const toggle=(p,name)=>p.getByRole('switch',{name,exact:true});
  const prefs={cacheHitRate:false,contextCapsule:true,outputTps:true,cacheScope:'request'};
  await toggle(main,'隐藏原生上下文圆环').click();
  await second.locator('[aria-label="隐藏原生上下文圆环"][aria-checked="true"]').waitFor({state:'attached'});
  assert.equal(await second.evaluate(()=>localStorage.getItem('codex-prism:ring-v1')),'1');
  await main.getByRole('button',{name:'本次请求',exact:true}).click();
  await second.locator('[aria-label="本次请求"][aria-pressed="true"]').waitFor({state:'attached'});
  await toggle(main,'缓存命中率').click();
  await second.locator('[aria-label="缓存命中率"][aria-checked="false"]').waitFor({state:'attached'});
  assert.deepEqual(await main.evaluate(()=>window.patches),[]);
  assert.deepEqual(await main.evaluate(()=>JSON.parse(localStorage.getItem('codex-prism:usage-v1'))),prefs);
  if(old){
    await open(main,old.compileRuntimeBundle(legacy).script);
    assert.equal(await toggle(main,'缓存命中率').count(),0);
  }
  await main.reload();
  await open(main,preview);
  assert.equal(await toggle(main,'缓存命中率').getAttribute('aria-checked'),'false');
  await main.evaluate(()=>localStorage.setItem('codex-prism:usage-v1',JSON.stringify({
    ...JSON.parse(localStorage.getItem('codex-prism:usage-v1')),enabled:false,outputTokens:42})));
  await main.reload();
  await open(main,compileRuntimeBundle(cfg).script);
  assert.equal(await toggle(main,'缓存命中率').getAttribute('aria-checked'),'false');
  await toggle(main,'上下文胶囊').click();
  assert.deepEqual(await main.evaluate(()=>window.patches),[{...prefs,contextCapsule:false,hideNativeRing:true}]);
  assert.equal(await main.evaluate(()=>localStorage.getItem('codex-prism:ring-v1')),null);
  assert.equal(await main.evaluate(()=>localStorage.getItem('codex-prism:usage-v1')),null);
});

test('v0.2.0 host accepts updated UI sources, keeps choices through sync, rollback and full installation',async t=>{
  const cfg=normalizeConfig({language:'zh-CN',themeMode:'dark',motionLevel:'off',
    mascot:{species:'dragon',group:'solo',enabled:true,winter:true}});
  const legacy=structuredClone(cfg);
  for(const k of ['dotBackground','immersiveTitle','titleStyle','contextCapsule','cacheHitRate','outputTps','cacheScope','hideNativeRing'])delete legacy[k];
  for(const k of ['customTeam','lineup','winterPets','snow'])delete legacy.mascot[k];
  // CI can supply an unpacked v0.2.0 ZIP. A plain checkout exercises the
  // same renderer entry points without the newer settings.
  const compiler=previousCompiler?.BASE_VERSION==='0.2.0' ? previousCompiler : null;
  const update={version:BASE_VERSION,files:uiSources()};
  const script=compiler ? compiler.compileRuntimeBundle(legacy,update).script :
    compileRuntimeBundle(cfg,update).script.replace('const initial = '+JSON.stringify(cfg)+';',()=> 'const initial = '+JSON.stringify(legacy)+';');
  assert.ok(script.includes('const initial = '+JSON.stringify(legacy)+';'));
  const ctx=await browser.newContext();
  t.after(()=>ctx.close());
  await ctx.route('**/*',route=>route.fulfill({contentType:'text/html',body:html}));
  const errors=[];
  const load=async(page,source)=>{
    await page.evaluate(source=>{
      window.patches=[];
      window.__codexPrismHostCall=raw=>{
        const msg=JSON.parse(raw);
        if(msg.type==='patchConfig')window.patches.push(msg.patch);
        if(msg.type==='resetConfig')window.reset=true;
      };
      Function('location',source)({protocol:'app:',host:'-',pathname:location.pathname,search:''});
    },source);
    await page.waitForSelector('#codex-prism-dock-host',{state:'attached'});
  };
  const open=async name=>{
    const page=await ctx.newPage();
    page.setDefaultTimeout(4600);
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('https://prism.invalid/'+name+'.html');
    await page.evaluate(()=>localStorage.setItem('codex-prism:mascot-bond-v1',JSON.stringify({
      v:1,pets:{cat:{xp:105},dragon:{xp:17}},codex:{}})));
    await load(page,script);
    return page;
  };
  const panel=async(p,tab)=>{
    await p.keyboard.press('Alt+Shift+p');
    await p.locator('[data-tab='+tab+']').click();
  };
  const toggle=(p,name)=>p.getByRole('switch',{name,exact:true});
  const main=await open('index'), second=await open('detached-window');
  await panel(main,'mascot');
  assert.equal(await toggle(main,'打字落雪').getAttribute('aria-checked'),'true');
  await toggle(main,'打字落雪').click();
  await toggle(main,'自由编队').click();
  await main.locator('.pet-gallery [data-species=cat]').click();
  await main.locator('.team-slot[data-species=cat]').click();
  assert.equal(await main.locator('.bond small').innerText(),'105 XP');
  await main.getByRole('button',{name:'小龙冬装',exact:true}).click();
  await main.locator('[data-tab=appearance]').click();
  await toggle(main,'Dot 背景适配').click();
  await main.getByRole('group',{name:'标题栏样式'}).getByRole('button',{name:'磨砂'}).click();
  await second.waitForSelector('html[data-codex-prism-title-style=mist]:not([data-codex-prism-dot-background])');
  const inspect=async p=>{
    await p.evaluate(state=>window.__codexPrismApplyHostState(state,false),{...legacy,_revision:'legacy'});
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-title-style'),'mist');
    await panel(p,'mascot');
    assert.deepEqual(await p.locator('.team-slot').evaluateAll(nodes=>nodes.map(n=>n.dataset.species)),['cat','dragon']);
    assert.equal(await toggle(p,'打字落雪').getAttribute('aria-checked'),'false');
    assert.equal(await p.getByRole('button',{name:'小龙冬装',exact:true}).getAttribute('aria-pressed'),'false');
  };
  await inspect(second);
  assert.deepEqual(await main.evaluate(()=>window.patches),[]);
  if(compiler){
    await load(main,compiler.compileRuntimeBundle(legacy).script);
    assert.equal(await main.locator('html').getAttribute('data-codex-prism-title-style'),null);
  }
  await main.reload();
  await load(main,script);
  await inspect(main);
  const full=compileRuntimeBundle(cfg).script;
  await main.reload();
  await load(main,full);
  await panel(main,'mascot');
  await toggle(main,'打字落雪').click();
  const migrated=await main.evaluate(()=>window.patches.at(-1));
  assert.deepEqual(migrated.mascot.lineup,['cat','dragon']);
  assert.equal(migrated.mascot.snow,true);
  assert.equal(migrated.dotBackground,false);
  assert.equal(migrated.titleStyle,'mist');
  assert.deepEqual(Object.keys(migrated).sort(),['dotBackground','immersiveTitle','mascot','titleStyle']);
  await main.reload();
  await load(main,full);
  assert.equal(await main.locator('html').getAttribute('data-codex-prism-title-style'),'veil');

  // A corrupt preference must never become a general host config patch.
  await second.evaluate(()=>localStorage.setItem('codex-prism:view-v1',JSON.stringify({
    enabled:false,titleStyle:'bad',mascot:{customTeam:true,lineup:['fake']}})));
  await second.reload();
  await load(second,script);
  await panel(second,'mascot');
  assert.equal(await toggle(second,'自由编队').getAttribute('aria-checked'),'false');
  await toggle(second,'全员冬装').click();
  assert.deepEqual(await second.evaluate(()=>window.patches),[]);
  await second.locator('[data-tab=system]').click();
  await second.getByRole('button',{name:'重置界面设置',exact:true}).click();
  await second.getByRole('button',{name:'重置',exact:true}).click();
  assert.deepEqual(await second.evaluate(()=>[window.reset,localStorage.getItem('codex-prism:view-v1')]),[true,null]);
  assert.deepEqual(errors,[]);
});

for(const habitat of ['auto','lantern']) test('Desktop visibility preserves the stack with '+habitat+' habitat',async t=>{
  const page=await fixture(t,{language:'zh-CN',motionLevel:'smooth',deepSleep:true,
    mascot:{enabled:true,customTeam:true,lineup:['cat','dragon','whale','clawd'],habitat}});
  page.setDefaultTimeout(4500);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=mascot]').click();
  await page.getByRole('button',{name:'叠叠乐',exact:true}).click();
  await page.waitForFunction(()=>{
    const tops=[...document.querySelectorAll('[data-mascot-id]')].map(el=>el.getBoundingClientRect().top);
    return tops.length===4 && Math.max(...tops)-Math.min(...tops)>10;
  });
  const result=await page.evaluate(()=>{
    const stage=document.querySelector('#codex-prism-mascot-host');
    const prop=stage.querySelector('.cp-rig-habitat-prop');
    const before=prop.dataset.habitatMode;
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false});
    window.dispatchEvent(new Event('blur'));
    for(const hidden of [true,false]){
      Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
      document.dispatchEvent(new Event('visibilitychange'));
    }
    const current=document.querySelector('#codex-prism-mascot-host');
    const tops=[...current.querySelectorAll('[data-mascot-id]')].map(el=>el.getBoundingClientRect().top);
    const canvases=[...current.querySelectorAll('[data-mascot-id] canvas')];
    return {
      before, fading:prop.getAnimations().length>0,
      sameStage:current===stage,
      sameProp:current.querySelector('.cp-rig-habitat-prop')===prop,
      stacked:Math.max(...tops)-Math.min(...tops)>10,
      painted:canvases.length>=4 && canvases.every(canvas=>canvas.width>0 && canvas.height>0),
    };
  });
  const {before,...state}=result;
  assert.deepEqual(state,{sameStage:true,sameProp:true,stacked:true,painted:true,fading:habitat==='auto'});
  const prop=page.locator('.cp-rig-habitat-prop');
  if(habitat==='auto'){
    await page.waitForFunction(before=>document.querySelector('.cp-rig-habitat-prop').dataset.habitatMode!==before,before);
  }else assert.equal(await prop.getAttribute('data-habitat-mode'), 'lantern');
});

test('Changing the free team order returns stacked actors to their new slots',async t=>{
  const page=await fixture(t,{language:'zh-CN',motionLevel:'smooth',mascot:{enabled:true,customTeam:true,lineup:['cat','dragon']}});
  page.setDefaultTimeout(4600);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=mascot]').click();
  await page.getByRole('button',{name:'叠叠乐',exact:true}).click();
  await page.waitForFunction(()=>{
    const rect=k=>document.querySelector('[data-mascot-id='+k+']').getBoundingClientRect();
    return Math.abs(rect('cat').top-rect('dragon').top)>10;
  });
  await page.locator('.team-slot[data-species=dragon]').click();
  await page.waitForFunction(()=>{
    const rect=k=>document.querySelector('[data-mascot-id='+k+']').getBoundingClientRect();
    return rect('cat').left-rect('dragon').left>45 && Math.abs(rect('cat').top-rect('dragon').top)<5;
  });
});

test('Title bar also follows alternate menu rows and a direct menu without tinting unrelated menus',async t=>{
  const cfg={themeMode:'dark',wallpaper:{enabled:true,scene:'aurora'},motionLevel:'off',mascot:{enabled:false}};
  const page=await fixture(t,cfg);
  await page.mouse.move(150,300);
  await page.locator('[data-app-shell-frame]').evaluate(frame=>frame.insertAdjacentHTML('afterbegin',
    '<div data-app-shell-application-menu-bar><div role="menubar"><button>File</button></div></div>'+
    '<div role="menubar"><button>Edit</button></div><section><div role="menubar"></div></section>'));
  const menus=page.locator('[role=menubar]');
  const opacity=()=>menus.evaluateAll(items=>items.map(n=>getComputedStyle(n).opacity));
  assert.deepEqual(await opacity(),['0.84','0.84','1']);
  await menus.nth(1).locator('button').focus();
  assert.deepEqual(await opacity(),['0.84','1','1']);
  await hostPatch(page,{...cfg,titleStyle:'mist'});
  const glass=await menus.evaluateAll(([wrapped,direct,other])=>[wrapped.parentElement,direct,other].map(n=>getComputedStyle(n).backdropFilter));
  assert.match(glass[0],/blur/);
  assert.match(glass[1],/blur/);
  assert.equal(glass[2],'none');
});

test('Full install drops pending preferences on reset in either storage and host event order',async t=>{
  const cfg=normalizeConfig({language:'zh-CN',mascot:{enabled:false}});
  const {script}=compileRuntimeBundle(cfg);
  const page=await browser.newPage();
  t.after(()=>page.close());
  await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:html}));
  await page.goto('https://prism.invalid/index.html');
  for(const hostFirst of [true,false]){
    const result=await page.evaluate(({script,cfg,hostFirst})=>{
      const key='codex-prism:view-v1';
      localStorage.setItem(key,JSON.stringify({dotBackground:false,immersiveTitle:true,titleStyle:'mist',
        mascot:{customTeam:false,lineup:[],winter:false,winterPets:['dragon'],snow:true}}));
      window.__codexPrismHostCall=()=>{};
      Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
      const style=()=>document.documentElement.dataset.codexPrismTitleStyle;
      const first=style();
      const host=()=>window.__codexPrismApplyHostState(cfg,false);
      const storage=()=>{
        localStorage.removeItem(key);
        window.dispatchEvent(new StorageEvent('storage',{key,newValue:null}));
      };
      if(hostFirst){host();storage();}else{storage();host();}
      const last=style();
      window.__codexPrismDispose();
      return [first,last];
    },{script,cfg,hostFirst});
    assert.deepEqual(result,['mist','veil']);
  }
});

for (const placement of ['home','thread']) {
  test('Single-line '+placement+' keeps the smooth caret centered despite forced child height',async t=>{
    const markup=html.replace('data-composer-placement="thread"','data-composer-placement="'+placement+'"')
      .replace('data-composer-surface-variant="default"','data-composer-surface-variant="default" data-composer-layout="single-line"')
      .replace('data-composer-input-layout data-rich-text-layout class','data-composer-input-layout="single-line" data-rich-text-layout="single-line" class')
      .replace('<p><br></p>','<p class="placeholder" data-placeholder="询问 ChatGPT"><br class="ProseMirror-trailingBreak"></p>')
      .replace('</style>',`
        [data-composer-surface-variant]{min-height:0;height:44px;padding:0;display:flex;align-items:center}
        [data-rich-text-layout]{width:100%;display:flex;height:20px}
        [data-composer-placement="thread"] [data-rich-text-layout]{height:36px}
        [data-composer-placement="thread"] [data-rich-text-layout]>*{padding-block:8px}
        [data-rich-text-layout]>*{flex:1;height:100%!important;min-height:0!important;overflow:hidden}
        .ProseMirror p{position:relative}
        .placeholder::before{content:attr(data-placeholder);position:absolute;inset:0 0 auto}
      </style>`);
    const page=await fixture(t,{motionLevel:'ultra',smoothCaret:true},markup);
    await page.locator('.ProseMirror').click();
    await page.waitForSelector('[data-codex-prism-caret-visible]',{timeout:2400});
    await caret(page);
    const geometry=await page.evaluate(()=>{
      const line=document.querySelector('.ProseMirror p').getBoundingClientRect();
      const mark=document.querySelector('[data-codex-prism-caret-visible]').getBoundingClientRect();
      return [line.height,mark.height,mark.top-line.top,line.bottom-mark.bottom];
    });
    assert.deepEqual(geometry,[20,14,3,3]);
  });
}

test('Smooth caret follows the empty single-line placeholder, not the wrapper or toolbar height',async t=>{
  const markup=html.replace('data-rich-text-layout class','data-rich-text-layout="single-line" class')
    .replace('data-composer-surface-variant="default"','data-composer-surface-variant="default" data-composer-layout="single-line"')
    .replace('<p><br></p>','<p class="placeholder" data-placeholder="询问 ChatGPT"><br class="ProseMirror-trailingBreak"></p>')
    .replace('</style>',`
      [data-composer-surface-variant]{min-height:0;height:44px;padding:0 14px;display:flex;align-items:center}
      [data-rich-text-layout]{--composer-editor-min-height:20px;width:100%}
      .ProseMirror{min-height:20px;font:26px/32px system-ui}
      .ProseMirror p{position:relative;white-space:pre;overflow:hidden;font:14px/20px system-ui}
      .placeholder::before{content:attr(data-placeholder);position:absolute;inset:0 0 auto}
    </style>`);
  const page=await fixture(t,{motionLevel:'smooth',smoothCaret:true},markup);
  const editor=page.locator('.ProseMirror');
  const read=async()=>{
    await page.waitForSelector('[data-codex-prism-caret-visible]',{timeout:2400});
    await caret(page);
    return editor.evaluate(e=>{
      const box=e.closest('[data-composer-surface-variant]').getBoundingClientRect();
      const r=e.parentElement.querySelector('.cp-smooth-caret').getBoundingClientRect();
      return [r.height,r.top-box.top,box.bottom-r.bottom];
    });
  };
  await editor.click();
  assert.deepEqual(await read(),[14,15,15]);
  await page.keyboard.insertText('字');
  await page.keyboard.press('Backspace');
  assert.deepEqual(await read(),[14,15,15]);
  await editor.evaluate(e=>{
    e.blur();
    e.style.font='14px/20px system-ui';
    e.parentElement.style.setProperty('--composer-editor-min-height','26px');
    const box=e.closest('[data-composer-surface-variant]');
    document.body.append(box);
    e.focus();
  });
  assert.deepEqual(await read(),[14,15,15]);
  assert.equal((await caret(page)).native,transparent);
});

const heatHome=rippleHome.replace('class="host-footer"','style="margin:100px auto 0;max-width:768px"')
  .replace('</main>','<div data-home-below-composer></div></main>');
async function enableHeat(page){
  page.setDefaultTimeout(8000);
  await page.keyboard.press('Alt+Shift+p');
  const tab=page.locator('[data-tab=appearance]');
  if(await tab.getAttribute('aria-current')!=='page')await tab.click();
  await page.getByRole('switch',{name:'记录每日 Token 用量'}).click();
  await page.keyboard.press('Alt+Shift+p');
  // Linux Chromium can finish the click before the heatmap elects its writer.
  await page.waitForFunction(async () => (await navigator.locks.query()).held
    .some(lock => lock.name.startsWith('codex-prism:heat:')));
}
const heatReport=(page,id,total,last,extra={})=>page.evaluate(({id,total,last,extra})=>{
  const usage=n=>({inputTokens:n-5,outputTokens:5,cachedInputTokens:3,reasoningOutputTokens:2});
  window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
    data:{type:'mcp-notification',method:'thread/tokenUsage/updated',hostId:'local',params:{threadId:id,turnId:'private-turn',
      tokenUsage:{total:usage(total),last:last==null?null:usage(last)},...extra}}}));
},{id,total,last,extra});
const heatPanel='#codex-prism-heatmap';
const heatWait=(page,n)=>page.waitForFunction(n=>document.querySelector('#codex-prism-heatmap [data-total]')?.dataset.total===String(n),n,{timeout:4000});
test('heatmap requires opt-in, counts only new tokens and never copies IDs or text to storage',async t=>{
  const open=await taskWindows(t,heatHome);
  const p=await open('index');
  await heatReport(p,'not-tracked',1000,60);
  assert.equal(await p.locator(heatPanel).count(),0);
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('heat'))),false);
  await enableHeat(p);
  await heatWait(p,0);
  await heatReport(p,'private-id',9000,35,{text:'never-store-this'});
  await heatReport(p,'private-id',9000,35);
  await heatReport(p,'private-id',9040,40);
  await heatReport(p,'private-id',9010,10);
  await heatReport(p,'other-private',700,null);
  await heatReport(p,'other-private',740,40);
  await heatWait(p,115);
  const panel=p.locator(heatPanel);
  assert.equal(await panel.locator('[data-active]').textContent(),'1');
  assert.equal(await panel.locator('[data-sessions]').textContent(),'2');
  await p.waitForFunction(()=>!!localStorage.getItem('codex-prism:heat-days-v1'));
  assert.doesNotMatch(await p.evaluate(()=>JSON.stringify([localStorage,sent])),/private|never-store|not-tracked/);
  const daily=await p.evaluate(()=>JSON.parse(localStorage.getItem('codex-prism:heat-days-v1')));
  assert.deepEqual(Object.values(daily),[[115,2]]);
  assert.match(Object.keys(daily)[0],/^\d{4}-\d\d-\d\d$/);
  await p.evaluate(()=>document.querySelector('[data-composer-placement]').dataset.composerPlacement='thread');
  await panel.waitFor({state:'detached'});
  await p.evaluate(()=>document.querySelector('[data-composer-placement]').dataset.composerPlacement='home');
  await heatWait(p,115);
});

test('heatmap merges overlapping and detached-only reports exactly once and clears every window',async t=>{
  const open=await taskWindows(t,heatHome);
  const a=await open('index'),b=await open('detached-window');
  await enableHeat(a);
  await heatWait(b,0);
  await Promise.all([a,b].map(p=>heatReport(p,'private-thread',1200,120)));
  await heatReport(b,'private-thread',1260,60);
  await heatReport(a,'private-a',700,25);
  await heatReport(b,'private-b',200,30);
  await Promise.all([a,b].map(p=>heatWait(p,235)));
  await b.waitForTimeout(400);
  for(const p of [a,b]){
    assert.equal(await p.locator(heatPanel+' [data-total]').getAttribute('data-total'),'235');
    assert.equal(await p.locator(heatPanel+' [data-sessions]').textContent(),'3');
    assert.doesNotMatch(await p.evaluate(()=>JSON.stringify([localStorage,sent])),/private-thread|private-a|private-b|private-turn/);
  }
  await a.close();
  await heatReport(b,'private-thread',1300,40);
  await heatWait(b,275);
  await b.keyboard.press('Alt+Shift+p');
  const tab=b.locator('[data-tab=appearance]');
  if(await tab.getAttribute('aria-current')!=='page')await tab.click();
  await b.getByRole('button',{name:'清空记录'}).click();
  await b.getByRole('button',{name:'确认清空'}).click();
  await heatWait(b,0);
  await b.waitForTimeout(400);
  assert.equal(await b.evaluate(()=>localStorage.getItem('codex-prism:heat-days-v1')),null);
  await b.getByRole('switch',{name:'记录每日 Token 用量'}).click();
  await b.locator(heatPanel).waitFor({state:'detached'});
  await heatReport(b,'private-b',700,500);
  await b.waitForTimeout(350);
  assert.equal(await b.evaluate(()=>localStorage.getItem('codex-prism:heat-days-v1')),null);
});

test('home heatmap filters by local calendar days and shows exact accessible tooltips at narrow widths',async t=>{
  const open=await taskWindows(t,heatHome),p=await open('index');
  const setDate=(month,day)=>p.clock.setFixedTime(new Date(2026,month-1,day,12));
  await setDate(10,2);await enableHeat(p);
  await heatReport(p,'A',50,50);await heatWait(p,50);
  await setDate(11,30);await heatReport(p,'A',200,150);await heatWait(p,200);
  await setDate(12,18);await heatReport(p,'B',9000,1000);await heatWait(p,1200);
  const panel=p.locator(heatPanel);
  assert.equal(await panel.locator('[data-active]').textContent(),'3');
  await panel.getByRole('button',{name:'近 7 天'}).click();
  await heatWait(p,1000);
  await panel.getByRole('button',{name:'近 30 天'}).click();
  await heatWait(p,1150);
  assert.equal(await panel.locator('[data-active]').textContent(),'2');
  await panel.getByRole('button',{name:'全部'}).click();
  await heatWait(p,1200);
  const today=panel.locator('[data-day="2026-12-18"]');
  await today.hover();
  assert.match(await panel.locator('output').innerText(),/12.*18.*1,000/);
  await today.focus();await p.keyboard.press('ArrowUp');
  assert.match(await panel.locator('output').innerText(),/12.*17.*0/);
  await p.setViewportSize({width:660,height:700});
  assert.ok(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+1 && n.getBoundingClientRect().right<=innerWidth));
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await panel.count(),0);
});

test('heatmap drops expired days, survives hidden cards and excludes paused usage after restart',async t=>{
  const open=await taskWindows(t,heatHome);
  const p=await open('index');
  await p.clock.setFixedTime(new Date(2025,0,4,12));
  await enableHeat(p);
  await heatReport(p,'old',55,55);await heatWait(p,55);
  await p.keyboard.press('Alt+Shift+p');
  await p.getByRole('switch',{name:'首页显示热力图'}).click();
  await p.locator(heatPanel).waitFor({state:'detached'});
  await p.clock.setFixedTime(new Date(2026,2,4,12));
  await heatReport(p,'new',120,120);
  await p.waitForFunction(()=>localStorage.getItem('codex-prism:heat-days-v1')?.includes('2026-03-04'));
  const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('codex-prism:heat-days-v1')));
  assert.deepEqual(data,{'2026-03-04':[120,1]});
  await p.getByRole('switch',{name:'首页显示热力图'}).click();
  await heatWait(p,120);
  await p.getByRole('switch',{name:'记录每日 Token 用量'}).click();
  await heatReport(p,'new',5100,50);
  await p.close();
  const again=await open('index');
  await again.clock.setFixedTime(new Date(2026,2,4,13));
  assert.equal(await again.locator(heatPanel).count(),0);
  await enableHeat(again);await heatWait(again,120);
  await heatReport(again,'new',5140,40);
  await heatWait(again,160);
});

test('home heatmap sits above the project rail with clearance for pets and never covers the input',async t=>{
  const markup=heatHome.replace('<div data-home-footer><div data-thread-composer-backdrop>',
    '<div data-home-footer style="display:flex;flex-direction:column;gap:8px"><div data-home-feed-composer style="display:contents">')
    .replace('<div data-composer-placement="home">','<div data-composer-placement="home"><div data-composer-utility-rail style="height:40px">Projects</div>')
    .replace('<div data-home-below-composer></div>','<div data-home-below-composer><div data-placement="below-composer"></div></div>');
  const open=await taskWindows(t,markup);
  const page=await open('index');
  await enableHeat(page);await heatWait(page,0);
  for(const width of [1082,740,1380]){
    await page.setViewportSize({width,height:747});
    const result=await page.evaluate(()=>{
      const rect=sel=>document.querySelector(sel).getBoundingClientRect();
      const map=rect('#codex-prism-heatmap'),rail=rect('[data-composer-utility-rail]'),editor=rect('[data-composer-surface-variant]');
      return {gap:rail.top-map.bottom,left:map.left-editor.left,right:map.right-editor.right,top:map.top,
        visible:editor.bottom<=innerHeight,duplicates:document.querySelectorAll('#codex-prism-heatmap').length};
    });
    assert.ok(result.gap>=36 && result.gap<64 && result.top>=0 && result.visible,JSON.stringify(result));
    assert.ok(Math.abs(result.left)<1 && Math.abs(result.right)<1 && result.duplicates===1,JSON.stringify(result));
  }
});

// The desktop integration ships with the daemon, independently of the signed UI bundle.
test('Wallpaper Engine dock restores selection, audio, disabled and playback mode independently',async t=>{
  const {controls}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  page.setDefaultTimeout(4000);
  const cards=[{id:'1',kind:'scene',title:'Lake',audio:true},{id:'2',kind:'video',title:'River',audio:false}];
  const attach=async state=>page.evaluate('('+controls.toString()+')('+JSON.stringify(state)+','+JSON.stringify(cards)+')');
  await page.evaluate(()=>{window.__codexPrismHostCall=value=>{const msg=JSON.parse(value);if(msg.type==='enginePreferences')window.saved=msg}});
  const initial={uid:'1',on:true,mode:'live',audible:true};
  assert.equal(await attach(initial),true);
  assert.equal(await attach(initial),false);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=wallpaper]').click();
  const card=page.locator('#prism-wallpaper-engine');
  const switches=card.locator('[role=switch]');
  assert.equal(await switches.last().getAttribute('aria-checked'),'true');
  await switches.first().click();
  const off=await page.evaluate(()=>window.saved);
  assert.deepEqual(off,{type:'enginePreferences',...initial,on:false});
  await page.evaluate(()=>window.__codexPrismEnginePanel.dispose());
  await attach(off);
  assert.equal(await switches.first().getAttribute('aria-checked'),'false');
  assert.equal(await card.locator('[data-mode=live]').getAttribute('aria-pressed'),'true');
  await switches.first().click();
  assert.equal(await switches.last().getAttribute('aria-checked'),'true');
  await switches.last().click();
  assert.equal(await page.evaluate(()=>window.saved.audible),false);
  await card.locator('[data-mode=eco]').click();
  await card.locator('[aria-label=River]').click();
  assert.deepEqual(await page.evaluate(()=>window.saved),{type:'enginePreferences',uid:'2',on:true,mode:'eco',audible:false});
  assert.equal(await switches.last().isDisabled(),true);
  await page.evaluate(()=>window.__codexPrismEnginePanel.dispose());
  assert.equal(await card.count(),0);
});

test('Wallpaper Engine replays cached JPEGs, filters blank frames and disposes pending decodes',async t=>{
  const {mount}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  assert.equal(await page.evaluate('('+mount.toString()+')(true,17)'),true);
  const result=await page.evaluate(async()=>{
    const api=window.__codexPrismEngineMedia;
    const sample=document.createElement('canvas');
    sample.width=160;sample.height=90;
    const ctx=sample.getContext('2d');
    function pack(color){
      ctx.fillStyle=color;ctx.fillRect(0,0,160,90);
      return sample.toDataURL('image/jpeg',.84).split(',')[1];
    }
    const normal=pack('#336699'),blank=pack('#ffffff');
    api.frame(16,normal);
    api.frame(17,blank);
    for(let i=0;i<60&&!api.stats.rejected;i++)await new Promise(r=>setTimeout(r,15));
    for(let i=0;i<575;i++)api.frame(17,normal);
    for(let i=0;i<100&&api.stats.frames<6;i++)await new Promise(r=>setTimeout(r,20));
    const count=api.stats.frames;
    api.clean();
    await new Promise(r=>setTimeout(r,120));
    return {count,stats:api.stats,removed:!window.__codexPrismEngineMedia&&!document.querySelector('#codex-prism-wallpaper-layer canvas.cp-wp-media')};
  });
  assert.equal(result.stats.cached,576);
  assert.equal(result.stats.rejected,1);
  assert.ok(result.stats.loops>=1&&result.count>=6);
  assert.equal(result.count,result.stats.frames);
  assert.ok(result.removed);
});

test('Ordinary wallpaper gallery stays usable without Wallpaper Engine and requests it only on demand',async t=>{
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  page.setDefaultTimeout(4500);
  await page.evaluate(cfg=>{
    window.__codexPrismApplyHostState(cfg,false,true);
    window.events=[];window.__codexPrismHostCall=v=>events.push(JSON.parse(v).type);
  },normalizeConfig({wallpaper:{enabled:true,scene:'aurora'}}));
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=motion]').click();
  assert.equal(await page.evaluate(()=>events.includes('engineGallery')),false);
  await page.locator('[data-tab=wallpaper]').click();
  assert.equal(await page.evaluate(()=>events.filter(x=>x==='engineGallery').length),1);
  assert.equal(await page.locator('#prism-wallpaper-engine').count(),0);
  assert.equal(await page.locator('.scene-tile').count(),7);
  await page.locator('.scene-tile .preview').last().click();
  assert.equal(await page.evaluate(()=>!!document.querySelector('#codex-prism-wallpaper-layer img.cp-wp-media')),true);
  assert.equal(await page.evaluate(()=>events.includes('enginePreferences')),false);
});

test('Wallpaper Engine respects image backdrop blur policy and yields to a regular wallpaper',async t=>{
  const {controls,mount}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{blurSaver:true,wallpaper:{enabled:true,scene:'aurora'}});
  page.setDefaultTimeout(4000);
  await page.evaluate('('+controls.toString()+')({uid:"1",on:true,mode:"eco",audible:false},[{id:"1",kind:"scene",title:"Lake",audio:false}])');
  await page.evaluate('('+mount.toString()+')(true,0)');
  const pauses=await page.evaluate(()=>{
    let focus=false;
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>focus});
    window.dispatchEvent(new Event('blur'));
    const away=window.__codexPrismEngineMedia.tick().paused;
    focus=true;window.dispatchEvent(new Event('focus'));
    return [away,window.__codexPrismEngineMedia.tick().paused];
  });
  assert.deepEqual(pauses,[true,false]);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=wallpaper]').click();
  await page.locator('.scene-tile .preview').last().click();
  assert.deepEqual(await page.evaluate(()=>[window.__codexPrismEnginePanel.read(-1,'').on,!!window.__codexPrismEngineMedia]),[false,false]);
});

test('Wallpaper Engine fits portrait videos on wide screens and releases the backdrop on resize or cleanup',async t=>{
  const {movie}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora',fit:'cover'}});
  page.setDefaultTimeout(4000);
  await page.setViewportSize({width:1500,height:800});
  await page.evaluate(()=>{
    window.__codexPrismEnginePanel={read:()=>({revision:0})};
    const create=document.createElement.bind(document);
    document.createElement=(tag,...args)=>{
      const el=create(tag,...args);
      if(tag==='video') {
        Object.defineProperties(el,{videoWidth:{value:1080},videoHeight:{value:2340}});
        window.testMovie=el;
      }
      return el;
    };
  });
  assert.equal(await page.evaluate('('+movie.toString()+')(0)'),true);
  await page.evaluate(()=>window.testMovie.onloadeddata());
  const fit=()=>page.evaluate(()=>[getComputedStyle(window.testMovie).objectFit,document.querySelectorAll('.we-video-backdrop').length]);
  assert.deepEqual(await fit(),['contain',1]);
  await page.setViewportSize({width:500,height:1050});
  await page.waitForFunction(()=>!document.querySelector('.we-video-backdrop'));
  assert.deepEqual(await fit(),['cover',0]);
  await page.setViewportSize({width:1500,height:800});
  await page.waitForSelector('.we-video-backdrop');
  await page.evaluate(()=>window.__codexPrismEngineMedia.clean());
  assert.equal(await page.locator('.we-video-backdrop,.we-gallery-video').count(),0);
});

test('Wallpaper Engine keeps the gallery scroll position after a slider change',async t=>{
  const {controls}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  page.setDefaultTimeout(4000);
  await page.setViewportSize({width:1080,height:650});
  await page.evaluate('('+controls.toString()+')({uid:"1",on:false,mode:"eco",audible:false},[{id:"1",kind:"web",title:"Lake",audio:false}])');
  await page.keyboard.press('Alt+Shift+p');
  const tab=page.locator('[data-tab=wallpaper]'),main=page.locator('.dock-main');
  await tab.click();
  await page.locator('#prism-wallpaper-engine').waitFor();
  const top=()=>main.evaluate(m=>m.scrollTop);
  const slider=page.locator('input[data-focus=convOverlay]');
  await main.evaluate(m=>{m.scrollTop=m.scrollHeight;});
  const before=await top(),value=await slider.inputValue();
  assert.ok(before>0);
  await slider.press('ArrowRight');
  assert.notEqual(await slider.inputValue(),value);
  assert.equal(await top(),before);
  await tab.click();
  assert.equal(await top(),0);
});

test('Wallpaper Engine labels Web previews, shows only the cover and cleans up when disabled',async t=>{
  const {controls,movie}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  page.setDefaultTimeout(4000);
  await page.evaluate('('+controls.toString()+')({uid:"1",on:true,mode:"eco",audible:false},[{id:"1",kind:"web",title:"Lake",audio:false}])');
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=wallpaper]').click();
  const card=page.locator('#prism-wallpaper-engine');
  await card.locator('[data-filter=web]').click();
  assert.match(await card.locator('.we-pick').innerText(),/预览|Preview/);
  assert.equal(await page.evaluate('('+movie.toString()+')(0,"image/png")'),true);
  await page.evaluate(()=>{
    const m=window.__codexPrismEngineMedia;
    const c=document.createElement('canvas');c.width=48;c.height=32;
    m.append(0,c.toDataURL().split(',')[1]);m.append(0,'');
  });
  await page.waitForFunction(()=>document.querySelector('img.we-gallery-video')?.naturalWidth===48);
  await card.locator('[role=switch]').first().click();
  assert.equal(await page.locator('.we-gallery-video').count(),0);
});

test('Wallpaper Engine streams a final partial read, bounds readahead and releases the loop on disposal', async t=>{
  const {windowedVideo}=await import('../src/daemon/wallpaper-engine/webm.mjs');
  const page=await fixture(t);
  await page.evaluate('window.makeLoop = ('+windowedVideo.toString()+')');
  const result=await page.evaluate(async()=>{
    const video=Object.assign(new EventTarget(),{currentTime:0});
    const stats={}, chunks=[], revoked=[];
    let first=0, end=0, removed=0;
    const sourceBuffer=Object.assign(new EventTarget(),{
      timestampOffset:0,
      getRanges(){return {length:end?1:0,start:()=>first,end:()=>end}},
      appendBuffer(bytes){
        chunks.push(bytes.byteLength);
        end=this.timestampOffset+12;
        this.buffered=this.getRanges();
        queueMicrotask(()=>this.dispatchEvent(new Event('updateend')));
      },
      remove(a,b){
        first=b;
        queueMicrotask(()=>this.dispatchEvent(new Event('updateend')));
      },
    });
    sourceBuffer.buffered=sourceBuffer.getRanges();
    window.MediaSource=class extends EventTarget {
      static isTypeSupported(){return true}
      readyState='open';
      constructor(){super();queueMicrotask(()=>this.dispatchEvent(new Event('sourceopen')))}
      addSourceBuffer(){return sourceBuffer}
      removeSourceBuffer(){removed++}
    };
    const input=URL.createObjectURL(new Blob([new Uint8Array(3197)]));
    const revoke=URL.revokeObjectURL.bind(URL);
    URL.createObjectURL=()=> 'blob:player';
    URL.revokeObjectURL=url=>revoked.push(url);
    const player=window.makeLoop(video,input,stats,1/60,()=>{});
    const wait=async n=>{
      for(let i=0;i<100&&chunks.length<n;i++)await new Promise(resolve=>setTimeout(resolve,10));
    };
    await wait(1);
    const paused=chunks.length;
    video.currentTime=11.75;
    video.dispatchEvent(new Event('timeupdate'));
    await wait(2);
    player.dispose();player.dispose();
    video.dispatchEvent(new Event('timeupdate'));
    revoke(input);
    return {paused,chunks,loops:stats.loops,removed,revoked,active:stats.windowed};
  });
  assert.deepEqual(result,{paused:1,chunks:[3197,3197],loops:1,removed:1,revoked:['blob:player'],active:false});
});

test('Wallpaper Engine keeps local native playback when streaming is unavailable or a read fails',async t=>{
  const {windowedVideo}=await import('../src/daemon/wallpaper-engine/webm.mjs');
  const page=await fixture(t);
  await page.evaluate('window.startLocalLoop = ('+windowedVideo.toString()+')');
  assert.deepEqual(await page.evaluate(async()=>{
    const stats={},v=Object.assign(new EventTarget(),{currentTime:0,load(){}});
    let resumes=0,reads=0;
    const start=url=>window.startLocalLoop(v,url,stats,1/60,()=>resumes++);
    window.MediaSource=class extends EventTarget {
      static isTypeSupported(){return false}
      constructor(){super();queueMicrotask(()=>this.dispatchEvent(new Event('sourceopen')))}
      addSourceBuffer(){return Object.assign(new EventTarget(),{buffered:{length:0}})}
    };
    URL.createObjectURL=()=>'blob:window';
    window.fetch=async()=>{reads++;throw Error('unsupported stream')};
    const disabled=start('blob:input');
    MediaSource.isTypeSupported=()=>true;
    const remote=start('https://example.invalid/video.webm');
    const player=start('blob:input');
    await new Promise(resolve=>setTimeout(resolve,20));
    player.dispose();
    return [disabled===undefined,remote===undefined,reads,resumes,v.src,v.loop,stats.windowed];
  }),[true,true,1,1,'blob:input',true,false]);
});

test('IME keeps cached scenes moving on the same canvas with pause off and skips corrupt frames',async t=>{
  const {mount}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const {page,update}=await playingPaper(t,{inputPriority:false,adaptiveFps:true,freezeOnScroll:false});
  await page.evaluate('('+mount.toString()+')(true,17)');
  await page.evaluate(()=>{
    const sample=document.createElement('canvas');
    sample.width=160;sample.height=90;
    const ctx=sample.getContext('2d');
    ctx.fillStyle='#18273b';ctx.fillRect(0,0,160,90);
    window.sceneSample=sample.toDataURL('image/jpeg').split(',')[1];
    window.__codexPrismEngineMedia.frame(17,window.sceneSample);
  });
  await page.waitForFunction(()=>window.__codexPrismEngineMedia.stats.frames===1);
  await page.evaluate(()=>{
    window.firstScene=document.querySelector('#codex-prism-wallpaper-layer canvas.cp-wp-media');
    window.__codexPrismEngineMedia.frame(17,'AA==');
  });
  await page.waitForFunction(()=>window.__codexPrismEngineMedia.stats.rejected===1);
  await page.evaluate(()=>{
    for(let i=0;i<574;i++)window.__codexPrismEngineMedia.frame(17,window.sceneSample);
  });
  await page.waitForFunction(()=>window.__codexPrismEngineMedia.stats.frames>=4);
  const editor=page.locator('.ProseMirror');
  await editor.focus();
  const hint=()=>page.evaluate(()=>!!document.querySelector('video.cp-wp-media').__cpTypingBudget);
  await editor.dispatchEvent('compositionstart');
  assert.equal(await hint(),true);
  const before=await page.evaluate(()=>window.__codexPrismEngineMedia.stats.frames);
  await page.waitForFunction(n=>window.__codexPrismEngineMedia.stats.frames>=n+4,before);
  assert.deepEqual(await page.evaluate(()=>[window.__codexPrismEngineMedia.tick(false).paused,
    window.firstScene===document.querySelector('#codex-prism-wallpaper-layer canvas.cp-wp-media'),
    getComputedStyle(window.firstScene).visibility,getComputedStyle(document.querySelector('video.cp-wp-media')).visibility]),
    [false,true,'visible','hidden']);
  await editor.dispatchEvent('compositionend');
  await page.waitForFunction(()=>!document.querySelector('video.cp-wp-media').__cpTypingBudget);
  const scrollHint=()=>page.evaluate(()=>!!document.querySelector('video.cp-wp-media').__cpScrollBudget);
  await page.locator('[data-app-action-timeline-scroll]').dispatchEvent('scroll');
  assert.equal(await scrollHint(),true);
  assert.equal(await page.evaluate(()=>window.__codexPrismEngineMedia.tick(false).paused),false);
  await page.waitForFunction(()=>!document.querySelector('video.cp-wp-media').__cpScrollBudget);
  await update({adaptiveFps:false});
  await editor.dispatchEvent('compositionstart');
  assert.equal(await hint(),false);
  await editor.dispatchEvent('compositionend');
  await page.evaluate(()=>window.__codexPrismEngineMedia.clean());
});

test('Wallpaper Engine softens repeated textured flashes but allows lasting bright scenes',async t=>{
  const {mount}=await import('../src/daemon/wallpaper-engine/renderer.mjs');
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  await page.evaluate('('+mount.toString()+')(false,3)');
  const result=await page.evaluate(async()=>{
    const api=window.__codexPrismEngineMedia;
    const sample=document.createElement('canvas');
    sample.width=160;sample.height=90;
    const ctx=sample.getContext('2d');
    async function step(color,accent=color){
      ctx.fillStyle=color;ctx.fillRect(0,0,160,90);
      ctx.fillStyle=accent;ctx.fillRect(0,0,30,90);
      const n=api.stats.frames+api.stats.rejected;
      api.frame(3,sample.toDataURL('image/jpeg',.9).split(',')[1]);
      for(let i=0;i<100&&api.stats.frames+api.stats.rejected===n;i++)await new Promise(r=>setTimeout(r,10));
      return document.querySelector('#codex-prism-wallpaper-layer canvas.cp-wp-media').getContext('2d').getImageData(600,300,1,1).data[1];
    }
    const dark=await step('#101010');
    const grey=await step('#b1b1b1','#b3b3b3');
    const burst=await step('#fafafa','#aaaabb');
    const next=await step('#fafafa','#aaaabb');
    const recover=await step('#101010');
    let day;
    for(let i=0;i<8;i++)day=await step('#eeeeee','#bbbbaa');
    const base=getComputedStyle(document.documentElement).backgroundColor;
    api.clean();
    return {dark,grey,burst,next,recover,day,base,stats:api.stats};
  });
  assert.equal(result.grey,result.dark);
  assert.equal(result.stats.rejected,1);
  assert.ok(result.burst<36&&result.next<70&&result.recover<20&&result.day>230,JSON.stringify(result));
  assert.notEqual(result.base,'rgba(0, 0, 0, 0)');
});
test('Usage stays aligned on the first layout after Enter in each pane and during animated collapse',async t=>{
  const page=await twoChatPanes(t,true);
  page.setDefaultTimeout(6500);
  if(!await page.evaluate(()=>CSS.supports('anchor-scope:--cp-toolbar') && CSS.supports('top:anchor(--cp-toolbar center)'))){
    t.skip('Native anchor positioning unavailable');return;
  }
  await page.evaluate(()=>{
    const boxes=[...document.querySelectorAll('section[data-side] [data-composer-surface-variant]')];
    const center=node=>{const r=node.getBoundingClientRect();return r.top+r.height/2};
    window.alignment=()=>boxes.map(box=>{
      const button=box.querySelector('[data-composer-navigation-target="permissions"]') || box.querySelector('#ring');
      return center(box.querySelector('.cp-usage'))-center(button);
    });
    boxes.forEach((box,i)=>{
      const lead=box.querySelector('[data-composer-leading-controls]');
      lead.style.display='flex';lead.querySelector('button').style.width='26px';
      lead.insertAdjacentHTML('beforeend','<button data-composer-navigation-target="permissions" style="width:76px">完全访问</button>');
      box.querySelector('[data-composer-body]').style.height=i?'48px':'36px';
      const editor=box.querySelector('.ProseMirror');
      editor.textContent='one\ntwo\nthree\nfour';
      editor.style.height='72px';
      if(i)editor.style.transition='height 180ms linear';
      editor.addEventListener('keydown',ev=>{
        if(ev.key!=='Enter')return;
        ev.preventDefault();
        // Read the first collapsed layout before a scheduled JS refresh can fix it.
        requestAnimationFrame(()=>{
          editor.textContent='';
          editor.style.height='40px';
          window.offsets=[alignment()];
          const watch=new ResizeObserver(()=>offsets.push(alignment()));
          watch.observe(editor);
          window.observer=watch;
        });
      });
    });
  });
  await page.waitForFunction(()=>document.querySelectorAll('.cp-usage[data-cp-after-permissions]').length===2 &&
    alignment().every(n=>Math.abs(n)<1));
  for(const side of ['L','R']){
    const editor=page.locator('section[data-side='+side+'] .ProseMirror');
    await editor.press('Enter');
    await page.waitForFunction(side=>document.querySelector('section[data-side='+side+'] .ProseMirror').offsetHeight===40,side);
    const offsets=await page.evaluate(()=>{observer.disconnect();return offsets.concat([alignment()])});
    assert.ok(offsets.flat().every(d=>Math.abs(d)<1),JSON.stringify(offsets));
  }
});

test('Usage follows the permissions button, wraps on narrow layouts and falls back when it disappears',async t=>{
  const page=await usageFixture(t);
  await populateUsage(page);
  page.setDefaultTimeout(3500);
  await page.locator('[data-composer-leading-controls]').evaluate(group=>{
    group.style.display='flex';
    group.querySelector('button').style.width='28px';
    group.insertAdjacentHTML('beforeend','<button data-composer-navigation-target="permissions" style="width:76px">完全访问</button>');
  });
  const permissions=page.locator('[data-composer-navigation-target="permissions"]');
  const aligned=async()=>{
    await page.waitForFunction(()=>{
      const bar=document.querySelector('.cp-usage[data-cp-after-permissions]');
      if(!bar)return false;
      const r=bar.getBoundingClientRect(),p=document.querySelector('[data-composer-navigation-target="permissions"]').getBoundingClientRect();
      return Math.abs(r.left-p.right-7*bar.currentCSSZoom)<1.5 && Math.abs(r.top+r.bottom-p.top-p.bottom)<3 &&
        r.right<document.querySelector('#ring').getBoundingClientRect().left;
    });
    await permissions.click({trial:true});
    await page.locator('[data-selected-reasoning-effort]').click({trial:true});
  };
  await aligned();
  await permissions.evaluate(el=>{el.style.width='115px'});
  await aligned();
  await page.locator('[data-composer-surface-variant]').evaluate(box=>{
    box.parentElement.style.zoom='1.25';
    window.report();
  });
  await aligned();
  await page.setViewportSize({width:690,height:610});
  await page.waitForSelector('.cp-usage[data-cp-stats="row"]:not([data-cp-after-permissions])');
  await permissions.click({trial:true});
  await page.locator('#send').click({trial:true});
  await page.setViewportSize({width:1350,height:780});
  await aligned();
  await permissions.evaluate(el=>el.remove());
  await page.waitForSelector('.cp-usage[data-cp-stats="inline"]:not([data-cp-after-permissions])');
});
test('Usage avoids a resized model picker even if the ring and composer keep their size',async t=>{
  const page=await usageFixture(t);
  const model=page.locator('[data-selected-reasoning-effort]');
  await page.waitForTimeout(180);
  for(const width of [240,420,110]){
    await model.evaluate((el,w)=>{el.style.width=w+'px'},width);
    await page.waitForTimeout(180);
    const r=await model.evaluate(el=>{
      const bar=document.querySelector('.cp-usage').getBoundingClientRect(),b=el.getBoundingClientRect();
      return {overlap:bar.right>b.left&&bar.left<b.right&&bar.top<b.bottom&&bar.bottom>b.top,clickable:el.contains(document.elementFromPoint(b.left+8,b.top+b.height/2))};
    });
    assert.deepEqual(r,{overlap:false,clickable:true});
  }
});
for(const hideNativeRing of [false,true])test('Usage stays aligned under composer zoom, hideNativeRing='+hideNativeRing,async t=>{
  const page=await usageFixture(t,{hideNativeRing});
  const results=[];
  for(const zoom of [1.1,1.25,0.9,1]){
    await page.evaluate(z=>{
      const box=document.querySelector('[data-composer-surface-variant]');
      box.style.width='736px';
      box.parentElement.style.zoom=z;
      box.style.paddingTop=z===1.25?'52px':'8px';
      window.report();
    },zoom);
    await page.waitForTimeout(200);
    results.push(await page.evaluate(()=>{
      const bar=document.querySelector('.cp-usage'),a=bar.getBoundingClientRect();
      const b=document.querySelector('#ring').getBoundingClientRect();
      const el=document.querySelector('[data-selected-reasoning-effort]'),m=el.getBoundingClientRect();
      return {zoom:bar.currentCSSZoom,mode:bar.dataset.cpStats,gap:b.left-a.right,dy:(a.top+a.bottom-b.top-b.bottom)/2,
        clickable:el.contains(document.elementFromPoint(m.left+4,m.top+m.height/2))};
    }));
  }
  for(const r of results)assert.ok(r.mode==='inline'&&Math.abs(r.gap-9*r.zoom)<1.5&&Math.abs(r.dy)<1.5&&r.clickable,JSON.stringify(results));
});
test('Cache details stay clear of a zoomed toolbar in narrow and wide layouts',async t=>{
  const page=await usageFixture(t);
  await populateUsage(page);
  page.setDefaultTimeout(3000);
  for(const [width,mode] of [[1350,'inline'],[690,'row']]){
    await page.setViewportSize({width,height:720});
    await page.evaluate(()=>{document.body.style.zoom='1.1';window.report()});
    await page.waitForSelector('.cp-usage[data-cp-stats='+mode+']');
    await page.locator('.cp-usage').press('Enter');
    await page.waitForSelector('#codex-prism-cache-details');
    const state=await page.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const tip=rect('#codex-prism-cache-details'),bar=rect('.cp-usage'),model=rect('[data-selected-reasoning-effort]');
      return {bottom:tip.bottom,top:tip.top,limit:Math.min(bar.top,model.top),left:tip.left,right:tip.right};
    });
    assert.ok(state.left>=0&&state.right<=width&&state.top>=0&&state.bottom<=state.limit,JSON.stringify(state));
    await page.keyboard.press('Escape');
    await page.locator('.cp-usage').blur();
  }
});
test('Smooth caret stays aligned after editor zoom and font changes',async t=>{
  const page=await editor(t);
  for(const [zoom,font] of [[1,14],[1,16],[1.1,16],[1.25,16],[0.9,14]]){
    await page.evaluate(([z,f])=>{
      const ed=document.querySelector('.ProseMirror');
      ed.closest('[data-composer-surface-variant]').style.zoom=z;
      ed.style.fontSize=f+'px';
      ed.querySelector('p').style.fontSize=f+'px';
    },[zoom,font]);
    await page.keyboard.press('Control+a');
    await page.keyboard.type('Prism test 0123456789');
    await page.waitForTimeout(280);
    const r=await caret(page);
    assert.ok(r.visible && Math.abs(r.x-r.target)<1,JSON.stringify({zoom,font,r}));
  }
});

test('Zoomed multiline caret follows Chinese composition and scrolling',async t=>{
  const page=await editor(t);
  await page.evaluate(()=>{document.body.style.zoom='1.25'});
  await page.keyboard.insertText(('\n测试换行').repeat(10));
  const ime=await page.context().newCDPSession(page);
  await ime.send('Input.imeSetComposition',{text:'nihao',selectionStart:5,selectionEnd:5});
  assert.ok((await caret(page)).visible);
  await ime.send('Input.insertText',{text:'你好'});
  await page.waitForTimeout(240);
  const pos=await page.evaluate(()=>{
    const r=document.querySelector('[data-codex-prism-caret-visible]').getBoundingClientRect();
    const line=getSelection().getRangeAt(0).getBoundingClientRect();
    const parent=document.querySelector('[data-composer-input-layout]');
    return {dy:Math.abs((r.y+r.height/2)-(line.y+line.height/2)),dx:Math.abs(r.x-line.x),scroll:parent.scrollTop};
  });
  assert.ok(pos.scroll>0 && pos.dx<1.5 && pos.dy<1.5,JSON.stringify(pos));
});

test('Application menu pairs native background and text when Prism overrides the host theme',async t=>{
  for(const host of ['light','dark']){
    const page=await fixture(t,{motionLevel:'off'},html.replace(/data-theme="(light|dark)"/,'data-theme="'+host+'"'));
    await page.evaluate(host=>{
      const root=document.documentElement;
      root.style.setProperty('--app-color-background-application-menu',host==='light'?'#f8f8f9':'#1f1f1f');
      const menu=document.createElement('div');
      menu.id='test-app-menu';
      menu.setAttribute('role','menu');
      menu.style.cssText='color:var(--app-color-foreground-application-menu);background:var(--color-codex-application-menu,var(--app-color-background-application-menu))';
      document.body.append(menu);
    },host);
    for(const mode of ['dark','light','dark']){
      await hostPatch(page,{themeMode:mode,darkPalette:'obsidian',lightPreset:'crystal',motionLevel:'off'});
      const colors=await page.locator('#test-app-menu').evaluate(menu=>{
        const s=getComputedStyle(menu);
        return [s.color,s.backgroundColor];
      });
      assert.deepEqual(colors,mode==='dark'?['rgb(241, 242, 245)','rgb(24, 25, 30)']:['rgb(25, 34, 55)','rgb(255, 255, 255)']);
    }
  }
});

test('Image preview close control receives clicks over the Prism trigger',async t=>{
  const page=await fixture(t);
  const host=page.locator('#codex-prism-dock-host'),trigger=host.locator('.trigger');
  const {x,y,width,height}=await trigger.boundingBox();
  const point={x:x+width/2,y:y+height/2};
  for(const kind of ['classic','canvas','toolbar','navigation','dismiss']){
    await page.evaluate(({kind,x,y,width,height})=>{
      const dialog=document.createElement('div');
      dialog.id='image-viewer';
      dialog.setAttribute('role','dialog');
      dialog.setAttribute('aria-label','Preview');
      if(kind==='classic'){
        dialog.innerHTML='<div class="contents"><div class="overflow-auto"><h2 class="sr-only">Preview</h2><img class="object-contain" alt=""></div></div>';
      }else if(kind==='dismiss'){
        dialog.innerHTML='<div data-testid="image-preview-dismiss-area"></div>';
      }else if(kind==='canvas'){
        dialog.innerHTML='<div data-image-viewer-canvas></div>';
      }else{
        dialog.innerHTML='<div data-image-preview-'+kind+'></div>';
      }
      const close=document.createElement('button');
      Object.assign(close.style,{position:'fixed',left:x+'px',top:y+'px',width:width+'px',height:height+'px',zIndex:'9999'});
      close.id='preview-close';
      close.onclick=()=>{dialog.hidden=true;};
      dialog.append(close);
      document.body.append(dialog);
    },{kind,x,y,width,height});
    const hit=()=>page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,point);
    assert.equal(await hit(),'preview-close',kind);
    await page.mouse.click(point.x,point.y);
    assert.equal(await page.locator('#image-viewer').isHidden(),true,kind);
    assert.equal(await hit(),'codex-prism-dock-host',kind);
    await page.locator('#image-viewer').evaluate(el=>el.remove());
    assert.equal(await hit(),'codex-prism-dock-host',kind);
  }
});

test('Image preview detection ignores thumbnails, unrelated dialogs and inactive viewers',async t=>{
  const page=await fixture(t);
  const trigger=page.locator('#codex-prism-dock-host .trigger');
  for(const markup of [
    '<div data-image-preview-tile><img class="object-contain"></div>',
    '<div role="dialog" aria-label="Profile"><img class="object-contain"></div>',
    '<div data-app-shell-active-page="false"><div data-image-preview-navigation></div></div>',
    '<div aria-hidden="true"><div data-image-preview-toolbar></div></div>',
    '<div data-state="closed"><div data-image-preview-navigation></div></div>',
    '<div hidden><div data-image-preview-toolbar></div></div>'
  ]){
    await page.evaluate(html=>document.body.insertAdjacentHTML('beforeend',html),markup);
    assert.equal(await trigger.isVisible(),true,markup);
    await page.evaluate(()=>document.body.lastElementChild.remove());
  }
});

test('Compact metrics separate reply, turn, request cache and session cache without changing the capsule',async t=>{
  const settings={usageMode:'compact',localMetrics:true,hideNativeRing:true,cacheHitRate:true,outputTps:true};
  const page=await usageFixture(t,settings);
  page.setDefaultTimeout(3800);
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:11111111-1111-4111-8111-111111111111';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey='22222222-2222-4222-8222-222222222222';
    window.__codexPrismHostCall=raw=>{
      const msg=JSON.parse(raw);
      if(msg.type!=='metricsSnapshot')return;
      window.fillUsage=overrides=>window.__codexPrismMetrics(msg.serial,{
        complete:true,capacity:128000,duration:120000,ttft:2500,messageMs:4000,messageTokens:320,tools:14,reports:20,
        last:{input:31600,cached:30020,output:400,total:32000,reasoning:8},
        round:{input:200000,cached:187500,output:6000,reasoning:1680},
        session:{input:400000,cached:360000,output:10000,total:410000,reasoning:3030},...overrides
      });
      fillUsage();
    };
    document.querySelector('main').append(node);
  });
  const bar=page.locator('.cp-usage'),panel=page.locator('#codex-prism-cache-details');
  await page.waitForSelector('.cp-usage-speed b:text-is("80.0")');
  await bar.hover();
  await panel.waitFor();
  const content=()=>panel.innerText().then(v=>v.replace(/\s+/g,''));
  const txt=await content();
  for(const value of ['当前轮次','工具14次','120s','回复80.0tok/s','整轮50.0tok/s','TTFT2.50s','回复4.00s',
    '本轮净增+12.5k','缓存率95.0%','输出比例思考链28%','正文/工具72%','32k/128k(25%)','全轮次平均缓存90.0%'])
    assert.ok(txt.includes(value),value+' / '+txt);
  assert.doesNotMatch(txt,/最近请求|已缓存|400,000|剩余|采样|—/);
  assert.equal(await bar.evaluate(b=>getComputedStyle(b).fontSize),'14px');
  assert.equal(await panel.locator('.cp-split-fill').evaluate(el=>el.style.width),'28%');
  assert.ok(await panel.evaluate(p=>p.offsetHeight<=212 && p.scrollWidth===p.clientWidth));
  await page.evaluate(()=>fillUsage({round:null}));
  await panel.getByText('最近比例',{exact:true}).waitFor();
  assert.match(await content(),/思考链2%.*正文\/工具98%/);
  assert.doesNotMatch(await content(),/本轮净增|整轮50/);
  await page.evaluate(()=>fillUsage({round:{output:100,reasoning:0}}));
  await panel.getByText('思考链 0%',{exact:true}).waitFor();
  assert.match(await content(),/正文\/工具100%/);
  await page.evaluate(()=>fillUsage({round:{output:20,reasoning:30},last:null}));
  await panel.locator('.cp-output-split').waitFor({state:'hidden'});
  assert.doesNotMatch(await content(),/NaN|正文\/工具|思考链/);
  await page.keyboard.press('Escape');
  await panel.waitFor({state:'detached'});
});

test('Compact metrics use only verified session counts and follow appearance without remounting',async t=>{
  const settings={usageMode:'compact',localMetrics:true,hideNativeRing:true,outputTps:true,cacheHitRate:false,
    motionLevel:'off',liquidGlass:false,language:'zh-CN',mascot:{enabled:false}};
  const page=await usageFixture(t,settings);
  page.setDefaultTimeout(3500);
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:11111111-1111-4111-8111-111111111111';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey='22222222-2222-4222-8222-222222222222';
    window.__codexPrismHostCall=raw=>{
      const msg=JSON.parse(raw);if(msg.type!=='metricsSnapshot')return;
      const last={input:2000,output:300,reasoning:90,total:2300,cached:1000};
      window.__codexPrismMetrics(msg.serial,{last,round:last,session:last,capacity:8000,
        ttft:1500,messageTokens:240,messageMs:2800,duration:23000,tools:6,sessionTurns:3,sessionReports:21});
    };
    document.querySelector('main').append(node);
  });
  await page.waitForSelector('.cp-usage-speed b:text-is("85.7")');
  const panel=page.locator('#codex-prism-cache-details');
  await page.locator('.cp-usage').press('Enter');
  await panel.waitFor();
  const txt=await panel.innerText();
  assert.match(txt,/第3轮/);assert.match(txt,/3 轮.*21 次用量报告/);
  assert.doesNotMatch(txt,/缓存/);
  await panel.evaluate(p=>{window.cardNode=p;window.splitNode=p.querySelector('.cp-split-fill')});
  const colors=new Set();
  for(const [themeMode,skin,bubbleStyle] of [['dark','obsidian','classic'],['light','crystal','prism'],
    ['dark','warm','aura'],['light','alabaster','classic']]){
    const cfg=normalizeConfig({...settings,themeMode,[themeMode==='dark'?'darkPalette':'lightPreset']:skin,bubbleStyle});
    await page.evaluate(s=>window.__codexPrismApplyHostState(s,false),cfg);
    const info=await panel.evaluate(p=>[p===cardNode && splitNode===p.querySelector('.cp-split-fill'),
      getComputedStyle(p).backgroundColor,getComputedStyle(p).color,p.scrollWidth===p.clientWidth]);
    assert.ok(info[0] && info[3]);colors.add(info[1]+info[2]);
  }
  assert.equal(colors.size,4);
  await page.keyboard.press('Escape');
});

test('Usage card merges matching counters, keeps different requests and uses raw context before rounded labels',async t=>{
  const page=await usageFixture(t,{usageMode:'full',localMetrics:true,hideNativeRing:true});
  page.setDefaultTimeout(3500);
  await page.evaluate(()=>{
    const thread='11111111-1111-4111-8111-111111111111';
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:'+thread;
    document.querySelector('#ring').setAttribute('aria-label','上下文用量：36%');
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey='22222222-2222-4222-8222-222222222222';
    window.__codexPrismHostCall=raw=>{
      const msg=JSON.parse(raw);
      if(msg.type!=='metricsSnapshot')return;
      const last={input:89987,output:3677,total:93664,reasoning:907,cached:80768};
      window.refreshUsage=(changes={},current=last)=>window.__codexPrismMetrics(msg.serial,{
        complete:true,capacity:258400,duration:79406,ttft:15327,messageMs:53021,messageTokens:2765,tools:0,
        last:current,round:{...last,...changes},session:{input:1576917,cached:1497099,output:17432,total:1594349,reasoning:2363}
      });
      window.refreshUsage();
    };
    document.querySelector('main').append(node);
  });
  await page.waitForSelector('.cp-usage-context b:text-is("93.7k/258.4k")');
  await page.locator('.cp-usage').press('Enter');
  const panel=page.locator('#codex-prism-cache-details');
  const capacity=panel.locator('.cp-capacity');
  assert.equal(await capacity.textContent(),'93,664 / 258,400  ·  剩余 164,736');
  assert.match(await panel.innerText(),/36\.2%/);
  // The cache denominator also shows 89,987. Only the input/output rows are deduplicated.
  assert.equal((await panel.locator('.cp-metric-body').innerText()).match(/89,987/g)?.length,1);
  assert.doesNotMatch(await panel.innerText(),/最近请求/);
  const h=await panel.evaluate(p=>[p.offsetHeight,p.clientHeight,p.scrollHeight]);
  assert.ok(h[0]<350 && h[1]===h[2],JSON.stringify(h));
  await page.evaluate(()=>refreshUsage({output:3678}));
  await panel.getByText('最近请求',{exact:true}).waitFor();
  assert.match(await panel.innerText(),/3,678/);
  await page.evaluate(()=>refreshUsage({input:89988}));
  await page.waitForFunction(()=>document.querySelector('.cp-metric-body').textContent.includes('89,988'));
  assert.match(await panel.innerText(),/最近请求/);
  await page.evaluate(()=>refreshUsage({},null));
  await page.waitForFunction(()=>document.querySelector('.cp-capacity').textContent.startsWith('≈ 93,024'));
  assert.match(await capacity.textContent(),/165,376/);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>refreshUsage());
  await page.waitForSelector('.cp-usage-context b:text-is("93.7k/258.4k")');
  // At the wrapping boundary the old inline separator made the bar switch
  // layouts every frame, repeatedly resetting hover intent.
  await page.setViewportSize({width:1140,height:780});
  await page.locator('.cp-usage').blur();
  await page.waitForTimeout(200);
  await page.locator('.cp-usage-speed').hover();
  await panel.waitFor({state:'visible'});
  const modes=await page.evaluate(async()=>{
    const seen=new Set();
    for(let i=0;i<10;i++){
      await new Promise(requestAnimationFrame);
      seen.add(document.querySelector('.cp-usage').dataset.cpStats);
    }
    return seen.size;
  });
  assert.equal(modes,1);
});

test('New chat hides the entire capsule until a measurement is available',async t=>{
  const page=await usageFixture(t,{contextCapsule:false,hideNativeRing:true});
  page.setDefaultTimeout(3300);
  const bar=page.locator('.cp-usage'),panel=page.locator('#codex-prism-cache-details');
  await page.evaluate(()=>{
    document.querySelector('#ring').setAttribute('aria-label','上下文用量：0%');
    document.querySelector('[data-composer-leading-controls]').insertAdjacentHTML('beforeend',
      '<button data-composer-navigation-target="permissions">完全访问</button>');
  });
  await bar.waitFor({state:'hidden'});
  assert.equal(await bar.count(),1);
  await page.evaluate(()=>{
    const turn=document.createElement('article');
    turn.dataset.contentSearchTurnKey='11111111-1111-4111-8111-111111111111';
    document.querySelector('main').append(turn);
    document.querySelector('#send').setAttribute('aria-label','停止生成');
    report({method:'turn/started',key:turn.dataset.contentSearchTurnKey});
  });
  const permissions=await page.locator('[data-composer-navigation-target="permissions"]').boundingBox();
  await page.mouse.move(permissions.x+permissions.width+15,permissions.y+permissions.height/2);
  await page.waitForTimeout(380);
  assert.equal(await panel.count(),0);
  assert.equal(await bar.isVisible(),false);
  assert.equal(await bar.locator('svg:visible').count(),0);
  assert.equal(await bar.evaluate(b=>b.tabIndex),-1);
  await page.evaluate(()=>report({key:document.querySelector('article').dataset.contentSearchTurnKey,cached:0}));
  await bar.locator('.cp-usage-cache').waitFor();
  assert.equal(await bar.getAttribute('data-cp-after-permissions'),'1');
  assert.doesNotMatch(await bar.innerText(),/—|采样中/);
  assert.match(await bar.innerText(),/0%/);
  await page.waitForTimeout(360);
  assert.equal(await panel.count(),0);
  await page.mouse.move(5,5);
  await bar.hover();
  await panel.waitFor();
  await page.evaluate(()=>{
    document.querySelector('#send').removeAttribute('aria-label');
    document.querySelector('article').remove();
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:two';
  });
  await bar.waitFor({state:'hidden'});
  await panel.waitFor({state:'detached'});
});

test('Metrics stay hidden before and after a stop with no reports',async t=>{
  const page=await usageFixture(t,{outputTps:false,contextCapsule:false,language:'en'});
  page.setDefaultTimeout(4200);
  const bar=page.locator('.cp-usage');
  await page.evaluate(()=>{
    document.querySelector('#ring').remove();
    document.querySelector('#send').setAttribute('aria-label','Stop generating');
  });
  await page.waitForTimeout(150);
  assert.equal(await bar.isVisible(),false);
  assert.doesNotMatch(await bar.textContent(),/Measuring/);
  await page.evaluate(()=>document.querySelector('#send').removeAttribute('aria-label'));
  await page.waitForTimeout(150);
  assert.equal(await bar.isVisible(),false);
  await page.evaluate(()=>report({id:'other',method:'turn/started'}));
  await page.waitForTimeout(100);
  assert.equal(await bar.isVisible(),false);
});

test('Metrics keep verified readings through a partial local snapshot and replace each field in place',async t=>{
  const page=await usageFixture(t,{localMetrics:true,hideNativeRing:true,contextCapsule:false});
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>{
    const id='11111111-1111-4111-8111-111111111111',a='22222222-2222-4222-8222-222222222222';
    const b='33333333-3333-4333-8333-333333333333';
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:'+id;
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=a;
    const start=Date.now();
    const emit=(method,params)=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method,hostId:'local',params:{threadId:id,turnId:b,...params}}}));
    const last={input:10000,output:1000,total:11000,reasoning:200,cached:9000};
    const complete={complete:true,capacity:258400,duration:32000,ttft:20148,messageMs:10000,messageTokens:589,
      tools:0,last,round:last,session:{...last,cached:9500}};
    window.__codexPrismHostCall=raw=>{
      const m=JSON.parse(raw);
      if(m.type!=='metricsSnapshot')return;
      if(m.turn===a)window.__codexPrismMetrics(m.serial,complete);
      if(m.turn===b){
        window.__codexPrismMetrics(m.serial,{tools:0,compactions:0});
        window.finish=()=>window.__codexPrismMetrics(m.serial,{...complete,ttft:12202,messageTokens:557,session:{...last,cached:9490}});
      }
    };
    window.advance=()=>{
      emit('turn/started',{turn:{id:b,startedAtMs:start}});
      node.dataset.contentSearchTurnKey=b;
    };
    window.first=()=>emit('item/started',{item:{type:'agentMessage',phase:'final_answer'},startedAtMs:start+26530});
    document.querySelector('main').append(node);
  });
  const bar=page.locator('.cp-usage'),panel=page.locator('#codex-prism-cache-details');
  const values=()=>bar.locator('b,strong').allTextContents();
  const width=async()=>Math.round((await bar.boundingBox()).width);
  await page.waitForSelector('.cp-usage-speed b:text-is("58.9")');
  const before=await width();
  const appearance=()=>bar.locator('.cp-usage-cache,.cp-usage-speed,.cp-usage-ttft').evaluateAll(nodes=>
    nodes.map(node=>[getComputedStyle(node).opacity,getComputedStyle(node).color]));
  const colors=await appearance();
  await page.evaluate(()=>advance());
  await page.waitForFunction(()=>!!window.finish);
  await page.waitForTimeout(100);
  assert.deepEqual(await values(),['95%','58.9','20.1s']);
  assert.deepEqual(await appearance(),colors);
  assert.equal(await bar.locator('[data-cp-previous]').count(),3);
  assert.equal(await width(),before);
  await bar.hover();
  await panel.waitFor();
  assert.match(await panel.innerText(),/上次/);
  assert.doesNotMatch(await panel.innerText(),/淡色|浅色/);
  assert.ok(await panel.locator('[data-cp-previous]').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).opacity==='1')));
  const hoverColors=await appearance();
  const initial=await panel.boundingBox();
  await panel.evaluate(p=>{window.original=p;window.firstRow=p.querySelector('.cp-metric-line')});
  await page.evaluate(()=>first());
  await page.waitForSelector('.cp-usage-ttft strong:text-is("26.5s")');
  assert.equal(await bar.locator('[data-cp-previous]').count(),2);
  assert.equal(await width(),before);
  assert.deepEqual(await values(),['95%','58.9','26.5s']);
  assert.deepEqual(await appearance(),hoverColors);
  await page.evaluate(()=>finish());
  await page.waitForSelector('.cp-usage-ttft strong:text-is("12.2s")');
  assert.deepEqual(await values(),['94.9%','55.7','12.2s']);
  assert.deepEqual(await appearance(),hoverColors);
  assert.equal(await width(),before);
  assert.equal(await bar.locator('[data-cp-previous]').count(),0);
  assert.doesNotMatch(await panel.innerText(),/上次|上轮/);
  assert.ok(Math.abs((await panel.boundingBox()).height-initial.height)<2);
  assert.ok(await panel.evaluate(p=>p===original && p.querySelector('.cp-metric-line')===firstRow));
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:two';
    document.querySelector('article').dataset.contentSearchTurnKey='44444444-4444-4444-8444-444444444444';
  });
  await panel.waitFor({state:'detached'});
  assert.deepEqual(await values(),['—','—','—']);
});

test('Metrics keep separate previews when two chats start and a retry repeats the previous totals',async t=>{
  const page=await usageFixture(t,{localMetrics:true,contextCapsule:false,hideNativeRing:true});
  page.setDefaultTimeout(3500);
  await page.evaluate(()=>{
    const uuid=n=>String(n).repeat(8)+'-1111-4111-8111-111111111111';
    const row=document.querySelector('aside div'),node=document.createElement('article');
    document.querySelector('main').append(node);
    window.visit=(thread,turn)=>{
      row.dataset.appActionSidebarThreadId='local:'+uuid(thread);
      node.dataset.contentSearchTurnKey=uuid(turn);
      document.querySelector('#send').setAttribute('aria-label',turn>4?'Stop generating':'Send');
    };
    window.emit=(thread,turn,method,extra={})=>window.dispatchEvent(new MessageEvent('message',{
      origin:location.origin,source:window,data:{type:'mcp-notification',hostId:'local',method,
        params:{threadId:uuid(thread),turnId:uuid(turn),turn:{startedAtMs:Date.now()-5000},...extra}}}));
    const last={input:1000,cached:900,output:100,total:1100};
    window.__codexPrismHostCall=raw=>{
      const m=JSON.parse(raw);
      if(m.type!=='metricsSnapshot')return;
      const complete=m.turn===uuid(3)||m.turn===uuid(4);
      if(window.hold && complete){window.requested=m.turn;return;}
      window.__codexPrismMetrics(m.serial,complete?{complete,ttft:m.thread===uuid(1)?12700:8100,
        messageTokens:m.thread===uuid(1)?499:285,messageMs:10000,session:last,last,round:last}:{tools:0});
      window.loaded=m.turn;
    };
    window.retry=()=>emit(1,5,'thread/tokenUsage/updated',{tokenUsage:{
      total:{inputTokens:1000,cachedInputTokens:900,outputTokens:100,totalTokens:1100},
      last:{inputTokens:1000,cachedInputTokens:900,outputTokens:100,totalTokens:1100}}});
    visit(1,3);
  });
  const bar=page.locator('.cp-usage'),values=()=>bar.locator('b,strong').allTextContents();
  await bar.locator('.cp-usage-speed b:text-is("49.9")').waitFor();
  await page.evaluate(()=>visit(2,4));
  await bar.locator('.cp-usage-speed b:text-is("28.5")').waitFor();
  // A fresh request after switching back must not blank a verified snapshot.
  await page.evaluate(()=>{window.hold=true;visit(1,3);});
  await page.waitForFunction(()=>window.requested?.startsWith('3'));
  assert.deepEqual(await values(),['90%','49.9','12.7s']);
  assert.equal(await bar.locator('[data-cp-previous]').count(),0);
  await page.evaluate(()=>{emit(1,5,'turn/started');emit(2,6,'turn/started');visit(2,6);});
  await bar.locator('.cp-usage-speed[data-cp-previous]').waitFor();
  assert.deepEqual(await values(),['90%','28.5','8.1s']);
  await page.evaluate(()=>visit(1,5));
  await page.waitForFunction(()=>loaded.startsWith('5'));
  await bar.locator('.cp-usage-speed[data-cp-previous] b:text-is("49.9")').waitFor();
  await page.evaluate(()=>retry());
  await page.waitForTimeout(160);
  assert.deepEqual(await values(),['90%','49.9','12.7s']);
  assert.equal(await bar.locator('[data-cp-previous]').count(),3);
  await page.evaluate(()=>visit(2,6));
  await page.waitForFunction(()=>loaded.startsWith('6'));
  await bar.locator('.cp-usage-speed[data-cp-previous] b:text-is("28.5")').waitFor();
  assert.deepEqual(await values(),['90%','28.5','8.1s']);
  // An unmeasured turn must not clear the last known readings.
  await page.evaluate(()=>{emit(2,7,'turn/started');visit(2,7);});
  await page.waitForFunction(()=>loaded.startsWith('7'));
  assert.deepEqual(await values(),['90%','28.5','8.1s']);
  assert.equal(await bar.locator('[data-cp-previous]').count(),3);
});

test('Metrics recover a missed start from local history and never leave a bare ring while waiting',async t=>{
  const page=await usageFixture(t,{localMetrics:true,contextCapsule:false,hideNativeRing:true});
  page.setDefaultTimeout(3500);
  await page.evaluate(()=>{
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:11111111-1111-4111-8111-111111111111';
    document.querySelector('#send').setAttribute('aria-label','Stop generating');
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey='22222222-2222-4222-8222-222222222222';
    document.querySelector('main').append(node);
    window.__codexPrismHostCall=raw=>{
      const m=JSON.parse(raw);
      if(m.type!=='metricsSnapshot')return;
      const last={input:1000,cached:900,output:100,total:1100};
      const previous={complete:true,capacity:8000,ttft:12700,messageMs:10000,messageTokens:499,session:last,last,round:last};
      window.accept=data=>window.__codexPrismMetrics(m.serial,data);
      window.recover=()=>accept({previous,tools:0});
      window.finish=()=>accept({...previous,ttft:320748,messageTokens:398,session:{...last,cached:950}});
    };
  });
  const bar=page.locator('.cp-usage'),panel=page.locator('#codex-prism-cache-details');
  await page.waitForFunction(()=>!!window.recover);
  assert.equal(await bar.isVisible(),false);
  assert.equal(await bar.evaluate(b=>b.tabIndex),-1);
  await page.evaluate(()=>recover());
  await bar.locator('.cp-usage-speed[data-cp-previous] b:text-is("49.9")').waitFor();
  assert.deepEqual(await bar.locator('b,strong').allTextContents(),['90%','49.9','12.7s']);
  assert.equal(await bar.locator('[data-cp-previous]').count(),3);
  await bar.press('Enter');
  await panel.waitFor();
  assert.match(await panel.innerText(),/上次用量/);
  await page.evaluate(()=>finish());
  await bar.locator('.cp-usage-speed b:text-is("39.8")').waitFor();
  assert.deepEqual(await bar.locator('b,strong').allTextContents(),['95%','39.8','320.7s']);
  assert.equal(await bar.locator('[data-cp-previous]').count(),0);
  assert.doesNotMatch(await panel.innerText(),/上次|上轮/);
});

test('Metrics use adjacent visible turns to recover a missed start without local enhancement',async t=>{
  const page=await usageFixture(t,{localMetrics:false,contextCapsule:false});
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>{
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey='aaaaaaaa-1111-4111-8111-111111111111';
    document.querySelector('main').append(node);
    report({key:node.dataset.contentSearchTurnKey});
  });
  const bar=page.locator('.cp-usage');
  await bar.locator('.cp-usage-cache b:text-is("76%")').waitFor();
  await page.evaluate(()=>{
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey='bbbbbbbb-1111-4111-8111-111111111111';
    document.querySelector('main').append(node);
    document.querySelector('#send').setAttribute('aria-label','Stop generating');
  });
  await bar.locator('.cp-usage-cache[data-cp-previous] b:text-is("76%")').waitFor();
  await page.evaluate(()=>document.querySelector('aside div').dataset.appActionSidebarThreadId='local:two');
  await bar.waitFor({state:'hidden'});
  assert.doesNotMatch(await bar.textContent(),/76%|采样中/);
});

test('Metrics complete a partial window preview from the preceding local turn',async t=>{
  const page=await usageFixture(t,{localMetrics:true,contextCapsule:false});
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>{
    const id='11111111-1111-4111-8111-111111111111',key='22222222-2222-4222-8222-222222222222';
    const next='33333333-3333-4333-8333-333333333333';
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:'+id;
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    window.__codexPrismHostCall=raw=>{
      const m=JSON.parse(raw);
      if(m.type!=='metricsSnapshot'||m.turn!==next)return;
      const last={input:1000,cached:760,output:100,total:1100};
      window.__codexPrismMetrics(m.serial,{tools:0,previous:{complete:true,ttft:12700,
        messageTokens:499,messageMs:10000,session:last,last,round:last}});
    };
    report({id,key});
    window.advance=()=>{
      report({id,key:next,method:'turn/started'});
      node.dataset.contentSearchTurnKey=next;
      document.querySelector('#send').setAttribute('aria-label','Stop generating');
    };
  });
  const bar=page.locator('.cp-usage');
  await bar.locator('.cp-usage-cache b:text-is("76%")').waitFor();
  await page.evaluate(()=>advance());
  await bar.locator('.cp-usage-ttft[data-cp-previous] strong:text-is("12.7s")').waitFor();
  assert.deepEqual(await bar.locator('b,strong').allTextContents(),['76%','49.9','12.7s']);
});

test('Metrics ignore layout under a stationary pointer and focus restoration but accept intentional hover and Tab',async t=>{
  const page=await usageFixture(t,{contextCapsule:false,motionLevel:'ultra'});
  await populateUsage(page);
  page.setDefaultTimeout(3000);
  const bar=page.locator('.cp-usage'),panel=page.locator('#codex-prism-cache-details');
  const r=await bar.boundingBox();
  await page.mouse.move(r.x-14,r.y+9);
  await page.evaluate(()=>{document.querySelector('[data-selected-reasoning-effort]').style.width='145px'});
  await page.waitForFunction(()=>document.querySelector('.cp-usage').matches(':hover'));
  await page.waitForTimeout(430);
  assert.equal(await panel.count(),0);
  await page.mouse.move(r.x-10,r.y+9);
  await panel.waitFor();
  await page.mouse.move(1,1);
  await panel.waitFor({state:'detached'});
  await page.locator('.cp-usage').focus();
  await page.waitForTimeout(300);
  assert.equal(await panel.count(),0);
  await page.locator('#send').focus();
  await page.keyboard.press('Tab');
  await panel.waitFor();
  await page.keyboard.press('Escape');
  await panel.waitFor({state:'detached'});
});

test('Metrics keep the same footprint while window reports arrive without local enhancement',async t=>{
  const page=await usageFixture(t,{contextCapsule:false});
  await populateUsage(page);
  page.setDefaultTimeout(3000);
  const bar=page.locator('.cp-usage');
  const before=await bar.boundingBox();
  await page.evaluate(()=>{
    const emit=(method,params)=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method,hostId:'local',params:{threadId:'one',turnId:'a',...params}}}));
    const start=Date.now()-3000;
    emit('turn/started',{turn:{id:'a',startedAtMs:start}});
    emit('item/started',{item:{type:'agentMessage'},startedAtMs:start+925});
    report({cached:949,total:240});
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("94.9%")');
  assert.equal((await bar.boundingBox()).width,before.width);
});

test('Metrics retain window readings only for a verified next turn and accept zero cache hits',async t=>{
  const page=await usageFixture(t,{localMetrics:false,contextCapsule:false});
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>{
    const a='aaaaaaaa-1111-4111-8111-111111111111',b='bbbbbbbb-2222-4222-8222-222222222222';
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=a;
    document.querySelector('main').append(node);
    const send=(method,key,params)=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method,hostId:'local',params:{threadId:'one',turnId:key,...params}}}));
    const time=performance.timeOrigin+performance.now();
    send('turn/started',a,{turn:{id:a,startedAtMs:time-20000}});
    send('item/started',a,{item:{type:'agentMessage',id:'first',phase:'final_answer'},startedAtMs:time-17000});
    send('item/completed',a,{item:{type:'agentMessage',id:'first',phase:'final_answer'},completedAtMs:time-7000,contentTokenCount:550});
    report({key:a});
    window.beginNext=()=>{
      send('turn/started',b,{turn:{id:b,startedAtMs:time}});
      node.dataset.contentSearchTurnKey=b;
    };
    window.refreshCache=()=>report({key:b,cached:0});
  });
  await page.waitForSelector('.cp-usage-speed b:text-is("55.0")');
  await page.evaluate(()=>beginNext());
  await page.waitForSelector('.cp-usage-speed[data-cp-previous]');
  const values=()=>page.locator('.cp-usage b,.cp-usage strong').allTextContents();
  assert.deepEqual(await values(),['76%','55.0','3.0s']);
  await page.evaluate(()=>refreshCache());
  await page.waitForSelector('.cp-usage-cache:not([data-cp-previous]) b:text-is("0%")');
  assert.equal(await page.locator('.cp-usage-ttft[data-cp-previous]').count(),1);
  await page.evaluate(()=>{
    const key='dddddddd-4444-4444-8444-444444444444';
    report({key,method:'turn/started'});
    document.querySelector('article').dataset.contentSearchTurnKey=key;
  });
  await page.waitForSelector('.cp-usage-cache[data-cp-previous] b:text-is("0%")');
  assert.deepEqual(await values(),['0%','55.0','3.0s']);
  await page.evaluate(()=>document.querySelector('article').dataset.contentSearchTurnKey='cccccccc-3333-4333-8333-333333333333');
  await page.waitForSelector('.cp-usage-cache b:text-is("—")',{state:'attached'});
  assert.equal(await page.locator('.cp-usage-cache').isVisible(),false);
  assert.deepEqual(await values(),['—','—','—']);
});

test('Metrics capsule delays hover, preserves the pointer bridge, and follows Prism appearance live',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3500);
  const panel=page.locator('#codex-prism-cache-details');
  await populateUsage(page);
  await page.locator('.cp-usage-speed').hover();
  await page.waitForTimeout(90);
  assert.equal(await panel.count(),0);
  await page.mouse.move(10,10);
  await page.waitForTimeout(300);
  assert.equal(await panel.count(),0);
  await page.locator('.cp-usage-ttft').hover();
  await panel.waitFor({state:'visible'});
  await panel.hover();
  await page.waitForTimeout(190);
  assert.equal(await panel.isVisible(),true);
  assert.match(await panel.innerText(),/8,000/);
  const colors=new Set(),fills=new Set(),corners=new Set();
  for(const [skin,bubbleStyle,cornerStyle] of [['obsidian','prism','soft'],['warm','aura','sharp'],
    ['crystal','classic','sharp'],['alabaster','prism','soft']]){
    const dark=['obsidian','warm'].includes(skin);
    const settings=normalizeConfig({language:'zh-CN',mascot:{enabled:false},liquidGlass:false,motionLevel:'off',
      themeMode:dark?'dark':'light',[dark?'darkPalette':'lightPreset']:skin,bubbleStyle,cornerStyle});
    await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),settings);
    const look=await panel.evaluate(p=>{
      const style=getComputedStyle(p);
      return [style.backgroundColor,style.backgroundImage,style.borderRadius,style.color,style.animationName];
    });
    colors.add(look[0]+look[3]);fills.add(look[1]);corners.add(look[2]);
    assert.equal(look[4],'none');
  }
  assert.equal(colors.size,4);assert.ok(fills.size>=3);assert.equal(corners.size,2);
  await page.mouse.move(1,1);
  await panel.waitFor({state:'detached'});
});

test('Local metrics start enabled in the Dock and stay off after reopening a saved profile',async t=>{
  const {tmpdir}=await import('node:os');
  const {readConfig,updateConfigPatch,resetConfig}=await import('../src/config/store.mjs');
  const home=fs.mkdtempSync(path.join(tmpdir(),'prism-dock-'));
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}));
  const open=async()=>{
    const page=await usageFixture(t,{...readConfig(home),language:'zh-CN',motionLevel:'off',mascot:{enabled:false}});
    page.setDefaultTimeout(5000);
    await page.evaluate(()=>{
      window.patches=[];
      window.__codexPrismHostCall=raw=>{
        const msg=JSON.parse(raw);
        if(msg.type==='patchConfig')patches.push(msg.patch);
      };
    });
    await page.keyboard.press('Alt+Shift+p');
    await page.locator('[data-tab=appearance]').click();
    return {page,toggle:page.getByRole('switch',{name:'本地增强统计',exact:true})};
  };
  const first=await open();
  assert.equal(await first.toggle.getAttribute('aria-checked'),'true');
  await first.toggle.click();
  await first.page.waitForFunction(()=>patches.some(p=>p.localMetrics===false));
  const patch=await first.page.evaluate(()=>patches.find(p=>p.localMetrics===false));
  updateConfigPatch(patch,home);
  await first.page.close();
  updateConfigPatch({usageMode:'full'},home);
  resetConfig(home);
  const second=await open();
  assert.equal(await second.toggle.getAttribute('aria-checked'),'false');
});

// Only synthetic host events. All background tests explicitly disable file reads.
async function backgroundMetricsFixture(t){
  const page=await usageFixture(t,{localMetrics:false,contextCapsule:false,hideNativeRing:true,deepSleep:true});
  page.setDefaultTimeout(5000);
  await page.evaluate(()=>{
    const ids=[1,2,3,4,5].map(n=>String(n).repeat(8)+'-1111-4111-8111-111111111111');
    const row=document.querySelector('aside div');
    const node=document.createElement('article');
    document.querySelector('main').prepend(node);
    window.selectChat=(i,turn=i+2)=>{
      row.dataset.appActionSidebarThreadId='local:'+ids[i];
      node.dataset.contentSearchTurnKey=ids[turn];
    };
    window.requests=0;
    window.__codexPrismHostCall=raw=>{if(JSON.parse(raw).type==='metricsSnapshot')requests++};
    window.pushReport=(i,cached,total,extra={})=>report({id:ids[i],key:ids[i+2],cached,total,contextWindow:8000,lastTotal:2000,...extra});
    window.beginChat=(i,turn=i+2)=>report({id:ids[i],key:ids[turn],method:'turn/started'});
    window.hideWindow=hidden=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
      document.dispatchEvent(new Event('visibilitychange'));
    };
    window.now=1000;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>window.now});
    selectChat(0);pushReport(0,760,100);
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("76%")');
  return page;
}

test('Usage hides only for the open question, closes details and keeps updates until dismissal',async t=>{
  const page=await twoChatPanes(t,false);
  const left=page.locator('[data-side=L]'),right=page.locator('[data-side=R]');
  await page.evaluate(()=>{emitReport(0);emitReport(1)});
  await left.locator('.cp-usage-cache b:text-is("60%")').waitFor();
  const bar=left.locator('.cp-usage');
  await bar.evaluate(b=>{window.cacheText=b.querySelector('.cp-usage-cache b').firstChild});
  await bar.press('Enter');
  const details=page.locator('#codex-prism-cache-details');
  await details.waitFor();
  await left.evaluate(el=>{
    const wrap=el.querySelector('[data-composer-surface-variant]').parentElement;
    wrap.setAttribute('data-question-open','true');
  });
  await bar.waitFor({state:'hidden',timeout:1200});
  await details.waitFor({state:'detached',timeout:1200});
  assert.equal(await right.locator('.cp-usage-cache b').innerText(),'88%');
  await page.evaluate(()=>{
    report({id:'11111111-1111-2222-3333-000000000000',key:'33333333-1111-2222-3333-000000000000',cached:730,total:200});
  });
  await left.evaluate(el=>el.querySelector('[data-question-open]').removeAttribute('data-question-open'));
  await left.locator('.cp-usage-cache b:text-is("73%")').waitFor();
  assert.ok(await bar.evaluate(b=>window.cacheText===b.querySelector('.cp-usage-cache b').firstChild));
  assert.equal(await details.count(),0);
  await left.evaluate(el=>el.querySelector('[data-composer-surface-variant]').setAttribute('data-question-open',''));
  await bar.waitFor({state:'hidden'});
  await left.evaluate(el=>el.querySelector('[data-composer-surface-variant]').setAttribute('data-question-open','false'));
  await bar.waitFor();
  assert.equal(await left.locator('.cp-usage-cache b').innerText(),'73%');
});

test('Persistent native readings need a verified owner and cannot override fresh reports',async t=>{
  const page=await usageFixture(t,{localMetrics:true});
  page.setDefaultTimeout(4000);
  await page.evaluate(()=>{
    const id='11111111-1111-4111-8111-111111111111',key='22222222-2222-4222-8222-222222222222';
    const sibling='33333333-1111-4111-8111-111111111111';
    const box=document.querySelector('[data-composer-surface-variant]');
    const row=document.querySelector('aside div');
    row.dataset.appActionSidebarThreadHostId='durable';
    row.dataset.appActionSidebarThreadId='local:'+id;
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    document.querySelector('main').append(node);
    const owner=conversationId=>({memoizedProps:{hostId:'durable',conversationId}});
    box.__reactFiber$test=owner(sibling);
    node.__reactFiber$test=owner(id);
    const ring=document.querySelector('#ring');
    const usage={modelContextWindow:10000,total:{inputTokens:8000,outputTokens:1000,cachedInputTokens:7200,totalTokens:9000},
      last:{inputTokens:6000,outputTokens:300,cachedInputTokens:4800,totalTokens:6300}};
    ring.__reactFiber$test={memoizedState:{memoizedState:[{last:usage}]}};
    window.confirmOwner=()=>{
      box.__reactFiber$test=owner(id);
      window.dispatchEvent(new Event('focus'));
    };
    window.pushFresh=()=>report({id,key,hostId:'durable',cached:760,total:1400,sessionInput:10000,sessionCached:8600});
  });
  await page.waitForTimeout(250);
  assert.ok(await page.locator('.cp-usage-cache').isHidden());
  await page.evaluate(()=>confirmOwner());
  await page.waitForSelector('.cp-usage-cache b:text-is("90%")');
  assert.ok(await page.locator('.cp-usage-speed').isHidden());
  await page.evaluate(()=>pushFresh());
  await page.waitForSelector('.cp-usage-cache b:text-is("86%")');
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.cp-usage-cache b').textContent(),'86%');
});

test('Persistent journal reopens exact numeric readings only, deduplicates completion and respects opt-out',async t=>{
  const ctx=await browser.newContext();
  t.after(()=>ctx.close());
  await ctx.route('**/*',r=>r.fulfill({contentType:'text/html',body:html}));
  const page=await ctx.newPage();
  page.setDefaultTimeout(5000);
  const open=async localMetrics=>{
    await page.goto('https://prism.invalid/index.html');
    const source=compileRuntimeBundle({localMetrics,outputTps:true,cacheHitRate:true,language:'zh-CN',motionLevel:'off',mascot:{enabled:false}}).script;
    await page.evaluate(src=>{
      const id='11111111-1111-4111-8111-111111111111';
      const key=n=>String(n).padStart(8,'0')+'-2222-4222-8222-222222222222';
      window.testId=id;window.testKey=key;
      document.querySelector('aside').innerHTML='<div data-app-action-sidebar-thread-id="local:'+id+'" data-app-action-sidebar-thread-selected="true" data-app-action-sidebar-thread-host-id="durable"></div>';
      const node=document.createElement('article');
      document.querySelector('main').append(node);
      window.pick=n=>{node.dataset.contentSearchTurnKey=key(n);window.dispatchEvent(new Event('focus'))};
      pick(1);
      const box=document.querySelector('[data-composer-surface-variant]');
      box.insertAdjacentHTML('beforeend','<div data-composer-body style="display:flex;justify-content:space-between;height:36px"><div data-composer-leading-controls><button>Attach</button></div><div data-composer-trailing-controls><span aria-label="Context usage: 63%"><svg><circle stroke-dasharray="15 4"/></svg></span><button data-selected-reasoning-effort>Model</button></div></div>');
      window.__codexPrismHostCall=()=>{};
      Function('location',src)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
      window.emit=(n,method,extra={})=>window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
        data:{type:'mcp-notification',method,hostId:'durable',params:{threadId:id,turnId:key(n),...extra}}}));
      window.send=(n,finish=true)=>{
        const startedAtMs=Date.now()-4000;
        emit(n,'turn/started',{turn:{id:key(n),startedAtMs}});
        emit(n,'item/started',{item:{type:'agentMessage',id:'secret-message',phase:'final_answer'},startedAtMs:startedAtMs+1700});
        const total={inputTokens:1000*n,cachedInputTokens:740*n,outputTokens:100*n,totalTokens:1100*n,reasoningOutputTokens:4*n};
        const usage={tokenUsage:{total,last:{inputTokens:1000,cachedInputTokens:740,outputTokens:100,totalTokens:1100},modelContextWindow:8000}};
        emit(n,'thread/tokenUsage/updated',usage);
        emit(n,'thread/tokenUsage/updated',usage);
        emit(n,'item/completed',{item:{type:'agentMessage',id:'secret-message',phase:'final_answer'},completedAtMs:startedAtMs+3700,contentTokenCount:110});
        if(finish)for(let i=0;i<2;i++)emit(n,'turn/completed',{turn:{id:key(n),durationMs:4000}});
      };
      window.records=async()=>{
        const names=await indexedDB.databases();
        if(!names.some(d=>d.name==='codex-prism-usage-v1'))return [];
        return new Promise((resolve,reject)=>{
          const req=indexedDB.open('codex-prism-usage-v1');
          req.onerror=()=>reject(req.error);
          req.onsuccess=()=>{
            const db=req.result,read=db.transaction('threads').objectStore('threads').getAll();
            read.onsuccess=()=>resolve(read.result);
            db.close();
          };
        });
      };
    },source);
    await page.waitForSelector('.cp-usage',{state:'attached'});
  };
  await open(true);
  await page.evaluate(()=>send(1));
  await page.waitForSelector('.cp-usage-speed b:text-is("55.0")');
  await page.waitForFunction(async()=>(await records())[0]?.rows.length===1);
  await open(true);
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")');
  assert.equal(await page.locator('.cp-usage-speed b').innerText(),'55.0');
  assert.equal(await page.locator('.cp-usage-ttft strong').innerText(),'1.7s');
  await page.evaluate(()=>{pick(2);for(let n=2;n<=21;n++)send(n);send(22,false);});
  await page.waitForFunction(async()=>(await records())[0]?.rows.length===20);
  await page.waitForTimeout(200);
  const data=await page.evaluate(()=>records());
  assert.equal(data.length,1);
  assert.equal(data[0].rows.length,20);
  assert.doesNotMatch(JSON.stringify(data),/secret-message|11111111-1111|2222-4222|durable/);
  await open(true);
  await page.waitForTimeout(250);
  assert.ok(await page.locator('.cp-usage-cache').isHidden());
  await page.evaluate(()=>pick(21));
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")');
  await open(false);
  await page.evaluate(()=>pick(21));
  await page.waitForTimeout(250);
  assert.ok(await page.locator('.cp-usage-cache').isHidden());
  await page.evaluate(()=>{pick(22);send(22)});
  await page.waitForSelector('.cp-usage-speed b:text-is("55.0")');
  await page.waitForTimeout(250);
  assert.deepEqual(await page.evaluate(()=>records()),data);
});

test('Persistent TTFT ignores a paginated tail and recomputes when the start is loaded',async t=>{
  const page=await usageFixture(t,{localMetrics:true,contextCapsule:false});
  page.setDefaultTimeout(3500);
  await page.evaluate(()=>{
    const row=document.querySelector('aside div'),id='11111111-1111-4111-8111-111111111111';
    const key='22222222-2222-4222-8222-222222222222';
    row.dataset.appActionSidebarThreadHostId='durable';
    row.dataset.appActionSidebarThreadId='durable:'+id;
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=key;
    const turn={turnId:key,turnStartedAtMs:1000,durationMs:7620539,items:[]};
    window.fill=n=>{
      turn.items=Array.from({length:n},()=>({type:'commandExecution'}));
      for(const [i,delta] of [[0,5775813],[403,7229513],[499,7595610]]){
        if(i>=500-n)turn.items[i-(500-n)]={type:'agentMessage',startedAtMs:1000+delta};
      }
      node.append(document.createElement('div'));
    };
    window.loadStart=()=>{
      turn.items.unshift({type:'userMessage',startedAtMs:1000},{type:'agentMessage',startedAtMs:3370});
      node.append(document.createElement('div'));
    };
    node.__reactFiber$test={child:{memoizedProps:{turn}}};
    window.reads=0;
    window.__codexPrismHostCall=raw=>{if(JSON.parse(raw).type==='metricsSnapshot')reads++};
    fill(100);
    document.querySelector('main').append(node);
  });
  const timing=page.locator('.cp-usage-ttft');
  await page.waitForTimeout(200);
  assert.equal(await timing.isVisible(),false);
  await page.evaluate(()=>fill(500));
  await page.waitForTimeout(200);
  assert.equal(await timing.isVisible(),false);
  await page.evaluate(()=>loadStart());
  await page.waitForSelector('.cp-usage-ttft strong:text-is("2.4s")');
  assert.equal(await page.evaluate(()=>reads),0);
});

test('Usage records official completion timing after a missed start without imposing a time cap',async t=>{
  const page=await backgroundMetricsFixture(t);
  await page.evaluate(()=>{
    const send=(i,ms)=>window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
      data:{type:'mcp-notification',method:'turn/completed',hostId:'local',params:{
        threadId:'11111111-1111-4111-8111-111111111111',turn:{id:String(i).repeat(8)+'-1111-4111-8111-111111111111',timeToFirstTokenMs:ms}}}}));
    send(3,137500);send(4,100);
  });
  await page.waitForSelector('.cp-usage-ttft strong:text-is("137.5s")',{timeout:1200});
});

async function delayedForkFixture(t,partial=false){
  const page=await usageFixture(t,{localMetrics:true,contextCapsule:false,usageMode:'standard'});
  page.setDefaultTimeout(5500);
  await page.evaluate(partial=>{
    const id=n=>String(n).repeat(8)+'-1111-4111-8111-111111111111';
    const node=document.createElement('article'),row=document.querySelector('aside div');
    window.reads=[];
    window.readyAt=3;
    window.selectCopy=i=>{row.dataset.appActionSidebarThreadId='local:'+id(i)};
    window.owner=i=>{node.__reactFiber$test={memoizedProps:{hostId:'local',conversationId:id(i)}}};
    window.__codexPrismHostCall=raw=>{
      const q=JSON.parse(raw);
      if(q.type!=='metricsSnapshot')return;
      const i=Number(q.thread[0]);
      reads.push(i);
      const session={input:1000,output:100,cached:i===1?810:740,total:1100};
      const timing={ttft:9463,messageTokens:1864,messageMs:26139};
      const counts={session,last:session,round:session};
      const data=partial ? (reads.length===1?timing:{...counts,messageMs:5000}) :
        reads.length<readyAt?null:{...timing,...counts};
      window.__codexPrismMetrics(q.serial,data && {complete:true,...data});
    };
    node.dataset.contentSearchTurnKey=id(3);
    selectCopy(2);
    document.querySelector('main').append(node);
    let clock=1000;
    Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
    for(const total of [200,260]){
      report({id:id(2),key:id(3),total,input:null,cached:null});
      clock+=1000;
    }
  },partial);
  if(!partial)await page.waitForSelector('.cp-usage-speed b:text-is("60.0")');
  return page;
}

test('Fork metrics keep speed and TTFT as missing cache counters arrive separately',async t=>{
  const page=await delayedForkFixture(t,true);
  await page.waitForSelector('.cp-usage-ttft strong:text-is("9.5s")');
  assert.equal(await page.locator('.cp-usage-speed b').innerText(),'71.3');
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")');
  assert.equal(await page.locator('.cp-usage-speed b').innerText(),'71.3');
  assert.equal(await page.locator('.cp-usage-ttft strong').innerText(),'9.5s');
  assert.deepEqual(await page.evaluate(()=>reads),[2,2]);
});

test('Fork metrics recover after two missed snapshots without typing or a new turn',async t=>{
  const page=await delayedForkFixture(t);
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")',{timeout:4900});
  assert.deepEqual(await page.locator('.cp-usage b').allTextContents(),['74%','71.3']);
  assert.equal(await page.locator('.cp-usage-ttft strong').innerText(),'9.5s');
  assert.deepEqual(await page.evaluate(()=>reads),[2,2,2]);
});

test('Metrics verify copy identity on retry and leave late parent reports isolated',async t=>{
  const page=await delayedForkFixture(t);
  await page.evaluate(()=>{readyAt=1;owner(2);selectCopy(1)});
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(()=>reads.includes(1)),false);
  await page.evaluate(()=>{
    selectCopy(2);
    report({id:'11111111-1111-4111-8111-111111111111',key:'33333333-1111-4111-8111-111111111111',cached:810,total:300});
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")');
  assert.equal(await page.evaluate(()=>reads.includes(1)),false);
});

test('Usage retries incomplete local counters on focus and stops after manual opt-out',async t=>{
  const page=await delayedForkFixture(t);
  await page.evaluate(()=>{readyAt=100});
  await page.waitForFunction(()=>reads.length>=1);
  await page.evaluate(()=>{readyAt=2;window.dispatchEvent(new Event('focus'))});
  await page.waitForSelector('.cp-usage-cache b:text-is("74%")',{timeout:1000});
  await page.evaluate(()=>{readyAt=100;selectCopy(1)});
  await page.waitForFunction(()=>reads.includes(1));
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=appearance]').click();
  await page.getByRole('switch',{name:'本地增强统计',exact:true}).click();
  await page.keyboard.press('Alt+Shift+p');
  const before=await page.evaluate(()=>reads.length);
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.waitForTimeout(1850);
  assert.equal(await page.evaluate(()=>reads.length),before);
  assert.equal(await page.evaluate(()=>typeof window.__codexPrismMetrics),'undefined');
});

test('Usage separates copies that share a turn UUID, even while reusing the same message node',async t=>{
  const page=await backgroundMetricsFixture(t);
  const cache=page.locator('.cp-usage-cache b');
  await page.evaluate(()=>{
    const key='33333333-1111-4111-8111-111111111111';
    pushReport(1,890,150,{key});
  });
  await page.waitForTimeout(120);
  assert.equal(await cache.innerText(),'76%');
  await page.evaluate(()=>selectChat(1,2));
  await page.waitForSelector('.cp-usage-cache b:text-is("89%")');
  await page.evaluate(()=>pushReport(0,810,160));
  await page.waitForTimeout(120);
  assert.equal(await cache.innerText(),'89%');
  await page.evaluate(()=>selectChat(0));
  await page.waitForSelector('.cp-usage-cache b:text-is("81%")');
  assert.equal(await page.evaluate(()=>requests),0);
});

test('Metrics use the owning copy when switching between identical local turn IDs',async t=>{
  const page=await usageFixture(t,{localMetrics:true,contextCapsule:false,cacheScope:'session'});
  page.setDefaultTimeout(4000);
  await page.evaluate(()=>{
    const ids=[1,2,3,4].map(n=>String(n).repeat(8)+'-1111-4111-8111-111111111111');
    const row=document.querySelector('aside div');
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=ids[3];
    document.querySelector('main').append(node);
    window.reads=[];
    window.pick=i=>{row.dataset.appActionSidebarThreadId='local:'+ids[i]};
    window.replyFrom=i=>report({id:ids[i],key:ids[3],cached:950});
    window.__codexPrismHostCall=raw=>{
      const m=JSON.parse(raw);
      if(m.type!=='metricsSnapshot')return;
      const i=ids.indexOf(m.thread);
      reads.push([i,ids.indexOf(m.turn)]);
      const session={input:1000,cached:[610,740,880][i],output:100,total:1100};
      window.__codexPrismMetrics(m.serial,{complete:true,ttft:(i+1)*1000,session,last:session});
    };
    pick(0);
  });
  const check=async value=>page.waitForSelector('.cp-usage-cache b:text-is("'+value+'%")');
  await check(61);
  await page.evaluate(()=>{pick(1);replyFrom(0)});
  await check(74);
  await page.evaluate(()=>{pick(2);replyFrom(1)});
  await check(88);
  await page.evaluate(()=>pick(0));
  await check(61);
  assert.deepEqual(await page.evaluate(()=>reads.slice(0,3)),[[0,3],[1,3],[2,3]]);
});

test('Background usage survives interleaved chats with no local reads or leakage into the foreground',async t=>{
  const page=await backgroundMetricsFixture(t);
  const visible=()=>page.locator('.cp-usage b').allTextContents();
  await page.evaluate(()=>{
    pushReport(1,700,200);
    window.now+=500;pushReport(0,760,125);
    window.now+=500;pushReport(1,890,262);
    pushReport(1,999,300,{source:false});
    pushReport(1,998,300,{origin:'https://example.invalid'});
    pushReport(1,997,300,{hostId:'remote'});
  });
  await page.waitForSelector('.cp-usage-speed b:text-is("50.0")');
  assert.deepEqual(await visible(),['76%','50.0']);
  await page.evaluate(()=>selectChat(1));
  await page.waitForSelector('.cp-usage-cache b:text-is("89%")');
  assert.deepEqual(await visible(),['89%','62.0']);
  await page.evaluate(()=>selectChat(0));
  await page.waitForSelector('.cp-usage-cache b:text-is("76%")');
  assert.deepEqual(await visible(),['76%','50.0']);
  await page.evaluate(()=>selectChat(1,4));
  await page.waitForSelector('.cp-usage-cache',{state:'hidden'});
  assert.equal(await page.evaluate(()=>requests),0);
});

test('Background usage stays numeric through deep sleep and resumes without replaying old reports',async t=>{
  const page=await backgroundMetricsFixture(t);
  await page.evaluate(()=>hideWindow(true));
  await page.waitForSelector('.cp-usage',{state:'detached'});
  await page.evaluate(()=>{
    pushReport(1,710,100);
    window.now+=1000;pushReport(1,820,150);
    pushReport(1,910,180,{key:'short-key'});
  });
  assert.equal(await page.locator('.cp-usage').count(),0);
  await page.evaluate(()=>{selectChat(1);hideWindow(false)});
  await page.waitForSelector('.cp-usage-cache b:text-is("82%")');
  assert.equal(await page.locator('.cp-usage-speed b').textContent(),'50.0');
  assert.equal(await page.evaluate(()=>requests),0);
});

test('Background usage can advance to a newer cumulative report after a missed turn start',async t=>{
  const page=await backgroundMetricsFixture(t);
  await page.evaluate(()=>{
    pushReport(1,710,100);
    const next={key:'55555555-1111-4111-8111-111111111111'};
    window.now+=500;pushReport(1,800,180,next);
    window.now+=500;pushReport(1,830,215,next);
    pushReport(1,715,105);
    selectChat(1,4);
  });
  await page.waitForSelector('.cp-usage-cache b:text-is("83%")');
  assert.equal(await page.locator('.cp-usage-speed b').textContent(),'70.0');
  await page.evaluate(()=>pushReport(1,990,250,{key:'55555555-1111-4111-8111-111111111111',hostId:'remote'}));
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.cp-usage-cache b').textContent(),'83%');
  assert.equal(await page.evaluate(()=>requests),0);
});

test('Side chat restores background usage received while the pane was closed',async t=>{
  const page=await twoChatPanes(t,false);
  await page.waitForSelector('[data-side=R] .cp-usage',{state:'attached'});
  await page.evaluate(()=>{
    window.right=document.querySelector('[data-side=R]');
    right.remove();
    choose('L');
    emitReport(0);
  });
  await page.waitForSelector('[data-side=L] .cp-usage-cache b:text-is("60%")');
  await page.waitForFunction(()=>!right.querySelector('.cp-usage'));
  await page.evaluate(()=>{
    emitReport(1);
    document.querySelector('[data-side=L]').after(right);
    choose('R');
  });
  await page.waitForSelector('[data-side=R] .cp-usage-cache b:text-is("88%")');
  assert.deepEqual(await page.locator('section .cp-usage-cache b').allTextContents(),['60%','88%']);
  assert.deepEqual(await page.evaluate(()=>calls),[]);
});

test('A late background report cannot replace an active turn or an already newer report',async t=>{
  const page=await backgroundMetricsFixture(t);
  await page.evaluate(()=>{
    pushReport(0,940,400,{key:'55555555-1111-4111-8111-111111111111'});
    pushReport(1,720,100);
    window.now+=1000;pushReport(1,880,170);
    pushReport(1,720,100);
  });
  assert.equal(await page.locator('.cp-usage-cache b').textContent(),'76%');
  await page.evaluate(()=>selectChat(1));
  await page.waitForSelector('.cp-usage-cache b:text-is("88%")');
  assert.equal(await page.locator('.cp-usage-speed b').textContent(),'70.0');
  await page.evaluate(()=>selectChat(0));
  await page.waitForSelector('.cp-usage-cache b:text-is("76%")');
});

test('Metrics local switch isolates late snapshots and leaves no local readings after disable',async t=>{
  const page=await usageFixture(t,{hideNativeRing:true,localMetrics:false});
  page.setDefaultTimeout(4000);
  const id='11111111-1111-4111-8111-111111111111',turn='22222222-2222-4222-8222-222222222222';
  await page.evaluate(({id,turn})=>{
    window.requests=[];
    window.__codexPrismHostCall=raw=>{
      const m=JSON.parse(raw);
      if(m.type==='metricsSnapshot')requests.push({thread:m.thread,turn:m.turn,serial:m.serial});
    };
    document.querySelector('aside div').dataset.appActionSidebarThreadId='local:'+id;
    document.querySelector('#ring').remove();
    const node=document.createElement('article');
    node.dataset.contentSearchTurnKey=turn;
    document.querySelector('main').append(node);
  },{id,turn});
  const toggle=async()=>{
    await page.keyboard.press('Alt+Shift+p');
    await page.locator('[data-tab=appearance]').click();
    await page.getByRole('switch',{name:'本地增强统计',exact:true}).click();
    await page.keyboard.press('Alt+Shift+p');
  };
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>requests.length),0);
  await toggle();
  await page.waitForFunction(()=>requests.length>0);
  const req=await page.evaluate(()=>requests.at(-1));
  assert.equal(req.thread,id);assert.equal(req.turn,turn);
  await page.evaluate(()=>{
    window.acceptMetrics=serial=>window.__codexPrismMetrics(serial,{
      complete:true,capacity:8000,messageTokens:200,messageMs:2500,ttft:1340,duration:10000,
      last:{total:2000,input:1750,cached:875,output:250,reasoning:50},
      session:{input:5000,cached:4000,output:600,total:5600,reasoning:150},
      round:{input:4000,cached:3000,output:500,reasoning:100}
    });
    acceptMetrics(requests.at(-1).serial);
  });
  await page.waitForSelector('.cp-usage-speed b:text-is("80.0")');
  assert.equal(await page.locator('.cp-usage-ttft strong').innerText(),'1.3s');
  assert.equal(await page.locator('.cp-usage-context b').innerText(),'25%');
  assert.equal(await page.locator('.cp-usage-cache b').innerText(),'80%');
  await page.locator('.cp-usage').press('Enter');
  const card=page.locator('#codex-prism-cache-details');
  assert.match(await card.innerText(),/50.00 tok\/s/);
  assert.match(await card.innerText(),/100 \(20%\)/);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>document.querySelector('article').dataset.contentSearchTurnKey='33333333-3333-4333-8333-333333333333');
  await page.waitForFunction(()=>requests.at(-1).turn.startsWith('3333'));
  await page.evaluate(id=>acceptMetrics(id),req.serial);
  await page.waitForTimeout(120);
  assert.equal(await page.locator('.cp-usage-speed b').innerText(),'—');
  await page.evaluate(()=>acceptMetrics(requests.at(-1).serial));
  await page.waitForSelector('.cp-usage-speed b:text-is("80.0")');
  await toggle();
  await page.waitForSelector('.cp-usage-speed b:text-is("—")',{state:'attached'});
  assert.equal(await page.locator('.cp-usage-speed').isVisible(),false);
  assert.equal(await page.evaluate(()=>typeof window.__codexPrismMetrics),'undefined');
});

test('Capsule styles share one tooltip and guard against short-generation spikes',async t=>{
  const page=await usageFixture(t);
  page.setDefaultTimeout(3000);
  await page.evaluate(()=>{
    const emit=(method,params)=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method,hostId:'local',params:{threadId:'one',turnId:'a',...params}}}));
    report({method:'turn/started'});
    report({contextWindow:10000,lastTotal:6300});
    const item={id:'msg',type:'agentMessage',phase:'final_answer'};
    emit('item/started',{item,startedAtMs:10000});
    emit('item/completed',{item,contentTokenCount:664,completedAtMs:10232});
  });
  for(const [label,mode] of [['精简','compact'],['完整','full'],['标准','standard']]){
    await page.keyboard.press('Alt+Shift+p');
    await page.locator('[data-tab=appearance]').click();
    await page.getByRole('group',{name:'胶囊样式'}).getByRole('button',{name:label,exact:true}).click();
    await page.keyboard.press('Alt+Shift+p');
    const bar=page.locator('.cp-usage[data-mode='+mode+']');
    await bar.waitFor();
    assert.equal(await bar.locator('.cp-usage-out').count(),mode==='full'?1:0);
    assert.equal(await bar.locator('.cp-usage-cache').count(),mode==='compact'?0:1);
    assert.doesNotMatch(await bar.innerText(),/2862/);
    await bar.hover({position:{x:6,y:8}});
    await page.locator('#codex-prism-cache-details').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
  }
});

test('TTFT keeps the same label and balanced separators for milliseconds, short and long seconds',async t=>{
  const page=await usageFixture(t,{contextCapsule:false});
  page.setDefaultTimeout(3000);
  await populateUsage(page);
  const panel=page.locator('#codex-prism-cache-details');
  await page.locator('.cp-usage').hover();
  await panel.waitFor();
  assert.match(await panel.innerText(),/TTFT.*估算/);
  const widths=[];
  for(const [ms,value] of [[null,'1.8s'],[925,'925ms'],[3280,'3.3s'],[18900,'18.9s'],[125800,'125.8s']]){
    if(ms!=null)await page.evaluate(ms=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method:'turn/completed',hostId:'local',
        params:{threadId:'one',turnId:'a',turn:{id:'a',timeToFirstTokenMs:ms}}}})),ms);
    await page.waitForFunction(value=>document.querySelector('.cp-usage-ttft strong').textContent===value,value);
    const result=await page.locator('.cp-usage').evaluate(bar=>{
      const rect=selector=>{
        const range=document.createRange();
        range.selectNodeContents(bar.querySelector(selector));
        return range.getBoundingClientRect();
      };
      return {title:bar.querySelector('.cp-usage-ttft span').textContent,width:bar.getBoundingClientRect().width,
        first:rect('.cp-usage-ttft span').left-rect('.cp-usage-speed span').right,
        second:rect('.cp-usage-cache span').left-rect('.cp-usage-ttft strong').right};
    });
    assert.equal(result.title,'TTFT');
    assert.ok(Math.abs(result.first-result.second)<1 && result.second<=17,JSON.stringify(result));
    if(ms!=null)assert.doesNotMatch(await panel.innerText(),/估算/);
    widths.push(result.width);
  }
  assert.ok(Math.max(...widths)-Math.min(...widths)<.2,JSON.stringify(widths));
});

test('TTFT records only the first text delta for the current turn',async t=>{
  const page=await usageFixture(t);
  await page.evaluate(()=>{
    let now=1000;
    performance.now=()=>now;
    report({method:'turn/started'});
    const emit=delta=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method:'item/agentMessage/delta',hostId:'local',params:{threadId:'one',turnId:'a',delta}}}));
    emit(' ');
    now=21400;
    emit('Hello');
    now=23000;
    emit('world');
  });
  await page.waitForFunction(()=>document.querySelector('.cp-usage-ttft strong')?.textContent==='20.4s',null,{timeout:2000});
  await page.evaluate(()=>report({method:'turn/started',key:'b'}));
  await page.waitForFunction(()=>document.querySelector('.cp-usage-ttft strong')?.textContent==='—',null,{timeout:2000});
});

test('Desktop agentMessage start and a single report populate TTFT and speed',async t=>{
  const page=await usageFixture(t);
  await page.evaluate(()=>{
    const emit=(method,params)=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
      data:{type:'mcp-notification',method,hostId:'local',params:{threadId:'one',turnId:'a',...params}}}));
    let now=100;
    performance.now=()=>now;
    emit('turn/started',{turn:{id:'a',startedAtMs:performance.timeOrigin+100}});
    emit('item/started',{item:{type:'reasoning'}});
    now=4000;
    emit('item/started',{item:{type:'agentMessage',text:'',startedAtMs:performance.timeOrigin+3882}});
    now=5100;
    emit('thread/tokenUsage/updated',{tokenUsage:{total:{outputTokens:5000},last:{outputTokens:100}}});
    window.finishTiming=()=>emit('turn/completed',{turn:{id:'a',timeToFirstTokenMs:2600}});
  });
  await page.waitForFunction(()=>document.querySelector('.cp-usage-ttft strong')?.textContent==='3.8s',null,{timeout:2000});
  assert.equal(await page.locator('.cp-usage-speed b').innerText(),'20.0');
  await page.evaluate(()=>finishTiming());
  await page.waitForFunction(()=>document.querySelector('.cp-usage-ttft strong')?.textContent==='2.6s',null,{timeout:2000});
});


test('Image preview dismiss area and controls respect hidden parents',async t=>{
  const page=await fixture(t);
  for (const marker of ['data-testid','data-image-preview-toolbar','data-image-preview-navigation']) {
    const result=await page.evaluate(marker=>{
      const host=document.getElementById('codex-prism-dock-host');
      const trigger=host.shadowRoot.querySelector('.trigger');
      const {x,y,width,height}=trigger.getBoundingClientRect();
      const hit=()=>document.elementFromPoint(x+width/2,y+height/2);
      const preview=document.createElement('div');
      preview.setAttribute(marker,marker==='data-testid'?'image-preview-dismiss-area':'');
      const close=document.createElement('button');
      Object.assign(close.style,{position:'fixed',left:x+'px',top:y+'px',width:width+'px',height:height+'px',zIndex:'9999'});
      preview.append(close);
      document.body.append(preview);
      const clickable=hit()===close;
      preview.hidden=true;
      const restored=hit()===host;
      const parent=document.createElement('div');
      document.body.append(parent);
      parent.append(preview);
      preview.hidden=false;
      parent.setAttribute('aria-hidden','true');
      const parentHidden=hit()===host;
      parent.remove();
      return [clickable,restored,parentHidden,hit()===host];
    },marker);
    assert.deepEqual(result,[true,true,true,true],marker);
  }
});

test('nested portals hide only the affected controls and release them on reuse and removal',async t=>{
  const page=await fixture(t,workSettings);
  await taskStart(page);await untilTask(page,'editing');
  const state=()=>page.evaluate(()=>[
    getComputedStyle(document.querySelector('.cp-dual-stage')).visibility,
    getComputedStyle(document.querySelector('#codex-prism-task-island')).visibility,
    getComputedStyle(document.querySelector('#codex-prism-dock-host').shadowRoot.querySelector('.trigger')).display
  ]);
  const original=await state();
  await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend',
    '<div id="portals"><div><div role="menu" data-state="open"></div></div>'+
    '<div hidden><div data-image-preview-toolbar></div></div></div>'));
  const portals=page.locator('#portals');
  assert.deepEqual(await state(),['hidden',original[1],original[2]]);
  await portals.evaluate(n=>{
    n.firstChild.firstChild.dataset.state='closed';
    n.lastChild.hidden=false;
    n.insertAdjacentHTML('beforeend','<div role="dialog" aria-modal="true"></div>');
  });
  assert.deepEqual(await state(),['hidden','hidden','none']);
  await portals.evaluate(n=>{n.lastChild.hidden=true;n.children[1].setAttribute('aria-hidden','true')});
  assert.deepEqual(await state(),original);
  await portals.evaluate(n=>{n.lastChild.hidden=false;n.children[1].removeAttribute('aria-hidden')});
  assert.deepEqual(await state(),['hidden','hidden','none']);
  await portals.evaluate(n=>n.remove());
  assert.deepEqual(await state(),original);
});

test('Browser comment overlays stay transparent when they inherit wallpaper styles',async t=>{
  const page=await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  await page.waitForSelector('#codex-prism-wallpaper-layer',{state:'attached'});
  for(const themeMode of ['dark','light']){
    await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),
      normalizeConfig({themeMode,wallpaper:{enabled:true,scene:'aurora'}}));
    const colors=await page.evaluate(()=>{
      // Codex mirrors the host theme and styles into a transparent comment
      // window, but the wallpaper element stays in the original document.
      const frame=document.createElement('iframe');
      document.body.append(frame);
      const overlay=frame.contentDocument;
      for(const attr of document.documentElement.attributes)
        overlay.documentElement.setAttribute(attr.name,attr.value);
      overlay.documentElement.classList.add('compact-window');
      overlay.documentElement.style.background='transparent';
      overlay.body.style.background='transparent';
      for(const style of document.head.querySelectorAll('style'))
        overlay.head.append(overlay.importNode(style,true));
      const host=getComputedStyle(document.documentElement).backgroundColor;
      const popup=frame.contentWindow.getComputedStyle(overlay.documentElement).backgroundColor;
      frame.remove();
      return {host,popup};
    });
    assert.notEqual(colors.host,'rgba(0, 0, 0, 0)');
    assert.equal(colors.popup,'rgba(0, 0, 0, 0)');
  }
});
test('usage follows toolbar reflow without covering a single-line editor',async t=>{
  const page=await usageFixture(t);
  await populateUsage(page);
  page.setDefaultTimeout(3500);
  await page.locator('[data-composer-leading-controls]').evaluate(group=>{
    group.style.display='flex';
    group.querySelector('button').style.width='28px';
    group.insertAdjacentHTML('beforeend','<button data-composer-navigation-target="permissions" style="width:76px">完全访问</button>');
  });
  const layout=async single=>page.evaluate(single=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    const compact=single && innerWidth<800;
    box.style.height=compact?'60px':'143px';
    box.style.minHeight=compact?'0':'';
    box.dataset.composerLayout=single?'single-line':'multi-line';
    const input=box.querySelector('[data-composer-input-layout]');
    input.style.height=single?'40px':'72px';
    input.style.width=single?'71%':'100%';
    box.querySelector('.ProseMirror p').textContent='测试文字'.repeat(12);
    const tools=box.querySelector('[data-composer-body]');
    tools.style.position='absolute';
    tools.style.inset=(single?12:92)+'px 0 auto';
  },single);
  for(const [single,width] of [[true,1260],[false,1260],[false,690],[true,690],[true,1260],[false,1260]]){
    await page.setViewportSize({width,height:700});
    await layout(single);
    await page.waitForTimeout(170);
    const result=await page.evaluate(()=>{
      const bar=document.querySelector('.cp-usage'),a=bar.getBoundingClientRect();
      const b=document.querySelector('[data-composer-input-layout]').getBoundingClientRect();
      const ring=document.querySelector('#ring').getBoundingClientRect();
      const tools=document.querySelector('[data-composer-body]').getBoundingClientRect();
      const box=document.querySelector('[data-composer-surface-variant]').getBoundingClientRect();
      const hit=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);
      return {visible:bar.checkVisibility({visibilityProperty:true}),hit:bar.contains(hit),
        overlap:a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top,
        mode:bar.dataset.cpStats,dy:Math.abs(a.top+a.height/2-ring.top-ring.height/2),
        top:a.top,bottom:a.bottom,toolsBottom:tools.bottom,boxBottom:box.bottom,content:bar.innerText};
    });
    const row=single||width<800,info=JSON.stringify({single,width,...result});
    assert.ok(result.visible && !result.overlap && result.hit,info);
    assert.equal(result.mode,row?'row':'inline',info);
    if(row)assert.ok(result.top>=result.toolsBottom-1 && result.bottom<=result.boxBottom+1,info);
    else assert.ok(result.dy<1,info);
    for(const label of ['55.0','TTFT','76%'])assert.ok(result.content.includes(label),info);
    await page.locator('[data-composer-navigation-target="permissions"]').click({trial:true});
    await page.locator('[data-selected-reasoning-effort]').click({trial:true});
    await page.locator('#send').click({trial:true});
  }
});

test('home heatmap yields to attachments and returns after the composer shrinks',async t=>{
  const open=await taskWindows(t,heatHome);
  const page=await open('index');
  await enableHeat(page);await heatWait(page,0);
  await page.setViewportSize({width:1060,height:620});
  const box=page.locator('[data-composer-surface-variant]');
  await box.evaluate(el=>{
    const tray=document.createElement('div');
    tray.setAttribute('data-composer-attachments','');
    tray.style.height='285px';
    el.prepend(tray);
  });
  await page.waitForTimeout(300);
  const r=await box.boundingBox();
  assert.ok(r.y+r.height<=620,JSON.stringify(r));
  await box.locator('[data-composer-attachments]').evaluate(el=>el.remove());
  await page.locator(heatPanel).waitFor({state:'visible',timeout:2500});
});

const splitThread=html.replace('<div data-app-shell-fade="true">','<div data-app-shell-main-pane data-app-shell-workspace-layout="split" style="position:relative;width:72%;height:100%;isolation:isolate"><div data-app-shell-fade="true">')
  .replace('<div class="host-footer">',`<div style="min-height:100%;display:flex;flex-direction:column">
    <div data-thread-user-message-navigation-content style="display:flex;flex-direction:column;padding-bottom:32px;flex:1 0 auto">
      <div data-user-message-bubble data-user-message-has-prompt style="margin-top:auto">
        <div class="break-words whitespace-pre-wrap opacity-70" style="opacity:.7">Sample</div>
        <button style="opacity:.7">Copy</button>
      </div>
    </div><div style="flex:none;height:114px"></div></div><div class="host-footer">`)
  .replace('<div data-app-action-timeline-scroll>','<div data-app-action-timeline-scroll style="height:100%;overflow:auto">')
  .replace('</main>','</div><section style="position:absolute;inset:0 0 0 72%">Summary</section></main>');

test('Split thread keeps prompt text readable without changing actions or classic bubbles',async t=>{
  const cfg={themeMode:'dark',wallpaper:{enabled:true,scene:'aurora'},bubbleStyle:'prism',mascot:{enabled:false}};
  const page=await fixture(t,cfg,splitThread);
  await page.waitForSelector('.cp-wp-media');
  const shadow=()=>page.locator('.opacity-70').evaluate(el=>getComputedStyle(el).textShadow);
  assert.notEqual(await shadow(),'none');
  const opacity=()=>page.locator('[data-user-message-bubble] > :is(.opacity-70,button)').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).opacity));
  assert.deepEqual(await opacity(),['1','0.7']);
  // Sample the composited bubble, with the brightest and darkest wallpaper.
  async function contrast(backdrop){
    await page.addStyleTag({content:'#codex-prism-wallpaper-layer{background:'+backdrop+'!important}.cp-wp-media{visibility:hidden}[data-user-message-bubble]{padding:20px}'});
    const box=await page.locator('[data-user-message-bubble]').boundingBox();
    const png=await page.screenshot({clip:{x:Math.round(box.x+160),y:Math.round(box.y+28),width:3,height:3}});
    const ratio=await page.evaluate(async data=>{
      const img=new Image();
      img.src='data:image/png;base64,'+data;
      await img.decode();
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.drawImage(img,0,0);
      ctx.fillStyle=getComputedStyle(document.querySelector('.opacity-70')).color;
      ctx.fillRect(3,0,1,1);
      const lum=x=>[...ctx.getImageData(x,0,1,1).data].slice(0,3).reduce((v,n,i)=>{
        const c=n/255;
        return v+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
      },.05);
      return Math.max(lum(1),lum(3))/Math.min(lum(1),lum(3));
    },png.toString('base64'));
    assert.ok(ratio>=4.5,backdrop+' contrast '+ratio);
  }
  await contrast('white');
  await hostPatch(page,{...cfg,themeMode:'light',bubbleStyle:'aura'});
  await contrast('black');
  assert.deepEqual(await opacity(),['1','0.7']);
  await hostPatch(page,{...cfg,bubbleStyle:'classic'});
  assert.deepEqual(await opacity(),['0.7','0.7']);
  assert.equal(await shadow(),'none');
});

test('Split thread reserves the last line only while pets are present',async t=>{
  const page=await fixture(t,{mascot:{enabled:true}},splitThread);
  await page.setViewportSize({width:1079,height:540});
  const gap=()=>page.evaluate(()=>document.querySelector('[data-composer-surface-variant]').getBoundingClientRect().top-document.querySelector('[data-user-message-bubble]').getBoundingClientRect().bottom);
  await page.waitForSelector('.cp-dual-stage');
  assert.ok(await gap()>=64,String(await gap()));
  await hostPatch(page,{mascot:{enabled:false}});
  await page.waitForSelector('.cp-dual-stage',{state:'detached'});
  assert.equal(await gap(),32);
  const rail=page.locator('[data-app-action-timeline-scroll]');
  await rail.evaluate(el=>{
    el.querySelector('[data-thread-user-message-navigation-content]').style.minHeight='1800px';
    el.scrollTop=el.scrollHeight;
  });
  await page.waitForTimeout(450);
  await hostPatch(page,{mascot:{enabled:true}});
  await page.waitForSelector('.cp-dual-stage');
  assert.ok(await gap()>=64,String(await gap()));
  await hostPatch(page,{mascot:{enabled:false}});
  await rail.evaluate(el=>el.scrollTop=237);
  await page.waitForTimeout(450);
  await hostPatch(page,{mascot:{enabled:true}});
  await page.waitForSelector('.cp-dual-stage');
  assert.equal(await rail.evaluate(el=>el.scrollTop),237);
});

for(const performanceMode of [true,false])test('cached split threads keep pet identity, ghost state and reading position, lightweight='+performanceMode,async t=>{
  const page=await fixture(t,{performanceMode,longChat:true,mascot:{enabled:true}},splitThread);
  await page.setViewportSize({width:1079,height:540});
  await page.waitForSelector('.cp-dual-stage');
  await page.evaluate(()=>{
    window.originalPet=document.querySelector('.cp-dual-stage');
    const a=document.querySelector('main'),b=a.cloneNode(true);
    b.querySelector('.cp-dual-stage')?.remove();
    b.querySelector('[data-cp-stage-parent]')?.removeAttribute('data-cp-stage-parent');
    a.id='first';b.id='second';a.after(b);
    for(const n of [a,b]){
      n.querySelector('[data-thread-user-message-navigation-content]').style.minHeight='1800px';
      n.hidden=n===a;n.dataset.appShellActivePage=String(n===b);
    }
    const rail=b.querySelector('[data-app-action-timeline-scroll]');
    rail.scrollTop=rail.scrollHeight;
  });
  await page.waitForSelector('#second .cp-dual-stage',{timeout:3000});
  const position=()=>page.locator('main:visible [data-app-action-timeline-scroll]').evaluate(s=>({
    top:s.scrollTop,bottom:s.scrollHeight-s.clientHeight-s.scrollTop,
  }));
  const pinned=await position();
  assert.ok(pinned.top>0 && pinned.bottom<=1,JSON.stringify(pinned));
  assert.ok(await page.evaluate(()=>window.originalPet===document.querySelector('#second .cp-dual-stage:not([data-cp-ghost])')));
  await page.evaluate(()=>{
    for(const n of document.querySelectorAll('main')){
      n.hidden=n.id==='second';n.dataset.appShellActivePage=String(!n.hidden);
    }
    document.querySelector('#first [data-app-action-timeline-scroll]').scrollTop=237;
  });
  await page.waitForSelector('#first .cp-dual-stage[data-cp-ghost]',{timeout:3000});
  assert.equal((await position()).top,237);
  assert.ok(await page.evaluate(()=>window.originalPet===document.querySelector('#first .cp-dual-stage')));
  await page.locator('#first [data-app-action-timeline-scroll]').evaluate(rail=>{rail.scrollTop=rail.scrollHeight});
  await page.waitForSelector('#first .cp-dual-stage:not([data-cp-ghost])',{timeout:3000});
});

test('Split thread ripples follow the chat column and drift after pointer activity settles',async t=>{
  const cfg={ripple:'all',motionLevel:'ultra',onDemand:true,mascot:{enabled:false}};
  const page=await fixture(t,cfg,splitThread);
  await page.waitForSelector('.cp-runes');
  await page.evaluate(()=>{
    window.framesPainted=0;
    for(const [proto,key] of [[WebGL2RenderingContext.prototype,'drawArrays'],[CanvasRenderingContext2D.prototype,'putImageData']]){
      const original=proto[key];
      proto[key]=function(...args){
        if(this.canvas.matches?.('.cp-runes'))framesPainted++;
        return original.apply(this,args);
      };
    }
  });
  await page.mouse.move(500,300);
  await page.waitForTimeout(1150);
  await page.evaluate(()=>{framesPainted=0});
  await page.waitForTimeout(1050);
  const count=await page.evaluate(()=>framesPainted);
  assert.ok(count>=2&&count<=8,String(count));
  await page.waitForTimeout(3250);
  const idle=await page.evaluate(()=>framesPainted);
  await page.waitForTimeout(700);
  assert.equal(await page.evaluate(()=>framesPainted),idle);
  await page.mouse.move(530,300);
  await page.waitForFunction(n=>framesPainted>n,idle,{timeout:2000});
  const aligned=()=>page.evaluate(()=>Math.abs(document.querySelector('.cp-runes').getBoundingClientRect().width-document.querySelector('[data-app-shell-main-pane]').getBoundingClientRect().width)<2);
  assert.ok(await aligned());
  await page.locator('[data-app-shell-main-pane]').evaluate(el=>el.style.width='60%');
  await page.waitForFunction(()=>Math.abs(document.querySelector('.cp-runes').getBoundingClientRect().width-document.querySelector('[data-app-shell-main-pane]').getBoundingClientRect().width)<2,null,{timeout:2000});
  await hostPatch(page,{...cfg,ripple:'home'});
  await page.waitForSelector('.cp-runes',{state:'detached',timeout:2000});
});

async function twoChatPanes(t,localMetrics,usageMode='standard'){
  const page=await usageFixture(t,{localMetrics,usageMode,contextCapsule:false,cacheHitRate:true,outputTps:true,hideNativeRing:true,mascot:{enabled:true}});
  page.setDefaultTimeout(3500);
  await page.evaluate(()=>{
   const m=document.querySelector('main'),wrap=document.querySelector('[data-app-action-timeline-scroll]');
   const ids=[1,2,3,4].map(j=>String(j).repeat(8)+'-1111-2222-3333-000000000000');
   const sid=document.querySelector('[data-app-action-sidebar-thread-id]');sid.dataset.appActionSidebarThreadId='local:'+ids[0];
   const pane=document.createElement('div');
   pane.setAttribute('data-app-shell-active-page','true');
   Object.assign(pane.style,{position:'absolute',inset:'0',display:'flex'});
   window.calls=[];
   window.__codexPrismHostCall=raw=>{
     const q=JSON.parse(raw);if(q.type!=='metricsSnapshot')return;
     const i=ids.indexOf(q.thread),j=ids.indexOf(q.turn)-2;
     calls.push([i,j]);
     const last={input:1000,cached:i===0?600:880,output:140,total:1140,reasoning:i===0?14:56};
     setTimeout(()=>window.__codexPrismMetrics?.(q.serial,i===j?{complete:true,capacity:8000,duration:10000,ttft:i?6600:2200,messageMs:5000,messageTokens:i?300:200,last,session:last,round:last}:null),i?10:100);
   };
   for(const i of [0,1]){
     const side=document.createElement('section');
     side.dataset.side=i?'R':'L';side.setAttribute('data-app-shell-focus-area','');
     if(i)side.setAttribute('data-app-shell-pane-content-viewport','');else {side.setAttribute('data-app-shell-main-pane','');side.dataset.appShellWorkspaceLayout='split';}
     Object.assign(side.style,{width:'50%',height:'100%',position:'relative'});
     const rail=wrap.cloneNode(true);
     rail.querySelectorAll('.cp-usage,#codex-prism-mascot-host,.cp-smooth-caret,.cp-prism-rim-cv').forEach(el=>el.remove());
     const turn=document.createElement('article');turn.dataset.turnTranscript='';turn.dataset.contentSearchTurnKey=ids[i+2];turn.style.height='30px';
     const owner={memoizedProps:{hostId:'local',conversationId:ids[i]}};
     turn.__reactFiber$test={return:owner,child:{memoizedProps:{turn:{turnId:ids[i+2],turnStartedAtMs:1000,items:[
       {type:'userMessage',startedAtMs:1000},{type:'agentMessage',startedAtMs:i?8000:3500}]}}}};
     rail.querySelector('[data-composer-surface-variant]').__reactFiber$test=owner;
     rail.prepend(turn);side.append(rail);pane.append(side);
   }
   wrap.replaceWith(pane);
   window.choose=side=>document.querySelector('[data-side='+side+'] .ProseMirror').focus();
   window.emitReport=i=>window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,data:{type:'mcp-notification',method:'thread/tokenUsage/updated',hostId:'local',params:{threadId:ids[i],turnId:ids[i+2],tokenUsage:{total:{inputTokens:1000,outputTokens:140,cachedInputTokens:i?880:600},last:{inputTokens:1000,outputTokens:140,cachedInputTokens:i?880:600}}}}}));
    window.choose('R');
  });
  return page;
}

test('Compact side chat shows the right split and cache values in each pane without replacing its neighbor',async t=>{
  const page=await twoChatPanes(t,true,'compact');
  const panel=page.locator('#codex-prism-cache-details');
  for(const [side,speed,share,cache] of [['L','40.0','10%','60.0%'],['R','60.0','40%','88.0%'],['L','40.0','10%','60.0%']]){
    const bar=page.locator('section[data-side='+side+'] .cp-usage');
    await bar.locator('b:text-is("'+speed+'")').waitFor();
    await bar.hover();
    await panel.waitFor({state:'visible'});
    assert.equal(await panel.count(),1);
    await panel.getByText('思考链 '+share,{exact:true}).waitFor();
    assert.equal(await panel.locator('.cp-cache-badge').innerText(),'缓存率 '+cache);
    assert.ok(await panel.evaluate(p=>p.scrollWidth===p.clientWidth));
    await page.keyboard.press('Escape');
  }
});

test('Side chat reads both local turns independently, including replies in reverse order and focus changes',async t=>{
  const page=await twoChatPanes(t,true);
  const left=page.locator('section[data-side=L]'),right=page.locator('section[data-side=R]');
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.cp-usage').count(),2);
  await left.locator('.cp-usage-speed b:text-is("40.0")').waitFor();
  await right.locator('.cp-usage-speed b:text-is("60.0")').waitFor();
  const values=async pane=>pane.locator('.cp-usage :is(b,strong)').allTextContents();
  for(const side of ['L','R','L']){
    await page.evaluate(side=>window.choose(side),side);
    const active=side==='L'?left:right;
    await active.locator('.cp-dual-stage').waitFor();
    assert.equal(await page.locator('.cp-dual-stage').count(),1);
    assert.deepEqual(await values(left),['60%','40.0','2.2s']);
    assert.deepEqual(await values(right),['88%','60.0','6.6s']);
    assert.equal(await page.locator('#codex-prism-cache-details').count(),0);
  }
  for(const pane of [right,left]){
    const trigger=pane.locator('.cp-usage');
    await trigger.hover();
    await page.waitForSelector('#codex-prism-cache-details');
    await page.waitForFunction(side=>document.querySelector('section[data-side='+side+'] [aria-describedby="codex-prism-cache-details"]'),pane===left?'L':'R');
    assert.equal(await page.locator('#codex-prism-cache-details').count(),1);
  }
  assert.ok(await page.evaluate(()=>calls.length>=2 && calls.every(([a,b])=>a===b)));
  await right.evaluate(node=>node.remove());
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.cp-usage').count(),1);
  assert.deepEqual(await values(left),['60%','40.0','2.2s']);
});

test('Side chat keeps live usage on the correct side with enhancement off and a shared selected row',async t=>{
  const page=await twoChatPanes(t,false);
  await page.waitForTimeout(350);
  await page.evaluate(()=>{window.choose('L');window.emitReport(1);window.emitReport(0)});
  await page.waitForTimeout(180);
  const values=()=>page.locator('section .cp-usage-cache b').allTextContents();
  assert.deepEqual(await values(),['60%','88%']);
  await page.evaluate(()=>{window.choose('R');window.emitReport(0);window.emitReport(1)});
  await page.waitForTimeout(160);
  assert.deepEqual(await values(),['60%','88%']);
  assert.deepEqual(await page.locator('section .cp-usage-ttft strong').allTextContents(),['2.5s','7.0s']);
  assert.deepEqual(await page.evaluate(()=>window.calls),[]);
});

test('Single chat uses compact metrics and wraps only when the model would be covered',async t=>{
  const page=await usageFixture(t,{hideNativeRing:true,contextCapsule:false});
  await populateUsage(page);
  await page.evaluate(()=>{
    const group=document.querySelector('[data-composer-leading-controls]');
    group.style.display='flex';group.querySelector('button').style.width='28px';
    group.insertAdjacentHTML('beforeend','<button data-composer-navigation-target="permissions" style="width:70px">完全访问</button>');
    const permissions=group.lastElementChild,box=group.closest('[data-composer-surface-variant]');
    const tools=box.querySelector('[data-composer-trailing-controls]');
    tools.style.gap='4px';
    const left=permissions.getBoundingClientRect().right-box.getBoundingClientRect().left;
    box.style.width=left+7+box.querySelector('.cp-usage').offsetWidth+10+tools.offsetWidth-20+'px';
  });
  await page.waitForTimeout(250);
  const bar=page.locator('.cp-usage');
  assert.equal(await bar.getAttribute('data-cp-stats'),'inline');
  assert.deepEqual(await bar.evaluate(b=>[getComputedStyle(b).fontSize,getComputedStyle(b).fontWeight,
    getComputedStyle(b.querySelector('svg')).width,getComputedStyle(b.querySelector('.cp-usage-speed')).gap]),
    ['14px','500','13px','2px']);
  const x=await bar.boundingBox(),model=page.locator('[data-selected-reasoning-effort]');
  assert.ok(x.x+x.width+5<(await model.boundingBox()).x);
  await model.click({trial:true,timeout:2000});
  const box=page.locator('[data-composer-surface-variant]');
  await box.evaluate(el=>el.style.width=el.offsetWidth-24+'px');
  await page.waitForSelector('.cp-usage[data-cp-tight][data-cp-stats="inline"]',{timeout:2200});
  const narrow=await bar.boundingBox();
  assert.ok(narrow.width<x.width && narrow.x+narrow.width+5<(await model.boundingBox()).x);
  assert.equal(await bar.evaluate(b=>getComputedStyle(b).fontSize),'14px');
  await model.click({trial:true,timeout:2000});
  await box.evaluate(el=>el.style.width=el.offsetWidth-35+'px');
  await page.waitForSelector('.cp-usage[data-cp-stats="row"]',{timeout:2200});
  await model.click({trial:true,timeout:2000});
});

test('Chat pets stay translucent and pass pointers through until the transcript returns to the bottom',async t=>{
  const page=await fixture(t,{mascot:{enabled:true,group:'quad',minis:true},adaptiveFps:true},splitThread);
  const stage=page.locator('.cp-dual-stage');
  await stage.waitFor();
  const result=await stage.evaluate(async host=>{
    const rail=host.closest('[data-app-action-timeline-scroll]');
    const actor=host.querySelector('.cp-rig-mascot-actor'),mini=host.querySelector('.cp-rig-mini-crab-canvas');
    const hit=()=>getComputedStyle(actor,'::before').pointerEvents;
    rail.querySelector('[data-thread-user-message-navigation-content]').style.minHeight='2600px';
    rail.scrollTop=rail.scrollHeight;
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    await wait(450);
    const before=hit();
    rail.scrollTop-=80;
    await new Promise(requestAnimationFrame);
    const immediate=hit();
    const frames=new Set();
    for(let i=0;i<10;i++){
      await wait(110);
      rail.scrollTop-=80;
      frames.add([...host.querySelectorAll('.cp-rig-mascot-canvas')].map(c=>c.toDataURL()).join());
    }
    return {before,immediate,opacity:getComputedStyle(host).opacity,main:hit(),mini:getComputedStyle(mini).pointerEvents,
      animated:frames.size>1,play:getComputedStyle(actor).animationPlayState};
  });
  assert.deepEqual(result,{before:'auto',immediate:'none',opacity:'0.4',main:'none',mini:'none',animated:true,play:'running'});
  await page.waitForTimeout(800);
  const reading=await stage.evaluate(host=>[
    getComputedStyle(host).opacity,
    getComputedStyle(host.querySelector('.cp-rig-mascot-actor'),'::before').pointerEvents,
    getComputedStyle(host.querySelector('.cp-rig-mini-crab-canvas')).pointerEvents
  ]);
  assert.deepEqual(reading,['0.4','none','none']);
  await page.locator('[data-app-action-timeline-scroll]').evaluate(el=>el.scrollTop=el.scrollHeight);
  await page.waitForFunction(()=>{
    const stage=document.querySelector('.cp-dual-stage');
    return getComputedStyle(stage).opacity==='1' &&
      getComputedStyle(stage.querySelector('.cp-rig-mascot-actor'),'::before').pointerEvents==='auto' &&
      getComputedStyle(stage.querySelector('.cp-rig-mini-crab-canvas')).pointerEvents==='auto';
  },null,{timeout:2500});
});

test('A wheel gesture starting on a pet scrolls the transcript exactly once even with adaptive FPS off',async t=>{
  const page=await fixture(t,{mascot:{enabled:true,group:'solo'},adaptiveFps:false,
    performanceMode:true,freezeOnScroll:false},splitThread);
  const rail=page.locator('[data-app-action-timeline-scroll]');
  const actor=page.locator('.cp-rig-mascot-actor');
  await actor.waitFor();
  await rail.evaluate(el=>{
    el.querySelector('[data-thread-user-message-navigation-content]').style.minHeight='2300px';
    el.scrollTop=el.scrollHeight;
  });
  await page.waitForTimeout(450);
  const r=await actor.boundingBox();
  await page.mouse.move(r.x+r.width/2,r.y+r.height-18);
  const before=await rail.evaluate(el=>el.scrollTop);
  const dy=-140;
  assert.ok(before>140);
  await page.mouse.wheel(0,dy);
  await page.waitForSelector('.cp-dual-stage[data-cp-scroll-hold="chat"]',{timeout:2000});
  await page.waitForSelector('.cp-dual-stage:not([data-cp-scroll-hold])',{timeout:2000});
  assert.equal(await rail.evaluate(el=>el.scrollTop),before+dy);
  const zoom=await actor.evaluate(el=>el.dispatchEvent(new WheelEvent('wheel',
    {deltaY:100,ctrlKey:true,bubbles:true,cancelable:true})));
  assert.equal(zoom,true);
  assert.equal(await rail.evaluate(el=>el.scrollTop),before+dy);
});

test('Pets stay visible during and after transcript scrolling without moving the reader',async t=>{
  const page=await fixture(t,{mascot:{enabled:true},adaptiveFps:true},splitThread);
  const rail=page.locator('[data-app-action-timeline-scroll]');
  const stage=await page.waitForSelector('.cp-dual-stage');
  const visible=()=>stage.evaluate(n=>n.checkVisibility({opacityProperty:true,visibilityProperty:true}));
  await rail.evaluate(el=>{
    el.querySelector('[data-thread-user-message-navigation-content]').style.minHeight='2200px';
    el.scrollTop=el.scrollHeight;
  });
  for(const distance of [2,25,650,1,0]){
    await rail.evaluate((el,px)=>el.scrollTop=el.scrollHeight-el.clientHeight-px,distance);
    await page.waitForSelector('.cp-dual-stage[data-cp-scroll-hold]',{timeout:2000});
    assert.ok(await visible(),'while scrolling '+distance+'px from bottom');
    await page.waitForSelector('.cp-dual-stage:not([data-cp-scroll-hold])',{timeout:2000});
    assert.ok(await visible(),'after settling '+distance+'px from bottom');
    assert.equal(await stage.evaluate(n=>getComputedStyle(n).opacity),distance>1?'0.4':'1');
    const remaining=await rail.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop);
    assert.ok(Math.abs(remaining-distance)<2,String(remaining));
  }
});

test('Side chat pets follow each transcript position across focus changes and content resizing',async t=>{
  const page=await twoChatPanes(t,true);
  await page.evaluate(()=>{
    for(const pane of document.querySelectorAll('section[data-side]')){
      const rail=pane.querySelector('[data-app-action-timeline-scroll]');
      rail.style.cssText='height:100%;overflow:auto';
      rail.querySelector('article').style.height='2200px';
      rail.scrollTop=rail.scrollHeight-rail.clientHeight-(pane.dataset.side==='L'?420:0);
    }
  });
  const check=async(side,opacity)=>{
    await page.waitForFunction(([side,opacity])=>{
      const stage=document.querySelector('section[data-side='+side+'] .cp-dual-stage');
      return stage && getComputedStyle(stage).opacity===opacity &&
        !stage.hasAttribute('data-cp-scroll-hold');
    },[side,opacity],{timeout:3000});
  };
  await check('R','1');
  await page.evaluate(()=>window.choose('L'));
  await check('L','0.4');
  await page.evaluate(()=>window.choose('R'));
  await check('R','1');
  // Growing the last message changes the gap even without a scroll event.
  const article=page.locator('section[data-side=R] article');
  await article.evaluate(el=>el.style.height='2500px');
  await check('R','0.4');
  await article.evaluate(el=>el.style.height='2200px');
  await check('R','1');
  await page.evaluate(()=>window.choose('L'));
  await check('L','0.4');
});

test('Side chat tab changes discard late replies while the primary keeps its own measurements',async t=>{
  const page=await twoChatPanes(t,true);
  const left=page.locator('section[data-side=L]'),right=page.locator('section[data-side=R]');
  await left.locator('.cp-usage-speed b:text-is("40.0")').waitFor();
  await right.locator('.cp-usage-speed b:text-is("60.0")').waitFor();
  await page.evaluate(()=>{
    const panel=document.querySelector('section[data-side=R]');
    const turn=panel.querySelector('[data-turn-transcript]');
    const editor=panel.querySelector('[data-composer-surface-variant]');
    window.pending=[];
    const previous=window.__codexPrismHostCall;
    window.__codexPrismHostCall=raw=>{
      const q=JSON.parse(raw);
      if(q.type!=='metricsSnapshot'||!q.side)return previous(raw);
      const last={input:1000,cached:950,output:70,total:1070};
      pending.push(tokens=>window.__codexPrismMetrics?.(q.serial,{complete:true,capacity:8000,ttft:7500,
        messageMs:1000,messageTokens:tokens,round:last,last,session:last}));
    };
    window.switchTab=n=>{
      const uuid=i=>String(i).repeat(8)+'-1111-2222-3333-000000000000';
      const owner={memoizedProps:{hostId:'local',conversationId:uuid(n)}};
      editor.__reactFiber$test=owner;
      turn.__reactFiber$test={return:owner};
      turn.dataset.contentSearchTurnKey=uuid(n+1);
    };
    switchTab(5);
  });
  await page.waitForFunction(()=>pending.length===1);
  await page.evaluate(()=>window.switchTab(7));
  await page.waitForFunction(()=>pending.length===2);
  await page.evaluate(()=>{pending[1](70);pending[0](99)});
  await right.locator('.cp-usage-speed b:text-is("70.0")').waitFor();
  await right.evaluate(el=>el.remove());
  await page.waitForTimeout(220);
  await page.evaluate(()=>pending[1](99));
  assert.equal(await left.locator('.cp-usage-speed b').textContent(),'40.0');
  assert.equal(await page.locator('.cp-usage').count(),1);
});

test('Side chat keeps both 563px and 617px composers level with full speed, TTFT and cache labels',async t=>{
  const page=await twoChatPanes(t,true);
  await page.locator('section[data-side=L] .cp-usage-speed b:text-is("40.0")').waitFor();
  await page.locator('section[data-side=R] .cp-usage-speed b:text-is("60.0")').waitFor();
  // Match the desktop permissions button, hidden native ring, model and two actions.
  await page.evaluate(()=>{
    for(const pane of document.querySelectorAll('section[data-side]')){
      const box=pane.querySelector('[data-composer-surface-variant]');
      box.style.width=pane.dataset.side==='L'?'563px':'617px';
      const tools=box.querySelector('[data-composer-body]');
      tools.style.paddingInline='8px';
      const group=tools.querySelector('[data-composer-leading-controls]');
      group.style.display='flex';group.querySelector('button').style.width='28px';
      group.insertAdjacentHTML('beforeend','<button data-composer-navigation-target="permissions" style="width:70px">完全访问</button>');
      const tail=tools.querySelector('[data-composer-trailing-controls]');
      tail.style.gap='4px';
      tail.querySelector('[data-selected-reasoning-effort]').style.width='141px';
      tail.querySelector('#send').style.width='28px';
      tail.querySelector('#send').style.marginLeft='4px';
      tail.querySelector('#send').insertAdjacentHTML('beforebegin','<button style="width:28px;margin-left:4px">Mic</button>');
    }
  });
  const left=page.locator('section[data-side=L]'),right=page.locator('section[data-side=R]');
  const layout=()=>page.evaluate(()=>[...document.querySelectorAll('section[data-side]')].map(pane=>{
    const box=pane.querySelector('[data-composer-surface-variant]'),bar=box.querySelector('.cp-usage');
    const a=bar.getBoundingClientRect(),b=box.getBoundingClientRect();
    const p=box.querySelector('[data-composer-navigation-target="permissions"]').getBoundingClientRect();
    const model=box.querySelector('[data-selected-reasoning-effort]').getBoundingClientRect();
    return {mode:bar.dataset.cpStats,top:b.top,height:b.height,gap:a.left-p.right,space:model.left-a.right,
      width:a.width,dy:Math.abs(a.top+a.height/2-p.top-p.height/2),labels:bar.innerText,clipped:bar.scrollWidth>bar.clientWidth+1};
  }));
  const check=async()=>{
    await page.waitForTimeout(200);
    const result=await layout(),info=JSON.stringify(result);
    for(const r of result){
      assert.equal(r.mode,'inline',info);
      assert.ok(r.gap>=4 && r.space>=5 && r.dy<1.5 && !r.clipped,info);
      for(const text of ['tok/s','TTFT','缓存','%'])assert.ok(r.labels.includes(text),info);
    }
    assert.ok(Math.abs(result[0].height-result[1].height)<1 && Math.abs(result[0].top-result[1].top)<1,info);
    return result;
  };
  await check();
  for(const pane of [left,right]){
    for(const button of ['[data-composer-navigation-target="permissions"]','[data-selected-reasoning-effort]','#send'])
      await pane.locator(button).click({trial:true});
  }
  await left.locator('.cp-usage').hover();
  await page.waitForSelector('#codex-prism-cache-details');
  await page.keyboard.press('Escape');
  await page.mouse.move(10,10);
  const box=left.locator('[data-composer-surface-variant]');
  await box.evaluate(b=>b.style.width='455px');
  await left.locator('.cp-usage[data-cp-stats="row"]').waitFor();
  await box.evaluate(b=>b.style.width='563px');
  await check();
  await page.locator('[data-app-shell-active-page]').evaluate(el=>el.style.zoom='1.25');
  await check();
  const density=()=>left.locator('.cp-usage').evaluate(bar=>{
    const style=getComputedStyle(bar);
    return {font:style.fontSize,weight:style.fontWeight,family:style.fontFamily,spacing:style.letterSpacing,
      ring:getComputedStyle(bar.querySelector('svg')).width,gap:getComputedStyle(bar.querySelector('.cp-usage-speed')).gap,
      width:bar.offsetWidth,mode:bar.dataset.cpStats};
  });
  const paired=await density();
  assert.equal(paired.font,'14px');
  assert.equal(await right.locator('.cp-usage').evaluate(b=>getComputedStyle(b).fontSize),'14px');
  await right.evaluate(p=>p.remove());
  await page.waitForTimeout(200);
  assert.deepEqual(await density(),paired);
  for(const width of [591,736]){
    await box.evaluate((b,w)=>b.style.width=w+'px',width);
    await page.waitForTimeout(200);
    const [single]=await layout();
    assert.equal((await density()).font,'14px');
    assert.equal(single.mode,'inline');
    assert.ok(single.gap>=4 && single.space>=5 && single.dy<1.5 && !single.clipped,JSON.stringify(single));
  }
  await left.locator('.cp-usage').hover();
  await page.waitForSelector('#codex-prism-cache-details');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#codex-prism-cache-details',{state:'detached'});
  assert.equal(await page.locator('.cp-usage').count(),1);
});

test('Warm message bubbles keep native Markdown readable across theme changes',async t=>{
  const markup=splitThread.replace('</style>',`
    :root { --color-text-user-message:#102b50 }
    [data-markdown-text-tone="user-message"],.text-user-message { color:var(--color-text-user-message) }
    a {color:#378ade}
    </style>`).replace('>Sample</div>',`><div data-markdown-text-tone="user-message">Sample
      <a href="#">Link</a><span class="text-user-message">Reference</span>
    </div></div>`);
  const cfg={themeMode:'dark',darkPalette:'warm',accent:'amber',bubbleStyle:'prism'};
  const page=await fixture(t,cfg,markup);
  const colors=()=>page.locator('[data-markdown-text-tone],.text-user-message,[data-user-message-bubble] a').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).color));
  const check=async ink=>assert.deepEqual(await colors(),[ink,'rgb(55, 138, 222)',ink]);
  await check('rgb(245, 240, 230)');
  await hostPatch(page,{...cfg,themeMode:'light',bubbleStyle:'aura',wallpaper:{enabled:true,scene:'aurora'}});
  await check('rgb(25, 34, 55)');
  await hostPatch(page,{...cfg,bubbleStyle:'classic'});
  await check('rgb(16, 43, 80)');
  await hostPatch(page,{...cfg,enabled:false});
  await check('rgb(16, 43, 80)');
});

// Windows 26.1218.14179 places the menu on a separate drag row and can give
// the whole remaining tab row to a single title. Only the controls are real.
const menu14179='<div class="flex h-(--app-shell-application-menu-height)" style="position:absolute;inset:0 0 auto;height:36px;display:flex;align-items:center;-webkit-app-region:drag"><div role="menubar" style="width:320px"><button style="-webkit-app-region:no-drag">File</button></div></div>';
test('14179 keeps a live clock off transcript, menu, dock and changing tab controls',async t=>{
  const markup=html.replace('<header data-app-shell-titlebar></header>',menu14179+
    '<header data-app-shell-titlebar="true" style="left:268px;top:36px;height:46px;display:flex">'+
    '<button id="threadName" style="flex:1">Thread</button><button style="width:112px">Tools</button></header>');
  const page=await fixture(t,{...workSettings,wallpaper:{enabled:true,scene:'aurora'}},markup);
  await page.setViewportSize({width:1090,height:771});
  await page.mouse.move(220,450);
  await taskStart(page);await untilTask(page,'editing');
  const menu=page.locator('[role=menubar]');
  assert.equal(await menu.evaluate(n=>getComputedStyle(n).opacity),'0.84');
  await menu.locator('button').focus();
  assert.equal(await menu.evaluate(n=>getComputedStyle(n).opacity),'1');
  const fits=expected=>page.waitForFunction(expected=>{
    const rect=q=>document.querySelector(q).getBoundingClientRect();
    const r=rect('#codex-prism-task-island');
    const overlaps=b=>b.right>r.left && b.left<r.right && b.top<r.bottom && b.bottom>r.top;
    return r.width>50 && r.top>=0 && (expected==='menu'?r.bottom<=36:r.top>=36&&r.bottom<=82) &&
      !['[role=menubar]','#codex-prism-dock-host','#threadName','header button:last-child'].some(q=>overlaps(rect(q)));
  },expected,{timeout:2000});
  await fits('menu');
  await page.locator('#threadName').evaluate(n=>n.style.flex='0 0 145px');
  await fits('header');
  await page.locator('#threadName').evaluate(n=>n.style.flex='1');
  await fits('menu');
  await page.setViewportSize({width:520,height:771});
  await page.waitForFunction(()=>!document.querySelector('#codex-prism-task-island').checkVisibility({visibilityProperty:true}),null,{timeout:2000});
  await page.setViewportSize({width:1090,height:771});await fits('menu');
  await hostPatch(page,{titleStyle:'mist',wallpaper:{enabled:true,scene:'aurora'}});
  assert.match(await menu.evaluate(n=>getComputedStyle(n.parentNode).boxShadow),/inset/);
});

test('14179 applies shadow to Markdown prompts and leaves voice, dictation and actions native',async t=>{
  const page=await fixture(t,{bubbleStyle:'prism',wallpaper:{enabled:true,scene:'aurora'}});
  await page.waitForSelector('.cp-wp-media');
  const styles=await page.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    box.insertAdjacentHTML('beforebegin','<div data-user-message-bubble><div class="text-size-chat whitespace-pre-wrap"><div data-markdown-text-tone="user-message"><p>Prompt</p></div></div><button style="opacity:.7">Copy</button></div>');
    box.insertAdjacentHTML('beforeend','<div data-composer-trailing-controls>'+
      ['data-composer-voice-start','data-dictation-button','aria-label="停止"','aria-label="发送"'].map(a=>'<button class="size-token-button-composer rounded-full" '+a+'></button>').join('')+'</div>');
    return [getComputedStyle(document.querySelector('[data-user-message-bubble] p')).textShadow,
      getComputedStyle(document.querySelector('[data-user-message-bubble] button')).opacity,
      ...[...box.querySelectorAll('button')].map(b=>getComputedStyle(b).backgroundImage!=='none')];
  });
  assert.notEqual(styles[0],'none');
  assert.deepEqual(styles.slice(1),['0.7',false,false,false,true]);
});

test('14179 waits on sibling questions and approvals, survives Stop removal, resumes the same clock',async t=>{
  const markup=html.replace('<div data-composer-placement="thread">','<div data-codex-composer-root data-composer-placement="thread"><div id="requests"></div>');
  const page=await fixture(t,workSettings,markup);
  const requests=page.locator('#requests');
  await taskStart(page);await untilTask(page,'editing');
  await requests.evaluate(n=>n.innerHTML='<div data-question-open="true"><div data-composer-request-card data-codex-composer-request-navigation><button data-request-input-submit>OK</button></div></div>');
  await untilTask(page,'approval');
  await page.waitForSelector('#codex-prism-mascot-host[data-workbench="approval"]',{timeout:1600});
  await page.locator('button[aria-label="停止"]').evaluate(n=>n.remove());
  await page.waitForTimeout(1280);
  await untilTask(page,'approval');
  await requests.evaluate(n=>{
    n.closest('[data-composer-placement]').querySelector('[data-composer-surface-variant]').insertAdjacentHTML('beforeend','<button aria-label="停止">Stop</button>');
    n.replaceChildren();
  });
  await untilTask(page,'editing');
  assert.ok(await secondsInChip(page)>=1);
  await requests.evaluate(n=>n.innerHTML='<section hidden><div data-composer-request-card data-codex-approval-surface><button>Allow</button></div></section>');
  await page.waitForTimeout(180);await untilTask(page,'editing');
  await requests.evaluate(n=>n.firstChild.hidden=false);
  await untilTask(page,'approval');
  await requests.evaluate(n=>n.firstChild.setAttribute('aria-hidden','true'));
  await untilTask(page,'editing');
  await requests.evaluate(n=>n.firstChild.removeAttribute('aria-hidden'));
  await untilTask(page,'approval');
  await requests.evaluate(n=>n.replaceChildren());
  await untilTask(page,'editing');
});

test('14179 reads explicit turn counts only from host summary controls and never from markdown',async t=>{
  const page=await fixture(t,workSettings);
  await taskStart(page);await untilTask(page,'editing');
  const turn=page.locator('article'), chip=page.locator('.cp-status-meta');
  await turn.evaluate(n=>n.insertAdjacentHTML('afterbegin',
    '<div data-markdown-text-style><button class="text-size-chat"><span class="truncate-text">This agent changed 99 files</span></button></div>'+
    '<div data-turn-summary-slot><button data-turn-disclosure-button>Read 12 files</button></div>'));
  await page.waitForTimeout(150);
  assert.equal(await chip.textContent(),'');
  await turn.locator('[data-turn-disclosure-button]').evaluate(n=>n.textContent='已编辑一个文件');
  const count=n=>page.waitForFunction(n=>document.querySelector('.cp-status-meta')?.textContent===n+' 个文件',n,{timeout:1700});
  await count(1);
  await turn.locator('[data-turn-disclosure-button]').evaluate(n=>n.textContent='Edited 3 files');
  await count(3);
  await turn.evaluate(n=>n.insertAdjacentHTML('beforeend','<button type="button" class="text-size-chat"><span class="truncate-text">此智能体修改了 5 个文件</span><span>+42</span></button>'));
  await count(5);
  await turn.evaluate(n=>n.lastChild.firstChild.firstChild.data='This agent changed 7 files');
  await count(7);
  await turn.evaluate(n=>n.lastChild.remove());
  await count(3);
});

test('14179 reduces picker decorations without disabling its native ticks and restores them on opt-out',async t=>{
  const page=await controls(t);
  const slider=page.locator('[data-model-picker-power-slider]');
  await slider.evaluate(n=>n.insertAdjacentHTML('beforeend',
    '<div data-model-picker-power-slider-orbit-field style="position:relative;width:200px;height:28px;--slider-position:calc(100% - 58px)">'+
    '<div class="Track-example" style="position:absolute;inset:2px 0;overflow:hidden">'+
    '<div class="Range-example Range-slide" style="height:100%;transform:translateX(calc(var(--slider-position) - 100%))">'+
    '<div class="Field-example"><canvas data-renderer-status="ready"></canvas></div></div></div><svg width="28" height="28"></svg></div>'+
    '<div data-in-field="true"><button class="Tick-example" style="opacity:0" data-reasoning-slider>Power</button></div>'+
    '<span data-model-picker-power-slider-max-burst style="animation:cp-blink 1s infinite"></span>'));
  const state=()=>slider.evaluate(n=>[getComputedStyle(n.querySelector('canvas')).display,
    getComputedStyle(n.querySelector('button')).opacity,getComputedStyle(n.querySelector('span[data-model-picker-power-slider-max-burst]')).animationName]);
  await hostPatch(page,{reduceCodexMotion:true});
  assert.deepEqual(await state(),['none','1','none']);
  assert.deepEqual(await slider.locator('.Track-example').evaluateAll(nodes=>nodes.map(el=>
    getComputedStyle(el).boxShadow==='none')),[false,true]);
  const fill=()=>slider.evaluate(n=>{
    const field=n.querySelector('[data-model-picker-power-slider-orbit-field]');
    const range=field.querySelector('.Range-example');
    const width=range.getBoundingClientRect().right-field.getBoundingClientRect().left;
    return [width,getComputedStyle(range).backgroundImage.includes('linear-gradient'),field.querySelector('svg').checkVisibility()];
  });
  assert.deepEqual(await fill(),[142,true,true]);
  await slider.evaluate(n=>n.querySelector('[data-model-picker-power-slider-orbit-field]').style.setProperty('--slider-position','30%'));
  assert.deepEqual(await fill(),[60,true,true]);
  await slider.locator('button').click({timeout:1300});
  await hostPatch(page,{reduceCodexMotion:false});
  assert.deepEqual(await state(),['inline','0','cp-blink']);
  assert.deepEqual(await fill(),[60,true,true]);
});

test('recycling a turn does not invalidate multi-level picker and timeline descendant checks',async t=>{
  const page=await fixture(t,workSettings);
  const costly=await page.evaluate(()=>{
    const result=[];
    function walk(rules){
      for(const rule of rules){
        if(/html:has\(|:has\(\[data-(?:model-picker-power-slider-orbit-field|thread-scroll-footer|app-shell-main-pane)\]\s+/.test(rule.selectorText||''))result.push(rule.selectorText);
        if(rule.cssRules)walk(rule.cssRules);
      }
    }
    walk(document.getElementById('codex-prism-styles').sheet.cssRules);
    return result;
  });
  assert.deepEqual(costly,[]);
});

test('14179 pet hit area yields to the native scroll-to-bottom class and recovers on exit',async t=>{
  const page=await fixture(t,workSettings);
  await page.waitForSelector('.cp-rig-mascot-actor');
  const point=await page.evaluate(()=>{
    const stage=document.querySelector('#codex-prism-mascot-host');
    const b=stage.getBoundingClientRect();
    const link=document.createElement('button');
    link.className='group/scroll-to-bottom';
    link.style.cssText='position:fixed;pointer-events:auto;z-index:30;width:32px;height:32px;left:'+(b.left+32)+'px;top:'+(b.top+28)+'px';
    document.querySelector('main').append(link);
    link.onclick=()=>link.dataset.used='1';
    return [b.left+48,b.top+44];
  });
  await page.mouse.move(...point);
  const yieldAttr=()=>page.locator('#codex-prism-mascot-host').getAttribute('data-cp-mascot-sb-yield');
  assert.equal(await yieldAttr(),'1');
  await page.mouse.click(...point);
  assert.equal(await page.locator('[class~="group/scroll-to-bottom"]').getAttribute('data-used'),'1');
  await page.mouse.move(120,150);
  assert.equal(await yieldAttr(),null);
});
