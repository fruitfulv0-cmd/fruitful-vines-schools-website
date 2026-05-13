import { describe, expect, test } from "bun:test";
import { extractStandaloneImageUrl } from "./notionImageUtils";

describe("Notion image URL extraction", () => {
  test("returns an external image URL from a single rich text item", () => {
    expect(
      extractStandaloneImageUrl([
        {
          plain_text: "https://media.fruitfulvineschools.org/blog/2026/05/admission-open/image-01.webp",
          href: null,
        },
      ])
    ).toBe("https://media.fruitfulvineschools.org/blog/2026/05/admission-open/image-01.webp");
  });

  test("returns the href when the text is linked to an image URL", () => {
    expect(
      extractStandaloneImageUrl([
        {
          plain_text: "classroom image",
          href: "https://media.fruitfulvineschools.org/blog/2026/05/admission-open/classroom.jpg",
        },
      ])
    ).toBe("https://media.fruitfulvineschools.org/blog/2026/05/admission-open/classroom.jpg");
  });

  test("does not convert normal paragraph text into an image", () => {
    expect(
      extractStandaloneImageUrl([
        {
          plain_text: "Welcome back to school.",
          href: null,
        },
      ])
    ).toBeNull();
  });

  test("does not convert multi-part paragraph content into an image", () => {
    expect(
      extractStandaloneImageUrl([
        { plain_text: "See image ", href: null },
        {
          plain_text: "https://media.fruitfulvineschools.org/blog/2026/05/admission-open/image-01.webp",
          href: null,
        },
      ])
    ).toBeNull();
  });
});
