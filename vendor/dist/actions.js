// @bun
// ../node_modules/zod/v4/core/core.js
var _a;
function $constructor(name, initializer, params) {
  function init(inst, def) {
    if (!inst._zod) {
      Object.defineProperty(inst, "_zod", {
        value: {
          def,
          constr: _,
          traits: new Set
        },
        enumerable: false
      });
    }
    if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    const proto = _.prototype;
    const keys = Object.keys(proto);
    for (let i = 0;i < keys.length; i++) {
      const k = keys[i];
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    var _a;
    const inst = params?.Parent ? new Definition : this;
    init(inst, def);
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    for (const fn of inst._zod.deferred) {
      fn();
    }
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $brand = Symbol("zod_brand");

class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// ../node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}
function cached(getter) {
  const set = false;
  return {
    get value() {
      if (!set) {
        const value = getter();
        Object.defineProperty(this, "value", { value });
        return value;
      }
      throw new Error("cached value already set");
    }
  };
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object, key, getter) {
  let value = undefined;
  Object.defineProperty(object, key, {
    get() {
      if (value === EVALUATING) {
        return;
      }
      if (value === undefined) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object, key, {
        value: v
      });
    },
    configurable: true
  });
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin === "optional" && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const newShape = {};
      for (const key in mask) {
        if (!(key in currDef.shape)) {
          throw new Error(`Unrecognized key: "${key}"`);
        }
        if (!mask[key])
          continue;
        newShape[key] = currDef.shape[key];
      }
      assignProp(this, "shape", newShape);
      return newShape;
    },
    checks: []
  });
  return clone(schema, def);
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const newShape = { ...schema._zod.def.shape };
      for (const key in mask) {
        if (!(key in currDef.shape)) {
          throw new Error(`Unrecognized key: "${key}"`);
        }
        if (!mask[key])
          continue;
        delete newShape[key];
      }
      assignProp(this, "shape", newShape);
      return newShape;
    },
    checks: []
  });
  return clone(schema, def);
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = schema._zod.def.shape;
    for (const key in shape) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const _shape = { ...schema._zod.def.shape, ...shape };
      assignProp(this, "shape", _shape);
      return _shape;
    }
  });
  return clone(schema, def);
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const _shape = { ...schema._zod.def.shape, ...shape };
      assignProp(this, "shape", _shape);
      return _shape;
    }
  });
  return clone(schema, def);
}
function merge(a, b) {
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const def = mergeDefs(a._zod.def, {
    get shape() {
      const _shape = { ...a._zod.def.shape, ...b._zod.def.shape };
      assignProp(this, "shape", _shape);
      return _shape;
    },
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".partial() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const oldShape = schema._zod.def.shape;
      const shape = { ...oldShape };
      if (mask) {
        for (const key in mask) {
          if (!(key in oldShape)) {
            throw new Error(`Unrecognized key: "${key}"`);
          }
          if (!mask[key])
            continue;
          shape[key] = Class ? new Class({
            type: "optional",
            innerType: oldShape[key]
          }) : oldShape[key];
        }
      } else {
        for (const key in oldShape) {
          shape[key] = Class ? new Class({
            type: "optional",
            innerType: oldShape[key]
          }) : oldShape[key];
        }
      }
      assignProp(this, "shape", shape);
      return shape;
    },
    checks: []
  });
  return clone(schema, def);
}
function required(Class, schema, mask) {
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const oldShape = schema._zod.def.shape;
      const shape = { ...oldShape };
      if (mask) {
        for (const key in mask) {
          if (!(key in shape)) {
            throw new Error(`Unrecognized key: "${key}"`);
          }
          if (!mask[key])
            continue;
          shape[key] = new Class({
            type: "nonoptional",
            innerType: oldShape[key]
          });
        }
      } else {
        for (const key in oldShape) {
          shape[key] = new Class({
            type: "nonoptional",
            innerType: oldShape[key]
          });
        }
      }
      assignProp(this, "shape", shape);
      return shape;
    }
  });
  return clone(schema, def);
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function finalizeIssue(iss, ctx, config) {
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const { inst: _inst, continue: _continue, input: _input, ...rest } = iss;
  rest.path ?? (rest.path = []);
  rest.message = message;
  if (ctx?.reportInput) {
    rest.input = _input;
  }
  return rest;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}

// ../node_modules/zod/v4/core/errors.js
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  Object.defineProperty(inst, "_zod", {
    value: inst._zod,
    enumerable: false
  });
  Object.defineProperty(inst, "issues", {
    value: def,
    enumerable: false
  });
  inst.message = JSON.stringify(def, jsonStringifyReplacer, 2);
  Object.defineProperty(inst, "toString", {
    value: () => inst.message,
    enumerable: false
  });
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, { Parent: Error });
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      fieldErrors[sub.path[0]] = fieldErrors[sub.path[0]] || [];
      fieldErrors[sub.path[0]].push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// ../node_modules/zod/v4/core/parse.js
var _parse = (_Err) => (schema, value, _ctx, _params) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  if (result.issues.length) {
    const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, _params?.callee);
    throw e;
  }
  return result.value;
};
var _parseAsync = (_Err) => async (schema, value, _ctx, params) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  if (result.issues.length) {
    const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, params?.callee);
    throw e;
  }
  return result.value;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? {
    success: false,
    error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParse = /* @__PURE__ */ _safeParse($ZodRealError);
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? {
    success: false,
    error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParseAsync = /* @__PURE__ */ _safeParseAsync($ZodRealError);
var _encode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _parse(_Err)(schema, value, ctx);
};
var _decode = (_Err) => (schema, value, _ctx) => {
  return _parse(_Err)(schema, value, _ctx);
};
var _encodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _parseAsync(_Err)(schema, value, ctx);
};
var _decodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _parseAsync(_Err)(schema, value, _ctx);
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// ../node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{26}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::|([0-9a-fA-F]{1,4})?::([0-9a-fA-F]{1,4}:?){0,6})\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^[A-Za-z0-9_-]*$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
var date = /* @__PURE__ */ new RegExp(`^${dateSource}$`);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const time = timeSource({ precision: args.precision });
  const opts = ["Z"];
  if (args.local)
    opts.push("");
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const timeRegex = `${time}(?:${opts.join("|")})`;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var string = (params) => {
  const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
  return new RegExp(`^${regex}$`);
};
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// ../node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    const curr = (def.inclusive ? bag.maximum : bag.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
    if (def.value < curr) {
      if (def.inclusive)
        bag.maximum = def.value;
      else
        bag.exclusiveMaximum = def.value;
    }
  });
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    const curr = (def.inclusive ? bag.minimum : bag.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
    if (def.value > curr) {
      if (def.inclusive)
        bag.minimum = def.value;
      else
        bag.exclusiveMinimum = def.value;
    }
  });
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.onattach.push((inst) => {
    var _a;
    (_a = inst._zod.bag).multipleOf ?? (_a.multipleOf = def.value);
  });
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.format = def.format;
    bag.minimum = minimum;
    bag.maximum = maximum;
    if (isInt)
      bag.pattern = integer;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
    if (def.maximum < curr)
      inst._zod.bag.maximum = def.maximum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
    if (def.minimum > curr)
      inst._zod.bag.minimum = def.minimum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.minimum = def.length;
    bag.maximum = def.length;
    bag.length = def.length;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.format = def.format;
    if (def.pattern) {
      bag.patterns ?? (bag.patterns = new Set);
      bag.patterns.add(def.pattern);
    }
  });
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position}}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// ../node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = []) {
    this.content = [];
    this.indent = 0;
    if (this)
      this.args = args;
  }
  indented(fn) {
    this.indent += 1;
    fn(this);
    this.indent -= 1;
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const args = this?.args;
    const content = this?.content ?? [``];
    const lines = [...content.map((x) => `  ${x}`)];
    return new F(...args, lines.join(`
`));
  }
}

// ../node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 4,
  patch: 3
};

