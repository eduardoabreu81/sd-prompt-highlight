# 🖍️ Prompt Highlight for Forge Neo

<div align="center">

[![Forge Neo](https://img.shields.io/badge/Forge-Neo-blue)](https://github.com/Haoming02/sd-webui-forge-classic/tree/neo)
[![reForge](https://img.shields.io/badge/reForge-Gradio_6-blue)](https://github.com/Panchovix/stable-diffusion-webui-reForge)
[![Gradio](https://img.shields.io/badge/Gradio-4.40_%7C_6-orange)](https://gradio.app/)
[![Version](https://img.shields.io/badge/Version-0.2.0-brightgreen)](https://github.com/eduardoabreu81/sd-prompt-highlight)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Extension for [Stable Diffusion WebUI Forge - Neo](https://github.com/Haoming02/sd-webui-forge-classic/tree/neo) and [reForge](https://github.com/Panchovix/stable-diffusion-webui-reForge)**

</div>

Colors the prompt boxes while you type, so weights, LoRAs, wildcards, prompt editing and comments stand out, and a bracket you forgot to close is underlined.

![Prompt box in the dark theme](images/dark.png)

![Prompt box in the light theme](images/light.png)

> [!Important]
> Only the colors change. The prompt box is still the WebUI's own: typing, undo, copy and paste, autocomplete and the text sent to the model stay as they were.

---

## 🆕 What's New

### v0.2.0 - Color Menu

- **A menu to pick the colors** - a palette button below **Generate** opens it. Use the color picker, or type the color as `#0b66b0` or as RGB, and the prompt changes while you pick. No JSON needed ([#1](https://github.com/eduardoabreu81/sd-prompt-highlight/issues/1), thanks to [@flux-error-man](https://github.com/flux-error-man))
- **Everything is in it** - the syntax, the shades of the weights and, with [TagComplete Neo](https://github.com/eduardoabreu81/sd-webui-tagcomplete-neo) or [Prompt Studio Neo](https://github.com/eduardoabreu81/sd-webui-prompt-studio-neo) installed, the tag categories
- **Dark and Light** - each one has its own colors, and you can edit either at any time
- **Save your themes** - keep your colors under a name and change from one to another. Default and High contrast come ready
- **Saved by itself** - no **Apply settings**, and the colors you already have in the JSON are still used
- **Hex colors in layouts** - in a JSON layout for [MOSS-Image](https://github.com/eduardoabreu81/moss-image-forge-neo) or [Ming-Image](https://github.com/eduardoabreu81/ming-image-forge-neo), `#D23A2F` is painted in its own color instead of looking like a comment. In any other prompt the WebUI still cuts the text at `#`, and it is shown that way

Full version history: [Changelog](https://github.com/eduardoabreu81/sd-prompt-highlight/wiki/Changelog) on the wiki.

---

## 🎨 What gets colored

| In the prompt | Example |
| :--- | :--- |
| **Weight** | `(golden hour light:1.3)`, `(soft rim light)`, `[blurry crowd]` |
| **Prompt editing and alternation** | `[oak forest:snowy peaks:0.5]`, `[red\|blue]` |
| **Keywords** | `BREAK`, `AND` |
| **Extra networks** | `<lora:watercolor_style:0.8>`, with the name and the number in their own colors |
| **Wildcards** | `__hair_style__` |
| **Variants** | `{2$$silk\|velvet\|0.5::linen}` |
| **Comments** | `# text`, `// text`, `/* text */`, each with its own color if you want |
| **Hex colors** | `#D23A2F`, painted in its own color, when it reaches the model (see below) |
| **Unmatched bracket** | `((glowing lanterns:1.8), paper boats` |
| **Your own words** | any word or character you add to the [color menu](#%EF%B8%8F-color-menu), such as `,` |

On reForge, a `/* */` comment only works at the start of a line.

The WebUI cuts the prompt at every `#`, with or without a space after it, so a hex color is normally shown as a comment too. It is shown as a color when the model really gets it: in a JSON layout with [MOSS-Image](https://github.com/eduardoabreu81/moss-image-forge-neo) or [Ming-Image](https://github.com/eduardoabreu81/ming-image-forge-neo) installed, or on Forge Neo with **Remove Comments from Prompts** off in Settings.

The shade behind the text follows the weight the WebUI will use: warm above 1, cool below 1, and stronger the further it is from 1.

---

## 🏷️ Tag categories

With [TagComplete Neo](https://github.com/eduardoabreu81/sd-webui-tagcomplete-neo) or [Prompt Studio Neo](https://github.com/eduardoabreu81/sd-webui-prompt-studio-neo) installed, tags are also colored by category (character, artist, copyright...), with the tag list set there. Their colors are in the [color menu](#%EF%B8%8F-color-menu). The list is loaded the first time their autocomplete is used, so tags may stay uncolored until then.

![Tags colored by category](images/tags.png)

Both extensions also have these colors built in, as their **Live Tag Colorizer** (off by default), so you do not need Prompt Highlight next to them. With more than one installed, only one colors the boxes, and the settings of Prompt Highlight are the ones used.

With an older version of either, whose colorizer works on its own, Prompt Highlight stays off while that colorizer is on: update that extension, or turn its colorizer off in Settings.

---

## 📦 Installation

1. Open Forge Neo or reForge and go to **Extensions** → **Install from URL**
2. Paste:

```text
https://github.com/eduardoabreu81/sd-prompt-highlight
```

3. Click **Install** and restart the WebUI

---

## 🖌️ Color menu

The palette button in the row of icons below **Generate** opens a menu with the colors:

- **Pick each color** - with the color picker, or by typing it as `#0b66b0` or as RGB (`11, 102, 176`). The prompt changes while you pick
- **Tag categories too** - with TagComplete Neo or Prompt Studio Neo installed, the categories of your tag list (artist, character, copyright...) are in the menu, and the autocomplete suggestions take the same colors
- **One color for each kind of comment** - `#`, `//` and `/* */` are separate items, so the color tells which one turned a line off
- **My words** - type a word, a phrase or a single character, such as the comma, click **Add** and pick its color. Only whole words are colored, in upper or lower case, and the color goes over the one of the tag. Text inside a comment stays as it is. Each theme has its own list, up to 50
- **Dark and Light** - each one has its own colors, and the two buttons at the top let you edit either, whatever theme the WebUI is in
- **Your own themes** - **Save as…** keeps your colors under a name, up to 20 of them, and you change from one to another in the list. Default and High contrast are ready-made
- **Easy to undo** - ↺ takes one item back to its first color, **Reset colors** takes them all and empties **My words**

It saves by itself, without **Apply settings**.

---

## ⚙️ Settings

In **Settings** → **Prompt Highlight**:

| Setting | Default | What it does |
| :--- | :--- | :--- |
| **Color the prompt boxes** | on | Turns the whole extension on or off |
| **Color the syntax** | on | Colors for everything in the table above |
| **Shade the text by its weight** | on | The warm and cool shades |
| **Color tags by category** | on | Needs TagComplete Neo or Prompt Studio Neo |
| **Custom colors (JSON)** | empty | Another way to change the colors, see below |

Changes show up as soon as you click **Apply settings**.

### Custom colors as JSON

The [color menu](#%EF%B8%8F-color-menu) is the easy way. The JSON changes the starting colors of the Default theme, and a color picked in the menu goes over it. List only the ones you want to change. Each takes one color, or a pair for the dark and light themes:

```json
{
  "keyword": "#ff5fa2",
  "number": ["#ffab70", "#a84300"]
}
```

Names: `bracket`, `number`, `edit`, `keyword`, `net`, `netname`, `wildcard`, `variant`, `comment`, `error`, `weight_up`, `weight_down`, `embedding`. `comment` is for the three kinds of comment together; `comment_hash`, `comment_slash` and `comment_block` set one of them.

---

## 🔍 How it works

A read-only layer sits behind each prompt box and draws the colored text, while the box keeps its text transparent and its caret visible. The layer never writes to the box. Weights and comments are read by the same rules as Forge Neo, including its **Emphasis mode** and prompt comments settings. No WebUI file is modified.

**Not covered:** prompt boxes of other extensions, such as ADetailer.

---

## 🧪 Tests

```bash
node --test
```

---

## 🙏 Credits

The code here is my own, but two extensions gave me the idea of highlighting the syntax and of shading the text by weight:

- **[sd-webui-syntax-highlighting](https://github.com/sasivelos/sd-webui-syntax-highlighting)** by sasivelos
- **[sd-webui-prompt-highlight](https://github.com/a2569875/sd-webui-prompt-highlight)** by a2569875

---

## 📄 License

[MIT](LICENSE)

---

<div align="center">

Made with ❤️ for the Stable Diffusion community

**[Report Bug](https://github.com/eduardoabreu81/sd-prompt-highlight/issues)** • **[Request Feature](https://github.com/eduardoabreu81/sd-prompt-highlight/issues)** • **[☕ Ko-fi](https://ko-fi.com/eduardoabreu81)**

</div>
