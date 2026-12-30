/* Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Verify rollout owners and isolate conversation copies. */
/* Codex Prism · GPL-3.0-only · Local modification 2026-12-28 · Turn metrics and output split. */
/* Codex Prism · GPL-3.0-only · 2026-12-23
 * Opt-in local metrics. Only the daemon resolves paths. Never forward records,
 * text, file names or exception details to the renderer. */
import path from 'node:path';
import os from 'node:os';
import { promises as fs } from 'node:fs';

const uuid = id => typeof id === 'string' && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id);
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : null;
const limit = 4 * 1024 * 1024;
const tools = new Set(['CommandExecution','McpToolCall','DynamicToolCall','WebSearch','FileChange','CollabAgentToolCall']);
const usage = u => u && ({
  input:count(u.input_tokens), cached:count(u.cached_input_tokens), output:count(u.output_tokens),
  reasoning:count(u.reasoning_output_tokens), total:count(u.total_tokens), written:count(u.cache_write_input_tokens)
});

function accept(state, p) {
  if (state.result?.complete || !p || (p.thread_id && p.thread_id !== state.id)) return;
  if (p.type === 'task_started') {
    if (state.record && !state.partial && state.active === p.turn_id) return;
    // Keep just one numeric candidate while walking the existing bounded tail.
    // Only the requested start can expose its immediate, completed predecessor.
    const previous = state.record?.complete && state.active !== p.turn_id ? state.record : null;
    state.active = p.turn_id;
    state.record = uuid(p.turn_id) ? {} : null;
    if (state.record && state.fromHead) state.turns++;
    state.result = null;
    if (state.active === state.turn && previous) {
      state.record.previous = previous;
      state.result = state.record;
    }
    state.baseline = state.session;
    state.partial = false;
    state.steps = 0;
    state.tools = 0;
    state.compactions = 0;
    state.received = false;
    state.window = count(p.model_context_window);
    return;
  }
  // A long active turn may start before the bounded tail. An identified
  // item is enough to attribute following usage, but not whole-turn totals.
  if (state.partial && !state.record && p.turn_id === state.turn &&
      (p.type === 'item_completed' || p.type === 'task_complete')) {
    state.active = state.turn;
    state.record = {};
  }
  if (p.turn_id && p.turn_id !== state.active) return;
  const r = state.record;
  if (p.type === 'token_count' && p.info) {
    const session = usage(p.info.total_token_usage);
    if (r && !r.complete && session) {
      // A retry can replay the preceding request before this turn has usage.
      if (!state.received && session.total > 0 && session.total === state.baseline?.total) return;
      if (state.active === state.turn) state.result = r;
      r.last = usage(p.info.last_token_usage);
      r.session = session;
      r.capacity = count(p.info.model_context_window) || state.window;
      if (!state.partial) {
        // Counts from a truncated history would look like whole-session counts.
        // Do not label usage reports as model or tool calls.
        if (session.total==null || (!state.session && session.total !== r.last?.total)) state.fromHead=false;
        if (state.session?.total !== session.total) {
          state.steps++;
          state.reports++;
        }
        if (state.fromHead) {
          r.sessionTurns = state.turns;
          r.sessionReports = state.reports;
        }
        r.reports = state.steps;
      }
      // On a fresh rollout, the first cumulative snapshot must equal the
      // latest request before a zero baseline can be assumed.
      if (!state.partial && !state.received && !state.baseline && session.total > 0 && session.total === r.last?.total)
        state.baseline = {input:0,cached:0,output:0,reasoning:0,total:0,written:0};
      state.received = true;
      if (state.baseline) {
        r.round = {};
        for (const [k,n] of Object.entries(session)) {
          const base = state.baseline[k];
          r.round[k] = n == null || base == null ? null : count(n - base);
        }
      }
    }
    if (session) state.session = session;
    return;
  }
  if (!r || r.complete || p.turn_id !== state.active) return;
  if (p.type === 'task_complete') {
    if (state.active === state.turn) state.result = r;
    delete r.previous;
    r.ttft = count(p.time_to_first_token_ms);
    r.duration = count(p.duration_ms);
    r.complete = true;
  } else if (p.type === 'item_completed') {
    if (state.active === state.turn) state.result = r;
    const type = p.item?.type;
    if (!state.partial) {
      if (tools.has(type)) state.tools++;
      if (type === 'ContextCompaction') state.compactions++;
      r.tools = state.tools;
      r.compactions = state.compactions;
    }
    if (type === 'AgentMessage' && p.item.phase === 'final_answer') {
      const start = count(p.started_at_ms), end = count(p.completed_at_ms);
      r.messageMs = start != null && end != null ? count(end-start) : null;
      r.messageTokens = count(p.content_token_count);
    }
  }
}

