// Read newest first so long sessions only need enough pages for 30 answers.
export async function history(page, includeCache = false) {
  const questions = []
  let cursor, usage
  do {
    const result = await page(cursor)
    for (const message of result.data) {
      if (message.type === "idle") {
        usage = message.outcome === "succeeded" ? { input: 0, output: 0, reasoning: 0, cache: 0 } : undefined
      } else if (message.type === "assistant" && usage && message.tokens) {
        usage.input += message.tokens.input
        usage.output += message.tokens.output
        usage.reasoning += message.tokens.reasoning ?? 0
        if (includeCache) usage.cache += (message.tokens.cache?.read ?? 0) + (message.tokens.cache?.write ?? 0)
      } else if (message.type === "user") {
        if (usage && usage.input + usage.output + usage.reasoning + usage.cache > 0) {
          questions.push({ ...usage, text: message.text.replace(/\s+/g, " ").trim() || "Attachment" })
        }
        usage = undefined
        if (questions.length === 30) return questions.reverse()
      }
    }
    cursor = result.cursor.next
  } while (cursor)
  return questions.reverse()
}

export function scale(peak) {
  const step = 10 ** Math.floor(Math.log10(peak)) / 2
  return Math.max(2, Math.ceil(peak / step) * step)
}

export function color(fraction) {
  const [start, end] = fraction < 0.5
    ? [[74, 199, 157], [255, 207, 86]]
    : [[255, 207, 86], [255, 86, 86]]
  const t = fraction < 0.5 ? fraction * 2 : fraction * 2 - 1
  return "#" + start.map((v, i) => Math.round(v + (end[i] - v) * t).toString(16)).join("")
}

// Each braille cell has two columns of four dots. Join adjacent questions
// at dot resolution so even steep changes form a continuous line.
export function chart(counts, max) {
  const rows = Array.from({ length: 6 }, () => Array(30).fill(0))
  const dots = [[1, 2, 4, 64], [8, 16, 32, 128]]
  const x = i => counts.length === 1 ? 59 : Math.round(59 * i / (counts.length - 1))
  const y = n => Math.round(23 * (1 - n / max))
  counts.forEach((n, i) => {
    const prev = Math.max(0, i - 1)
    const left = x(prev), top = y(counts[prev])
    const dx = x(i) - left, dy = y(n) - top
    const steps = Math.max(1, dx, Math.abs(dy))
    for (let j = 0; j <= steps; j++) {
      const col = left + Math.round(dx * j / steps)
      const row = top + Math.round(dy * j / steps)
      rows[row >> 2][col >> 1] |= dots[col % 2][row % 4]
    }
  })
  const lines = rows.map(row => row.map(bits => bits ? String.fromCharCode(0x2800 + bits) : " ").join(""))
  // Every terminal column belongs to the nearest question.
  const columns = Array.from({ length: 30 }, (_, col) => Math.round((2 * col + 0.5) * (counts.length - 1) / 59))
  return { lines, columns }
}