// ../node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const checks = [...inst._zod.def.checks ?? []];
  if (inst._zod.traits.has("$ZodCheck")) {
    checks.unshift(inst);
  }
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
  defineLazy(inst, "~standard", () => ({
    validate: (value) => {
      try {
        const r = safeParse(inst, value);
        return r.success ? { value: r.data } : { issues: r.error?.issues };
      } catch (_) {
        return safeParseAsync(inst, value).then((r) => r.success ? { value: r.data } : { issues: r.error?.issues });
      }
    },
    vendor: "zod",
    version: 1
  }));
});
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = [...inst?._zod.bag?.patterns ?? []].pop() ?? string(inst._zod.bag);
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      if (!def.normalize && def.protocol?.source === httpProtocol.source) {
        if (!/^https?:\/\//i.test(trimmed)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid URL format",
            input: payload.value,
            inst,
            continue: !def.abort
          });
          return;
        }
      }
      const url = new URL(trimmed);
      if (def.hostname) {
        def.hostname.lastIndex = 0;
        if (!def.hostname.test(url.hostname)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid hostname",
            pattern: def.hostname.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
      }
      if (def.protocol) {
        def.protocol.lastIndex = 0;
        if (!def.protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid protocol",
            pattern: def.protocol.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
      }
      if (def.normalize) {
        payload.value = url.href;
      } else {
        payload.value = trimmed;
      }
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  def.pattern ?? (def.pattern = nanoid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.format = `ipv4`;
});
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.format = `ipv6`;
  inst._zod.check = (payload) => {
    try {
      new URL(`http://[${payload.value}]`);
    } catch {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    const parts = payload.value.split("/");
    try {
      if (parts.length !== 2)
        throw new Error;
      const [address, prefix] = parts;
      if (!prefix)
        throw new Error;
      const prefixNum = Number(prefix);
      if (`${prefixNum}` !== prefix)
        throw new Error;
      if (prefixNum < 0 || prefixNum > 128)
        throw new Error;
      new URL(`http://[${address}]`);
    } catch {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.contentEncoding = "base64";
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
function isValidBase64URL(data) {
  if (!base64url.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64url);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.contentEncoding = "base64url";
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = inst._zod.bag.pattern ?? number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? "Infinity" : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null)
      return payload;
    payload.issues.push({
      expected: "null",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = Array(input.length);
    const proms = [];
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
function handlePropertyResult(result, final, key, input, isOptionalIn, isOptionalOut) {
  const isPresent = key in input;
  if (result.issues.length) {
    if (isOptionalIn && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && !isOptionalIn) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  for (const k of keys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${k}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    keys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const isOptionalIn = _catchall.optin === "optional";
  const isOptionalOut = _catchall.optout === "optional";
  for (const key in input) {
    if (key === "__proto__")
      continue;
    if (keySet.has(key))
      continue;
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
    } else {
      handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  if (!desc?.get) {
    const sh = def.shape;
    Object.defineProperty(def, "shape", {
      get: () => {
        const newSh = { ...sh };
        Object.defineProperty(def, "shape", {
          value: newSh
        });
        return newSh;
      }
    });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazy(inst._zod, "propValues", () => {
    const shape = def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        propValues[key] ?? (propValues[key] = new Set);
        for (const v of field.values)
          propValues[key].add(v);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = {};
    const proms = [];
    const shape = value.shape;
    for (const key of value.keys) {
      const el = shape[key];
      const isOptionalIn = el._zod.optin === "optional";
      const isOptionalOut = el._zod.optout === "optional";
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
      } else {
        handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const generateFastpass = (shape) => {
    const doc = new Doc(["shape", "payload", "ctx"]);
    const normalized = _normalized.value;
    const parseStr = (key) => {
      const k = esc(key);
      return `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    };
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.keys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(`const newResult = {};`);
    for (const key of normalized.keys) {
      const id = ids[key];
      const k = esc(key);
      const schema = shape[key];
      const isOptionalIn = schema?._zod?.optin === "optional";
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(key)};`);
      if (isOptionalIn && isOptionalOut) {
        doc.write(`
        if (${id}.issues.length) {
          if (${k} in input) {
            payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
              ...iss,
              path: iss.path ? [${k}, ...iss.path] : [${k}]
            })));
          }
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${k} in input;
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
        }

        if (${id}_present) {
          if (${id}.value === undefined) {
            newResult[${k}] = undefined;
          } else {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    const fn = doc.compile();
    return (payload, ctx) => fn(shape, payload, ctx);
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.options.some((o) => o._zod.optin === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "optout", () => def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "values", () => {
    if (def.options.every((o) => o._zod.values)) {
      return new Set(def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazy(inst._zod, "pattern", () => {
    if (def.options.every((o) => o._zod.pattern)) {
      const patterns = def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  for (const iss of left.issues) {
    if (iss.code === "unrecognized_keys") {
      unrecIssue ?? (unrecIssue = iss);
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).l = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  for (const iss of right.issues) {
    if (iss.code === "unrecognized_keys") {
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).r = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length && unrecIssue) {
    result.issues.push({ ...unrecIssue, keys: bothKeys });
  }
  if (aborted(result))
    return result;
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values) {
      payload.value = {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          unrecognized = unrecognized ?? [];
          unrecognized.push(key);
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized
        });
      }
    } else {
      payload.value = {};
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[keyResult.value] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[keyResult.value] = result.value;
        }
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  inst._zod.pattern = new RegExp(`^(${values.filter((k) => propertyKeyTypes.has(typeof k)).map((o) => typeof o === "string" ? escapeRegex(o) : o.toString()).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  if (def.values.length === 0) {
    throw new Error("Cannot create literal schema with no valid values");
  }
  const values = new Set(def.values);
  inst._zod.values = values;
  inst._zod.pattern = new RegExp(`^(${def.values.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        payload.fallback = true;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    payload.fallback = true;
    return payload;
  };
});
function handleOptionalResult(result, input) {
  if (input === undefined && (result.issues.length || result.fallback)) {
    return { issues: [], value: undefined };
  }
  return result;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.optout = "optional";
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, undefined]) : undefined;
  });
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (def.innerType._zod.optin === "optional") {
      const input = payload.value;
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise)
        return result.then((r) => handleOptionalResult(r, input));
      return handleOptionalResult(result, input);
    }
    if (payload.value === undefined) {
      return payload;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "pattern", () => def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => {
    const v = def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => {
        payload.value = result.value;
        if (result.issues.length) {
          payload.value = def.catchValue({
            ...payload,
            error: {
              issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
            },
            input: payload.value
          });
          payload.issues = [];
          payload.fallback = true;
        }
        return payload;
      });
    }
    payload.value = result.value;
    if (result.issues.length) {
      payload.value = def.catchValue({
        ...payload,
        error: {
          issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
        },
        input: payload.value
      });
      payload.issues = [];
      payload.fallback = true;
    }
    return payload;
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => def.in._zod.values);
  defineLazy(inst._zod, "optin", () => def.in._zod.optin);
  defineLazy(inst._zod, "optout", () => def.out._zod.optout);
  defineLazy(inst._zod, "propValues", () => def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.length) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues, fallback: left.fallback }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "propValues", () => def.innerType._zod.propValues);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "optin", () => def.innerType?._zod?.optin);
  defineLazy(inst._zod, "optout", () => def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodLazy = /* @__PURE__ */ $constructor("$ZodLazy", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "innerType", () => {
    const d = def;
    if (!d._cachedInner)
      d._cachedInner = def.getter();
    return d._cachedInner;
  });
  defineLazy(inst._zod, "pattern", () => inst._zod.innerType?._zod?.pattern);
  defineLazy(inst._zod, "propValues", () => inst._zod.innerType?._zod?.propValues);
  defineLazy(inst._zod, "optin", () => inst._zod.innerType?._zod?.optin ?? undefined);
  defineLazy(inst._zod, "optout", () => inst._zod.innerType?._zod?.optout ?? undefined);
  inst._zod.parse = (payload, ctx) => {
    const inner = inst._zod.innerType;
    return inner._zod.run(payload, ctx);
  };
});
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// ../node_modules/zod/v4/core/registries.js
var _a2;
var $output = Symbol("ZodOutput");
var $input = Symbol("ZodInput");

class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// ../node_modules/zod/v4/core/api.js
function _string(Class, params) {
  return new Class({
    type: "string",
    ...normalizeParams(params)
  });
}
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _number(Class, params) {
  return new Class({
    type: "number",
    checks: [],
    ...normalizeParams(params)
  });
}
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
function _null2(Class, params) {
  return new Class({
    type: "null",
    ...normalizeParams(params)
  });
}
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// ../node_modules/zod/v4/core/to-json-schema.js
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    external: params?.external ?? undefined
  };
}
function process2(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      process2(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    Object.assign(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${id}` };
    }
    if (entry[1] === root) {
      return { ref: "#" };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + defId };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
        continue;
      }
    }
  }
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        Object.assign(schema, refSchema);
      }
      Object.assign(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  for (const entry of [...ctx.seen.entries()].reverse()) {
    flattenRef(entry[0]);
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  Object.assign(result, root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (seen.def && seen.defId) {
      if (seen.def.id === seen.defId)
        delete seen.def.id;
      defs[seen.defId] = seen.def;
    }
  }
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  process2(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  process2(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// ../node_modules/zod/v4/core/json-schema-processors.js
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time") {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const regexes = [...patterns];
    if (regexes.length === 1)
      json.pattern = regexes[0].source;
    else if (regexes.length > 1) {
      json.allOf = [
        ...regexes.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  const { minimum, maximum, format, multipleOf, exclusiveMaximum, exclusiveMinimum } = schema._zod.bag;
  if (typeof format === "string" && format.includes("int"))
    json.type = "integer";
  else
    json.type = "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (typeof multipleOf === "number")
    json.multipleOf = multipleOf;
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var nullProcessor = (_schema, ctx, json, _params) => {
  if (ctx.target === "openapi-3.0") {
    json.type = "string";
    json.nullable = true;
    json.enum = [null];
  } else {
    json.type = "null";
  }
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, _params) => {
  const def = schema._zod.def;
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (ctx.unrepresentable === "throw") {
        throw new Error("Literal `undefined` cannot be represented in JSON Schema");
      }
    } else if (typeof val === "bigint") {
      if (ctx.unrepresentable === "throw") {
        throw new Error("BigInt literals cannot be represented in JSON Schema");
      } else {
        vals.push(Number(val));
      }
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Custom types cannot be represented in JSON Schema");
  }
};
var transformProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Transforms cannot be represented in JSON Schema");
  }
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = process2(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  json.properties = {};
  const shape = def.shape;
  for (const key in shape) {
    json.properties[key] = process2(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    });
  }
  const allKeys = new Set(Object.keys(shape));
  const requiredKeys = new Set([...allKeys].filter((key) => {
    const v = def.shape[key]._zod;
    if (ctx.io === "input") {
      return v.optin === undefined;
    } else {
      return v.optout === undefined;
    }
  }));
  if (requiredKeys.size > 0) {
    json.required = Array.from(requiredKeys);
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = process2(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => process2(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = process2(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = process2(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
};
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const keyBag = keyType._zod.bag;
  const patterns = keyBag?.patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = process2(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      json.patternProperties[pattern.source] = valueSchema;
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = process2(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
    }
    json.additionalProperties = process2(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  if (keyValues) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues;
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.default = JSON.parse(JSON.stringify(def.defaultValue));
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io === "input")
    json._prefault = JSON.parse(JSON.stringify(def.defaultValue));
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    throw new Error("Dynamic catch values are not supported in JSON Schema");
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  process2(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process2(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var lazyProcessor = (schema, ctx, _json, params) => {
  const innerType = schema._zod.innerType;
  process2(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
// ../node_modules/zod/v4/classic/iso.js
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function datetime2(params) {
  return _isoDateTime(ZodISODateTime, params);
}
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function date2(params) {
  return _isoDate(ZodISODate, params);
}
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function time2(params) {
  return _isoTime(ZodISOTime, params);
}
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function duration2(params) {
  return _isoDuration(ZodISODuration, params);
}

// ../node_modules/zod/v4/classic/errors.js
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  Object.defineProperties(inst, {
    format: {
      value: (mapper) => formatError(inst, mapper)
    },
    flatten: {
      value: (mapper) => flattenError(inst, mapper)
    },
    addIssue: {
      value: (issue) => {
        inst.issues.push(issue);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    addIssues: {
      value: (issues) => {
        inst.issues.push(...issues);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    isEmpty: {
      get() {
        return inst.issues.length === 0;
      }
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, {
  Parent: Error
});

// ../node_modules/zod/v4/classic/parse.js
var parse3 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync2 = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse2 = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync2 = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// ../node_modules/zod/v4/classic/schemas.js
var _installedGroups = /* @__PURE__ */ new WeakMap;
function _installLazyMethods(inst, group, methods) {
  const proto = Object.getPrototypeOf(inst);
  let installed = _installedGroups.get(proto);
  if (!installed) {
    installed = new Set;
    _installedGroups.set(proto, installed);
  }
  if (installed.has(group))
    return;
  installed.add(group);
  for (const key in methods) {
    const fn = methods[key];
    Object.defineProperty(proto, key, {
      configurable: true,
      enumerable: false,
      get() {
        const bound = fn.bind(this);
        Object.defineProperty(this, key, {
          configurable: true,
          writable: true,
          enumerable: true,
          value: bound
        });
        return bound;
      },
      set(v) {
        Object.defineProperty(this, key, {
          configurable: true,
          writable: true,
          enumerable: true,
          value: v
        });
      }
    });
  }
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  $ZodType.init(inst, def);
  Object.assign(inst["~standard"], {
    jsonSchema: {
      input: createStandardJSONSchemaMethod(inst, "input"),
      output: createStandardJSONSchemaMethod(inst, "output")
    }
  });
  inst.toJSONSchema = createToJSONSchemaMethod(inst, {});
  inst.def = def;
  inst.type = def.type;
  Object.defineProperty(inst, "_def", { value: def });
  inst.parse = (data, params) => parse3(inst, data, params, { callee: inst.parse });
  inst.safeParse = (data, params) => safeParse2(inst, data, params);
  inst.parseAsync = async (data, params) => parseAsync2(inst, data, params, { callee: inst.parseAsync });
  inst.safeParseAsync = async (data, params) => safeParseAsync2(inst, data, params);
  inst.spa = inst.safeParseAsync;
  inst.encode = (data, params) => encode(inst, data, params);
  inst.decode = (data, params) => decode(inst, data, params);
  inst.encodeAsync = async (data, params) => encodeAsync(inst, data, params);
  inst.decodeAsync = async (data, params) => decodeAsync(inst, data, params);
  inst.safeEncode = (data, params) => safeEncode(inst, data, params);
  inst.safeDecode = (data, params) => safeDecode(inst, data, params);
  inst.safeEncodeAsync = async (data, params) => safeEncodeAsync(inst, data, params);
  inst.safeDecodeAsync = async (data, params) => safeDecodeAsync(inst, data, params);
  _installLazyMethods(inst, "ZodType", {
    check(...chks) {
      const def = this.def;
      return this.clone(mergeDefs(def, {
        checks: [
          ...def.checks ?? [],
          ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
        ]
      }), { parent: true });
    },
    with(...chks) {
      return this.check(...chks);
    },
    clone(def, params) {
      return clone(this, def, params);
    },
    brand() {
      return this;
    },
    register(reg, meta) {
      reg.add(this, meta);
      return this;
    },
    refine(check, params) {
      return this.check(refine(check, params));
    },
    superRefine(refinement, params) {
      return this.check(superRefine(refinement, params));
    },
    overwrite(fn) {
      return this.check(_overwrite(fn));
    },
    optional() {
      return optional(this);
    },
    exactOptional() {
      return exactOptional(this);
    },
    nullable() {
      return nullable(this);
    },
    nullish() {
      return optional(nullable(this));
    },
    nonoptional(params) {
      return nonoptional(this, params);
    },
    array() {
      return array(this);
    },
    or(arg) {
      return union([this, arg]);
    },
    and(arg) {
      return intersection(this, arg);
    },
    transform(tx) {
      return pipe(this, transform(tx));
    },
    default(d) {
      return _default(this, d);
    },
    prefault(d) {
      return prefault(this, d);
    },
    catch(params) {
      return _catch(this, params);
    },
    pipe(target) {
      return pipe(this, target);
    },
    readonly() {
      return readonly(this);
    },
    describe(description) {
      const cl = this.clone();
      globalRegistry.add(cl, { description });
      return cl;
    },
    meta(...args) {
      if (args.length === 0)
        return globalRegistry.get(this);
      const cl = this.clone();
      globalRegistry.add(cl, args[0]);
      return cl;
    },
    isOptional() {
      return this.safeParse(undefined).success;
    },
    isNullable() {
      return this.safeParse(null).success;
    },
    apply(fn) {
      return fn(this);
    }
  });
  Object.defineProperty(inst, "description", {
    get() {
      return globalRegistry.get(inst)?.description;
    },
    configurable: true
  });
  return inst;
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
  const bag = inst._zod.bag;
  inst.format = bag.format ?? null;
  inst.minLength = bag.minimum ?? null;
  inst.maxLength = bag.maximum ?? null;
  _installLazyMethods(inst, "_ZodString", {
    regex(...args) {
      return this.check(_regex(...args));
    },
    includes(...args) {
      return this.check(_includes(...args));
    },
    startsWith(...args) {
      return this.check(_startsWith(...args));
    },
    endsWith(...args) {
      return this.check(_endsWith(...args));
    },
    min(...args) {
      return this.check(_minLength(...args));
    },
    max(...args) {
      return this.check(_maxLength(...args));
    },
    length(...args) {
      return this.check(_length(...args));
    },
    nonempty(...args) {
      return this.check(_minLength(1, ...args));
    },
    lowercase(params) {
      return this.check(_lowercase(params));
    },
    uppercase(params) {
      return this.check(_uppercase(params));
    },
    trim() {
      return this.check(_trim());
    },
    normalize(...args) {
      return this.check(_normalize(...args));
    },
    toLowerCase() {
      return this.check(_toLowerCase());
    },
    toUpperCase() {
      return this.check(_toUpperCase());
    },
    slugify() {
      return this.check(_slugify());
    }
  });
});
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
  inst.email = (params) => inst.check(_email(ZodEmail, params));
  inst.url = (params) => inst.check(_url(ZodURL, params));
  inst.jwt = (params) => inst.check(_jwt(ZodJWT, params));
  inst.emoji = (params) => inst.check(_emoji2(ZodEmoji, params));
  inst.guid = (params) => inst.check(_guid(ZodGUID, params));
  inst.uuid = (params) => inst.check(_uuid(ZodUUID, params));
  inst.uuidv4 = (params) => inst.check(_uuidv4(ZodUUID, params));
  inst.uuidv6 = (params) => inst.check(_uuidv6(ZodUUID, params));
  inst.uuidv7 = (params) => inst.check(_uuidv7(ZodUUID, params));
  inst.nanoid = (params) => inst.check(_nanoid(ZodNanoID, params));
  inst.guid = (params) => inst.check(_guid(ZodGUID, params));
  inst.cuid = (params) => inst.check(_cuid(ZodCUID, params));
  inst.cuid2 = (params) => inst.check(_cuid2(ZodCUID2, params));
  inst.ulid = (params) => inst.check(_ulid(ZodULID, params));
  inst.base64 = (params) => inst.check(_base64(ZodBase64, params));
  inst.base64url = (params) => inst.check(_base64url(ZodBase64URL, params));
  inst.xid = (params) => inst.check(_xid(ZodXID, params));
  inst.ksuid = (params) => inst.check(_ksuid(ZodKSUID, params));
  inst.ipv4 = (params) => inst.check(_ipv4(ZodIPv4, params));
  inst.ipv6 = (params) => inst.check(_ipv6(ZodIPv6, params));
  inst.cidrv4 = (params) => inst.check(_cidrv4(ZodCIDRv4, params));
  inst.cidrv6 = (params) => inst.check(_cidrv6(ZodCIDRv6, params));
  inst.e164 = (params) => inst.check(_e164(ZodE164, params));
  inst.datetime = (params) => inst.check(datetime2(params));
  inst.date = (params) => inst.check(date2(params));
  inst.time = (params) => inst.check(time2(params));
  inst.duration = (params) => inst.check(duration2(params));
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  _installLazyMethods(inst, "ZodNumber", {
    gt(value, params) {
      return this.check(_gt(value, params));
    },
    gte(value, params) {
      return this.check(_gte(value, params));
    },
    min(value, params) {
      return this.check(_gte(value, params));
    },
    lt(value, params) {
      return this.check(_lt(value, params));
    },
    lte(value, params) {
      return this.check(_lte(value, params));
    },
    max(value, params) {
      return this.check(_lte(value, params));
    },
    int(params) {
      return this.check(int(params));
    },
    safe(params) {
      return this.check(int(params));
    },
    positive(params) {
      return this.check(_gt(0, params));
    },
    nonnegative(params) {
      return this.check(_gte(0, params));
    },
    negative(params) {
      return this.check(_lt(0, params));
    },
    nonpositive(params) {
      return this.check(_lte(0, params));
    },
    multipleOf(value, params) {
      return this.check(_multipleOf(value, params));
    },
    step(value, params) {
      return this.check(_multipleOf(value, params));
    },
    finite() {
      return this;
    }
  });
  const bag = inst._zod.bag;
  inst.minValue = Math.max(bag.minimum ?? Number.NEGATIVE_INFINITY, bag.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null;
  inst.maxValue = Math.min(bag.maximum ?? Number.POSITIVE_INFINITY, bag.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null;
  inst.isInt = (bag.format ?? "").includes("int") || Number.isSafeInteger(bag.multipleOf ?? 0.5);
  inst.isFinite = true;
  inst.format = bag.format ?? null;
});
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null3(params) {
  return _null2(ZodNull, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
  _installLazyMethods(inst, "ZodArray", {
    min(n, params) {
      return this.check(_minLength(n, params));
    },
    nonempty(params) {
      return this.check(_minLength(1, params));
    },
    max(n, params) {
      return this.check(_maxLength(n, params));
    },
    length(n, params) {
      return this.check(_length(n, params));
    },
    unwrap() {
      return this.element;
    }
  });
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  defineLazy(inst, "shape", () => {
    return def.shape;
  });
  _installLazyMethods(inst, "ZodObject", {
    keyof() {
      return _enum(Object.keys(this._zod.def.shape));
    },
    catchall(catchall) {
      return this.clone({ ...this._zod.def, catchall });
    },
    passthrough() {
      return this.clone({ ...this._zod.def, catchall: unknown() });
    },
    loose() {
      return this.clone({ ...this._zod.def, catchall: unknown() });
    },
    strict() {
      return this.clone({ ...this._zod.def, catchall: never() });
    },
    strip() {
      return this.clone({ ...this._zod.def, catchall: undefined });
    },
    extend(incoming) {
      return extend(this, incoming);
    },
    safeExtend(incoming) {
      return safeExtend(this, incoming);
    },
    merge(other) {
      return merge(this, other);
    },
    pick(mask) {
      return pick(this, mask);
    },
    omit(mask) {
      return omit(this, mask);
    },
    partial(...args) {
      return partial(ZodOptional, this, args[0]);
    },
    required(...args) {
      return required(ZodNonOptional, this, args[0]);
    }
  });
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = Object.values(def.entries);
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        payload.fallback = true;
        return payload;
      });
    }
    payload.value = output;
    payload.fallback = true;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : () => catchValue
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodLazy = /* @__PURE__ */ $constructor("ZodLazy", (inst, def) => {
  $ZodLazy.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => lazyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.getter();
});
function lazy(getter) {
  return new ZodLazy({
    type: "lazy",
    getter
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
function json(params) {
  const jsonSchema = lazy(() => {
    return union([string2(params), number2(), boolean2(), _null3(), array(jsonSchema), record(string2(), jsonSchema)]);
  });
  return jsonSchema;
}
// ../node_modules/@hatch/space-sdk/dist/server-contract.js
var ACTION_BRAND = "@hatch/space-sdk/action/v1";
var LEGACY_ACTION_BRAND = Symbol.for("@hatch/space-sdk/action");
function createDefineAction() {
  return function defineAction(spec) {
    return {
      __brand: ACTION_BRAND,
      request: spec.request,
      response: spec.response,
      ...spec.description !== undefined ? { description: spec.description } : {},
      ...spec.privileged !== undefined ? { privileged: spec.privileged } : {},
      handler: spec.handler
    };
  };
}
// ../node_modules/drizzle-orm/entity.js
var entityKind = Symbol.for("drizzle:entityKind");
var hasOwnEntityKind = Symbol.for("drizzle:hasOwnEntityKind");
function is(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind)) {
    throw new Error(`Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`);
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind in cls && cls[entityKind] === type[entityKind]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}

// ../node_modules/drizzle-orm/column.js
class Column {
  constructor(table, config) {
    this.table = table;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  static [entityKind] = "Column";
  name;
  keyAsName;
  primary;
  notNull;
  default;
  defaultFn;
  onUpdateFn;
  hasDefault;
  isUnique;
  uniqueName;
  uniqueType;
  dataType;
  columnType;
  enumValues = undefined;
  generated = undefined;
  generatedIdentity = undefined;
  config;
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  shouldDisableInsert() {
    return this.config.generated !== undefined && this.config.generated.type !== "byDefault";
  }
}

// ../node_modules/drizzle-orm/column-builder.js
class ColumnBuilder {
  static [entityKind] = "ColumnBuilder";
  config;
  constructor(name, dataType, columnType) {
    this.config = {
      name,
      keyAsName: name === "",
      notNull: false,
      default: undefined,
      hasDefault: false,
      primaryKey: false,
      isUnique: false,
      uniqueName: undefined,
      uniqueType: undefined,
      dataType,
      columnType,
      generated: undefined
    };
  }
  $type() {
    return this;
  }
  notNull() {
    this.config.notNull = true;
    return this;
  }
  default(value) {
    this.config.default = value;
    this.config.hasDefault = true;
    return this;
  }
  $defaultFn(fn) {
    this.config.defaultFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  $default = this.$defaultFn;
  $onUpdateFn(fn) {
    this.config.onUpdateFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  $onUpdate = this.$onUpdateFn;
  primaryKey() {
    this.config.primaryKey = true;
    this.config.notNull = true;
    return this;
  }
  setName(name) {
    if (this.config.name !== "")
      return;
    this.config.name = name;
  }
}

// ../node_modules/drizzle-orm/table.utils.js
var TableName = Symbol.for("drizzle:Name");

// ../node_modules/drizzle-orm/tracing-utils.js
function iife(fn, ...args) {
  return fn(...args);
}

// ../node_modules/drizzle-orm/pg-core/columns/enum.js
var isPgEnumSym = Symbol.for("drizzle:isPgEnum");
function isPgEnum(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym in obj && obj[isPgEnumSym] === true;
}

// ../node_modules/drizzle-orm/subquery.js
class Subquery {
  static [entityKind] = "Subquery";
  constructor(sql, fields, alias, isWith = false, usedTables = []) {
    this._ = {
      brand: "Subquery",
      sql,
      selectedFields: fields,
      alias,
      isWith,
      usedTables
    };
  }
}

// ../node_modules/drizzle-orm/version.js
var version2 = "0.45.2";

// ../node_modules/drizzle-orm/tracing.js
var otel;
var rawTracer;
var tracer = {
  startActiveSpan(name, fn) {
    if (!otel) {
      return fn();
    }
    if (!rawTracer) {
      rawTracer = otel.trace.getTracer("drizzle-orm", version2);
    }
    return iife((otel2, rawTracer2) => rawTracer2.startActiveSpan(name, (span) => {
      try {
        return fn(span);
      } catch (e) {
        span.setStatus({
          code: otel2.SpanStatusCode.ERROR,
          message: e instanceof Error ? e.message : "Unknown error"
        });
        throw e;
      } finally {
        span.end();
      }
    }), otel, rawTracer);
  }
};

// ../node_modules/drizzle-orm/view-common.js
var ViewBaseConfig = Symbol.for("drizzle:ViewBaseConfig");

// ../node_modules/drizzle-orm/table.js
var Schema = Symbol.for("drizzle:Schema");
var Columns = Symbol.for("drizzle:Columns");
var ExtraConfigColumns = Symbol.for("drizzle:ExtraConfigColumns");
var OriginalName = Symbol.for("drizzle:OriginalName");
var BaseName = Symbol.for("drizzle:BaseName");
var IsAlias = Symbol.for("drizzle:IsAlias");
var ExtraConfigBuilder = Symbol.for("drizzle:ExtraConfigBuilder");
var IsDrizzleTable = Symbol.for("drizzle:IsDrizzleTable");

class Table {
  static [entityKind] = "Table";
  static Symbol = {
    Name: TableName,
    Schema,
    OriginalName,
    Columns,
    ExtraConfigColumns,
    BaseName,
    IsAlias,
    ExtraConfigBuilder
  };
  [TableName];
  [OriginalName];
  [Schema];
  [Columns];
  [ExtraConfigColumns];
  [BaseName];
  [IsAlias] = false;
  [IsDrizzleTable] = true;
  [ExtraConfigBuilder] = undefined;
  constructor(name, schema, baseName) {
    this[TableName] = this[OriginalName] = name;
    this[Schema] = schema;
    this[BaseName] = baseName;
  }
}

// ../node_modules/drizzle-orm/sql/sql.js
function isSQLWrapper(value) {
  return value !== null && value !== undefined && typeof value.getSQL === "function";
}
function mergeQueries(queries) {
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if (query.typings?.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}

class StringChunk {
  static [entityKind] = "StringChunk";
  value;
  constructor(value) {
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL([this]);
  }
}

class SQL {
  constructor(queryChunks) {
    this.queryChunks = queryChunks;
    for (const chunk of queryChunks) {
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        this.usedTables.push(schemaName === undefined ? chunk[Table.Symbol.Name] : schemaName + "." + chunk[Table.Symbol.Name]);
      }
    }
  }
  static [entityKind] = "SQL";
  decoder = noopDecoder;
  shouldInlineParams = false;
  usedTables = [];
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span?.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries(chunks.map((chunk) => {
      if (is(chunk, StringChunk)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is(chunk, Name)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === undefined) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk(", "));
          }
        }
        result.push(new StringChunk(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is(chunk, SQL)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        const tableName = chunk[Table.Symbol.Name];
        return {
          sql: schemaName === undefined || chunk[IsAlias] ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is(chunk, Column)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias] || schemaName === undefined ? escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is(chunk, View)) {
        const schemaName = chunk[ViewBaseConfig].schema;
        const viewName = chunk[ViewBaseConfig].name;
        return {
          sql: schemaName === undefined || chunk[ViewBaseConfig].isAlias ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is(chunk, Param)) {
        if (is(chunk.value, Placeholder)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is(mappedValue, SQL)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is(chunk, Placeholder)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is(chunk, SQL.Aliased) && chunk.fieldAlias !== undefined) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is(chunk, Subquery)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk._.sql,
          new StringChunk(") "),
          new Name(chunk._.alias)
        ], config);
      }
      if (isPgEnum(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper(chunk)) {
        if (chunk.shouldOmitSQLParens?.()) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk.getSQL(),
          new StringChunk(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === undefined) {
      return this;
    }
    return new SQL.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  if(condition) {
    return condition ? this : undefined;
  }
}

class Name {
  constructor(value) {
    this.value = value;
  }
  static [entityKind] = "Name";
  brand;
  getSQL() {
    return new SQL([this]);
  }
}
function isDriverValueEncoder(value) {
  return typeof value === "object" && value !== null && "mapToDriverValue" in value && typeof value.mapToDriverValue === "function";
}
var noopDecoder = {
  mapFromDriverValue: (value) => value
};
var noopEncoder = {
  mapToDriverValue: (value) => value
};
var noopMapper = {
  ...noopDecoder,
  ...noopEncoder
};

class Param {
  constructor(value, encoder = noopEncoder) {
    this.value = value;
    this.encoder = encoder;
  }
  static [entityKind] = "Param";
  brand;
  getSQL() {
    return new SQL([this]);
  }
}
function sql(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk(strings[paramIndex + 1]));
  }
  return new SQL(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL([new StringChunk(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== undefined) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param(value, encoder);
  }
  sql2.param = param2;
})(sql || (sql = {}));
((SQL2) => {

  class Aliased {
    constructor(sql2, fieldAlias) {
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    static [entityKind] = "SQL.Aliased";
    isSelectionField = false;
    getSQL() {
      return this.sql;
    }
    clone() {
      return new Aliased(this.sql, this.fieldAlias);
    }
  }
  SQL2.Aliased = Aliased;
})(SQL || (SQL = {}));

class Placeholder {
  constructor(name2) {
    this.name = name2;
  }
  static [entityKind] = "Placeholder";
  getSQL() {
    return new SQL([this]);
  }
}
var IsDrizzleView = Symbol.for("drizzle:IsDrizzleView");

class View {
  static [entityKind] = "View";
  [ViewBaseConfig];
  [IsDrizzleView] = true;
  constructor({ name: name2, schema, selectedFields, query }) {
    this[ViewBaseConfig] = {
      name: name2,
      originalName: name2,
      schema,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL([this]);
  }
}
Column.prototype.getSQL = function() {
  return new SQL([this]);
};
Table.prototype.getSQL = function() {
  return new SQL([this]);
};
Subquery.prototype.getSQL = function() {
  return new SQL([this]);
};

// ../node_modules/drizzle-orm/utils.js
function getColumnNameAndConfig(a, b) {
  return {
    name: typeof a === "string" && a.length > 0 ? a : "",
    config: typeof a === "object" ? a : b
  };
}
var textDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder;

// ../node_modules/drizzle-orm/sql/expressions/conditions.js
function bindIfParam(value, column) {
  if (isDriverValueEncoder(column) && !isSQLWrapper(value) && !is(value, Param) && !is(value, Placeholder) && !is(value, Column) && !is(value, Table) && !is(value, View)) {
    return new Param(value, column);
  }
  return value;
}
var eq = (left, right) => {
  return sql`${left} = ${bindIfParam(right, left)}`;
};
function and(...unfilteredConditions) {
  const conditions = unfilteredConditions.filter((c) => c !== undefined);
  if (conditions.length === 0) {
    return;
  }
  if (conditions.length === 1) {
    return new SQL(conditions);
  }
  return new SQL([
    new StringChunk("("),
    sql.join(conditions, new StringChunk(" and ")),
    new StringChunk(")")
  ]);
}
var lt = (left, right) => {
  return sql`${left} < ${bindIfParam(right, left)}`;
};
function inArray(column, values) {
  if (Array.isArray(values)) {
    if (values.length === 0) {
      return sql`false`;
    }
    return sql`${column} in ${values.map((v) => bindIfParam(v, column))}`;
  }
  return sql`${column} in ${bindIfParam(values, column)}`;
}
function isNull(value) {
  return sql`${value} is null`;
}
function isNotNull(value) {
  return sql`${value} is not null`;
}

// ../node_modules/drizzle-orm/sql/expressions/select.js
function asc(column) {
  return sql`${column} asc`;
}
function desc(column) {
  return sql`${column} desc`;
}
// ../node_modules/@hatch/space-sdk/dist/saved_product_lists.js
var SAVED_PRODUCT_LISTS_OWNER_ONLY_CODE = "saved_product_lists_owner_only";
var SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND = "@hatch/space-sdk/SavedProductListsUnavailableError/v1";

class SavedProductListsUnavailableError extends Error {
  __brand = SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND;
  code = SAVED_PRODUCT_LISTS_OWNER_ONLY_CODE;
  constructor(message = "Live saved products are available only to the Space owner", options) {
    super(message, options);
    this.name = "SavedProductListsUnavailableError";
  }
  static is(value) {
    if (value instanceof SavedProductListsUnavailableError)
      return true;
    return typeof value === "object" && value !== null && value.__brand === SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND;
  }
}
var CHECKED_FIELDS = ["name", "price", "sale_price", "currency"];
function sameSave(a, b) {
  return a.product.citation_id !== undefined && a.product.citation_id === b.product.citation_id && a.product.url === b.product.url && a.savedAt !== null && a.savedAt === b.savedAt;
}
function mergeSavedProductListsCache(previous, next) {
  if (!previous)
    return next;
  return {
    lists: next.lists.map((list) => {
      const earlier = previous.lists.find((candidate) => candidate.list === list.list);
      if (!earlier)
        return list;
      return {
        ...list,
        items: list.items.map((item) => {
          if (item.product.type !== "catalog" || item.price !== "saved" && item.price !== "refreshing") {
            return item;
          }
          const checked = earlier.items.find((candidate) => (candidate.price === "current" || candidate.price === "cached") && sameSave(candidate, item));
          if (!checked)
            return item;
          const product = { ...item.product };
          for (const field of CHECKED_FIELDS) {
            if (checked.product[field] === undefined)
              delete product[field];
            else
              product[field] = checked.product[field];
          }
          return { ...item, product, price: "cached" };
        })
      };
    })
  };
}

// ../node_modules/@hatch/space-sdk/dist/saved_products_action.js
var MAX_LISTS = 20;
var MAX_LIST_NAME_BYTES = 256;
var CACHE_TABLE = "hatch_saved_products";
var IMAGE_KEY = /^saved-products\/[0-9a-f]{64}\.img$/;
var IMAGE_CONTENT_TYPES = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);
var MAX_COMMIT_ATTEMPTS = 5;
var displayMessage = string2().refine((message) => message.trim().length > 0);
var savedProductsMessagesSchema = object({
  currentPrice: displayMessage,
  lastCheckedPrice: displayMessage,
  savedPrice: displayMessage,
  snapshotNotice: displayMessage,
  unavailableNotice: displayMessage,
  ownerSharedCopyNotice: displayMessage
});
var ENGLISH_MESSAGES = {
  currentPrice: "Current price",
  lastCheckedPrice: "Last checked price",
  savedPrice: "Saved price",
  snapshotNotice: "These are the saved products from the owner's last visit; prices may have changed since.",
  unavailableNotice: "Saved products aren't available in this copy.",
  ownerSharedCopyNotice: "This is your shared copy. Open the original Space in Muse to see live saved products."
};
var SAVED_PRODUCTS_REQUEST_SCHEMA = object({}).strict();
var PRODUCT_SCHEMA = object({
  type: _enum(["catalog", "marketplace", "browser"]),
  url: string2(),
  name: string2(),
  image_url: string2().nullable().optional(),
  citation_id: string2().optional(),
  product_id: string2().optional(),
  provider: string2().optional(),
  retailer_name: string2().optional(),
  brand: string2().optional(),
  price: string2().optional(),
  sale_price: string2().optional(),
  currency: string2().optional()
}).catchall(json());
var SAVED_PRODUCTS_RESPONSE_SCHEMA = object({
  lists: array(object({
    list: string2(),
    missing: boolean2(),
    items: array(object({
      product: PRODUCT_SCHEMA,
      image: string2().nullable(),
      priceLabel: string2().nullable()
    }))
  })),
  snapshotAt: string2().nullable(),
  notice: string2().nullable()
});
function savedProductsActionFor() {
  const defineAction = createDefineAction();
  return function savedProductsAction(options) {
    const configured = options?.messages;
    const messages = configured === "en" ? ENGLISH_MESSAGES : authoredMessages(configured);
    const selection = selectionOf(options);
    return defineAction({
      request: SAVED_PRODUCTS_REQUEST_SCHEMA,
      response: SAVED_PRODUCTS_RESPONSE_SCHEMA,
      description: "Returns the owner's saved product lists for this page: live for the owner, and the owner's last saved copy for anyone else.",
      handler: (ctx) => readSavedProducts(ctx, selection, messages)
    });
  };
}
function authoredMessages(configured) {
  const result = savedProductsMessagesSchema.safeParse(configured);
  if (!result.success) {
    throw new TypeError(`savedProductsAction requires messages: "en" for an English Space or all six display messages in the Space's language`);
  }
  return result.data;
}
function selectionOf(options) {
  if (options.lists === undefined)
    return { key: "declared", lists: [] };
  const lists = [...options.lists];
  if (lists.length === 0 || lists.length > MAX_LISTS) {
    throw new TypeError("savedProductsAction takes 1 to 20 list names");
  }
  const encoder = new TextEncoder;
  for (const name of lists) {
    if (typeof name !== "string" || name.length === 0 || encoder.encode(name).length > MAX_LIST_NAME_BYTES) {
      throw new TypeError("savedProductsAction takes list names of 1 to 256 UTF-8 bytes");
    }
  }
  if (new Set(lists).size !== lists.length) {
    throw new TypeError("savedProductsAction takes unique list names");
  }
  return { key: `lists:${JSON.stringify(lists)}`, lists };
}
async function readSavedProducts(ctx, selection, messages) {
  const startedMs = Date.now();
  let live;
  try {
    live = await ctx.tool.saved_product_lists(selection.lists);
  } catch (error) {
    if (!SavedProductListsUnavailableError.is(error))
      throw error;
    return savedCopy(ctx, selection, messages);
  }
  const lists = await commitLiveRead(ctx, selection, live, startedMs);
  return {
    lists: await publicLists(ctx, lists, { live: true, messages }),
    snapshotAt: null,
    notice: null
  };
}
async function savedCopy(ctx, selection, messages) {
  const ownerCopy = ctx.viewer?.source === "cloudflare" && ctx.viewer.isOwner === true;
  const unavailable = { lists: [], snapshotAt: null, notice: ownerCopy ? messages.ownerSharedCopyNotice : messages.unavailableNotice };
  const declared = ctx.savedProductLists;
  const names = selection.lists.length === 0 ? declared : selection.lists;
  if (declared === undefined || names === undefined || names.some((name) => !declared.includes(name))) {
    return unavailable;
  }
  const db = ctx.db();
  const row = await cacheTableExists(db) ? await readRow(db, selection) : null;
  if (row === null)
    return unavailable;
  const saved = new Map(row.lists.lists.map((list) => [list.list, list]));
  const lists = names.flatMap((name) => saved.get(name) ?? []);
  if (lists.length === 0)
    return unavailable;
  return {
    lists: await publicLists(ctx, { lists }, { live: false, messages }),
    snapshotAt: row.readAt,
    notice: ownerCopy ? messages.ownerSharedCopyNotice : messages.snapshotNotice
  };
}
async function commitLiveRead(ctx, selection, live, startedMs) {
  const db = ctx.db();
  await db.run(sql`CREATE TABLE IF NOT EXISTS hatch_saved_products (
      selection TEXT PRIMARY KEY NOT NULL,
      revision INTEGER NOT NULL,
      started_ms INTEGER NOT NULL,
      read_at TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      lists TEXT NOT NULL
    )`);
  const readAt = new Date().toISOString();
  const fresh = withoutPhotoUrls(live);
  for (let attempt = 0;attempt < MAX_COMMIT_ATTEMPTS; attempt += 1) {
    const row = await readRow(db, selection);
    if (row !== null && row.startedMs > startedMs)
      return row.lists;
    const merged = mergeSavedProductListsCache(row?.lists, fresh);
    const fingerprint = await fingerprintOf(merged);
    const body = JSON.stringify(merged);
    const committed = row === null ? await db.all(sql`INSERT INTO hatch_saved_products (selection, revision, started_ms, read_at, fingerprint, lists)
              VALUES (${selection.key}, 1, ${startedMs}, ${readAt}, ${fingerprint}, ${body})
              ON CONFLICT(selection) DO NOTHING RETURNING revision`) : await db.all(sql`UPDATE hatch_saved_products
              SET revision = revision + 1, started_ms = ${startedMs}, read_at = ${readAt},
                fingerprint = ${fingerprint}, lists = ${body}
              WHERE selection = ${selection.key} AND revision = ${row.revision} RETURNING revision`);
    if (committed.length === 0)
      continue;
    if (row?.fingerprint !== fingerprint)
      ctx.invalidateQueries();
    return merged;
  }
  throw new Error("the saved products cache kept changing during this read; try again");
}
async function cacheTableExists(db) {
  const rows = await db.all(sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name = ${CACHE_TABLE}`);
  return rows.length > 0;
}
var STORED_ITEM = object({
  product: PRODUCT_SCHEMA,
  image: _null3(),
  imageKey: string2().regex(IMAGE_KEY).nullable(),
  imageVersion: string2().min(1).nullable(),
  savedAt: string2().nullable(),
  price: _enum(["current", "saved", "refreshing", "cached"])
});
var STORED_LISTS = object({
  lists: array(object({ list: string2(), missing: boolean2(), items: array(STORED_ITEM) }))
});
var STORED_ROW = object({
  revision: number2().int(),
  started_ms: number2().int(),
  read_at: string2(),
  fingerprint: string2(),
  lists: string2()
});
async function readRow(db, selection) {
  const rows = await db.all(sql`SELECT revision, started_ms, read_at, fingerprint, lists FROM hatch_saved_products
      WHERE selection = ${selection.key}`);
  if (rows.length === 0)
    return null;
  const row = STORED_ROW.safeParse(rows[0]);
  let lists;
  try {
    lists = row.success ? JSON.parse(row.data.lists) : undefined;
  } catch {
    lists = undefined;
  }
  const parsed = STORED_LISTS.safeParse(lists);
  if (!row.success || !parsed.success) {
    throw new Error("the saved products cache in this Space's database is unreadable");
  }
  return {
    revision: row.data.revision,
    startedMs: row.data.started_ms,
    readAt: row.data.read_at,
    fingerprint: row.data.fingerprint,
    lists: parsed.data
  };
}
function withoutPhotoUrls(lists) {
  return {
    lists: lists.lists.map((list) => ({
      ...list,
      items: list.items.map((item) => ({ ...item, image: null }))
    }))
  };
}
async function fingerprintOf(lists) {
  const shown = lists.lists.map((list) => ({
    list: list.list,
    missing: list.missing,
    items: list.items.map((item) => {
      const { image_url: _expiring, ...product } = item.product;
      return {
        product,
        imageKey: item.imageKey,
        imageVersion: item.imageVersion,
        savedAt: item.savedAt,
        price: item.price === "current" || item.price === "cached" ? "checked" : "saved"
      };
    })
  }));
  const bytes = new TextEncoder().encode(canonicalJson(shown));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function canonicalJson(value) {
  if (Array.isArray(value))
    return `[${value.map(canonicalJson).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value).filter(([, field]) => field !== undefined).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    return `{${entries.map(([key, field]) => `${JSON.stringify(key)}:${canonicalJson(field)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
async function publicLists(ctx, lists, { live, messages }) {
  const photos = new Map;
  const photo = (item) => {
    const { imageKey: key, imageVersion: version } = item;
    if (key === null || version === null)
      return Promise.resolve(null);
    const cacheKey = `${key}
${version}`;
    let url = photos.get(cacheKey);
    if (url === undefined) {
      url = live ? versionedUrl(ctx, key, version) : storedPhotoUrl(ctx, key);
      photos.set(cacheKey, url);
    }
    return url;
  };
  return Promise.all(lists.lists.map(async (list) => ({
    list: list.list,
    missing: list.missing,
    items: await Promise.all(list.items.map(async (item) => ({
      product: item.product,
      image: await photo(item),
      priceLabel: priceLabel(item, live, messages)
    })))
  })));
}
async function storedPhotoUrl(ctx, key) {
  const stored = await ctx.blobs.head(key);
  if (stored === null || stored.key !== key || !IMAGE_CONTENT_TYPES.has(stored.contentType) || stored.size <= 0 || stored.etag.length === 0) {
    return null;
  }
  return versionedUrl(ctx, key, stored.etag);
}
async function versionedUrl(ctx, key, version) {
  const url = await ctx.blobs.getUrl(key);
  const hash = url.indexOf("#");
  const [base, fragment] = hash === -1 ? [url, ""] : [url.slice(0, hash), url.slice(hash)];
  return `${base}${base.includes("?") ? "&" : "?"}v=${encodeURIComponent(version)}${fragment}`;
}
function priceLabel(item, live, messages) {
  const { price, sale_price: sale } = item.product;
  if (!price && !sale)
    return null;
  switch (item.price) {
    case "current":
      return live ? messages.currentPrice : messages.lastCheckedPrice;
    case "cached":
      return messages.lastCheckedPrice;
    case "saved":
    case "refreshing":
      return messages.savedPrice;
  }
}

// ../node_modules/@hatch/space-sdk/dist/index.js
var defineAction = createDefineAction();
var savedProductsAction = savedProductsActionFor();

// src/mupdf-init.ts
globalThis["$libmupdf_wasm_Module"] = {
  locateFile: () => `${import.meta.dir}/../../node_modules/mupdf/dist/mupdf-wasm.wasm`
};

// ../node_modules/mupdf/dist/mupdf-wasm.js
var _ = async function(_ = {}) {
  var a, e, t = _, s = new Promise((_, t) => {
    a = _, e = t;
  }), n = typeof window == "object", i = typeof WorkerGlobalScope != "undefined", m = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string" && process.type != "renderer";
  if (m) {
    const { createRequire: _ } = await import("module");
    var r = _(import.meta.url);
  }
  var o, p, d = "./this.program", w = (_, a) => {
    throw a;
  }, f = import.meta.url, l = "";
  if (m) {
    var c = r("fs"), g = r("path");
    f.startsWith("file:") && (l = g.dirname(r("url").fileURLToPath(f)) + "/"), p = (_) => (_ = U(_) ? new URL(_) : _, c.readFileSync(_)), o = async (_, a = true) => (_ = U(_) ? new URL(_) : _, c.readFileSync(_, a ? undefined : "utf8")), process.argv.length > 1 && (d = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2), w = (_, a) => {
      throw process.exitCode = _, a;
    };
  } else if (n || i) {
    try {
      l = new URL(".", f).href;
    } catch {}
    i && (p = (_) => {
      var a = new XMLHttpRequest;
      return a.open("GET", _, false), a.responseType = "arraybuffer", a.send(null), new Uint8Array(a.response);
    }), o = async (_) => {
      if (U(_))
        return new Promise((a, e) => {
          var t = new XMLHttpRequest;
          t.open("GET", _, true), t.responseType = "arraybuffer", t.onload = () => {
            t.status == 200 || t.status == 0 && t.response ? a(t.response) : e(t.status);
          }, t.onerror = e, t.send(null);
        });
      var a = await fetch(_, { credentials: "same-origin" });
      if (a.ok)
        return a.arrayBuffer();
      throw new Error(a.status + " : " + a.url);
    };
  }
  var u, h, b, v, y, x, k, T = console.log.bind(console), j = console.error.bind(console), $ = false, A = false, U = (_) => _.startsWith("file://");
  function R() {
    var _ = h.buffer;
    new Int8Array(_), new Int16Array(_), t.HEAPU8 = b = new Uint8Array(_), new Uint16Array(_), t.HEAP32 = v = new Int32Array(_), t.HEAPU32 = y = new Uint32Array(_), t.HEAPF32 = new Float32Array(_), k = new Float64Array(_), x = new BigInt64Array(_), new BigUint64Array(_);
  }
  var E, C = 0, S = null;
  function M() {
    return t.locateFile ? (_ = "mupdf-wasm.wasm", t.locateFile ? t.locateFile(_, l) : l + _) : new URL("mupdf-wasm.wasm", import.meta.url).href;
    var _;
  }
  async function D(_) {
    if (!u)
      try {
        var a = await o(_);
        return new Uint8Array(a);
      } catch {}
    return function(_) {
      if (_ == E && u)
        return new Uint8Array(u);
      if (p)
        return p(_);
      throw "both async and sync fetching of the wasm failed";
    }(_);
  }
  async function F(_, a) {
    try {
      var s = await D(_);
      return await WebAssembly.instantiate(s, a);
    } catch (_) {
      j(`failed to asynchronously prepare wasm: ${_}`), function(_) {
        t.onAbort?.(_), j(_ = "Aborted(" + _ + ")"), $ = true, _ += ". Build with -sASSERTIONS for more info.", A && o_();
        var a = new WebAssembly.RuntimeError(_);
        throw e(a), a;
      }(_);
    }
  }

  class P {
    name = "ExitStatus";
    constructor(_) {
      this.message = `Program terminated with exit(${_})`, this.status = _;
    }
  }
  var I = (_) => {
    for (;_.length > 0; )
      _.shift()(t);
  }, B = [], q = (_) => B.push(_), L = [], W = (_) => L.push(_), z = true, H = new TextDecoder, N = (_, a) => {
    if (!_)
      return "";
    for (var e = _ + a, t = _;!(t >= e) && b[t]; )
      ++t;
    return H.decode(b.subarray(_, t));
  }, O = { varargs: undefined, getStr: (_) => N(_) }, G = (_) => _ < -9007199254740992 || _ > 9007199254740992 ? NaN : Number(_), Y = (_, a, e) => ((_, a, e, t) => {
    if (!(t > 0))
      return 0;
    for (var s = e, n = e + t - 1, i = 0;i < _.length; ++i) {
      var m = _.charCodeAt(i);
      if (m >= 55296 && m <= 57343 && (m = 65536 + ((1023 & m) << 10) | 1023 & _.charCodeAt(++i)), m <= 127) {
        if (e >= n)
          break;
        a[e++] = m;
      } else if (m <= 2047) {
        if (e + 1 >= n)
          break;
        a[e++] = 192 | m >> 6, a[e++] = 128 | 63 & m;
      } else if (m <= 65535) {
        if (e + 2 >= n)
          break;
        a[e++] = 224 | m >> 12, a[e++] = 128 | m >> 6 & 63, a[e++] = 128 | 63 & m;
      } else {
        if (e + 3 >= n)
          break;
        a[e++] = 240 | m >> 18, a[e++] = 128 | m >> 12 & 63, a[e++] = 128 | m >> 6 & 63, a[e++] = 128 | 63 & m;
      }
    }
    return a[e] = 0, e - s;
  })(_, b, a, e), X = () => Date.now(), J = [], K = (_, a, e) => {
    var t = ((_, a) => {
      var e;
      for (J.length = 0;e = b[_++]; ) {
        var t = e != 105;
        a += (t &= e != 112) && a % 8 ? 4 : 0, J.push(e == 112 ? y[a >> 2] : e == 106 ? x[a >> 3] : e == 105 ? v[a >> 2] : k[a >> 3]), a += t ? 8 : 4;
      }
      return J;
    })(a, e);
    return i_[_](...t);
  }, Q = (_, a) => Math.ceil(_ / a) * a, V = (_) => {
    var a = (_ - h.buffer.byteLength + 65535) / 65536 | 0;
    try {
      return h.grow(a), R(), 1;
    } catch (_) {}
  }, Z = {}, __ = () => {
    if (!__.strings) {
      var _ = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: (typeof navigator == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8", _: d || "./this.program" };
      for (var a in Z)
        Z[a] === undefined ? delete _[a] : _[a] = Z[a];
      var e = [];
      for (var a in _)
        e.push(`${a}=${_[a]}`);
      __.strings = e;
    }
    return __.strings;
  }, a_ = (_) => {
    for (var a = 0, e = 0;e < _.length; ++e) {
      var t = _.charCodeAt(e);
      t <= 127 ? a++ : t <= 2047 ? a += 2 : t >= 55296 && t <= 57343 ? (a += 4, ++e) : a += 3;
    }
    return a;
  }, e_ = (_) => {
    z || (t.onExit?.(_), $ = true), w(_, new P(_));
  }, t_ = (_, a) => {
    e_(_);
  }, s_ = [null, [], []], n_ = (_, a) => {
    var e = s_[_];
    a === 0 || a === 10 ? ((_ === 1 ? T : j)(((_, a = 0, e = NaN) => {
      for (var t = a + e, s = a;_[s] && !(s >= t); )
        ++s;
      return H.decode(_.buffer ? _.subarray(a, s) : new Uint8Array(_.slice(a, s)));
    })(e)), e.length = 0) : e.push(a);
  };
  t.noExitRuntime && (z = t.noExitRuntime), t.print && (T = t.print), t.printErr && (j = t.printErr), t.wasmBinary && (u = t.wasmBinary), t.arguments && t.arguments, t.thisProgram && (d = t.thisProgram), t.UTF8ToString = N, t.stringToUTF8 = Y, t.lengthBytesUTF8 = a_;
  var i_ = { 6016000: () => {
    throw "TRYLATER";
  }, 6016022: () => {
    throw "ABORT";
  }, 6016041: (_) => {
    throw new Error(N(_));
  }, 6016080: () => {
    throw new Error("Cannot create MuPDF context!");
  }, 6016133: (_, a, e, t, s, n, i) => {
    globalThis.$libmupdf_text_walk.begin_span(_, a, e, t, s, n, i);
  }, 6016207: (_, a, e, t, s, n, i, m) => {
    globalThis.$libmupdf_text_walk.show_glyph(_, a, e, t, s, n, i, m);
  }, 6016285: (_) => {
    globalThis.$libmupdf_text_walk.end_span(_);
  }, 6016333: (_, a, e, t) => globalThis.$libmupdf_load_font_file(_, a, e, t), 6016396: (_, a, e, t) => globalThis.$libmupdf_stm_read(_, a, e, t), 6016454: (_) => {
    globalThis.$libmupdf_stm_close(_);
  }, 6016494: (_, a, e, t) => globalThis.$libmupdf_stm_seek(_, a, e, t), 6016552: (_, a, e) => {
    globalThis.$libmupdf_path_walk.moveto(_, a, e);
  }, 6016606: (_, a, e) => {
    globalThis.$libmupdf_path_walk.lineto(_, a, e);
  }, 6016660: (_, a, e, t, s, n, i) => {
    globalThis.$libmupdf_path_walk.curveto(_, a, e, t, s, n, i);
  }, 6016731: (_) => {
    globalThis.$libmupdf_path_walk.closepath(_);
  }, 6016780: (_) => {
    globalThis.$libmupdf_device.close_device(_);
  }, 6016829: (_) => {
    globalThis.$libmupdf_device.drop_device(_);
  }, 6016877: (_, a, e, t, s, n, i, m) => {
    globalThis.$libmupdf_device.fill_path(_, a, e, t, s, n, i, m);
  }, 6016951: (_, a, e, t, s, n, i, m) => {
    globalThis.$libmupdf_device.stroke_path(_, a, e, t, s, n, i, m);
  }, 6017027: (_, a, e, t) => {
    globalThis.$libmupdf_device.clip_path(_, a, e, t);
  }, 6017085: (_, a, e, t) => {
    globalThis.$libmupdf_device.clip_stroke_path(_, a, e, t);
  }, 6017150: (_, a, e, t, s, n, i) => {
    globalThis.$libmupdf_device.fill_text(_, a, e, t, s, n, i);
  }, 6017220: (_, a, e, t, s, n, i, m) => {
    globalThis.$libmupdf_device.stroke_text(_, a, e, t, s, n, i, m);
  }, 6017296: (_, a, e) => {
    globalThis.$libmupdf_device.clip_text(_, a, e);
  }, 6017350: (_, a, e, t) => {
    globalThis.$libmupdf_device.clip_stroke_text(_, a, e, t);
  }, 6017415: (_, a, e) => {
    globalThis.$libmupdf_device.ignore_text(_, a, e);
  }, 6017471: (_, a, e, t) => {
    globalThis.$libmupdf_device.fill_shade(_, a, e, t);
  }, 6017530: (_, a, e, t) => {
    globalThis.$libmupdf_device.fill_image(_, a, e, t);
  }, 6017589: (_, a, e, t, s, n, i) => {
    globalThis.$libmupdf_device.fill_image_mask(_, a, e, t, s, n, i);
  }, 6017665: (_, a, e) => {
    globalThis.$libmupdf_device.clip_image_mask(_, a, e);
  }, 6017725: (_) => {
    globalThis.$libmupdf_device.pop_clip(_);
  }, 6017770: (_, a, e, t, s, n) => {
    globalThis.$libmupdf_device.begin_mask(_, a, e, t, s, n);
  }, 6017837: (_, a) => {
    globalThis.$libmupdf_device.end_mask(_, a);
  }, 6017886: (_, a, e, t, s, n, i) => {
    globalThis.$libmupdf_device.begin_group(_, a, e, t, s, n, i);
  }, 6017958: (_) => {
    globalThis.$libmupdf_device.end_group(_);
  }, 6018004: (_, a, e, t, s, n, i) => globalThis.$libmupdf_device.begin_tile(_, a, e, t, s, n, i), 6018082: (_) => {
    globalThis.$libmupdf_device.end_tile(_);
  }, 6018127: (_, a) => {
    globalThis.$libmupdf_device.begin_layer(_, a);
  }, 6018179: (_) => {
    globalThis.$libmupdf_device.end_layer(_);
  } }, m_ = { g: function(_, a, e) {
    return O.varargs = e, 0;
  }, u: function(_, a) {
    a = G(a);
  }, t: function(_, a, e) {
    return O.varargs = e, 0;
  }, f: function(_, a, e, t) {
    O.varargs = t;
  }, s: (_) => {}, e: (_, a, e) => {}, m: function(_, a) {
    _ = G(_);
    var e = new Date(1000 * _);
    v[a >> 2] = e.getUTCSeconds(), v[a + 4 >> 2] = e.getUTCMinutes(), v[a + 8 >> 2] = e.getUTCHours(), v[a + 12 >> 2] = e.getUTCDate(), v[a + 16 >> 2] = e.getUTCMonth(), v[a + 20 >> 2] = e.getUTCFullYear() - 1900, v[a + 24 >> 2] = e.getUTCDay();
    var t = Date.UTC(e.getUTCFullYear(), 0, 1, 0, 0, 0, 0), s = (e.getTime() - t) / 86400000 | 0;
    v[a + 28 >> 2] = s;
  }, l: function(_) {
    var a = (() => {
      var a = Date.UTC(v[_ + 20 >> 2] + 1900, v[_ + 16 >> 2], v[_ + 12 >> 2], v[_ + 8 >> 2], v[_ + 4 >> 2], v[_ >> 2], 0), e = new Date(a);
      v[_ + 24 >> 2] = e.getUTCDay();
      var t = Date.UTC(e.getUTCFullYear(), 0, 1, 0, 0, 0, 0), s = (e.getTime() - t) / 86400000 | 0;
      return v[_ + 28 >> 2] = s, e.getTime() / 1000;
    })();
    return BigInt(a);
  }, k: (_, a, e, t) => {
    var s = new Date().getFullYear(), n = new Date(s, 0, 1), i = new Date(s, 6, 1), m = n.getTimezoneOffset(), r = i.getTimezoneOffset(), o = Math.max(m, r);
    y[_ >> 2] = 60 * o, v[a >> 2] = Number(m != r);
    var p = (_) => {
      var a = _ >= 0 ? "-" : "+", e = Math.abs(_);
      return `UTC${a}${String(Math.floor(e / 60)).padStart(2, "0")}${String(e % 60).padStart(2, "0")}`;
    }, d = p(m), w = p(r);
    r < m ? (Y(d, e, 17), Y(w, t, 17)) : (Y(d, t, 17), Y(w, e, 17));
  }, r: function(_, a, e) {
    if (a = G(a), !((t = _) >= 0 && t <= 3))
      return 28;
    var t, s;
    s = _ === 0 ? X() : performance.now();
    var n = Math.round(1000 * s * 1000);
    return x[e >> 3] = BigInt(n), 0;
  }, a: (_, a, e) => K(_, a, e), j: (_, a, e) => K(_, a, e), i: X, h: (_) => {
    var a = b.length, e = 2147483648;
    if ((_ >>>= 0) > e)
      return false;
    for (var t = 1;t <= 4; t *= 2) {
      var s = a * (1 + 0.2 / t);
      s = Math.min(s, _ + 100663296);
      var n = Math.min(e, Q(Math.max(_, s), 65536));
      if (V(n))
        return true;
    }
    return false;
  }, q: (_, a) => {
    var e = 0, t = 0;
    for (var s of __()) {
      var n = a + e;
      y[_ + t >> 2] = n, e += Y(s, n, Infinity) + 1, t += 4;
    }
    return 0;
  }, p: (_, a) => {
    var e = __();
    y[_ >> 2] = e.length;
    var t = 0;
    for (var s of e)
      t += a_(s) + 1;
    return y[a >> 2] = t, 0;
  }, b: t_, d: (_) => 52, o: (_, a, e, t) => 52, n: function(_, a, e, t) {
    return a = G(a), 70;
  }, c: (_, a, e, t) => {
    for (var s = 0, n = 0;n < e; n++) {
      var i = y[a >> 2], m = y[a + 4 >> 2];
      a += 8;
      for (var r = 0;r < m; r++)
        n_(_, b[i + r]);
      s += m;
    }
    return y[t >> 2] = s, 0;
  } }, r_ = await async function() {
    function _(_, a) {
      return r_ = _.exports, h = r_.v, R(), function() {
        if (C--, t.monitorRunDependencies?.(C), C == 0 && S) {
          var _ = S;
          S = null, _();
        }
      }(), r_;
    }
    C++, t.monitorRunDependencies?.(C);
    var a = { a: m_ };
    if (t.instantiateWasm)
      return new Promise((e, s) => {
        t.instantiateWasm(a, (a, t) => {
          e(_(a));
        });
      });
    E ??= M();
    try {
      var s = function(a) {
        return _(a.instance);
      }(await async function(_, a, e) {
        if (!_ && typeof WebAssembly.instantiateStreaming == "function" && !U(a) && !m)
          try {
            var t = fetch(a, { credentials: "same-origin" });
            return await WebAssembly.instantiateStreaming(t, e);
          } catch (_) {
            j(`wasm streaming compile failed: ${_}`), j("falling back to ArrayBuffer instantiation");
          }
        return F(a, e);
      }(u, E, a));
      return s;
    } catch (_) {
      return e(_), Promise.reject(_);
    }
  }(), o_ = (r_.w, t._wasm_init_context = r_.x, t._wasm_malloc = r_.y, t._wasm_free = r_.z, t._wasm_enable_icc = r_.A, t._wasm_disable_icc = r_.B, t._wasm_set_user_css = r_.C, t._wasm_Memento_checkAllMemory = r_.D, t._wasm_Memento_listBlocks = r_.E, t._wasm_keep_buffer = r_.F, t._wasm_drop_buffer = r_.G, t._wasm_keep_stream = r_.H, t._wasm_drop_stream = r_.I, t._wasm_keep_colorspace = r_.J, t._wasm_drop_colorspace = r_.K, t._wasm_keep_pixmap = r_.L, t._wasm_drop_pixmap = r_.M, t._wasm_keep_font = r_.N, t._wasm_drop_font = r_.O, t._wasm_keep_stroke_state = r_.P, t._wasm_drop_stroke_state = r_.Q, t._wasm_keep_image = r_.R, t._wasm_drop_image = r_.S, t._wasm_keep_shade = r_.T, t._wasm_drop_shade = r_.U, t._wasm_keep_path = r_.V, t._wasm_drop_path = r_.W, t._wasm_keep_text = r_.X, t._wasm_drop_text = r_.Y, t._wasm_keep_device = r_.Z, t._wasm_drop_device = r_._, t._wasm_keep_display_list = r_.$, t._wasm_drop_display_list = r_.aa, t._wasm_drop_stext_page = r_.ba, t._wasm_drop_document_writer = r_.ca, t._wasm_drop_outline_iterator = r_.da, t._wasm_keep_document = r_.ea, t._wasm_drop_document = r_.fa, t._wasm_keep_page = r_.ga, t._wasm_drop_page = r_.ha, t._wasm_keep_link = r_.ia, t._wasm_drop_link = r_.ja, t._wasm_keep_outline = r_.ka, t._wasm_drop_outline = r_.la, t._wasm_pdf_keep_annot = r_.ma, t._wasm_pdf_drop_annot = r_.na, t._wasm_pdf_keep_obj = r_.oa, t._wasm_pdf_drop_obj = r_.pa, t._wasm_pdf_keep_graft_map = r_.qa, t._wasm_pdf_drop_graft_map = r_.ra, t._wasm_buffer_get_data = r_.sa, t._wasm_buffer_get_len = r_.ta, t._wasm_colorspace_get_type = r_.ua, t._wasm_colorspace_get_n = r_.va, t._wasm_colorspace_get_name = r_.wa, t._wasm_pixmap_get_w = r_.xa, t._wasm_pixmap_get_h = r_.ya, t._wasm_pixmap_get_x = r_.za, t._wasm_pixmap_get_y = r_.Aa, t._wasm_pixmap_get_n = r_.Ba, t._wasm_pixmap_get_stride = r_.Ca, t._wasm_pixmap_get_alpha = r_.Da, t._wasm_pixmap_get_xres = r_.Ea, t._wasm_pixmap_get_yres = r_.Fa, t._wasm_pixmap_get_colorspace = r_.Ga, t._wasm_pixmap_get_samples = r_.Ha, t._wasm_pixmap_set_xres = r_.Ia, t._wasm_pixmap_set_yres = r_.Ja, t._wasm_font_get_name = r_.Ka, t._wasm_stroke_state_get_start_cap = r_.La, t._wasm_stroke_state_set_start_cap = r_.Ma, t._wasm_stroke_state_get_dash_cap = r_.Na, t._wasm_stroke_state_set_dash_cap = r_.Oa, t._wasm_stroke_state_get_end_cap = r_.Pa, t._wasm_stroke_state_set_end_cap = r_.Qa, t._wasm_stroke_state_get_linejoin = r_.Ra, t._wasm_stroke_state_set_linejoin = r_.Sa, t._wasm_stroke_state_get_linewidth = r_.Ta, t._wasm_stroke_state_set_linewidth = r_.Ua, t._wasm_stroke_state_get_miterlimit = r_.Va, t._wasm_stroke_state_set_miterlimit = r_.Wa, t._wasm_stroke_state_get_dash_phase = r_.Xa, t._wasm_stroke_state_set_dash_phase = r_.Ya, t._wasm_stroke_state_get_dash_len = r_.Za, t._wasm_image_get_w = r_._a, t._wasm_image_get_h = r_.$a, t._wasm_image_get_n = r_.ab, t._wasm_image_get_bpc = r_.bb, t._wasm_image_get_xres = r_.cb, t._wasm_image_get_yres = r_.db, t._wasm_image_get_imagemask = r_.eb, t._wasm_image_get_colorspace = r_.fb, t._wasm_image_get_mask = r_.gb, t._wasm_outline_get_title = r_.hb, t._wasm_outline_get_uri = r_.ib, t._wasm_outline_get_next = r_.jb, t._wasm_outline_get_down = r_.kb, t._wasm_outline_get_is_open = r_.lb, t._wasm_outline_item_get_title = r_.mb, t._wasm_outline_item_get_uri = r_.nb, t._wasm_outline_item_get_is_open = r_.ob, t._wasm_link_get_rect = r_.pb, t._wasm_link_get_uri = r_.qb, t._wasm_link_get_next = r_.rb, t._wasm_stext_page_get_mediabox = r_.sb, t._wasm_stext_page_get_first_block = r_.tb, t._wasm_stext_block_get_next = r_.ub, t._wasm_stext_block_get_type = r_.vb, t._wasm_stext_block_get_bbox = r_.wb, t._wasm_stext_block_get_first_line = r_.xb, t._wasm_stext_block_get_transform = r_.yb, t._wasm_stext_block_get_image = r_.zb, t._wasm_stext_line_get_next = r_.Ab, t._wasm_stext_line_get_wmode = r_.Bb, t._wasm_stext_line_get_dir = r_.Cb, t._wasm_stext_line_get_bbox = r_.Db, t._wasm_stext_line_get_first_char = r_.Eb, t._wasm_stext_char_get_next = r_.Fb, t._wasm_stext_char_get_c = r_.Gb, t._wasm_stext_char_get_origin = r_.Hb, t._wasm_stext_char_get_quad = r_.Ib, t._wasm_stext_char_get_size = r_.Jb, t._wasm_stext_char_get_font = r_.Kb, t._wasm_stext_char_get_argb = r_.Lb, t._wasm_link_dest_get_chapter = r_.Mb, t._wasm_link_dest_get_page = r_.Nb, t._wasm_link_dest_get_type = r_.Ob, t._wasm_link_dest_get_x = r_.Pb, t._wasm_link_dest_get_y = r_.Qb, t._wasm_link_dest_get_w = r_.Rb, t._wasm_link_dest_get_h = r_.Sb, t._wasm_link_dest_get_zoom = r_.Tb, t._wasm_pdf_filespec_params_get_filename = r_.Ub, t._wasm_pdf_filespec_params_get_mimetype = r_.Vb, t._wasm_pdf_filespec_params_get_size = r_.Wb, t._wasm_pdf_filespec_params_get_created = r_.Xb, t._wasm_pdf_filespec_params_get_modified = r_.Yb, t._wasm_pdf_page_get_obj = r_.Zb, t._wasm_new_buffer = r_._b, t._wasm_new_buffer_from_data = r_.$b, t._wasm_append_string = r_.ac, t._wasm_append_byte = r_.bc, t._wasm_append_buffer = r_.cc, t._wasm_slice_buffer = r_.dc, t._wasm_string_from_buffer = r_.ec, t._wasm_device_gray = r_.fc, t._wasm_device_rgb = r_.gc, t._wasm_device_bgr = r_.hc, t._wasm_device_cmyk = r_.ic, t._wasm_device_lab = r_.jc, t._wasm_new_icc_colorspace = r_.kc, t._wasm_new_stroke_state = r_.lc, t._wasm_stroke_state_get_dash_item = r_.mc, t._wasm_stroke_state_set_dash_item = r_.nc, t._wasm_new_base14_font = r_.oc, t._wasm_new_cjk_font = r_.pc, t._wasm_new_font_from_buffer = r_.qc, t._wasm_encode_character = r_.rc, t._wasm_advance_glyph = r_.sc, t._wasm_font_is_monospaced = r_.tc, t._wasm_font_is_serif = r_.uc, t._wasm_font_is_bold = r_.vc, t._wasm_font_is_italic = r_.wc, t._wasm_new_image_from_pixmap = r_.xc, t._wasm_new_image_from_buffer = r_.yc, t._wasm_get_pixmap_from_image = r_.zc, t._wasm_new_pixmap_from_page = r_.Ac, t._wasm_new_pixmap_from_page_contents = r_.Bc, t._wasm_pdf_new_pixmap_from_page_with_usage = r_.Cc, t._wasm_pdf_new_pixmap_from_page_contents_with_usage = r_.Dc, t._wasm_new_pixmap_with_bbox = r_.Ec, t._wasm_clear_pixmap = r_.Fc, t._wasm_clear_pixmap_with_value = r_.Gc, t._wasm_invert_pixmap = r_.Hc, t._wasm_invert_pixmap_luminance = r_.Ic, t._wasm_gamma_pixmap = r_.Jc, t._wasm_tint_pixmap = r_.Kc, t._wasm_new_buffer_from_pixmap_as_png = r_.Lc, t._wasm_new_buffer_from_pixmap_as_pam = r_.Mc, t._wasm_new_buffer_from_pixmap_as_psd = r_.Nc, t._wasm_new_buffer_from_pixmap_as_jpeg = r_.Oc, t._wasm_convert_pixmap = r_.Pc, t._wasm_warp_pixmap = r_.Qc, t._wasm_bound_shade = r_.Rc, t._wasm_new_display_list = r_.Sc, t._wasm_bound_display_list = r_.Tc, t._wasm_run_display_list = r_.Uc, t._wasm_new_pixmap_from_display_list = r_.Vc, t._wasm_new_stext_page_from_display_list = r_.Wc, t._wasm_search_display_list = r_.Xc, t._wasm_new_path = r_.Yc, t._wasm_moveto = r_.Zc, t._wasm_lineto = r_._c, t._wasm_curveto = r_.$c, t._wasm_curvetov = r_.ad, t._wasm_curvetoy = r_.bd, t._wasm_closepath = r_.cd, t._wasm_rectto = r_.dd, t._wasm_transform_path = r_.ed, t._wasm_bound_path = r_.fd, t._wasm_new_text = r_.gd, t._wasm_bound_text = r_.hd, t._wasm_show_glyph = r_.id, t._wasm_show_string = r_.jd, t._wasm_new_draw_device = r_.kd, t._wasm_new_display_list_device = r_.ld, t._wasm_close_device = r_.md, t._wasm_fill_path = r_.nd, t._wasm_stroke_path = r_.od, t._wasm_clip_path = r_.pd, t._wasm_clip_stroke_path = r_.qd, t._wasm_fill_text = r_.rd, t._wasm_stroke_text = r_.sd, t._wasm_clip_text = r_.td, t._wasm_clip_stroke_text = r_.ud, t._wasm_ignore_text = r_.vd, t._wasm_fill_shade = r_.wd, t._wasm_fill_image = r_.xd, t._wasm_fill_image_mask = r_.yd, t._wasm_clip_image_mask = r_.zd, t._wasm_pop_clip = r_.Ad, t._wasm_begin_mask = r_.Bd, t._wasm_end_mask = r_.Cd, t._wasm_begin_group = r_.Dd, t._wasm_end_group = r_.Ed, t._wasm_begin_tile = r_.Fd, t._wasm_end_tile = r_.Gd, t._wasm_begin_layer = r_.Hd, t._wasm_end_layer = r_.Id, t._wasm_new_document_writer_with_buffer = r_.Jd, t._wasm_begin_page = r_.Kd, t._wasm_end_page = r_.Ld, t._wasm_close_document_writer = r_.Md, t._wasm_print_stext_page_as_json = r_.Nd, t._wasm_search_stext_page = r_.Od, t._wasm_snap_selection = r_.Pd, t._wasm_copy_selection = r_.Qd, t._wasm_highlight_selection = r_.Rd, t._wasm_print_stext_page_as_html = r_.Sd, t._wasm_print_stext_page_as_text = r_.Td, t._wasm_open_document_with_buffer = r_.Ud, t._wasm_open_document_with_stream = r_.Vd, t._wasm_format_link_uri = r_.Wd, t._wasm_needs_password = r_.Xd, t._wasm_authenticate_password = r_.Yd, t._wasm_has_permission = r_.Zd, t._wasm_count_pages = r_._d, t._wasm_load_page = r_.$d, t._wasm_lookup_metadata = r_.ae, t._wasm_set_metadata = r_.be, t._wasm_resolve_link = r_.ce, t._wasm_resolve_link_dest = r_.de, t._wasm_load_outline = r_.ee, t._wasm_outline_get_page = r_.fe, t._wasm_layout_document = r_.ge, t._wasm_is_document_reflowable = r_.he, t._wasm_link_set_rect = r_.ie, t._wasm_link_set_uri = r_.je, t._wasm_bound_page = r_.ke, t._wasm_load_links = r_.le, t._wasm_create_link = r_.me, t._wasm_delete_link = r_.ne, t._wasm_run_page = r_.oe, t._wasm_run_page_contents = r_.pe, t._wasm_run_page_annots = r_.qe, t._wasm_run_page_widgets = r_.re, t._wasm_new_stext_page_from_page = r_.se, t._wasm_new_display_list_from_page = r_.te, t._wasm_new_display_list_from_page_contents = r_.ue, t._wasm_page_label = r_.ve, t._wasm_search_page = r_.we, t._wasm_new_outline_iterator = r_.xe, t._wasm_outline_iterator_next = r_.ye, t._wasm_outline_iterator_prev = r_.ze, t._wasm_outline_iterator_up = r_.Ae, t._wasm_outline_iterator_down = r_.Be, t._wasm_outline_iterator_delete = r_.Ce, t._wasm_outline_iterator_item = r_.De, t._wasm_outline_iterator_insert = r_.Ee, t._wasm_outline_iterator_update = r_.Fe, t._wasm_pdf_document_from_fz_document = r_.Ge, t._wasm_pdf_page_from_fz_page = r_.He, t._wasm_pdf_create_document = r_.Ie, t._wasm_pdf_version = r_.Je, t._wasm_pdf_was_repaired = r_.Ke, t._wasm_pdf_has_unsaved_changes = r_.Le, t._wasm_pdf_can_be_saved_incrementally = r_.Me, t._wasm_pdf_count_versions = r_.Ne, t._wasm_pdf_count_unsaved_versions = r_.Oe, t._wasm_pdf_validate_change_history = r_.Pe, t._wasm_pdf_enable_journal = r_.Qe, t._wasm_pdf_undoredo_state_position = r_.Re, t._wasm_pdf_undoredo_state_count = r_.Se, t._wasm_pdf_undoredo_step = r_.Te, t._wasm_pdf_begin_operation = r_.Ue, t._wasm_pdf_begin_implicit_operation = r_.Ve, t._wasm_pdf_end_operation = r_.We, t._wasm_pdf_abandon_operation = r_.Xe, t._wasm_pdf_undo = r_.Ye, t._wasm_pdf_redo = r_.Ze, t._wasm_pdf_can_undo = r_._e, t._wasm_pdf_can_redo = r_.$e, t._wasm_pdf_document_language = r_.af, t._wasm_pdf_set_document_language = r_.bf, t._wasm_pdf_trailer = r_.cf, t._wasm_pdf_xref_len = r_.df, t._wasm_pdf_lookup_page_obj = r_.ef, t._wasm_pdf_add_object = r_.ff, t._wasm_pdf_create_object = r_.gf, t._wasm_pdf_delete_object = r_.hf, t._wasm_pdf_add_stream = r_.jf, t._wasm_pdf_add_simple_font = r_.kf, t._wasm_pdf_add_cjk_font = r_.lf, t._wasm_pdf_add_cid_font = r_.mf, t._wasm_pdf_add_image = r_.nf, t._wasm_pdf_load_image = r_.of, t._wasm_pdf_add_page = r_.pf, t._wasm_pdf_insert_page = r_.qf, t._wasm_pdf_delete_page = r_.rf, t._wasm_pdf_set_page_labels = r_.sf, t._wasm_pdf_delete_page_labels = r_.tf, t._wasm_pdf_is_embedded_file = r_.uf, t._wasm_pdf_get_filespec_params = r_.vf, t._wasm_pdf_add_embedded_file = r_.wf, t._wasm_pdf_load_embedded_file_contents = r_.xf, t._wasm_pdf_write_document_buffer = r_.yf, t._wasm_pdf_js_supported = r_.zf, t._wasm_pdf_enable_js = r_.Af, t._wasm_pdf_disable_js = r_.Bf, t._wasm_pdf_rearrange_pages = r_.Cf, t._wasm_pdf_subset_fonts = r_.Df, t._wasm_pdf_bake_document = r_.Ef, t._wasm_pdf_count_layers = r_.Ff, t._wasm_pdf_layer_name = r_.Gf, t._wasm_pdf_layer_is_enabled = r_.Hf, t._wasm_pdf_enable_layer = r_.If, t._wasm_pdf_page_transform = r_.Jf, t._wasm_pdf_set_page_box = r_.Kf, t._wasm_pdf_first_annot = r_.Lf, t._wasm_pdf_next_annot = r_.Mf, t._wasm_pdf_first_widget = r_.Nf, t._wasm_pdf_next_widget = r_.Of, t._wasm_pdf_create_annot = r_.Pf, t._wasm_pdf_delete_annot = r_.Qf, t._wasm_pdf_update_page = r_.Rf, t._wasm_pdf_redact_page = r_.Sf, t._wasm_pdf_new_graft_map = r_.Tf, t._wasm_pdf_graft_mapped_object = r_.Uf, t._wasm_pdf_graft_object = r_.Vf, t._wasm_pdf_graft_mapped_page = r_.Wf, t._wasm_pdf_graft_page = r_.Xf, t._wasm_pdf_bound_annot = r_.Yf, t._wasm_pdf_run_annot = r_.Zf, t._wasm_pdf_new_pixmap_from_annot = r_._f, t._wasm_pdf_new_display_list_from_annot = r_.$f, t._wasm_pdf_update_annot = r_.ag, t._wasm_pdf_annot_obj = r_.bg, t._wasm_pdf_annot_type = r_.cg, t._wasm_pdf_annot_flags = r_.dg, t._wasm_pdf_set_annot_flags = r_.eg, t._wasm_pdf_annot_contents = r_.fg, t._wasm_pdf_set_annot_contents = r_.gg, t._wasm_pdf_annot_author = r_.hg, t._wasm_pdf_set_annot_author = r_.ig, t._wasm_pdf_annot_creation_date = r_.jg, t._wasm_pdf_set_annot_creation_date = r_.kg, t._wasm_pdf_annot_modification_date = r_.lg, t._wasm_pdf_set_annot_modification_date = r_.mg, t._wasm_pdf_annot_border_width = r_.ng, t._wasm_pdf_set_annot_border_width = r_.og, t._wasm_pdf_annot_border_style = r_.pg, t._wasm_pdf_set_annot_border_style = r_.qg, t._wasm_pdf_annot_border_effect = r_.rg, t._wasm_pdf_set_annot_border_effect = r_.sg, t._wasm_pdf_annot_border_effect_intensity = r_.tg, t._wasm_pdf_set_annot_border_effect_intensity = r_.ug, t._wasm_pdf_annot_opacity = r_.vg, t._wasm_pdf_set_annot_opacity = r_.wg, t._wasm_pdf_annot_filespec = r_.xg, t._wasm_pdf_set_annot_filespec = r_.yg, t._wasm_pdf_annot_quadding = r_.zg, t._wasm_pdf_set_annot_quadding = r_.Ag, t._wasm_pdf_annot_is_open = r_.Bg, t._wasm_pdf_set_annot_is_open = r_.Cg, t._wasm_pdf_annot_hidden_for_editing = r_.Dg, t._wasm_pdf_set_annot_hidden_for_editing = r_.Eg, t._wasm_pdf_annot_icon_name = r_.Fg, t._wasm_pdf_set_annot_icon_name = r_.Gg, t._wasm_pdf_annot_intent = r_.Hg, t._wasm_pdf_set_annot_intent = r_.Ig, t._wasm_pdf_annot_callout_style = r_.Jg, t._wasm_pdf_set_annot_callout_style = r_.Kg, t._wasm_pdf_annot_line_leader = r_.Lg, t._wasm_pdf_set_annot_line_leader = r_.Mg, t._wasm_pdf_annot_line_leader_extension = r_.Ng, t._wasm_pdf_set_annot_line_leader_extension = r_.Og, t._wasm_pdf_annot_line_leader_offset = r_.Pg, t._wasm_pdf_set_annot_line_leader_offset = r_.Qg, t._wasm_pdf_annot_line_caption = r_.Rg, t._wasm_pdf_set_annot_line_caption = r_.Sg, t._wasm_pdf_annot_rich_defaults = r_.Tg, t._wasm_pdf_set_annot_rich_defaults = r_.Ug, t._wasm_pdf_annot_callout_point = r_.Vg, t._wasm_pdf_annot_line_caption_offset = r_.Wg, t._wasm_pdf_annot_rect = r_.Xg, t._wasm_pdf_annot_popup = r_.Yg, t._wasm_pdf_annot_quad_point_count = r_.Zg, t._wasm_pdf_annot_quad_point = r_._g, t._wasm_pdf_annot_vertex_count = r_.$g, t._wasm_pdf_annot_vertex = r_.ah, t._wasm_pdf_annot_ink_list_count = r_.bh, t._wasm_pdf_annot_ink_list_stroke_count = r_.ch, t._wasm_pdf_annot_ink_list_stroke_vertex = r_.dh, t._wasm_pdf_annot_rich_contents = r_.eh, t._wasm_pdf_annot_border_dash_count = r_.fh, t._wasm_pdf_annot_border_dash_item = r_.gh, t._wasm_pdf_annot_has_rect = r_.hh, t._wasm_pdf_annot_has_ink_list = r_.ih, t._wasm_pdf_annot_has_quad_points = r_.jh, t._wasm_pdf_annot_has_vertices = r_.kh, t._wasm_pdf_annot_has_line = r_.lh, t._wasm_pdf_annot_has_interior_color = r_.mh, t._wasm_pdf_annot_has_line_ending_styles = r_.nh, t._wasm_pdf_annot_has_border = r_.oh, t._wasm_pdf_annot_has_border_effect = r_.ph, t._wasm_pdf_annot_has_icon_name = r_.qh, t._wasm_pdf_annot_has_open = r_.rh, t._wasm_pdf_annot_has_author = r_.sh, t._wasm_pdf_annot_has_filespec = r_.th, t._wasm_pdf_annot_has_callout = r_.uh, t._wasm_pdf_annot_has_rich_contents = r_.vh, t._wasm_pdf_annot_language = r_.wh, t._wasm_pdf_set_annot_language = r_.xh, t._wasm_pdf_set_annot_popup = r_.yh, t._wasm_pdf_set_annot_rect = r_.zh, t._wasm_pdf_clear_annot_quad_points = r_.Ah, t._wasm_pdf_clear_annot_vertices = r_.Bh, t._wasm_pdf_clear_annot_ink_list = r_.Ch, t._wasm_pdf_clear_annot_border_dash = r_.Dh, t._wasm_pdf_add_annot_quad_point = r_.Eh, t._wasm_pdf_add_annot_vertex = r_.Fh, t._wasm_pdf_add_annot_ink_list_stroke = r_.Gh, t._wasm_pdf_add_annot_ink_list_stroke_vertex = r_.Hh, t._wasm_pdf_add_annot_border_dash_item = r_.Ih, t._wasm_pdf_annot_line_ending_styles_start = r_.Jh, t._wasm_pdf_annot_line_1 = r_.Kh, t._wasm_pdf_annot_line_2 = r_.Lh, t._wasm_pdf_set_annot_line = r_.Mh, t._wasm_pdf_set_annot_callout_point = r_.Nh, t._wasm_pdf_annot_callout_line = r_.Oh, t._wasm_pdf_set_annot_callout_line = r_.Ph, t._wasm_pdf_set_annot_line_caption_offset = r_.Qh, t._wasm_pdf_annot_line_ending_styles_end = r_.Rh, t._wasm_pdf_set_annot_line_ending_styles = r_.Sh, t._wasm_pdf_annot_color = r_.Th, t._wasm_pdf_annot_interior_color = r_.Uh, t._wasm_pdf_set_annot_color = r_.Vh, t._wasm_pdf_set_annot_interior_color = r_.Wh, t._wasm_pdf_set_annot_default_appearance = r_.Xh, t._wasm_pdf_annot_default_appearance_font = r_.Yh, t._wasm_pdf_annot_default_appearance_size = r_.Zh, t._wasm_pdf_annot_default_appearance_color = r_._h, t._wasm_pdf_set_annot_rich_contents = r_.$h, t._wasm_pdf_set_annot_stamp_image = r_.ai, t._wasm_pdf_set_annot_appearance_from_display_list = r_.bi, t._wasm_pdf_set_annot_appearance = r_.ci, t._wasm_pdf_apply_redaction = r_.di, t._wasm_pdf_reset_form = r_.ei, t._wasm_pdf_annot_field_type = r_.fi, t._wasm_pdf_annot_field_flags = r_.gi, t._wasm_pdf_annot_field_label = r_.hi, t._wasm_pdf_annot_field_value = r_.ii, t._wasm_pdf_load_field_name = r_.ji, t._wasm_pdf_annot_text_widget_max_len = r_.ki, t._wasm_pdf_set_annot_text_field_value = r_.li, t._wasm_pdf_set_annot_choice_field_value = r_.mi, t._wasm_pdf_annot_choice_field_option_count = r_.ni, t._wasm_pdf_annot_choice_field_option = r_.oi, t._wasm_pdf_toggle_widget = r_.pi, t._wasm_pdf_is_indirect = r_.qi, t._wasm_pdf_is_bool = r_.ri, t._wasm_pdf_is_int = r_.si, t._wasm_pdf_is_real = r_.ti, t._wasm_pdf_is_number = r_.ui, t._wasm_pdf_is_name = r_.vi, t._wasm_pdf_is_string = r_.wi, t._wasm_pdf_is_array = r_.xi, t._wasm_pdf_is_dict = r_.yi, t._wasm_pdf_is_stream = r_.zi, t._wasm_pdf_to_num = r_.Ai, t._wasm_pdf_to_bool = r_.Bi, t._wasm_pdf_to_real = r_.Ci, t._wasm_pdf_to_name = r_.Di, t._wasm_pdf_to_text_string = r_.Ei, t._wasm_pdf_new_indirect = r_.Fi, t._wasm_pdf_new_array = r_.Gi, t._wasm_pdf_new_dict = r_.Hi, t._wasm_pdf_new_bool = r_.Ii, t._wasm_pdf_new_int = r_.Ji, t._wasm_pdf_new_real = r_.Ki, t._wasm_pdf_new_name = r_.Li, t._wasm_pdf_new_text_string = r_.Mi, t._wasm_pdf_new_string = r_.Ni, t._wasm_pdf_resolve_indirect = r_.Oi, t._wasm_pdf_array_len = r_.Pi, t._wasm_pdf_array_get = r_.Qi, t._wasm_pdf_dict_get = r_.Ri, t._wasm_pdf_dict_len = r_.Si, t._wasm_pdf_dict_get_key = r_.Ti, t._wasm_pdf_dict_get_val = r_.Ui, t._wasm_pdf_dict_get_inheritable = r_.Vi, t._wasm_pdf_dict_gets = r_.Wi, t._wasm_pdf_dict_gets_inheritable = r_.Xi, t._wasm_pdf_dict_put = r_.Yi, t._wasm_pdf_dict_puts = r_.Zi, t._wasm_pdf_dict_del = r_._i, t._wasm_pdf_dict_dels = r_.$i, t._wasm_pdf_array_put = r_.aj, t._wasm_pdf_array_push = r_.bj, t._wasm_pdf_array_delete = r_.cj, t._wasm_pdf_sprint_obj = r_.dj, t._wasm_pdf_load_stream = r_.ej, t._wasm_pdf_load_raw_stream = r_.fj, t._wasm_pdf_update_object = r_.gj, t._wasm_pdf_update_stream = r_.hj, t._wasm_pdf_to_string = r_.ij, t._wasm_new_stream = r_.jj, t._wasm_walk_path = r_.kj, t._wasm_walk_text = r_.lj, t._wasm_new_js_device = r_.mj, r_.nj);
  return function() {
    if (t.preInit)
      for (typeof t.preInit == "function" && (t.preInit = [t.preInit]);t.preInit.length > 0; )
        t.preInit.shift()();
  }(), function _() {
    function e() {
      t.calledRun = true, $ || (A = true, r_.w(), a(t), t.onRuntimeInitialized?.(), function() {
        if (t.postRun)
          for (typeof t.postRun == "function" && (t.postRun = [t.postRun]);t.postRun.length; )
            q(t.postRun.shift());
        I(B);
      }());
    }
    C > 0 ? S = _ : (function() {
      if (t.preRun)
        for (typeof t.preRun == "function" && (t.preRun = [t.preRun]);t.preRun.length; )
          W(t.preRun.shift());
      I(L);
    }(), C > 0 ? S = _ : t.setStatus ? (t.setStatus("Running..."), setTimeout(() => {
      setTimeout(() => t.setStatus(""), 1), e();
    }, 1)) : e());
  }(), s;
};
var mupdf_wasm_default = _;

// ../node_modules/mupdf/dist/mupdf.js
var node_fs = null;
if (typeof process !== "undefined" && process.versions && process.versions.node)
  node_fs = await import("fs");
var libmupdf = await mupdf_wasm_default(globalThis["$libmupdf_wasm_Module"]);
libmupdf._wasm_init_context();
function Malloc(size) {
  return libmupdf._wasm_malloc(size);
}
function Free(ptr) {
  libmupdf._wasm_free(ptr);
}
var Matrix = {
  identity: [1, 0, 0, 1, 0, 0],
  scale(sx, sy) {
    return [sx, 0, 0, sy, 0, 0];
  },
  translate(tx, ty) {
    return [1, 0, 0, 1, tx, ty];
  },
  rotate(d) {
    while (d < 0)
      d += 360;
    while (d >= 360)
      d -= 360;
    let s = Math.sin(d * Math.PI / 180);
    let c = Math.cos(d * Math.PI / 180);
    return [c, s, -s, c, 0, 0];
  },
  invert(m) {
    checkMatrix(m);
    let det = m[0] * m[3] - m[1] * m[2];
    if (det > -0.00000000000000000000001 && det < 0.00000000000000000000001)
      return m;
    let rdet = 1 / det;
    let inva = m[3] * rdet;
    let invb = -m[1] * rdet;
    let invc = -m[2] * rdet;
    let invd = m[0] * rdet;
    let inve = -m[4] * inva - m[5] * invc;
    let invf = -m[4] * invb - m[5] * invd;
    return [inva, invb, invc, invd, inve, invf];
  },
  concat(one, two) {
    checkMatrix(one);
    checkMatrix(two);
    return [
      one[0] * two[0] + one[1] * two[2],
      one[0] * two[1] + one[1] * two[3],
      one[2] * two[0] + one[3] * two[2],
      one[2] * two[1] + one[3] * two[3],
      one[4] * two[0] + one[5] * two[2] + two[4],
      one[4] * two[1] + one[5] * two[3] + two[5]
    ];
  }
};
var _wasm_int = Malloc(4);
var _wasm_point = Malloc(24) >> 2;
var _wasm_rect = Malloc(32) >> 2;
var _wasm_matrix = Malloc(24) >> 2;
var _wasm_color = Malloc(16) >> 2;
var _wasm_quad = Malloc(32) >> 2;
var _wasm_string = [0, 0];
function checkType(value, type) {
  if (typeof type === "string" && typeof value !== type)
    throw new TypeError("expected " + type);
  if (typeof type === "function" && !(value instanceof type))
    throw new TypeError("expected " + type.name);
}
function checkPoint(value) {
  if (!Array.isArray(value) || value.length !== 2)
    throw new TypeError("expected point");
}
function checkRect(value) {
  if (!Array.isArray(value) || value.length !== 4)
    throw new TypeError("expected rectangle");
}
function checkMatrix(value) {
  if (!Array.isArray(value) || value.length !== 6)
    throw new TypeError("expected matrix");
}
function checkQuad(value) {
  if (!Array.isArray(value) || value.length !== 8)
    throw new TypeError("expected quad");
}
function checkColor(value) {
  if (!Array.isArray(value) || value.length !== 1 && value.length !== 3 && value.length !== 4)
    throw new TypeError("expected color array");
}
function checkAnnotColor(value) {
  if (!Array.isArray(value) || value.length !== 0 && value.length !== 1 && value.length !== 3 && value.length !== 4)
    throw new TypeError("expected color array");
}
function BUFFER(input) {
  if (input instanceof Buffer2)
    return input.pointer;
  if (input instanceof ArrayBuffer || input instanceof Uint8Array)
    return new Buffer2(input).pointer;
  if (typeof input === "string")
    return new Buffer2(input).pointer;
  throw new TypeError("expected buffer");
}
function ENUM(value, list) {
  if (typeof value === "number") {
    if (value >= 0 && value < list.length)
      return value;
  }
  if (typeof value === "string") {
    let idx = list.indexOf(value);
    if (idx >= 0)
      return idx;
  }
  throw new TypeError(`invalid enum value ("${value}"; expected ${list.join(", ")})`);
}
function allocateUTF8(str) {
  var size = libmupdf.lengthBytesUTF8(str) + 1;
  var pointer = Malloc(size);
  libmupdf.stringToUTF8(str, pointer, size);
  return pointer;
}
function STRING_N(s, i) {
  if (_wasm_string[i]) {
    Free(_wasm_string[i]);
    _wasm_string[i] = 0;
  }
  return _wasm_string[i] = allocateUTF8(s);
}
function STRING(s) {
  return STRING_N(s, 0);
}
function STRING2(s) {
  return STRING_N(s, 1);
}
function STRING_OPT(s) {
  return typeof s === "string" ? STRING_N(s, 0) : 0;
}
function STRING2_OPT(s) {
  return typeof s === "string" ? STRING_N(s, 1) : 0;
}
function POINT(p) {
  libmupdf.HEAPF32[_wasm_point + 0] = p[0];
  libmupdf.HEAPF32[_wasm_point + 1] = p[1];
  return _wasm_point << 2;
}
function POINT2(p) {
  libmupdf.HEAPF32[_wasm_point + 2] = p[0];
  libmupdf.HEAPF32[_wasm_point + 3] = p[1];
  return _wasm_point + 2 << 2;
}
function POINT3(p) {
  libmupdf.HEAPF32[_wasm_point + 4] = p[0];
  libmupdf.HEAPF32[_wasm_point + 5] = p[1];
  return _wasm_point + 4 << 2;
}
function RECT(r) {
  libmupdf.HEAPF32[_wasm_rect + 0] = r[0];
  libmupdf.HEAPF32[_wasm_rect + 1] = r[1];
  libmupdf.HEAPF32[_wasm_rect + 2] = r[2];
  libmupdf.HEAPF32[_wasm_rect + 3] = r[3];
  return _wasm_rect << 2;
}
function RECT2(r) {
  libmupdf.HEAPF32[_wasm_rect + 4] = r[0];
  libmupdf.HEAPF32[_wasm_rect + 5] = r[1];
  libmupdf.HEAPF32[_wasm_rect + 6] = r[2];
  libmupdf.HEAPF32[_wasm_rect + 7] = r[3];
  return _wasm_rect + 4 << 2;
}
function MATRIX(m) {
  libmupdf.HEAPF32[_wasm_matrix + 0] = m[0];
  libmupdf.HEAPF32[_wasm_matrix + 1] = m[1];
  libmupdf.HEAPF32[_wasm_matrix + 2] = m[2];
  libmupdf.HEAPF32[_wasm_matrix + 3] = m[3];
  libmupdf.HEAPF32[_wasm_matrix + 4] = m[4];
  libmupdf.HEAPF32[_wasm_matrix + 5] = m[5];
  return _wasm_matrix << 2;
}
function QUAD(q) {
  libmupdf.HEAPF32[_wasm_quad + 0] = q[0];
  libmupdf.HEAPF32[_wasm_quad + 1] = q[1];
  libmupdf.HEAPF32[_wasm_quad + 2] = q[2];
  libmupdf.HEAPF32[_wasm_quad + 3] = q[3];
  libmupdf.HEAPF32[_wasm_quad + 4] = q[4];
  libmupdf.HEAPF32[_wasm_quad + 5] = q[5];
  libmupdf.HEAPF32[_wasm_quad + 6] = q[6];
  libmupdf.HEAPF32[_wasm_quad + 7] = q[7];
  return _wasm_quad << 2;
}
function COLOR(c) {
  if (typeof c !== "undefined") {
    switch (c.length) {
      case 0:
        break;
      case 1:
        libmupdf.HEAPF32[_wasm_color + 0] = c[0];
        break;
      case 3:
        libmupdf.HEAPF32[_wasm_color + 0] = c[0];
        libmupdf.HEAPF32[_wasm_color + 1] = c[1];
        libmupdf.HEAPF32[_wasm_color + 2] = c[2];
        break;
      case 4:
        libmupdf.HEAPF32[_wasm_color + 0] = c[0];
        libmupdf.HEAPF32[_wasm_color + 1] = c[1];
        libmupdf.HEAPF32[_wasm_color + 2] = c[2];
        libmupdf.HEAPF32[_wasm_color + 3] = c[3];
        break;
    }
  }
  return _wasm_color << 2;
}
function fromColor(n) {
  if (n === 1)
    return [
      libmupdf.HEAPF32[_wasm_color]
    ];
  if (n === 3)
    return [
      libmupdf.HEAPF32[_wasm_color + 0],
      libmupdf.HEAPF32[_wasm_color + 1],
      libmupdf.HEAPF32[_wasm_color + 2]
    ];
  if (n === 4)
    return [
      libmupdf.HEAPF32[_wasm_color + 0],
      libmupdf.HEAPF32[_wasm_color + 1],
      libmupdf.HEAPF32[_wasm_color + 2],
      libmupdf.HEAPF32[_wasm_color + 3]
    ];
  throw new TypeError("invalid number of components for Color: " + n);
}
function fromAnnotColor(n) {
  if (n === 0)
    return [];
  return fromColor(n);
}
function fromColorArray(n, ptr) {
  let addr = ptr >> 2;
  let color = [];
  for (let i = 0;i < n; ++i)
    color.push(libmupdf.HEAPF32[addr + i]);
  return color;
}
function fromStringOrNull(ptr) {
  if (ptr === 0)
    return null;
  return libmupdf.UTF8ToString(ptr);
}
function fromString(ptr) {
  return libmupdf.UTF8ToString(ptr);
}
function fromStringFree(ptr) {
  let str = libmupdf.UTF8ToString(ptr);
  Free(ptr);
  return str;
}
function fromPoint(ptr) {
  let addr = ptr >> 2;
  return [
    libmupdf.HEAPF32[addr + 0],
    libmupdf.HEAPF32[addr + 1]
  ];
}
function fromRect(ptr) {
  let addr = ptr >> 2;
  return [
    libmupdf.HEAPF32[addr + 0],
    libmupdf.HEAPF32[addr + 1],
    libmupdf.HEAPF32[addr + 2],
    libmupdf.HEAPF32[addr + 3]
  ];
}
function fromMatrix(ptr) {
  let addr = ptr >> 2;
  return [
    libmupdf.HEAPF32[addr + 0],
    libmupdf.HEAPF32[addr + 1],
    libmupdf.HEAPF32[addr + 2],
    libmupdf.HEAPF32[addr + 3],
    libmupdf.HEAPF32[addr + 4],
    libmupdf.HEAPF32[addr + 5]
  ];
}
function fromQuad(ptr) {
  let addr = ptr >> 2;
  return [
    libmupdf.HEAPF32[addr + 0],
    libmupdf.HEAPF32[addr + 1],
    libmupdf.HEAPF32[addr + 2],
    libmupdf.HEAPF32[addr + 3],
    libmupdf.HEAPF32[addr + 4],
    libmupdf.HEAPF32[addr + 5],
    libmupdf.HEAPF32[addr + 6],
    libmupdf.HEAPF32[addr + 7]
  ];
}
function fromBuffer(ptr) {
  let data = libmupdf._wasm_buffer_get_data(ptr);
  let size = libmupdf._wasm_buffer_get_len(ptr);
  return libmupdf.HEAPU8.slice(data, data + size);
}
function colorFromNumber(argb) {
  var r = argb >> 16 & 255;
  var g = argb >> 8 & 255;
  var b = argb & 255;
  return [r / 255, g / 255, b / 255];
}
function runSearch(searchFun, searchThis, needle, max_hits = 500) {
  checkType(needle, "string");
  let hits = 0;
  let marks = 0;
  try {
    hits = Malloc(32 * max_hits);
    marks = Malloc(4 * max_hits);
    let n = searchFun(searchThis, STRING(needle), marks, hits, max_hits);
    let outer = [];
    if (n > 0) {
      let inner = [];
      for (let i = 0;i < n; ++i) {
        let mark = libmupdf.HEAP32[(marks >> 2) + i];
        let quad = fromQuad(hits + i * 32);
        if (i > 0 && mark) {
          outer.push(inner);
          inner = [];
        }
        inner.push(quad);
      }
      outer.push(inner);
    }
    return outer;
  } finally {
    Free(marks);
    Free(hits);
  }
}

class Userdata {
  constructor(pointer) {
    if (typeof pointer !== "number")
      throw new Error("invalid pointer: " + typeof pointer);
    if (pointer !== 0) {
      let ctor = this.constructor;
      if (!ctor._finalizer)
        ctor._finalizer = new FinalizationRegistry(ctor._drop);
      ctor._finalizer.register(this, pointer, this);
    }
    this.pointer = pointer;
  }
  destroy() {
    if (this.pointer !== 0) {
      let ctor = this.constructor;
      ctor._finalizer.unregister(this);
      ctor._drop(this.pointer);
    }
    this.pointer = 0;
  }
  [Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
  toString() {
    return `[${this.constructor.name} ${this.pointer}]`;
  }
  valueOf() {
    throw new Error("cannot convert Userdata to Javascript value");
  }
}

class Buffer2 extends Userdata {
  constructor(arg) {
    if (typeof arg === "undefined")
      super(libmupdf._wasm_new_buffer(1024));
    else if (typeof arg === "number")
      super(arg);
    else if (typeof arg === "string") {
      let data_len = libmupdf.lengthBytesUTF8(arg);
      let data_ptr = Malloc(data_len + 1);
      libmupdf.stringToUTF8(arg, data_ptr, data_len + 1);
      super(libmupdf._wasm_new_buffer_from_data(data_ptr, data_len));
    } else if (arg instanceof ArrayBuffer || arg instanceof Uint8Array) {
      let data_len = arg.byteLength;
      let data_ptr = Malloc(data_len);
      libmupdf.HEAPU8.set(new Uint8Array(arg), data_ptr);
      super(libmupdf._wasm_new_buffer_from_data(data_ptr, data_len));
    }
  }
  get length() {
    return this.getLength();
  }
  set length(_) {
    throw new TypeError("buffer length is read-only");
  }
  getLength() {
    return libmupdf._wasm_buffer_get_len(this.pointer);
  }
  readByte(at) {
    let data = libmupdf._wasm_buffer_get_data(this.pointer);
    return libmupdf.HEAPU8[data + at];
  }
  write(s) {
    libmupdf._wasm_append_string(this.pointer, STRING(s));
  }
  writeByte(b) {
    libmupdf._wasm_append_byte(this.pointer, b);
  }
  writeLine(s) {
    this.write(s);
    this.writeByte(10);
  }
  writeBuffer(other) {
    libmupdf._wasm_append_buffer(this.pointer, BUFFER(other));
  }
  asUint8Array() {
    let data = libmupdf._wasm_buffer_get_data(this.pointer);
    let size = libmupdf._wasm_buffer_get_len(this.pointer);
    return libmupdf.HEAPU8.subarray(data, data + size);
  }
  slice(start, end) {
    if (typeof end === "undefined")
      end = this.getLength();
    return new Buffer2(libmupdf._wasm_slice_buffer(this.pointer, start, end));
  }
  asString() {
    return fromString(libmupdf._wasm_string_from_buffer(this.pointer));
  }
  save(filename) {
    if (node_fs)
      node_fs.writeFileSync(filename, this.asUint8Array());
    else
      throw new Error("missing 'fs' module");
  }
}
Buffer2._drop = libmupdf._wasm_drop_buffer;

class ColorSpace extends Userdata {
  constructor(from, name) {
    if (typeof from === "number") {
      super(from);
    } else {
      if (typeof from === "string") {
        if (node_fs)
          from = node_fs.readFileSync(from);
        else
          throw new Error("missing 'fs' module");
      }
      super(libmupdf._wasm_new_icc_colorspace(STRING_OPT(name), BUFFER(from)));
    }
  }
  getName() {
    return fromString(libmupdf._wasm_colorspace_get_name(this.pointer));
  }
  getType() {
    return ColorSpace.COLORSPACE_TYPES[libmupdf._wasm_colorspace_get_type(this.pointer)] || "None";
  }
  getNumberOfComponents() {
    return libmupdf._wasm_colorspace_get_n(this.pointer);
  }
  isGray() {
    return this.getType() === "Gray";
  }
  isRGB() {
    return this.getType() === "RGB";
  }
  isCMYK() {
    return this.getType() === "CMYK";
  }
  isIndexed() {
    return this.getType() === "Indexed";
  }
  isLab() {
    return this.getType() === "Lab";
  }
  isDeviceN() {
    return this.getType() === "Separation";
  }
  isSubtractive() {
    return this.getType() === "CMYK" || this.getType() === "Separation";
  }
  toString() {
    return "[ColorSpace " + this.getName() + "]";
  }
}
ColorSpace._drop = libmupdf._wasm_drop_colorspace;
ColorSpace.COLORSPACE_TYPES = [
  "None",
  "Gray",
  "RGB",
  "BGR",
  "CMYK",
  "Lab",
  "Indexed",
  "Separation"
];
ColorSpace.DeviceGray = new ColorSpace(libmupdf._wasm_device_gray());
ColorSpace.DeviceRGB = new ColorSpace(libmupdf._wasm_device_rgb());
ColorSpace.DeviceBGR = new ColorSpace(libmupdf._wasm_device_bgr());
ColorSpace.DeviceCMYK = new ColorSpace(libmupdf._wasm_device_cmyk());
ColorSpace.Lab = new ColorSpace(libmupdf._wasm_device_lab());

class Font extends Userdata {
  constructor(name_or_pointer, data, subfont = 0) {
    let pointer = 0;
    if (typeof name_or_pointer === "number") {
      pointer = libmupdf._wasm_keep_font(name_or_pointer);
    } else {
      if (typeof data === "string") {
        if (node_fs)
          data = node_fs.readFileSync(data);
        else
          throw new Error("missing 'fs' module");
      }
      if (data)
        pointer = libmupdf._wasm_new_font_from_buffer(STRING(name_or_pointer), BUFFER(data), subfont);
      else if (name_or_pointer === "zh-Hant")
        pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_CNS);
      else if (name_or_pointer === "zh-Hans")
        pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_GB);
      else if (name_or_pointer === "ja")
        pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_JAPAN);
      else if (name_or_pointer === "ko")
        pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_KOREA);
      else
        pointer = libmupdf._wasm_new_base14_font(STRING(name_or_pointer));
    }
    super(pointer);
  }
  getName() {
    return fromString(libmupdf._wasm_font_get_name(this.pointer));
  }
  encodeCharacter(uni) {
    if (typeof uni === "string")
      uni = uni.charCodeAt(0);
    return libmupdf._wasm_encode_character(this.pointer, uni);
  }
  advanceGlyph(gid, wmode = 0) {
    return libmupdf._wasm_advance_glyph(this.pointer, gid, wmode);
  }
  isMono() {
    return !!libmupdf._wasm_font_is_monospaced(this.pointer);
  }
  isSerif() {
    return !!libmupdf._wasm_font_is_serif(this.pointer);
  }
  isBold() {
    return !!libmupdf._wasm_font_is_bold(this.pointer);
  }
  isItalic() {
    return !!libmupdf._wasm_font_is_italic(this.pointer);
  }
}
Font._drop = libmupdf._wasm_drop_font;
Font.SIMPLE_ENCODING = [
  "Latin",
  "Greek",
  "Cyrillic"
];
Font.ADOBE_CNS = 0;
Font.ADOBE_GB = 1;
Font.ADOBE_JAPAN = 2;
Font.ADOBE_KOREA = 3;
Font.CJK_ORDERING_BY_LANG = {
  "Adobe-CNS1": 0,
  "Adobe-GB1": 1,
  "Adobe-Japan1": 2,
  "Adobe-Korea1": 3,
  "zh-Hant": 0,
  "zh-TW": 0,
  "zh-HK": 0,
  "zh-Hans": 1,
  "zh-CN": 1,
  ja: 2,
  ko: 3
};

class Image extends Userdata {
  constructor(data, mask) {
    let pointer = 0;
    if (typeof data === "number") {
      pointer = libmupdf._wasm_keep_image(data);
    } else if (data instanceof Pixmap) {
      pointer = libmupdf._wasm_new_image_from_pixmap(data.pointer, mask ? mask.pointer : 0);
    } else {
      if (typeof data === "string") {
        if (node_fs)
          data = node_fs.readFileSync(data);
        else
          throw new Error("missing 'fs' module");
      }
      pointer = libmupdf._wasm_new_image_from_buffer(BUFFER(data));
    }
    super(pointer);
  }
  getWidth() {
    return libmupdf._wasm_image_get_w(this.pointer);
  }
  getHeight() {
    return libmupdf._wasm_image_get_h(this.pointer);
  }
  getNumberOfComponents() {
    return libmupdf._wasm_image_get_n(this.pointer);
  }
  getBitsPerComponent() {
    return libmupdf._wasm_image_get_bpc(this.pointer);
  }
  getXResolution() {
    return libmupdf._wasm_image_get_xres(this.pointer);
  }
  getYResolution() {
    return libmupdf._wasm_image_get_yres(this.pointer);
  }
  getImageMask() {
    return !!libmupdf._wasm_image_get_imagemask(this.pointer);
  }
  getColorSpace() {
    let cs = libmupdf._wasm_image_get_colorspace(this.pointer);
    if (cs)
      return new ColorSpace(libmupdf._wasm_keep_colorspace(cs));
    return null;
  }
  getMask() {
    let mask = libmupdf._wasm_image_get_mask(this.pointer);
    if (mask)
      return new Image(libmupdf._wasm_keep_image(mask));
    return null;
  }
  toPixmap() {
    return new Pixmap(libmupdf._wasm_get_pixmap_from_image(this.pointer));
  }
}
Image._drop = libmupdf._wasm_drop_image;

class StrokeState extends Userdata {
  constructor(data) {
    if (typeof data === "number") {
      super(data);
      return this;
    }
    super(libmupdf._wasm_new_stroke_state(data?.dashes?.length ?? 0));
    let lineCap = ENUM(data.lineCap, StrokeState.LINE_CAP);
    let lineJoin = ENUM(data.lineJoin, StrokeState.LINE_JOIN);
    libmupdf._wasm_stroke_state_set_start_cap(this.pointer, lineCap);
    libmupdf._wasm_stroke_state_set_dash_cap(this.pointer, lineCap);
    libmupdf._wasm_stroke_state_set_end_cap(this.pointer, lineCap);
    libmupdf._wasm_stroke_state_set_linejoin(this.pointer, lineJoin);
    libmupdf._wasm_stroke_state_set_linewidth(this.pointer, data.lineWidth);
    libmupdf._wasm_stroke_state_set_miterlimit(this.pointer, data.miterLimit);
    libmupdf._wasm_stroke_state_set_dash_phase(this.pointer, data.dashPhase ?? 0);
    if (data.dashes) {
      for (let i = 0;i < data.dashes.length; ++i)
        libmupdf._wasm_stroke_state_set_dash_item(this.pointer, i, data.dashes[i] ?? 0);
    }
  }
  getLineCap() {
    return libmupdf._wasm_stroke_state_get_start_cap(this.pointer);
  }
  getLineJoin() {
    return libmupdf._wasm_stroke_state_get_linejoin(this.pointer);
  }
  getLineWidth() {
    return libmupdf._wasm_stroke_state_get_linewidth(this.pointer);
  }
  getMiterLimit() {
    return libmupdf._wasm_stroke_state_get_miterlimit(this.pointer);
  }
  getDashPhase() {
    return libmupdf._wasm_stroke_state_get_dash_phase(this.pointer);
  }
  getDashes() {
    var n = libmupdf._wasm_stroke_state_get_dash_len(this.pointer);
    if (n > 0) {
      var out = [];
      for (let i = 0;i < n; ++i)
        out[i] = libmupdf._wasm_stroke_state_get_dash_item(this.pointer, i);
      return out;
    }
    return null;
  }
}
StrokeState._drop = libmupdf._wasm_drop_stroke_state;
StrokeState.LINE_CAP = [
  "Butt",
  "Round",
  "Square",
  "Triangle"
];
StrokeState.LINE_JOIN = [
  "Miter",
  "Round",
  "Bevel",
  "MiterXPS"
];

class Path extends Userdata {
  constructor(pointer) {
    if (typeof pointer === "number")
      super(pointer);
    else
      super(libmupdf._wasm_new_path());
  }
  getBounds(strokeState, transform) {
    if (strokeState !== null)
      checkType(strokeState, StrokeState);
    checkMatrix(transform);
    return fromRect(libmupdf._wasm_bound_path(this.pointer, strokeState?.pointer, MATRIX(transform)));
  }
  moveTo(x, y) {
    checkType(x, "number");
    checkType(y, "number");
    libmupdf._wasm_moveto(this.pointer, x, y);
  }
  lineTo(x, y) {
    checkType(x, "number");
    checkType(y, "number");
    libmupdf._wasm_lineto(this.pointer, x, y);
  }
  curveTo(x1, y1, x2, y2, x3, y3) {
    checkType(x1, "number");
    checkType(y1, "number");
    checkType(x2, "number");
    checkType(y2, "number");
    checkType(x3, "number");
    checkType(y3, "number");
    libmupdf._wasm_curveto(this.pointer, x1, y1, x2, y2, x3, y3);
  }
  curveToV(cx, cy, ex, ey) {
    checkType(cx, "number");
    checkType(cy, "number");
    checkType(ex, "number");
    checkType(ey, "number");
    libmupdf._wasm_curvetov(this.pointer, cx, cy, ex, ey);
  }
  curveToY(cx, cy, ex, ey) {
    checkType(cx, "number");
    checkType(cy, "number");
    checkType(ex, "number");
    checkType(ey, "number");
    libmupdf._wasm_curvetoy(this.pointer, cx, cy, ex, ey);
  }
  closePath() {
    libmupdf._wasm_closepath(this.pointer);
  }
  rect(x1, y1, x2, y2) {
    checkType(x1, "number");
    checkType(y1, "number");
    checkType(x2, "number");
    checkType(y2, "number");
    libmupdf._wasm_rectto(this.pointer, x1, y1, x2, y2);
  }
  transform(matrix) {
    checkMatrix(matrix);
    libmupdf._wasm_transform_path(this.pointer, MATRIX(matrix));
  }
  walk(walker) {
    let id = $libmupdf_path_id++;
    $libmupdf_path_table.set(id, walker);
    libmupdf._wasm_walk_path(this.pointer, id);
    $libmupdf_path_table.delete(id);
  }
}
Path._drop = libmupdf._wasm_drop_path;

class Text extends Userdata {
  constructor(pointer) {
    if (typeof pointer === "number")
      super(pointer);
    else
      super(libmupdf._wasm_new_text());
  }
  getBounds(strokeState, transform) {
    if (strokeState !== null)
      checkType(strokeState, StrokeState);
    checkMatrix(transform);
    return fromRect(libmupdf._wasm_bound_text(this.pointer, strokeState?.pointer, MATRIX(transform)));
  }
  showGlyph(font, trm, gid, uni, wmode = 0) {
    checkType(font, Font);
    checkMatrix(trm);
    checkType(gid, "number");
    checkType(uni, "number");
    libmupdf._wasm_show_glyph(this.pointer, font.pointer, MATRIX(trm), gid, uni, wmode);
  }
  showString(font, trm, str, wmode = 0) {
    checkType(font, Font);
    checkMatrix(trm);
    checkType(str, "string");
    return fromMatrix(libmupdf._wasm_show_string(this.pointer, font.pointer, MATRIX(trm), STRING(str), wmode));
  }
  walk(walker) {
    let id = $libmupdf_text_id++;
    $libmupdf_text_table.set(id, walker);
    libmupdf._wasm_walk_text(this.pointer, id);
    $libmupdf_text_table.delete(id);
  }
}
Text._drop = libmupdf._wasm_drop_text;

class DisplayList extends Userdata {
  constructor(arg1) {
    let pointer = 0;
    if (typeof arg1 === "number") {
      pointer = arg1;
    } else {
      checkRect(arg1);
      pointer = libmupdf._wasm_new_display_list(RECT(arg1));
    }
    super(pointer);
  }
  getBounds() {
    return fromRect(libmupdf._wasm_bound_display_list(this.pointer));
  }
  toPixmap(matrix, colorspace, alpha = false) {
    checkMatrix(matrix);
    checkType(colorspace, ColorSpace);
    return new Pixmap(libmupdf._wasm_new_pixmap_from_display_list(this.pointer, MATRIX(matrix), colorspace.pointer, alpha));
  }
  toStructuredText(options = "") {
    checkType(options, "string");
    return new StructuredText(libmupdf._wasm_new_stext_page_from_display_list(this.pointer, STRING(options)));
  }
  run(device, matrix) {
    checkType(device, Device);
    checkMatrix(matrix);
    libmupdf._wasm_run_display_list(this.pointer, device.pointer, MATRIX(matrix));
  }
  search(needle, max_hits = 500) {
    return runSearch(libmupdf._wasm_search_display_list, this.pointer, needle, max_hits);
  }
}
DisplayList._drop = libmupdf._wasm_drop_display_list;

class Pixmap extends Userdata {
  constructor(arg1, bbox, alpha = false) {
    if (typeof arg1 === "number") {
      super(arg1);
    }
    if (arg1 instanceof ColorSpace) {
      checkRect(bbox);
      super(libmupdf._wasm_new_pixmap_with_bbox(arg1.pointer, RECT(bbox), alpha));
    }
    if (arg1 === null) {
      checkRect(bbox);
      super(libmupdf._wasm_new_pixmap_with_bbox(0, RECT(bbox), alpha));
    }
  }
  getBounds() {
    let x = libmupdf._wasm_pixmap_get_x(this.pointer);
    let y = libmupdf._wasm_pixmap_get_y(this.pointer);
    let w = libmupdf._wasm_pixmap_get_w(this.pointer);
    let h = libmupdf._wasm_pixmap_get_h(this.pointer);
    return [x, y, x + w, y + h];
  }
  clear(value) {
    if (typeof value === "undefined")
      libmupdf._wasm_clear_pixmap(this.pointer);
    else
      libmupdf._wasm_clear_pixmap_with_value(this.pointer, value);
  }
  getWidth() {
    return libmupdf._wasm_pixmap_get_w(this.pointer);
  }
  getHeight() {
    return libmupdf._wasm_pixmap_get_h(this.pointer);
  }
  getX() {
    return libmupdf._wasm_pixmap_get_x(this.pointer);
  }
  getY() {
    return libmupdf._wasm_pixmap_get_y(this.pointer);
  }
  getStride() {
    return libmupdf._wasm_pixmap_get_stride(this.pointer);
  }
  getNumberOfComponents() {
    return libmupdf._wasm_pixmap_get_n(this.pointer);
  }
  getAlpha() {
    return libmupdf._wasm_pixmap_get_alpha(this.pointer);
  }
  getXResolution() {
    return libmupdf._wasm_pixmap_get_xres(this.pointer);
  }
  getYResolution() {
    return libmupdf._wasm_pixmap_get_yres(this.pointer);
  }
  setResolution(x, y) {
    libmupdf._wasm_pixmap_set_xres(this.pointer, x);
    libmupdf._wasm_pixmap_set_yres(this.pointer, y);
  }
  getColorSpace() {
    let cs = libmupdf._wasm_pixmap_get_colorspace(this.pointer);
    if (cs)
      return new ColorSpace(libmupdf._wasm_keep_colorspace(cs));
    return null;
  }
  getPixels() {
    let s = libmupdf._wasm_pixmap_get_stride(this.pointer);
    let h = libmupdf._wasm_pixmap_get_h(this.pointer);
    let p = libmupdf._wasm_pixmap_get_samples(this.pointer);
    return new Uint8ClampedArray(libmupdf.HEAPU8.buffer, p, s * h);
  }
  asPNG() {
    let buf = libmupdf._wasm_new_buffer_from_pixmap_as_png(this.pointer);
    try {
      return fromBuffer(buf);
    } finally {
      libmupdf._wasm_drop_buffer(buf);
    }
  }
  asPSD() {
    let buf = libmupdf._wasm_new_buffer_from_pixmap_as_psd(this.pointer);
    try {
      return fromBuffer(buf);
    } finally {
      libmupdf._wasm_drop_buffer(buf);
    }
  }
  asPAM() {
    let buf = libmupdf._wasm_new_buffer_from_pixmap_as_pam(this.pointer);
    try {
      return fromBuffer(buf);
    } finally {
      libmupdf._wasm_drop_buffer(buf);
    }
  }
  asJPEG(quality, invert_cmyk = false) {
    let buf = libmupdf._wasm_new_buffer_from_pixmap_as_jpeg(this.pointer, quality, invert_cmyk);
    try {
      return fromBuffer(buf);
    } finally {
      libmupdf._wasm_drop_buffer(buf);
    }
  }
  invert() {
    libmupdf._wasm_invert_pixmap(this.pointer);
  }
  invertLuminance() {
    libmupdf._wasm_invert_pixmap_luminance(this.pointer);
  }
  gamma(p) {
    libmupdf._wasm_gamma_pixmap(this.pointer, p);
  }
  tint(black, white) {
    let black_hex = 0;
    let white_hex = 16777215;
    if (typeof black === "number")
      black_hex = black;
    else if (black instanceof Array && black.length === 3)
      black_hex = black[0] * 255 << 16 | black[1] * 255 << 8 | black[2] * 255;
    if (typeof white === "number")
      white_hex = white;
    else if (white instanceof Array && white.length === 3)
      white = white[0] * 255 << 16 | white[1] * 255 << 8 | white[2] * 255;
    libmupdf._wasm_tint_pixmap(this.pointer, black_hex, white_hex);
  }
  convertToColorSpace(colorspace, keepAlpha = false) {
    checkType(colorspace, ColorSpace);
    checkType(keepAlpha, "boolean");
    return new Pixmap(libmupdf._wasm_convert_pixmap(this.pointer, colorspace.pointer, keepAlpha));
  }
  warp(points, width, height) {
    let quad = points.flat();
    checkQuad(quad);
    checkType(width, "number");
    checkType(height, "number");
    return new Pixmap(libmupdf._wasm_warp_pixmap(this.pointer, QUAD(quad), width, height));
  }
}
Pixmap._drop = libmupdf._wasm_drop_pixmap;

class Shade extends Userdata {
  getBounds() {
    return fromRect(libmupdf._wasm_bound_shade(this.pointer));
  }
}
Shade._drop = libmupdf._wasm_drop_shade;

class StructuredText extends Userdata {
  walk(walker) {
    let block = libmupdf._wasm_stext_page_get_first_block(this.pointer);
    while (block) {
      let block_type = libmupdf._wasm_stext_block_get_type(block);
      let block_bbox = fromRect(libmupdf._wasm_stext_block_get_bbox(block));
      if (block_type === 1) {
        if (walker.onImageBlock) {
          let matrix = fromMatrix(libmupdf._wasm_stext_block_get_transform(block));
          let image = new Image(libmupdf._wasm_stext_block_get_image(block));
          walker.onImageBlock(block_bbox, matrix, image);
        }
      } else {
        if (walker.beginTextBlock)
          walker.beginTextBlock(block_bbox);
        let line = libmupdf._wasm_stext_block_get_first_line(block);
        while (line) {
          let line_bbox = fromRect(libmupdf._wasm_stext_line_get_bbox(line));
          let line_wmode = libmupdf._wasm_stext_line_get_wmode(line);
          let line_dir = fromPoint(libmupdf._wasm_stext_line_get_dir(line));
          if (walker.beginLine)
            walker.beginLine(line_bbox, line_wmode, line_dir);
          if (walker.onChar) {
            let ch = libmupdf._wasm_stext_line_get_first_char(line);
            while (ch) {
              let ch_rune = String.fromCharCode(libmupdf._wasm_stext_char_get_c(ch));
              let ch_origin = fromPoint(libmupdf._wasm_stext_char_get_origin(ch));
              let ch_font = new Font(libmupdf._wasm_stext_char_get_font(ch));
              let ch_size = libmupdf._wasm_stext_char_get_size(ch);
              let ch_quad = fromQuad(libmupdf._wasm_stext_char_get_quad(ch));
              let ch_color = colorFromNumber(libmupdf._wasm_stext_char_get_argb(ch));
              walker.onChar(ch_rune, ch_origin, ch_font, ch_size, ch_quad, ch_color);
              ch = libmupdf._wasm_stext_char_get_next(ch);
            }
          }
          if (walker.endLine)
            walker.endLine();
          line = libmupdf._wasm_stext_line_get_next(line);
        }
        if (walker.endTextBlock)
          walker.endTextBlock();
      }
      block = libmupdf._wasm_stext_block_get_next(block);
    }
  }
  asJSON(scale = 1) {
    return fromStringFree(libmupdf._wasm_print_stext_page_as_json(this.pointer, scale));
  }
  asHTML(id) {
    return fromStringFree(libmupdf._wasm_print_stext_page_as_html(this.pointer, id));
  }
  asText() {
    return fromStringFree(libmupdf._wasm_print_stext_page_as_text(this.pointer));
  }
  snap(p, q, mode) {
    let mm = ENUM(mode, StructuredText.SELECT_MODE);
    return fromQuad(libmupdf._wasm_snap_selection(this.pointer, POINT(p), POINT2(q), mm));
  }
  copy(p, q) {
    return fromStringFree(libmupdf._wasm_copy_selection(this.pointer, POINT(p), POINT2(q)));
  }
  highlight(p, q, max_hits = 100) {
    let hits = 0;
    let result = [];
    try {
      hits = Malloc(32 * max_hits);
      let n = libmupdf._wasm_highlight_selection(this.pointer, POINT(p), POINT2(q), hits, max_hits);
      for (let i = 0;i < n; ++i)
        result.push(fromQuad(hits + i * 32));
    } finally {
      Free(hits);
    }
    return result;
  }
  search(needle, max_hits = 500) {
    return runSearch(libmupdf._wasm_search_stext_page, this.pointer, needle, max_hits);
  }
}
StructuredText._drop = libmupdf._wasm_drop_stext_page;
StructuredText.SELECT_MODE = [
  "chars",
  "words",
  "lines"
];
StructuredText.SELECT_CHARS = "chars";
StructuredText.SELECT_WORDS = "words";
StructuredText.SELECT_LINES = "lines";

class Device extends Userdata {
  constructor(pointer_or_callbacks) {
    if (typeof pointer_or_callbacks === "number")
      super(pointer_or_callbacks);
    else {
      let id = $libmupdf_device_id++;
      $libmupdf_device_table.set(id, pointer_or_callbacks);
      super(libmupdf._wasm_new_js_device(id));
    }
  }
  fillPath(path, evenOdd, ctm, colorspace, color, alpha) {
    checkType(path, Path);
    checkMatrix(ctm);
    checkType(colorspace, ColorSpace);
    checkColor(color);
    libmupdf._wasm_fill_path(this.pointer, path.pointer, evenOdd, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
  }
  strokePath(path, stroke, ctm, colorspace, color, alpha) {
    checkType(path, Path);
    checkType(stroke, StrokeState);
    checkMatrix(ctm);
    checkType(colorspace, ColorSpace);
    checkColor(color);
    libmupdf._wasm_stroke_path(this.pointer, path.pointer, stroke.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
  }
  clipPath(path, evenOdd, ctm) {
    checkType(path, Path);
    checkMatrix(ctm);
    libmupdf._wasm_clip_path(this.pointer, path.pointer, evenOdd, MATRIX(ctm));
  }
  clipStrokePath(path, stroke, ctm) {
    checkType(path, Path);
    checkType(stroke, StrokeState);
    checkMatrix(ctm);
    libmupdf._wasm_clip_stroke_path(this.pointer, path.pointer, stroke.pointer, MATRIX(ctm));
  }
  fillText(text, ctm, colorspace, color, alpha) {
    checkType(text, Text);
    checkMatrix(ctm);
    checkType(colorspace, ColorSpace);
    checkColor(color);
    libmupdf._wasm_fill_text(this.pointer, text.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
  }
  strokeText(text, stroke, ctm, colorspace, color, alpha) {
    checkType(text, Text);
    checkType(stroke, StrokeState);
    checkMatrix(ctm);
    checkType(colorspace, ColorSpace);
    checkColor(color);
    libmupdf._wasm_stroke_text(this.pointer, text.pointer, stroke.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
  }
  clipText(text, ctm) {
    checkType(text, Text);
    checkMatrix(ctm);
    libmupdf._wasm_clip_text(this.pointer, text.pointer, MATRIX(ctm));
  }
  clipStrokeText(text, stroke, ctm) {
    checkType(text, Text);
    checkType(stroke, StrokeState);
    checkMatrix(ctm);
    libmupdf._wasm_clip_stroke_text(this.pointer, text.pointer, stroke.pointer, MATRIX(ctm));
  }
  ignoreText(text, ctm) {
    checkType(text, Text);
    checkMatrix(ctm);
    libmupdf._wasm_ignore_text(this.pointer, text.pointer, MATRIX(ctm));
  }
  fillShade(shade, ctm, alpha) {
    checkType(shade, Shade);
    checkMatrix(ctm);
    libmupdf._wasm_fill_shade(this.pointer, shade.pointer, MATRIX(ctm), alpha);
  }
  fillImage(image, ctm, alpha) {
    checkType(image, Image);
    checkMatrix(ctm);
    libmupdf._wasm_fill_image(this.pointer, image.pointer, MATRIX(ctm), alpha);
  }
  fillImageMask(image, ctm, colorspace, color, alpha) {
    checkType(image, Image);
    checkMatrix(ctm);
    checkType(colorspace, ColorSpace);
    checkColor(color);
    libmupdf._wasm_fill_image_mask(this.pointer, image.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
  }
  clipImageMask(image, ctm) {
    checkType(image, Image);
    checkMatrix(ctm);
    libmupdf._wasm_clip_image_mask(this.pointer, image.pointer, MATRIX(ctm));
  }
  popClip() {
    libmupdf._wasm_pop_clip(this.pointer);
  }
  beginMask(area, luminosity, colorspace, color) {
    checkRect(area);
    checkType(colorspace, ColorSpace);
    checkColor(color);
    libmupdf._wasm_begin_mask(this.pointer, RECT(area), luminosity, colorspace.pointer, COLOR(color));
  }
  endMask() {
    libmupdf._wasm_end_mask(this.pointer);
  }
  beginGroup(area, colorspace, isolated, knockout, blendmode, alpha) {
    checkRect(area);
    checkType(colorspace, ColorSpace);
    let blendmode_ix = ENUM(blendmode, Device.BLEND_MODES);
    libmupdf._wasm_begin_group(this.pointer, RECT(area), colorspace.pointer, isolated, knockout, blendmode_ix, alpha);
  }
  endGroup() {
    libmupdf._wasm_end_group(this.pointer);
  }
  beginTile(area, view, xstep, ystep, ctm, id) {
    checkRect(area);
    checkRect(view);
    checkMatrix(ctm);
    return libmupdf._wasm_begin_tile(this.pointer, RECT(area), RECT2(view), xstep, ystep, MATRIX(ctm), id);
  }
  endTile() {
    libmupdf._wasm_end_tile(this.pointer);
  }
  beginLayer(name) {
    libmupdf._wasm_begin_layer(this.pointer, STRING(name));
  }
  endLayer() {
    libmupdf._wasm_end_layer(this.pointer);
  }
  close() {
    libmupdf._wasm_close_device(this.pointer);
  }
}
Device._drop = libmupdf._wasm_drop_device;
Device.BLEND_MODES = [
  "Normal",
  "Multiply",
  "Screen",
  "Overlay",
  "Darken",
  "Lighten",
  "ColorDodge",
  "ColorBurn",
  "HardLight",
  "SoftLight",
  "Difference",
  "Exclusion",
  "Hue",
  "Saturation",
  "Color",
  "Luminosity"
];
class DocumentWriter extends Userdata {
  constructor(buffer, format, options) {
    super(libmupdf._wasm_new_document_writer_with_buffer(BUFFER(buffer), STRING(format), STRING2(options)));
  }
  beginPage(mediabox) {
    checkRect(mediabox);
    return new Device(libmupdf._wasm_keep_device(libmupdf._wasm_begin_page(this.pointer, RECT(mediabox))));
  }
  endPage() {
    libmupdf._wasm_end_page(this.pointer);
  }
  close() {
    libmupdf._wasm_close_document_writer(this.pointer);
  }
}
DocumentWriter._drop = libmupdf._wasm_drop_document_writer;

class Document extends Userdata {
  static openDocument(from, magic) {
    let pointer = 0;
    let free_from = false;
    if (typeof from === "string") {
      magic = from;
      if (node_fs)
        from = node_fs.readFileSync(from);
      else
        throw new Error("missing 'fs' module");
    } else {
      if (typeof magic === "undefined")
        magic = "application/pdf";
    }
    checkType(magic, "string");
    if (from instanceof ArrayBuffer || from instanceof Uint8Array) {
      from = new Buffer2(from);
      free_from = true;
    }
    if (from instanceof Buffer2)
      pointer = libmupdf._wasm_open_document_with_buffer(STRING(magic), from.pointer);
    else if (from instanceof Stream)
      pointer = libmupdf._wasm_open_document_with_stream(STRING(magic), from.pointer);
    else
      throw new Error("not a Buffer or Stream");
    if (free_from) {
      from.destroy();
    }
    let pdf = libmupdf._wasm_pdf_document_from_fz_document(pointer);
    if (pdf)
      return new PDFDocument(pdf);
    return new Document(pointer);
  }
  formatLinkURI(dest) {
    return fromStringFree(libmupdf._wasm_format_link_uri(this.pointer, dest.chapter | 0, dest.page | 0, ENUM(dest.type, Document.LINK_DEST), +dest.x, +dest.y, +dest.width, +dest.height, +dest.zoom));
  }
  asPDF() {
    if (this instanceof PDFDocument)
      return this;
    return null;
  }
  isPDF() {
    return this instanceof PDFDocument;
  }
  needsPassword() {
    return !!libmupdf._wasm_needs_password(this.pointer);
  }
  authenticatePassword(password) {
    return libmupdf._wasm_authenticate_password(this.pointer, STRING(password));
  }
  hasPermission(perm) {
    let perm_ix = Document.PERMISSION[perm];
    return !!libmupdf._wasm_has_permission(this.pointer, perm_ix);
  }
  getMetaData(key) {
    let value = libmupdf._wasm_lookup_metadata(this.pointer, STRING(key));
    if (value)
      return fromString(value);
    return;
  }
  setMetaData(key, value) {
    libmupdf._wasm_set_metadata(this.pointer, STRING(key), STRING2(value));
  }
  countPages() {
    return libmupdf._wasm_count_pages(this.pointer);
  }
  isReflowable() {
    libmupdf._wasm_is_document_reflowable(this.pointer);
  }
  layout(w, h, em) {
    libmupdf._wasm_layout_document(this.pointer, w, h, em);
  }
  loadPage(index) {
    let fz_ptr = libmupdf._wasm_load_page(this.pointer, index);
    if (this instanceof PDFDocument) {
      let pdf_ptr = libmupdf._wasm_pdf_page_from_fz_page(fz_ptr);
      if (pdf_ptr)
        return new PDFPage(this, pdf_ptr);
    }
    return new Page(fz_ptr);
  }
  loadOutline() {
    let doc = this.pointer;
    function to_outline(outline) {
      let result = [];
      while (outline) {
        let title = libmupdf._wasm_outline_get_title(outline);
        let uri = libmupdf._wasm_outline_get_uri(outline);
        let open = libmupdf._wasm_outline_get_is_open(outline);
        let item = {
          title: title ? fromString(title) : undefined,
          uri: uri ? fromString(uri) : undefined,
          open: !!open
        };
        let page = libmupdf._wasm_outline_get_page(doc, outline);
        if (page >= 0)
          item.page = page;
        let down = libmupdf._wasm_outline_get_down(outline);
        if (down)
          item.down = to_outline(down);
        result.push(item);
        outline = libmupdf._wasm_outline_get_next(outline);
      }
      return result;
    }
    let root = libmupdf._wasm_load_outline(doc);
    if (root)
      return to_outline(root);
    return null;
  }
  resolveLink(link) {
    if (link instanceof Link)
      return libmupdf._wasm_resolve_link(this.pointer, libmupdf._wasm_link_get_uri(link.pointer));
    return libmupdf._wasm_resolve_link(this.pointer, STRING(link));
  }
  resolveLinkDestination(link) {
    let dest;
    if (link instanceof Link)
      dest = libmupdf._wasm_resolve_link_dest(this.pointer, libmupdf._wasm_link_get_uri(link.pointer));
    else
      dest = libmupdf._wasm_resolve_link_dest(this.pointer, STRING(link));
    return {
      type: Document.LINK_DEST[libmupdf._wasm_link_dest_get_type(dest)],
      chapter: libmupdf._wasm_link_dest_get_chapter(dest),
      page: libmupdf._wasm_link_dest_get_page(dest),
      x: libmupdf._wasm_link_dest_get_x(dest),
      y: libmupdf._wasm_link_dest_get_y(dest),
      width: libmupdf._wasm_link_dest_get_w(dest),
      height: libmupdf._wasm_link_dest_get_h(dest),
      zoom: libmupdf._wasm_link_dest_get_zoom(dest)
    };
  }
  outlineIterator() {
    return new OutlineIterator(libmupdf._wasm_new_outline_iterator(this.pointer));
  }
}
Document._drop = libmupdf._wasm_drop_document;
Document.META_FORMAT = "format";
Document.META_ENCRYPTION = "encryption";
Document.META_INFO_AUTHOR = "info:Author";
Document.META_INFO_TITLE = "info:Title";
Document.META_INFO_SUBJECT = "info:Subject";
Document.META_INFO_KEYWORDS = "info:Keywords";
Document.META_INFO_CREATOR = "info:Creator";
Document.META_INFO_PRODUCER = "info:Producer";
Document.META_INFO_CREATIONDATE = "info:CreationDate";
Document.META_INFO_MODIFICATIONDATE = "info:ModDate";
Document.PERMISSION = {
  print: 112,
  copy: 99,
  edit: 101,
  annotate: 110,
  form: 102,
  accessibility: 121,
  assemble: 97,
  "print-hq": 104
};
Document.LINK_DEST = [
  "Fit",
  "FitB",
  "FitH",
  "FitBH",
  "FitV",
  "FitBV",
  "FitR",
  "XYZ"
];

class OutlineIterator extends Userdata {
  item() {
    let item = libmupdf._wasm_outline_iterator_item(this.pointer);
    if (item) {
      let title_ptr = libmupdf._wasm_outline_item_get_title(item);
      let uri_ptr = libmupdf._wasm_outline_item_get_uri(item);
      let is_open = libmupdf._wasm_outline_item_get_is_open(item);
      return {
        title: title_ptr ? fromString(title_ptr) : undefined,
        uri: uri_ptr ? fromString(uri_ptr) : undefined,
        open: !!is_open
      };
    }
    return null;
  }
  next() {
    return libmupdf._wasm_outline_iterator_next(this.pointer);
  }
  prev() {
    return libmupdf._wasm_outline_iterator_prev(this.pointer);
  }
  up() {
    return libmupdf._wasm_outline_iterator_up(this.pointer);
  }
  down() {
    return libmupdf._wasm_outline_iterator_down(this.pointer);
  }
  delete() {
    return libmupdf._wasm_outline_iterator_delete(this.pointer);
  }
  insert(item) {
    return libmupdf._wasm_outline_iterator_insert(this.pointer, STRING_OPT(item.title), STRING2_OPT(item.uri), item.open);
  }
  update(item) {
    libmupdf._wasm_outline_iterator_update(this.pointer, STRING_OPT(item.title), STRING2_OPT(item.uri), item.open);
  }
}
OutlineIterator._drop = libmupdf._wasm_drop_outline_iterator;
OutlineIterator.RESULT_DID_NOT_MOVE = -1;
OutlineIterator.RESULT_AT_ITEM = 0;
OutlineIterator.RESULT_AT_EMPTY = 1;

class Link extends Userdata {
  getBounds() {
    return fromRect(libmupdf._wasm_link_get_rect(this.pointer));
  }
  setBounds(rect) {
    checkRect(rect);
    libmupdf._wasm_link_set_rect(this.pointer, RECT(rect));
  }
  getURI() {
    return fromString(libmupdf._wasm_link_get_uri(this.pointer));
  }
  setURI(uri) {
    checkType(uri, "string");
    libmupdf._wasm_link_set_uri(this.pointer, STRING(uri));
  }
  isExternal() {
    return /^\w[\w+-.]*:/.test(this.getURI());
  }
}
Link._drop = libmupdf._wasm_drop_link;

class Page extends Userdata {
  isPDF() {
    return this instanceof PDFPage;
  }
  getBounds(box = "CropBox") {
    let box_ix = ENUM(box, Page.BOXES);
    return fromRect(libmupdf._wasm_bound_page(this.pointer, box_ix));
  }
  getLabel() {
    return fromString(libmupdf._wasm_page_label(this.pointer));
  }
  run(device, matrix) {
    checkType(device, Device);
    checkMatrix(matrix);
    libmupdf._wasm_run_page(this.pointer, device.pointer, MATRIX(matrix));
  }
  runPageContents(device, matrix) {
    checkType(device, Device);
    checkMatrix(matrix);
    libmupdf._wasm_run_page_contents(this.pointer, device.pointer, MATRIX(matrix));
  }
  runPageAnnots(device, matrix) {
    checkType(device, Device);
    checkMatrix(matrix);
    libmupdf._wasm_run_page_annots(this.pointer, device.pointer, MATRIX(matrix));
  }
  runPageWidgets(device, matrix) {
    checkType(device, Device);
    checkMatrix(matrix);
    libmupdf._wasm_run_page_widgets(this.pointer, device.pointer, MATRIX(matrix));
  }
  toPixmap(matrix, colorspace, alpha = false, showExtras = true) {
    checkType(colorspace, ColorSpace);
    checkMatrix(matrix);
    let result;
    if (showExtras)
      result = libmupdf._wasm_new_pixmap_from_page(this.pointer, MATRIX(matrix), colorspace.pointer, alpha);
    else
      result = libmupdf._wasm_new_pixmap_from_page_contents(this.pointer, MATRIX(matrix), colorspace.pointer, alpha);
    return new Pixmap(result);
  }
  toDisplayList(showExtras = true) {
    let result;
    if (showExtras)
      result = libmupdf._wasm_new_display_list_from_page(this.pointer);
    else
      result = libmupdf._wasm_new_display_list_from_page_contents(this.pointer);
    return new DisplayList(result);
  }
  toStructuredText(options = "") {
    checkType(options, "string");
    return new StructuredText(libmupdf._wasm_new_stext_page_from_page(this.pointer, STRING(options)));
  }
  getLinks() {
    let links = [];
    let link = libmupdf._wasm_load_links(this.pointer);
    while (link) {
      links.push(new Link(libmupdf._wasm_keep_link(link)));
      link = libmupdf._wasm_link_get_next(link);
    }
    return links;
  }
  createLink(bbox, uri) {
    checkRect(bbox);
    return new Link(libmupdf._wasm_create_link(this.pointer, RECT(bbox), STRING(uri)));
  }
  deleteLink(link) {
    checkType(link, Link);
    libmupdf._wasm_delete_link(this.pointer, link.pointer);
  }
  search(needle, max_hits = 500) {
    return runSearch(libmupdf._wasm_search_page, this.pointer, needle, max_hits);
  }
}
Page._drop = libmupdf._wasm_drop_page;
Page.BOXES = [
  "MediaBox",
  "CropBox",
  "BleedBox",
  "TrimBox",
  "ArtBox"
];

class PDFDocument extends Document {
  constructor(arg1) {
    if (typeof arg1 === "undefined")
      super(libmupdf._wasm_pdf_create_document());
    else if (typeof arg1 === "number")
      super(arg1);
    else if (arg1 instanceof PDFDocument) {
      super(arg1.pointer);
      libmupdf._wasm_keep_document(this.pointer);
    } else {
      let doc = Document.openDocument(arg1, "application/pdf");
      if (doc instanceof PDFDocument)
        return doc;
      throw new Error("not a PDF document");
    }
  }
  loadPage(index) {
    return super.loadPage(index);
  }
  _fromPDFObjectNew(ptr) {
    if (ptr === 0)
      return PDFObject.Null;
    return new PDFObject(this, ptr);
  }
  _fromPDFObjectKeep(ptr) {
    if (ptr === 0)
      return PDFObject.Null;
    return new PDFObject(this, libmupdf._wasm_pdf_keep_obj(ptr));
  }
  _toPDFObject(obj) {
    if (obj instanceof PDFObject)
      return obj;
    if (obj === null || obj === undefined)
      return this.newNull();
    if (typeof obj === "string") {
      if (obj.startsWith("(") && obj.endsWith(")"))
        return this.newString(obj.slice(1, -1));
      return this.newName(obj);
    }
    if (typeof obj === "number") {
      if (obj === (obj | 0))
        return this.newInteger(obj);
      return this.newReal(obj);
    }
    if (typeof obj === "boolean")
      return this.newBoolean(obj);
    if (obj instanceof Array) {
      let result = this.newArray();
      for (let item of obj)
        result.push(item);
      return result;
    }
    if (obj instanceof Object) {
      let result = this.newDictionary();
      for (let key in obj)
        result.put(key, obj[key]);
      return result;
    }
    throw new TypeError("cannot convert value to PDFObject");
  }
  _PDFOBJ(obj) {
    return this._toPDFObject(obj).pointer;
  }
  getVersion() {
    return libmupdf._wasm_pdf_version(this.pointer);
  }
  getLanguage() {
    return fromStringOrNull(libmupdf._wasm_pdf_document_language(this.pointer));
  }
  setLanguage(lang) {
    libmupdf._wasm_pdf_set_document_language(this.pointer, STRING(lang));
  }
  countObjects() {
    return libmupdf._wasm_pdf_xref_len(this.pointer);
  }
  getTrailer() {
    return new PDFObject(this, libmupdf._wasm_pdf_trailer(this.pointer));
  }
  createObject() {
    let num = libmupdf._wasm_pdf_create_object(this.pointer);
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_indirect(this.pointer, num));
  }
  newNull() {
    return PDFObject.Null;
  }
  newBoolean(v) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_bool(v));
  }
  newInteger(v) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_int(v));
  }
  newReal(v) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_real(v));
  }
  newName(v) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_name(STRING(v)));
  }
  newString(v) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_text_string(STRING(v)));
  }
  newByteString(v) {
    if (v instanceof Array)
      v = Uint8Array.from(v);
    checkType(v, Uint8Array);
    let len = v.byteLength;
    let ptr = Malloc(len);
    libmupdf.HEAPU8.set(v, ptr);
    try {
      return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_string(ptr, len));
    } finally {
      Free(ptr);
    }
  }
  newIndirect(v) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_indirect(this.pointer, v));
  }
  newArray() {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_array(this.pointer));
  }
  newDictionary() {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_dict(this.pointer));
  }
  deleteObject(num) {
    if (num instanceof PDFObject)
      num = num.asIndirect();
    else
      checkType(num, "number");
    libmupdf._wasm_pdf_delete_object(this.pointer, num);
  }
  addObject(obj) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_object(this.pointer, this._PDFOBJ(obj)));
  }
  addStream(buf, obj) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_stream(this.pointer, BUFFER(buf), this._PDFOBJ(obj), 0));
  }
  addRawStream(buf, obj) {
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_stream(this.pointer, BUFFER(buf), this._PDFOBJ(obj), 1));
  }
  newGraftMap() {
    return new PDFGraftMap(this, libmupdf._wasm_pdf_new_graft_map(this.pointer));
  }
  graftObject(obj) {
    checkType(obj, PDFObject);
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_graft_object(this.pointer, obj.pointer));
  }
  graftPage(to, srcDoc, srcPage) {
    checkType(to, "number");
    checkType(srcDoc, PDFDocument);
    checkType(srcPage, "number");
    libmupdf._wasm_pdf_graft_page(this.pointer, to, srcDoc.pointer, srcPage);
  }
  addSimpleFont(font, encoding = "Latin") {
    checkType(font, Font);
    var encoding_ix = ENUM(encoding, Font.SIMPLE_ENCODING);
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_simple_font(this.pointer, font.pointer, encoding_ix));
  }
  addCJKFont(font, lang, wmode = 0, serif = true) {
    checkType(font, Font);
    if (typeof lang === "string")
      lang = Font.CJK_ORDERING_BY_LANG[lang];
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_cjk_font(this.pointer, font.pointer, lang, wmode, serif));
  }
  addFont(font) {
    checkType(font, Font);
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_cid_font(this.pointer, font.pointer));
  }
  addImage(image) {
    checkType(image, Image);
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_image(this.pointer, image.pointer));
  }
  loadImage(ref) {
    checkType(ref, PDFObject);
    return new Image(libmupdf._wasm_pdf_load_image(this.pointer, ref.pointer));
  }
  findPage(index) {
    checkType(index, "number");
    return this._fromPDFObjectKeep(libmupdf._wasm_pdf_lookup_page_obj(this.pointer, index));
  }
  addPage(mediabox, rotate, resources, contents) {
    checkRect(mediabox);
    checkType(rotate, "number");
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_page(this.pointer, RECT(mediabox), rotate, this._PDFOBJ(resources), BUFFER(contents)));
  }
  insertPage(at, obj) {
    checkType(at, "number");
    libmupdf._wasm_pdf_insert_page(this.pointer, at, this._PDFOBJ(obj));
  }
  deletePage(at) {
    checkType(at, "number");
    libmupdf._wasm_pdf_delete_page(this.pointer, at);
  }
  isEmbeddedFile(ref) {
    checkType(ref, PDFObject);
    return !!libmupdf._wasm_pdf_is_embedded_file(ref.pointer);
  }
  addEmbeddedFile(filename, mimetype, contents, created, modified, checksum = false) {
    checkType(filename, "string");
    checkType(mimetype, "string");
    checkType(created, Date);
    checkType(modified, Date);
    checkType(checksum, "boolean");
    return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_embedded_file(this.pointer, STRING(filename), STRING2(mimetype), BUFFER(contents), created.getTime() / 1000 | 0, modified.getTime() / 1000 | 0, checksum));
  }
  getFilespecParams(ref) {
    checkType(ref, PDFObject);
    let ptr = libmupdf._wasm_pdf_get_filespec_params(ref.pointer);
    return {
      filename: fromString(libmupdf._wasm_pdf_filespec_params_get_filename(ptr)),
      mimetype: fromString(libmupdf._wasm_pdf_filespec_params_get_mimetype(ptr)),
      size: libmupdf._wasm_pdf_filespec_params_get_filename(ptr),
      creationDate: new Date(libmupdf._wasm_pdf_filespec_params_get_created(ptr) * 1000),
      modificationDate: new Date(libmupdf._wasm_pdf_filespec_params_get_modified(ptr) * 1000)
    };
  }
  getEmbeddedFileContents(ref) {
    checkType(ref, PDFObject);
    let contents = libmupdf._wasm_pdf_load_embedded_file_contents(ref.pointer);
    if (contents)
      return new Buffer2(contents);
    return null;
  }
  getEmbeddedFiles() {
    function _getEmbeddedFilesRec(result, N) {
      var i, n;
      if (N.isDictionary()) {
        var NN = N.get("Names");
        if (NN)
          for (i = 0, n = NN.length;i < n; i += 2)
            result[NN.get(i + 0).asString()] = NN.get(i + 1);
        var NK = N.get("Kids");
        if (NK)
          for (i = 0, n = NK.length;i < n; i += 1)
            _getEmbeddedFilesRec(result, NK.get(i));
      }
      return result;
    }
    return _getEmbeddedFilesRec({}, this.getTrailer().get("Root", "Names", "EmbeddedFiles"));
  }
  loadNameTree(treeName) {
    function _loadNameTreeRec(dict, node) {
      var kids = node.get("Kids");
      if (kids && kids.isArray())
        for (var i = 0;i < kids.length; i += 1)
          _loadNameTreeRec(dict, kids.get(i));
      var names = node.get("Names");
      if (names && names.isArray())
        for (var i = 0;i < names.length; i += 2)
          dict[names.get(i).asString()] = names.get(i + 1);
    }
    var node = this.getTrailer().get("Root").get("Names").get(treeName);
    var dict = {};
    if (node.isDictionary())
      _loadNameTreeRec(dict, node);
    return dict;
  }
  insertEmbeddedFile(filename, filespec) {
    var efs = this.getEmbeddedFiles();
    efs[filename] = filespec;
    this._rewriteEmbeddedFiles(efs);
  }
  deleteEmbeddedFile(filename) {
    var efs = this.getEmbeddedFiles();
    delete efs[filename];
    this._rewriteEmbeddedFiles(efs);
  }
  _rewriteEmbeddedFiles(efs) {
    var efs_keys = Object.keys(efs);
    efs_keys.sort();
    var root = this.getTrailer().get("Root");
    var root_names = root.get("Names");
    if (!root_names.isDictionary())
      root_names = root.put("Names", this.newDictionary());
    var root_names_efs = root_names.put("EmbeddedFiles", this.newDictionary());
    var root_names_efs_names = root_names_efs.put("Names", this.newArray());
    for (var key of efs_keys) {
      root_names_efs_names.push(this.newString(key));
      root_names_efs_names.push(efs[key]);
    }
  }
  saveToBuffer(options = "") {
    var options_string;
    if (typeof options === "object") {
      options_string = Object.entries(options).map((kv) => {
        var k = kv[0];
        var v = kv[1];
        if (v === true)
          return k + "=yes";
        else if (v === false)
          return k + "=no";
        else
          return k + "=" + String(v).replaceAll(",", ":");
      }).join(",");
    } else {
      options_string = options;
    }
    return new Buffer2(libmupdf._wasm_pdf_write_document_buffer(this.pointer, STRING(options_string)));
  }
  save(filename, options = "") {
    if (node_fs)
      node_fs.writeFileSync(filename, this.saveToBuffer(options).asUint8Array());
    else
      throw new Error("missing 'fs' module");
  }
  setPageLabels(index, style = "D", prefix = "", start = 1) {
    libmupdf._wasm_pdf_set_page_labels(this.pointer, index, style.charCodeAt(0), STRING(prefix), start);
  }
  deletePageLabels(index) {
    libmupdf._wasm_pdf_delete_page_labels(this.pointer, index);
  }
  wasRepaired() {
    return !!libmupdf._wasm_pdf_was_repaired(this.pointer);
  }
  hasUnsavedChanges() {
    return !!libmupdf._wasm_pdf_has_unsaved_changes(this.pointer);
  }
  countVersions() {
    return libmupdf._wasm_pdf_count_versions(this.pointer);
  }
  countUnsavedVersions() {
    return libmupdf._wasm_pdf_count_unsaved_versions(this.pointer);
  }
  validateChangeHistory() {
    return libmupdf._wasm_pdf_validate_change_history(this.pointer);
  }
  canBeSavedIncrementally() {
    return !!libmupdf._wasm_pdf_can_be_saved_incrementally(this.pointer);
  }
  enableJournal() {
    libmupdf._wasm_pdf_enable_journal(this.pointer);
  }
  getJournal() {
    let position = libmupdf._wasm_pdf_undoredo_state_position(this.pointer);
    let n = libmupdf._wasm_pdf_undoredo_state_count(this.pointer);
    let steps = [];
    for (let i = 0;i < n; ++i)
      steps.push(fromString(libmupdf._wasm_pdf_undoredo_step(this.pointer, i)));
    return { position, steps };
  }
  beginOperation(op) {
    libmupdf._wasm_pdf_begin_operation(this.pointer, STRING(op));
  }
  beginImplicitOperation() {
    libmupdf._wasm_pdf_begin_implicit_operation(this.pointer);
  }
  endOperation() {
    libmupdf._wasm_pdf_end_operation(this.pointer);
  }
  abandonOperation() {
    libmupdf._wasm_pdf_abandon_operation(this.pointer);
  }
  canUndo() {
    return !!libmupdf._wasm_pdf_can_undo(this.pointer);
  }
  canRedo() {
    return !!libmupdf._wasm_pdf_can_redo(this.pointer);
  }
  undo() {
    libmupdf._wasm_pdf_undo(this.pointer);
  }
  redo() {
    libmupdf._wasm_pdf_redo(this.pointer);
  }
  isJSSupported() {
    return !!libmupdf._wasm_pdf_js_supported(this.pointer);
  }
  enableJS() {
    libmupdf._wasm_pdf_enable_js(this.pointer);
  }
  disableJS() {
    libmupdf._wasm_pdf_disable_js(this.pointer);
  }
  setJSEventListener(_listener) {
    throw "TODO";
  }
  rearrangePages(pages) {
    let n = pages.length;
    let ptr = Malloc(n << 2);
    for (let i = 0;i < n; ++i)
      libmupdf.HEAPU32[(ptr >> 2) + i] = pages[i] || 0;
    try {
      libmupdf._wasm_pdf_rearrange_pages(this.pointer, n, ptr);
    } finally {
      Free(ptr);
    }
  }
  subsetFonts() {
    libmupdf._wasm_pdf_subset_fonts(this.pointer);
  }
  bake(bakeAnnots = true, bakeWidgets = true) {
    libmupdf._wasm_pdf_bake_document(this.pointer, bakeAnnots, bakeWidgets);
  }
  countLayers() {
    return libmupdf._wasm_pdf_count_layers(this.pointer);
  }
  isLayerVisible(layer) {
    return !!libmupdf._wasm_pdf_layer_is_enabled(this.pointer, layer);
  }
  setLayerVisible(layer, visible) {
    libmupdf._wasm_pdf_enable_layer(this.pointer, layer, Number(visible));
  }
  getLayerName(layer) {
    return fromString(libmupdf._wasm_pdf_layer_name(this.pointer, layer));
  }
  resetForm(fields, exclude) {
    libmupdf._wasm_pdf_reset_form(this.pointer, this._PDFOBJ(fields), Number(exclude));
  }
}
PDFDocument.PAGE_LABEL_NONE = "\x00";
PDFDocument.PAGE_LABEL_DECIMAL = "D";
PDFDocument.PAGE_LABEL_ROMAN_UC = "R";
PDFDocument.PAGE_LABEL_ROMAN_LC = "r";
PDFDocument.PAGE_LABEL_ALPHA_UC = "A";
PDFDocument.PAGE_LABEL_ALPHA_LC = "a";

class PDFPage extends Page {
  constructor(doc, pointer) {
    super(pointer);
    this._doc = doc;
    this._annots = null;
    this._widgets = null;
  }
  getObject() {
    return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_page_get_obj(this.pointer));
  }
  getTransform() {
    return fromMatrix(libmupdf._wasm_pdf_page_transform(this.pointer));
  }
  setPageBox(box, rect) {
    let box_ix = ENUM(box, Page.BOXES);
    checkRect(rect);
    libmupdf._wasm_pdf_set_page_box(this.pointer, box_ix, RECT(rect));
  }
  toPixmap(matrix, colorspace, alpha = false, showExtras = true, usage = "View", box = "CropBox") {
    checkMatrix(matrix);
    checkType(colorspace, ColorSpace);
    let box_ix = ENUM(box, Page.BOXES);
    let result;
    if (showExtras)
      result = libmupdf._wasm_pdf_new_pixmap_from_page_with_usage(this.pointer, MATRIX(matrix), colorspace.pointer, alpha, STRING(usage), box_ix);
    else
      result = libmupdf._wasm_pdf_new_pixmap_from_page_contents_with_usage(this.pointer, MATRIX(matrix), colorspace.pointer, alpha, STRING(usage), box_ix);
    return new Pixmap(result);
  }
  getWidgets() {
    if (!this._widgets) {
      this._widgets = [];
      let widget = libmupdf._wasm_pdf_first_widget(this.pointer);
      while (widget) {
        this._widgets.push(new PDFWidget(this._doc, libmupdf._wasm_pdf_keep_annot(widget)));
        widget = libmupdf._wasm_pdf_next_widget(widget);
      }
    }
    return this._widgets;
  }
  getAnnotations() {
    if (!this._annots) {
      this._annots = [];
      let annot = libmupdf._wasm_pdf_first_annot(this.pointer);
      while (annot) {
        this._annots.push(new PDFAnnotation(this._doc, libmupdf._wasm_pdf_keep_annot(annot)));
        annot = libmupdf._wasm_pdf_next_annot(annot);
      }
    }
    return this._annots;
  }
  createAnnotation(type) {
    let type_ix = ENUM(type, PDFAnnotation.ANNOT_TYPES);
    let annot = new PDFAnnotation(this._doc, libmupdf._wasm_pdf_create_annot(this.pointer, type_ix));
    if (this._annots)
      this._annots.push(annot);
    return annot;
  }
  deleteAnnotation(annot) {
    checkType(annot, PDFAnnotation);
    libmupdf._wasm_pdf_delete_annot(this.pointer, annot.pointer);
    if (this._annots) {
      let ix = this._annots.indexOf(annot);
      if (ix >= 0)
        this._annots.splice(ix, 1);
    }
  }
  applyRedactions(black_boxes = true, image_method = 2, line_art_method = 1, text_method = 0) {
    libmupdf._wasm_pdf_redact_page(this.pointer, Number(black_boxes), image_method, line_art_method, text_method);
  }
  update() {
    return !!libmupdf._wasm_pdf_update_page(this.pointer);
  }
}
PDFPage.REDACT_IMAGE_NONE = 0;
PDFPage.REDACT_IMAGE_REMOVE = 1;
PDFPage.REDACT_IMAGE_PIXELS = 2;
PDFPage.REDACT_IMAGE_UNLESS_INVISIBLE = 3;
PDFPage.REDACT_LINE_ART_NONE = 0;
PDFPage.REDACT_LINE_ART_REMOVE_IF_COVERED = 1;
PDFPage.REDACT_LINE_ART_REMOVE_IF_TOUCHED = 2;
PDFPage.REDACT_TEXT_REMOVE = 0;
PDFPage.REDACT_TEXT_NONE = 1;

class PDFObject extends Userdata {
  constructor(doc, pointer) {
    super(libmupdf._wasm_pdf_keep_obj(pointer));
    this._doc = doc;
  }
  isNull() {
    return this === PDFObject.Null;
  }
  isIndirect() {
    return !!libmupdf._wasm_pdf_is_indirect(this.pointer);
  }
  isBoolean() {
    return !!libmupdf._wasm_pdf_is_bool(this.pointer);
  }
  isInteger() {
    return !!libmupdf._wasm_pdf_is_int(this.pointer);
  }
  isReal() {
    return !!libmupdf._wasm_pdf_is_real(this.pointer);
  }
  isNumber() {
    return !!libmupdf._wasm_pdf_is_number(this.pointer);
  }
  isName() {
    return !!libmupdf._wasm_pdf_is_name(this.pointer);
  }
  isString() {
    return !!libmupdf._wasm_pdf_is_string(this.pointer);
  }
  isArray() {
    return !!libmupdf._wasm_pdf_is_array(this.pointer);
  }
  isDictionary() {
    return !!libmupdf._wasm_pdf_is_dict(this.pointer);
  }
  isStream() {
    return !!libmupdf._wasm_pdf_is_stream(this.pointer);
  }
  asIndirect() {
    return libmupdf._wasm_pdf_to_num(this.pointer);
  }
  asBoolean() {
    return !!libmupdf._wasm_pdf_to_bool(this.pointer);
  }
  asNumber() {
    return libmupdf._wasm_pdf_to_real(this.pointer);
  }
  asName() {
    return fromString(libmupdf._wasm_pdf_to_name(this.pointer));
  }
  asString() {
    return fromString(libmupdf._wasm_pdf_to_text_string(this.pointer));
  }
  asByteString() {
    let ptr = libmupdf._wasm_pdf_to_string(this.pointer, _wasm_int);
    let len = libmupdf.HEAPU32[_wasm_int >> 2];
    return libmupdf.HEAPU8.slice(ptr, ptr + len);
  }
  readStream() {
    return new Buffer2(libmupdf._wasm_pdf_load_stream(this.pointer));
  }
  readRawStream() {
    return new Buffer2(libmupdf._wasm_pdf_load_raw_stream(this.pointer));
  }
  writeObject(obj) {
    if (!this.isIndirect())
      throw new TypeError("can only call PDFObject.writeObject on an indirect reference");
    libmupdf._wasm_pdf_update_object(this._doc.pointer, this.asIndirect(), this._doc._PDFOBJ(obj));
  }
  writeStream(buf) {
    if (!this.isIndirect())
      throw new TypeError("can only call PDFObject.writeStream on an indirect reference");
    libmupdf._wasm_pdf_update_stream(this._doc.pointer, this.pointer, BUFFER(buf), 0);
  }
  writeRawStream(buf) {
    if (!this.isIndirect())
      throw new TypeError("can only call PDFObject.writeRawStream on an indirect reference");
    libmupdf._wasm_pdf_update_stream(this._doc.pointer, this.pointer, BUFFER(buf), 1);
  }
  resolve() {
    return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_resolve_indirect(this.pointer));
  }
  get length() {
    return libmupdf._wasm_pdf_array_len(this.pointer);
  }
  set length(_) {
    throw new TypeError("object length is read-only");
  }
  _get(path) {
    let obj = this.pointer;
    for (let key of path) {
      if (typeof key === "number")
        obj = libmupdf._wasm_pdf_array_get(obj, key);
      else if (key instanceof PDFObject)
        obj = libmupdf._wasm_pdf_dict_get(obj, key.pointer);
      else
        obj = libmupdf._wasm_pdf_dict_gets(obj, STRING(key));
      if (obj === 0)
        break;
    }
    return obj;
  }
  get(...path) {
    return this._doc._fromPDFObjectKeep(this._get(path));
  }
  getInheritable(key) {
    if (key instanceof PDFObject)
      return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_get_inheritable(this.pointer, key.pointer));
    return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_gets_inheritable(this.pointer, STRING(key)));
  }
  put(key, value) {
    value = this._doc._toPDFObject(value);
    if (typeof key === "number")
      libmupdf._wasm_pdf_array_put(this.pointer, key, value.pointer);
    else if (key instanceof PDFObject)
      libmupdf._wasm_pdf_dict_put(this.pointer, key.pointer, value.pointer);
    else
      libmupdf._wasm_pdf_dict_puts(this.pointer, STRING(key), value.pointer);
    return value;
  }
  push(value) {
    value = this._doc._toPDFObject(value);
    libmupdf._wasm_pdf_array_push(this.pointer, value.pointer);
    return value;
  }
  delete(key) {
    if (typeof key === "number")
      libmupdf._wasm_pdf_array_delete(this.pointer, key);
    else if (key instanceof PDFObject)
      libmupdf._wasm_pdf_dict_del(this.pointer, key.pointer);
    else
      libmupdf._wasm_pdf_dict_dels(this.pointer, STRING(key));
  }
  valueOf() {
    if (this.isNull())
      return null;
    if (this.isBoolean())
      return this.asBoolean();
    if (this.isNumber())
      return this.asNumber();
    if (this.isName())
      return this.asName();
    if (this.isString())
      return this.asString();
    if (this.isIndirect())
      return `${this.asIndirect()} 0 R`;
    return this;
  }
  toString(tight = true, ascii = true) {
    return fromStringFree(libmupdf._wasm_pdf_sprint_obj(this.pointer, tight, ascii));
  }
  forEach(fn) {
    if (this.isArray()) {
      let n = this.length;
      for (let i = 0;i < n; ++i)
        fn(this.get(i), i, this);
    } else if (this.isDictionary()) {
      let n = libmupdf._wasm_pdf_dict_len(this.pointer);
      for (let i = 0;i < n; ++i) {
        let key = this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_get_key(this.pointer, i));
        let val = this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_get_val(this.pointer, i));
        fn(val, key.asName(), this);
      }
    }
  }
  asJS(seen) {
    if (this.isIndirect()) {
      let ref = this.asIndirect();
      if (!seen)
        return `${ref} 0 R`;
      if (ref in seen)
        return seen[ref];
      seen[ref] = PDFObject.Null;
      return seen[ref] = this.resolve().asJS(seen);
    }
    if (this.isArray()) {
      let result = [];
      this.forEach((val) => {
        result.push(val.asJS(seen));
      });
      return result;
    }
    if (this.isDictionary()) {
      let result = {};
      this.forEach((val, key) => {
        result[key] = val.asJS(seen);
      });
      return result;
    }
    return this.valueOf();
  }
}
PDFObject._drop = libmupdf._wasm_pdf_drop_obj;
PDFObject.Null = new PDFObject(null, 0);

class PDFGraftMap extends Userdata {
  constructor(doc, pointer) {
    super(pointer);
    this._doc = doc;
  }
  graftObject(obj) {
    checkType(obj, PDFObject);
    return this._doc._fromPDFObjectNew(libmupdf._wasm_pdf_graft_mapped_object(this.pointer, obj.pointer));
  }
  graftPage(to, srcDoc, srcPage) {
    checkType(to, "number");
    checkType(srcDoc, PDFDocument);
    checkType(srcPage, "number");
    libmupdf._wasm_pdf_graft_mapped_page(this.pointer, to, srcDoc.pointer, srcPage);
  }
}
PDFGraftMap._drop = libmupdf._wasm_pdf_drop_graft_map;

class PDFAnnotation extends Userdata {
  constructor(doc, pointer) {
    super(pointer);
    this._doc = doc;
  }
  getObject() {
    return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_annot_obj(this.pointer));
  }
  getBounds() {
    return fromRect(libmupdf._wasm_pdf_bound_annot(this.pointer));
  }
  run(device, matrix) {
    checkType(device, Device);
    checkMatrix(matrix);
    libmupdf._wasm_pdf_run_annot(this.pointer, device.pointer, MATRIX(matrix));
  }
  toPixmap(matrix, colorspace, alpha = false) {
    checkMatrix(matrix);
    checkType(colorspace, ColorSpace);
    return new Pixmap(libmupdf._wasm_pdf_new_pixmap_from_annot(this.pointer, MATRIX(matrix), colorspace.pointer, alpha));
  }
  toDisplayList() {
    return new DisplayList(libmupdf._wasm_pdf_new_display_list_from_annot(this.pointer));
  }
  update() {
    return !!libmupdf._wasm_pdf_update_annot(this.pointer);
  }
  getType() {
    let type = libmupdf._wasm_pdf_annot_type(this.pointer);
    return PDFAnnotation.ANNOT_TYPES[type] || "Text";
  }
  getLanguage() {
    return fromStringOrNull(libmupdf._wasm_pdf_annot_language(this.pointer));
  }
  setLanguage(lang) {
    libmupdf._wasm_pdf_set_annot_language(this.pointer, STRING(lang));
  }
  getFlags() {
    return libmupdf._wasm_pdf_annot_flags(this.pointer);
  }
  setFlags(flags) {
    return libmupdf._wasm_pdf_set_annot_flags(this.pointer, flags);
  }
  getContents() {
    return fromString(libmupdf._wasm_pdf_annot_contents(this.pointer));
  }
  setContents(text) {
    libmupdf._wasm_pdf_set_annot_contents(this.pointer, STRING(text));
  }
  getAuthor() {
    return fromString(libmupdf._wasm_pdf_annot_author(this.pointer));
  }
  setAuthor(text) {
    libmupdf._wasm_pdf_set_annot_author(this.pointer, STRING(text));
  }
  getCreationDate() {
    return new Date(libmupdf._wasm_pdf_annot_creation_date(this.pointer) * 1000);
  }
  setCreationDate(date) {
    checkType(date, Date);
    libmupdf._wasm_pdf_set_annot_creation_date(this.pointer, date.getTime() / 1000);
  }
  getModificationDate() {
    return new Date(libmupdf._wasm_pdf_annot_modification_date(this.pointer) * 1000);
  }
  setModificationDate(date) {
    checkType(date, Date);
    libmupdf._wasm_pdf_set_annot_modification_date(this.pointer, date.getTime() / 1000);
  }
  hasRect() {
    return !!libmupdf._wasm_pdf_annot_has_rect(this.pointer);
  }
  hasInkList() {
    return !!libmupdf._wasm_pdf_annot_has_ink_list(this.pointer);
  }
  hasQuadPoints() {
    return !!libmupdf._wasm_pdf_annot_has_quad_points(this.pointer);
  }
  hasVertices() {
    return !!libmupdf._wasm_pdf_annot_has_vertices(this.pointer);
  }
  hasLine() {
    return !!libmupdf._wasm_pdf_annot_has_line(this.pointer);
  }
  hasInteriorColor() {
    return !!libmupdf._wasm_pdf_annot_has_interior_color(this.pointer);
  }
  hasLineEndingStyles() {
    return !!libmupdf._wasm_pdf_annot_has_line_ending_styles(this.pointer);
  }
  hasBorder() {
    return !!libmupdf._wasm_pdf_annot_has_border(this.pointer);
  }
  hasBorderEffect() {
    return !!libmupdf._wasm_pdf_annot_has_border_effect(this.pointer);
  }
  hasIcon() {
    return !!libmupdf._wasm_pdf_annot_has_icon_name(this.pointer);
  }
  hasOpen() {
    return !!libmupdf._wasm_pdf_annot_has_open(this.pointer);
  }
  hasAuthor() {
    return !!libmupdf._wasm_pdf_annot_has_author(this.pointer);
  }
  hasFilespec() {
    return !!libmupdf._wasm_pdf_annot_has_filespec(this.pointer);
  }
  hasCallout() {
    return !!libmupdf._wasm_pdf_annot_has_callout(this.pointer);
  }
  hasRichContents() {
    return !!libmupdf._wasm_pdf_annot_has_rich_contents(this.pointer);
  }
  getRect() {
    return fromRect(libmupdf._wasm_pdf_annot_rect(this.pointer));
  }
  setRect(rect) {
    checkRect(rect);
    libmupdf._wasm_pdf_set_annot_rect(this.pointer, RECT(rect));
  }
  getPopup() {
    return fromRect(libmupdf._wasm_pdf_annot_popup(this.pointer));
  }
  setPopup(rect) {
    checkRect(rect);
    libmupdf._wasm_pdf_set_annot_popup(this.pointer, RECT(rect));
  }
  getIsOpen() {
    return !!libmupdf._wasm_pdf_annot_is_open(this.pointer);
  }
  setIsOpen(isOpen) {
    checkType(isOpen, "boolean");
    libmupdf._wasm_pdf_set_annot_is_open(this.pointer, isOpen);
  }
  getHiddenForEditing() {
    return !!libmupdf._wasm_pdf_annot_hidden_for_editing(this.pointer);
  }
  setHiddenForEditing(isHidden) {
    checkType(isHidden, "boolean");
    libmupdf._wasm_pdf_set_annot_hidden_for_editing(this.pointer, isHidden);
  }
  getIcon() {
    return fromString(libmupdf._wasm_pdf_annot_icon_name(this.pointer));
  }
  setIcon(text) {
    checkType(text, "string");
    libmupdf._wasm_pdf_set_annot_icon_name(this.pointer, STRING(text));
  }
  getOpacity() {
    return libmupdf._wasm_pdf_annot_opacity(this.pointer);
  }
  setOpacity(opacity) {
    checkType(opacity, "number");
    libmupdf._wasm_pdf_set_annot_opacity(this.pointer, opacity);
  }
  getQuadding() {
    return libmupdf._wasm_pdf_annot_quadding(this.pointer);
  }
  setQuadding(quadding) {
    checkType(quadding, "number");
    libmupdf._wasm_pdf_set_annot_quadding(this.pointer, quadding);
  }
  getLine() {
    let a = fromPoint(libmupdf._wasm_pdf_annot_line_1(this.pointer));
    let b = fromPoint(libmupdf._wasm_pdf_annot_line_2(this.pointer));
    return [a, b];
  }
  setLine(a, b) {
    checkPoint(a);
    checkPoint(b);
    libmupdf._wasm_pdf_set_annot_line(this.pointer, POINT(a), POINT2(b));
  }
  getLineEndingStyles() {
    let a = libmupdf._wasm_pdf_annot_line_ending_styles_start(this.pointer);
    let b = libmupdf._wasm_pdf_annot_line_ending_styles_end(this.pointer);
    return {
      start: PDFAnnotation.LINE_ENDING[a] || "None",
      end: PDFAnnotation.LINE_ENDING[b] || "None"
    };
  }
  setLineEndingStyles(start, end) {
    let start_ix = ENUM(start, PDFAnnotation.LINE_ENDING);
    let end_ix = ENUM(end, PDFAnnotation.LINE_ENDING);
    libmupdf._wasm_pdf_set_annot_line_ending_styles(this.pointer, start_ix, end_ix);
  }
  getLineCaption() {
    return libmupdf._wasm_pdf_annot_line_caption(this.pointer);
  }
  setLineCaption(on) {
    return libmupdf._wasm_pdf_set_annot_line_caption(this.pointer, on);
  }
  getLineCaptionOffset() {
    return fromPoint(libmupdf._wasm_pdf_annot_line_caption_offset(this.pointer));
  }
  setLineCaptionOffset(p) {
    return libmupdf._wasm_pdf_set_annot_line_caption_offset(this.pointer, POINT(p));
  }
  getLineLeader() {
    return libmupdf._wasm_pdf_annot_line_leader(this.pointer);
  }
  getLineLeaderExtension() {
    return libmupdf._wasm_pdf_annot_line_leader_extension(this.pointer);
  }
  getLineLeaderOffset() {
    return libmupdf._wasm_pdf_annot_line_leader_offset(this.pointer);
  }
  setLineLeader(v) {
    return libmupdf._wasm_pdf_set_annot_line_leader(this.pointer, v);
  }
  setLineLeaderExtension(v) {
    return libmupdf._wasm_pdf_set_annot_line_leader_extension(this.pointer, v);
  }
  setLineLeaderOffset(v) {
    return libmupdf._wasm_pdf_set_annot_line_leader_offset(this.pointer, v);
  }
  getCalloutStyle() {
    let style = libmupdf._wasm_pdf_annot_callout_style(this.pointer);
    return PDFAnnotation.LINE_ENDING[style] || "None";
  }
  setCalloutStyle(style) {
    let style_ix = ENUM(style, PDFAnnotation.LINE_ENDING);
    libmupdf._wasm_pdf_set_annot_callout_style(this.pointer, style_ix);
  }
  getCalloutLine() {
    let n = libmupdf._wasm_pdf_annot_callout_line(this.pointer, _wasm_point << 2);
    if (n == 3)
      return [
        fromPoint(_wasm_point + 0 << 2),
        fromPoint(_wasm_point + 1 << 2),
        fromPoint(_wasm_point + 2 << 2)
      ];
    if (n == 2)
      return [
        fromPoint(_wasm_point + 0 << 2),
        fromPoint(_wasm_point + 1 << 2)
      ];
    return null;
  }
  setCalloutLine(line) {
    let a = line[0] || [0, 0];
    let b = line[1] || [0, 0];
    let c = line[2] || [0, 0];
    libmupdf._wasm_pdf_set_annot_callout_line(this.pointer, line.length, POINT(a), POINT2(b), POINT3(c));
  }
  getCalloutPoint() {
    let line = this.getCalloutLine();
    if (line)
      return line[0];
    return;
  }
  setCalloutPoint(p) {
    libmupdf._wasm_pdf_set_annot_callout_point(this.pointer, POINT(p));
  }
  getColor() {
    return fromAnnotColor(libmupdf._wasm_pdf_annot_color(this.pointer, COLOR()));
  }
  getInteriorColor() {
    return fromAnnotColor(libmupdf._wasm_pdf_annot_interior_color(this.pointer, COLOR()));
  }
  setColor(color) {
    checkAnnotColor(color);
    libmupdf._wasm_pdf_set_annot_color(this.pointer, color.length, COLOR(color));
  }
  setInteriorColor(color) {
    checkAnnotColor(color);
    libmupdf._wasm_pdf_set_annot_interior_color(this.pointer, color.length, COLOR(color));
  }
  getBorderWidth() {
    return libmupdf._wasm_pdf_annot_border_width(this.pointer);
  }
  setBorderWidth(value) {
    checkType(value, "number");
    return libmupdf._wasm_pdf_set_annot_border_width(this.pointer, value);
  }
  getBorderStyle() {
    return PDFAnnotation.BORDER_STYLE[libmupdf._wasm_pdf_annot_border_style(this.pointer)] || "Solid";
  }
  setBorderStyle(value) {
    let value_ix = ENUM(value, PDFAnnotation.BORDER_STYLE);
    return libmupdf._wasm_pdf_set_annot_border_style(this.pointer, value_ix);
  }
  getBorderEffect() {
    return PDFAnnotation.BORDER_EFFECT[libmupdf._wasm_pdf_annot_border_effect(this.pointer)] || "None";
  }
  setBorderEffect(value) {
    let value_ix = ENUM(value, PDFAnnotation.BORDER_EFFECT);
    return libmupdf._wasm_pdf_set_annot_border_effect(this.pointer, value_ix);
  }
  getBorderEffectIntensity() {
    return libmupdf._wasm_pdf_annot_border_effect_intensity(this.pointer);
  }
  setBorderEffectIntensity(value) {
    checkType(value, "number");
    return libmupdf._wasm_pdf_set_annot_border_effect_intensity(this.pointer, value);
  }
  getBorderDashCount() {
    return libmupdf._wasm_pdf_annot_border_dash_count(this.pointer);
  }
  getBorderDashItem(idx) {
    return libmupdf._wasm_pdf_annot_border_dash_item(this.pointer, idx);
  }
  clearBorderDash() {
    libmupdf._wasm_pdf_clear_annot_border_dash(this.pointer);
  }
  addBorderDashItem(v) {
    checkType(v, "number");
    return libmupdf._wasm_pdf_add_annot_border_dash_item(this.pointer, v);
  }
  getBorderDashPattern() {
    let n = this.getBorderDashCount();
    let result = new Array(n);
    for (let i = 0;i < n; ++i)
      result[i] = this.getBorderDashItem(i);
    return result;
  }
  setBorderDashPattern(list) {
    this.clearBorderDash();
    for (let v of list)
      this.addBorderDashItem(v);
  }
  getIntent() {
    return PDFAnnotation.INTENT[libmupdf._wasm_pdf_annot_intent(this.pointer)] || null;
  }
  setIntent(value) {
    let value_ix = ENUM(value, PDFAnnotation.INTENT);
    return libmupdf._wasm_pdf_set_annot_intent(this.pointer, value_ix);
  }
  setDefaultAppearance(fontName, size, color) {
    checkType(fontName, "string");
    checkType(size, "number");
    checkAnnotColor(color);
    libmupdf._wasm_pdf_set_annot_default_appearance(this.pointer, STRING(fontName), size, color.length, COLOR(color));
  }
  getDefaultAppearance() {
    let font = fromString(libmupdf._wasm_pdf_annot_default_appearance_font(this.pointer));
    let size = libmupdf._wasm_pdf_annot_default_appearance_size(this.pointer);
    let color = fromAnnotColor(libmupdf._wasm_pdf_annot_default_appearance_color(this.pointer, COLOR()));
    return { font, size, color };
  }
  getFileSpec() {
    return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_annot_filespec(this.pointer));
  }
  setFileSpec(fs) {
    return libmupdf._wasm_pdf_set_annot_filespec(this.pointer, this._doc._PDFOBJ(fs));
  }
  getQuadPoints() {
    let n = libmupdf._wasm_pdf_annot_quad_point_count(this.pointer);
    let result = [];
    for (let i = 0;i < n; ++i)
      result.push(fromQuad(libmupdf._wasm_pdf_annot_quad_point(this.pointer, i)));
    return result;
  }
  clearQuadPoints() {
    libmupdf._wasm_pdf_clear_annot_quad_points(this.pointer);
  }
  addQuadPoint(quad) {
    checkQuad(quad);
    libmupdf._wasm_pdf_add_annot_quad_point(this.pointer, QUAD(quad));
  }
  setQuadPoints(quadlist) {
    this.clearQuadPoints();
    for (let quad of quadlist)
      this.addQuadPoint(quad);
  }
  getVertices() {
    let n = libmupdf._wasm_pdf_annot_vertex_count(this.pointer);
    let result = new Array(n);
    for (let i = 0;i < n; ++i)
      result[i] = fromPoint(libmupdf._wasm_pdf_annot_vertex(this.pointer, i));
    return result;
  }
  clearVertices() {
    libmupdf._wasm_pdf_clear_annot_vertices(this.pointer);
  }
  addVertex(vertex) {
    checkPoint(vertex);
    libmupdf._wasm_pdf_add_annot_vertex(this.pointer, POINT(vertex));
  }
  setVertices(vertexlist) {
    this.clearVertices();
    for (let vertex of vertexlist)
      this.addVertex(vertex);
  }
  getInkList() {
    let n = libmupdf._wasm_pdf_annot_ink_list_count(this.pointer);
    let outer = [];
    for (let i = 0;i < n; ++i) {
      let m = libmupdf._wasm_pdf_annot_ink_list_stroke_count(this.pointer, i);
      let inner = new Array(m);
      for (let k = 0;k < m; ++k)
        inner[k] = fromPoint(libmupdf._wasm_pdf_annot_ink_list_stroke_vertex(this.pointer, i, k));
      outer.push(inner);
    }
    return outer;
  }
  clearInkList() {
    libmupdf._wasm_pdf_clear_annot_ink_list(this.pointer);
  }
  addInkListStroke() {
    libmupdf._wasm_pdf_add_annot_ink_list_stroke(this.pointer);
  }
  addInkListStrokeVertex(v) {
    checkPoint(v);
    libmupdf._wasm_pdf_add_annot_ink_list_stroke_vertex(this.pointer, POINT(v));
  }
  setInkList(inklist) {
    this.clearInkList();
    for (let stroke of inklist) {
      this.addInkListStroke();
      for (let vertex of stroke)
        this.addInkListStrokeVertex(vertex);
    }
  }
  getRichContents() {
    return fromString(libmupdf._wasm_pdf_annot_rich_contents(this.pointer));
  }
  setRichContents(plain, html) {
    checkType(plain, "string");
    checkType(html, "string");
    libmupdf._wasm_pdf_set_annot_rich_contents(this.pointer, STRING(plain), STRING2(html));
  }
  getRichDefaults() {
    return fromString(libmupdf._wasm_pdf_annot_rich_defaults(this.pointer));
  }
  setRichDefaults(style) {
    checkType(style, "string");
    libmupdf._wasm_pdf_set_annot_rich_defaults(this.pointer, STRING(style));
  }
  setStampImage(image) {
    libmupdf._wasm_pdf_set_annot_stamp_image(this.pointer, image.pointer);
  }
  setAppearanceFromDisplayList(appearance, state, transform, list) {
    checkMatrix(transform);
    checkType(list, DisplayList);
    libmupdf._wasm_pdf_set_annot_appearance_from_display_list(this.pointer, STRING_OPT(appearance), STRING2_OPT(state), MATRIX(transform), list.pointer);
  }
  setAppearance(appearance, state, transform, bbox, resources, contents) {
    checkMatrix(transform);
    checkRect(bbox);
    libmupdf._wasm_pdf_set_annot_appearance(this.pointer, STRING_OPT(appearance), STRING2_OPT(state), MATRIX(transform), RECT(bbox), this._doc._PDFOBJ(resources), BUFFER(contents));
  }
  applyRedaction(black_boxes = 1, image_method = 2, line_art_method = 1, text_method = 0) {
    libmupdf._wasm_pdf_apply_redaction(this.pointer, black_boxes, image_method, line_art_method, text_method);
  }
}
PDFAnnotation._drop = libmupdf._wasm_pdf_drop_annot;
PDFAnnotation.ANNOT_TYPES = [
  "Text",
  "Link",
  "FreeText",
  "Line",
  "Square",
  "Circle",
  "Polygon",
  "PolyLine",
  "Highlight",
  "Underline",
  "Squiggly",
  "StrikeOut",
  "Redact",
  "Stamp",
  "Caret",
  "Ink",
  "Popup",
  "FileAttachment",
  "Sound",
  "Movie",
  "RichMedia",
  "Widget",
  "Screen",
  "PrinterMark",
  "TrapNet",
  "Watermark",
  "3D",
  "Projection"
];
PDFAnnotation.LINE_ENDING = [
  "None",
  "Square",
  "Circle",
  "Diamond",
  "OpenArrow",
  "ClosedArrow",
  "Butt",
  "ROpenArrow",
  "RClosedArrow",
  "Slash"
];
PDFAnnotation.BORDER_STYLE = ["Solid", "Dashed", "Beveled", "Inset", "Underline"];
PDFAnnotation.BORDER_EFFECT = ["None", "Cloudy"];
PDFAnnotation.INTENT = [
  null,
  "FreeTextCallout",
  "FreeTextTypeWriter",
  "LineArrow",
  "LineDimension",
  "PloyLine",
  "PolygonCloud",
  "PolygonDimension",
  "StampImage",
  "StampSnapshot"
];
PDFAnnotation.IS_INVISIBLE = 1;
PDFAnnotation.IS_HIDDEN = 2;
PDFAnnotation.IS_PRINT = 4;
PDFAnnotation.IS_NO_ZOOM = 8;
PDFAnnotation.IS_NO_ROTATE = 16;
PDFAnnotation.IS_NO_VIEW = 32;
PDFAnnotation.IS_READ_ONLY = 64;
PDFAnnotation.IS_LOCKED = 128;
PDFAnnotation.IS_TOGGLE_NO_VIEW = 256;
PDFAnnotation.IS_LOCKED_CONTENTS = 512;

class PDFWidget extends PDFAnnotation {
  getFieldType() {
    return PDFWidget.WIDGET_TYPES[libmupdf._wasm_pdf_annot_field_type(this.pointer)] || "button";
  }
  isButton() {
    let type = this.getFieldType();
    return type === "button" || type === "checkbox" || type === "radiobutton";
  }
  isPushButton() {
    return this.getFieldType() === "button";
  }
  isCheckbox() {
    return this.getFieldType() === "checkbox";
  }
  isRadioButton() {
    return this.getFieldType() === "radiobutton";
  }
  isText() {
    return this.getFieldType() === "text";
  }
  isChoice() {
    let type = this.getFieldType();
    return type === "combobox" || type === "listbox";
  }
  isListBox() {
    return this.getFieldType() === "listbox";
  }
  isComboBox() {
    return this.getFieldType() === "combobox";
  }
  getFieldFlags() {
    return libmupdf._wasm_pdf_annot_field_flags(this.pointer);
  }
  isMultiline() {
    return (this.getFieldFlags() & PDFWidget.TX_FIELD_IS_MULTILINE) !== 0;
  }
  isPassword() {
    return (this.getFieldFlags() & PDFWidget.TX_FIELD_IS_PASSWORD) !== 0;
  }
  isComb() {
    return (this.getFieldFlags() & PDFWidget.TX_FIELD_IS_COMB) !== 0;
  }
  isReadOnly() {
    return (this.getFieldFlags() & PDFWidget.FIELD_IS_READ_ONLY) !== 0;
  }
  getLabel() {
    return fromString(libmupdf._wasm_pdf_annot_field_label(this.pointer));
  }
  getName() {
    return fromStringFree(libmupdf._wasm_pdf_load_field_name(this.pointer));
  }
  getValue() {
    return fromString(libmupdf._wasm_pdf_annot_field_value(this.pointer));
  }
  setTextValue(value) {
    return libmupdf._wasm_pdf_set_annot_text_field_value(this.pointer, STRING(value));
  }
  getMaxLen() {
    return libmupdf._wasm_pdf_annot_text_widget_max_len(this.pointer);
  }
  setChoiceValue(value) {
    return libmupdf._wasm_pdf_set_annot_choice_field_value(this.pointer, STRING(value));
  }
  getOptions(isExport = false) {
    let result = [];
    let n = libmupdf._wasm_pdf_annot_choice_field_option_count(this.pointer);
    for (let i = 0;i < n; ++i) {
      result.push(fromString(libmupdf._wasm_pdf_annot_choice_field_option(this.pointer, isExport, i)));
    }
    return result;
  }
  toggle() {
    return libmupdf._wasm_pdf_toggle_widget(this.pointer);
  }
}
PDFWidget.WIDGET_TYPES = [
  "widget",
  "button",
  "checkbox",
  "combobox",
  "listbox",
  "radiobutton",
  "signature",
  "text"
];
PDFWidget.FIELD_IS_READ_ONLY = 1;
PDFWidget.FIELD_IS_REQUIRED = 2;
PDFWidget.FIELD_IS_NO_EXPORT = 4;
PDFWidget.TX_FIELD_IS_MULTILINE = 4096;
PDFWidget.TX_FIELD_IS_PASSWORD = 8192;
PDFWidget.TX_FIELD_IS_COMB = 16777216;
PDFWidget.BTN_FIELD_IS_NO_TOGGLE_TO_OFF = 16384;
PDFWidget.BTN_FIELD_IS_RADIO = 32768;
PDFWidget.BTN_FIELD_IS_PUSHBUTTON = 65536;
PDFWidget.CH_FIELD_IS_COMBO = 131072;
PDFWidget.CH_FIELD_IS_EDIT = 262144;
PDFWidget.CH_FIELD_IS_SORT = 524288;
PDFWidget.CH_FIELD_IS_MULTI_SELECT = 2097152;
var $libmupdf_stm_id = 0;
var $libmupdf_stm_table = new Map;
globalThis.$libmupdf_stm_close = function(id) {
  let handle = $libmupdf_stm_table.get(id);
  if (handle) {
    handle.close();
    $libmupdf_stm_table.delete(id);
    return;
  }
  throw new Error("invalid file handle");
};
globalThis.$libmupdf_stm_seek = function(id, pos, offset, whence) {
  let handle = $libmupdf_stm_table.get(id);
  if (handle) {
    if (whence === 0)
      return offset;
    if (whence === 1)
      return pos + offset;
    if (whence === 2) {
      let size = handle.fileSize();
      if (size < 0)
        return -1;
      return size + offset;
    }
    throw new Error("invalid whence argument");
  }
  throw new Error("invalid file handle");
};
globalThis.$libmupdf_stm_read = function(id, pos, addr, size) {
  let handle = $libmupdf_stm_table.get(id);
  if (handle) {
    return handle.read(libmupdf.HEAPU8, addr, size, pos);
  }
  throw new Error("invalid file handle");
};

class Stream extends Userdata {
  constructor(handle) {
    let id = $libmupdf_stm_id++;
    $libmupdf_stm_table.set(id, handle);
    super(libmupdf._wasm_new_stream(id));
  }
}
Stream._drop = libmupdf._wasm_drop_stream;
var $libmupdf_load_font_file_js;
globalThis.$libmupdf_load_font_file = function(name, script, bold, italic) {
  if ($libmupdf_load_font_file_js) {
    var font = $libmupdf_load_font_file_js(fromString(name), fromString(script), bold, italic);
    if (font) {
      checkType(font, Font);
      return font.pointer;
    }
  }
  return 0;
};
var $libmupdf_device_id = 0;
var $libmupdf_device_table = new Map;
var $libmupdf_path_id = 0;
var $libmupdf_path_table = new Map;
var $libmupdf_text_id = 0;
var $libmupdf_text_table = new Map;
globalThis.$libmupdf_path_walk = {
  moveto(id, x, y) {
    $libmupdf_path_table.get(id)?.moveTo?.(x, y);
  },
  lineto(id, x, y) {
    $libmupdf_path_table.get(id)?.lineTo?.(x, y);
  },
  curveto(id, x1, y1, x2, y2, x3, y3) {
    $libmupdf_path_table.get(id)?.curveTo?.(x1, y1, x2, y2, x3, y3);
  },
  closepath(id) {
    $libmupdf_path_table.get(id)?.closePath?.();
  }
};
var $libmupdf_text_font = null;
globalThis.$libmupdf_text_walk = {
  begin_span(id, font, trm, wmode, bidi, dir, lang) {
    if (font !== $libmupdf_text_font?.pointer)
      $libmupdf_text_font = new Font(font);
    $libmupdf_text_table.get(id)?.beginSpan?.($libmupdf_text_font, fromMatrix(trm), wmode, bidi, dir, fromString(lang));
  },
  end_span(id) {
    $libmupdf_text_table.get(id)?.endSpan?.();
  },
  show_glyph(id, font, trm, glyph, unicode, wmode, bidi) {
    if (font !== $libmupdf_text_font?.pointer)
      $libmupdf_text_font = new Font(font);
    $libmupdf_text_table.get(id)?.showGlyph?.($libmupdf_text_font, fromMatrix(trm), glyph, unicode, wmode, bidi);
  }
};
globalThis.$libmupdf_device = {
  drop_device(id) {
    $libmupdf_device_table.get(id)?.drop?.();
    $libmupdf_device_table.delete(id);
  },
  close_device(id) {
    $libmupdf_device_table.get(id)?.close?.();
  },
  fill_path(id, path, even_odd, ctm, colorspace, color_n, color_arr, alpha) {
    $libmupdf_device_table.get(id)?.fillPath?.(new Path(libmupdf._wasm_keep_path(path)), !!even_odd, fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
  },
  clip_path(id, path, even_odd, ctm) {
    $libmupdf_device_table.get(id)?.clipPath?.(new Path(libmupdf._wasm_keep_path(path)), !!even_odd, fromMatrix(ctm));
  },
  stroke_path(id, path, stroke, ctm, colorspace, color_n, color_arr, alpha) {
    $libmupdf_device_table.get(id)?.strokePath?.(new Path(libmupdf._wasm_keep_path(path)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
  },
  clip_stroke_path(id, path, stroke, ctm) {
    $libmupdf_device_table.get(id)?.clipStrokePath?.(new Path(libmupdf._wasm_keep_path(path)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm));
  },
  fill_text(id, text, ctm, colorspace, color_n, color_arr, alpha) {
    $libmupdf_device_table.get(id)?.fillText?.(new Text(libmupdf._wasm_keep_text(text)), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
  },
  stroke_text(id, text, stroke, ctm, colorspace, color_n, color_arr, alpha) {
    $libmupdf_device_table.get(id)?.strokeText?.(new Text(libmupdf._wasm_keep_text(text)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
  },
  clip_text(id, text, ctm) {
    $libmupdf_device_table.get(id)?.clipText?.(new Text(libmupdf._wasm_keep_text(text)), fromMatrix(ctm));
  },
  clip_stroke_text(id, text, stroke, ctm) {
    $libmupdf_device_table.get(id)?.clipStrokeText?.(new Text(libmupdf._wasm_keep_text(text)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm));
  },
  ignore_text(id, text, ctm) {
    $libmupdf_device_table.get(id)?.ignoreText?.(new Text(libmupdf._wasm_keep_text(text)), fromMatrix(ctm));
  },
  fill_shade(id, shade, ctm, alpha) {
    $libmupdf_device_table.get(id)?.fillShade?.(new Shade(shade), fromMatrix(ctm), alpha);
  },
  fill_image(id, image, ctm, alpha) {
    $libmupdf_device_table.get(id)?.fillImage?.(new Image(image), fromMatrix(ctm), alpha);
  },
  fill_image_mask(id, image, ctm, colorspace, color_n, color_arr, alpha) {
    $libmupdf_device_table.get(id)?.fillImageMask?.(new Image(image), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
  },
  clip_image_mask(id, image, ctm) {
    $libmupdf_device_table.get(id)?.clipImageMask?.(new Image(image), fromMatrix(ctm));
  },
  pop_clip(id) {
    $libmupdf_device_table.get(id)?.popClip?.();
  },
  begin_mask(id, bbox, luminosity, colorspace, color_n, color_arr) {
    $libmupdf_device_table.get(id)?.beginMask?.(fromRect(bbox), !!luminosity, new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr));
  },
  begin_group(id, bbox, colorspace, isolated, knockout, blendmode, alpha) {
    $libmupdf_device_table.get(id)?.beginGroup?.(fromRect(bbox), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), !!isolated, !!knockout, Device.BLEND_MODES[blendmode], alpha);
  },
  begin_tile(id, area, view, xstep, ystep, ctm, tile_id) {
    return $libmupdf_device_table.get(id)?.beginTile?.(fromRect(area), fromRect(view), xstep, ystep, fromMatrix(ctm), tile_id) || 0;
  },
  begin_layer(id, name) {
    $libmupdf_device_table.get(id)?.beginLayer?.(fromString(name));
  },
  end_mask(id) {
    $libmupdf_device_table.get(id)?.endMask?.();
  },
  end_group(id) {
    $libmupdf_device_table.get(id)?.endGroup?.();
  },
  end_tile(id) {
    $libmupdf_device_table.get(id)?.endTile?.();
  },
  end_layer(id) {
    $libmupdf_device_table.get(id)?.endLayer?.();
  }
};

// ../node_modules/drizzle-orm/sqlite-core/foreign-keys.js
class ForeignKeyBuilder {
  static [entityKind] = "SQLiteForeignKeyBuilder";
  reference;
  _onUpdate;
  _onDelete;
  constructor(config, actions) {
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action;
    return this;
  }
  build(table) {
    return new ForeignKey(table, this);
  }
}

class ForeignKey {
  constructor(table, builder) {
    this.table = table;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  static [entityKind] = "SQLiteForeignKey";
  reference;
  onUpdate;
  onDelete;
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName],
      ...columnNames,
      foreignColumns[0].table[TableName],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
}

// ../node_modules/drizzle-orm/sqlite-core/unique-constraint.js
function uniqueKeyName(table, columns) {
  return `${table[TableName]}_${columns.join("_")}_unique`;
}

// ../node_modules/drizzle-orm/sqlite-core/columns/common.js
class SQLiteColumnBuilder extends ColumnBuilder {
  static [entityKind] = "SQLiteColumnBuilder";
  foreignKeyConfigs = [];
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    return this;
  }
  generatedAlwaysAs(as, config) {
    this.config.generated = {
      as,
      type: "always",
      mode: config?.mode ?? "virtual"
    };
    return this;
  }
  buildForeignKeys(column, table) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return ((ref2, actions2) => {
        const builder = new ForeignKeyBuilder(() => {
          const foreignColumn = ref2();
          return { columns: [column], foreignColumns: [foreignColumn] };
        });
        if (actions2.onUpdate) {
          builder.onUpdate(actions2.onUpdate);
        }
        if (actions2.onDelete) {
          builder.onDelete(actions2.onDelete);
        }
        return builder.build(table);
      })(ref, actions);
    });
  }
}

class SQLiteColumn extends Column {
  constructor(table, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName(table, [config.name]);
    }
    super(table, config);
    this.table = table;
  }
  static [entityKind] = "SQLiteColumn";
}

// ../node_modules/drizzle-orm/sqlite-core/columns/blob.js
class SQLiteBigIntBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteBigInt");
  }
  build(table) {
    return new SQLiteBigInt(table, this.config);
  }
}

class SQLiteBigInt extends SQLiteColumn {
  static [entityKind] = "SQLiteBigInt";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return BigInt(buf.toString("utf8"));
    }
    return BigInt(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(value.toString());
  }
}

class SQLiteBlobJsonBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBlobJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteBlobJson");
  }
  build(table) {
    return new SQLiteBlobJson(table, this.config);
  }
}

class SQLiteBlobJson extends SQLiteColumn {
  static [entityKind] = "SQLiteBlobJson";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return JSON.parse(buf.toString("utf8"));
    }
    return JSON.parse(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(JSON.stringify(value));
  }
}

class SQLiteBlobBufferBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBlobBufferBuilder";
  constructor(name) {
    super(name, "buffer", "SQLiteBlobBuffer");
  }
  build(table) {
    return new SQLiteBlobBuffer(table, this.config);
  }
}

class SQLiteBlobBuffer extends SQLiteColumn {
  static [entityKind] = "SQLiteBlobBuffer";
  mapFromDriverValue(value) {
    if (Buffer.isBuffer(value)) {
      return value;
    }
    return Buffer.from(value);
  }
  getSQLType() {
    return "blob";
  }
}
function blob(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "json") {
    return new SQLiteBlobJsonBuilder(name);
  }
  if (config?.mode === "bigint") {
    return new SQLiteBigIntBuilder(name);
  }
  return new SQLiteBlobBufferBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/custom.js
class SQLiteCustomColumnBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteCustomColumnBuilder";
  constructor(name, fieldConfig, customTypeParams) {
    super(name, "custom", "SQLiteCustomColumn");
    this.config.fieldConfig = fieldConfig;
    this.config.customTypeParams = customTypeParams;
  }
  build(table) {
    return new SQLiteCustomColumn(table, this.config);
  }
}

class SQLiteCustomColumn extends SQLiteColumn {
  static [entityKind] = "SQLiteCustomColumn";
  sqlName;
  mapTo;
  mapFrom;
  constructor(table, config) {
    super(table, config);
    this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
    this.mapTo = config.customTypeParams.toDriver;
    this.mapFrom = config.customTypeParams.fromDriver;
  }
  getSQLType() {
    return this.sqlName;
  }
  mapFromDriverValue(value) {
    return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
  }
  mapToDriverValue(value) {
    return typeof this.mapTo === "function" ? this.mapTo(value) : value;
  }
}
function customType(customTypeParams) {
  return (a, b) => {
    const { name, config } = getColumnNameAndConfig(a, b);
    return new SQLiteCustomColumnBuilder(name, config, customTypeParams);
  };
}

// ../node_modules/drizzle-orm/sqlite-core/columns/integer.js
class SQLiteBaseIntegerBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBaseIntegerBuilder";
  constructor(name, dataType, columnType) {
    super(name, dataType, columnType);
    this.config.autoIncrement = false;
  }
  primaryKey(config) {
    if (config?.autoIncrement) {
      this.config.autoIncrement = true;
    }
    this.config.hasDefault = true;
    return super.primaryKey();
  }
}

