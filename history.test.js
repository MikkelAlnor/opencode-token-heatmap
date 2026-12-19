import assert from "node:assert/strict"
import { stack, color, history, scale, chartStart } from "./history.js"

const user = { type: "user", text: "First" }
const step = { type: "assistant", tokens: { input: 100, output: 20, reasoning: 5, cache: { read: 500, write: 10 } } }
const done = { type: "idle", outcome: "succeeded" }
const pages = [
  [step, user, done, step],
  [step, { ...user, text: "Second\nquestion" }, { type: "idle", outcome: "interrupted" }, step, user, done, step, user],
]
assert.deepEqual(await history(async (cursor = 0) => ({
  data: pages[cursor], cursor: { next: cursor === 0 ? 1 : null },
})), [
  { text: "First", input: 100, output: 20, reasoning: 5, cache: 0 },
  { text: "Second question", input: 200, output: 40, reasoning: 10, cache: 0 },
])
assert.deepEqual((await history(async () => ({
  data: [done, step, user], cursor: {},
}), true))[0], {
  text: "First", input: 100, output: 20, reasoning: 5, cache: 510,
})
const data = Array.from({ length: 46 }, (_, input) =>
  [done, { type: "assistant", tokens: { input, output: 1 } }, user]).flat()
assert.deepEqual((await history(async () => ({ data, cursor: {} }))).map(q => q.input + q.output + q.reasoning),
  Array.from({ length: 45 }, (_, i) => 45 - i))
assert.equal(chartStart(15, 20, 30), 15)
assert.equal(chartStart(15, 0, 30), 0)
assert.equal(chartStart(0, 30, 30), 1)
assert.equal(chartStart(0, 44, 30), 15)
assert.equal(scale(23651), 25000)
assert.equal(scale(2377), 2500)
assert.equal(scale(800), 1000)
assert.equal(new Set(Array.from({ length: 101 }, (_, i) => color(i / 100))).size, 101)
const parts = ["input", "output", "reasoning", "cache"]
assert.deepEqual(stack({input: 60, output: 20, reasoning: 10, cache: 10}, parts, 100, 10),
  ["cache", "reasoning", "output", "output", ...Array(6).fill("input")])
const rounded = stack({input: 2, output: 1, reasoning: 0, cache: 0}, parts, 3, 7)
assert.deepEqual(rounded, [...Array(2).fill("output"), ...Array(5).fill("input")])
