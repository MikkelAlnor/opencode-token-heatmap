# Install Token Heatmap

Use OpenCode V2 in a terminal that supports Unicode Braille characters and true colour. Choose one installation method.

By default, the heatmap counts input + output + reasoning tokens. To also count cache reads and writes, add the plugin with this option in `opencode.json` or `opencode.jsonc`:

```json
{
  "plugins": [{
    "package": "github:MikkelAlnor/opencode-token-heatmap",
    "options": { "includeCache": true }
  }]
}
```

For a local installation, add the same `options` object to the plugin's path entry.

## GitHub package

```sh
opencode plugin add github:MikkelAlnor/opencode-token-heatmap
```

Open a session, show the sidebar and complete a question. Look for **Tokens per question**. Run `/reload` if needed.

To update or remove the package, use the matching command:

```sh
opencode plugin update github:MikkelAlnor/opencode-token-heatmap
opencode plugin remove github:MikkelAlnor/opencode-token-heatmap
```

## Local folder

For the default Linux or macOS configuration:

```sh
git clone https://github.com/MikkelAlnor/opencode-token-heatmap.git ~/.config/opencode/plugins/token-heatmap
```

OpenCode discovers the directory automatically. Run `/reload`. To update, run `git -C ~/.config/opencode/plugins/token-heatmap pull --ff-only`. To disable it, move the folder outside `plugins/`.

## Troubleshooting

- **Missing panel:** Check `/plugins` for `token-heatmap`. Make the terminal wider and show the sidebar.
- **Duplicate plugin:** Keep either the package or the local copy. Do not register an automatically discovered folder again.
- **No completed answers:** Wait for a successful answer that reports tokens.
- **History unavailable:** Reopen the session and check your OpenCode version. The plugin was tested on 2.4.3.
- **Boxes instead of dots:** Choose a terminal font with Unicode Braille support.
