import { expect, test } from "bun:test"

import { describeMarkdown } from "../lib/markdown-source"

test("uses a real Markdown heading for the title and ignores code blocks", () => {
  const source = [
    "~~~md",
    "# Example header",
    "~~~",
    "",
    "A **Markdown** [title][reference]",
    "================================",
    "",
    "Read about `Bun_test` and ![diagram](./diagram.png).",
    "",
    "[reference]: /docs",
  ].join("\n")
  expect(describeMarkdown(source)).toEqual({
    title: "A Markdown title",
    text: "Read about Bun_test and diagram.",
  })
})

test("keeps nonduplicate headings when the title is declared separately", () => {
  expect(describeMarkdown("# A section\n\nText.", "Article title")).toEqual({
    title: "Article title",
    text: "A section Text.",
  })
  expect(
    describeMarkdown("# **Article** title\n\nText.", "Article title")
  ).toEqual({
    title: "Article title",
    text: "Text.",
  })
})

test("leaves the title empty when there is no top-level H1", () => {
  expect(describeMarkdown("> # Quote\n\n## A section")).toEqual({
    title: "",
    text: "Quote A section",
  })
})
