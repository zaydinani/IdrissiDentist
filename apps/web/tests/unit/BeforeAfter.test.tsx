// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BeforeAfter } from "@/components/ui/BeforeAfter/BeforeAfter";

const media = (alt: string) => ({
  src: "/images/x",
  alt,
  width: 4,
  height: 3,
  ratio: "4:3" as const,
  placeholder: true,
  widths: [],
});

afterEach(cleanup);

describe("BeforeAfter", () => {
  it("is a keyboard slider that starts in the middle", () => {
    render(
      <BeforeAfter
        before={media("Before photo")}
        after={media("After photo")}
        labels={{ before: "Before", after: "After", handle: "Drag to compare" }}
      />,
    );
    const slider = screen.getByRole("slider", { name: "Drag to compare" });
    expect(slider.getAttribute("aria-valuenow")).toBe("50");
    act(() => {
      fireEvent.keyDown(slider, { key: "ArrowRight" });
    });
    expect(slider.getAttribute("aria-valuenow")).toBe("55");
    act(() => {
      fireEvent.keyDown(slider, { key: "Home" });
    });
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    act(() => {
      fireEvent.keyDown(slider, { key: "End" });
    });
    expect(slider.getAttribute("aria-valuenow")).toBe("100");
  });

  it("names both images for screen readers", () => {
    render(
      <BeforeAfter
        before={media("Before photo")}
        after={media("After photo")}
        labels={{ before: "Before", after: "After", handle: "Drag" }}
      />,
    );
    expect(screen.getByRole("img", { name: "Before photo" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "After photo" })).toBeTruthy();
  });
});