async function locate(root, id) {
  const { DatabaseSync } = await import('node:sqlite');
  const base = await fs.realpath(root);
  const index = path.join(base,'state_5.sqlite');
  if ((await fs.lstat(index)).isSymbolicLink()) return;
  const db = new DatabaseSync(index,{readOnly:true});
  let file;
  try {
    file = db.prepare('SELECT rollout_path FROM threads WHERE id=?').get(id)?.rollout_path;
  } finally { db.close(); }
  if (!file || !path.isAbsolute(file)) return;
  const actual = await fs.realpath(file);
  const relative = path.relative(base,actual).split(path.sep).join('/');
  if (!/^sessions\/\d{4}\/\d{2}\/\d{2}\/rollout-[\w.-]+\.jsonl$/i.test(relative)) return;
  // The optional suffix identifies a file, never the owner of a conversation.
  const [stem,suffix,...rest] = path.basename(actual,'.jsonl').split('_');
  if (!stem.endsWith('-'+id) || rest.length || (suffix !== undefined && !uuid(suffix))) return;
  return actual;
}

// Start at the normal tail. A cold cursor may have landed inside a long turn,
// or just after the preceding cumulative snapshot. Read only the missing prefix
// and replay in order with fresh counters. Never add a replay to a live cursor.
const lookback = 4 * limit;
async function readBytes(handle,offset,length) {
  const buf = Buffer.alloc(length);
  const {bytesRead} = await handle.read(buf,0,length,offset);
  if (bytesRead !== length) throw new Error('Rollout changed during read');
  return buf;
}

// Check the first complete record on the same handle as the numeric tail.
// It can contain large instructions. Do not retain the record on the cursor.
async function ownsRollout(handle,size,id,suffixed) {
  const max = Math.min(size,1024*1024);
  let buf = await readBytes(handle,0,Math.min(max,32*1024));
  let end = buf.indexOf(10);
  // A legacy headerless file may begin with a multi-megabyte response.
  if (!suffixed && end < 0 && buf.subarray(0,160).includes('"response_item"')) return true;
  while (end < 0 && buf.length < max) {
    const next = Math.min(max,buf.length*4);
    buf = Buffer.concat([buf,await readBytes(handle,buf.length,next-buf.length)]);
    end = buf.indexOf(10);
  }
  if (end < 0) return false;
  const row = JSON.parse(buf.toString('utf8',0,end).replace(/^\uFEFF/,''));
  if (row?.type === 'session_meta') return row.payload?.id === id;
  return !suffixed && (row?.type === 'event_msg' || row?.type === 'response_item');
}

function consume(state,buf) {
  let from = 0, end;
  while ((end = buf.indexOf(10,from)) >= 0) {
    const line = buf.subarray(from,end);
    from = end+1;
    if (state.skip) { state.skip=false; continue; }
    if (!line.subarray(0,160).includes('"event_msg"')) continue;
    try {
      const row = JSON.parse(line.toString('utf8'));
      if (row.type === 'event_msg') accept(state,row.payload);
    } catch { state.fromHead=false; } // Never log contents of a corrupt row.
  }
  state.offset += from;
}

async function coldCursor(handle,{id,turn,file},{size,ino}) {
  let start = size, tail;
  for (let span=limit; ; span*=2) {
    const offset = Math.max(0,size-span);
    const prefix = await readBytes(handle,offset,start-offset);
    tail = tail ? Buffer.concat([prefix,tail]) : prefix;
    const state = {id,turn,file,ino,offset,skip:offset>0,partial:offset>0,
      fromHead:offset===0,turns:0,reports:0};
    consume(state,tail);
    if (!offset || span>=lookback || (state.active && state.active!==turn) ||
        (!state.partial && state.baseline)) return state;
    start = offset;
  }
}

// One cursor per composer. Recheck the tail on replacement/truncate and never
// retain a partial JSON line (it may include chat text).
export function createMetricsReader(root = process.env.CODEX_HOME || path.join(os.homedir(),'.codex')) {
  let state;
  return async function read(id,turn) {
    if (!uuid(id) || !uuid(turn)) return null;
    try {
      if (state?.id !== id || state.turn !== turn) {
        const file = await locate(root,id);
        if (!file) return null;
        state = {id,turn,file,offset:0};
      }
      const file = state.file;
      if ((await fs.realpath(file)) !== file) return null;
      const handle = await fs.open(file,'r');
      try {
        const stats = await handle.stat();
        const {size,ino,mtimeMs} = stats;
        if (state.ino === ino && state.size === size && state.mtimeMs === mtimeMs)
          return state.result ?? null;
        const cold = state.ino !== ino || state.offset > size || size-state.offset > limit ||
          (state.size === size && state.mtimeMs !== mtimeMs);
        const suffixed = path.basename(file).includes('_');
        if ((cold || suffixed) && !(await ownsRollout(handle,size,id,suffixed))) {
          state = undefined;
          return null;
        }
        if (cold) {
          state = await coldCursor(handle,state,stats);
        } else {
          consume(state,await readBytes(handle,state.offset,size-state.offset));
        }
        state.size = size;
        state.mtimeMs = mtimeMs;
        return state.result ?? null;
      } finally { await handle.close(); }
    } catch { state=undefined; return null; }
  };
}
