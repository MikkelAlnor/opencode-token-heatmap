export function chartStart(previous, selected, width) {
  return Math.max(selected - width + 1, Math.min(previous, selected))
}

// Read newest first so long sessions only need enough pages for 45 answers.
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
        if (questions.length === 45) return questions.reverse()
      }
    }
    cursor = result.cursor.next
  } while (cursor)
  return questions.reverse()
}

// Round up to 1, 2, 2.5 or 5 times a power of ten so axis labels stay clean.
export function scale(peak) {
  const base = 10 ** Math.floor(Math.log10(Math.max(2, peak)))
  const step = [1, 2, 2.5, 5].find(m => peak <= m * base) ?? 10
  return step * base
}

export function color(fraction) {
  const [start, end, t] = fraction < 0.2
    ? [[74, 199, 157], [235, 230, 86], fraction / 0.2]
    : fraction < 0.8
      ? [[235, 230, 86], [255, 205, 25], (fraction - 0.2) / 0.6]
      : [[255, 205, 25], [255, 86, 86], (fraction - 0.8) / 0.2]
  return "#" + start.map((v, i) => Math.round(v + (end[i] - v) * t).toString(16)).join("")
}

// Round cumulative boundaries so the segments fill the bar exactly.
export function stack(question, parts, total, height) {
  const rows = []
  let sum = 0
  for (const part of parts) {
    sum += question[part]
    const end = Math.round(height * sum / total)
    while (rows.length < end) rows.push(part)
  }
  return rows.reverse()
}
