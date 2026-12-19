<p align="center">
  <img src="docs/banner.png" width="100%" alt="Token Heatmap for OpenCode — See where your tokens go, question by question.">
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &nbsp;·&nbsp;
  <a href="#preview">Preview</a> &nbsp;·&nbsp;
  <a href="#read-the-grid">Read the grid</a> &nbsp;·&nbsp;
  <a href="docs/token-heatmap.md">User guide</a> &nbsp;·&nbsp;
  <a href="INSTALL.md#troubleshooting">Troubleshooting</a> &nbsp;·&nbsp;
  <a href="https://github.com/MikkelAlnor/opencode-token-heatmap/issues">Report an issue</a>
</p>

**Token Heatmap** puts your last **45 completed questions** in the OpenCode sidebar. Click a spike to see the prompt that caused it, then check how many tokens went to input, output and reasoning.

## Quick start

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open the sidebar in a session with a completed answer. If the dots don’t appear, run `/reload`.

Tested with **OpenCode 2.4.3**. No separate API key or extra packages required. [Update, configure or uninstall →](INSTALL.md)

## Preview

**Biscuit’s 42 breakfasts.** The feeder serves breakfast once a day. Biscuit found the time zone button.

<p align="center">
  <a href="docs/biscuit-42-grid.png"><img src="docs/biscuit-42-grid.png" width="100%" alt="OpenCode debugging a cat feeder. The heatmap shows 42 questions. The rightmost column reaches 10,000 tokens for Biscuit’s rollback request. Distribution is folded."></a>
</p>

*OpenCode in a 160 × 65 terminal with fictional messages and token counts. [View full size →](docs/biscuit-42-grid.png)*

## Read the grid

<p align="center">
  <a href="docs/grid-guide.png"><img src="docs/grid-guide.png" width="100%" alt="Sidebar close-up. Select a dot to highlight its column in the 30-question grid. Use the arrows beside Q42/42 to compare prompts. Expand Distribution of I,O,R for the token breakdown."></a>
</p>

The **dots** show the whole 45-question window. The **grid** shows up to 30 questions at a time. In the preview, that’s questions 13–42. Click the first dot to bring questions 1–30 into view.

The red diamond marks Biscuit’s final request: **“Can we roll this back? Sent from my iPaw.”** Expand **Distribution of I,O,R** to see how those 10,000 tokens break down:

| Input | Output | Reasoning | Extra breakfasts |
|---:|---:|---:|---:|
| 6,000 (60%) | 2,000 (20%) | 2,000 (20%) | 0 |

<p align="center">
  <img src="docs/distribution-grid.png" width="48%" alt="Expanded Distribution of I,O,R. Columns line up with the questions above. Blue is input, cyan output and grey reasoning. Exact counts sit above the grid.">
</p>

Click any column in the lower grid to inspect that question. The exact I/O/R counts stay visible above the grid.

[How the scale and token counts work →](docs/token-heatmap.md#read-the-scale)

## Common questions

<details>
<summary><strong>Why can a short prompt use so many tokens?</strong></summary>

The model also receives conversation history and tool results. One answer can take several model calls. Token Heatmap adds input, output and reasoning across those calls. It skips failed, interrupted and unfinished answers.

</details>

<details>
<summary><strong>Do cache reads and writes count?</strong></summary>

By default, no. Set [<code>includeCache: true</code>](INSTALL.md#install-token-heatmap) to include both. The panel reports token counts, not billing estimates.

</details>

<details>
<summary><strong>Why do some tiles look taller in my terminal?</strong></summary>

The grid draws two squares in each terminal cell. If your terminal drops the underline or strikethrough, adjacent squares can look like one rectangle. The token total above the prompt still gives the exact count. [Troubleshooting →](INSTALL.md#troubleshooting)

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
