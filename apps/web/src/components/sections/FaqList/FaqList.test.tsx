// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { FaqList } from "./FaqList";

const items = [
  { id: "how-to-book", question: "How do I book?", answer: "Online in about a minute." },
  { id: "how-to-pay", question: "How can I pay?", answer: "At the clinic." },
];

// jsdom has no layout, so scrolling is a no-op.
beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

describe("FaqList", () => {
  it("toggles a question with aria-expanded and a labelled region", () => {
    render(<FaqList items={items} />);
    const button = screen.getByRole("button", { name: "How do I book?" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("region", { name: "How do I book?" }).textContent).toBe(
      "Online in about a minute.",
    );
  });

  it("opens the question named in the URL hash", () => {
    window.location.hash = "#how-to-pay";
    render(<FaqList items={items} />);
    expect(
      screen.getByRole("button", { name: "How can I pay?" }).getAttribute("aria-expanded"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "How do I book?" }).getAttribute("aria-expanded"),
    ).toBe("false");
  });
});
