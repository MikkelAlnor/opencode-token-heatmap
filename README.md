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

## What made that spike?

<table>
<tr>
<td width="46%" valign="middle">
<img src="docs/sidebar.png" width="380" alt="Token Heatmap sidebar showing 22 questions. The red fourth square and the highlighted peak both select the prompt “build and test”.">
</td>
<td valign="middle">

### 01 &nbsp; Find the outlier

Each square is one question. In this session, the fourth square is red. Select it or click the matching peak on the chart.

### 02 &nbsp; Inspect the prompt

The prompt was just **“build and test”**. Across multiple model calls, it used:

| Input | Output | Total |
| ---: | ---: | ---: |
| 17,968 | 5,683 | **23,651** |

### 03 &nbsp; Compare questions

Use **‹** and **›** to move between prompts. The peak used more than five times the average of **4,356 tokens** per question.

</td>
</tr>
</table>

## Reading the numbers

| View | What it tells you |
| :--- | :--- |
| **Heatmap** | Read left to right, then down. Green means low usage, yellow marks the midpoint and red marks the top of the numbered scale. |
| **Trend** | Each shaded column selects a question. The dots trace the trend from oldest to latest. |
| **Summary** | Latest, peak, average and total cover the displayed questions. The scale adjusts as the window changes. |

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
