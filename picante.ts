import debug from 'debug'

const makeTrace = (x: string | string[]) => {
  const key = `picante:${Array.isArray(x) ? x.join(':') : x}`
  return debug(key)
}

export const SYMBOL = "⧗"
export const MARKED = "@@picante"

type Fn = (...args: any[]) => any

type Head<Func extends Fn> =
  Parameters<Func> extends [infer Head, ...infer Tail]
  ? [Head, ...Partial<Tail>]
  : []

type Remains<Applied extends any[], Expected extends any[]> = Applied extends [
  any,
  ...infer ATail,
]
  ? Expected extends [any, ...infer ETail]
  ? Remains<ATail, ETail>
  : []
  : Expected

type Curried<Func extends Fn> = <Applied extends Head<Func>>(
  ...args: Applied
) => Remains<Applied, Parameters<Func>> extends [any, ...any[]]
  ? Curried<(...args: Remains<Applied, Parameters<Func>>) => ReturnType<Func>>
  : ReturnType<Func>

export const stamp = <T extends object>(x: T) =>
  Object.defineProperty(x, MARKED, {
    value: true,
    enumerable: true,
    writable: false,
    configurable: false,
  })

const capitalize = (z: string) =>
  z.length ? z[0].toUpperCase() + z.slice(1) : z

export const placeholderToString = (z: any) =>
  isPlaceholder(z) ? "__" : capitalize(typeof z)

export function isPlaceholder(a?: any) {
  return a && a["@@functional/placeholder"] === true
}

const repeat = (x: string) => (y: number) => {
  const arr = new Array(y)
  return arr.fill(x)
}
const join = (x: string) => (ys: string[]) => ys.join(x)
/*
export function schonfinkel(
  name: string,
  len: number,
  received: any[],
  fn: Fn,
) {
  const FUN = function finkeled() {
    const argLen = arguments.length
    let combined = []
    let argsIdx = 0
    let left = len
    let combinedIdx = 0
    let hasPlaceholder = false
    while (combinedIdx < received.length || argsIdx < argLen) {
      let result
      if (
        combinedIdx < received.length &&
        (!isPlaceholder(received[combinedIdx]) || argsIdx >= argLen)
      ) {
        result = received[combinedIdx]
      } else {
        result = arguments[argsIdx]
        argsIdx += 1
      }
      combined[combinedIdx] = result
      if (!isPlaceholder(result)) {
        left -= 1
      } else {
        hasPlaceholder = true
      }
      combinedIdx += 1
    }
    if (!hasPlaceholder && left <= 0) {
      // @ts-ignore
      return fn.apply(this, combined)
    } else {
      const newLen = Math.max(0, left)
      const funk = schonfinkel(name, len, combined, fn)
      const _combined = combined.map(placeholderToString).join(" -> ")
      const remaining = join(" -> ")(repeat("?")(newLen))
      const signature = `${_combined} -> ${remaining}`
      const st = () => name
      funk.toString = st
      Object.defineProperty(funk, "name", {
        value: name,
      })
      Object.defineProperty(funk, Symbol.toStringTag, {
        get: st,
      })
      stamp(funk)
      Object.defineProperty(funk, "signature", {
        value: signature,
        enumerable: false,
        configurable: true,
        writable: false,
      })
      return funk
    }
  }
  Object.defineProperty(FUN, "name", {
    value: name,
  })
  Object.defineProperty(FUN, "length", {
    get: () => len,
  })
  stamp(FUN)
  return FUN
}
*/

export const curryFromTheInternet = <Func extends Fn>(
  f: Func,
  ...args: Partial<Parameters<Func>>
): Curried<Func> => {
  const curriedFunc = (...nextArgs: Head<Func>) => {
    const allArgs = [...args, ...nextArgs]

    if (allArgs.length >= f.length) {
      return f(...args, ...nextArgs)
    } else {
      return curryFromTheInternet(f, ...(allArgs as Parameters<Func>))
    }
  }

  return curriedFunc
}
interface FunctionMetadata {
  name: string
  length: number
}

/*
if (metadata.length === 0) {
      trace("setting metadata.length", $fn.length)
      metadata.length = $fn?.length ?? 0
    }
    const schonfinkeled = (...nextArgs: Head<Func>) => {

      function iterfink(fun: Func, rec: Parameters<Func>, meta: FunctionMetadata) {
        let argLen = $args.length
          , argsIdx = 0
          , left = metadata.length
          , combinedIdx = 0
          , hasPlaceholder = false
        let combined: any[] = []
        while (combinedIdx < rec.length || argsIdx < argLen) {
          let result: any
          if (combinedIdx < rec.length && (!isPlaceholder(rec[combinedIdx]) || argsIdx >= argLen)) {
            result = rec[combinedIdx]
          } else {
            result = $args[argsIdx]
            argsIdx += 1
          }
          trace("huh", result)
          trace("<>", combinedIdx)
          combined[combinedIdx] = result
          if (!isPlaceholder(result)) {
            left -= 1
          } else {
            hasPlaceholder = true
          }
          combinedIdx += 1
        }
        if (!hasPlaceholder && left <= 0) {
          return fun.apply(undefined, combined)
        } else {
          const newLen = Math.max(0, left)
          metadata.length = newLen
          const funk = iterfink(fun, combined as Parameters<Func>, meta)
          return funk
        }
      }
      return iterfink($fn, [...$args, ...nextArgs] as Parameters<Func>, metadata)
    }

    // return schonfinkeled
    Object.defineProperty(schonfinkeled, "name", {
      value: metadata.name,
    })
    Object.defineProperty(schonfinkeled, "length", {
      get: () => metadata.length,
    })
    stamp(schonfinkeled)
    return schonfinkeled

    // const all = args.concat(nextArgs)
    // if (all.length >= fn.length) {
    //   return fn.apply(undefined, all)
    // }
    // return __curry__(fn, ...(all as Parameters<Func>))


*/

export const curryPowder = (
  message: string
) => {
  const trace = makeTrace(message)
  const metadata = { name: SYMBOL + message, length: -1 }
  const __chaseTail__ = <Func extends Fn>(
    fff: Func,
    ...partialArgs: Partial<Parameters<Func>>
  ): Curried<Func> => (...nextArgs: Head<Func>) => {
    ///// INIT
    if (fff.length && metadata.length < 0) {
      metadata.length = fff.length
    }

    ///// HELPER
    function __iter__(name: string, len: number, args: Partial<Parameters<Func>>, fn: Func) {
    }


    const allArgs = [...partialArgs, ...nextArgs]
    if (allArgs.length >= fff.length) {
      return fff(...partialArgs, ...nextArgs)
    }
    return __chaseTail__(fff, ...(allArgs as Parameters<Func>))
  }
  return __chaseTail__
}
