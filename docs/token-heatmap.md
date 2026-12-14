# Read the token heatmap


[Install the plugin](../INSTALL.md) and open an OpenCode terminal
session. The sidebar shows up to 30 completed questions, oldest first.
It selects the latest question when it refreshes.

![The sidebar with question 4 selected](sidebar.png)

## Find a question

1.  Select a heatmap square. Read the squares from left to right, then
    move to the next row.
2.  Select a chart column to inspect the nearest question. The shaded
    band marks your selection. The dots between questions show the
    trend, not extra model calls.
3.  Use **‹** and **›** beside the question number to move one question
    at a time.

The selected question shows a short prompt preview and exact input,
output and total counts. Question numbers refer to the displayed window.
They change as older questions leave the window.

## Read the scale

Green means lower usage, yellow marks the midpoint and red marks the top
of the scale. The numbers under the colour strip give the scale for this
window. The upper limit rounds up from the largest total. Colours can
change when the peak changes.

The vertical axis shows tokens. **K** means thousands and **M** means
millions. Use the selected question for exact numbers.

## Understand the counts

The plugin adds the input, output and reasoning fields from each assistant
step between a user message and successful completion. A question that
triggers several tools can use multiple model calls. Input includes
context that OpenCode sends to the model, not just the text you typed.

Cache reads and writes are excluded by default. Set `includeCache: true` in
the plugin options to include them. The plugin skips failed, interrupted
and unfinished turns and turns with no positive token count.

**Latest**, **Peak**, **Average** and **Total** describe the displayed
questions. Selecting a different question changes the detail view, not
these statistics.

## Privacy

The plugin reads the active session through OpenCode. It does not create
its own history file or call external services. The prompt preview is
visible in the sidebar. Check it before sharing a screenshot.
