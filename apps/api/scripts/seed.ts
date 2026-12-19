/**
 * Demo data for the fictional Cabinet Dentaire Dr. Idrissi, relative to "now" (CLOCK_NOW when
 * set). Every person is invented. `npm run db:seed` fills an empty database; `npm run
 * db:reset-demo` wipes everything first. Both refuse to run in production.
 *
 * Demo logins (demo only, documented in the README): see DEMO_USERS below. All accounts share
 * the fixed demo 2FA secret DEMO_TOTP_SECRET, so one authenticator entry works for all.
 */
import { PrismaClient, type AppointmentStatus, type Locale, type Prisma } from "@prisma/client";
import { addDays, toClinicDate, weekdayOf, zonedToUtc } from "@template-dental/shared/dates";
import { hashPassword, backupCodeHash, sealSecret } from "../src/auth/security";
import { DEFAULT_SETTINGS } from "../src/domain/clinic";
import { now, sha256 } from "../src/lib/core";

import {
  DEMO_BACKUP_CODE,
  DEMO_INVITE_TOKEN,
  DEMO_PASSWORD,
  DEMO_TOKENS,
  DEMO_TOTP_SECRET,
  DEMO_USERS,
} from "../src/demo";

const prisma = new PrismaClient();

// ---- Deterministic randomness (same demo every time for the same day) ----------------------
let state = 20261218;
const rand = () => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return state / 2147483648;
};
const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;

const HOURS: Record<number, { start: string; end: string }[]> = {
  0: [],
  1: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  2: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  3: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  4: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  5: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  6: [{ start: "09:00", end: "13:00" }],
};

const PRACTITIONERS = [
  {
    id: "salma-idrissi",
    name: "Dr. Salma Idrissi",
    shortName: "Dr. Idrissi",
    roleLabel: { en: "General dentist", fr: "Chirurgienne-dentiste", ar: "طبيبة أسنان عامة" },
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: true,
    order: 1,
  },
  {
    id: "youssef-bennani",
    name: "Dr. Youssef Bennani",
    shortName: "Dr. Bennani",
    roleLabel: { en: "Orthodontist", fr: "Orthodontiste", ar: "أخصائي تقويم الأسنان" },
    workDays: [2, 4],
    bookable: true,
    order: 2,
  },
  {
    id: "imane",
    name: "Imane",
    shortName: "Imane",
    roleLabel: { en: "Dental assistant", fr: "Assistante dentaire", ar: "مساعدة طبيب الأسنان" },
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: false,
    order: 3,
  },
  {
    id: "khadija",
    name: "Khadija",
    shortName: "Khadija",
    roleLabel: { en: "Reception", fr: "Accueil", ar: "الاستقبال" },
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: false,
    order: 4,
  },
];

const SERVICES = [
  {
    id: "check-ups",
    nameEn: "Check-up",
    nameFr: "Bilan et contrôle",
    nameAr: "فحص دوري",
    minutes: 30,
    online: true,
    who: ["salma-idrissi"],
  },
  {
    id: "cleaning",
    nameEn: "Cleaning",
    nameFr: "Détartrage",
    nameAr: "تنظيف الأسنان",
    minutes: 40,
    online: true,
    who: ["salma-idrissi"],
  },
  {
    id: "fillings",
    nameEn: "Filling or root canal",
    nameFr: "Soin ou dévitalisation",
    nameAr: "حشو أو علاج العصب",
    minutes: 45,
    online: true,
    who: ["salma-idrissi"],
  },
  {
    id: "children",
    nameEn: "Child's visit",
    nameFr: "Visite enfant",
    nameAr: "زيارة الطفل",
    minutes: 30,
    online: true,
    who: ["salma-idrissi"],
  },
  {
    id: "orthodontics",
    nameEn: "Orthodontics consultation",
    nameFr: "Consultation d'orthodontie",
    nameAr: "استشارة تقويم الأسنان",
    minutes: 30,
    online: true,
    who: ["youssef-bennani"],
  },
  {
    id: "crowns-implants",
    nameEn: "Crown or implant consultation",
    nameFr: "Consultation couronne ou implant",
    nameAr: "استشارة التاج أو الزرعة",
    minutes: 30,
    online: true,
    who: ["salma-idrissi"],
  },
  {
    id: "emergencies",
    nameEn: "Toothache or emergency",
    nameFr: "Rage de dents ou urgence",
    nameAr: "ألم أو حالة طارئة",
    minutes: 30,
    online: false,
    who: ["salma-idrissi"],
    emergency: true,
  },
];