class SQLiteBaseInteger extends SQLiteColumn {
  static [entityKind] = "SQLiteBaseInteger";
  autoIncrement = this.config.autoIncrement;
  getSQLType() {
    return "integer";
  }
}

class SQLiteIntegerBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteIntegerBuilder";
  constructor(name) {
    super(name, "number", "SQLiteInteger");
  }
  build(table) {
    return new SQLiteInteger(table, this.config);
  }
}

class SQLiteInteger extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteInteger";
}

class SQLiteTimestampBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteTimestampBuilder";
  constructor(name, mode) {
    super(name, "date", "SQLiteTimestamp");
    this.config.mode = mode;
  }
  defaultNow() {
    return this.default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`);
  }
  build(table) {
    return new SQLiteTimestamp(table, this.config);
  }
}

class SQLiteTimestamp extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteTimestamp";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    if (this.config.mode === "timestamp") {
      return new Date(value * 1000);
    }
    return new Date(value);
  }
  mapToDriverValue(value) {
    const unix = value.getTime();
    if (this.config.mode === "timestamp") {
      return Math.floor(unix / 1000);
    }
    return unix;
  }
}

class SQLiteBooleanBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteBooleanBuilder";
  constructor(name, mode) {
    super(name, "boolean", "SQLiteBoolean");
    this.config.mode = mode;
  }
  build(table) {
    return new SQLiteBoolean(table, this.config);
  }
}

class SQLiteBoolean extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteBoolean";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    return Number(value) === 1;
  }
  mapToDriverValue(value) {
    return value ? 1 : 0;
  }
}
function integer2(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "timestamp" || config?.mode === "timestamp_ms") {
    return new SQLiteTimestampBuilder(name, config.mode);
  }
  if (config?.mode === "boolean") {
    return new SQLiteBooleanBuilder(name, config.mode);
  }
  return new SQLiteIntegerBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/numeric.js
class SQLiteNumericBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericBuilder";
  constructor(name) {
    super(name, "string", "SQLiteNumeric");
  }
  build(table) {
    return new SQLiteNumeric(table, this.config);
  }
}

class SQLiteNumeric extends SQLiteColumn {
  static [entityKind] = "SQLiteNumeric";
  mapFromDriverValue(value) {
    if (typeof value === "string")
      return value;
    return String(value);
  }
  getSQLType() {
    return "numeric";
  }
}

class SQLiteNumericNumberBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericNumberBuilder";
  constructor(name) {
    super(name, "number", "SQLiteNumericNumber");
  }
  build(table) {
    return new SQLiteNumericNumber(table, this.config);
  }
}

class SQLiteNumericNumber extends SQLiteColumn {
  static [entityKind] = "SQLiteNumericNumber";
  mapFromDriverValue(value) {
    if (typeof value === "number")
      return value;
    return Number(value);
  }
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
}

class SQLiteNumericBigIntBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteNumericBigInt");
  }
  build(table) {
    return new SQLiteNumericBigInt(table, this.config);
  }
}

class SQLiteNumericBigInt extends SQLiteColumn {
  static [entityKind] = "SQLiteNumericBigInt";
  mapFromDriverValue = BigInt;
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
}
function numeric(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  const mode = config?.mode;
  return mode === "number" ? new SQLiteNumericNumberBuilder(name) : mode === "bigint" ? new SQLiteNumericBigIntBuilder(name) : new SQLiteNumericBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/real.js
class SQLiteRealBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteRealBuilder";
  constructor(name) {
    super(name, "number", "SQLiteReal");
  }
  build(table) {
    return new SQLiteReal(table, this.config);
  }
}

class SQLiteReal extends SQLiteColumn {
  static [entityKind] = "SQLiteReal";
  getSQLType() {
    return "real";
  }
}
function real(name) {
  return new SQLiteRealBuilder(name ?? "");
}

// ../node_modules/drizzle-orm/sqlite-core/columns/text.js
class SQLiteTextBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteTextBuilder";
  constructor(name, config) {
    super(name, "string", "SQLiteText");
    this.config.enumValues = config.enum;
    this.config.length = config.length;
  }
  build(table) {
    return new SQLiteText(table, this.config);
  }
}

class SQLiteText extends SQLiteColumn {
  static [entityKind] = "SQLiteText";
  enumValues = this.config.enumValues;
  length = this.config.length;
  constructor(table, config) {
    super(table, config);
  }
  getSQLType() {
    return `text${this.config.length ? `(${this.config.length})` : ""}`;
  }
}

class SQLiteTextJsonBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteTextJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteTextJson");
  }
  build(table) {
    return new SQLiteTextJson(table, this.config);
  }
}

class SQLiteTextJson extends SQLiteColumn {
  static [entityKind] = "SQLiteTextJson";
  getSQLType() {
    return "text";
  }
  mapFromDriverValue(value) {
    return JSON.parse(value);
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
}
function text(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "json") {
    return new SQLiteTextJsonBuilder(name);
  }
  return new SQLiteTextBuilder(name, config);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/all.js
function getSQLiteColumnBuilders() {
  return {
    blob,
    customType,
    integer: integer2,
    numeric,
    real,
    text
  };
}

// ../node_modules/drizzle-orm/sqlite-core/table.js
var InlineForeignKeys = Symbol.for("drizzle:SQLiteInlineForeignKeys");

class SQLiteTable extends Table {
  static [entityKind] = "SQLiteTable";
  static Symbol = Object.assign({}, Table.Symbol, {
    InlineForeignKeys
  });
  [Table.Symbol.Columns];
  [InlineForeignKeys] = [];
  [Table.Symbol.ExtraConfigBuilder] = undefined;
}
function sqliteTableBase(name, columns, extraConfig, schema, baseName = name) {
  const rawTable = new SQLiteTable(name, schema, baseName);
  const parsedColumns = typeof columns === "function" ? columns(getSQLiteColumnBuilders()) : columns;
  const builtColumns = Object.fromEntries(Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
    const colBuilder = colBuilderBase;
    colBuilder.setName(name2);
    const column = colBuilder.build(rawTable);
    rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
    return [name2, column];
  }));
  const table = Object.assign(rawTable, builtColumns);
  table[Table.Symbol.Columns] = builtColumns;
  table[Table.Symbol.ExtraConfigColumns] = builtColumns;
  if (extraConfig) {
    table[SQLiteTable.Symbol.ExtraConfigBuilder] = extraConfig;
  }
  return table;
}
var sqliteTable = (name, columns, extraConfig) => {
  return sqliteTableBase(name, columns, extraConfig);
};

// src/schema.ts
var files = sqliteTable("files", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  mime: text("mime").notNull(),
  size: integer2("size").notNull(),
  blobKey: text("blob_key").notNull(),
  partCount: integer2("part_count").notNull().default(0),
  pageCount: integer2("page_count"),
  favorite: integer2("favorite", { mode: "boolean" }).notNull().default(false),
  folder: text("folder"),
  lastOpenedAt: integer2("last_opened_at", { mode: "timestamp_ms" }),
  lastPage: integer2("last_page").notNull().default(1),
  deletedAt: integer2("deleted_at", { mode: "timestamp_ms" }),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var bookmarks = sqliteTable("bookmarks", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  fileId: integer2("file_id").notNull(),
  page: integer2("page").notNull(),
  title: text("title").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date),
  updatedAt: integer2("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var annotations = sqliteTable("annotations", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  fileId: integer2("file_id").notNull(),
  page: integer2("page").notNull(),
  kind: text("kind", { enum: ["highlight", "underline", "draw"] }).notNull(),
  color: text("color").notNull(),
  width: real("width").notNull().default(0.006),
  points: text("points").notNull(),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var ocrPages = sqliteTable("ocr_pages", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  fileId: integer2("file_id").notNull(),
  page: integer2("page").notNull(),
  text: text("text").notNull(),
  updatedAt: integer2("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer2("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});

// src/actions.ts
var MAX_BYTES = 25 * 1024 * 1024;
var MAX_ZIP_BYTES = 1024 * 1024 * 1024;
var PART_BYTES = 8 * 1024 * 1024;
var MAX_PARTS = Math.ceil(MAX_ZIP_BYTES / PART_BYTES);
var fileShape = object({
  id: number2(),
  name: string2(),
  mime: string2(),
  size: number2(),
  pageCount: number2().nullable(),
  favorite: boolean2(),
  folder: string2().nullable(),
  lastOpenedAt: string2().nullable(),
  lastPage: number2(),
  deletedAt: string2().nullable(),
  url: string2(),
  partCount: number2(),
  partUrls: array(string2()),
  createdAt: string2()
});
async function toShape(ctx, row) {
  return {
    id: row.id,
    name: row.name,
    mime: row.mime,
    size: row.size,
    pageCount: row.pageCount,
    favorite: row.favorite,
    folder: row.folder,
    lastOpenedAt: row.lastOpenedAt?.toISOString() ?? null,
    lastPage: row.lastPage,
    deletedAt: row.deletedAt?.toISOString() ?? null,
    url: row.partCount > 0 ? await ctx.blobs.getUrl(`${row.blobKey}/0`) : await ctx.blobs.getUrl(row.blobKey),
    partCount: row.partCount,
    partUrls: row.partCount > 0 ? await Promise.all(Array.from({ length: row.partCount }, (_, i) => ctx.blobs.getUrl(`${row.blobKey}/${i}`))) : [],
    createdAt: row.createdAt.toISOString()
  };
}
async function countPdfPages(bytes) {
  try {
    const doc = Document.openDocument(bytes, "application/pdf");
    const n = doc.countPages();
    doc.destroy();
    return n;
  } catch {
    return null;
  }
}
async function storeFile(ctx, name, mime, bytes, meta = {}) {
  const key = `files/${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await ctx.blobs.put(key, bytes, { contentType: mime });
  const pageCount = mime === "application/pdf" ? await countPdfPages(bytes) : null;
  const db = ctx.db();
  const [row] = await db.insert(files).values({
    name,
    mime,
    size: bytes.byteLength,
    blobKey: key,
    pageCount,
    favorite: meta.favorite ?? false,
    folder: meta.folder ?? null,
    lastPage: Math.max(1, meta.lastPage ?? 1),
    lastOpenedAt: meta.lastOpenedAt ?? null,
    deletedAt: meta.deletedAt ?? null
  }).returning();
  if (!row)
    throw new Error("N\xE3o consegui guardar o arquivo. Tenta de novo.");
  return row;
}
var TRASH_DAYS = 30;
async function destroyFile(ctx, row) {
  const db = ctx.db();
  if (row.partCount > 0) {
    const parts = await ctx.blobs.list(`${row.blobKey}/`).catch(() => []);
    await Promise.all(parts.map((b) => ctx.blobs.delete(b.key).catch(() => {
      return;
    })));
  } else {
    await ctx.blobs.delete(row.blobKey).catch(() => {
      return;
    });
  }
  const cached = await ctx.blobs.list(`pages/${row.id}/`).catch(() => []);
  await Promise.all(cached.map((b) => ctx.blobs.delete(b.key).catch(() => {
    return;
  })));
  await db.delete(bookmarks).where(eq(bookmarks.fileId, row.id));
  await db.delete(annotations).where(eq(annotations.fileId, row.id));
  await db.delete(ocrPages).where(eq(ocrPages.fileId, row.id));
  await db.delete(files).where(eq(files.id, row.id));
}
async function purgeTrash(ctx) {
  const db = ctx.db();
  const cutoff = new Date(Date.now() - TRASH_DAYS * 24 * 60 * 60 * 1000);
  const expired = await db.select().from(files).where(and(isNotNull(files.deletedAt), lt(files.deletedAt, cutoff)));
  for (const row of expired)
    await destroyFile(ctx, row);
}
var bookmarkShape = object({
  id: number2(),
  fileId: number2(),
  page: number2(),
  title: string2(),
  note: string2(),
  createdAt: string2(),
  updatedAt: string2()
});
function bookmarkToShape(row) {
  return {
    id: row.id,
    fileId: row.fileId,
    page: row.page,
    title: row.title,
    note: row.note,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString()
  };
}
function decodePdf(dataBase64) {
  const bytes = new Uint8Array(Buffer.from(dataBase64, "base64"));
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    throw new Error("N\xE3o consegui abrir o PDF. Tenta de novo.");
  }
  return bytes;
}
function openPdf(bytes) {
  try {
    return Document.openDocument(bytes, "application/pdf");
  } catch {
    throw new Error("Esse PDF n\xE3o abriu. Ele pode estar corrompido ou com senha.");
  }
}
function normalizeText(text) {
  return [...text.toLowerCase()].map((ch) => ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "") || ch).join("");
}
var pointShape = object({ x: number2().min(0).max(1), y: number2().min(0).max(1) });
var annotationShape = object({
  id: number2(),
  fileId: number2(),
  page: number2(),
  kind: _enum(["highlight", "underline", "draw"]),
  color: string2(),
  width: number2(),
  points: array(pointShape),
  createdAt: string2()
});
function annotationToShape(row) {
  let points = [];
  try {
    const parsed = JSON.parse(row.points);
    if (Array.isArray(parsed))
      points = parsed;
  } catch {
    points = [];
  }
  return {
    id: row.id,
    fileId: row.fileId,
    page: row.page,
    kind: row.kind,
    color: row.color,
    width: row.width,
    points,
    createdAt: row.createdAt.toISOString()
  };
}
function hexToRgb(hex) {
  const m = hex.replace("#", "");
  const n = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m, 16);
  if (Number.isNaN(n))
    return [1, 0.85, 0];
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
async function getSetting(ctx, key) {
  const db = ctx.db();
  const [row] = await db.select().from(appSettings).where(eq(appSettings.key, key));
  return row?.value ?? null;
}
async function putSetting(ctx, key, value) {
  const db = ctx.db();
  if (value == null) {
    await db.delete(appSettings).where(eq(appSettings.key, key));
    return;
  }
  const [existing] = await db.select().from(appSettings).where(eq(appSettings.key, key));
  if (existing) {
    await db.update(appSettings).set({ value, updatedAt: new Date }).where(eq(appSettings.key, key));
  } else {
    await db.insert(appSettings).values({ key, value });
  }
}
function openPdfDocument(bytes) {
  try {
    return new PDFDocument(bytes);
  } catch {
    throw new Error("Esse PDF n\xE3o abriu. Ele pode estar corrompido ou com senha.");
  }
}
function savePdfBytes(doc, options) {
  const buffer = doc.saveToBuffer(options);
  const bytes = new Uint8Array(buffer.asUint8Array());
  buffer.destroy();
  return bytes;
}
var Actions = {
  listFiles: defineAction({
    description: "Lista os arquivos guardados na biblioteca, do mais novo pro mais antigo.",
    request: object({}),
    response: object({ files: array(fileShape) }),
    async handler(ctx) {
      await purgeTrash(ctx);
      const db = ctx.db();
      const rows = await db.select().from(files).where(isNull(files.deletedAt)).orderBy(desc(files.id));
      return { files: await Promise.all(rows.map((r) => toShape(ctx, r))) };
    }
  }),
  listTrash: defineAction({
    description: "Lista os arquivos na lixeira, do apagado mais recente pro mais antigo.",
    request: object({}),
    response: object({ files: array(fileShape) }),
    async handler(ctx) {
      await purgeTrash(ctx);
      const db = ctx.db();
      const rows = await db.select().from(files).where(isNotNull(files.deletedAt)).orderBy(desc(files.deletedAt));
      return { files: await Promise.all(rows.map((r) => toShape(ctx, r))) };
    }
  }),
  uploadFile: defineAction({
    description: "Guarda um arquivo (PDF, imagem, zip ou outro documento) na biblioteca, numa pasta se pedida.",
    request: object({
      name: string2().trim().min(1).max(200),
      mime: string2().trim().min(1).max(120),
      dataBase64: string2().min(1),
      folder: string2().trim().max(80).nullable().optional()
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const bytes = new Uint8Array(Buffer.from(args.dataBase64, "base64"));
      if (bytes.byteLength === 0)
        throw new Error("Esse arquivo veio vazio.");
      if (bytes.byteLength > MAX_BYTES) {
        throw new Error("Arquivo muito grande. O limite \xE9 25 MB por arquivo.");
      }
      const row = await storeFile(ctx, args.name, args.mime, bytes, {
        folder: args.folder?.trim() ? args.folder.trim() : null
      });
      ctx.invalidateQueries();
      return { file: await toShape(ctx, row) };
    }
  }),
  uploadPart: defineAction({
    description: "Guarda uma parte (8 MB) de um arquivo grande, como um zip de centenas de MB, durante o envio em partes.",
    request: object({
      uploadId: string2().regex(/^[a-z0-9-]{8,64}$/),
      index: number2().int().min(0).max(MAX_PARTS),
      dataBase64: string2().min(1)
    }),
    response: object({ ok: boolean2(), size: number2() }),
    async handler(ctx, args) {
      const bytes = new Uint8Array(Buffer.from(args.dataBase64, "base64"));
      if (bytes.byteLength === 0 || bytes.byteLength > PART_BYTES) {
        throw new Error("Uma parte do arquivo veio errada. Tenta de novo.");
      }
      await ctx.blobs.put(`chunked/${args.uploadId}/${args.index}`, bytes, {
        contentType: "application/octet-stream"
      });
      return { ok: true, size: bytes.byteLength };
    }
  }),
  finishChunkedUpload: defineAction({
    description: "Fecha o envio em partes de um arquivo grande (zip at\xE9 1 GB) e guarda ele na biblioteca.",
    request: object({
      uploadId: string2().regex(/^[a-z0-9-]{8,64}$/),
      name: string2().trim().min(1).max(200),
      mime: string2().trim().min(1).max(120),
      size: number2().int().positive().max(MAX_ZIP_BYTES),
      partCount: number2().int().min(1).max(MAX_PARTS),
      folder: string2().trim().max(80).nullable().optional()
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const expectedParts = Math.ceil(args.size / PART_BYTES);
      if (args.partCount !== expectedParts) {
        throw new Error("O envio ficou incompleto. Tenta de novo.");
      }
      const heads = await Promise.all(Array.from({ length: args.partCount }, (_, i) => ctx.blobs.head(`chunked/${args.uploadId}/${i}`)));
      let total = 0;
      for (let i = 0;i < heads.length; i++) {
        const head = heads[i];
        if (!head)
          throw new Error("O envio ficou incompleto. Tenta de novo.");
        const want = i < args.partCount - 1 ? PART_BYTES : args.size - PART_BYTES * (args.partCount - 1);
        if (head.size !== want)
          throw new Error("O envio ficou incompleto. Tenta de novo.");
        total += head.size;
      }
      if (total !== args.size)
        throw new Error("O envio ficou incompleto. Tenta de novo.");
      const db = ctx.db();
      const [row] = await db.insert(files).values({
        name: args.name,
        mime: args.mime,
        size: args.size,
        blobKey: `chunked/${args.uploadId}`,
        partCount: args.partCount,
        pageCount: null,
        folder: args.folder?.trim() ? args.folder.trim() : null
      }).returning();
      if (!row)
        throw new Error("N\xE3o consegui guardar o arquivo. Tenta de novo.");
      ctx.invalidateQueries();
      return { file: await toShape(ctx, row) };
    }
  }),
  cancelChunkedUpload: defineAction({
    description: "Apaga as partes de um envio de arquivo grande que foi cancelado ou falhou.",
    request: object({ uploadId: string2().regex(/^[a-z0-9-]{8,64}$/) }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const parts = await ctx.blobs.list(`chunked/${args.uploadId}/`).catch(() => []);
      await Promise.all(parts.map((b) => ctx.blobs.delete(b.key).catch(() => {
        return;
      })));
      return { ok: true };
    }
  }),
  renameFile: defineAction({
    description: "Renomeia um arquivo guardado.",
    request: object({ id: number2().int().positive(), name: string2().trim().min(1).max(200) }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ name: args.name }).where(eq(files.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  setFavorite: defineAction({
    description: "Marca ou desmarca um arquivo como favorito.",
    request: object({ id: number2().int().positive(), favorite: boolean2() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ favorite: args.favorite }).where(eq(files.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  setFolder: defineAction({
    description: "Move um arquivo para uma pasta da biblioteca, ou tira ele da pasta.",
    request: object({
      id: number2().int().positive(),
      folder: string2().trim().max(80).nullable()
    }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ folder: args.folder?.trim() ? args.folder.trim() : null }).where(eq(files.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  updateReading: defineAction({
    description: "Guarda quando um arquivo foi aberto e em qual p\xE1gina a leitura parou.",
    request: object({
      id: number2().int().positive(),
      page: number2().int().positive().max(1e5),
      totalPages: number2().int().positive().max(1e5).nullable().optional()
    }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        return { ok: false };
      const total = args.totalPages ?? row.pageCount;
      await db.update(files).set({
        lastOpenedAt: new Date,
        lastPage: total ? Math.min(args.page, total) : args.page,
        ...args.totalPages ? { pageCount: args.totalPages } : {}
      }).where(eq(files.id, args.id));
      return { ok: true };
    }
  }),
  deleteFile: defineAction({
    description: "Move um arquivo pra lixeira, onde fica 30 dias antes de sumir de vez.",
    request: object({ id: number2().int().positive() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ deletedAt: new Date }).where(eq(files.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  trashFiles: defineAction({
    description: "Move v\xE1rios arquivos pra lixeira de uma vez.",
    request: object({ ids: array(number2().int().positive()).min(1).max(200) }),
    response: object({ ok: boolean2(), count: number2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ deletedAt: new Date }).where(inArray(files.id, args.ids));
      ctx.invalidateQueries();
      return { ok: true, count: args.ids.length };
    }
  }),
  restoreFile: defineAction({
    description: "Tira um arquivo da lixeira e devolve pra biblioteca.",
    request: object({ id: number2().int().positive() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ deletedAt: null }).where(eq(files.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  permanentDeleteFile: defineAction({
    description: "Apaga um arquivo da lixeira de vez, sem volta.",
    request: object({ id: number2().int().positive() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (row)
        await destroyFile(ctx, row);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  emptyTrash: defineAction({
    description: "Esvazia a lixeira, apagando tudo de vez.",
    request: object({}),
    response: object({ ok: boolean2(), count: number2() }),
    async handler(ctx) {
      const db = ctx.db();
      const rows = await db.select().from(files).where(isNotNull(files.deletedAt));
      for (const row of rows)
        await destroyFile(ctx, row);
      ctx.invalidateQueries();
      return { ok: true, count: rows.length };
    }
  }),
  setFolderBulk: defineAction({
    description: "Move v\xE1rios arquivos pra mesma pasta de uma vez.",
    request: object({
      ids: array(number2().int().positive()).min(1).max(200),
      folder: string2().trim().max(80).nullable()
    }),
    response: object({ ok: boolean2(), count: number2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.update(files).set({ folder: args.folder?.trim() ? args.folder.trim() : null }).where(inArray(files.id, args.ids));
      ctx.invalidateQueries();
      return { ok: true, count: args.ids.length };
    }
  }),
  listBookmarks: defineAction({
    description: "Lista os marcadores e anota\xE7\xF5es de um arquivo, em ordem de p\xE1gina.",
    request: object({ fileId: number2().int().positive() }),
    response: object({ bookmarks: array(bookmarkShape) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(bookmarks).where(eq(bookmarks.fileId, args.fileId)).orderBy(asc(bookmarks.page), asc(bookmarks.id));
      return { bookmarks: rows.map(bookmarkToShape) };
    }
  }),
  listAllBookmarks: defineAction({
    description: "Lista todos os marcadores da biblioteca, pra montar o backup.",
    request: object({}),
    response: object({ bookmarks: array(bookmarkShape) }),
    async handler(ctx) {
      const db = ctx.db();
      const rows = await db.select().from(bookmarks).orderBy(asc(bookmarks.fileId), asc(bookmarks.page));
      return { bookmarks: rows.map(bookmarkToShape) };
    }
  }),
  saveBookmark: defineAction({
    description: "Cria ou edita um marcador com anota\xE7\xE3o numa p\xE1gina, sem mexer no arquivo.",
    request: object({
      id: number2().int().positive().nullable().optional(),
      fileId: number2().int().positive(),
      page: number2().int().positive().max(1e5),
      title: string2().trim().min(1).max(120),
      note: string2().max(4000).default("")
    }),
    response: object({ bookmark: bookmarkShape }),
    async handler(ctx, args) {
      const db = ctx.db();
      if (args.id) {
        const [row] = await db.update(bookmarks).set({ page: args.page, title: args.title, note: args.note, updatedAt: new Date }).where(eq(bookmarks.id, args.id)).returning();
        if (!row)
          throw new Error("Marcador n\xE3o encontrado.");
        ctx.invalidateQueries();
        return { bookmark: bookmarkToShape(row) };
      }
      const [row] = await db.insert(bookmarks).values({ fileId: args.fileId, page: args.page, title: args.title, note: args.note }).returning();
      if (!row)
        throw new Error("N\xE3o consegui guardar o marcador.");
      ctx.invalidateQueries();
      return { bookmark: bookmarkToShape(row) };
    }
  }),
  deleteBookmark: defineAction({
    description: "Apaga um marcador e a anota\xE7\xE3o dele.",
    request: object({ id: number2().int().positive() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(bookmarks).where(eq(bookmarks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  convertPdf: defineAction({
    description: "Converte p\xE1ginas de um PDF guardado em imagens JPG ou PNG e guarda cada imagem na biblioteca.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      pages: array(number2().int().positive()).min(1).max(60),
      format: _enum(["jpg", "png"]),
      quality: number2().int().min(30).max(100).default(88),
      scale: number2().min(1).max(4).default(2)
    }),
    response: object({ files: array(fileShape) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("S\xF3 d\xE1 pra converter PDF assim.");
      const bytes = new Uint8Array(Buffer.from(args.dataBase64, "base64"));
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
        throw new Error("N\xE3o consegui abrir o PDF pra converter. Tenta de novo.");
      }
      let doc;
      try {
        doc = Document.openDocument(bytes, "application/pdf");
      } catch {
        throw new Error("Esse PDF n\xE3o abriu. Ele pode estar corrompido ou com senha.");
      }
      const total = doc.countPages();
      const base = row.name.replace(/\.pdf$/i, "");
      const created = [];
      try {
        for (const pageNo of args.pages) {
          if (pageNo > total)
            continue;
          const page = doc.loadPage(pageNo - 1);
          const pix = page.toPixmap(Matrix.scale(args.scale, args.scale), ColorSpace.DeviceRGB, false);
          const img = args.format === "jpg" ? pix.asJPEG(args.quality) : pix.asPNG();
          pix.destroy();
          page.destroy();
          const ext = args.format;
          const mime = args.format === "jpg" ? "image/jpeg" : "image/png";
          created.push(await storeFile(ctx, `${base} - p\xE1gina ${pageNo}.${ext}`, mime, new Uint8Array(img)));
        }
      } finally {
        doc.destroy();
      }
      if (created.length === 0)
        throw new Error("Nenhuma p\xE1gina v\xE1lida pra converter.");
      ctx.invalidateQueries();
      return { files: await Promise.all(created.map((r) => toShape(ctx, r))) };
    }
  }),
  mergePdfs: defineAction({
    description: "Agrupa v\xE1rios PDFs guardados em um \xFAnico PDF novo na biblioteca.",
    request: object({
      name: string2().trim().min(1).max(200),
      files: array(object({ dataBase64: string2().min(1) })).min(2).max(20)
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const out = new PDFDocument;
      let totalBytes = 0;
      try {
        for (const f of args.files) {
          const bytes = new Uint8Array(Buffer.from(f.dataBase64, "base64"));
          totalBytes += bytes.byteLength;
          if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES || totalBytes > 60 * 1024 * 1024) {
            throw new Error("PDFs muito grandes pra agrupar de uma vez. Tenta com menos arquivos.");
          }
          let src;
          try {
            src = new PDFDocument(bytes);
          } catch {
            throw new Error("Um dos PDFs n\xE3o abriu. Ele pode estar corrompido ou com senha.");
          }
          try {
            const pages = src.countPages();
            for (let i = 0;i < pages; i++)
              out.graftPage(-1, src, i);
          } finally {
            src.destroy();
          }
        }
        if (out.countPages() === 0)
          throw new Error("Nenhuma p\xE1gina pra agrupar.");
        const buffer = out.saveToBuffer("compress");
        const merged = new Uint8Array(buffer.asUint8Array());
        buffer.destroy();
        const name = /\.pdf$/i.test(args.name) ? args.name : `${args.name}.pdf`;
        const row = await storeFile(ctx, name, "application/pdf", merged);
        ctx.invalidateQueries();
        return { file: await toShape(ctx, row) };
      } finally {
        out.destroy();
      }
    }
  }),
  renderPages: defineAction({
    description: "Renderiza p\xE1ginas de um PDF guardado como imagens para a leitura cont\xEDnua, com cache; sem os bytes do PDF, devolve s\xF3 as p\xE1ginas j\xE1 em cache e lista as que faltam.",
    request: object({
      id: number2().int().positive(),
      pages: array(number2().int().positive()).min(1).max(8),
      scale: number2().min(0.3).max(4).default(2.5),
      dataBase64: string2().min(1).optional()
    }),
    response: object({
      totalPages: number2().nullable(),
      pages: array(object({
        page: number2(),
        url: string2(),
        width: number2().nullable(),
        height: number2().nullable()
      })),
      missing: array(number2())
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("S\xF3 d\xE1 pra ler PDF assim.");
      const keyOf = (page) => `pages/${row.id}/s${args.scale}/${page}.jpg`;
      const wanted = [...new Set(args.pages)].sort((a, b) => a - b);
      const heads = await Promise.all(wanted.map((p) => ctx.blobs.head(keyOf(p))));
      const ready = new Map;
      const missing = [];
      wanted.forEach((p, i) => {
        if (heads[i])
          ready.set(p, { width: null, height: null });
        else
          missing.push(p);
      });
      let totalPages = row.pageCount;
      if (missing.length > 0 && args.dataBase64) {
        const bytes = new Uint8Array(Buffer.from(args.dataBase64, "base64"));
        if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
          throw new Error("N\xE3o consegui abrir o PDF pra ler. Tenta de novo.");
        }
        let doc;
        try {
          doc = Document.openDocument(bytes, "application/pdf");
        } catch {
          throw new Error("Esse PDF n\xE3o abriu. Ele pode estar corrompido ou com senha.");
        }
        try {
          totalPages = doc.countPages();
          for (const pageNo of [...missing]) {
            if (pageNo > totalPages)
              continue;
            const page = doc.loadPage(pageNo - 1);
            const pix = page.toPixmap(Matrix.scale(args.scale, args.scale), ColorSpace.DeviceRGB, false);
            const img = new Uint8Array(pix.asJPEG(80));
            const width = pix.getWidth();
            const height = pix.getHeight();
            pix.destroy();
            page.destroy();
            await ctx.blobs.put(keyOf(pageNo), img, { contentType: "image/jpeg" });
            ready.set(pageNo, { width, height });
            missing.splice(missing.indexOf(pageNo), 1);
          }
        } finally {
          doc.destroy();
        }
      }
      const pages = await Promise.all([...ready.entries()].sort((a, b) => a[0] - b[0]).map(async ([page, dims]) => ({
        page,
        url: await ctx.blobs.getUrl(keyOf(page)),
        width: dims.width,
        height: dims.height
      })));
      return { totalPages, pages, missing };
    }
  }),
  searchPdf: defineAction({
    description: "Busca uma palavra dentro do PDF e devolve as p\xE1ginas onde ela aparece, com trecho e posi\xE7\xE3o pra destacar.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      query: string2().trim().min(2).max(80)
    }),
    response: object({
      totalPages: number2(),
      totalHits: number2(),
      results: array(object({
        page: number2(),
        count: number2(),
        snippet: string2(),
        boxes: array(object({ x: number2(), y: number2(), w: number2(), h: number2() }))
      }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Busca dentro s\xF3 funciona em PDF.");
      const doc = openPdf(decodePdf(args.dataBase64));
      const needle = normalizeText(args.query);
      const results = [];
      let totalHits = 0;
      try {
        const totalPages = doc.countPages();
        const scan = Math.min(totalPages, 1000);
        for (let i = 0;i < scan && results.length < 120; i++) {
          const page = doc.loadPage(i);
          try {
            const stext = page.toStructuredText();
            const text = stext.asText();
            stext.destroy();
            const norm = normalizeText(text);
            let count = 0;
            let first = -1;
            let at = norm.indexOf(needle);
            while (at !== -1 && count < 500) {
              if (first === -1)
                first = at;
              count++;
              at = norm.indexOf(needle, at + needle.length);
            }
            if (count === 0)
              continue;
            totalHits += count;
            const start = Math.max(0, first - 55);
            const snippet = (start > 0 ? "\u2026" : "") + text.slice(start, first + needle.length + 75).replace(/\s+/g, " ").trim() + "\u2026";
            const bounds = page.getBounds();
            const pw = bounds[2] - bounds[0] || 1;
            const ph = bounds[3] - bounds[1] || 1;
            let quads = [];
            try {
              quads = page.search(args.query, 40).flat();
              if (!quads.length && needle !== args.query.toLowerCase()) {
                quads = page.search(needle, 40).flat();
              }
            } catch {
              quads = [];
            }
            const boxes = quads.slice(0, 40).map((q) => {
              const xs = [q[0] ?? 0, q[2] ?? 0, q[4] ?? 0, q[6] ?? 0];
              const ys = [q[1] ?? 0, q[3] ?? 0, q[5] ?? 0, q[7] ?? 0];
              const x0 = Math.min(...xs);
              const y0 = Math.min(...ys);
              return {
                x: (x0 - bounds[0]) / pw,
                y: (y0 - bounds[1]) / ph,
                w: (Math.max(...xs) - x0) / pw,
                h: (Math.max(...ys) - y0) / ph
              };
            });
            results.push({ page: i + 1, count, snippet, boxes });
          } finally {
            page.destroy();
          }
        }
        const db = ctx.db();
        const ocrRows = await db.select().from(ocrPages).where(eq(ocrPages.fileId, args.id)).orderBy(asc(ocrPages.page));
        for (const row of ocrRows) {
          if (results.some((r) => r.page === row.page))
            continue;
          const norm = normalizeText(row.text);
          let count = 0;
          let first = -1;
          let at = norm.indexOf(needle);
          while (at !== -1 && count < 500) {
            if (first === -1)
              first = at;
            count++;
            at = norm.indexOf(needle, at + needle.length);
          }
          if (!count)
            continue;
          totalHits += count;
          const start = Math.max(0, first - 55);
          results.push({
            page: row.page,
            count,
            snippet: (start > 0 ? "\u2026" : "") + row.text.slice(start, first + needle.length + 75).replace(/\s+/g, " ").trim() + "\u2026 (OCR)",
            boxes: []
          });
        }
        results.sort((a, b) => a.page - b.page);
        return { totalPages, totalHits, results };
      } finally {
        doc.destroy();
      }
    }
  }),
  extractText: defineAction({
    description: "Extrai o texto de algumas p\xE1ginas do PDF, pra leitura em voz alta.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      fromPage: number2().int().positive().max(1e5),
      maxPages: number2().int().min(1).max(20).default(4)
    }),
    response: object({
      totalPages: number2(),
      pages: array(object({ page: number2(), text: string2() }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Leitura em voz alta s\xF3 funciona em PDF.");
      const doc = openPdf(decodePdf(args.dataBase64));
      try {
        const totalPages = doc.countPages();
        const pages = [];
        const end = Math.min(totalPages, args.fromPage + args.maxPages - 1);
        for (let p = args.fromPage;p <= end; p++) {
          const page = doc.loadPage(p - 1);
          try {
            const stext = page.toStructuredText();
            const text = stext.asText().replace(/[ \t]+/g, " ").trim();
            stext.destroy();
            let finalText = text;
            if (finalText.trim().length < 3) {
              const db = ctx.db();
              const [ocr] = await db.select().from(ocrPages).where(and(eq(ocrPages.fileId, args.id), eq(ocrPages.page, p)));
              if (ocr)
                finalText = ocr.text;
            }
            pages.push({ page: p, text: finalText.slice(0, 12000) });
          } finally {
            page.destroy();
          }
        }
        return { totalPages, pages };
      } finally {
        doc.destroy();
      }
    }
  }),
  pageTools: defineAction({
    description: "Gera um PDF novo com as p\xE1ginas na ordem escolhida e rota\xE7\xF5es aplicadas (extrair, dividir, girar, apagar e reordenar), sem mexer no original.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      name: string2().trim().min(1).max(200),
      pages: array(number2().int().positive()).min(1).max(600),
      rotations: array(object({
        page: number2().int().positive(),
        degrees: union([literal(90), literal(180), literal(270)])
      })).max(600).default([])
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Ferramentas de p\xE1gina s\xF3 funcionam em PDF.");
      const bytes = decodePdf(args.dataBase64);
      let src;
      try {
        src = new PDFDocument(bytes);
      } catch {
        throw new Error("Esse PDF n\xE3o abriu. Ele pode estar corrompido ou com senha.");
      }
      const out = new PDFDocument;
      try {
        const total = src.countPages();
        const pages = args.pages.filter((p) => p <= total);
        if (!pages.length)
          throw new Error("Nenhuma p\xE1gina v\xE1lida escolhida.");
        for (const p of pages)
          out.graftPage(-1, src, p - 1);
        const rotByPage = new Map(args.rotations.map((r) => [r.page, r.degrees]));
        pages.forEach((p, i) => {
          const add = rotByPage.get(p);
          if (!add)
            return;
          const page = out.loadPage(i);
          try {
            const obj = page.getObject();
            const current = obj.getInheritable("Rotate").asNumber() || 0;
            obj.put("Rotate", ((current + add) % 360 + 360) % 360);
          } finally {
            page.destroy();
          }
        });
        const buffer = out.saveToBuffer("compress");
        const merged = new Uint8Array(buffer.asUint8Array());
        buffer.destroy();
        const name = /\.pdf$/i.test(args.name) ? args.name : `${args.name}.pdf`;
        const created = await storeFile(ctx, name, "application/pdf", merged);
        ctx.invalidateQueries();
        return { file: await toShape(ctx, created) };
      } finally {
        out.destroy();
        src.destroy();
      }
    }
  }),
  renderPageImage: defineAction({
    description: "Renderiza uma p\xE1gina do PDF como imagem JPG ou PNG pra compartilhar, sem guardar na biblioteca.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      page: number2().int().positive().max(1e5),
      format: _enum(["jpg", "png"]).default("jpg"),
      scale: number2().min(1).max(4).default(2.5)
    }),
    response: object({ name: string2(), mime: string2(), dataBase64: string2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("S\xF3 d\xE1 pra compartilhar p\xE1gina de PDF assim.");
      const doc = openPdf(decodePdf(args.dataBase64));
      try {
        const total = doc.countPages();
        const pageNo = Math.min(args.page, total);
        const page = doc.loadPage(pageNo - 1);
        try {
          const pix = page.toPixmap(Matrix.scale(args.scale, args.scale), ColorSpace.DeviceRGB, false);
          const img = args.format === "jpg" ? pix.asJPEG(90) : pix.asPNG();
          pix.destroy();
          const base = row.name.replace(/\.pdf$/i, "");
          return {
            name: `${base} - p\xE1gina ${pageNo}.${args.format}`,
            mime: args.format === "jpg" ? "image/jpeg" : "image/png",
            dataBase64: Buffer.from(img).toString("base64")
          };
        } finally {
          page.destroy();
        }
      } finally {
        doc.destroy();
      }
    }
  }),
  importFile: defineAction({
    description: "Restaura um arquivo do backup com pasta, favorito, progresso, lixeira e marcadores.",
    request: object({
      name: string2().trim().min(1).max(200),
      mime: string2().trim().min(1).max(120),
      dataBase64: string2().min(1),
      favorite: boolean2().default(false),
      folder: string2().trim().max(80).nullable().default(null),
      lastPage: number2().int().positive().max(1e5).default(1),
      lastOpenedAt: string2().nullable().default(null),
      deletedAt: string2().nullable().default(null),
      bookmarks: array(object({
        page: number2().int().positive().max(1e5),
        title: string2().trim().min(1).max(120),
        note: string2().max(4000).default("")
      })).max(500).default([]),
      annotations: array(object({
        page: number2().int().positive().max(1e5),
        kind: _enum(["highlight", "underline", "draw"]),
        color: string2().max(20),
        width: number2().min(0.001).max(0.1).default(0.006),
        points: array(object({ x: number2().min(0).max(1), y: number2().min(0).max(1) })).min(1).max(2000)
      })).max(2000).default([]),
      ocr: array(object({
        page: number2().int().positive().max(1e5),
        text: string2().max(60000)
      })).max(1000).default([])
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const bytes = new Uint8Array(Buffer.from(args.dataBase64, "base64"));
      if (bytes.byteLength === 0)
        throw new Error("Um arquivo do backup veio vazio.");
      if (bytes.byteLength > MAX_BYTES) {
        throw new Error(`"${args.name}" passa de 25 MB e n\xE3o foi restaurado.`);
      }
      const parseDate = (v) => {
        if (!v)
          return null;
        const d = new Date(v);
        return Number.isNaN(d.getTime()) ? null : d;
      };
      const row = await storeFile(ctx, args.name, args.mime, bytes, {
        favorite: args.favorite,
        folder: args.folder?.trim() ? args.folder.trim() : null,
        lastPage: args.lastPage,
        lastOpenedAt: parseDate(args.lastOpenedAt),
        deletedAt: parseDate(args.deletedAt)
      });
      if (args.bookmarks.length) {
        const db = ctx.db();
        await db.insert(bookmarks).values(args.bookmarks.map((b) => ({
          fileId: row.id,
          page: b.page,
          title: b.title,
          note: b.note
        })));
      }
      if (args.annotations.length || args.ocr.length) {
        const db = ctx.db();
        if (args.annotations.length) {
          await db.insert(annotations).values(args.annotations.map((a) => ({
            fileId: row.id,
            page: a.page,
            kind: a.kind,
            color: a.color,
            width: a.width,
            points: JSON.stringify(a.points)
          })));
        }
        if (args.ocr.length) {
          await db.insert(ocrPages).values(args.ocr.map((o) => ({ fileId: row.id, page: o.page, text: o.text })));
        }
      }
      ctx.invalidateQueries();
      return { file: await toShape(ctx, row) };
    }
  }),
  listAnnotations: defineAction({
    description: "Lista as marca\xE7\xF5es (grifo, sublinhado e desenho) de um arquivo.",
    request: object({ fileId: number2().int().positive() }),
    response: object({ annotations: array(annotationShape) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(annotations).where(eq(annotations.fileId, args.fileId)).orderBy(asc(annotations.id));
      return { annotations: rows.map(annotationToShape) };
    }
  }),
  listAllAnnotations: defineAction({
    description: "Lista todas as marca\xE7\xF5es da biblioteca, pra montar o backup.",
    request: object({}),
    response: object({ annotations: array(annotationShape) }),
    async handler(ctx) {
      const db = ctx.db();
      const rows = await db.select().from(annotations).orderBy(asc(annotations.id));
      return { annotations: rows.map(annotationToShape) };
    }
  }),
  saveAnnotation: defineAction({
    description: "Guarda um grifo, sublinhado ou desenho numa p\xE1gina, sem mexer no PDF original.",
    request: object({
      fileId: number2().int().positive(),
      page: number2().int().positive().max(1e5),
      kind: _enum(["highlight", "underline", "draw"]),
      color: string2().trim().min(4).max(20),
      width: number2().min(0.001).max(0.1).default(0.006),
      points: array(pointShape).min(1).max(2000)
    }),
    response: object({ annotation: annotationShape }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.insert(annotations).values({
        fileId: args.fileId,
        page: args.page,
        kind: args.kind,
        color: args.color,
        width: args.width,
        points: JSON.stringify(args.points)
      }).returning();
      if (!row)
        throw new Error("N\xE3o consegui guardar a marca\xE7\xE3o.");
      ctx.invalidateQueries();
      return { annotation: annotationToShape(row) };
    }
  }),
  deleteAnnotation: defineAction({
    description: "Apaga uma marca\xE7\xE3o da p\xE1gina.",
    request: object({ id: number2().int().positive() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(annotations).where(eq(annotations.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  clearAnnotations: defineAction({
    description: "Apaga todas as marca\xE7\xF5es de um arquivo.",
    request: object({ fileId: number2().int().positive() }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(annotations).where(eq(annotations.fileId, args.fileId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  getOutline: defineAction({
    description: "L\xEA o sum\xE1rio (\xEDndice de cap\xEDtulos) real do PDF, se ele tiver um.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1)
    }),
    response: object({
      totalPages: number2(),
      items: array(object({ title: string2(), page: number2(), depth: number2() }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Sum\xE1rio s\xF3 existe em PDF.");
      const doc = openPdf(decodePdf(args.dataBase64));
      try {
        const totalPages = doc.countPages();
        const items = [];
        const walk = (list, depth) => {
          if (!list || items.length >= 500)
            return;
          for (const item of list) {
            const title = (item.title ?? "").trim();
            let page = typeof item.page === "number" ? item.page + 1 : 0;
            if (!page && item.uri) {
              try {
                page = doc.resolveLink(item.uri) + 1;
              } catch {
                page = 0;
              }
            }
            if (title && page >= 1 && page <= totalPages) {
              items.push({ title, page, depth: Math.min(depth, 4) });
            }
            walk(item.down, depth + 1);
          }
        };
        walk(doc.loadOutline(), 0);
        return { totalPages, items };
      } finally {
        doc.destroy();
      }
    }
  }),
  getPageWords: defineAction({
    description: "Devolve as palavras de uma p\xE1gina com posi\xE7\xE3o, pra selecionar, copiar, ver significado ou traduzir.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      page: number2().int().positive().max(1e5)
    }),
    response: object({
      totalPages: number2(),
      source: _enum(["pdf", "ocr", "none"]),
      text: string2(),
      words: array(object({
        text: string2(),
        x: number2(),
        y: number2(),
        w: number2(),
        h: number2()
      }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Sele\xE7\xE3o de texto s\xF3 funciona em PDF.");
      const doc = openPdf(decodePdf(args.dataBase64));
      try {
        const totalPages = doc.countPages();
        const pageNo = Math.min(args.page, totalPages);
        const page = doc.loadPage(pageNo - 1);
        try {
          const bounds = page.getBounds();
          const pw = bounds[2] - bounds[0] || 1;
          const ph = bounds[3] - bounds[1] || 1;
          const words = [];
          let current = null;
          const flush = () => {
            if (current && current.text.trim()) {
              words.push({
                text: current.text,
                x: (current.x0 - bounds[0]) / pw,
                y: (current.y0 - bounds[1]) / ph,
                w: Math.max((current.x1 - current.x0) / pw, 0.005),
                h: Math.max((current.y1 - current.y0) / ph, 0.005)
              });
            }
            current = null;
          };
          const stext = page.toStructuredText();
          stext.walk({
            onChar(c, _origin, _font, _size, quad) {
              if (/\s/.test(c)) {
                flush();
                return;
              }
              const xs = [quad[0], quad[2], quad[4], quad[6]];
              const ys = [quad[1], quad[3], quad[5], quad[7]];
              const x0 = Math.min(...xs);
              const x1 = Math.max(...xs);
              const y0 = Math.min(...ys);
              const y1 = Math.max(...ys);
              if (current && Math.abs(y0 - current.y0) > Math.max(6, (current.y1 - current.y0) * 0.8)) {
                flush();
              }
              if (!current)
                current = { text: c, x0, y0, x1, y1 };
              else {
                current.text += c;
                current.x0 = Math.min(current.x0, x0);
                current.x1 = Math.max(current.x1, x1);
                current.y0 = Math.min(current.y0, y0);
                current.y1 = Math.max(current.y1, y1);
              }
            },
            endLine() {
              flush();
            }
          });
          flush();
          const text = stext.asText().trim();
          stext.destroy();
          if (words.length > 0) {
            return { totalPages, source: "pdf", text: text.slice(0, 20000), words: words.slice(0, 3000) };
          }
          const [ocr] = await db.select().from(ocrPages).where(and(eq(ocrPages.fileId, args.id), eq(ocrPages.page, pageNo)));
          if (ocr && ocr.text.trim()) {
            return {
              totalPages,
              source: "ocr",
              text: ocr.text.slice(0, 20000),
              words: ocr.text.split(/\s+/).filter(Boolean).slice(0, 3000).map((t) => ({ text: t, x: 0, y: 0, w: 0, h: 0 }))
            };
          }
          return { totalPages, source: "none", text: "", words: [] };
        } finally {
          page.destroy();
        }
      } finally {
        doc.destroy();
      }
    }
  }),
  lookupText: defineAction({
    description: "Busca online o significado e a tradu\xE7\xE3o de um trecho selecionado (s\xF3 o trecho \xE9 enviado, s\xF3 ao tocar).",
    request: object({
      text: string2().trim().min(1).max(500),
      mode: _enum(["meaning", "translate"]),
      target: _enum(["pt", "en"]).default("pt")
    }),
    response: object({
      result: string2(),
      example: string2(),
      detected: string2()
    }),
    async handler(ctx, args) {
      const schemaOut = object({
        result: string2(),
        example: string2(),
        detected: string2()
      });
      const prompt = args.mode === "meaning" ? `Explique em portugu\xEAs simples o significado de "${args.text}" no contexto mais comum. Se for uma palavra em outro idioma, diga tamb\xE9m a tradu\xE7\xE3o. D\xEA um exemplo curto de uso. Em "detected", diga o idioma do trecho.` : `Traduza "${args.text}" para ${args.target === "pt" ? "portugu\xEAs brasileiro" : "ingl\xEAs"}, mantendo o sentido natural. Se j\xE1 estiver nesse idioma, traduza para o outro. D\xEA um exemplo curto bil\xEDngue. Em "detected", diga o idioma original do trecho.`;
      try {
        return await ctx.inference.complete(prompt, { schema: schemaOut, timeout_secs: 60 });
      } catch {
        throw new Error("N\xE3o consegui consultar online agora. Confere a internet e tenta de novo.");
      }
    }
  }),
  listOcr: defineAction({
    description: "Lista as p\xE1ginas j\xE1 reconhecidas no OCR de um arquivo.",
    request: object({ fileId: number2().int().positive() }),
    response: object({
      pages: array(object({ page: number2(), text: string2() }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(ocrPages).where(eq(ocrPages.fileId, args.fileId)).orderBy(asc(ocrPages.page));
      return { pages: rows.map((r) => ({ page: r.page, text: r.text })) };
    }
  }),
  listAllOcr: defineAction({
    description: "Lista todo o texto de OCR da biblioteca, pra montar o backup.",
    request: object({}),
    response: object({
      pages: array(object({ fileId: number2(), page: number2(), text: string2() }))
    }),
    async handler(ctx) {
      const db = ctx.db();
      const rows = await db.select().from(ocrPages).orderBy(asc(ocrPages.id));
      return { pages: rows.map((r) => ({ fileId: r.fileId, page: r.page, text: r.text })) };
    }
  }),
  ocrPage: defineAction({
    description: "Reconhece o texto de uma p\xE1gina de PDF escaneado ou de uma foto (portugu\xEAs e ingl\xEAs) e guarda em cache.",
    request: object({
      id: number2().int().positive(),
      page: number2().int().positive().max(1e5).default(1),
      dataBase64: string2().min(1),
      imageMime: string2().max(60).optional(),
      force: boolean2().default(false)
    }),
    response: object({
      page: number2(),
      text: string2(),
      cached: boolean2(),
      totalPages: number2().nullable()
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (!args.force) {
        const [cached] = await db.select().from(ocrPages).where(and(eq(ocrPages.fileId, args.id), eq(ocrPages.page, args.page)));
        if (cached) {
          return { page: args.page, text: cached.text, cached: true, totalPages: row.pageCount };
        }
      }
      let imageBase64 = args.dataBase64;
      let mimeType = "image/jpeg";
      let totalPages = row.pageCount;
      if (row.mime === "application/pdf") {
        const doc = openPdf(decodePdf(args.dataBase64));
        try {
          totalPages = doc.countPages();
          const pageNo = Math.min(args.page, totalPages);
          const page = doc.loadPage(pageNo - 1);
          try {
            const pix = page.toPixmap(Matrix.scale(2.5, 2.5), ColorSpace.DeviceRGB, false);
            imageBase64 = Buffer.from(pix.asJPEG(85)).toString("base64");
            pix.destroy();
          } finally {
            page.destroy();
          }
        } finally {
          doc.destroy();
        }
      } else if (args.imageMime === "image/png") {
        mimeType = "image/png";
      }
      let text = "";
      try {
        const out = await ctx.inference.complete("Transcreva exatamente todo o texto vis\xEDvel nesta imagem, em portugu\xEAs ou ingl\xEAs, mantendo as quebras de linha e a ordem de leitura. N\xE3o comente, n\xE3o resuma e n\xE3o invente: se uma palavra estiver ileg\xEDvel, escreva [ileg\xEDvel]. Se n\xE3o houver texto, devolva texto vazio.", {
          schema: object({ text: string2() }),
          images: [{ dataBase64: imageBase64, mimeType }],
          timeout_secs: 180
        });
        text = out.text.trim().slice(0, 60000);
      } catch {
        throw new Error("O OCR falhou nessa p\xE1gina. Confere a internet e tenta de novo.");
      }
      const [existing] = await db.select().from(ocrPages).where(and(eq(ocrPages.fileId, args.id), eq(ocrPages.page, args.page)));
      if (existing) {
        await db.update(ocrPages).set({ text, updatedAt: new Date }).where(eq(ocrPages.id, existing.id));
      } else {
        await db.insert(ocrPages).values({ fileId: args.id, page: args.page, text });
      }
      ctx.invalidateQueries();
      return { page: args.page, text, cached: false, totalPages };
    }
  }),
  getLibraryExtras: defineAction({
    description: "Devolve a assinatura guardada e os ajustes do leitor.",
    request: object({}),
    response: object({
      signaturePngBase64: string2().nullable(),
      readerSettings: string2().nullable()
    }),
    async handler(ctx) {
      return {
        signaturePngBase64: await getSetting(ctx, "signature_png"),
        readerSettings: await getSetting(ctx, "reader_settings")
      };
    }
  }),
  saveSignature: defineAction({
    description: "Guarda a assinatura desenhada, s\xF3 na biblioteca do usu\xE1rio.",
    request: object({ pngBase64: string2().min(1).max(3000000) }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      await putSetting(ctx, "signature_png", args.pngBase64);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  deleteSignature: defineAction({
    description: "Apaga a assinatura guardada.",
    request: object({}),
    response: object({ ok: boolean2() }),
    async handler(ctx) {
      await putSetting(ctx, "signature_png", null);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  saveReaderSettings: defineAction({
    description: "Guarda os ajustes do leitor (p\xE1gina dupla, corte de margem e brilho).",
    request: object({ settings: string2().max(2000) }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      await putSetting(ctx, "reader_settings", args.settings);
      return { ok: true };
    }
  }),
  restoreLibraryExtras: defineAction({
    description: "Restaura assinatura e ajustes do leitor vindos de um backup.",
    request: object({
      signaturePngBase64: string2().max(3000000).nullable().default(null),
      readerSettings: string2().max(2000).nullable().default(null)
    }),
    response: object({ ok: boolean2() }),
    async handler(ctx, args) {
      if (args.signaturePngBase64)
        await putSetting(ctx, "signature_png", args.signaturePngBase64);
      if (args.readerSettings)
        await putSetting(ctx, "reader_settings", args.readerSettings);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  bakePdf: defineAction({
    description: "Gera um PDF novo com marca\xE7\xF5es achatadas, assinatura carimbada e textos de formul\xE1rio, preservando o original.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      name: string2().trim().min(1).max(200),
      includeAnnotations: boolean2().default(false),
      signature: object({
        pngBase64: string2().min(1).max(3000000),
        page: number2().int().positive().max(1e5),
        x: number2().min(0).max(1),
        y: number2().min(0).max(1),
        w: number2().min(0.03).max(1),
        h: number2().min(0.02).max(1)
      }).nullable().default(null),
      texts: array(object({
        page: number2().int().positive().max(1e5),
        text: string2().trim().min(1).max(500),
        x: number2().min(0).max(1),
        y: number2().min(0).max(1),
        w: number2().min(0.05).max(1),
        size: number2().min(8).max(48).default(14)
      })).max(50).default([])
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Isso s\xF3 funciona em PDF.");
      const doc = openPdfDocument(decodePdf(args.dataBase64));
      try {
        const total = doc.countPages();
        const byPage = new Map;
        if (args.includeAnnotations) {
          const rows = await db.select().from(annotations).where(eq(annotations.fileId, args.id)).orderBy(asc(annotations.id));
          for (const r of rows) {
            const list = byPage.get(r.page) ?? [];
            list.push(r);
            byPage.set(r.page, list);
          }
        }
        const pagesTouched = new Set([
          ...byPage.keys(),
          ...args.signature ? [args.signature.page] : [],
          ...args.texts.map((t) => t.page)
        ]);
        for (const pageNo of pagesTouched) {
          if (pageNo < 1 || pageNo > total)
            continue;
          const page = doc.loadPage(pageNo - 1);
          try {
            const bounds = page.getBounds();
            const ox = bounds[0];
            const oy = bounds[1];
            const pw = bounds[2] - bounds[0];
            const ph = bounds[3] - bounds[1];
            const X = (v) => ox + v * pw;
            const Y = (v) => oy + v * ph;
            for (const ann of byPage.get(pageNo) ?? []) {
              const shape = annotationToShape(ann);
              if (shape.points.length === 0)
                continue;
              const color = hexToRgb(shape.color);
              if (shape.kind === "draw") {
                const ink = page.createAnnotation("Ink");
                ink.setInkList([shape.points.map((pt) => [X(pt.x), Y(pt.y)])]);
                ink.setColor(color);
                ink.setBorderWidth(Math.max(1, shape.width * pw));
                ink.update();
              } else {
                const a = shape.points[0] ?? { x: 0, y: 0 };
                const b = shape.points[shape.points.length - 1] ?? a;
                const x0 = X(Math.min(a.x, b.x));
                const x1 = X(Math.max(a.x, b.x));
                const y0 = Y(Math.min(a.y, b.y));
                const y1 = Math.max(Y(Math.max(a.y, b.y)), y0 + 4);
                const annot = page.createAnnotation(shape.kind === "highlight" ? "Highlight" : "Underline");
                annot.setQuadPoints([[x0, y0, x1, y0, x0, y1, x1, y1]]);
                annot.setColor(color);
                if (shape.kind === "highlight")
                  annot.setOpacity(0.45);
                annot.update();
              }
            }
            if (args.signature && args.signature.page === pageNo) {
              const sig = args.signature;
              const srcImage = new Image(new Uint8Array(Buffer.from(sig.pngBase64, "base64")));
              const srcPix = srcImage.toPixmap();
              const sw = srcPix.getWidth();
              const sh = srcPix.getHeight();
              const sn = srcPix.getNumberOfComponents();
              const sStride = srcPix.getStride();
              const sPx = srcPix.getPixels();
              const rgbPix = new Pixmap(ColorSpace.DeviceRGB, [0, 0, sw, sh], false);
              rgbPix.clear(255);
              const rPx = rgbPix.getPixels();
              const rStride = rgbPix.getStride();
              for (let y = 0;y < sh; y++) {
                for (let x = 0;x < sw; x++) {
                  const i = y * sStride + x * sn;
                  const j = y * rStride + x * 3;
                  const alpha = sn >= 4 ? (sPx[i + 3] ?? 255) / 255 : 1;
                  for (let c = 0;c < 3; c++) {
                    const v = sPx[i + c] ?? 255;
                    rPx[j + c] = Math.round(v * alpha + 255 * (1 - alpha));
                  }
                }
              }
              const image = new Image(rgbPix);
              srcPix.destroy();
              srcImage.destroy();
              const stamp = page.createAnnotation("Stamp");
              stamp.setRect([X(sig.x), Y(sig.y), X(sig.x + sig.w), Y(sig.y + sig.h)]);
              stamp.setStampImage(image);
              stamp.update();
              image.destroy();
              rgbPix.destroy();
            }
            for (const t of args.texts.filter((x) => x.page === pageNo)) {
              const ft = page.createAnnotation("FreeText");
              const height = Math.max(24, t.size * 2.2);
              ft.setRect([X(t.x), Y(t.y), X(Math.min(1, t.x + t.w)), Y(t.y) + height]);
              ft.setContents(t.text);
              ft.setDefaultAppearance("Helv", t.size, [0, 0, 0]);
              ft.update();
            }
            page.update();
          } finally {
            page.destroy();
          }
        }
        doc.bake(true, true);
        const bytes = savePdfBytes(doc, "compress,garbage=4");
        const name = /\.pdf$/i.test(args.name) ? args.name : `${args.name}.pdf`;
        const created = await storeFile(ctx, name, "application/pdf", bytes);
        ctx.invalidateQueries();
        return { file: await toShape(ctx, created) };
      } finally {
        doc.destroy();
      }
    }
  }),
  protectPdf: defineAction({
    description: "Gera uma c\xF3pia do PDF protegida com senha, preservando o original.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      password: string2().min(4).max(100)
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Senha s\xF3 d\xE1 pra p\xF4r em PDF.");
      const doc = openPdfDocument(decodePdf(args.dataBase64));
      try {
        if (doc.needsPassword()) {
          throw new Error("Esse PDF j\xE1 tem senha. Tira a senha primeiro, com a senha certa.");
        }
        const esc = args.password.replace(/\\/g, "\\\\").replace(/,/g, "\\,");
        const bytes = savePdfBytes(doc, `compress,encrypt=aes-256,user-password=${esc},owner-password=${esc}`);
        const check = Document.openDocument(bytes, "application/pdf");
        const ok = check.needsPassword() && check.authenticatePassword(args.password) !== 0;
        check.destroy();
        if (!ok)
          throw new Error("N\xE3o consegui proteger esse PDF. Tenta de novo.");
        const base = row.name.replace(/\.pdf$/i, "");
        const created = await storeFile(ctx, `${base} (protegido).pdf`, "application/pdf", bytes);
        ctx.invalidateQueries();
        return { file: await toShape(ctx, created) };
      } finally {
        doc.destroy();
      }
    }
  }),
  unprotectPdf: defineAction({
    description: "Gera uma c\xF3pia sem senha, s\xF3 se a senha informada for a certa. Nunca quebra senha desconhecida.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      password: string2().min(1).max(100)
    }),
    response: object({ file: fileShape }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Isso s\xF3 funciona em PDF.");
      const doc = openPdfDocument(decodePdf(args.dataBase64));
      try {
        if (!doc.needsPassword()) {
          throw new Error("Esse PDF n\xE3o tem senha de abertura.");
        }
        if (doc.authenticatePassword(args.password) === 0) {
          throw new Error("Senha errada. S\xF3 tiro a senha com a senha certa, que tu sabe.");
        }
        const bytes = savePdfBytes(doc, "compress,encrypt=none");
        const check = Document.openDocument(bytes, "application/pdf");
        const ok = !check.needsPassword() && check.countPages() > 0;
        check.destroy();
        if (!ok)
          throw new Error("N\xE3o consegui tirar a senha. Tenta de novo.");
        const base = row.name.replace(/\.pdf$/i, "").replace(/ \(protegido\)$/i, "");
        const created = await storeFile(ctx, `${base} (sem senha).pdf`, "application/pdf", bytes);
        ctx.invalidateQueries();
        return { file: await toShape(ctx, created) };
      } finally {
        doc.destroy();
      }
    }
  }),
  compressPdf: defineAction({
    description: "Comprime o PDF numa c\xF3pia nova e devolve o tamanho antes e depois. Forte vira imagem e perde a busca.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      level: _enum(["leve", "forte"]).default("leve")
    }),
    response: object({
      file: fileShape,
      beforeBytes: number2(),
      afterBytes: number2()
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Comprimir assim s\xF3 funciona em PDF.");
      const source = decodePdf(args.dataBase64);
      let bytes;
      if (args.level === "leve") {
        const doc = openPdfDocument(source);
        try {
          if (doc.needsPassword())
            throw new Error("Esse PDF tem senha. Tira a senha primeiro.");
          bytes = savePdfBytes(doc, "compress,garbage=deduplicate,compress-images,compress-fonts");
        } finally {
          doc.destroy();
        }
      } else {
        const doc = openPdf(source);
        const out = new PDFDocument;
        try {
          if (doc.needsPassword())
            throw new Error("Esse PDF tem senha. Tira a senha primeiro.");
          const total = Math.min(doc.countPages(), 300);
          for (let i = 0;i < total; i++) {
            const page = doc.loadPage(i);
            try {
              const bounds = page.getBounds();
              const pix = page.toPixmap(Matrix.scale(1.6, 1.6), ColorSpace.DeviceRGB, false);
              const jpeg = new Uint8Array(pix.asJPEG(62));
              const w = pix.getWidth();
              const h = pix.getHeight();
              pix.destroy();
              const image = new Image(jpeg);
              const imgObj = out.addImage(image);
              image.destroy();
              const pw = bounds[2] - bounds[0];
              const ph = bounds[3] - bounds[1];
              const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
              const pageObj = out.addPage([0, 0, pw, ph], 0, { XObject: { Im0: imgObj } }, content);
              out.insertPage(-1, pageObj);
            } finally {
              page.destroy();
            }
          }
          bytes = savePdfBytes(out, "compress,garbage=4");
        } finally {
          out.destroy();
          doc.destroy();
        }
      }
      if (bytes.byteLength >= source.byteLength) {
        const kb = (n) => n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
        throw new Error(`N\xE3o diminuiu nesse n\xEDvel (${kb(source.byteLength)} viraria ${kb(bytes.byteLength)}), ent\xE3o n\xE3o guardei c\xF3pia nenhuma. Esse PDF j\xE1 est\xE1 enxuto${args.level === "forte" ? " \u2014 tenta o n\xEDvel leve" : ""}.`);
      }
      const base = row.name.replace(/\.pdf$/i, "");
      const created = await storeFile(ctx, `${base} (comprimido).pdf`, "application/pdf", bytes);
      ctx.invalidateQueries();
      return { file: await toShape(ctx, created), beforeBytes: source.byteLength, afterBytes: bytes.byteLength };
    }
  }),
  splitPdf: defineAction({
    description: "Divide um PDF guardado em arquivos separados, por intervalos de p\xE1ginas ou p\xE1gina a p\xE1gina, guardando cada parte na biblioteca sem mexer no original.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1),
      mode: _enum(["ranges", "each"]),
      ranges: array(object({
        from: number2().int().positive().max(1e5),
        to: number2().int().positive().max(1e5)
      })).max(60).default([])
    }),
    response: object({ files: array(fileShape), totalPages: number2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Dividir assim s\xF3 funciona em PDF.");
      const src = openPdfDocument(decodePdf(args.dataBase64));
      try {
        if (src.needsPassword()) {
          throw new Error("Esse PDF tem senha. Tira a senha primeiro, com a senha certa.");
        }
        const totalPages = src.countPages();
        if (totalPages < 2)
          throw new Error("Esse PDF s\xF3 tem uma p\xE1gina, n\xE3o tem o que dividir.");
        let parts;
        if (args.mode === "each") {
          if (totalPages > 200) {
            throw new Error(`P\xE1gina a p\xE1gina criaria ${totalPages} arquivos. O limite \xE9 200 \u2014 usa intervalos ou blocos de p\xE1ginas.`);
          }
          parts = Array.from({ length: totalPages }, (_, i) => ({ from: i + 1, to: i + 1 }));
        } else {
          if (!args.ranges.length)
            throw new Error("Escolhe pelo menos um intervalo de p\xE1ginas.");
          parts = args.ranges.map((r) => {
            if (r.to < r.from) {
              throw new Error(`Intervalo ${r.from}-${r.to} est\xE1 invertido. A primeira p\xE1gina tem que ser menor.`);
            }
            if (r.from > totalPages) {
              throw new Error(`A p\xE1gina ${r.from} n\xE3o existe: esse PDF tem ${totalPages} p\xE1ginas.`);
            }
            return { from: r.from, to: Math.min(r.to, totalPages) };
          });
        }
        const base = row.name.replace(/\.pdf$/i, "");
        const created = [];
        for (const part of parts) {
          const out = new PDFDocument;
          try {
            for (let p = part.from;p <= part.to; p++)
              out.graftPage(-1, src, p - 1);
            const bytes = savePdfBytes(out, "compress");
            const label = part.from === part.to ? `p\xE1gina ${part.from}` : `p\xE1ginas ${part.from}-${part.to}`;
            created.push(await storeFile(ctx, `${base} - ${label}.pdf`, "application/pdf", bytes, {
              folder: row.folder
            }));
          } finally {
            out.destroy();
          }
        }
        ctx.invalidateQueries();
        return {
          files: await Promise.all(created.map((r) => toShape(ctx, r))),
          totalPages
        };
      } finally {
        src.destroy();
      }
    }
  }),
  annotationTexts: defineAction({
    description: "L\xEA o texto que ficou debaixo de cada grifo e sublinhado, pra montar o resumo das anota\xE7\xF5es com o trecho citado.",
    request: object({
      id: number2().int().positive(),
      dataBase64: string2().min(1)
    }),
    response: object({
      items: array(object({
        id: number2(),
        page: number2(),
        kind: _enum(["highlight", "underline", "draw"]),
        text: string2()
      }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const [row] = await db.select().from(files).where(eq(files.id, args.id));
      if (!row)
        throw new Error("Arquivo n\xE3o encontrado.");
      if (row.mime !== "application/pdf")
        throw new Error("Isso s\xF3 funciona em PDF.");
      const annRows = await db.select().from(annotations).where(eq(annotations.fileId, args.id)).orderBy(asc(annotations.page), asc(annotations.id)).limit(2000);
      const doc = openPdf(decodePdf(args.dataBase64));
      try {
        const totalPages = doc.countPages();
        const byPage = new Map;
        for (const ann of annRows) {
          const list = byPage.get(ann.page) ?? [];
          list.push(ann);
          byPage.set(ann.page, list);
        }
        const textById = new Map;
        for (const [pageNo, anns] of byPage) {
          const wanted = anns.filter((a) => a.kind !== "draw");
          if (!wanted.length || pageNo < 1 || pageNo > totalPages)
            continue;
          const page = doc.loadPage(pageNo - 1);
          try {
            const bounds = page.getBounds();
            const pw = bounds[2] - bounds[0] || 1;
            const ph = bounds[3] - bounds[1] || 1;
            const boxes = wanted.map((ann) => {
              const { points } = annotationToShape(ann);
              const xs = points.map((p) => p.x);
              const ys = points.map((p) => p.y);
              return {
                id: ann.id,
                x0: Math.min(...xs, 1),
                x1: Math.max(...xs, 0),
                y0: Math.min(...ys, 1) - 0.012,
                y1: Math.max(...ys, 0) + 0.012,
                chars: []
              };
            });
            const stext = page.toStructuredText();
            stext.walk({
              onChar(c, _origin, _font, _size, quad) {
                const cx = ((quad[0] + quad[2] + quad[4] + quad[6]) / 4 - bounds[0]) / pw;
                const cy = ((quad[1] + quad[3] + quad[5] + quad[7]) / 4 - bounds[1]) / ph;
                for (const box of boxes) {
                  if (cx >= box.x0 - 0.004 && cx <= box.x1 + 0.004 && cy >= box.y0 && cy <= box.y1) {
                    box.chars.push(c);
                  }
                }
              },
              endLine() {
                for (const box of boxes) {
                  if (box.chars.length && box.chars[box.chars.length - 1] !== " ") {
                    box.chars.push(" ");
                  }
                }
              }
            });
            stext.destroy();
            for (const box of boxes) {
              textById.set(box.id, box.chars.join("").replace(/\s+/g, " ").trim().slice(0, 2000));
            }
          } finally {
            page.destroy();
          }
        }
        return {
          items: annRows.map((ann) => ({
            id: ann.id,
            page: ann.page,
            kind: ann.kind,
            text: textById.get(ann.id) ?? ""
          }))
        };
      } finally {
        doc.destroy();
      }
    }
  }),
  traduzirInterface: defineAction({
    description: "Traduz textos da interface do portugu\xEAs pro idioma escolhido, em lote e com cache, pra interface inteira mudar de idioma.",
    request: object({
      lang: _enum(["en", "es", "ja", "de", "fr", "zh", "ko", "hi", "ru"]),
      textos: array(string2().min(1).max(700)).min(1).max(40)
    }),
    response: object({ ok: boolean2(), traducoes: array(string2()) }),
    async handler(ctx, args) {
      const nomes = {
        en: "ingl\xEAs",
        es: "espanhol",
        ja: "japon\xEAs",
        de: "alem\xE3o",
        fr: "franc\xEAs",
        zh: "chin\xEAs simplificado",
        ko: "coreano",
        hi: "hindi",
        ru: "russo"
      };
      const chave = `traducoes_interface_${args.lang}`;
      let cache = {};
      try {
        const bruto = JSON.parse(await getSetting(ctx, chave) ?? "{}");
        if (bruto && typeof bruto === "object" && !Array.isArray(bruto)) {
          cache = bruto;
        }
      } catch {
        cache = {};
      }
      const faltando = [...new Set(args.textos.filter((t) => !cache[t]))];
      if (faltando.length) {
        try {
          const out = await ctx.inference.complete(`Traduza cada texto de interface de app abaixo, do portugu\xEAs brasileiro para ${nomes[args.lang]}, de forma curta e natural, como r\xF3tulo de bot\xE3o/menu de um leitor de PDF. Mantenha n\xFAmeros, s\xEDmbolos, retic\xEAncias e nomes pr\xF3prios (Mestre, NakSource, PDF, OCR, JPG, PNG) exatamente como est\xE3o. Devolva as tradu\xE7\xF5es na mesma ordem e quantidade dos textos, sem coment\xE1rios.

Textos:
${faltando.map((t, i) => `${i + 1}. ${JSON.stringify(t)}`).join(`
`)}`, { schema: object({ traducoes: array(string2()) }), timeout_secs: 90 });
          if (out.traducoes.length === faltando.length) {
            faltando.forEach((t, i) => {
              const traducao = out.traducoes[i]?.trim();
              if (traducao)
                cache[t] = traducao.slice(0, 900);
            });
            const entradas = Object.entries(cache);
            const enxuto = entradas.length > 4000 ? Object.fromEntries(entradas.slice(-4000)) : cache;
            await putSetting(ctx, chave, JSON.stringify(enxuto)).catch(() => {
              return;
            });
          }
        } catch {
          return { ok: false, traducoes: args.textos.map((t) => cache[t] ?? t) };
        }
      }
      return { ok: true, traducoes: args.textos.map((t) => cache[t] ?? t) };
    }
  })
};
export {
  Actions
};
