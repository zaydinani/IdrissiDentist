import clsx from "clsx";
import { Link } from "@/lib/i18n/navigation";
import styles from "./Button.module.scss";

export type ButtonVariant = "primary" | "strong" | "secondary" | "ghost" | "quiet";
export type ButtonSize = "md" | "lg";

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the container width (phone layouts, sticky bars). */
  block?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "start" | "end";
  className?: string;
  children: React.ReactNode;
}

type NativeButton = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;
type NativeAnchor = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "className" | "children" | "href"
>;

export type ButtonProps = CommonProps &
  (({ href?: undefined; loading?: boolean } & NativeButton) | ({ href: string } & NativeAnchor));

const variantClass: Record<ButtonVariant, string | undefined> = {
  primary: styles.buttonPrimary,
  strong: styles.buttonStrong,
  secondary: styles.buttonSecondary,
  ghost: styles.buttonGhost,
  quiet: styles.buttonQuiet,
};

const sizeClass: Record<ButtonSize, string | undefined> = {
  md: styles.buttonMd,
  lg: styles.buttonLg,
};

/** Internal paths use the locale-aware Link; tel:, https: and wa.me stay plain anchors. */
function isInternal(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    block,
    icon,
    iconPosition = "start",
    className,
    children,
    ...native
  } = props;
  const classes = clsx(
    styles.button,
    variantClass[variant],
    sizeClass[size],
    block && styles.buttonBlock,
    className,
  );
  // Primary pills follow the cursor a few pixels on desktop (MotionRoot handles the pointer).
  const magnetic = variant === "primary" || variant === "strong" ? { "data-magnetic": "" } : {};
  const content = (
    <>
      {icon && iconPosition === "start" ? <span className={styles.buttonIcon}>{icon}</span> : null}
      <span className={styles.buttonLabel}>{children}</span>
      {icon && iconPosition === "end" ? <span className={styles.buttonIcon}>{icon}</span> : null}
    </>
  );

  if ("href" in native && native.href !== undefined) {
    const { href, ...anchor } = native;
    if (isInternal(href)) {
      return (
        <Link href={href} className={classes} {...magnetic} {...anchor}>
          {content}
        </Link>
      );
    }
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...magnetic}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...anchor}
      >
        {content}
      </a>
    );
  }

  const {
    loading,
    type = "button",
    disabled,
    ...button
  } = native as { loading?: boolean } & NativeButton;
  return (
    <button
      type={type}
      className={clsx(classes, loading && styles.buttonIsLoading)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...magnetic}
      {...button}
    >
      {content}
    </button>
  );
}
