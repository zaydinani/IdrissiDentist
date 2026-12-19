import { Router } from "express";
import { requireStaff } from "../auth/session";
import { clinicRouter } from "./admin-clinic";
import { visitsRouter } from "./admin-visits";

/**
 * Staff routes. Every route needs a full session (password + 2FA). Role checks sit on each
 * route (requireRole) and practitioners are scoped to their own visits inside the handlers,
 * so a hidden menu item is never the only protection.
 */
export function adminRouter() {
  const r = Router();
  r.use(requireStaff);
  r.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  r.use(visitsRouter());
  r.use(clinicRouter());
  return r;
}
