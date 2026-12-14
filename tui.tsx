import { Plugin } from "@opencode/plugin/tui"
import { createResource, createSignal, For, Show, onCleanup } from "solid-js"
import { chart, color, history, scale } from "./history.js"

const format = (n: number) => n.toLocaleString("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 3 })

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
            const { lines, columns } = chart(counts, max)
            return { questions, counts, total, peak, max, lines, columns }
          } catch {
            return null
          }
        })
        onCleanup(context.data.on("session.execution.succeeded", event => {
          if (event.data.sessionID === props.sessionID) void refetch()
        }))
        return <box flexDirection="column" marginBottom={1}>
          <text fg={context.theme.text.base}><b>Tokens per question</b></text>
          <Show when={stats()} keyed fallback={
            <text fg={context.theme.text.base}>{stats.loading ? "Loading…" : stats() === null ? "History unavailable" : "No completed answers"}</text>
          }>{({ questions, counts, total, peak, max, lines, columns }) => {
            const last = counts.length - 1
            const [selected, select] = createSignal(last)
            const current = () => questions[selected()]
            const stat = (n: number) => (format(n).length <= 9 ? format(n) : compact.format(n)).padStart(9)
            return (
            <box flexDirection="column">
              <For each={[0, 10, 20].filter(i => i < counts.length)}>{i =>
                <box flexDirection="row"><For each={counts.slice(i, i + 10)}>{(n, j) =>
                  <text fg={color(n / max)} width={3} onMouseDown={() => select(i + j())}>██</text>
                }</For></box>
              }</For>
              <box flexDirection="row" marginTop={1}>
                <For each={Array.from({ length: 30 }, (_, i) => i / 29)}>{t =>
                  <text fg={color(t)}>━</text>
                }</For>
              </box>
              <box width={30} flexDirection="row" justifyContent="space-between">
                <text fg={context.theme.text.base} width={6}>0</text>
                <text fg={context.theme.text.base}>{compact.format(max / 2)}</text>
                <text fg={context.theme.text.base}>{compact.format(max).padStart(6)}</text>
              </box>
              <box flexDirection="column" marginTop={1}>
                <For each={lines}>{(line, i) =>
                  <box flexDirection="row">
                    <box width={30} flexDirection="row">
                      <For each={line.split("")}>{(dot, col) =>
                        <text width={1} fg={color(1 - i() / 5)}
                          onMouseDown={() => select(columns[col()])}
                          bg={columns[col()] === selected() ? "#657387" : columns[col()] % 2 ? "#292d33" : "#393e46"}>{dot}</text>
                      }</For>
                    </box>
                    <text fg={context.theme.text.base}>{i() % 2 ? "│" : `┤ ${compact.format(max * (1 - i() / 6))}`}</text>
                  </box>
                }</For>
                <text fg={context.theme.text.base}>{"─".repeat(30) + "┘ 0"}</text>
                <box width={30} flexDirection="row" justifyContent="space-between">
                  <text fg={context.theme.text.base} width={6}>{counts.length > 1 ? "Oldest" : ""}</text>
                  <text fg={context.theme.text.base}>{counts.length === 1 ? "1 question" : `${counts.length} questions`}</text>
                  <text fg={context.theme.text.base}>Latest</text>
                </box>
              </box>
              <box width={36} flexDirection="column" marginTop={1}>
                <box flexDirection="row" justifyContent="space-between">
                  <box flexDirection="row">
                    <text fg={context.theme.text.base} onMouseDown={() => select(Math.max(0, selected() - 1))}>{selected() ? "‹ " : "  "}</text>
                    <text fg={context.theme.text.base}><b>{`Q${selected() + 1} of ${counts.length}`}</b></text>
                    <text fg={context.theme.text.base} onMouseDown={() => select(Math.min(last, selected() + 1))}>{selected() < last ? " ›" : "  "}</text>
                  </box>
                  <text fg={color(counts[selected()] / max)}>{`${format(counts[selected()])} tokens`}</text>
                </box>
                <text fg={context.theme.text.base} maxHeight={6} truncate>{current().text}</text>
                <text fg={context.theme.text.base}>{`In ${format(current().input)} · Out ${format(current().output)} · R ${format(current().reasoning)}${context.options?.includeCache === true ? ` · Cache ${format(current().cache)}` : ""}`}</text>
              </box>
              <box width={36} flexDirection="column" marginTop={1}>
                  <text fg={context.theme.text.base}>{`Latest  ${stat(counts[last])}    Peak  ${stat(peak)}`}</text>
                  <text fg={context.theme.text.base}>{`Average ${stat(Math.round(total / counts.length))}    Total ${stat(total)}`}</text>
              </box>
            </box>
          )}}</Show>
        </box>
      },
    })
  },
})
