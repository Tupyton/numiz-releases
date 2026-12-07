// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: (x0,x1) => x0.observe(x1),
      AF: x0 => x0.wheelDeltaY,
      AG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      AH: x0 => x0.click(),
      AI: x0 => new Uint8Array(x0),
      AJ: (x0,x1) => x0.createObjectURL(x1),
      AK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      AL: x0 => x0.cancel(),
      AM: (x0,x1) => x0.call(x1),
      AN: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      AO: (x0,x1,x2) => x0.write(x1,x2),
      AP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      AQ: () => globalThis.navigator.deviceMemory,
      AR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AS: x0 => x0.message,
      AT: (x0,x1) => { x0.text = x1 },
      AU: x0 => x0.displayName,
      AV: x0 => x0.nanoseconds,
      AW: () => globalThis.firebase_firestore.or,
      B: s => printToConsole(s),
      BB: b => !!b,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      BF: x0 => x0.wheelDeltaX,
      BG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      BH: (x0,x1) => x0.getElementsByClassName(x1),
      BI: (x0,x1,x2) => x0.slice(x1,x2),
      BJ: x0 => x0.URL,
      BK: x0 => x0.send(),
      BL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      BM: x0 => x0.locks,
      BN: (x0,x1) => x0.sqlite3_changes(x1),
      BO: x0 => x0.createSyncAccessHandle(),
      BP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      BQ: x0 => x0.canvasKitMaximumSurfaces,
      BR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BS: x0 => x0.type,
      BT: x0 => x0.trustedTypes,
      BU: x0 => x0.hints,
      BV: x0 => x0.seconds,
      BW: x0 => globalThis.firebase_firestore.limitToLast(x0),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: x0 => new ResizeObserver(x0),
      CF: x0 => x0.key,
      CG: o => Object.keys(o),
      CH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      CI: (x0,x1) => x0.decode(x1),
      CJ: x0 => new Blob(x0),
      CK: x0 => x0.type,
      CL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      CM: () => globalThis.navigator,
      CN: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      CO: x0 => ({create: x0}),
      CP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      CQ: x0 => x0.hostElement,
      CR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CS: x0 => x0.error_description,
      CT: (x0,x1) => { x0.crossOrigin = x1 },
      CU: x0 => x0.tenantId,
      CV: () => globalThis.firebase_firestore.Timestamp,
      CW: x0 => globalThis.firebase_firestore.limit(x0),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (x0,x1) => x0.getPropertyValue(x1),
      DF: x0 => x0.identifier,
      DG: x0 => x0.state,
      DH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      DI: (x0,x1) => x0.adoptText(x1),
      DJ: x0 => x0.close(),
      DK: x0 => x0.response,
      DL: (x0,x1) => x0.speak(x1),
      DM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DN: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      DO: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      DP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      DQ: x0 => x0.location,
      DR: (x0,x1) => { x0.onerror = x1 },
      DS: x0 => x0.expires_in,
      DT: (x0,x1) => { x0.type = x1 },
      DU: x0 => x0.phoneNumber,
      DV: () => globalThis.firebase_firestore.DocumentReference,
      DW: () => globalThis.firebase_firestore.endBefore,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: x0 => globalThis.parseFloat(x0),
      EF: x0 => x0.touches,
      EG: x0 => x0.hash,
      EH: (x0,x1) => x0.dispatchEvent(x1),
      EI: x0 => x0.first(),
      EJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      EK: (x0,x1) => { x0.responseType = x1 },
      EL: (x0,x1) => { x0.onerror = x1 },
      EM: (x0,x1) => x0.postMessage(x1),
      EN: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      EO: x0 => ({create: x0}),
      EP: (x0,x1) => x0.getBigInt64(x1),
      EQ: (x0,x1) => x0.getModifierState(x1),
      ER: (x0,x1) => { x0.oncancel = x1 },
      ES: x0 => x0.error,
      ET: x0 => x0.providerId,
      EU: x0 => x0.email,
      EV: x0 => x0.path,
      EW: () => globalThis.firebase_firestore.endAt,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: (x0,x1) => x0.getComputedStyle(x1),
      FF: x0 => x0.pressure,
      FG: x0 => x0.state,
      FH: (x0,x1) => x0.createEvent(x1),
      FI: x0 => x0.next(),
      FJ: (x0,x1) => x0.decode(x1),
      FK: x0 => x0.vendor,
      FL: (x0,x1) => { x0.onend = x1 },
      FM: x0 => x0.close(),
      FN: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      FO: (x0,x1,x2) => x0.getDirectoryHandle(x1,x2),
      FP: (x0,x1) => x0.getInt32(x1),
      FQ: x0 => x0.metaKey,
      FR: (x0,x1) => { x0.onchange = x1 },
      FS: x0 => x0.access_token,
      FT: x0 => x0.uid,
      FU: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      FV: x0 => x0.ref,
      FW: () => globalThis.firebase_firestore.startAfter,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: x0 => x0.documentElement,
      GF: x0 => x0.tiltY,
      GG: (x0,x1) => x0.go(x1),
      GH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      GI: x0 => x0.current(),
      GJ: x0 => x0.displayHeight,
      GK: x0 => x0.navigator,
      GL: (x0,x1) => { x0.lang = x1 },
      GM: (x0,x1) => ({i: x0,p: x1}),
      GN: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      GO: (x0,x1) => new URL(x0,x1),
      GP: (x0,x1) => x0.read(x1),
      GQ: x0 => x0.altKey,
      GR: x0 => x0.type,
      GS: (x0,x1,x2) => x0.hasGrantedAllScopes(x1,x2),
      GT: x0 => x0.providerData,
      GU: x0 => x0.customData,
      GV: (x0,x1) => x0.get(x1),
      GW: () => globalThis.firebase_firestore.startAt,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: x0 => x0.computedStyleMap(),
      HF: x0 => x0.tiltX,
      HG: x0 => x0.parentElement,
      HH: x0 => x0.readText(),
      HI: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      HJ: x0 => x0.displayWidth,
      HK: () => globalThis.window,
      HL: () => globalThis.SpeechSynthesisUtterance,
      HM: () => new Array(),
      HN: x0 => globalThis.Number(x0),
      HO: x0 => x0.pathname,
      HP: (x0,x1,x2) => x0.read(x1,x2),
      HQ: x0 => x0.ctrlKey,
      HR: x0 => x0.lastModified,
      HS: () => globalThis.google.accounts.oauth2,
      HT: x0 => x0.tenantId,
      HU: x0 => x0.message,
      HV: (x0,x1) => globalThis.firebase_firestore.doc(x0,x1),
      HW: (x0,x1) => globalThis.firebase_firestore.orderBy(x0,x1),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: (x0,x1) => x0.get(x1),
      IF: x0 => x0.pointerType,
      IG: (x0,x1) => x0.querySelectorAll(x1),
      IH: x0 => x0.clipboard,
      II: x0 => x0.v8BreakIterator,
      IJ: x0 => x0.duration,
      IK: x0 => new Blob(x0),
      IL: () => globalThis.speechSynthesis,
      IM: (x0,x1) => ({c: x0,r: x1}),
      IN: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      IO: x0 => x0.getDirectory(),
      IP: x0 => x0.flush(),
      IQ: x0 => x0.isComposing,
      IR: x0 => x0.name,
      IS: x0 => x0.disableAutoSelect(),
      IT: x0 => x0.refreshToken,
      IU: x0 => x0.code,
      IV: (x0,x1) => x0.delete(x1),
      IW: x0 => x0.path,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: (o, p) => p in o,
      JF: x0 => x0.pointerId,
      JG: (x0,x1) => x0.requestAnimationFrame(x1),
      JH: (x0,x1) => x0.writeText(x1),
      JI: () => globalThis.Intl,
      JJ: x0 => x0.image,
      JK: x0 => ({type: x0}),
      JL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      JM: (x0,x1) => { x0.onmessage = x1 },
      JN: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      JO: x0 => x0.storage,
      JP: () => globalThis.WebAssembly,
      JQ: x0 => x0.code,
      JR: (x0,x1) => x0.item(x1),
      JS: (x0,x1) => x0.removeItem(x1),
      JT: x0 => x0.photoURL,
      JU: x0 => globalThis.firebase_auth.signInAnonymously(x0),
      JV: (x0,x1) => globalThis.firebase_firestore.getFirestore(x0,x1),
      JW: (x0,x1) => globalThis.firebase_firestore.collection(x0,x1),
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: (x0,x1) => { x0.textContent = x1 },
      KF: x0 => x0.getCoalescedEvents(),
      KG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KH: x0 => x0.unlock(),
      KI: (x0,x1) => x0.segment(x1),
      KJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      KK: (x0,x1) => new Blob(x0,x1),
      KL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KM: (o, a) => o == a,
      KN: (x0,x1) => x0.sqlite3_column_count(x1),
      KO: () => globalThis.navigator,
      KP: x0 => x0.href,
      KQ: x0 => x0.repeat,
      KR: x0 => x0.length,
      KS: x0 => x0.localStorage,
      KT: x0 => x0.phoneNumber,
      KU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KV: (x0,x1,x2) => x0.set(x1,x2),
      KW: x0 => x0.length,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: (x0,x1) => x0.getModifierState(x1),
      LG: x0 => x0.now(),
      LH: (x0,x1) => x0.lock(x1),
      LI: x0 => x0.index,
      LJ: x0 => new window.ImageDecoder(x0),
      LK: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      LL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LM: (o, t) => typeof o === t,
      LN: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      LO: (x0,x1) => globalThis.fetch(x0,x1),
      LP: (x0,x1) => x0.openCursor(x1),
      LQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LR: x0 => x0.files,
      LS: x0 => x0.sessionStorage,
      LT: x0 => x0.lastSignInTime,
      LU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LV: x0 => new firebase_firestore.FieldPath(x0),
      LW: x0 => x0.getReader(),
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: x0 => x0.matches,
      MF: s => s.trimLeft(),
      MG: x0 => x0.performance,
      MH: x0 => x0.orientation,
      MI: x0 => x0.next(),
      MJ: x0 => x0.name,
      MK: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      ML: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      MM: x0 => x0.r,
      MN: (x0,x1) => x0.sqlite3_close_v2(x1),
      MO: (x0,x1) => x0.sqlite3session_delete(x1),
      MP: x0 => x0.arrayBuffer(),
      MQ: x0 => x0.userAgent,
      MR: x0 => x0.target,
      MS: (x0,x1) => x0.getRandomValues(x1),
      MT: x0 => x0.creationTime,
      MU: x0 => x0.hostname,
      MV: (x0,x1) => new firebase_firestore.FieldPath(x0,x1),
      MW: x0 => x0.value,
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: x0 => x0.getBoundingClientRect(),
      NE: (x0,x1) => x0.matchMedia(x1),
      NF: s => s.toUpperCase(),
      NG: (d, digits) => d.toFixed(digits),
      NH: (x0,x1) => x0.querySelector(x1),
      NI: x0 => x0.value,
      NJ: x0 => x0.repetitionCount,
      NK: () => new AbortController(),
      NL: x0 => x0.start(),
      NM: x0 => x0.c,
      NN: (x0,x1,x2,x3,x4,x5,x6) => x0.dart_sqlite3_create_function_v2(x1,x2,x3,x4,x5,x6),
      NO: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      NP: () => globalThis.Blob,
      NQ: (x0,x1) => x0.canShare(x1),
      NR: (x0,x1) => x0.replaceChildren(x1),
      NS: (x0,x1,x2,x3) => x0.encrypt(x1,x2,x3),
      NT: x0 => x0.metadata,
      NU: x0 => x0.location,
      NV: (x0,x1,x2) => new firebase_firestore.FieldPath(x0,x1,x2),
      NW: x0 => x0.done,
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: x0 => x0.matches,
      OF: x0 => x0.pop(),
      OG: x0 => x0.maxHeight,
      OH: (x0,x1) => { x0.title = x1 },
      OI: x0 => x0.done,
      OJ: x0 => x0.frameCount,
      OK: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      OL: (x0,x1) => { x0.onend = x1 },
      OM: x0 => x0.p,
      ON: (x0,x1,x2,x3) => x0.sqlite3_result_error(x1,x2,x3),
      OO: (x0,x1) => x0.unregister(x1),
      OP: x0 => x0.value,
      OQ: (x0,x1) => x0.share(x1),
      OR: (x0,x1,x2) => x0.setAttribute(x1,x2),
      OS: (x0,x1,x2) => x0.setItem(x1,x2),
      OT: x0 => x0.isAnonymous,
      OU: x0 => x0.token,
      OV: (x0,x1,x2,x3) => new firebase_firestore.FieldPath(x0,x1,x2,x3),
      OW: x0 => x0.read(),
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      PE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      PF: x0 => x0.flags,
      PG: x0 => x0.maxWidth,
      PH: (x0,x1) => x0.vibrate(x1),
      PI: (o, m, a) => o[m].apply(o, a),
      PJ: x0 => x0.selectedTrack,
      PK: (x0,x1) => globalThis.fetch(x0,x1),
      PL: (x0,x1) => { x0.onerror = x1 },
      PM: x0 => x0.i,
      PN: (x0,x1,x2) => x0.sqlite3_result_subtype(x1,x2),
      PO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PP: x0 => x0.key,
      PQ: x0 => x0.message,
      PR: (x0,x1) => { x0.accept = x1 },
      PS: x0 => x0.subtle,
      PT: x0 => x0.emailVerified,
      PU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PV: (x0,x1,x2,x3,x4) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4),
      PW: x0 => x0.body,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: Date.now,
      QE: f => f.dartFunction,
      QF: (a, s) => a.join(s),
      QG: x0 => x0.minHeight,
      QH: x0 => x0.arrayBuffer(),
      QI: x0 => x0.iterator,
      QJ: x0 => x0.completed,
      QK: (x0,x1) => x0.get(x1),
      QL: x0 => x0.error,
      QM: x0 => x0.port1,
      QN: (x0,x1,x2,x3,x4) => x0.sqlite3_result_blob64(x1,x2,x3,x4),
      QO: x0 => new FinalizationRegistry(x0),
      QP: x0 => x0.continue(),
      QQ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      QR: (x0,x1) => { x0.multiple = x1 },
      QS: (x0,x1) => x0.getItem(x1),
      QT: x0 => x0.email,
      QU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QV: (x0,x1,x2,x3,x4,x5) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5),
      QW: x0 => x0.assetBase,
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: (handle) => clearTimeout(handle),
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: (x0,x1) => x0.error(x1),
      RG: x0 => x0.minWidth,
      RH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      RI: () => globalThis.Symbol,
      RJ: x0 => x0.ready,
      RK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      RL: (x0,x1) => { x0.onresult = x1 },
      RM: (x0,x1,x2) => x0.transaction(x1,x2),
      RN: (x0,x1,x2,x3,x4) => x0.sqlite3_result_text(x1,x2,x3,x4),
      RO: () => globalThis.FinalizationRegistry,
      RP: x0 => x0.error,
      RQ: (x0,x1) => x0.createElement(x1),
      RR: (x0,x1) => { x0.type = x1 },
      RS: (x0,x1,x2,x3,x4,x5,x6,x7) => x0.unwrapKey(x1,x2,x3,x4,x5,x6,x7),
      RT: x0 => x0.displayName,
      RU: (x0,x1,x2) => globalThis.firebase_app_check.onTokenChanged(x0,x1,x2),
      RV: (x0,x1,x2,x3,x4,x5,x6) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6),
      RW: x0 => x0.loader,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: (x0,x1) => x0.closest(x1),
      SE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SF: () => globalThis.console,
      SG: (x0,x1) => x0.removeProperty(x1),
      SH: x0 => x0.status,
      SI: (x0,x1) => new Intl.Segmenter(x0,x1),
      SJ: x0 => x0.tracks,
      SK: (x0,x1) => x0.forEach(x1),
      SL: (x0,x1) => x0.item(x1),
      SM: x0 => x0.close(),
      SN: (x0,x1,x2) => x0.sqlite3_result_double(x1,x2),
      SO: (x0,x1) => x0.sqlite3changeset_finalize(x1),
      SP: x0 => x0.result,
      SQ: x0 => x0.click(),
      SR: (x0,x1) => x0.getAttribute(x1),
      SS: (x0,x1,x2,x3,x4,x5) => x0.importKey(x1,x2,x3,x4,x5),
      ST: x0 => globalThis.firebase_auth.multiFactor(x0),
      SU: x0 => new firebase_app_check.ReCaptchaV3Provider(x0),
      SV: (x0,x1,x2,x3,x4,x5,x6,x7) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6,x7),
      SW: () => globalThis._flutter,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: x0 => x0.bottom,
      TE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      TF: s => s.trimRight(),
      TG: (x0,x1) => x0.add(x1),
      TH: (x0,x1) => x0.fetch(x1),
      TI: x0 => x0.Segmenter,
      TJ: () => globalThis.window.ImageDecoder,
      TK: x0 => x0.name,
      TL: (x0,x1) => x0.item(x1),
      TM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      TN: (x0,x1,x2) => x0.sqlite3_result_int64(x1,x2),
      TO: x0 => x0.exports,
      TP: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      TQ: x0 => x0.remove(),
      TR: (x0,x1) => x0.debug(x1),
      TS: (x0,x1,x2,x3) => x0.generateKey(x1,x2,x3),
      TT: x0 => x0.toJSON(),
      TU: x0 => new firebase_app_check.ReCaptchaEnterpriseProvider(x0),
      TV: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6,x7,x8),
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: x0 => x0.top,
      UE: (o, i) => o[i],
      UF: x0 => x0.blur(),
      UG: x0 => x0.data,
      UH: x0 => x0.content,
      UI: x0 => x0.buffer,
      UJ: (o, p) => p in o,
      UK: x0 => x0.statusText,
      UL: x0 => x0.transcript,
      UM: () => globalThis.Promise.resolve(),
      UN: (x0,x1) => x0.sqlite3_result_null(x1),
      UO: x0 => x0.call(),
      UP: x0 => x0.length,
      UQ: (o, a) => o + a,
      UR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      US: (x0,x1,x2,x3,x4) => x0.wrapKey(x1,x2,x3,x4),
      UT: x0 => x0.currentUser,
      UU: x0 => ({provider: x0}),
      UV: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6,x7,x8,x9),
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: x0 => x0.right,
      VE: o => o.length,
      VF: x0 => x0.button,
      VG: (x0,x1) => { x0.scrollTop = x1 },
      VH: x0 => x0.document,
      VI: x0 => x0.wasmMemory,
      VJ: x0 => x0.groups,
      VK: x0 => x0.url,
      VL: x0 => x0.length,
      VM: (x0,x1) => x0.then(x1),
      VN: (x0,x1) => x0.sqlite3_value_blob(x1),
      VO: x0 => x0.instance,
      VP: (x0,x1) => x0.get(x1),
      VQ: x0 => x0.children,
      VR: x0 => ({createScriptURL: x0}),
      VS: (x0,x1,x2) => x0.exportKey(x1,x2),
      VT: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      VU: (x0,x1) => globalThis.firebase_app_check.initializeAppCheck(x0,x1),
      VV: () => globalThis.firebase_firestore.documentId(),
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: x0 => x0.left,
      WE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      WF: x0 => x0.innerHeight,
      WG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      WH: (x0,x1) => x0.getRandomValues(x1),
      WI: () => globalThis.window._flutter_skwasmInstance,
      WJ: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      WK: x0 => x0.status,
      WL: x0 => x0.isFinal,
      WM: x0 => x0.abort(),
      WN: (x0,x1) => x0.sqlite3_value_bytes(x1),
      WO: (x0,x1,x2) => x0.instantiateStreaming(x1,x2),
      WP: (x0,x1) => x0.index(x1),
      WQ: x0 => x0.body,
      WR: (x0,x1,x2) => x0.createPolicy(x1,x2),
      WS: x0 => x0.crypto,
      WT: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      WU: (x0,x1,x2) => x0.addEventListener(x1,x2),
      WV: (x0,x1) => new firebase_firestore.GeoPoint(x0,x1),
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: x0 => x0.clientY,
      XE: x0 => x0.language,
      XF: x0 => x0.innerWidth,
      XG: (x0,x1) => { x0.value = x1 },
      XH: () => globalThis.crypto,
      XI: () => new TextDecoder(),
      XJ: x0 => x0.arrayBuffer(),
      XK: x0 => x0.getReader(),
      XL: x0 => x0.length,
      XM: x0 => x0.commit(),
      XN: (x0,x1) => x0.sqlite3_value_text(x1),
      XO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XP: x0 => x0.openKeyCursor(),
      XQ: (x0,x1) => { x0.download = x1 },
      XR: (x0,x1) => x0.createScriptURL(x1),
      XS: x0 => x0.isSecureContext,
      XT: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      XU: (x0,x1) => x0.removeChild(x1),
      XV: x0 => globalThis.firebase_firestore.vector(x0),
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: x0 => x0.clientX,
      YE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      YF: x0 => x0.height,
      YG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      YH: l => new DataView(new ArrayBuffer(l)),
      YI: x0 => x0.debugSkipFontRetryDelay,
      YJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      YK: x0 => x0.read(),
      YL: x0 => x0.results,
      YM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      YN: (x0,x1) => x0.sqlite3_value_double(x1),
      YO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      YP: x0 => x0.primaryKey,
      YQ: (x0,x1) => { x0.display = x1 },
      YR: (x0,x1) => x0.appendChild(x1),
      YS: (x0,x1,x2,x3) => x0.decrypt(x1,x2,x3),
      YT: () => globalThis.firebase_auth.debugErrorMap,
      YU: x0 => x0.firstChild,
      YV: x0 => globalThis.firebase_firestore.Bytes.fromUint8Array(x0),
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: x0 => x0.changedTouches,
      ZE: () => globalThis.window.FinalizationRegistry,
      ZF: x0 => x0.width,
      ZG: (x0,x1) => { x0.value = x1 },
      ZH: () => globalThis.window.isSecureContext,
      ZI: (x0,x1,x2) => x0.set(x1,x2),
      ZJ: x0 => x0.height,
      ZK: x0 => x0.value,
      ZL: (x0,x1) => { x0.onstart = x1 },
      ZM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      ZN: (x0,x1) => x0.sqlite3_value_int64(x1),
      ZO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      ZP: (x0,x1,x2) => x0.open(x1,x2),
      ZQ: x0 => x0.style,
      ZR: x0 => x0.head,
      ZS: x0 => x0.measurementId,
      ZT: () => globalThis.firebase_auth.browserSessionPersistence,
      ZU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZV: x0 => x0.commit(),
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: x0 => x0.offsetY,
      aE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aF: x0 => x0.clientHeight,
      aG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      aH: () => globalThis.crypto.subtle,
      aI: x0 => x0.fontFallbackBaseUrl,
      aJ: x0 => x0.width,
      aK: x0 => x0.done,
      aL: (x0,x1) => { x0.maxAlternatives = x1 },
      aM: (x0,x1) => { x0.onerror = x1 },
      aN: (x0,x1) => x0.sqlite3_value_type(x1),
      aO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      aP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aQ: (x0,x1) => { x0.href = x1 },
      aR: (x0,x1) => { x0.nonce = x1 },
      aS: x0 => x0.appId,
      aT: () => globalThis.firebase_auth.browserLocalPersistence,
      aU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aV: (x0,x1) => x0.delete(x1),
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: x0 => x0.offsetX,
      bE: x0 => new window.FinalizationRegistry(x0),
      bF: x0 => x0.clientWidth,
      bG: x0 => x0.value,
      bH: (x0,x1) => globalThis.crypto.subtle.digest(x0,x1),
      bI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      bJ: x0 => x0.rasterEndMilliseconds,
      bK: x0 => x0.cancel(),
      bL: (x0,x1) => { x0.interimResults = x1 },
      bM: x0 => new DOMException(x0),
      bN: (x0,x1,x2) => x0.sqlite3_extended_result_codes(x1,x2),
      bO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      bP: (x0,x1) => { x0.onupgradeneeded = x1 },
      bQ: () => globalThis.document,
      bR: (x0,x1) => x0.querySelectorAll(x1),
      bS: x0 => x0.messagingSenderId,
      bT: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      bU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bV: x0 => globalThis.firebase_firestore.writeBatch(x0),
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: x0 => x0.type,
      cE: (x0,x1) => x0.unregister(x1),
      cF: (x0,x1) => { x0.content = x1 },
      cG: x0 => x0.selectionDirection,
      cH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      cI: x0 => x0.id,
      cJ: x0 => x0.rasterStartMilliseconds,
      cK: x0 => x0.body,
      cL: (x0,x1) => { x0.continuous = x1 },
      cM: x0 => x0.error,
      cN: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      cO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      cP: x0 => ({autoIncrement: x0}),
      cQ: (x0,x1) => ({files: x0,text: x1}),
      cR: (x0,x1) => x0.item(x1),
      cS: x0 => x0.authDomain,
      cT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cU: x0 => x0.parentNode,
      cV: x0 => globalThis.firebase_firestore.deleteDoc(x0),
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: x0 => x0.maxTouchPoints,
      dE: (x0,x1) => x0.contains(x1),
      dF: (x0,x1) => { x0.name = x1 },
      dG: x0 => x0.selectionStart,
      dH: () => Date.now(),
      dI: x0 => x0.offsetHeight,
      dJ: x0 => x0.imageBitmaps,
      dK: x0 => x0.headers,
      dL: (x0,x1) => { x0.lang = x1 },
      dM: (x0,x1) => { x0.onabort = x1 },
      dN: x0 => x0.sqlite3_initialize(),
      dO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      dP: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      dQ: x0 => ({files: x0}),
      dR: x0 => x0.nonce,
      dS: x0 => x0.projectId,
      dT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dU: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      dV: (x0,x1) => ({includeMetadataChanges: x0,source: x1}),
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: x0 => x0.platform,
      eE: (s) => +s,
      eF: x0 => x0.head,
      eG: x0 => x0.selectionEnd,
      eH: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      eI: x0 => x0.offsetWidth,
      eJ: (x0,x1) => { x0.height = x1 },
      eK: x0 => x0.signal,
      eL: x0 => x0.abort(),
      eM: (x0,x1) => { x0.oncomplete = x1 },
      eN: (x0,x1,x2,x3) => x0.dart_sqlite3_register_vfs(x1,x2,x3),
      eO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      eP: x0 => ({unique: x0}),
      eQ: x0 => ({text: x0}),
      eR: x0 => x0.length,
      eS: x0 => x0.name,
      eT: (x0,x1,x2) => x0.onIdTokenChanged(x1,x2),
      eU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: x0 => x0.body,
      fE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      fF: (x0,x1) => x0.removeChild(x1),
      fG: x0 => x0.value,
      fH: (a, s, e) => a.slice(s, e),
      fI: x0 => x0.stopPropagation(),
      fJ: (x0,x1) => { x0.width = x1 },
      fK: x0 => x0.abort(),
      fL: () => globalThis.webkitSpeechRecognition,
      fM: (x0,x1) => x0.objectStore(x1),
      fN: (x0,x1) => globalThis.Atomics.load(x0,x1),
      fO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      fP: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      fQ: () => ({}),
      fR: x0 => x0.document,
      fS: x0 => x0.code,
      fT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fU: (x0,x1) => { x0.draggable = x1 },
      fV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: () => globalThis.document,
      gE: s => s.trim(),
      gF: x0 => x0.firstChild,
      gG: x0 => x0.selectionDirection,
      gH: (x0,x1,x2,x3) => ({name: x0,hash: x1,salt: x2,info: x3}),
      gI: x0 => x0.disabled,
      gJ: x0 => x0.convertToBlob(),
      gK: (x0,x1,x2) => globalThis.crypto.subtle.decrypt(x0,x1,x2),
      gL: () => globalThis.SpeechRecognition,
      gM: (x0,x1) => x0.sqlite3_get_autocommit(x1),
      gN: (x0,x1,x2) => globalThis.Atomics.wait(x0,x1,x2),
      gO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gP: (x0,x1) => x0.createObjectStore(x1),
      gQ: (x0,x1,x2) => new File(x0,x1,x2),
      gR: (x0,x1) => { x0.src = x1 },
      gS: x0 => x0.name,
      gT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gU: (x0,x1) => { x0.target = x1 },
      gV: (x0,x1,x2,x3) => globalThis.firebase_firestore.onSnapshot(x0,x1,x2,x3),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      hE: x0 => x0.classList,
      hF: x0 => x0.viewConstraints,
      hG: x0 => x0.selectionStart,
      hH: (x0,x1,x2) => globalThis.crypto.subtle.deriveBits(x0,x1,x2),
      hI: (x0,x1) => { x0.min = x1 },
      hJ: (x0,x1,x2) => new ImageData(x0,x1,x2),
      hK: x0 => globalThis.fetch(x0),
      hL: x0 => x0.pick(),
      hM: (x0,x1) => x0.sqlite3_finalize(x1),
      hN: (x0,x1,x2) => globalThis.Atomics.notify(x0,x1,x2),
      hO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      hP: x0 => x0.oldVersion,
      hQ: (x0,x1) => { x0.type = x1 },
      hR: (x0,x1) => { x0.src = x1 },
      hS: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      hT: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      hU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hV: (x0,x1,x2) => globalThis.firebase_firestore.onSnapshot(x0,x1,x2),
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.preventDefault(),
      iF: x0 => x0.hostElement,
      iG: x0 => x0.selectionEnd,
      iH: (x0,x1,x2,x3,x4) => globalThis.crypto.subtle.importKey(x0,x1,x2,x3,x4),
      iI: (x0,x1) => { x0.max = x1 },
      iJ: (x0,x1) => x0.getContext(x1),
      iK: x0 => x0.arrayBuffer(),
      iL: (x0,x1,x2,x3,x4) => x0.write(x1,x2,x3,x4),
      iM: (x0,x1) => x0.sqlite3_reset(x1),
      iN: (x0,x1,x2) => globalThis.Atomics.store(x0,x1,x2),
      iO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      iP: () => globalThis.indexedDB,
      iQ: (x0,x1) => x0.querySelector(x1),
      iR: (x0,x1) => { x0.defer = x1 },
      iS: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      iT: x0 => x0.user,
      iU: x0 => ({maxAttempts: x0}),
      iV: x0 => globalThis.firebase_firestore.getDoc(x0),
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.parent,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: x0 => x0.keyCode,
      jH: (x0,x1,x2) => globalThis.crypto.subtle.sign(x0,x1,x2),
      jI: (x0,x1) => { x0.disabled = x1 },
      jJ: (x0,x1) => new OffscreenCanvas(x0,x1),
      jK: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      jL: x0 => x0.supported,
      jM: x0 => x0.buffer,
      jN: (x0,x1,x2) => x0.setInt32(x1,x2),
      jO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      jP: (x0,x1) => ({name: x0,length: x1}),
      jQ: (x0,x1) => x0.append(x1),
      jR: (x0,x1) => { x0.async = x1 },
      jS: x0 => globalThis.firebase_core.initializeApp(x0),
      jT: x0 => x0.idToken,
      jU: (x0,x1,x2) => globalThis.firebase_firestore.runTransaction(x0,x1,x2),
      jV: x0 => globalThis.firebase_firestore.getDocFromServer(x0),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.shiftKey,
      kE: x0 => x0.timeStamp,
      kF: x0 => ({runApp: x0}),
      kG: (x0,x1) => x0.scrollIntoView(x1),
      kH: (x0,x1) => ({name: x0,hash: x1}),
      kI: (x0,x1) => { x0.scrollLeft = x1 },
      kJ: x0 => x0.allocationSize(),
      kK: (x0,x1,x2) => ({body: x0,tag: x1,icon: x2}),
      kL: () => globalThis.numizFolder,
      kM: (x0,x1) => x0.sqlite3_errstr(x1),
      kN: (x0,x1,x2) => x0.setBigInt64(x1,x2),
      kO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      kP: (x0,x1) => x0.update(x1),
      kQ: (x0,x1) => { x0.id = x1 },
      kR: x0 => x0.trustedTypes,
      kS: x0 => x0.storageBucket,
      kT: x0 => x0.secret,
      kU: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      kV: x0 => globalThis.firebase_firestore.getDocFromCache(x0),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: (decoder, codeUnits) => decoder.decode(codeUnits),
      lE: (x0,x1) => x0.hasAttribute(x1),
      lF: () => Date.now(),
      lG: x0 => x0.multiViewEnabled,
      lH: x0 => x0.message,
      lI: (x0,x1) => { x0.spellcheck = x1 },
      lJ: (x0,x1) => x0.copyTo(x1),
      lK: (x0,x1) => new Notification(x0,x1),
      lL: () => new MessageChannel(),
      lM: (x0,x1) => x0.sqlite3_errmsg(x1),
      lN: x0 => new Worker(x0),
      lO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      lP: x0 => x0.name,
      lQ: x0 => globalThis.URL.revokeObjectURL(x0),
      lR: () => globalThis.console,
      lS: x0 => x0.databaseURL,
      lT: x0 => x0.accessToken,
      lU: (x0,x1) => new firebase_firestore.Timestamp(x0,x1),
      lV: x0 => x0.source,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: () => new TextDecoder("utf-8", {fatal: true}),
      mE: x0 => x0.buttons,
      mF: () => typeof dartUseDateNowForTicks !== "undefined",
      mG: (x0,x1) => x0.replaceWith(x1),
      mH: (x0,x1,x2,x3) => ({crv: x0,d: x1,kty: x2,x: x3}),
      mI: (x0,x1) => { x0.disabled = x1 },
      mJ: (x0,x1) => { x0.height = x1 },
      mK: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      mL: x0 => new BroadcastChannel(x0),
      mM: (x0,x1) => x0.sqlite3_error_offset(x1),
      mN: (x0,x1,x2) => new DataView(x0,x1,x2),
      mO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      mP: x0 => globalThis.IDBKeyRange.only(x0),
      mQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mR: x0 => x0.trustedTypes,
      mS: x0 => x0.apiKey,
      mT: x0 => x0.signInMethod,
      mU: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      mV: x0 => ({source: x0}),
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: () => new TextDecoder("utf-8", {fatal: false}),
      nE: x0 => x0.ctrlKey,
      nF: () => 1000 * performance.now(),
      nG: (x0,x1) => { x0.type = x1 },
      nH: (x0,x1,x2) => ({crv: x0,kty: x1,x: x2}),
      nI: (a, i) => a.splice(i, 1),
      nJ: (x0,x1) => { x0.width = x1 },
      nK: (x0,x1) => { x0.onclick = x1 },
      nL: x0 => globalThis.Array.isArray(x0),
      nM: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      nN: () => globalThis.Uint8Array,
      nO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      nP: (x0,x1,x2) => x0.put(x1,x2),
      nQ: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      nR: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      nS: x0 => x0.options,
      nT: x0 => x0.providerId,
      nU: () => globalThis.firebase_firestore.serverTimestamp(),
      nV: (x0,x1) => globalThis.firebase_firestore.setDoc(x0,x1),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: (a, i, v) => a[i] = v,
      oE: x0 => x0.y,
      oF: (map, o, v) => map.set(o, v),
      oG: (x0,x1) => { x0.className = x1 },
      oH: (x0,x1) => ({name: x0,public: x1}),
      oI: a => a.pop(),
      oJ: (x0,x1) => x0.toDataURL(x1),
      oK: () => globalThis.window.focus(),
      oL: x0 => x0.table,
      oM: (x0,x1) => x0.sqlite3_step(x1),
      oN: x0 => x0.communicationBuffer,
      oO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      oP: (x0,x1) => x0.getKey(x1),
      oQ: x0 => globalThis.URL.createObjectURL(x0),
      oR: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      oS: x0 => globalThis.firebase_core.getApp(x0),
      oT: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromResult(x0),
      oU: x0 => ({serverTimestamps: x0}),
      oV: x0 => x0.metadata,
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      pE: x0 => x0.x,
      pF: () => new WeakMap(),
      pG: (x0,x1) => { x0.tabIndex = x1 },
      pH: x0 => ({name: x0}),
      pI: x0 => new WeakRef(x0),
      pJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      pK: x0 => x0.close(),
      pL: x0 => x0.kind,
      pM: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_blob(x1,x2,x3,x4),
      pN: () => globalThis.Int32Array,
      pO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pP: (x0,x1) => x0.delete(x1),
      pQ: x0 => x0.size,
      pR: (x0,x1) => x0.initialize(x1),
      pS: () => globalThis.firebase_core.getApp(),
      pT: x0 => x0.username,
      pU: x0 => x0.fromCache,
      pV: x0 => x0.doc,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      qE: x0 => x0.scrollTop,
      qF: (map, o) => map.get(o),
      qG: (x0,x1) => { x0.name = x1 },
      qH: x0 => globalThis.window.crypto.getRandomValues(x0),
      qI: x0 => x0.deref(),
      qJ: (x0,x1) => x0.getContext(x1),
      qK: () => globalThis.Notification.permission,
      qL: x0 => x0.data,
      qM: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      qN: x0 => x0.byteLength,
      qO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      qP: (x0,x1) => x0.put(x1),
      qQ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      qR: () => globalThis.google.accounts.id,
      qS: () => globalThis.firebase_core.SDK_VERSION,
      qT: x0 => x0.providerId,
      qU: x0 => x0.hasPendingWrites,
      qV: x0 => x0.newIndex,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      rE: x0 => x0.offsetTop,
      rF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      rG: (x0,x1) => { x0.placeholder = x1 },
      rH: x0 => x0.x,
      rI: () => globalThis.WeakRef,
      rJ: x0 => x0.format,
      rK: () => globalThis.Notification.requestPermission(),
      rL: (x0,x1) => x0.postMessage(x1),
      rM: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_text(x1,x2,x3,x4),
      rN: x0 => x0.synchronizationBuffer,
      rO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rP: (x0,x1,x2) => x0.postMessage(x1,x2),
      rQ: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      rR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rS: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      rT: x0 => x0.profile,
      rU: x0 => x0.metadata,
      rV: x0 => x0.oldIndex,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.visibilityState,
      sE: x0 => x0.scrollLeft,
      sF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      sG: (x0,x1) => { x0.autocomplete = x1 },
      sH: x0 => x0.d,
      sI: (x0,x1) => x0.revokeObjectURL(x1),
      sJ: () => new FileReader(),
      sK: () => globalThis.Notification,
      sL: (x0,x1) => ({kind: x0,table: x1}),
      sM: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      sN: (x0,x1,x2) => x0.postMessage(x1,x2),
      sO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sP: x0 => x0.randomUUID(),
      sQ: x0 => x0.height,
      sR: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12,x13,x14,x15,x16) => ({client_id: x0,auto_select: x1,callback: x2,login_uri: x3,native_callback: x4,cancel_on_tap_outside: x5,prompt_parent_id: x6,nonce: x7,context: x8,state_cookie_domain: x9,ux_mode: x10,allowed_parent_origin: x11,intermediate_iframe_close_callback: x12,itp_support: x13,login_hint: x14,hd: x15,use_fedcm_for_prompt: x16}),
      sS: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sT: x0 => x0.isNewUser,
      sU: x0 => x0.toArray(),
      sV: x0 => x0.type,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      tE: x0 => x0.offsetLeft,
      tF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      tG: (x0,x1) => { x0.name = x1 },
      tH: (x0,x1) => globalThis.crypto.subtle.exportKey(x0,x1),
      tI: (x0,x1) => { x0.src = x1 },
      tJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      tK: () => globalThis.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(),
      tL: () => ({}),
      tM: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      tN: x0 => new SharedArrayBuffer(x0),
      tO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tP: () => globalThis.crypto,
      tQ: x0 => x0.width,
      tR: x0 => x0.error,
      tS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tT: x0 => globalThis.firebase_auth.getAdditionalUserInfo(x0),
      tU: x0 => x0.toUint8Array(),
      tV: x0 => x0.docChanges(),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: x0 => x0.disconnect(),
      uE: x0 => x0.offsetParent,
      uF: o => o.byteLength,
      uG: (x0,x1) => { x0.placeholder = x1 },
      uH: x0 => x0.privateKey,
      uI: (x0,x1,x2,x3,x4) => globalThis.createImageBitmap(x0,x1,x2,x3,x4),
      uJ: x0 => x0.result,
      uK: (x0,x1) => x0.create(x1),
      uL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      uM: x0 => globalThis.BigInt(x0),
      uN: (x0,x1,x2,x3) => ({clientVersion: x0,root: x1,synchronizationBuffer: x2,communicationBuffer: x3}),
      uO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      uP: x0 => x0.port2,
      uQ: (x0,x1) => x0.getContext(x1),
      uR: x0 => x0.credential,
      uS: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      uT: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      uU: () => globalThis.firebase_firestore.Bytes,
      uV: x0 => x0.docs,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => new Intl.Locale(x0),
      vE: (o, p, r) => o.replace(p, () => r),
      vF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      vG: (x0,x1) => { x0.action = x1 },
      vH: (x0,x1,x2) => globalThis.crypto.subtle.generateKey(x0,x1,x2),
      vI: x0 => x0.naturalHeight,
      vJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      vK: (x0,x1) => x0.get(x1),
      vL: (x0,x1,x2,x3) => x0.request(x1,x2,x3),
      vM: (x0,x1,x2) => x0.sqlite3_bind_null(x1,x2),
      vN: x0 => x0.close(),
      vO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      vP: x0 => x0.terminate(),
      vQ: (x0,x1) => { x0.height = x1 },
      vR: x0 => x0.requestAccessToken(),
      vS: (x0,x1) => x0.createScriptURL(x1),
      vT: x0 => x0.session,
      vU: () => globalThis.firebase_firestore.VectorValue,
      vV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: x0 => x0.region,
      wE: (o, p, r) => o.replaceAll(p, () => r),
      wF: x0 => x0.history,
      wG: (x0,x1) => { x0.method = x1 },
      wH: (handle) => clearInterval(handle),
      wI: x0 => x0.naturalWidth,
      wJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wK: x0 => x0.rawId,
      wL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wM: (x0,x1) => x0.sqlite3_bind_parameter_count(x1),
      wN: x0 => x0.getSize(),
      wO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      wP: (x0,x1) => new SharedWorker(x0,x1),
      wQ: (x0,x1) => { x0.width = x1 },
      wR: (x0,x1) => x0.initTokenClient(x1),
      wS: (x0,x1,x2) => x0.createScript(x1,x2),
      wT: x0 => x0.phoneNumber,
      wU: x0 => x0.longitude,
      wV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: x0 => x0.script,
      xE: x0 => x0.deltaMode,
      xF: x0 => x0.search,
      xG: (x0,x1) => { x0.noValidate = x1 },
      xH: (x0,x1,x2,x3) => ({name: x0,hash: x1,salt: x2,iterations: x3}),
      xI: x0 => x0.decode(),
      xJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      xK: () => globalThis.navigator.credentials,
      xL: (o, p, v) => o[p] = v,
      xM: (x0,x1) => x0.dart_sqlite3_free(x1),
      xN: (x0,x1) => x0.truncate(x1),
      xO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      xP: x0 => x0.start(),
      xQ: x0 => x0.height,
      xR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xT: x0 => x0.uid,
      xU: x0 => x0.latitude,
      xV: (x0,x1,x2) => globalThis.firebase_firestore.where(x0,x1,x2),
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: x0 => x0.language,
      yE: x0 => x0.deltaY,
      yF: x0 => x0.location,
      yG: (x0,x1) => x0.removeAttribute(x1),
      yH: (x0,x1,x2,x3) => ({name: x0,iv: x1,additionalData: x2,tagLength: x3}),
      yI: (x0,x1) => { x0.decoding = x1 },
      yJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yK: () => globalThis.PublicKeyCredential,
      yL: (o,s,v) => o[s] = v,
      yM: (x0,x1,x2,x3,x4,x5,x6) => x0.sqlite3_prepare_v3(x1,x2,x3,x4,x5,x6),
      yN: x0 => ({at: x0}),
      yO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      yP: x0 => x0.port,
      yQ: x0 => x0.width,
      yR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yS: (o, p) => delete o[p],
      yT: x0 => x0.enrollmentTime,
      yU: () => globalThis.firebase_firestore.GeoPoint,
      yV: (x0,x1) => globalThis.firebase_firestore.query(x0,x1),
      z: (x0,x1) => x0.prepend(x1),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: x0 => x0.languages,
      zE: x0 => x0.deltaX,
      zF: x0 => x0.pathname,
      zG: x0 => x0.isConnected,
      zH: (x0,x1,x2) => globalThis.crypto.subtle.encrypt(x0,x1,x2),
      zI: (x0,x1) => { x0.crossOrigin = x1 },
      zJ: () => new XMLHttpRequest(),
      zK: x0 => x0.stop(),
      zL: () => Symbol("jsBoxedDartObjectProperty"),
      zM: (x0,x1) => x0.sqlite3_stmt_isexplain(x1),
      zN: (x0,x1) => x0.write(x1),
      zO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zP: () => globalThis.navigator.hardwareConcurrency,
      zQ: (x0,x1) => { x0.src = x1 },
      zR: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10) => ({client_id: x0,callback: x1,scope: x2,include_granted_scopes: x3,prompt: x4,enable_granular_consent: x5,enable_serial_consent: x6,login_hint: x7,hd: x8,state: x9,error_callback: x10}),
      zS: (x0,x1) => { x0.text = x1 },
      zT: x0 => x0.factorId,
      zU: (x0,x1) => x0.data(x1),
      zV: () => globalThis.firebase_firestore.and,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
