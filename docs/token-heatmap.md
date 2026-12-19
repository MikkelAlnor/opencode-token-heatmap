# Read the token heatmap


[Install the plugin](../INSTALL.md) and open an OpenCode terminal
session. The sidebar shows up to 45 completed questions, oldest first.
It selects the latest question when it refreshes.

![Biscuit’s 42 breakfasts: a fictional session in OpenCode with question
42 selected and the distribution chart collapsed](biscuit-42-folded.png)

## Find a question

1.  Read the dots from left to right, then move to the next row. Each
    row has 15 slots. A diamond with white side markers shows the
    selected question.
2.  Click a dot or a bar in either chart. A white line sits under the
    selected bar in the upper chart. Both charts scroll together to keep
    the selection visible.
3.  Use **‹** and **›** beside the question number to move one question
    at a time.

**Q42/42** means the last of 42 questions. The heatmap shows all 42
dots. The charts show questions 13–42. Select the first dot to see
questions 1–30 instead. The total above the prompt matches the colour of
the selected diamond. Question numbers change as older questions leave
the 45-question window.

## Read the scale

The dashed line shows the average across all questions in the heatmap.
The scale and average stay fixed as the charts scroll.

The upper chart shows total tokens per question. Green indicates lower
usage, yellow is intermediate and red is near the top of the scale. The
scale rounds up from the peak, so colours can change when the window
changes.

The right axis shows tokens. **K** means thousands and **M** means
millions. When the peak exceeds 2.5 times the average, the chart
switches to a square-root scale. This makes smaller bars easier to see.
Check the middle axis label: it then shows about a quarter of the axis
maximum instead of half.

## Compare token types

Expand **Distribution of I,O,R** to see the selected question’s coloured
counts and the chart. Each bar represents 100% of one question. It lines
up with the same question in the upper chart. Read the segments from
bottom to top:

- **I** (blue): input, including context sent to the model.
- **O** (cyan): output.
- **R** (grey): reasoning.
- **C** (light grey): cache reads and writes, if enabled.

In the example, “Can we roll this back? Sent from my iPaw.” used 10,000
tokens. Input accounts for 6,000 (60%), output for 2,000 (20%) and
reasoning for 2,000 (20%). The chart rounds each segment to terminal
rows. A small share can disappear, so check the coloured counts above
the lower chart.

## Understand the counts

The plugin adds the input, output and reasoning fields from each
assistant step between a user message and successful completion. A
question that triggers several tools can use multiple model calls. Input
includes context that OpenCode sends to the model, not just the text you
typed.

Cache reads and writes are excluded by default. Set `includeCache: true`
in the plugin options to include them. The plugin skips failed,
interrupted and unfinished turns and turns with no positive token count.

See [installation and cache options](../INSTALL.md) to change what the
plugin counts. Token counts are not billing estimates.

## Privacy

The plugin reads the active session through OpenCode. It does not create
its own history file or call external services. The prompt preview is
visible in the sidebar. Check it before sharing a screenshot.
