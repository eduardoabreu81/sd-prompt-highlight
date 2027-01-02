import assert from "node:assert/strict";
import { test } from "node:test";

await import("../javascript/phnParser.js");
const { parse, findWords } = globalThis.phnParser;

const show = (text, options) =>
    parse(text, options).map((t) => [t.kind, text.slice(t.start, t.end)]);
const kindOf = (text, piece, options) =>
    parse(text, options).find((t) => text.slice(t.start, t.end).trim() === piece)?.kind;
const weightOf = (text, piece) =>
    parse(text).find((t) => text.slice(t.start, t.end).trim() === piece)?.weight;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("tokens cover the whole prompt, in order", () => {
    const samples = [
        "", "\\", "((", "))", "[a:b", "<lora:x", "a # b\nc", "{2$$a|b}", "__a", "/* x", "a\\", ":", "<3, <lora:a:1>",
        "(a:1.2), [b|c], {0.5::x|y}, __w_1__ BREAK z AND w // end", "( [ ) ]", "\n\n", "(:1.2)", "a:b, 1:2",
    ];
    for (const s of samples) {
        let pos = 0;
        for (const t of parse(s)) {
            assert.equal(t.start, pos, JSON.stringify(s));
            assert.ok(t.end > t.start, JSON.stringify(s));
            pos = t.end;
        }
        assert.equal(pos, s.length, JSON.stringify(s));
    }
});

test("weights", () => {
    assert.deepEqual(show("(sky:1.2)"), [["bracket", "("], ["text", "sky"], ["bracket", ":"], ["number", "1.2"], ["bracket", ")"]]);
    near(weightOf("(sky:1.2)", "sky"), 1.2);
    near(weightOf("((sky))", "sky"), 1.21);
    near(weightOf("[sky]", "sky"), 1 / 1.1);
    near(weightOf("((a:1.5), sky:0.5)", "a"), 0.75);
    near(weightOf("(a:1.5), sky", "sky"), 1);
    near(weightOf("(a, sky", "sky"), 1.1);
    assert.equal(weightOf("(sky:abc)", "sky:abc") !== undefined, true);
});

test("escaped brackets are text and stay in the same tag", () => {
    const tokens = parse("hatsune miku \\(vocaloid\\), solo");
    assert.equal(tokens[0].phrase.value, "hatsune miku (vocaloid)");
    assert.ok(tokens.every((t) => t.kind === "text" || t.kind === "separator"));
});

test("prompt editing and alternation", () => {
    assert.deepEqual(show("[red:green:0.5]").map((t) => t[0]), ["edit", "text", "edit", "text", "edit", "number", "edit"]);
    assert.deepEqual(show("[cow|horse]").map((t) => t[0]), ["edit", "text", "edit", "text", "edit"]);
    assert.equal(kindOf("[blue: 10]", "["), "edit");
    near(weightOf("[red:green:0.5]", "red"), 1);
    assert.equal(kindOf("[plain]", "["), "bracket");
});

test("extra networks", () => {
    assert.deepEqual(show("<lora:my_style:0.8>"), [
        ["net", "<lora:"], ["netname", "my_style"], ["net", ":"], ["number", "0.8"], ["net", ">"],
    ]);
    assert.equal(kindOf("<lora:only>", "only"), "netname");
    assert.equal(kindOf("<3, <lora:a:1>", "a"), "netname");
    near(weightOf("(<lora:x:1>, sky:1.2)", "sky"), 1.2);
});

test("comments match what Forge removes", () => {
    assert.equal(kindOf("a, # note, (b", "# note, (b"), "comment_hash");
    assert.equal(kindOf("a // note\nb", "b"), "text");
    assert.equal(kindOf("a /* x\ny */ b", "/* x\ny */"), "comment_block");
    // the block is removed first, so the line comment goes on after it
    assert.ok(parse("# /* a \n b */ c").every((t) => t.kind.startsWith("comment_")));
    assert.equal(kindOf("a /* open", "a /* open"), "text");
    assert.equal(kindOf("a # b", "a # b", { comments: false }), "text");
});

test("each kind of comment has its own name", () => {
    assert.equal(kindOf("a // note\nb", "// note"), "comment_slash");
    // the first mark of the line is the one that counts
    assert.deepEqual(show("# a // b\n// c # d"), [["comment_hash", "# a // b"], ["separator", "\n"], ["comment_slash", "// c # d"]]);
    assert.deepEqual(show("// a /* b */ c"), [["comment_slash", "// a "], ["comment_block", "/* b */"], ["comment_slash", " c"]]);
});

