import assert from "node:assert/strict"
import { chart, color, history, scale } from "./history.js"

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
const data = Array.from({ length: 31 }, (_, input) =>
  [done, { type: "assistant", tokens: { input, output: 1 } }, user]).flat()
assert.deepEqual((await history(async () => ({ data, cursor: {} }))).map(q => q.input + q.output + q.reasoning),
  Array.from({ length: 30 }, (_, i) => 30 - i))
assert.equal(scale(23651), 25000)
assert.equal(new Set(Array.from({ length: 101 }, (_, i) => color(i / 100))).size, 101)
assert.equal(chart([100], 100).lines[0].trim(), "⠈")
assert.equal(chart([100, 100], 100).lines[0], "⠉".repeat(30))
const { lines: line } = chart([0, 100, 0], 100)
for (let n = 1; n <= 30; n++) {
  const { columns } = chart(Array(n).fill(50), 100)
  assert.equal(columns.length, 30)
  assert.deepEqual([...new Set(columns)], Array.from({ length: n }, (_, i) => i))
  for (let i = 0; i < n; i++) {
    const values = Array(n).fill(0)
    values[i] = 100
    const peak = chart(values, 100).lines[0].search(/[⠁-⣿]/)
    assert.equal(columns[peak], i)
  }
}
assert(line[5].charCodeAt(0) & 64)
assert(line[5].charCodeAt(29) & 128)
assert(line.every(row => row.length === 30 && row.trim()))
