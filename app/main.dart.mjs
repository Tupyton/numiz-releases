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
      AL: () => globalThis.PublicKeyCredential,
      AM: (o,s,v) => o[s] = v,
      AN: (x0,x1,x2,x3,x4,x5,x6) => x0.sqlite3_prepare_v3(x1,x2,x3,x4,x5,x6),
      AO: x0 => ({at: x0}),
      AP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      AQ: x0 => x0.port,
      AR: (o, a) => o + a,
      AS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AT: (x0,x1,x2) => x0.exportKey(x1,x2),
      AU: x0 => x0.currentUser,
      AV: x0 => ({provider: x0}),
      AW: x0 => x0.path,
      AX: () => globalThis._flutter,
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
      BL: x0 => x0.stop(),
      BM: () => Symbol("jsBoxedDartObjectProperty"),
      BN: (x0,x1) => x0.sqlite3_stmt_isexplain(x1),
      BO: (x0,x1) => x0.write(x1),
      BP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      BQ: () => globalThis.BarcodeDetector.getSupportedFormats(),
      BR: x0 => x0.children,
      BS: x0 => ({createScriptURL: x0}),
      BT: x0 => x0.crypto,
      BU: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      BV: (x0,x1) => globalThis.firebase_app_check.initializeAppCheck(x0,x1),
      BW: x0 => x0.ref,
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
      CL: x0 => x0.cancel(),
      CM: (x0,x1) => x0.call(x1),
      CN: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      CO: (x0,x1,x2) => x0.write(x1,x2),
      CP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      CQ: x0 => globalThis.document.createElement(x0),
      CR: x0 => x0.body,
      CS: (x0,x1,x2) => x0.createPolicy(x1,x2),
      CT: x0 => x0.isSecureContext,
      CU: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      CV: (x0,x1,x2) => x0.addEventListener(x1,x2),
      CW: (x0,x1) => x0.get(x1),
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
      DL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      DM: x0 => x0.locks,
      DN: (x0,x1) => x0.sqlite3_changes(x1),
      DO: x0 => x0.createSyncAccessHandle(),
      DP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      DQ: (x0,x1,x2) => x0.setAttribute(x1,x2),
      DR: (x0,x1) => { x0.download = x1 },
      DS: (x0,x1) => x0.createScriptURL(x1),
      DT: (x0,x1) => x0.removeItem(x1),
      DU: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      DV: (x0,x1) => x0.removeChild(x1),
      DW: (x0,x1) => x0.delete(x1),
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
      EL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      EM: () => globalThis.navigator,
      EN: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      EO: x0 => ({create: x0}),
      EP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      EQ: x0 => ({formats: x0}),
      ER: (x0,x1) => { x0.display = x1 },
      ES: (x0,x1) => x0.appendChild(x1),
      ET: (x0,x1,x2,x3) => x0.decrypt(x1,x2,x3),
      EU: () => globalThis.firebase_auth.debugErrorMap,
      EV: x0 => x0.firstChild,
      EW: (x0,x1) => globalThis.firebase_firestore.getFirestore(x0,x1),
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
      FL: (x0,x1) => x0.speak(x1),
      FM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FN: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      FO: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      FP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      FQ: x0 => new BarcodeDetector(x0),
      FR: x0 => x0.style,
      FS: x0 => x0.head,
      FT: x0 => x0.measurementId,
      FU: () => globalThis.firebase_auth.browserSessionPersistence,
      FV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FW: (x0,x1,x2) => x0.set(x1,x2),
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
      GL: (x0,x1) => { x0.onerror = x1 },
      GM: (x0,x1) => x0.postMessage(x1),
      GN: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      GO: x0 => ({create: x0}),
      GP: (x0,x1) => x0.getBigInt64(x1),
      GQ: x0 => ({facingMode: x0}),
      GR: (x0,x1) => { x0.href = x1 },
      GS: (x0,x1) => { x0.nonce = x1 },
      GT: x0 => x0.appId,
      GU: () => globalThis.firebase_auth.browserLocalPersistence,
      GV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GW: x0 => x0.commit(),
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
      HL: (x0,x1) => { x0.onend = x1 },
      HM: x0 => x0.close(),
      HN: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      HO: (x0,x1,x2) => x0.getDirectoryHandle(x1,x2),
      HP: (x0,x1) => x0.getInt32(x1),
      HQ: (x0,x1) => ({video: x0,audio: x1}),
      HR: () => globalThis.document,
      HS: (x0,x1) => x0.querySelectorAll(x1),
      HT: x0 => x0.messagingSenderId,
      HU: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      HV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HW: (x0,x1) => x0.delete(x1),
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
      IL: (x0,x1) => { x0.lang = x1 },
      IM: (x0,x1) => ({i: x0,p: x1}),
      IN: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      IO: (x0,x1) => new URL(x0,x1),
      IP: (x0,x1) => x0.read(x1),
      IQ: (x0,x1) => x0.getUserMedia(x1),
      IR: (x0,x1) => ({files: x0,text: x1}),
      IS: (x0,x1) => x0.item(x1),
      IT: x0 => x0.authDomain,
      IU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IV: x0 => x0.parentNode,
      IW: x0 => globalThis.firebase_firestore.writeBatch(x0),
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
      JL: () => globalThis.SpeechSynthesisUtterance,
      JM: () => new Array(),
      JN: x0 => globalThis.Number(x0),
      JO: x0 => x0.pathname,
      JP: (x0,x1,x2) => x0.read(x1,x2),
      JQ: x0 => x0.play(),
      JR: x0 => ({files: x0}),
      JS: x0 => x0.nonce,
      JT: x0 => x0.projectId,
      JU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JV: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      JW: x0 => globalThis.firebase_firestore.deleteDoc(x0),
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
      KL: () => globalThis.speechSynthesis,
      KM: (x0,x1) => ({c: x0,r: x1}),
      KN: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      KO: x0 => x0.getDirectory(),
      KP: x0 => x0.flush(),
      KQ: (x0,x1) => x0.detect(x1),
      KR: x0 => ({text: x0}),
      KS: x0 => x0.length,
      KT: x0 => x0.name,
      KU: (x0,x1,x2) => x0.onIdTokenChanged(x1,x2),
      KV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KW: () => globalThis.firebase_firestore.updateDoc,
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
      LL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      LM: (x0,x1) => { x0.onmessage = x1 },
      LN: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      LO: x0 => x0.storage,
      LP: () => globalThis.WebAssembly,
      LQ: x0 => x0.rawValue,
      LR: () => ({}),
      LS: x0 => x0.document,
      LT: x0 => x0.code,
      LU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LV: (x0,x1) => { x0.draggable = x1 },
      LW: (x0,x1) => ({includeMetadataChanges: x0,source: x1}),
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
      ML: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MM: (o, a) => o == a,
      MN: (x0,x1) => x0.sqlite3_column_count(x1),
      MO: () => globalThis.navigator,
      MP: x0 => x0.href,
      MQ: x0 => x0.videoHeight,
      MR: (x0,x1,x2) => new File(x0,x1,x2),
      MS: (x0,x1) => { x0.src = x1 },
      MT: x0 => x0.name,
      MU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MV: (x0,x1) => { x0.target = x1 },
      MW: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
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
      NL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NM: (o, t) => typeof o === t,
      NN: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      NO: (x0,x1) => globalThis.fetch(x0,x1),
      NP: (x0,x1) => x0.openCursor(x1),
      NQ: x0 => x0.videoWidth,
      NR: (x0,x1) => { x0.type = x1 },
      NS: (x0,x1) => { x0.src = x1 },
      NT: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      NU: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      NV: x0 => new firebase_firestore.FieldPath(x0),
      NW: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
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
      OL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      OM: x0 => x0.r,
      ON: (x0,x1) => x0.sqlite3_close_v2(x1),
      OO: (x0,x1) => x0.sqlite3session_delete(x1),
      OP: x0 => x0.arrayBuffer(),
      OQ: x0 => x0.readyState,
      OR: (x0,x1) => x0.querySelector(x1),
      OS: (x0,x1) => { x0.defer = x1 },
      OT: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      OU: x0 => x0.user,
      OV: (x0,x1) => new firebase_firestore.FieldPath(x0,x1),
      OW: (x0,x1,x2,x3) => globalThis.firebase_firestore.onSnapshot(x0,x1,x2,x3),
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
      PL: x0 => x0.start(),
      PM: x0 => x0.c,
      PN: (x0,x1,x2,x3,x4,x5,x6) => x0.dart_sqlite3_create_function_v2(x1,x2,x3,x4,x5,x6),
      PO: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      PP: () => globalThis.Blob,
      PQ: x0 => x0.pause(),
      PR: (x0,x1) => x0.append(x1),
      PS: (x0,x1) => { x0.async = x1 },
      PT: x0 => globalThis.firebase_core.initializeApp(x0),
      PU: x0 => x0.idToken,
      PV: (x0,x1,x2) => new firebase_firestore.FieldPath(x0,x1,x2),
      PW: (x0,x1,x2) => globalThis.firebase_firestore.onSnapshot(x0,x1,x2),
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
      QL: (x0,x1) => { x0.onend = x1 },
      QM: x0 => x0.p,
      QN: (x0,x1,x2,x3) => x0.sqlite3_result_error(x1,x2,x3),
      QO: (x0,x1) => x0.unregister(x1),
      QP: x0 => x0.value,
      QQ: (x0,x1) => { x0.srcObject = x1 },
      QR: (x0,x1) => { x0.id = x1 },
      QS: x0 => x0.trustedTypes,
      QT: x0 => x0.storageBucket,
      QU: x0 => x0.secret,
      QV: (x0,x1,x2,x3) => new firebase_firestore.FieldPath(x0,x1,x2,x3),
      QW: x0 => globalThis.firebase_firestore.getDoc(x0),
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
      RL: (x0,x1) => { x0.onerror = x1 },
      RM: x0 => x0.i,
      RN: (x0,x1,x2) => x0.sqlite3_result_subtype(x1,x2),
      RO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RP: x0 => x0.key,
      RQ: x0 => x0.getTracks(),
      RR: x0 => globalThis.URL.revokeObjectURL(x0),
      RS: () => globalThis.console,
      RT: x0 => x0.databaseURL,
      RU: x0 => x0.accessToken,
      RV: (x0,x1,x2,x3,x4) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4),
      RW: x0 => globalThis.firebase_firestore.getDocFromServer(x0),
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
      SL: x0 => x0.error,
      SM: x0 => x0.port1,
      SN: (x0,x1,x2,x3,x4) => x0.sqlite3_result_blob64(x1,x2,x3,x4),
      SO: x0 => new FinalizationRegistry(x0),
      SP: x0 => x0.continue(),
      SQ: x0 => x0.stop(),
      SR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SS: x0 => x0.trustedTypes,
      ST: x0 => x0.apiKey,
      SU: x0 => x0.signInMethod,
      SV: (x0,x1,x2,x3,x4,x5) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5),
      SW: x0 => globalThis.firebase_firestore.getDocFromCache(x0),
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
      TL: (x0,x1) => { x0.onresult = x1 },
      TM: (x0,x1,x2) => x0.transaction(x1,x2),
      TN: (x0,x1,x2,x3,x4) => x0.sqlite3_result_text(x1,x2,x3,x4),
      TO: () => globalThis.FinalizationRegistry,
      TP: x0 => x0.error,
      TQ: (x0,x1) => { x0.backgroundColor = x1 },
      TR: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      TS: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      TT: x0 => x0.options,
      TU: x0 => x0.providerId,
      TV: (x0,x1,x2,x3,x4,x5,x6) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6),
      TW: x0 => x0.source,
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
      UL: (x0,x1) => x0.item(x1),
      UM: x0 => x0.close(),
      UN: (x0,x1,x2) => x0.sqlite3_result_double(x1,x2),
      UO: (x0,x1) => x0.sqlite3changeset_finalize(x1),
      UP: x0 => x0.result,
      UQ: (x0,x1) => { x0.objectFit = x1 },
      UR: x0 => globalThis.URL.createObjectURL(x0),
      US: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      UT: x0 => globalThis.firebase_core.getApp(x0),
      UU: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromResult(x0),
      UV: (x0,x1,x2,x3,x4,x5,x6,x7) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6,x7),
      UW: x0 => ({source: x0}),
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
      VL: (x0,x1) => x0.item(x1),
      VM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      VN: (x0,x1,x2) => x0.sqlite3_result_int64(x1,x2),
      VO: x0 => x0.exports,
      VP: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      VQ: (x0,x1) => { x0.height = x1 },
      VR: x0 => x0.size,
      VS: (x0,x1) => x0.initialize(x1),
      VT: () => globalThis.firebase_core.getApp(),
      VU: x0 => x0.username,
      VV: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6,x7,x8),
      VW: (x0,x1) => globalThis.firebase_firestore.setDoc(x0,x1),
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
      WL: x0 => x0.transcript,
      WM: () => globalThis.Promise.resolve(),
      WN: (x0,x1) => x0.sqlite3_result_null(x1),
      WO: x0 => x0.call(),
      WP: x0 => x0.length,
      WQ: (x0,x1) => { x0.width = x1 },
      WR: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      WS: () => globalThis.google.accounts.id,
      WT: () => globalThis.firebase_core.SDK_VERSION,
      WU: x0 => x0.providerId,
      WV: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => new firebase_firestore.FieldPath(x0,x1,x2,x3,x4,x5,x6,x7,x8,x9),
      WW: x0 => x0.metadata,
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
      XM: (x0,x1) => x0.then(x1),
      XN: (x0,x1) => x0.sqlite3_value_blob(x1),
      XO: x0 => x0.instance,
      XP: (x0,x1) => x0.get(x1),
      XQ: x0 => x0.style,
      XR: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      XS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XT: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      XU: x0 => x0.profile,
      XV: () => globalThis.firebase_firestore.documentId(),
      XW: x0 => x0.doc,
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
      YL: x0 => x0.isFinal,
      YM: x0 => x0.abort(),
      YN: (x0,x1) => x0.sqlite3_value_bytes(x1),
      YO: (x0,x1,x2) => x0.instantiateStreaming(x1,x2),
      YP: (x0,x1) => x0.index(x1),
      YQ: (x0,x1) => { x0.playsInline = x1 },
      YR: x0 => x0.height,
      YS: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12,x13,x14,x15,x16) => ({client_id: x0,auto_select: x1,callback: x2,login_uri: x3,native_callback: x4,cancel_on_tap_outside: x5,prompt_parent_id: x6,nonce: x7,context: x8,state_cookie_domain: x9,ux_mode: x10,allowed_parent_origin: x11,intermediate_iframe_close_callback: x12,itp_support: x13,login_hint: x14,hd: x15,use_fedcm_for_prompt: x16}),
      YT: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      YU: x0 => x0.isNewUser,
      YV: (x0,x1) => new firebase_firestore.Timestamp(x0,x1),
      YW: x0 => x0.newIndex,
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
      ZL: x0 => x0.length,
      ZM: x0 => x0.commit(),
      ZN: (x0,x1) => x0.sqlite3_value_text(x1),
      ZO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZP: x0 => x0.openKeyCursor(),
      ZQ: (x0,x1) => { x0.muted = x1 },
      ZR: x0 => x0.width,
      ZS: x0 => x0.error,
      ZT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZU: x0 => globalThis.firebase_auth.getAdditionalUserInfo(x0),
      ZV: (x0,x1) => new firebase_firestore.GeoPoint(x0,x1),
      ZW: x0 => x0.oldIndex,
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
      aL: x0 => x0.results,
      aM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      aN: (x0,x1) => x0.sqlite3_value_double(x1),
      aO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      aP: x0 => x0.primaryKey,
      aQ: (x0,x1) => { x0.autoplay = x1 },
      aR: (x0,x1) => x0.getContext(x1),
      aS: x0 => x0.credential,
      aT: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      aU: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      aV: x0 => globalThis.firebase_firestore.vector(x0),
      aW: x0 => x0.type,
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
      bL: (x0,x1) => { x0.onstart = x1 },
      bM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      bN: (x0,x1) => x0.sqlite3_value_int64(x1),
      bO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      bP: (x0,x1,x2) => x0.open(x1,x2),
      bQ: () => globalThis.BarcodeDetector,
      bR: (x0,x1) => { x0.height = x1 },
      bS: x0 => x0.requestAccessToken(),
      bT: (x0,x1) => x0.createScriptURL(x1),
      bU: x0 => x0.session,
      bV: x0 => globalThis.firebase_firestore.Bytes.fromUint8Array(x0),
      bW: x0 => x0.docChanges(),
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
      cL: (x0,x1) => { x0.maxAlternatives = x1 },
      cM: (x0,x1) => { x0.onerror = x1 },
      cN: (x0,x1) => x0.sqlite3_value_type(x1),
      cO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      cP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cQ: () => globalThis.navigator.mediaDevices,
      cR: (x0,x1) => { x0.width = x1 },
      cS: (x0,x1) => x0.initTokenClient(x1),
      cT: (x0,x1,x2) => x0.createScript(x1,x2),
      cU: x0 => x0.phoneNumber,
      cV: (x0,x1) => globalThis.firebase_firestore.doc(x0,x1),
      cW: x0 => x0.docs,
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
      dL: (x0,x1) => { x0.interimResults = x1 },
      dM: x0 => new DOMException(x0),
      dN: (x0,x1,x2) => x0.sqlite3_extended_result_codes(x1,x2),
      dO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      dP: (x0,x1) => { x0.onupgradeneeded = x1 },
      dQ: () => globalThis.navigator.hardwareConcurrency,
      dR: x0 => x0.height,
      dS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dU: x0 => x0.uid,
      dV: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dW: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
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
      eL: (x0,x1) => { x0.continuous = x1 },
      eM: x0 => x0.error,
      eN: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      eO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      eP: x0 => ({autoIncrement: x0}),
      eQ: () => globalThis.navigator.deviceMemory,
      eR: x0 => x0.width,
      eS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eT: (o, p) => delete o[p],
      eU: x0 => x0.enrollmentTime,
      eV: x0 => ({maxAttempts: x0}),
      eW: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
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
      fL: (x0,x1) => { x0.lang = x1 },
      fM: (x0,x1) => { x0.onabort = x1 },
      fN: x0 => x0.sqlite3_initialize(),
      fO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      fP: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      fQ: x0 => x0.canvasKitMaximumSurfaces,
      fR: (x0,x1) => { x0.src = x1 },
      fS: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10) => ({client_id: x0,callback: x1,scope: x2,include_granted_scopes: x3,prompt: x4,enable_granular_consent: x5,enable_serial_consent: x6,login_hint: x7,hd: x8,state: x9,error_callback: x10}),
      fT: (x0,x1) => { x0.text = x1 },
      fU: x0 => x0.factorId,
      fV: (x0,x1,x2) => globalThis.firebase_firestore.runTransaction(x0,x1,x2),
      fW: (x0,x1,x2) => globalThis.firebase_firestore.where(x0,x1,x2),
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
      gL: x0 => x0.abort(),
      gM: (x0,x1) => { x0.oncomplete = x1 },
      gN: (x0,x1,x2,x3) => x0.dart_sqlite3_register_vfs(x1,x2,x3),
      gO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gP: x0 => ({unique: x0}),
      gQ: x0 => x0.nextSibling,
      gR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gS: x0 => x0.message,
      gT: (x0,x1) => { x0.text = x1 },
      gU: x0 => x0.displayName,
      gV: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gW: (x0,x1) => globalThis.firebase_firestore.query(x0,x1),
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
      hL: () => globalThis.webkitSpeechRecognition,
      hM: (x0,x1) => x0.objectStore(x1),
      hN: (x0,x1) => globalThis.Atomics.load(x0,x1),
      hO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hP: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      hQ: (x0,x1) => x0.debug(x1),
      hR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hS: x0 => x0.type,
      hT: x0 => x0.trustedTypes,
      hU: x0 => x0.hints,
      hV: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      hW: () => globalThis.firebase_firestore.and,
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
      iL: () => globalThis.SpeechRecognition,
      iM: (x0,x1) => x0.sqlite3_get_autocommit(x1),
      iN: (x0,x1,x2) => globalThis.Atomics.wait(x0,x1,x2),
      iO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iP: (x0,x1) => x0.createObjectStore(x1),
      iQ: x0 => x0.hostElement,
      iR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iS: x0 => x0.error_description,
      iT: (x0,x1) => { x0.crossOrigin = x1 },
      iU: x0 => x0.tenantId,
      iV: () => globalThis.firebase_firestore.arrayUnion,
      iW: () => globalThis.firebase_firestore.or,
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
      jK: (x0,x1,x2) => globalThis.window.open(x0,x1,x2),
      jL: x0 => x0.pick(),
      jM: (x0,x1) => x0.sqlite3_finalize(x1),
      jN: (x0,x1,x2) => globalThis.Atomics.notify(x0,x1,x2),
      jO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      jP: x0 => x0.oldVersion,
      jQ: x0 => x0.location,
      jR: (x0,x1) => { x0.onerror = x1 },
      jS: x0 => x0.expires_in,
      jT: (x0,x1) => { x0.type = x1 },
      jU: x0 => x0.phoneNumber,
      jV: () => globalThis.firebase_firestore.serverTimestamp(),
      jW: x0 => globalThis.firebase_firestore.limitToLast(x0),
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
      kK: () => globalThis.navigator.userAgent,
      kL: (x0,x1,x2,x3,x4) => x0.write(x1,x2,x3,x4),
      kM: (x0,x1) => x0.sqlite3_reset(x1),
      kN: (x0,x1,x2) => globalThis.Atomics.store(x0,x1,x2),
      kO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      kP: () => globalThis.indexedDB,
      kQ: (x0,x1) => x0.getModifierState(x1),
      kR: (x0,x1) => { x0.oncancel = x1 },
      kS: x0 => x0.error,
      kT: x0 => x0.providerId,
      kU: x0 => x0.email,
      kV: x0 => ({serverTimestamps: x0}),
      kW: x0 => globalThis.firebase_firestore.limit(x0),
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
      lK: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      lL: x0 => x0.supported,
      lM: x0 => x0.buffer,
      lN: (x0,x1,x2) => x0.setInt32(x1,x2),
      lO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      lP: (x0,x1) => ({name: x0,length: x1}),
      lQ: x0 => x0.metaKey,
      lR: (x0,x1) => { x0.onchange = x1 },
      lS: x0 => x0.access_token,
      lT: x0 => x0.uid,
      lU: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      lV: x0 => x0.fromCache,
      lW: () => globalThis.firebase_firestore.endBefore,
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
      mK: (x0,x1,x2) => ({body: x0,tag: x1,icon: x2}),
      mL: () => globalThis.numizFolder,
      mM: (x0,x1) => x0.sqlite3_errstr(x1),
      mN: (x0,x1,x2) => x0.setBigInt64(x1,x2),
      mO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      mP: (x0,x1) => x0.update(x1),
      mQ: x0 => x0.altKey,
      mR: x0 => x0.type,
      mS: (x0,x1,x2) => x0.hasGrantedAllScopes(x1,x2),
      mT: x0 => x0.providerData,
      mU: x0 => x0.customData,
      mV: x0 => x0.hasPendingWrites,
      mW: () => globalThis.firebase_firestore.endAt,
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
      nK: (x0,x1) => new Notification(x0,x1),
      nL: () => new MessageChannel(),
      nM: (x0,x1) => x0.sqlite3_errmsg(x1),
      nN: x0 => new Worker(x0),
      nO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      nP: x0 => x0.name,
      nQ: x0 => x0.ctrlKey,
      nR: x0 => x0.lastModified,
      nS: () => globalThis.google.accounts.oauth2,
      nT: x0 => x0.tenantId,
      nU: x0 => x0.message,
      nV: x0 => x0.metadata,
      nW: () => globalThis.firebase_firestore.startAfter,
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
      oK: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      oL: x0 => new BroadcastChannel(x0),
      oM: (x0,x1) => x0.sqlite3_error_offset(x1),
      oN: (x0,x1,x2) => new DataView(x0,x1,x2),
      oO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      oP: x0 => globalThis.IDBKeyRange.only(x0),
      oQ: x0 => x0.isComposing,
      oR: x0 => x0.name,
      oS: x0 => x0.disableAutoSelect(),
      oT: x0 => x0.refreshToken,
      oU: x0 => x0.code,
      oV: x0 => x0.toArray(),
      oW: () => globalThis.firebase_firestore.startAt,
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
      pK: (x0,x1) => { x0.onclick = x1 },
      pL: x0 => globalThis.Array.isArray(x0),
      pM: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      pN: () => globalThis.Uint8Array,
      pO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      pP: (x0,x1,x2) => x0.put(x1,x2),
      pQ: x0 => x0.code,
      pR: (x0,x1) => x0.item(x1),
      pS: (x0,x1) => x0.getRandomValues(x1),
      pT: x0 => x0.photoURL,
      pU: x0 => globalThis.firebase_auth.signInAnonymously(x0),
      pV: x0 => x0.toUint8Array(),
      pW: (x0,x1) => globalThis.firebase_firestore.orderBy(x0,x1),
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
      qK: () => globalThis.window.focus(),
      qL: x0 => x0.table,
      qM: (x0,x1) => x0.sqlite3_step(x1),
      qN: x0 => x0.communicationBuffer,
      qO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      qP: (x0,x1) => x0.getKey(x1),
      qQ: x0 => x0.repeat,
      qR: x0 => x0.length,
      qS: (x0,x1,x2,x3) => x0.encrypt(x1,x2,x3),
      qT: x0 => x0.phoneNumber,
      qU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qV: () => globalThis.firebase_firestore.Bytes,
      qW: x0 => x0.path,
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
      rK: x0 => x0.close(),
      rL: x0 => x0.kind,
      rM: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_blob(x1,x2,x3,x4),
      rN: () => globalThis.Int32Array,
      rO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rP: (x0,x1) => x0.delete(x1),
      rQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rR: x0 => x0.files,
      rS: (x0,x1,x2) => x0.setItem(x1,x2),
      rT: x0 => x0.lastSignInTime,
      rU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rV: () => globalThis.firebase_firestore.VectorValue,
      rW: (x0,x1) => globalThis.firebase_firestore.collection(x0,x1),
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
      sK: () => globalThis.Notification.permission,
      sL: x0 => x0.data,
      sM: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      sN: x0 => x0.byteLength,
      sO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      sP: (x0,x1) => x0.put(x1),
      sQ: x0 => x0.userAgent,
      sR: x0 => x0.target,
      sS: x0 => x0.localStorage,
      sT: x0 => x0.creationTime,
      sU: x0 => x0.hostname,
      sV: x0 => x0.longitude,
      sW: x0 => x0.length,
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
      tK: () => globalThis.Notification.requestPermission(),
      tL: (x0,x1) => x0.postMessage(x1),
      tM: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_text(x1,x2,x3,x4),
      tN: x0 => x0.synchronizationBuffer,
      tO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tP: (x0,x1,x2) => x0.postMessage(x1,x2),
      tQ: (x0,x1) => x0.canShare(x1),
      tR: (x0,x1) => x0.replaceChildren(x1),
      tS: x0 => x0.sessionStorage,
      tT: x0 => x0.metadata,
      tU: x0 => x0.location,
      tV: x0 => x0.latitude,
      tW: x0 => x0.getReader(),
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
      uK: () => globalThis.Notification,
      uL: (x0,x1) => ({kind: x0,table: x1}),
      uM: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      uN: (x0,x1,x2) => x0.postMessage(x1,x2),
      uO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uP: x0 => x0.randomUUID(),
      uQ: (x0,x1) => x0.share(x1),
      uR: (x0,x1,x2) => x0.setAttribute(x1,x2),
      uS: x0 => x0.subtle,
      uT: x0 => x0.isAnonymous,
      uU: x0 => x0.token,
      uV: () => globalThis.firebase_firestore.GeoPoint,
      uW: x0 => x0.value,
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
      vK: () => globalThis.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(),
      vL: () => ({}),
      vM: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      vN: x0 => new SharedArrayBuffer(x0),
      vO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vP: () => globalThis.crypto,
      vQ: x0 => x0.message,
      vR: (x0,x1) => { x0.accept = x1 },
      vS: (x0,x1) => x0.getItem(x1),
      vT: x0 => x0.emailVerified,
      vU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vV: (x0,x1) => x0.data(x1),
      vW: x0 => x0.done,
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
      wK: (x0,x1) => x0.create(x1),
      wL: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      wM: x0 => globalThis.BigInt(x0),
      wN: (x0,x1,x2,x3) => ({clientVersion: x0,root: x1,synchronizationBuffer: x2,communicationBuffer: x3}),
      wO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      wP: x0 => x0.port2,
      wQ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      wR: (x0,x1) => { x0.multiple = x1 },
      wS: (x0,x1,x2,x3,x4,x5,x6,x7) => x0.unwrapKey(x1,x2,x3,x4,x5,x6,x7),
      wT: x0 => x0.email,
      wU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wV: x0 => x0.nanoseconds,
      wW: x0 => x0.read(),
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
      xK: (x0,x1) => x0.get(x1),
      xL: (x0,x1,x2,x3) => x0.request(x1,x2,x3),
      xM: (x0,x1,x2) => x0.sqlite3_bind_null(x1,x2),
      xN: x0 => x0.close(),
      xO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      xP: x0 => x0.terminate(),
      xQ: (x0,x1) => x0.createElement(x1),
      xR: (x0,x1) => { x0.type = x1 },
      xS: (x0,x1,x2,x3,x4,x5) => x0.importKey(x1,x2,x3,x4,x5),
      xT: x0 => x0.displayName,
      xU: (x0,x1,x2) => globalThis.firebase_app_check.onTokenChanged(x0,x1,x2),
      xV: x0 => x0.seconds,
      xW: x0 => x0.body,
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
      yK: x0 => x0.rawId,
      yL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      yM: (x0,x1) => x0.sqlite3_bind_parameter_count(x1),
      yN: x0 => x0.getSize(),
      yO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      yP: (x0,x1) => new SharedWorker(x0,x1),
      yQ: x0 => x0.click(),
      yR: (x0,x1) => x0.getAttribute(x1),
      yS: (x0,x1,x2,x3) => x0.generateKey(x1,x2,x3),
      yT: x0 => globalThis.firebase_auth.multiFactor(x0),
      yU: x0 => new firebase_app_check.ReCaptchaV3Provider(x0),
      yV: () => globalThis.firebase_firestore.Timestamp,
      yW: x0 => x0.assetBase,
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
      zK: () => globalThis.navigator.credentials,
      zL: (o, p, v) => o[p] = v,
      zM: (x0,x1) => x0.dart_sqlite3_free(x1),
      zN: (x0,x1) => x0.truncate(x1),
      zO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      zP: x0 => x0.start(),
      zQ: x0 => x0.remove(),
      zR: (x0,x1) => x0.debug(x1),
      zS: (x0,x1,x2,x3,x4) => x0.wrapKey(x1,x2,x3,x4),
      zT: x0 => x0.toJSON(),
      zU: x0 => new firebase_app_check.ReCaptchaEnterpriseProvider(x0),
      zV: () => globalThis.firebase_firestore.DocumentReference,
      zW: x0 => x0.loader,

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
