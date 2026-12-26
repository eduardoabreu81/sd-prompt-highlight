"""Prompt Highlight - settings. The coloring itself is in javascript/."""

import gradio as gr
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


script_callbacks.on_ui_settings(on_ui_settings)
