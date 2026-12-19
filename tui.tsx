import { Plugin } from "@opencode/plugin/tui"
import { TextAttributes } from "@opentui/core"
import { createMemo, createResource, createSignal, For, Show, onCleanup } from "solid-js"
import { chartStart, color, history, scale, stack } from "./history.js"

const format = (n: number) => n.toLocaleString("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 })
const axisFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 0 })
const sidebarWidth = 38
const innerWidth = sidebarWidth - 2
// Each pair is a full step and a half step blended with the empty tile.
// Shading the half step keeps the divider glyph in every cell.
const barColors = [
  "#e64d4d", "#844742", "#e5754d", "#845b42", "#e99f4e", "#826d42",
  "#cdb14f", "#676b47", "#8ba35e", "#47644e", "#358f71", "#2c5e54",
]
const selectedColors = [
  "#ff5656", "#914c47", "#ff8256", "#916247", "#ffae56", "#917847",
  "#efce5c", "#787d50", "#adcb76", "#577b5d", "#4ac79d", "#367a6a",
]
const emptyTile = "#222c37"
const heatRows = barColors.length
const tilePairs = Array.from({ length: heatRows / 2 }, (_, i) => i * 2)
// A terminal cell is roughly two squares tall. Draw the middle and bottom seams.
const seams = TextAttributes.STRIKETHROUGH | TextAttributes.UNDERLINE
const mixRows = 15
const tmux = !!process.env.TMUX || process.env.TERM_PROGRAM === "tmux" || process.env.TERM?.startsWith("tmux")
const tmuxScale = ["#5fd787", "#87d75f", "#d7d75f", "#ffff5f", "#ffff5f", "#ffd75f", "#ffd75f", "#ffd700", "#ffd700", "#ff875f", "#ff5f5f"]
const heatColor = (fraction: number) => tmux ? tmuxScale[Math.round(fraction * (tmuxScale.length - 1))] : color(fraction)