const HOLIDAYS: [string, string][] = [
  ["01-01", "New Year's Day"],
  ["01-11", "Independence Manifesto Day"],
  ["01-14", "Amazigh New Year"],
  ["05-01", "Labour Day"],
  ["07-30", "Throne Day"],
  ["08-14", "Oued Ed-Dahab Day"],
  ["08-20", "Revolution of the King and the People"],
  ["08-21", "Youth Day"],
  ["11-06", "Green March"],
  ["11-18", "Independence Day"],
];

const FIRST = [
  "Ilyas",
  "Sara",
  "Adil",
  "Laila",
  "Zineb",
  "Ayoub",
  "Reda",
  "Hicham",
  "Samira",
  "Tarik",
  "Asmae",
  "Khalid",
  "Mouad",
  "Kenza",
  "Walid",
  "Dounia",
  "Mehdi",
  "Houda",
  "Nabil",
  "Ghita",
  "Soukaina",
  "Driss",
  "Othmane",
  "Nora",
  "Yassir",
  "Aya",
  "Lina",
  "Hiba",
  "Amine",
  "Salim",
  "Imad",
  "Rim",
  "Anouar",
  "Siham",
];
const LAST = [
  "Berrada",
  "Mansouri",
  "Ouazzani",
  "Kettani",
  "Zniber",
  "Lahrichi",
  "Hamdi",
  "Sqalli",
  "Rami",
  "Haddad",
  "Ghallab",
  "Filali",
  "Alaoui",
  "Benali",
  "Chraibi",
  "Tazi",
  "El Fassi",
  "Bennis",
  "Lahlou",
  "Amrani",
  "Idrissi",
  "Saadi",
  "Bouzid",
  "Cherkaoui",
  "Naciri",
  "Belkadi",
];
const LOCALES: Locale[] = ["fr", "fr", "ar", "ar", "en"];

const phone = () => `+2126${String(Math.floor(10_000_000 + rand() * 89_999_999))}`;
const at = (date: string, time: string) => zonedToUtc(date, time);

interface Visit {
  date: string;
  time: string;
  minutes: number;
  serviceId: string;
  practitionerId: string;
  status: AppointmentStatus;
  source: "online" | "phone";
  fullName: string;
  phone?: string;
  locale?: Locale;
  label?: string;
  child?: string;
  patientNote?: string;
  cancelReason?: string;
  token?: string;
}

async function wipe() {
  await prisma.$transaction([
    prisma.$executeRawUnsafe(`ALTER TABLE "AuditLog" DISABLE TRIGGER USER`),
    prisma.$executeRawUnsafe(
      `TRUNCATE "AuditLog", "Notification", "AppointmentEvent", "Appointment", "Patient", "Message", "DataRequest", "Closure", "BackupCode", "Session", "TrustedDevice", "User", "_PractitionerToService", "Service", "Practitioner", "OpeningHours", "Setting" RESTART IDENTITY CASCADE`,
    ),
    prisma.$executeRawUnsafe(`ALTER TABLE "AuditLog" ENABLE TRIGGER USER`),
  ]);
}

function fitsHours(date: string, time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number) as [number, number];
  const start = h * 60 + m;
  return (HOURS[weekdayOf(date)] ?? []).some((r) => {
    const [sh, sm] = r.start.split(":").map(Number) as [number, number];
    const [eh, em] = r.end.split(":").map(Number) as [number, number];
    return start >= sh * 60 + sm && start + minutes <= eh * 60 + em;
  });
}

