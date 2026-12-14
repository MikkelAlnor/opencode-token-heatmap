<p align="center">
  <img src="docs/banner.png" width="100%" alt="Token Heatmap for OpenCode — See where your tokens go, question by question.">
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &nbsp;·&nbsp;
  <a href="docs/token-heatmap.md">User guide</a> &nbsp;·&nbsp;
  <a href="INSTALL.md#troubleshooting">Troubleshooting</a> &nbsp;·&nbsp;
  <a href="https://github.com/MikkelAlnor/opencode-token-heatmap/issues">Report an issue</a>
</p>

**Token Heatmap is a sidebar plugin for the OpenCode terminal.** It shows how many tokens each of your last 30 questions and answers used. Click a square or a chart column to see the prompt and its input and output counts.

## Quick start

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open a session with a completed answer and expand the sidebar. Look for **Tokens per question**. If it’s missing, run `/reload`.

Tested on **OpenCode 2.4.3**. No separate API key or additional packages required. [Manual install, updates and removal →](INSTALL.md)

## Plugin preview · OpenCode sidebar

<img src="docs/walkthrough.png" width="100%" alt="Select the fourth square or the matching peak to inspect “build and test”. Its 17,968 input and 5,683 output tokens totalled 23,651, or 5.4 times the session average. Use the arrows to compare prompts.">

<details>
<summary><strong>How do I read the heatmap and chart?</strong></summary>

- **Heatmap:** Read left to right, then down. Green means low usage, yellow marks the midpoint and red marks the top of the numbered scale.
- **Trend:** Each shaded column selects a question. The dots trace the trend from oldest to latest.
- **Summary:** Latest, peak, average and total cover the displayed questions. The scale adjusts as the window changes.

[Read the example in the user guide →](docs/token-heatmap.md)

</details>

<details>
<summary><strong>Why can a short prompt use so many tokens?</strong></summary>

The model also receives conversation context and tool results. One answer can take several model calls. Token Heatmap adds the input and output fields across those steps, including the final response.

Separately reported cache and reasoning fields are excluded. Failed, interrupted and unfinished turns are skipped. These are token counts, not billing estimates.

</details>

<details>
<summary><strong>Where does my data go?</strong></summary>

The plugin reads session history through OpenCode. It does not send prompts to an external service or store a second copy of your history. The selected prompt is visible in the sidebar, so check it before sharing screenshots.

</details>

<details>
<summary><strong>How do I contribute?</strong></summary>

Run the tests with Node.js 18 or later. No dependency installation is needed.

```sh
node --test history.test.js
```

To update the guide, edit the [Quarto source](docs/token-heatmap.qmd) and render it:

```sh
quarto render docs/token-heatmap.qmd
```

</details>

---

<p align="center">
  <a href="LICENSE">MIT licence</a> &nbsp;·&nbsp;
  <a href="https://github.com/MikkelAlnor">MikkelAlnor</a>
</p>
