// Prompt Studio Neo and TagComplete Neo ship the same files. With their repositories checked
// out beside this one, this test tells when a copy was left behind; without them it is skipped.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const read = (url) => readFileSync(url, "utf8").replaceAll("\r\n", "\n");

for (const repo of ["sd-webui-prompt-studio-neo", "sd-webui-tagcomplete-neo"]) {
    const folder = new URL(`../../${repo}/`, import.meta.url);
    for (const file of ["phnParser.js", "phnColorMenu.js", "promptHighlight.js"]) {
        test(`${repo}: ${file} is up to date`, { skip: !existsSync(fileURLToPath(folder)) }, () => {
            const own = read(new URL(`../javascript/${file}`, import.meta.url));
            assert.ok(own === read(new URL(`javascript/${file}`, folder)), `copy javascript/${file} to ${repo}`);
        });
    }
}
