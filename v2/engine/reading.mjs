import { SunPosition, MoonPhase } from "astronomy-engine";
import { civilDate, resolveBirth } from "./profile.mjs";

export const engineVersion = "astronomy-engine@2.1.19/sorathai-1";
export function skyAt(instant) {
  if (typeof instant !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(instant))
    throw Error("UTC instant required");
  const t = new Date(instant);
  const canonical = instant.includes(".") ? instant : instant.slice(0,-1) + ".000Z";
  if (!Number.isFinite(+t) || t.toISOString() !== canonical)
    throw Error("invalid UTC instant");
  if (t.getUTCFullYear()<1900 || t.getUTCFullYear()>2100) throw Error("outside supported years");
  const sunLongitude = SunPosition(t).elon;
  const sector = sunLongitude % 30;
  return {engineVersion, instant, convention:"geocentric-apparent-tropical-of-date",
    sunLongitude, lunarPhaseAngle:MoonPhase(t),
    // Withhold classifications within 0.05 degrees of an ingress.
    sunSignIndex: Math.min(sector,30-sector) <= 0.05 ? null : Math.floor(sunLongitude/30)};
}

export function foundations(profile) {
  const midnight = civilDate(profile.date);
  const birthTime = resolveBirth(profile);
  const sumDigits = value => [...value].reduce((sum, digit) => sum + Number(digit), 0);
  let lifePath = sumDigits(profile.date.replaceAll("-", ""));
  while (lifePath > 9 && ![11,22].includes(lifePath)) lifePath = sumDigits(String(lifePath));
  return {birthTime, chineseYear: chineseYear(midnight), civilWeekday:midnight.getUTCDay(),
    numerology:{convention:"gregorian-full-digit-sum-11-22", lifePath},
    natalSky:birthTime.status === "resolved" ? skyAt(birthTime.instants[0]) : null};
}

const animals = ["rat","ox","tiger","rabbit","dragon","snake","horse","goat","monkey","rooster","dog","pig"];
function chineseYear(midnight) {
  // Limited release range pending a broader historical calendar comparison.
  const year = midnight.getUTCFullYear();
  if (year < 2024 || year > 2025) return null;
  const formatter = new Intl.DateTimeFormat("en-u-ca-chinese", {year:"numeric",timeZone:"UTC"});
  if (formatter.resolvedOptions().calendar !== "chinese") return null;
  const related = formatter.formatToParts(midnight).find(p => p.type === "relatedYear");
  if (!related) return null;
  return {convention:"lunar-new-year-civil-date", animal:animals[(Number(related.value)-4)%12]};
}

// A daily sky sample is explicitly a civil-noon snapshot, independent of birth time.
export function dailySky(instant,zone) {
  const parts = new Intl.DateTimeFormat("en-GB",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:zone})
    .formatToParts(new Date(instant));
  const day = Object.fromEntries(parts.map(p=>[p.type,p.value]));
  const date = [day.year,day.month,day.day].join("-");
  const noon = resolveBirth({date,time:"12:00",zone});
  return {date,sky:noon.status==="resolved" ? skyAt(noon.instants[0]) : null};
}
