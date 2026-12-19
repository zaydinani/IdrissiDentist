import { afterEach, describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";
import ar from "@/messages/ar.json";
import type { WeeklyHours } from "@/lib/data/schemas";
import { zoneOffsetMinutes, zonedToUtc } from "@/lib/utils/dates";
import {
  describeOpeningStatus,
  getOpeningStatus,
  roundedLeft,
  type OpeningSchedule,
} from "@/lib/utils/opening-status";

const weekday = [
  { start: "09:00", end: "13:00" },
  { start: "15:00", end: "19:00" },
];
const hours: WeeklyHours = {
  "0": [],
  "1": weekday,
  "2": weekday,
  "3": weekday,
  "4": weekday,
  "5": weekday,
  "6": [{ start: "09:00", end: "13:00" }],
};
const plain: OpeningSchedule = { hours, closures: [] };
// January 2027: Mon 4, Tue 5, Fri 8, Sat 9, Sun 10, Mon 11.
const TUE = "2027-01-05";

const messages = { en, fr, ar } as const;
type Locale = keyof typeof messages;
const say = (date: string, time: string, schedule = plain, locale: Locale = "en") => {
  const t = createTranslator({ locale, messages: messages[locale], namespace: "opening" });
  const status = getOpeningStatus(zonedToUtc(date, time), schedule, locale);
  return { status, text: describeOpeningStatus(status, (k, v) => t(k as never, v as never)) };
};

describe("getOpeningStatus on a weekday", () => {
  it("8:59 is before opening, with a countdown", () => {
    const { status, text } = say(TUE, "08:59");
    expect(status.kind).toBe("beforeOpening");
    expect(status.minutesLeft).toBe(1);
    expect(text).toBe("Opens today at 9:00 · in 1 min");
  });

  it("9:00 is open until 13:00", () => {
    const { status, text } = say(TUE, "09:00");
    expect(status.kind).toBe("open");
    expect(status.tone).toBe("open");
    expect(text).toBe("Open now · until 13:00");
  });

  it("12:59 is closing soon, never in 0 min", () => {
    const { status, text } = say(TUE, "12:59");
    expect(status.kind).toBe("closingSoon");
    expect(status.tone).toBe("soon");
    expect(text).toBe("Closing soon · in 1 min");
  });

  it("13:00 is the lunch break, back at 15:00", () => {
    const { status, text } = say(TUE, "13:00");
    expect(status.kind).toBe("lunch");
    expect(status.tone).toBe("closed");
    expect(text).toBe("Back at 15:00 · in 2 h");
  });

  it("14:59 is still lunch, one minute to go", () => {
    expect(say(TUE, "14:59").text).toBe("Back at 15:00 · in 1 min");
  });

  it("16:58 closes in 2 h (rounded to 5 minutes)", () => {
    const { status, text } = say(TUE, "16:58");
    expect(status.kind).toBe("closingIn");
    expect(status.minutesLeft).toBe(122);
    expect(text).toBe("Open · closes in 2 h");
  });

  it("17:45 closes in 1 h 15 min", () => {
    expect(say(TUE, "17:45").text).toBe("Open · closes in 1 h 15 min");
  });

  it("18:35 is closing soon, in 25 min", () => {
    expect(say(TUE, "18:35").text).toBe("Closing soon · in 25 min");
  });

  it("19:00 is closed, opens tomorrow at 9:00", () => {
    const { status, text } = say(TUE, "19:00");
    expect(status.kind).toBe("closed");
    expect(text).toBe("Closed · opens tomorrow at 9:00");
  });

  it("flips exactly at the closing minute", () => {
    expect(say(TUE, "18:59").status.kind).toBe("closingSoon");
    expect(say(TUE, "19:00").status.kind).toBe("closed");
  });
});

describe("getOpeningStatus around the weekend", () => {
  it("Saturday 12:50 closes in 10 min", () => {
    expect(say("2027-01-09", "12:50").text).toBe("Closing soon · in 10 min");
  });

  it("Saturday 13:00 is closed until Monday", () => {
    expect(say("2027-01-09", "13:00").text).toBe("Closed · opens Monday at 9:00");
  });

  it("Sunday is closed, opens tomorrow", () => {
    expect(say("2027-01-10", "11:00").text).toBe("Closed · opens tomorrow at 9:00");
  });

  it("Friday evening opens on Saturday", () => {
    expect(say("2027-01-08", "20:30").text).toBe("Closed · opens tomorrow at 9:00");
    expect(say("2027-01-08", "20:30").status.reopens?.dayName).toBe("Saturday");
  });

  it("Saturday afternoon opens on Monday", () => {
    expect(say("2027-01-09", "16:00").text).toBe("Closed · opens Monday at 9:00");
  });

  it("a holiday on a Monday names it and opens on Tuesday", () => {
    const schedule: OpeningSchedule = {
      hours,
      closures: [{ date: "2027-01-11", reason: "Independence Manifesto Day" }],
    };
    const { status, text } = say("2027-01-11", "10:00", schedule);
    expect(status.kind).toBe("holiday");
    expect(text).toBe("Closed today for Independence Manifesto Day · opens tomorrow at 9:00");
    // From Saturday, the holiday Monday is skipped.
    expect(say("2027-01-09", "15:00", schedule).text).toBe("Closed · opens Tuesday at 9:00");
  });
});

describe("time zone", () => {
  it("uses the tz data for a date in Ramadan, never a fixed offset", () => {
    const ramadan = "2027-02-15"; // a Monday in Ramadan 2027
    const offset = zoneOffsetMinutes(zonedToUtc(ramadan, "12:00"));
    // The instant for 08:59 clinic time is derived from that offset, whatever it is.
    const instant = zonedToUtc(ramadan, "08:59");
    expect(instant.getUTCHours() * 60 + instant.getUTCMinutes()).toBe(8 * 60 + 59 - offset);
    expect(getOpeningStatus(instant, plain, "en").kind).toBe("beforeOpening");
    expect(getOpeningStatus(zonedToUtc(ramadan, "09:00"), plain, "en").kind).toBe("open");
    // The offset matches what Intl itself reports for the zone on that day.
    const label = new Intl.DateTimeFormat("en", {
      timeZone: "Africa/Casablanca",
      timeZoneName: "shortOffset",
    })
      .formatToParts(instant)
      .find((p) => p.type === "timeZoneName")?.value;
    expect(label?.replace(/^GMT\+?0?$/, "GMT+0")).toBe(`GMT+${offset / 60}`);
  });

  const savedTz = process.env.TZ;
  afterEach(() => {
    process.env.TZ = savedTz;
  });

  it("gives the clinic's answer to a visitor in another zone", () => {
    const instant = zonedToUtc(TUE, "18:35");
    const here = getOpeningStatus(instant, plain, "en");
    process.env.TZ = "America/Montreal";
    const montreal = getOpeningStatus(instant, plain, "en");
    process.env.TZ = "Asia/Tokyo";
    const tokyo = getOpeningStatus(instant, plain, "en");
    expect(montreal).toEqual(here);
    expect(tokyo).toEqual(here);
    expect(here.kind).toBe("closingSoon");
  });
});

describe("wording", () => {
  it("rounds the countdown as agreed", () => {
    expect(roundedLeft(25)).toEqual({ hours: 0, minutes: 25 });
    expect(roundedLeft(75)).toEqual({ hours: 1, minutes: 15 });
    expect(roundedLeft(118)).toEqual({ hours: 2, minutes: 0 });
    expect(roundedLeft(200)).toBeNull();
  });

  it("speaks French", () => {
    expect(say(TUE, "17:45", plain, "fr").text).toBe("Ouvert · ferme dans 1 h 15 min");
    expect(say("2027-01-09", "13:00", plain, "fr").text).toBe("Fermé · ouvre lundi à 9:00");
    expect(say(TUE, "18:35", plain, "fr").text).toBe("Ferme bientôt · dans 25 min");
  });

  it("speaks Arabic with proper plurals", () => {
    expect(say(TUE, "12:59", plain, "ar").text).toBe("يغلق قريبًا · بعد دقيقة واحدة");
    expect(say(TUE, "12:58", plain, "ar").text).toBe("يغلق قريبًا · بعد دقيقتين");
    expect(say(TUE, "12:55", plain, "ar").text).toBe("يغلق قريبًا · بعد 5 دقائق");
    expect(say(TUE, "12:35", plain, "ar").text).toBe("يغلق قريبًا · بعد 25 دقيقة");
    expect(say(TUE, "13:00", plain, "ar").text).toBe("نعود الساعة 15:00 · بعد ساعتين");
    expect(say(TUE, "17:45", plain, "ar").text).toBe("مفتوح · يغلق بعد ساعة واحدة و15 دقيقة");
  });
});
