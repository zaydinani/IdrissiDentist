import type { StaffUser } from "@template-dental/shared/schemas/admin";
import styles from "./SidebarUser.module.scss";

export interface SidebarUserProps {
  user: StaffUser;
  roleLabel: string;
  signOutLabel: string;
  onSignOut: () => void;
}

/** Who is signed in, with the initial in a small clay arch, and Sign out. */
export function SidebarUser({ user, roleLabel, signOutLabel, onSignOut }: SidebarUserProps) {
  return (
    <div className={styles.sidebarUser}>
      <span className={styles.sidebarUserAvatar} data-scheme="clay" aria-hidden="true">
        {user.initial}
      </span>
      <span className={styles.sidebarUserText}>
        <span className={styles.sidebarUserName}>{user.name}</span>
        <span className={styles.sidebarUserRole}>{roleLabel}</span>
      </span>
      <button type="button" className={styles.sidebarUserSignOut} onClick={onSignOut}>
        {signOutLabel}
      </button>
    </div>
  );
}
