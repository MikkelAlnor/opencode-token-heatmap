# Token Heatmap for OpenCode

Find the questions that used the most tokens. Select a square or a chart column in the OpenCode terminal sidebar to see the prompt, total tokens and input/output split.

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open a session with a completed answer and expand the sidebar. If the panel is missing, run `/reload`.

<img src="docs/sidebar.png" width="380" alt="OpenCode sidebar with a heatmap, token trend and selected question showing 17,968 input and 5,683 output tokens">

The chart covers the last 30 completed questions in the active session. It counts input and output across model steps. It excludes separately reported cache and reasoning fields. The numbers are token counts, not a bill.

Tested with OpenCode 2.4.3. The plugin reads session history through OpenCode. It needs no separate API key and sends no data to an external service.

[Installation and troubleshooting](INSTALL.md) · [User guide](docs/token-heatmap.md) · [MIT licence](LICENSE)

## Development

Run `node --test history.test.js` with Node.js 18 or later. No dependency installation is needed. Edit the [Quarto source](docs/token-heatmap.qmd) and run `quarto render docs/token-heatmap.qmd` to update the guide.