test("words of the user", () => {
    const find = (text, ...words) => findWords(text, words).map((m) => [text.slice(m.start, m.end), words[m.index]]);
    assert.deepEqual(find("a, b", ","), [[",", ","]]);
    assert.deepEqual(find("red, Red, redder, infrared, dark_red", "red"), [["red", "red"], ["Red", "red"]]);
    assert.deepEqual(find("red dress, red", "red", "red dress"), [["red dress", "red dress"], ["red", "red"]]);
    assert.deepEqual(find("long_hair, long hair", "long hair").length, 2);
    assert.deepEqual(find("miku \\(vocaloid\\)", "miku (vocaloid)").length, 1);
    assert.deepEqual(find("c\u00e9u, c\u00e9us", "c\u00e9u").length, 1);
    for (const c of ".*+?^$|\\/()[]{}-:#") assert.deepEqual(find("a " + c + " b", c), [[c, c]], c);
    assert.deepEqual(find("a, b"), []);
});

test("hex colors", () => {
    const moss = JSON.stringify({ summary: { palette: ["#D23A2F", "#fff"] }, items: [] }, null, 1);
    const ming = JSON.stringify({ layers: [{ color: "#1F3A5F" }] });
    const layouts = ["moss", "ming"];
    // Forge cuts at any #, so outside a layout the color does not reach the model
    assert.equal(kindOf("a #D23A2F dress", "#D23A2F dress"), "comment_hash");
    assert.equal(kindOf("a #D23A2F dress", "#D23A2F dress", { layouts }), "comment_hash");
    // comments turned off in Settings
    assert.equal(kindOf("a #D23A2F dress", "#D23A2F", { comments: false }), "hex");
    assert.equal(kindOf("a #1girl, #abcd", "#abcd", { comments: false }), "text");
    // layouts, only with their extension
    assert.equal(kindOf(moss, "#D23A2F", { layouts }), "hex");
    assert.equal(kindOf(moss, "#fff", { layouts }), "hex");
    assert.equal(kindOf("<lora:a:1>\n" + moss, "#fff", { layouts }), "hex");
    assert.equal(kindOf(ming, "#1F3A5F", { layouts }), "hex");
    assert.equal(parse(moss).some((t) => t.kind === "hex"), false);
    assert.equal(parse(moss, { layouts: ["ming"] }).some((t) => t.kind === "hex"), false);
    assert.equal(parse('{"a": "#D23A2F"}', { layouts }).some((t) => t.kind === "hex"), false);
    assert.equal(parse('{"summary": {"a": "#D23A2F"', { layouts }).some((t) => t.kind === "hex"), false);
});

test("wildcards and variants", () => {
    assert.equal(kindOf("__hair_style__, __color__", "__hair_style__"), "wildcard");
    assert.equal(kindOf("__hair_style__, __color__", "__color__"), "wildcard");
    assert.deepEqual(show("{2$$a|0.5::b}").map((t) => t[0]), ["variant", "variant", "text", "variant", "number", "variant", "text", "variant"]);
});

test("keywords are whole words in upper case", () => {
    assert.equal(kindOf("a BREAK b", "BREAK"), "keyword");
    assert.equal(kindOf("cat AND dog", "AND"), "keyword");
    assert.equal(kindOf("SAND", "SAND"), "text");
    assert.equal(kindOf("ANDROID", "ANDROID"), "text");
    assert.equal(kindOf("cat and dog", "cat and dog"), "text");
});

test("unmatched brackets are errors", () => {
    assert.equal(kindOf("(a", "("), "error");
    assert.equal(kindOf("a)", ")"), "error");
    const crossed = parse("( [ )").filter((t) => t.kind === "error");
    assert.equal(crossed.length, 1);
    assert.equal(parse("(a), [b], {c}").some((t) => t.kind === "error"), false);
});

test("colon inside a tag is text", () => {
    assert.equal(parse("re:zero, :d")[0].phrase.value, "re:zero");
});

test("a long prompt is parsed quickly", () => {
    const long = "(masterpiece:1.2), __a_b__, [x:y:0.5], <lora:n:1>, plain words here, ".repeat(400);
    const t0 = performance.now();
    parse(long);
    assert.ok(performance.now() - t0 < 250);
});
