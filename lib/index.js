var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name, symbol) => (symbol = Symbol[name]) ? symbol : /* @__PURE__ */ Symbol.for("Symbol." + name);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name]() {
    return __privateGet(this, extra);
  }, set [name](x) {
    return __privateSet(this, extra, x);
  } }, name));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name) : __name(target, name);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// src/host.ts
import { z } from "zod";
import { Service } from "@deepseek-ai/cordis";
import { toolPairingBalancedBefore } from "@deepseek-ai/dsh-compaction";
import { createUserMessage } from "@deepseek-ai/dsh-llm";
import { SessionId, SessionSeq } from "@deepseek-ai/dsh-session";
import { Remote, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// src/types.ts
import { z as zod } from "zod";
var sessionSeqSchema = zod.number().int().min(0);
var rollbackStateSchema = zod.object({
  resets: zod.array(zod.object({
    startSeq: sessionSeqSchema,
    endSeq: sessionSeqSchema
  }))
});

// src/host.ts
var RollbackError = class extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.code = code;
  }
  code;
  name = "RollbackError";
};
function hasMeaningfulContent(content) {
  for (const block of content) {
    if (block.type === "text") {
      if (block.text.trim().length > 0) return true;
    } else {
      return true;
    }
  }
  return false;
}
var _edit_dec, _a, _init, _b;
var RollbackService = class extends (_b = TypertRemoteService) {
  constructor(ctx, config) {
    super(ctx, "rollback");
    __runInitializers(_init, 5, this);
    __publicField(this, "projection");
    __publicField(this, "jobStopTimeoutMs");
    const timeout = config.jobStopTimeoutMs;
    if (timeout === void 0) throw new Error("rollback jobStopTimeoutMs is missing after config parse");
    this.jobStopTimeoutMs = timeout;
  }
  async [(_a = Service.init, _edit_dec = [Remote("edit")], _a)]() {
    this.projection = await this.ctx.sessionProjections.register({
      key: "rollback",
      stateVersion: 1,
      stateSchema: rollbackStateSchema,
      init: () => ({ resets: [] }),
      apply: (state, event) => {
        if (event.type !== "user/message") return state;
        const source = event.data.source;
        if (source.kind !== "rollback") return state;
        return {
          resets: [...state.resets, { startSeq: source.reset.startSeq, endSeq: event.seq }]
        };
      },
      wire: {
        viewSchema: rollbackStateSchema,
        view: (state) => state
      }
    });
  }
  async edit(request, signal) {
    const agent = this.ctx.agents.get(SessionId(request.sessionId));
    if (agent === void 0) {
      throw new RollbackError("target", "Open the conversation before editing a message");
    }
    return this.editPrompt(agent, {
      targetSeq: SessionSeq(request.targetSeq),
      content: request.content
    }, signal);
  }
  /**
   * Edit and re-enqueue one historical human prompt in place.
   * @param agent - Idle agent whose Session is mutated.
   * @param input - Raw-log target seq and the full edited content.
   * @param signal - Cancellation scoped to this request.
   * @returns The reset interval to hide from the transcript.
   */
  async editPrompt(agent, input, signal) {
    let maintenance;
    try {
      maintenance = agent.runMaintenance((agentSignal) => this.operate(agent, input, AbortSignal.any([signal, agentSignal])));
    } catch (error) {
      throw new RollbackError("busy", "edit is unavailable while the agent is active", { cause: error });
    }
    return await maintenance;
  }
  /** Validate a cut against the current model history. */
  resetRange(session, targetSeq) {
    const nodes = session.surface.nodes;
    const targetIdx = nodes.indexOf(targetSeq);
    if (targetIdx < 0) {
      throw new RollbackError("target", "target prompt is not on the current surface");
    }
    const targetEvent = session.eventAt(targetSeq);
    if (targetEvent?.type !== "user/message" || targetEvent.data.source.kind !== "user") {
      throw new RollbackError("target", "target is not a human prompt");
    }
    if (!toolPairingBalancedBefore(session, targetSeq)) {
      throw new RollbackError("unbalanced", "an unfinished tool call crosses the cut");
    }
    const shadowed = nodes.slice(targetIdx);
    const startSeq = shadowed[0];
    const endSeq = shadowed[shadowed.length - 1];
    if (startSeq === void 0 || endSeq === void 0) {
      throw new RollbackError("target", "empty shadow range");
    }
    return { shadowed, startSeq, endSeq };
  }
  /** Perform the idle-session edit, committing one shadow node. */
  async operate(agent, input, signal) {
    signal.throwIfAborted();
    if (!hasMeaningfulContent(input.content)) {
      throw new RollbackError("content", "edited content must contain non-whitespace text or an attachment");
    }
    const session = agent.session;
    this.resetRange(session, input.targetSeq);
    const subagents = this.ctx.get("subagents");
    if (subagents !== void 0) {
      const descendants = await subagents.listDescendants(session.id, signal);
      if (descendants.some((entry) => entry.kind === "child" && entry.activity === "running")) {
        throw new RollbackError("busy", "an active subagent would contaminate the reset transcript");
      }
    }
    const jobs = this.ctx.get("jobs");
    if (jobs !== void 0) {
      const active = jobs.list(session.id).filter((job) => job.owner === session.id && (job.status === "running" || job.status === "stopping"));
      const waits = active.map((job) => jobs.wait(job.id, this.jobStopTimeoutMs, session.id, signal));
      try {
        for (const job of active) {
          if (job.status === "running") jobs.kill(job.id, session.id, "Conversation restarted by editing a prompt");
        }
      } catch (error) {
        await Promise.allSettled(waits);
        signal.throwIfAborted();
        throw new RollbackError("busy", "Could not stop background work. Stop the session\u2019s jobs and retry editing.", { cause: error });
      }
      const stopped = await Promise.all(waits).catch((error) => {
        signal.throwIfAborted();
        throw error;
      });
      if (stopped.some((job) => job.status === "running" || job.status === "stopping")) {
        throw new RollbackError("busy", "Background work is still stopping. Wait for the session\u2019s jobs to finish, then retry editing.");
      }
    }
    signal.throwIfAborted();
    const { shadowed, startSeq, endSeq } = this.resetRange(session, input.targetSeq);
    const restartContent = [{ type: "text", text: "Conversation restarted." }];
    const replacement = createUserMessage({
      content: restartContent,
      source: { kind: "rollback", reset: { startSeq: input.targetSeq } }
    });
    const commitEvent = session.append("user/message", replacement, {
      surfaceOp: { op: "replace", startSeq, endSeq },
      sourceEventSeqs: [...shadowed]
    });
    try {
      agent.inbox.clear();
      const edited = createUserMessage({ content: input.content, source: { kind: "user" } });
      agent.followup(edited);
      await this.ctx.sessions.flush(session);
    } catch (error) {
      signal.throwIfAborted();
      throw new RollbackError("committed", "reset committed; resend is pending", { cause: error });
    }
    return { reset: { startSeq: input.targetSeq, endSeq: commitEvent.seq } };
  }
};
_init = __decoratorStart(_b);
__decorateElement(_init, 1, "edit", _edit_dec, RollbackService);
__decoratorMetadata(_init, RollbackService);
__publicField(RollbackService, "inject", ["agents", "sessions", "sessionProjections"]);
__publicField(RollbackService, "Config", z.object({
  jobStopTimeoutMs: z.number().int().positive().max(2147483647).default(1e4)
}).prefault({}));
var host_default = RollbackService;
export {
  RollbackError,
  RollbackService,
  host_default as default
};
