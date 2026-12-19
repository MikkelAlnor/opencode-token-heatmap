<p align="center">
  <img src="docs/banner.png" width="100%" alt="Token Heatmap for OpenCode — See where your tokens go, question by question.">
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &nbsp;·&nbsp;
  <a href="docs/biscuit-42-folded.png">Full-size preview</a> &nbsp;·&nbsp;
  <a href="docs/token-heatmap.md">User guide</a> &nbsp;·&nbsp;
  <a href="INSTALL.md#troubleshooting">Troubleshooting</a> &nbsp;·&nbsp;
  <a href="https://github.com/MikkelAlnor/opencode-token-heatmap/issues">Report an issue</a>
</p>

**Token Heatmap** shows how many tokens each of your last **45 completed questions** used in OpenCode. Click a dot or bar to see the prompt, its total and the split between input, output and reasoning.

## Preview

The feeder serves breakfast once a day. Biscuit found the time zone button.

<p align="center">
  <a href="docs/biscuit-42-folded.png"><img src="docs/biscuit-42-folded.png" width="100%" alt="OpenCode debugging a cat feeder. The sidebar shows 42 questions, the last 30 bars and Biscuit’s 10,000-token rollback request with the distribution chart collapsed."></a>
</p>

*OpenCode 2.4.3 in a 160 × 65 terminal, with fictional messages and token counts. [Open the full-size preview →](docs/biscuit-42-folded.png)*

1. **Find the spike.** The red diamond marks question 42. The last bar reaches 10,000 tokens. The dashed line marks the average across all 42 questions.
2. **Read the prompt.** “Can we roll this back? Sent from my iPaw.” Use **‹** and **›** beside the question number to see what led to this appeal.
3. **Check the split.** Expand **Distribution of I,O,R**. Biscuit’s appeal used 6,000 input tokens, 2,000 output tokens and 2,000 reasoning tokens. It earned him zero extra breakfasts.

Both charts show up to 30 questions at once. Select an earlier dot and the charts scroll together. [Read the sidebar guide →](docs/token-heatmap.md)

## Quick start

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open a session with a completed answer and show the sidebar. Look for the coloured dots above the bars. If the panel is missing, run `/reload`.

Tested on **OpenCode 2.4.3**. No separate API key or additional packages required. [Manual install, updates and removal →](INSTALL.md)

## Common questions

<details>
<summary><strong>Why can a short prompt use so many tokens?</strong></summary>

The model also receives conversation context and tool results. One answer can take several model calls. Token Heatmap adds input, output and reasoning across those steps, including the final response.

Reasoning tokens are included. Cache reads and writes are excluded by default. To include them, set `includeCache: true` in the plugin options in `opencode.json(c)`. Failed, interrupted and unfinished turns are skipped. These are token counts, not billing estimates.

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
