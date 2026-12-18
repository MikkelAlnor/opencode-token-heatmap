<p align="center">
  <img src="docs/banner.png" width="100%" alt="Token Heatmap for OpenCode — See where your tokens go, question by question.">
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &nbsp;·&nbsp;
  <a href="docs/token-heatmap.md">User guide</a> &nbsp;·&nbsp;
  <a href="INSTALL.md#troubleshooting">Troubleshooting</a> &nbsp;·&nbsp;
  <a href="https://github.com/MikkelAlnor/opencode-token-heatmap/issues">Report an issue</a>
</p>

**Token Heatmap** shows token use for your last 30 completed questions in the OpenCode sidebar. Click a bar to see the prompt and its token count. Expand **Distribution of I,O,R** to compare how much each answer used for input, output and reasoning.

## Quick start

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open a session with a completed answer and show the sidebar. Look for **Peak**, **Last** and **Avg** above the heatmap. If the panel is missing, run `/reload`.

Tested on **OpenCode 2.4.3**. No separate API key or additional packages required. [Manual install, updates and removal →](INSTALL.md)

## Read the sidebar

<p align="center">
  <a href="docs/terminal-wide.svg"><img src="docs/terminal-wide.svg" width="100%" alt="Mock OpenCode terminal with a code diff and test results on the left and 30 questions in the sidebar. Question 10 is selected and the distribution chart is collapsed."></a>
</p>

1. **Find a spike.** In this simulated session, the short green bars show small requests. The red bar for question 10 shows 10,000 tokens, 2.5 times the average. Select the bar or its heatmap square.
2. **Inspect the question.** “Build and test” used 6,000 input, 2,000 output and 2,000 reasoning tokens. Use **‹** and **›** to compare nearby questions.
3. **Compare proportions.** Expand **Distribution of I,O,R**. The blue segment of the tenth bar shows that input accounted for 60% of the total.

[Learn how the charts scale and what the counts include →](docs/token-heatmap.md)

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
