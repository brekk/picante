import debug from "debug";

const makeTrace = (x: string | string[]) => {
  const key = `picante:${Array.isArray(x) ? x.join(":") : x}`;
  return debug(key);
};

export const SYMBOL = "⧗";
export const MARKED = "@@picante";
export const ARROWED = " -> ";

type Fn = (...args: any[]) => any;

type Head<Func extends Fn> =
  Parameters<Func> extends [infer Head, ...infer Tail]
  ? [Head, ...Partial<Tail>]
  : [];

type Remains<Applied extends any[], Expected extends any[]> = Applied extends [
  any,
  ...infer ATail,
]
  ? Expected extends [any, ...infer ETail]
  ? Remains<ATail, ETail>
  : []
  : Expected;

type Curried<Func extends Fn> = <Applied extends Head<Func>>(
  ...args: Applied
) => Remains<Applied, Parameters<Func>> extends [any, ...any[]]
  ? Curried<(...args: Remains<Applied, Parameters<Func>>) => ReturnType<Func>>
  : ReturnType<Func>;

export const stamp = <T extends object>(x: T) =>
  Object.defineProperty(x, MARKED, {
    value: true,
    enumerable: true,
    writable: false,
    configurable: false,
  });

const capitalize = (z: string) =>
  z.length ? z[0].toUpperCase() + z.slice(1) : z;

export const placeholderToString = (z: any) =>
  isPlaceholder(z) ? "__" : capitalize(typeof z);

export const __ = { ["@@functional/placeholder"]: true };
export const $ = __;

export function isPlaceholder(a?: any) {
  return a && a["@@functional/placeholder"] === true;
}

const repeat = (x: string) => (y: number) => {
  const arr = new Array(y);
  return arr.fill(x);
};
const join = (x: string) => (ys: string[]) => ys.join(x);

export const curryFromTheInternet = <Func extends Fn>(
  f: Func,
  ...args: Partial<Parameters<Func>>
): Curried<Func> => {
  const curriedFunc = (...nextArgs: Head<Func>) => {
    const allArgs = [...args, ...nextArgs];

    if (allArgs.length >= f.length) {
      return f(...args, ...nextArgs);
    } else {
      return curryFromTheInternet(f, ...(allArgs as Parameters<Func>));
    }
  };

  return curriedFunc;
};
interface FunctionMetadata {
  name: string;
  length: number;
}

export const sign =
  <Func extends Fn>(name: string) =>
    (newLen: number, combined: Partial<Parameters<Func>>, funk: Func) => {
      const _combined = combined.map(placeholderToString).join(ARROWED);
      const remaining = join(ARROWED)(repeat("?")(newLen));
      const signature = `${_combined} -> ${remaining}`;
      const st = () => name;
      funk.toString = st;
      Object.defineProperty(funk, "name", {
        value: name,
      });
      Object.defineProperty(funk, Symbol.toStringTag, {
        get: st,
      });
      stamp(funk);
      Object.defineProperty(funk, "signature", {
        value: signature,
        enumerable: false,
        configurable: true,
        writable: false,
      });
      return funk;
    };

export const curryPowder = (message: string) => {
  const trace = makeTrace(message);
  const metadata = { name: SYMBOL + message, length: -1 };
  trace('initializing...', message)
  const __chaseTail__ = <Func extends Fn>(
    fff: Func,
    ...partialArgs: Partial<Parameters<Func>>
  ): Curried<Func> => {
    ///// INIT
    if (fff.length && metadata.length < 0) {
      metadata.length = fff.length;
      trace("updating metadata length", metadata.length);
    }

    ///// HELPER
    function __iter__(
      name: string,
      len: number,
      received: Partial<Parameters<Func>>,
      fn: Func,
    ) {
      const $CURRY = function inner(...innerArgs: Head<Func>) {
        trace('curry inner', innerArgs)
        const argLen = innerArgs.length;
        let combined: Array<Parameters<Func>> = [];
        let argsIdx = 0;
        let left = len;
        let combinedIdx = 0;
        let hasPlaceholder = false;
        while (combinedIdx < received.length || argsIdx < argLen) {
          let result: any;
          if (
            combinedIdx < received.length ||
            !isPlaceholder(received[combinedIdx]) ||
            argsIdx >= argLen
          ) {
            result = received[combinedIdx];
          } else {
            result = innerArgs[argsIdx];
            argsIdx += 1;
          }
          combined[combinedIdx] = result;
          if (!isPlaceholder(result)) {
            left -= 1;
          } else {
            hasPlaceholder = true;
          }
          combinedIdx += 1;

          if (!hasPlaceholder && left <= 0) {
            return fn.apply(this, combined);
          }
          return sign(metadata.name)(
            left,
            combined as Partial<Parameters<Func>>,
            fn,
          );
        }
      };
      Object.defineProperty($CURRY, "name", { value: name });
      Object.defineProperty($CURRY, "length", { get: () => len });
      stamp($CURRY);
      return $CURRY;
    }
    console.log("PARTIAL NARGS", partialArgs);
    return __iter__(
      metadata.name,
      metadata.length,
      partialArgs as Partial<Parameters<Func>>,
      fff,
    );
  };
  return __chaseTail__;
};
