import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import Path from "path";
import hljs from "highlight.js";
import hljsDefinePureScript from "../src/purescript";

hljs.registerLanguage("purescript", hljsDefinePureScript);

test("detect", async () => {
  const code = await Bun.file(
    Path.join(__dirname, "detect", "default.txt")
  ).text();
  const actual = hljs.highlightAuto(code).language;
  expect(actual).toBe("purescript");
});

// Older Safari versions throw a SyntaxError on regex lookbehind, which would
// stop the whole page's highlighting from loading.
test("no lookbehind", async () => {
  const source = await Bun.file(
    Path.join(__dirname, "..", "src", "purescript.ts")
  ).text();
  expect(source).not.toMatch(/\(\?<[=!]/);
});

describe("markup", async () => {
  const markupFilePaths = new Glob("test/markup/*.txt").scan(".");
  const toExpectedPath = (path: Path.ParsedPath) =>
    Path.format({ ...path, base: "", ext: ".expected" });

  for await (const filePath of markupFilePaths) {
    const path = Path.parse(filePath);

    test(path.name, async () => {
      const actual = hljs.highlight(await Bun.file(filePath).text(), {
        language: "purescript",
      });
      const expected = await Bun.file(toExpectedPath(path)).text();
      expect(actual.illegal).toBe(false);
      expect(actual.value.trim()).toBe(expected.trim());
    });
  }
});
