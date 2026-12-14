<p align="center">
  <img src="docs/banner.png" width="100%" alt="Token Heatmap for OpenCode — See where your tokens go, question by question.">
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &nbsp;·&nbsp;
  <a href="docs/token-heatmap.md">User guide</a> &nbsp;·&nbsp;
  <a href="INSTALL.md#troubleshooting">Troubleshooting</a> &nbsp;·&nbsp;
  <a href="https://github.com/MikkelAlnor/opencode-token-heatmap/issues">Report an issue</a>
</p>

**Token Heatmap** shows the last 30 completed questions in your OpenCode terminal sidebar. Click a spike to see which prompt caused it and how many tokens went into the model versus how many came back.

## Quick start

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open a session with a completed answer and expand the sidebar. Look for **Tokens per question**. If it’s missing, run `/reload`.

Tested on **OpenCode 2.4.3**. No separate API key or additional packages required. [Manual install, updates and removal →](INSTALL.md)

## Plugin preview · OpenCode sidebar

<p align="center">
  <img src="docs/sidebar.png" width="320" alt="The plugin in the OpenCode sidebar: a heatmap, a token trend graph and the selected question “build and test” with 17,968 input and 5,683 output tokens.">
</p>

### What you are looking at

**01 · Spot a spike.** Each square is one completed question. In this session the fourth square is red: it is the largest of the 22 questions. Green means low usage, yellow marks the midpoint and red marks the top of the numbered scale.

**02 · Inspect the prompt.** The red square and the peak on the chart both select **“build and test”**. Across several model calls it used:

| Input | Output | Total |
| ---: | ---: | ---: |
| 17,968 | 5,683 | **23,651** |

**03 · Compare questions.** Use **‹** and **›** to move between prompts. This peak used 5.4 times the session average of **4,356 tokens**. The shaded column and the highlighted square always mark the selected question.

Latest, peak, average and total describe the questions in the window, not the selected one. The window holds the last 30 questions, and the scale adjusts when the window changes.

[Read the full example in the user guide →](docs/token-heatmap.md)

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
