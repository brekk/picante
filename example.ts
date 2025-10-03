import { __ as $, curryPowder, curryFromTheInternet } from './picante.ts'

const mathematics = (a: number, b: number, c: number, d: string) => {
  console.log("A", a)
  console.log("B", b)
  console.log("C", c)
  console.log("D", d)
  const len = Math.min(Math.floor(b + c / a), 2)
  console.log("LEN", len)
  const r = new Array(len)
  r.fill(d)
  return r
}

const test1 = curryPowder("stupid")(mathematics)
const test2 = curryFromTheInternet(mathematics)

console.log('test 2', test2(2)(4, 6)("na"))
console.log('test 1', test1(2)(4, 6)("na"))
// console.log('test 1 with placeholders', test1(2)($, 6)(4)("na"))