export default Plugin.define({
  id: "token-heatmap.tui",
  setup(context) {
    return context.ui.slot({
      prepend: "sidebar.content",
      render: (props) => {
        const [stats, { refetch }] = createResource(() => props.sessionID, async sessionID => {
          try {
            const messages = context.data.session.message
            await messages.sync(sessionID)
            const questions = await history(async (cursor?: number) => {
              if (cursor) await messages.loadMore(sessionID)
              const all = messages.list(sessionID)
              const end = all.length - (cursor ?? 0)
              return {
                data: all.slice(0, end).reverse(),
                cursor: { next: end > 0 && messages.more(sessionID) ? all.length : null },
              }
            }, context.options?.includeCache === true)
            if (!questions.length) return
            const counts = questions.map(q => q.input + q.output + q.reasoning + q.cache)
            const total = counts.reduce((a, b) => a + b, 0)
            const peak = Math.max(...counts)
            const max = scale(peak)
            return { questions, counts, total, peak, max }
          } catch {
            return null
          }
        })
        onCleanup(context.data.on("session.execution.succeeded", event => {
          if (event.data.sessionID === props.sessionID) void refetch()
        }))
        return <box width={sidebarWidth} flexDirection="column" marginBottom={1} border borderStyle="rounded" borderColor="#ffffff">
          <Show when={stats()} keyed fallback={
            <text fg={context.theme.text.base}><b>Token usage</b>{stats.loading ? " · Loading…" : stats() === null ? " · History unavailable" : " · No completed answers"}</text>
          }>{({ questions, counts, total, peak, max }) => {
            const last = counts.length - 1
            const [selected, select] = createSignal(last)
            const [mixOpen, setMixOpen] = createSignal(false)
            const current = () => questions[selected()]
            // Outliers stay visible: a square root axis only compresses when one spike dominates.
            const average = total / counts.length
            const sqrt = peak > 2.5 * average
            const tokenRow = (value: number) =>
              heatRows - 1 - Math.round((heatRows - 1) * (sqrt ? Math.sqrt(value / max) : value / max))
            const barTops = counts.map(tokenRow)
            const tokenColor = (count: number) => heatColor(Math.min(1, count / max))
            const fills = { input: "#5f87ff", output: "#5fffff", reasoning: "#8a8a8a", cache: "#afafaf" }
            const plotWidth = innerWidth - 6
            const bars = Math.min(plotWidth, counts.length)
            const start = createMemo((previous: number) => chartStart(previous, selected(), bars), counts.length - bars)
            const barWidth = Math.floor(plotWidth / bars)
            const firstWide = bars - (plotWidth % bars)
            const columns = createMemo(() => counts.slice(start(), start() + bars).flatMap((_, index) =>
              Array<number>(index < firstWide ? barWidth : barWidth + 1).fill(start() + index)))
            const leftMargin = 1
            const axisWidth = innerWidth - plotWidth - 2 - leftMargin
            const parts: ("input" | "output" | "reasoning" | "cache")[] = ["input", "output", "reasoning"]
            if (context.options?.includeCache === true) parts.push("cache")
            const visible = () => parts.filter(part => current()[part] > 0)
            const label = (name: string, value: number, items: number) => {
              const width = Math.floor((plotWidth + 2 - (items - 1)) / items)
              const full = format(value)
              const count = full.length + name.length + 2 <= width ? full : compact.format(value)
              return `${name}:${count.length + name.length + 2 > width ? "" : " "}${count}`
            }
            return (
            <box flexDirection="column">
              <For each={[0, 15, 30]}>{start =>
                <box flexDirection="row" marginLeft={leftMargin} width={plotWidth + 2} height={1}>
                  <For each={counts.slice(start, start + 15)}>{(n, offset) => {
                    const index = start + offset()
                    const left = 2 * offset() + 1
                    return <>
                      <text position="absolute" left={left} width={1} fg={tokenColor(n)}
                        onMouseDown={() => select(index)}>{selected() === index ? "◆" : "●"}</text>
                      <Show when={selected() === index}>
                        <text position="absolute" left={left - 1} width={1} fg="#ffffff">‹</text>
                        <text position="absolute" left={left + 1} width={1} fg="#ffffff">›</text>
                      </Show>
                    </>
                  }}</For>
                </box>
              }</For>
              <box flexDirection="column" marginLeft={leftMargin} marginTop={1}>
                <box flexDirection="row">
                  <box flexDirection="column" width={plotWidth + 2} paddingX={1}>
                    <For each={tilePairs}>{row =>
                      <box flexDirection="row">
                        <For each={columns()}>{index => {
                          const top = barTops[index]
                          const shade = Math.max(row, top)
                          return <text width={1} attributes={seams} fg="#0d141b"
                            bg={row + 1 < top ? emptyTile : (selected() === index ? selectedColors : barColors)[shade]}
                            onMouseDown={() => select(index)}>▏</text>
                        }}</For>
                      </box>
                    }</For>
                    <box flexDirection="row">
                      <For each={columns()}>{index =>
                        <text width={1} fg="#ffffff" onMouseDown={() => select(index)}>{index === selected() ? "─" : " "}</text>
                      }</For>
                    </box>
                  </box>
                <box flexDirection="column" width={axisWidth}>
                  <For each={[0, Math.round((heatRows - 1) / 2), heatRows - 1]}>{row => {
                    const bottom = heatRows - 1
                    const fraction = 1 - row / bottom
                    const value = max * (sqrt ? fraction * fraction : fraction)
                    const tick = axisFormat.format(value)
                    return <text position="absolute" top={Math.floor(row / 2)} width={axisWidth} wrapMode="char" fg={context.theme.text.base}>{tick}</text>
                  }}</For>
                </box>
                </box>
                <box flexDirection="row" width={plotWidth + 2} justifyContent="center" gap={1}>
                  <box flexDirection="row">
                    <Show when={selected() > 0}>
                      <text width={2} fg={context.theme.text.base} onMouseDown={() => select(Math.max(0, selected() - 1))}>‹</text>
                    </Show>
                    <text fg={context.theme.text.base}><b>{`Q${selected() + 1}/${counts.length}`}</b></text>
                    <Show when={selected() < last}>
                      <text fg={context.theme.text.base} onMouseDown={() => select(selected() + 1)}>{" ›"}</text>
                    </Show>
                  </box>
                  <text fg={context.theme.text.base}>·</text>
                  <text fg={tokenColor(counts[selected()])}><b>{`${format(counts[selected()])} tokens`}</b></text>
                </box>
              </box>
              <box flexDirection="column" marginLeft={leftMargin} width={plotWidth + 2} border borderStyle="rounded" borderColor="#ffffff" paddingX={1}>
                <text fg={context.theme.text.base} maxHeight={6} truncate>{current().text}</text>
              </box>
              <box flexDirection="column" marginLeft={leftMargin}>
                <box flexDirection="row" width={plotWidth + 2} justifyContent="center" onMouseDown={() => setMixOpen(!mixOpen())}>
                  <text fg={context.theme.text.base}>{`${mixOpen() ? "▾" : "▸"} Distribution of I,O,R`}</text>
                </box>
                <Show when={mixOpen()}>
                <box flexDirection="row" gap={1} width={plotWidth + 2}>
                  <For each={visible()}>{part =>
                    <box flexGrow={1} flexBasis={0} alignItems="center" backgroundColor={fills[part]}>
                      <text fg="#000000">{label(part[0].toUpperCase(), current()[part], visible().length)}</text>
                    </box>
                  }</For>
                </box>
                <box flexDirection="row">
                <box flexDirection="row" width={plotWidth + 2} border borderStyle="rounded" borderColor="#ffffff">
                  <box flexDirection="column">
                    <For each={Array.from({ length: mixRows }, (_, index) => index)}>{(_, row) =>
                      <box flexDirection="row">
                        <For each={columns()}>{(index, col) => {
                          const rows = stack(questions[index], parts, counts[index], mixRows)
                          const divider = () => col() > 0 && columns()[col() - 1] !== index
                          return <text width={1} fg="#000000" bg={fills[rows[row()]]}
                            onMouseDown={() => select(index)}>{divider() ? "▏" : " "}</text>
                        }}</For>
                      </box>
                    }</For>
                  </box>
                </box>
                <box flexDirection="column" width={axisWidth} height={mixRows} marginTop={1} alignItems="center" justifyContent="space-between">
                  <For each={parts.slice().reverse()}>{part =>
                    <text fg={fills[part]}><b>{part[0].toUpperCase()}</b></text>
                  }</For>
                </box>
                </box>
                </Show>
              </box>
            </box>
          )}}</Show>
        </box>
      },
    })
  },
})
