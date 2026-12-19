/**
 * Demo-only credentials for the seeded fictional clinic (README, "Demo logins"). Never used
 * outside the seed and the tests; a real clinic invites its staff from the Team screen.
 */
export const DEMO_TOTP_SECRET = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";
export const DEMO_PASSWORD = "calm-desk-tangier-26";
export const DEMO_BACKUP_CODE = "demo-code";
export const DEMO_USERS = {
  owner: "salma@cabinet-idrissi.test",
  practitioner: "youssef@cabinet-idrissi.test",
  reception: "khadija@cabinet-idrissi.test",
} as const;
/** Manage links for testing the patient pages in API mode. */
export const DEMO_TOKENS = {
  farAway: "demo-manage-far-away-0001-idrissi",
  inside24h: "demo-manage-inside-24h-0002-idrissi",
};
export const DEMO_INVITE_TOKEN = "demo-invite-imane-0001-cabinet-idrissi";
