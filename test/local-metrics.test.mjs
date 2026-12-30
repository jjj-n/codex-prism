/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Verify rollout owners and isolate conversation copies. */
/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Local metrics preference and background usage. */
/* Codex Prism · GPL-3.0-only · Local modification 2026-12-28 · Turn metrics and output split. */
/* Codex Prism · GPL-3.0-only · Local numeric snapshots. No real profile access. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, appendFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createMetricsReader } from '../src/daemon/local-metrics.mjs';
import { normalizeConfig } from '../src/config/schema.mjs';

const thread='11111111-1111-4111-8111-111111111111';
const turn='22222222-2222-4222-8222-222222222222';
const other='33333333-3333-4333-8333-333333333333';
const line=(type,data={})=>JSON.stringify({timestamp:'2026-12-23',type:'event_msg',
  payload:{type,turn_id:turn,...data}})+'\n';
const count=(n,o)=>({input_tokens:n,cached_input_tokens:n/2,total_tokens:n+o,
  output_tokens:o,reasoning_output_tokens:o/5});
const report=(last,total)=>JSON.stringify({type:'event_msg',payload:{type:'token_count',
  info:{model_context_window:8000,total_token_usage:total,last_token_usage:last}}})+'\n';

async function setup(t,unsafe=false){
  let DatabaseSync;
  try { ({DatabaseSync}=await import('node:sqlite')); }
  catch { t.skip('Runtime without node:sqlite'); return; }
  const dir=mkdtempSync(path.join(os.tmpdir(),'prism-metrics-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const parent=path.join(dir,unsafe?'outside':'sessions','2026','12','23');
  mkdirSync(parent,{recursive:true});
  const db=new DatabaseSync(path.join(dir,'state_5.sqlite'));
  db.exec('CREATE TABLE threads (id TEXT PRIMARY KEY,rollout_path TEXT)');
  db.close();
  const index=(id,key)=>{
    const file=path.join(parent,'rollout-2026-12-23T01-02-03-'+key+'.jsonl');
    const conn=new DatabaseSync(path.join(dir,'state_5.sqlite'));
    try { conn.prepare('INSERT OR REPLACE INTO threads VALUES (?,?)').run(id,file); }
    finally { conn.close(); }
    return file;
  };
  return {file:index(thread,thread),index,read:createMetricsReader(dir)};
}

test('a fresh install enables local metrics, and manual opt-out survives reload, unrelated edits and reset',async t=>{
  const {readConfig,updateConfigPatch,resetConfig,getPaths}=await import('../src/config/store.mjs');
  const home=mkdtempSync(path.join(os.tmpdir(),'prism-profile-'));
  t.after(()=>rmSync(home,{recursive:true,force:true}));
  assert.equal(readConfig(home).localMetrics,true);
  assert.equal(JSON.parse(readFileSync(getPaths(home).configFile,'utf8')).localMetrics,true);
  updateConfigPatch({localMetrics:false},home);
  assert.equal(readConfig(home).localMetrics,false);
  updateConfigPatch({usageMode:'full',mascot:{enabled:false}},home);
  assert.equal(readConfig(home).localMetrics,false);
  assert.equal(resetConfig(home).localMetrics,false);
  assert.equal(readConfig(home).localMetrics,false);
  updateConfigPatch({localMetrics:true},home);
  assert.equal(readConfig(home).localMetrics,true);
  assert.equal(resetConfig(home).localMetrics,true);
});

test('old profiles without a preference and damaged profiles do not enable local reads',async t=>{
  const {readConfig,updateConfigPatch,getPaths,ensureDataDirs}=await import('../src/config/store.mjs');
  const home=mkdtempSync(path.join(os.tmpdir(),'prism-profile-'));
  t.after(()=>rmSync(home,{recursive:true,force:true}));
  ensureDataDirs(home);
  for(const raw of ['{}','null','[]','{"localMetrics":"true"}','{"localMetrics":']){
    writeFileSync(getPaths(home).configFile,raw);
    assert.equal(readConfig(home).localMetrics,false);
    updateConfigPatch({usageMode:'compact'},home);
    assert.equal(readConfig(home).localMetrics,false);
  }
});

test('local metrics accept only boolean preferences and a supported mode',()=>{
  for(const v of [undefined,null,'true',1,false]){
    assert.equal(normalizeConfig({localMetrics:v}).localMetrics,false);
  }
  assert.equal(normalizeConfig({localMetrics:true}).localMetrics,true);
  assert.equal(normalizeConfig({usageMode:'obsolete'}).usageMode,'standard');
  for(const usageMode of ['compact','standard','full'])assert.equal(normalizeConfig({usageMode}).usageMode,usageMode);
});

test('local metrics match exact thread/turn, skip partial lines and expose only counters',async t=>{
  const f=await setup(t); if(!f)return;
  const {file,read}=f;
  writeFileSync(file,line('task_started',{turn_id:other})+report(count(100,20),count(100,20))+
    line('task_started')+line('item_completed',{item:{type:'CommandExecution',command:'private'}})+
    report(count(200,50),count(300,70))+report(count(200,50),count(300,70))+
    line('item_completed',{item:{type:'AgentMessage',phase:'commentary'},content_token_count:30})+
    line('item_completed',{item:{type:'AgentMessage',phase:'final_answer',content:'private'},
      started_at_ms:1000,completed_at_ms:3000,content_token_count:40}));
  const end=line('task_complete',{time_to_first_token_ms:230,duration_ms:4600,last_agent_message:'private'});
  appendFileSync(file,end.slice(0,37));
  let result=await read(thread,turn);
  assert.equal(result.complete,undefined);
  assert.equal(result.messageTokens,40);
  assert.equal(result.messageMs,2000);
  assert.equal(result.tools,1);
  assert.equal(result.reports,1);
  assert.equal(result.capacity,8000);
  assert.equal(result.session.output,70);
  assert.equal(result.round.output,50);
  assert.equal(result.round.input,200);
  assert.equal(result.round.reasoning,10);
  appendFileSync(file,end.slice(37));
  result=await read(thread,turn);
  assert.equal(result.ttft,230);
  assert.equal(result.duration,4600);
  assert.equal(result.complete,true);
  assert.equal(JSON.stringify(result).includes('private'),false);
  assert.equal(await read(thread,thread),null);
  assert.equal(await read(other,turn),null);
  assert.equal(await read('../sessions',turn),null);
  await read(thread,turn);
  writeFileSync(file,line('task_started',{turn_id:other}));
  assert.equal(await read(thread,turn),null);
});

test('local metrics restore only the adjacent completed turn and ignore retry counters',async t=>{
  const f=await setup(t); if(!f)return;
  const {file,read}=f;
  const old=count(100,20),fresh=count(200,50);
  writeFileSync(file,line('task_started',{turn_id:other})+report(old,old)+
    line('item_completed',{turn_id:other,item:{type:'AgentMessage',phase:'final_answer',content:'private'},
      started_at_ms:1000,completed_at_ms:3000,content_token_count:40})+
    line('task_complete',{turn_id:other,time_to_first_token_ms:1234,duration_ms:3200,last_agent_message:'private'}));
  assert.equal(await read(thread,turn),null);
  appendFileSync(file,line('task_started')+line('item_completed',{item:{type:'UserMessage'}}));
  let result=await read(thread,turn);
  assert.equal(result.previous?.ttft,1234);
  assert.equal(result.previous.messageTokens,40);
  assert.equal(result.previous.messageMs,2000);
  assert.equal(result.previous.round.output,20);
  assert.equal(result.previous.session.cached,50);
  assert.equal(result.ttft,undefined);
  assert.equal(result.session,undefined);
  assert.equal(JSON.stringify(result).includes('private'),false);
  assert.equal(JSON.stringify(result).includes(other),false);
  appendFileSync(file,report(old,old)+line('task_started')+report(old,old));
  result=await read(thread,turn);
  assert.equal(result?.session,undefined);
  assert.equal(result?.previous?.ttft,1234);
  appendFileSync(file,report(fresh,count(300,70)));
  result=await read(thread,turn);
  assert.equal(result.reports,1);
  assert.equal(result.round.output,50);
  assert.equal(result.previous.ttft,1234);
  appendFileSync(file,line('task_complete',{time_to_first_token_ms:5400,duration_ms:9000}));
  result=await read(thread,turn);
  assert.equal(result.ttft,5400);
  assert.equal(result.previous,undefined);
  assert.equal((await read(thread,other)).ttft,1234);
});

test('local metrics never bridge an incomplete or unrelated turn to recover a preview',async t=>{
  const f=await setup(t); if(!f)return;
  const {file,read}=f;
  writeFileSync(file,line('task_started',{turn_id:other})+report(count(100,20),count(100,20))+
    line('task_complete',{turn_id:other,time_to_first_token_ms:300})+
    line('task_started',{turn_id:thread})+line('task_complete',{turn_id:thread,thread_id:other,time_to_first_token_ms:600})+
    line('task_started')+line('item_completed',{item:{type:'UserMessage'}}));
  const result=await read(thread,turn);
  assert.equal(result.previous,undefined);
  assert.equal(result.ttft,undefined);
  assert.equal(result.session,undefined);
});

test('local metrics reject indexed paths outside the sessions directory',async t=>{
  const f=await setup(t,true); if(!f)return;
  writeFileSync(f.file,line('task_started')+line('task_complete',{time_to_first_token_ms:1}));
  assert.equal(await f.read(thread,turn),null);
});

// Start the default 4 MiB tail in the middle of a large record. The reader
// needs the request *before* task_started, not just a matching turn ID.
const bulk=n=>JSON.stringify({type:'response_item',payload:'private'+'x'.repeat(n)})+'\n';

const header=(id,extra={})=>JSON.stringify({type:'session_meta',payload:{id,...extra}})+'\n';
const recording=(id,n,meta={})=>header(id,meta)+line('task_started')+
  report(count(100,n),count(100,n))+line('task_complete',{time_to_first_token_ms:n*10});

test('suffixed rollouts keep separate counters for copies sharing a turn, including long histories',async t=>{
  const f=await setup(t); if(!f)return;
  const a=f.index(thread,thread+'_'+other);
  const b=f.index(other,other+'_'+thread);
  writeFileSync(a,header(thread,{note:'private'.repeat(12000)})+bulk(4*1024*1024)+
    line('task_started')+report(count(100,25),count(100,25)));
  writeFileSync(b,recording(other,45,{forked_from_id:thread}));
  const first=await f.read(thread,turn);
  assert.equal(first?.session.output,25);
  assert.equal(JSON.stringify(first).includes('private'),false);
  appendFileSync(a,line('task_complete',{time_to_first_token_ms:250}));
  assert.equal((await f.read(thread,turn)).ttft,250);
  assert.equal((await f.read(other,turn)).ttft,450);
  assert.equal((await f.read(thread,turn)).ttft,250);
  assert.equal(await f.read(thread,other),null);
});

test('suffixed rollouts require a complete matching first record, including after replacement',async t=>{
  const f=await setup(t); if(!f)return;
  const a=f.index(thread,thread+'_'+other);
  for(const bad of ['',header(other),'{invalid}\n',line('task_started'),header(other)+header(thread)]){
    writeFileSync(a,bad+line('task_started')+line('task_complete',{time_to_first_token_ms:999}));
    assert.equal(await f.read(thread,turn),null);
  }
  writeFileSync(a,recording(thread,25));
  assert.equal((await f.read(thread,turn))?.ttft,250);
  writeFileSync(a,recording(other,45,{note:'a different session, same turn but longer file'}));
  assert.equal(await f.read(thread,turn),null);
});

test('a suffix cannot stand in for the thread, contain arbitrary text or bypass the sessions directory',async t=>{
  const f=await setup(t); if(!f)return;
  for(const key of [other+'_'+thread,thread+'_copy',thread+'_'+other+'_'+turn,thread+'_']){
    const file=f.index(thread,key);
    writeFileSync(file,recording(thread,45));
    assert.equal(await f.read(thread,turn),null);
  }
  const outside=await setup(t,true);
  writeFileSync(outside.index(thread,thread+'_'+other),recording(thread,25));
  assert.equal(await outside.read(thread,turn),null);
});

test('a plain rollout with contradictory session metadata is never attributed to a copy',async t=>{
  const f=await setup(t); if(!f)return;
  writeFileSync(f.file,recording(other,45));
  assert.equal(await f.read(thread,turn),null);
  writeFileSync(f.file,recording(thread,25));
  assert.equal((await f.read(thread,turn))?.ttft,250);
});

test('long local turns recover the baseline, ignore retries and continue incrementally',async t=>{
  const f=await setup(t); if(!f)return;
  const prev=count(100,20),first=count(200,50),second=count(300,100);
  writeFileSync(f.file,line('task_started',{turn_id:other})+report(prev,prev)+
    line('task_complete',{turn_id:other,duration_ms:70})+line('task_started')+
    report(prev,prev)+line('item_completed',{item:{type:'CommandExecution'}})+
    report(first,count(300,70))+bulk(4*1024*1024)+
    line('item_completed',{item:{type:'WebSearch'}})+report(second,count(600,170)));
  const snap=await f.read(thread,turn);
  assert.equal(snap?.round?.output,150);
  assert.equal(snap.round.reasoning,30);
  assert.equal(snap.round.input-snap.round.cached,250);
  assert.equal(snap.reports,2);
  assert.equal(snap.tools,2);
  assert.equal(snap.previous?.duration,70);
  assert.equal(JSON.stringify(snap).includes('private'),false);
  appendFileSync(f.file,report(second,count(600,170))+line('task_complete',{time_to_first_token_ms:1234}));
  const end=await f.read(thread,turn);
  assert.equal(end.ttft,1234);
  assert.equal(end.round.output,150);
  assert.equal(end.reports,2);
  assert.equal(end.previous,undefined);
});

test('local metrics find the prior snapshot even if only the turn start fits in the tail',async t=>{
  const f=await setup(t); if(!f)return;
  const prev=count(100,20);
  writeFileSync(f.file,line('task_started',{turn_id:other})+report(prev,prev)+bulk(4*1024*1024)+
    line('task_started')+report(count(180,40),count(280,60))+line('task_complete'));
  const data=await f.read(thread,turn);
  assert.equal(data?.round?.input,180);
  assert.equal(data.round.reasoning,8);
});

test('local metrics keep verified last-request data when the turn exceeds the lookback bound',async t=>{
  const f=await setup(t); if(!f)return;
  writeFileSync(f.file,line('task_started')+report(count(100,20),count(100,20)));
  const chunk=bulk(1024*1024);
  for(let i=0;i<17;i++)appendFileSync(f.file,chunk);
  appendFileSync(f.file,line('item_completed',{item:{type:'WebSearch'}})+
    report(count(180,40),count(280,60))+line('task_complete',{duration_ms:54321}));
  const data=await f.read(thread,turn);
  assert.equal(data?.last?.output,40);
  assert.equal(data.duration,54321);
  assert.equal(data.round,undefined);
  assert.equal(data.tools,undefined);
});

test('local session summaries count unique reports and starts only with a complete history',async t=>{
  const f=await setup(t); if(!f)return;
  const prev=count(100,20);
  const next=line('task_started')+line('task_started')+report(prev,prev)+
    report(count(200,50),count(300,70))+report(count(200,50),count(300,70))+line('task_complete');
  const first=line('task_started',{turn_id:other})+report(prev,prev)+line('task_complete',{turn_id:other});
  writeFileSync(f.file,first+next);
  const data=await f.read(thread,turn);
  assert.equal(data?.sessionTurns,2);
  assert.equal(data.sessionReports,2);
  assert.equal(data.reports,1);
  writeFileSync(f.file,bulk(4*1024*1024)+first+next);
  const partial=await f.read(thread,turn);
  assert.equal(partial?.round?.output,50);
  assert.equal(partial.sessionTurns,undefined);
  assert.equal(partial.sessionReports,undefined);
});
