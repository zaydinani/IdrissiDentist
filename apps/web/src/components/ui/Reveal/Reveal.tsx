import clsx from "clsx";

export type RevealEffect = "rise" | "settle" | "fade";

export interface RevealProps {
  effect?: RevealEffect;
  /** Position in a staggered group: delays the animation by index × 80ms. */
  index?: number;
  as?: "div" | "span" | "li" | "section" | "article" | "figure";
  className?: string;
  children: React.ReactNode;
}

/**
 * Marks content to animate once when it scrolls into view. RevealRoot (mounted once in
 * the layout) does the observing, so this stays a server component.
 */
export function Reveal({
  effect = "rise",
  index = 0,
  as: Tag = "div",
  className,
  children,
}: RevealProps) {
  return (
    <Tag
      className={clsx(className)}
      data-reveal={effect}
      style={index ? ({ "--reveal-index": index } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
