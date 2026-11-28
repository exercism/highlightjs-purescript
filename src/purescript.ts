/*
Language: PureScript
Description: A strongly-typed functional programming language that compiles to JavaScript
Category: functional
Author: Exercism
Website: https://www.purescript.org/

Forked from highlight.js's Haskell grammar (src/languages/haskell.js), by
Jeremy Hull <sourdrums@gmail.com>, with contributions from Zena Treep
<zena.treep@gmail.com>. Copyright (c) 2006, Ivan Sagalaev. BSD-3-Clause.
See LICENSE for the full notice.
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

export default function (hljs: HLJSApi): Language {
  // See https://github.com/purescript/documentation/blob/master/language/Syntax.md
  // and the literals in the PureScript lexer (CST/Lexer.hs).
  const decimalDigits = "([0-9]_*)+";
  const hexDigits = "[0-9a-fA-F]+";
  const ascSymbol = "[!#$%&*+.\\/<=>?@\\\\^~-]";
  const uniSymbol = "(\\p{S}|\\p{P})";
  const special = "[(),;\\[\\]`|{}]";
  const symbol = `(${ascSymbol}|(?!(${special}|[_:"']))${uniSymbol})`;

  const KEYWORDS = {
    keyword: [
      "ado|3",
      "as",
      "case",
      "class",
      "data",
      "derive|3",
      "do",
      "else",
      "forall|2",
      "foreign",
      "hiding",
      "if",
      "import",
      "in",
      "infix",
      "infixl",
      "infixr",
      "instance",
      "let",
      "module",
      "newtype",
      "of",
      "then",
      "type",
      "where",
    ],
    literal: ["true", "false"],
  };

  // `--` starts a comment, unless it is part of an operator such as `-->`.
  // That case is handled by OPERATOR_WITH_DASHES below, which avoids the
  // lookbehind that a single regex would need.
  const COMMENT: Mode = {
    variants: [
      hljs.COMMENT("--+", "$"),
      hljs.COMMENT(/\{-/, /-\}/, { contains: ["self"] }),
    ],
  };

  const OPERATOR_WITH_DASHES: Mode = {
    begin: `(?!-)${symbol}--+|--+(?!-)${symbol}`,
    relevance: 0,
  };

  const CONSTRUCTOR: Mode = {
    scope: "type",
    begin: "\\b[A-Z][\\w']*",
    relevance: 0,
  };

  // A name with a prime, such as `go'`, would otherwise start a character
  // literal in `go' 'a'`.
  const PRIMED_NAME: Mode = {
    begin: "\\b[a-z_][\\w]*'[\\w']*",
    relevance: 0,
  };

  // Import and export lists: `(Maybe(..), fromMaybe, (<$>))`.
  const LIST: Mode = {
    begin: "\\(",
    end: "\\)",
    illegal: '"',
    contains: [
      {
        scope: "type",
        begin: "\\b[A-Z][\\w']*(\\((\\.\\.|,|\\s|[A-Z][\\w']*)*\\))?",
      },
      { begin: `\\(${symbol}+\\)`, relevance: 0 },
      hljs.inherit(hljs.TITLE_MODE, { begin: "[_a-z][\\w']*" }),
      COMMENT,
    ],
  };

  const NUMBER: Mode = {
    scope: "number",
    relevance: 0,
    variants: [
      { match: `\\b0[xX]${hexDigits}\\b` },
      {
        match:
          `\\b(${decimalDigits})(\\.(${decimalDigits}))?` +
          `([eE][+-]?(${decimalDigits}))?\\b`,
      },
    ],
  };

  const CHARACTER: Mode = {
    scope: "string",
    begin: /'(?=(\\(x[0-9a-fA-F]+|.)|[^\\'\n])')/,
    end: /'/,
    contains: [{ scope: "char.escape", match: /\\(x[0-9a-fA-F]+|.)/ }],
  };

  // A string can continue over several lines with a gap: `\` at the end of
  // one line and `\` at the start of the next.
  const STRING: Mode = {
    scope: "string",
    begin: '"',
    end: '"',
    illegal: "\\n",
    contains: [
      { scope: "char.escape", match: /\\\s+\\/ },
      hljs.BACKSLASH_ESCAPE,
    ],
  };

  const RAW_STRING: Mode = {
    scope: "string",
    begin: '"""',
    end: '"""',
    relevance: 2,
  };

  // `x :: Int` at the start of a line names a top-level value.
  const DECLARATION: Mode = hljs.inherit(hljs.TITLE_MODE, {
    begin: "^[_a-z][\\w']*",
  });

  // The `::` after an instance name, as in `instance showT :: Show T`.
  const INSTANCE_NAME: Mode = {
    scope: "title",
    begin: "\\b[_a-z][\\w']*(?=\\s*(::|∷))",
  };

  const EXPRESSION: Mode[] = [
    RAW_STRING,
    STRING,
    CHARACTER,
    NUMBER,
    CONSTRUCTOR,
    PRIMED_NAME,
    OPERATOR_WITH_DASHES,
    COMMENT,
    { scope: "keyword", match: /∀/ },
    // No markup. This is a relevance booster.
    { begin: "->|<-|::|<<<|>>>|<#>|<@>|<\\$>" },
  ];

  // Labels in record literals, record types and record updates, such as
  // `{ value: 1 }`, `{ value :: Int }` and `r { value = 2 }`.
  const RECORD_LABEL: Mode = {
    scope: "attr",
    begin: `\\b[_a-z][\\w']*(?=\\s*(::|:|=)(?!${symbol}))`,
    relevance: 0,
  };

  const RECORD: Mode = {
    begin: /\{(?!-)/,
    end: /\}/,
    contains: [
      RECORD_LABEL,
      { scope: "attr", begin: `"[^"\\n]*"(?=\\s*(::|:|=)(?!${symbol}))` },
      "self",
      ...EXPRESSION,
    ],
  };

  return {
    name: "PureScript",
    aliases: ["purs"],
    keywords: KEYWORDS,
    unicodeRegex: true,
    contains: [
      // Top-level constructions.
      {
        beginKeywords: "module",
        end: "where",
        keywords: "module where",
        relevance: 10,
        contains: [LIST, COMMENT],
        illegal: "\\W\\.|;",
      },
      {
        begin: "\\bimport\\b",
        end: "$",
        keywords: "import as hiding",
        contains: [LIST, COMMENT],
        illegal: "\\W\\.|;",
      },
      {
        begin: "\\bforeign\\s+import\\b",
        end: "$",
        keywords: "foreign import data",
        contains: [INSTANCE_NAME, CONSTRUCTOR, COMMENT],
      },
      {
        scope: "class",
        begin:
          "^[ \\t]*(derive\\s+(newtype\\s+)?|else\\s+)?(newtype\\s+)?(class|instance)\\b",
        end: "\\bwhere\\b|$",
        keywords: "derive else newtype class instance where forall",
        contains: [INSTANCE_NAME, CONSTRUCTOR, COMMENT],
      },
      {
        scope: "class",
        begin: "^[ \\t]*(data|newtype|type)\\b",
        end: "$",
        keywords: "data newtype type role nominal representational phantom forall",
        contains: [CONSTRUCTOR, RECORD, COMMENT],
      },
      {
        beginKeywords: "infix infixl infixr",
        end: "$",
        keywords: "infix infixl infixr as type",
        contains: [hljs.C_NUMBER_MODE, CONSTRUCTOR, COMMENT],
      },

      DECLARATION,
      RECORD,
      ...EXPRESSION,
    ],
  };
}
