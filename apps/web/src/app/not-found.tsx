import Link from "next/link";
import "@/styles/globals.scss";

/**
 * 404 for paths outside any locale that the proxy did not redirect (e.g. bad files).
 * It replaces the root layout, so it renders its own document; kept language-neutral.
 */
export default function RootNotFound() {
  return (
    <html lang="en" data-theme="light">
      <body>
        <main>
          <h1>404</h1>
          <p>
            <Link href="/en">Cabinet Dentaire Dr. Idrissi</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