async function seed(opts: { reset: boolean }) {
  if (process.env.NODE_ENV === "production")
    throw new Error("The demo seed never runs in production.");
  if (opts.reset) await wipe();
  else if ((await prisma.user.count()) > 0) {
    console.log(
      "Database already has data: nothing seeded. Use npm run db:reset-demo to start over.",
    );
    return;
  }
  state = 20261218;
  const clock = now();
  const today = toClinicDate(clock);
  const minutesNow = (() => {
    const t = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(clock);
    const [h, m] = t.split(":").map(Number) as [number, number];
    return h * 60 + m;
  })();

  // ---- Clinic --------------------------------------------------------------------------------
  await prisma.setting.create({
    data: { key: "clinic", value: DEFAULT_SETTINGS as unknown as Prisma.InputJsonValue },
  });
  await prisma.openingHours.createMany({
    data: Object.entries(HOURS).map(([d, r]) => ({ weekday: Number(d), ranges: r })),
  });
  for (const p of PRACTITIONERS) await prisma.practitioner.create({ data: p });
  for (const [i, s] of SERVICES.entries()) {
    await prisma.service.create({
      data: {
        id: s.id,
        nameEn: s.nameEn,
        nameFr: s.nameFr,
        nameAr: s.nameAr,
        minutes: s.minutes,
        bookableOnline: s.online,
        emergency: Boolean(s.emergency),
        order: i + 1,
        practitioners: { connect: s.who.map((id) => ({ id })) },
      },
    });
  }

  // ---- Closures: fixed holidays this year and next, a blocked afternoon, a conference ---------
  const year = Number(today.slice(0, 4));
  const closures: Prisma.ClosureCreateManyInput[] = [];
  for (const y of [year, year + 1]) {
    for (const [md, reason] of HOLIDAYS) {
      const d = `${y}-${md}`;
      if (d >= addDays(today, -30))
        closures.push({ startDate: d, endDate: d, kind: "holiday", reason });
    }
  }
  let training = addDays(today, 6);
  while (weekdayOf(training) === 0 || weekdayOf(training) === 6) training = addDays(training, 1);
  closures.push({
    startDate: training,
    endDate: training,
    startTime: "15:00",
    endTime: "19:00",
    kind: "blocked",
    reason: "Staff training",
  });
  let conf = addDays(today, 45);
  while (weekdayOf(conf) !== 2) conf = addDays(conf, 1);
  closures.push({
    startDate: conf,
    endDate: addDays(conf, 2),
    practitionerId: "youssef-bennani",
    kind: "away",
    reason: "Conference [placeholder]",
  });
  await prisma.closure.createMany({ data: closures });
  const closedDays = new Set(
    closures
      .filter((c) => !c.startTime && !c.practitionerId)
      .flatMap((c) => {
        const out: string[] = [];
        for (let d = c.startDate; d <= c.endDate; d = addDays(d, 1)) out.push(d);
        return out;
      }),
  );
  const bennaniAway = new Set<string>();
  for (let d = conf; d <= addDays(conf, 2); d = addDays(d, 1)) bennaniAway.add(d);

  // ---- Staff ---------------------------------------------------------------------------------
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const secret = sealSecret(DEMO_TOTP_SECRET);
  const staff = [
    {
      email: DEMO_USERS.owner,
      name: "Dr. Salma Idrissi",
      role: "owner" as const,
      practitionerId: "salma-idrissi",
      title: "Owner",
    },
    {
      email: DEMO_USERS.practitioner,
      name: "Dr. Youssef Bennani",
      role: "practitioner" as const,
      practitionerId: "youssef-bennani",
      title: "Orthodontist",
    },
    {
      email: DEMO_USERS.reception,
      name: "Khadija",
      role: "reception" as const,
      practitionerId: "khadija",
      title: "Reception",
    },
  ];
  const users: Record<string, string> = {};
  for (const s of staff) {
    const u = await prisma.user.create({
      data: {
        ...s,
        passwordHash,
        totpSecretEnc: secret,
        totpEnabled: true,
        lastSeenAt: new Date(clock.getTime() - 3600_000),
      },
    });
    users[s.role] = u.id;
    await prisma.backupCode.create({
      data: { userId: u.id, codeHash: backupCodeHash(DEMO_BACKUP_CODE) },
    });
  }
  await prisma.user.create({
    data: {
      email: "imane@cabinet-idrissi.test",
      name: "Imane",
      title: "Assistant · reception rights",
      role: "reception",
      practitionerId: "imane",
      inviteTokenHash: sha256(DEMO_INVITE_TOKEN),
      inviteExpiresAt: new Date(clock.getTime() + 48 * 3600_000),
      invitedAt: new Date(clock.getTime() - 24 * 3600_000),
    },
  });
  await prisma.user.create({
    data: {
      email: "leila@cabinet-idrissi.test",
      name: "Leila",
      role: "reception",
      active: false,
      passwordHash,
      totpSecretEnc: secret,
      totpEnabled: true,
      deactivatedAt: new Date(clock.getTime() - 60 * 86_400_000),
      lastSeenAt: new Date(clock.getTime() - 62 * 86_400_000),
    },
  });

  // ---- Visits -----------------------------------------------------------------------------------
  const visits: Visit[] = [];
  const isOpen = (d: string) => (HOURS[weekdayOf(d)] ?? []).length > 0 && !closedDays.has(d);

  // Today, shaped like the Today screen (only the times that fit today's hours).
  if (isOpen(today)) {
    const day: Omit<Visit, "date" | "status">[] = [
      {
        time: "09:00",
        minutes: 30,
        serviceId: "check-ups",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Youssef Amrani",
        label: "Check-up",
      },
      {
        time: "09:30",
        minutes: 40,
        serviceId: "cleaning",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Nadia Lamrani",
        label: "Cleaning",
      },
      {
        time: "10:15",
        minutes: 45,
        serviceId: "fillings",
        practitionerId: "salma-idrissi",
        source: "phone",
        fullName: "Omar Benjelloun",
        label: "Filling",
        locale: "fr",
      },
      {
        time: "11:00",
        minutes: 30,
        serviceId: "children",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Salma Tazi",
        child: "Rayan",
        label: "Child's visit",
      },
      {
        time: "11:45",
        minutes: 60,
        serviceId: "fillings",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Hamza Alaoui",
        label: "Root canal, 2nd visit",
      },
      {
        time: "12:30",
        minutes: 30,
        serviceId: "check-ups",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Fatima Zahra Bennis",
        label: "Check-up",
        cancelReason: "Cancelled online by the patient",
      },
      {
        time: "15:00",
        minutes: 30,
        serviceId: "crowns-implants",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Karim Lahlou",
        label: "Crown consultation",
      },
      {
        time: "16:00",
        minutes: 45,
        serviceId: "fillings",
        practitionerId: "salma-idrissi",
        source: "online",
        fullName: "Meryem Chraibi",
        label: "Filling",
      },
      {
        time: "17:30",
        minutes: 40,
        serviceId: "cleaning",
        practitionerId: "salma-idrissi",
        source: "phone",
        fullName: "Anas El Fassi",
        label: "Cleaning",
      },
    ];
    const plan: Record<string, AppointmentStatus> = { "11:45": "pending", "16:00": "pending" };
    for (const v of day) {
      if (!fitsHours(today, v.time, v.minutes)) continue;
      const [h, m] = v.time.split(":").map(Number) as [number, number];
      const start = h * 60 + m;
      let status: AppointmentStatus = plan[v.time] ?? "confirmed";
      if (v.cancelReason) status = "cancelled";
      else if (start + v.minutes <= minutesNow) status = "completed";
      else if (start <= minutesNow) status = "active";
      visits.push({ ...v, date: today, status });
    }
  }

  // Two weeks back and two weeks ahead, both dentists.
  const names = new Set(visits.map((v) => v.fullName));
  const freshName = () => {
    for (let i = 0; i < 50; i++) {
      const n = `${pick(FIRST)} ${pick(LAST)}`;
      if (!names.has(n)) {
        names.add(n);
        return n;
      }
    }
    return `${pick(FIRST)} ${pick(LAST)}`;
  };
  const idrissiServices = ["check-ups", "cleaning", "fillings", "children", "crowns-implants"];
  const labels: Record<string, string[]> = {
    "check-ups": ["Check-up"],
    cleaning: ["Cleaning"],
    fillings: ["Filling", "Root canal", "Filling"],
    children: ["Child's visit"],
    "crowns-implants": ["Crown", "Implant consultation"],
    orthodontics: ["Ortho review", "Ortho consultation", "Braces adjustment"],
  };
  for (let offset = -14; offset <= 14; offset++) {
    if (offset === 0) continue;
    const date = addDays(today, offset);
    if (!isOpen(date)) continue;
    const wd = weekdayOf(date);
    for (const range of HOURS[wd] ?? []) {
      // Dr. Idrissi: most slots taken, a few gaps.
      for (let t = Number(range.start.slice(0, 2)) * 60; t < Number(range.end.slice(0, 2)) * 60;) {
        const serviceId = pick(idrissiServices);
        const minutes = SERVICES.find((s) => s.id === serviceId)!.minutes;
        const time = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
        if (rand() < 0.3 || !fitsHours(date, time, minutes)) {
          t += 30;
          continue;
        }
        if (date === training && t >= 15 * 60) break;
        const status: AppointmentStatus =
          offset < 0
            ? rand() < 0.08
              ? "no_show"
              : rand() < 0.1
                ? "cancelled"
                : "completed"
            : rand() < 0.3
              ? "pending"
              : rand() < 0.06
                ? "cancelled"
                : "confirmed";
        visits.push({
          date,
          time,
          minutes,
          serviceId,
          practitionerId: "salma-idrissi",
          status,
          source: rand() < 0.65 ? "online" : "phone",
          fullName: freshName(),
          label: pick(labels[serviceId]!),
          ...(status === "cancelled"
            ? {
                cancelReason: pick([
                  "Patient asked by phone",
                  "Cancelled online by the patient",
                  "Patient is travelling",
                ]),
              }
            : {}),
          ...(serviceId === "children"
            ? { child: pick(["Adam", "Yasmine", "Rayan", "Lina", "Ilyas"]) }
            : {}),
        });
        t += Math.ceil(minutes / 15) * 15;
      }
      // Dr. Bennani on Tuesday and Thursday.
      if ((wd === 2 || wd === 4) && !bennaniAway.has(date)) {
        for (
          let t = Number(range.start.slice(0, 2)) * 60;
          t < Number(range.end.slice(0, 2)) * 60;
          t += 30
        ) {
          if (rand() < 0.45) continue;
          const time = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
          const status: AppointmentStatus =
            offset < 0
              ? rand() < 0.08
                ? "no_show"
                : "completed"
              : rand() < 0.3
                ? "pending"
                : "confirmed";
          visits.push({
            date,
            time,
            minutes: 30,
            serviceId: "orthodontics",
            practitionerId: "youssef-bennani",
            status,
            source: rand() < 0.7 ? "online" : "phone",
            fullName: freshName(),
            label: pick(labels.orthodontics!),
          });
        }
      }
    }
  }

  // Nadia El Amrani: three visits over 18 months, the next one moved by the patient.
  let nadiaDay = addDays(today, 3);
  while (!isOpen(nadiaDay) || weekdayOf(nadiaDay) === 6) nadiaDay = addDays(nadiaDay, 1);
  const nadiaPhone = "+212612345678";
  const nadia: Visit[] = [
    {
      date: addDays(today, -380),
      time: "10:00",
      minutes: 30,
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      status: "completed",
      source: "online",
      fullName: "Nadia El Amrani",
      phone: nadiaPhone,
      locale: "fr",
      label: "Check-up",
    },
    {
      date: addDays(today, -190),
      time: "11:00",
      minutes: 40,
      serviceId: "cleaning",
      practitionerId: "salma-idrissi",
      status: "completed",
      source: "online",
      fullName: "Nadia El Amrani",
      phone: nadiaPhone,
      locale: "fr",
      label: "Cleaning",
    },
  ];
  // Free 10:30 on that day for her.
  const kept = visits.filter(
    (v) =>
      !(
        v.date === nadiaDay &&
        v.practitionerId === "salma-idrissi" &&
        v.time >= "10:00" &&
        v.time < "11:15"
      ),
  );
  visits.length = 0;
  visits.push(...kept, ...nadia, {
    date: nadiaDay,
    time: "10:30",
    minutes: 30,
    serviceId: "check-ups",
    practitionerId: "salma-idrissi",
    status: "confirmed",
    source: "online",
    fullName: "Nadia El Amrani",
    phone: nadiaPhone,
    locale: "fr",
    label: "Check-up",
    patientNote: "I come from Tétouan, mornings are easier for me.",
    token: DEMO_TOKENS.farAway,
  });

  // A visit inside the 24-hour cutoff, for the locked manage page.
  let soonDay = addDays(today, 1);
  while (!isOpen(soonDay)) soonDay = addDays(soonDay, 1);
  const soonTime = (HOURS[weekdayOf(soonDay)] ?? [])[0]?.start ?? "09:00";
  if (at(soonDay, soonTime).getTime() - clock.getTime() < 24 * 3600_000) {
    const slotFree = (v: Visit) =>
      !(v.date === soonDay && v.practitionerId === "salma-idrissi" && v.time === soonTime);
    const rest = visits.filter(slotFree);
    visits.length = 0;
    visits.push(...rest, {
      date: soonDay,
      time: soonTime,
      minutes: 30,
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      status: "confirmed",
      source: "online",
      fullName: "Laila Kettani",
      label: "Check-up",
      token: DEMO_TOKENS.inside24h,
    });
  }

  // ---- Insert patients, visits, events ------------------------------------------------------------
  const patients = new Map<string, string>();
  const counters = new Map<string, number>();
  visits.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  for (const v of visits) {
    const key = v.fullName;
    let patientId = patients.get(key);
    const startsAt = at(v.date, v.time);
    const createdAt = new Date(
      Math.min(
        startsAt.getTime() - (2 + Math.floor(rand() * 12)) * 86_400_000,
        clock.getTime() - 3600_000,
      ),
    );
    if (!patientId) {
      const p = await prisma.patient.create({
        data: {
          fullName: v.fullName,
          phone: v.phone ?? phone(),
          email: rand() < 0.3 ? null : null,
          reminderLocale: v.locale ?? pick(LOCALES),
          consentAt: createdAt,
          createdAt,
        },
      });
      patientId = p.id;
      patients.set(key, patientId);
    }
    const yymm = toClinicDate(createdAt).slice(2, 7).replace("-", "");
    const n = (counters.get(yymm) ?? 0) + 1;
    counters.set(yymm, n);
    const appt = await prisma.appointment.create({
      data: {
        tokenHash: sha256(v.token ?? `seed-${yymm}-${n}-${Math.floor(rand() * 1e9)}`),
        reference: `IDR-${yymm}-${String(n).padStart(4, "0")}`,
        serviceId: v.serviceId,
        practitionerId: v.practitionerId,
        patientId,
        childFirstName: v.child ?? null,
        label: v.label ?? null,
        startsAt,
        endsAt: new Date(startsAt.getTime() + v.minutes * 60_000),
        status: v.status,
        source: v.source,
        patientNote: v.patientNote ?? null,
        cancelReason: v.cancelReason ?? null,
        reminderLocale: v.locale ?? "fr",
        createdAt,
      },
    });
    const events: Prisma.AppointmentEventCreateManyInput[] = [
      {
        appointmentId: appt.id,
        at: createdAt,
        kind: "booked",
        data: {
          source: v.source,
          serviceId: v.serviceId,
          firstAvailable: v.source === "online" && rand() < 0.4,
        },
        actorLabel: v.source === "online" ? "website" : "Khadija",
        actorId: v.source === "online" ? null : users.reception!,
      },
    ];
    if (v.status !== "pending" && v.source === "online") {
      events.push({
        appointmentId: appt.id,
        at: new Date(createdAt.getTime() + 2 * 60_000),
        kind: "confirmed",
        data: { whatsapp: true },
        actorLabel: "Khadija",
        actorId: users.reception!,
      });
    }
    if (v.token === DEMO_TOKENS.farAway) {
      const old = at(today, "09:30");
      events.push({
        appointmentId: appt.id,
        at: new Date(clock.getTime() - 13 * 3600_000),
        kind: "moved",
        data: { from: old.toISOString(), to: startsAt.toISOString(), byPatient: true },
        actorLabel: "patient",
      });
      events.push({
        appointmentId: appt.id,
        at: new Date(startsAt.getTime() - 24.5 * 3600_000),
        kind: "reminder",
        data: { channel: "whatsapp", locale: "fr", scheduled: true },
        actorLabel: "system",
      });
    }
    if (v.status === "active" || v.status === "completed")
      events.push({
        appointmentId: appt.id,
        at: startsAt,
        kind: "arrived",
        data: {},
        actorLabel: "Khadija",
        actorId: users.reception!,
      });
    if (v.status === "completed")
      events.push({
        appointmentId: appt.id,
        at: new Date(startsAt.getTime() + v.minutes * 60_000),
        kind: "done",
        data: {},
        actorLabel: "Dr. Salma Idrissi",
        actorId: users.owner!,
      });
    if (v.status === "no_show")
      events.push({
        appointmentId: appt.id,
        at: new Date(startsAt.getTime() + 20 * 60_000),
        kind: "no_show",
        data: {},
        actorLabel: "Khadija",
        actorId: users.reception!,
      });
    if (v.status === "cancelled")
      events.push({
        appointmentId: appt.id,
        at: new Date(startsAt.getTime() - 20 * 3600_000),
        kind: "cancelled",
        data: { reason: v.cancelReason ?? "" },
        actorLabel: v.cancelReason?.includes("online") ? "patient" : "Khadija",
      });
    await prisma.appointmentEvent.createMany({ data: events });
    // Reminder sent the day before for today's and tomorrow's open visits.
    if (
      v.status !== "cancelled" &&
      v.date >= today &&
      v.date <= addDays(today, 1) &&
      startsAt.getTime() - 24 * 3600_000 < clock.getTime()
    ) {
      await prisma.notification.create({
        data: {
          appointmentId: appt.id,
          kind: "reminder",
          channel: "whatsapp",
          sendAt: new Date(startsAt.getTime() - 24 * 3600_000),
          sentAt: new Date(startsAt.getTime() - 24 * 3600_000),
        },
      });
    }
  }

  // ---- Messages -----------------------------------------------------------------------------------
  const ago = (minutes: number) => new Date(clock.getTime() - minutes * 60_000);
  await prisma.message.createMany({
    data: [
      {
        fullName: "Salma Tazi",
        phone: "+212633187405",
        email: "salma.t@[email]",
        topic: "children",
        locale: "en",
        createdAt: ago(40),
        body: "Hello, my son Rayan has his first visit today at 11:00. He is very nervous about the dentist. Is it possible for me to stay with him in the room the whole time?",
      },
      {
        fullName: "Abdelilah Moutaouakil",
        phone: "+212661442210",
        topic: "insurance",
        locale: "fr",
        createdAt: ago(112),
        body: "Bonjour, est-ce que vous acceptez la CNOPS ? J'aimerais savoir comment se passe le remboursement pour un détartrage.",
      },
      {
        fullName: "Rachida Benali",
        phone: "+212670119832",
        topic: "appointment",
        locale: "ar",
        createdAt: ago(60 * 20),
        body: "تغيير موعد ابنتي يوم السبت؟ الرابط لا يعمل عندي. شكرا",
      },
      {
        fullName: "Marc Dubois",
        phone: "+33612345678",
        email: "marc.d@[email]",
        topic: "question",
        locale: "fr",
        status: "read",
        readAt: ago(60 * 48),
        createdAt: ago(60 * 52),
        body: "Je suis à Tanger jusqu'au 28 décembre. Est-ce possible de faire un détartrage pendant mon séjour ?",
      },
      {
        fullName: "Ghita Naciri",
        phone: "+212650221144",
        topic: "question",
        locale: "fr",
        status: "done",
        doneAt: ago(60 * 24 * 9),
        createdAt: ago(60 * 24 * 10),
        body: "Merci pour le rendez-vous de mon père, tout s'est bien passé.",
      },
      {
        fullName: "Old Message",
        phone: "+212650000111",
        topic: "other",
        locale: "en",
        status: "done",
        doneAt: ago(60 * 24 * 200),
        createdAt: ago(60 * 24 * 201),
        body: "An old question, answered months ago (removed by npm run jobs).",
      },
    ],
  });

  // ---- Data requests --------------------------------------------------------------------------------
  const day = 86_400_000;
  const req = (daysAgo: number) => new Date(clock.getTime() - daysAgo * day);
  await prisma.dataRequest.createMany({
    data: [
      {
        reference: "DR-0912",
        kind: "access",
        fullName: "Nadia El Amrani",
        phone: nadiaPhone,
        details: "I would like a copy of the information you keep about me.",
        status: "new",
        steps: { identity: false, find: false, act: false, reply: false },
        receivedAt: req(6),
        dueAt: new Date(req(6).getTime() + 30 * day),
      },
      {
        reference: "DR-0907",
        kind: "correction",
        fullName: "Mehdi Sqalli",
        phone: "+212630521847",
        details: "My phone number changed.",
        status: "done",
        steps: { identity: true, find: true, act: true, reply: true },
        receivedAt: req(20),
        dueAt: new Date(req(20).getTime() + 30 * day),
        closedAt: req(9),
      },
      {
        reference: "DR-0905",
        kind: "deletion",
        fullName: "Houda Rami",
        phone: "+212681642309",
        details: "Please delete my booking details.",
        status: "in_progress",
        steps: { identity: true, find: true, act: false, reply: false },
        receivedAt: req(15),
        dueAt: new Date(req(15).getTime() + 30 * day),
      },
      {
        reference: "DR-0899",
        kind: "objection",
        fullName: "Tarik Amrani",
        phone: "+212626903571",
        details: "No reminder messages please.",
        status: "done",
        steps: { identity: true, find: true, act: true, reply: true },
        receivedAt: req(40),
        dueAt: new Date(req(40).getTime() + 30 * day),
        closedAt: req(21),
      },
    ],
  });

  // ---- Activity ---------------------------------------------------------------------------------------
  const log = (
    minutesAgo: number,
    actorLabel: string,
    actorId: string | null,
    action: string,
    category: string,
    target: string | null,
    data: object,
    device: string | null,
    ip: string | null = null,
  ) => ({
    at: ago(minutesAgo),
    actorLabel,
    actorId,
    action,
    category,
    target,
    data,
    device,
    ip,
  });
  await prisma.auditLog.createMany({
    data: [
      log(
        60 * 26 + 40,
        "Khadija",
        users.reception!,
        "privacy.in_progress",
        "privacy",
        "DR-0905",
        { from: "Houda Rami" },
        "Windows · Chrome",
      ),
      log(
        60 * 24 + 40,
        "Dr. Salma Idrissi",
        users.owner!,
        "team.invited",
        "settings",
        "imane@cabinet-idrissi.test",
        { name: "Imane", role: "reception" },
        "Windows · Chrome",
      ),
      log(
        60 * 19,
        "Khadija",
        users.reception!,
        "visit.cancelled",
        "visits",
        null,
        {
          patient: "Nora Filali",
          startsAt: ago(60 * 18).toISOString(),
          reason: "Patient asked by phone",
        },
        "Windows · Chrome",
      ),
      log(
        60 * 14,
        "Dr. Salma Idrissi",
        users.owner!,
        "schedule.blocked",
        "settings",
        null,
        { date: training, period: "afternoon", reason: "Staff training", kind: "blocked" },
        "Mac · Safari",
      ),
      log(
        140,
        "unknown",
        null,
        "signin.locked",
        "signin",
        DEMO_USERS.reception,
        { attempts: 5, minutes: 15 },
        null,
        "105.66.x.x",
      ),
      log(
        40,
        "website",
        null,
        "message.received",
        "messages",
        null,
        { from: "Salma Tazi" },
        "Online",
      ),
      log(
        34,
        "website",
        null,
        "booking.online",
        "visits",
        null,
        { patient: "Walid Hamdi", startsAt: at(addDays(today, 1), "10:30").toISOString() },
        "Online",
      ),
      log(
        30,
        "Khadija",
        users.reception!,
        "signin.ok",
        "signin",
        DEMO_USERS.reception,
        { trustedDevice: false },
        "Windows · Chrome",
      ),
    ],
  });

  console.log(
    `Seeded: ${visits.length} visits, 6 messages, 4 data requests, 5 staff accounts (today ${today}).`,
  );
}

const reset = process.argv.includes("--reset");
void seed({ reset })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
