"""Prompt Highlight - settings. The coloring itself is in javascript/."""

import json
import re

import gradio as gr
from fastapi import HTTPException, Request
from modules import script_callbacks, shared

SECTION = ("prompt_highlight", "Prompt Highlight")


def on_ui_settings():
    def add(name, default, label, info=None, component=None, args=None):
        option = shared.OptionInfo(default, label, component, args, section=SECTION)
        shared.opts.add_option(name, option.info(info) if info else option)

    add("phn_enabled", True, "Color the prompt boxes")
    add("phn_syntax", True, "Color the syntax", "weights, prompt editing, BREAK / AND, LoRA, wildcards, variants, comments, unmatched brackets")
    add("phn_weights", True, "Shade the text by its weight", "warm above 1, cool below 1, stronger the further from 1")
    add("phn_tags", True, "Color tags by category", "needs TagComplete Neo or Prompt Studio Neo, and uses their colors")
    # no .info() on a gr.Code: Gradio 6 stacks it in a narrow column beside the editor
    add("phn_colors", "", "Custom colors (JSON)", None, gr.Code, lambda: {"language": "json", "interactive": True})
    shared.opts.add_option(PALETTE, shared.OptionInfo("", "Prompt Highlight: color menu", section=(None, "Hidden options")))


script_callbacks.on_ui_settings(on_ui_settings)


# --- color menu (javascript/phnColorMenu.js) ---------------------------------
# It saves by itself, without Settings. PALETTE is an option with no section: the WebUI stores it and hands it to
# the page like any other, but Settings has no field for it, so "Apply settings" cannot write an old value over it.
PALETTE = "phn_palette"
KINDS = {"bracket", "number", "edit", "keyword", "net", "netname", "wildcard", "variant", "comment", "comment_hash", "comment_slash",
         "comment_block", "error", "weight_up", "weight_down", "embedding"}
RE_TAG = re.compile(r"tag:[\w .()-]{1,60}:-?\d{1,3}")  # tag:<list>:<category>
RE_WORD = re.compile(r"word:[^\x00-\x1f\x7f]{1,40}")  # a word with a color of its own
RE_NAME = re.compile(r"[a-z]{1,20}")
RE_MINE = re.compile(r"my:[^\x00-\x1f\x7f]{1,40}")  # a theme saved by the user
RE_COLOR = re.compile(r"#[0-9a-f]{6}")


def clean_palette(data):
    """The choice in the only shape the menu writes, or ValueError:
    {"palette": name, "colors": {name: {kind: [dark, light]}}, "themes": {"my:Name": palette}}, each color
    "#rrggbb" or None."""
    def name(value):
        if not isinstance(value, str) or not (RE_NAME.fullmatch(value) or RE_MINE.fullmatch(value)):
            raise ValueError("bad palette name")
        return value

    def color(value):
        if value is not None and not (isinstance(value, str) and RE_COLOR.fullmatch(value)):
            raise ValueError("bad color")
        return value

    if not isinstance(data, dict) or not isinstance(data.get("colors"), dict) or len(data["colors"]) > 30:
        raise ValueError("bad palette")
    themes = data.get("themes", {})
    if not isinstance(themes, dict) or len(themes) > 20:
        raise ValueError("bad themes")
    for theme, palette in themes.items():
        if not RE_MINE.fullmatch(theme) or not isinstance(palette, str) or not RE_NAME.fullmatch(palette):
            raise ValueError("bad theme")
    colors = {}
    for palette, kinds in data["colors"].items():
        if not isinstance(kinds, dict) or not all(kind in KINDS or RE_TAG.fullmatch(kind) or RE_WORD.fullmatch(kind) for kind in kinds):
            raise ValueError("bad colors")
        if any(not isinstance(pair, list) or len(pair) != 2 for pair in kinds.values()):
            raise ValueError("bad pair")
        colors[name(palette)] = {kind: [color(c) for c in pair] for kind, pair in kinds.items()}
    return {"palette": name(data.get("palette")), "colors": colors, "themes": themes}


def add_palette_route(_demo, app):
    @app.post("/prompt-highlight/" + PALETTE)
    async def save_palette(request: Request):
        # a form of another site can only send plain types; JSON makes the browser ask first
        if request.headers.get("content-type", "").split(";")[0].strip() != "application/json":
            raise HTTPException(status_code=415)
        body = await request.body()
        if len(body) > 250000:
            raise HTTPException(status_code=413)
        try:
            value = json.dumps(clean_palette(json.loads(body)))
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        try:
            shared.opts.set(PALETTE, value)
            shared.opts.save(shared.config_filename)
        except (AssertionError, OSError) as e:   # --freeze-settings, or a file that cannot be written
            raise HTTPException(status_code=403, detail=str(e))
        return {"saved": True}


script_callbacks.on_app_started(add_palette_route)
