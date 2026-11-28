# highlightjs-purescript &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-purescript/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-purescript.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-purescript)

This repository contains a highlightjs plugin for the [PureScript language](https://www.purescript.org/).

It covers PureScript's keywords (including `ado`, `derive`, `forall`/`∀` and `foreign import`), declarations, `"""` raw strings, string gaps, character literals, numbers, nested block comments, and the labels in records, record types and record updates.
It uses no regex lookbehind, so it works in every browser.

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-purescript
```

Then register it with highlight.js:

```js
import hljs from "highlight.js";
import setupPureScript from "@exercism/highlightjs-purescript";

hljs.registerLanguage("purescript", setupPureScript);
```

## Publish on NPM

To publish the package, run:

```shell
bun publish
```

## Local development

First, install the dependencies:

```shell
bun install
```

Then run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) that shows some highlighted PureScript code.

## Tests

To run the tests, run:

```shell
bun test
```

Each `test/markup/*.txt` file is highlighted and compared with its `.expected` file.
Some of them are example solutions from the [PureScript track](https://github.com/exercism/purescript).

## Credits

The grammar was originally forked from the [Haskell grammar](https://github.com/highlightjs/highlight.js/blob/main/src/languages/haskell.js) in [highlight.js](https://github.com/highlightjs/highlight.js).
That grammar was written by Jeremy Hull, with contributions from Zena Treep, and is licensed under the [BSD 3-Clause License](https://github.com/highlightjs/highlight.js/blob/main/LICENSE) (Copyright (c) 2006, Ivan Sagalaev).
Its licence notice is kept in [LICENSE](LICENSE).

The PureScript syntax comes from the [PureScript language reference](https://github.com/purescript/documentation/tree/master/language) and the [language-purescript](https://github.com/purescript-contrib/atom-language-purescript) TextMate grammar.
