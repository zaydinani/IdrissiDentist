import clsx from "clsx";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch, type ArchTone } from "@/components/ui/Arch/Arch";
import { Media } from "@/components/ui/Media/Media";
import styles from "./TeamStrip.module.scss";

export interface TeamStripPerson {
  id: string;
  name: string;
  role: string;
  photo: MediaData;
  /** In-page anchor to the long profile, when there is one. */
  href?: string;
}

export interface TeamStripProps {
  people: TeamStripPerson[];
  className?: string;
}

/** Frame tones in order, as in the design: sand, sage, sand, tan. */
const tones: readonly ArchTone[] = ["tan", "sage", "tan", "sand"];

/** The whole team in one row of arches, each set at its own height like a skyline. */
export function TeamStrip({ people, className }: TeamStripProps) {
  return (
    <ul className={clsx(styles.teamStrip, className)} role="list">
      {people.map((p, i) => (
        <li key={p.id} className={styles.teamStripPerson} data-reveal="rise">
          <Arch ratio="3:4" tone={tones[i % tones.length]} bottom="md">
            <Media media={p.photo} sizes="(min-width: 1024px) 22vw, 45vw" fill />
          </Arch>
          <div className={styles.teamStripText}>
            {p.href ? (
              <a href={p.href} className={styles.teamStripName}>
                {p.name}
              </a>
            ) : (
              <span className={styles.teamStripName}>{p.name}</span>
            )}
            <span className={styles.teamStripRole}>{p.role}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
