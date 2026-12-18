import { Plugin } from "@opencode/plugin/tui"
import { createResource, createSignal, For, Show, onCleanup } from "solid-js"
import { color, history, scale, stack } from "./history.js"

const format = (n: number) => n.toLocaleString("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 })
const axisFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 0 })
const sidebarWidth = 38
const innerWidth = sidebarWidth - 2
// One colour per terminal row, from the top of the chart to the baseline.
const barColors = [
  "#ff5656", "#ff714c", "#ff8d41", "#ffa837", "#fdbc36",
  "#f8c73f", "#f3d347", "#eede50", "#e3e559", "#cae065",
  "#b0db70", "#97d67b", "#7dd186", "#64cc92", "#4ac79d",
]
const heatRows = barColors.length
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
            const sqrt = peak > 2.5 * total / counts.length
            const fills = { input: "#5f87ff", output: "#5fffff", reasoning: "#8a8a8a", cache: "#afafaf" }
            const plotWidth = Math.max(counts.length, innerWidth - 6)
            const barWidth = Math.floor(plotWidth / counts.length)
            const firstWide = counts.length - (plotWidth % counts.length)
            const columns = counts.flatMap((_, index) =>
              Array<number>(index < firstWide ? barWidth : barWidth + 1).fill(index))
            const leftMargin = 1
            const axisWidth = innerWidth - plotWidth - 2 - leftMargin
            const cursor = () => {
              const index = selected()
              return (columns.indexOf(index) + columns.lastIndexOf(index)) / 2
            }
            const guide = (offset: number) =>
              offset === 0 ? "│" : offset === -0.5 ? "▕" : offset === 0.5 ? "▏" : " "
            const parts: ("input" | "output" | "reasoning" | "cache")[] = ["input", "output", "reasoning"]
            if (context.options?.includeCache === true) parts.push("cache")
            const visible = () => parts.filter(part => current()[part] > 0)
            const label = (name: string, value: number, items: number) => {
              const width = Math.floor((plotWidth + 2 - (items - 1)) / items)
              const full = format(value)
              const count = full.length + name.length + 2 <= width ? full : compact.format(value)
              return `${name}:${count.length + name.length + 2 > width ? "" : " "}${count}`
            }
            const summary = (name: string, value: number) => label(name, value, 3)
            return (
            <box flexDirection="column">
              <box flexDirection="row" width={plotWidth + 2} marginLeft={leftMargin} justifyContent="space-between" marginBottom={1}>
                <For each={[summary("Peak", peak), summary("Last", counts[last]), summary("Avg", Math.round(total / counts.length))]}>{text =>
                  <text fg={context.theme.text.base}>{text}</text>
                }</For>
              </box>
              <For each={[0, 15].filter(start => start < counts.length)}>{start =>
                <box flexDirection="row" paddingX={2}>
                  <For each={counts.slice(start, start + 15)}>{(n, offset) =>
                    <text width={2}
                      fg={heatColor(Math.min(1, n / max))} onMouseDown={() => select(start + offset())}>
                      {selected() === start + offset() ? "▣" : "□"}
                    </text>
                  }</For>
                </box>
              }</For>
              <box flexDirection="column" marginTop={1} marginLeft={leftMargin}>
                <box flexDirection="row" justifyContent="center">
                  <text fg={context.theme.text.base}>{`${sqrt ? "Square root · " : ""}Tokens`}</text>
                </box>
                <box flexDirection="row">
                <box flexDirection="row" width={plotWidth + 2} border borderStyle="rounded" borderColor="#ffffff">
                  <box flexDirection="column">
                    <For each={barColors}>{(barColor, row) =>
                      <box flexDirection="row">
                        <For each={Array.from({ length: plotWidth }, (_, index) => index)}>{(_, col) => {
                          const index = columns[col()]
                          const height = 1 + Math.round((heatRows - 1) * (sqrt ? Math.sqrt(counts[index] / max) : counts[index] / max))
                          const filled = row() >= heatRows - height
                          const divider = col() > 0 && columns[col() - 1] !== index
                          return <text width={1} fg={filled ? "#000000" : "#ffffff"}
                            bg={filled ? barColor : undefined}
                            onMouseDown={() => select(index)}>
                            {filled ? (divider ? "▏" : " ") : guide(col() - cursor())}
                          </text>
                        }}</For>
                      </box>
                    }</For>
                  </box>
                </box>
                <box flexDirection="column" width={axisWidth} marginTop={1}>
                  <For each={[0, Math.round((heatRows - 1) / 2), heatRows - 1]}>{row => {
                    const bottom = heatRows - 1
                    const fraction = 1 - row / bottom
                    const value = max * (sqrt ? fraction * fraction : fraction)
                    const tick = axisFormat.format(value)
                    return <text position="absolute" top={row} width={axisWidth} wrapMode="char" fg={context.theme.text.base}>{tick}</text>
                  }}</For>
                </box>
                </box>
                <text fg="#ffffff">{" ".repeat(Math.floor(cursor()) + 1) + (Number.isInteger(cursor()) ? "▲" : "◢◣")}</text>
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
                  <text fg={context.theme.text.base}><b>{`${format(counts[selected()])} tokens`}</b></text>
                </box>
              </box>
              <box flexDirection="column" marginLeft={leftMargin} width={plotWidth + 2} border borderStyle="rounded" borderColor="#ffffff" paddingX={1}>
                <text fg={context.theme.text.base} maxHeight={6} truncate>{current().text}</text>
              </box>
              <box flexDirection="row" gap={1} marginLeft={leftMargin} width={plotWidth + 2}>
                <For each={visible()}>{part =>
                  <box flexGrow={1} flexBasis={0} alignItems="center" backgroundColor={fills[part]}>
                    <text fg="#000000">{label(part[0].toUpperCase(), current()[part], visible().length)}</text>
                  </box>
                }</For>
              </box>
              <box flexDirection="column" marginTop={1} marginLeft={leftMargin}>
                <box flexDirection="row" justifyContent="center" onMouseDown={() => setMixOpen(!mixOpen())}>
                  <text fg={context.theme.text.base}>{`${mixOpen() ? "▾" : "▸"} Distribution of I,O,R`}</text>
                </box>
                <Show when={mixOpen()}>
                <box flexDirection="row">
                <box flexDirection="row" width={plotWidth + 2} border borderStyle="rounded" borderColor="#ffffff">
                  <box flexDirection="column">
                    <For each={Array.from({ length: mixRows }, (_, index) => index)}>{(_, row) =>
                      <box flexDirection="row">
                        <For each={columns}>{(index, col) => {
                          const rows = stack(questions[index], parts, counts[index], mixRows)
                          const divider = () => col() > 0 && columns[col() - 1] !== index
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
