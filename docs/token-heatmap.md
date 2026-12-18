# Read the token heatmap


[Install the plugin](../INSTALL.md) and open an OpenCode terminal
session. The sidebar shows up to 30 completed questions, oldest first.
It selects the latest question when it refreshes.

![Simulated OpenCode session investigating the missing tuna notes with
question 10 of 30 selected](terminal-biscuit.svg)

## Find a question

1.  Select a heatmap square. Read the squares from left to right, then
    move to the next row.
2.  Click a bar in either chart to select the same question. The
    triangle below the **Tokens** chart marks the selection.
3.  Use **‹** and **›** beside the question number to move one question
    at a time.

**Q10/30** means the tenth of 30 displayed questions. In this example,
totals range from 250 to 10,000 tokens. The conversation shows the
latest search fix, but the sidebar shows an earlier question about the
cat. The number beside the counter is its total. The coloured labels
show counts for each nonzero token type. Question numbers change as
older questions leave the window.

## Read the scale

**Peak** is the largest total, **Last** is the newest total and **Avg**
is the mean across the displayed questions. Selecting a different
question does not change these values.

The upper chart shows total tokens per question. Green indicates lower
usage, yellow is intermediate and red is near the top of the scale. The
scale rounds up from the peak, so colours can change when the window
changes.

The right axis shows tokens. **K** means thousands and **M** means
millions. When the peak exceeds 2.5 times the average, **Square root ·
Tokens** appears. This scale makes smaller bars easier to see. A bar
halfway up the chart then represents about a quarter of the axis
maximum.

## Compare token types

Expand **Distribution of I,O,R** below the coloured counts. Each bar
represents 100% of one question. It lines up with the same question in
the upper chart. Read the segments from bottom to top:

- **I** (blue): input, including context sent to the model.
- **O** (cyan): output.
- **R** (grey): reasoning.
- **C** (light grey): cache reads and writes, if enabled.

In the example, “Who gave the cat admin rights?” used 10,000 tokens.
Input accounts for 6,000 (60%), output for 2,000 (20%) and reasoning for
2,000 (20%). The chart rounds each segment to terminal rows. A small
share can disappear, so check the coloured counts below the prompt.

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
