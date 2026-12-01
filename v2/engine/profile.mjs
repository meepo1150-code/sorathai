// Treat the birth date as a civil date. The device timezone is never consulted.
export function civilDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error("invalid date");
  const midnight = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(+midnight) || midnight.toISOString().slice(0,10) !== value) throw Error("invalid date");
  return midnight;
}

export function resolveBirth({date, time, zone, latitude, longitude}) {
  civilDate(date);
  if ((latitude == null) !== (longitude == null) || (latitude != null &&
      (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
       !Number.isFinite(longitude) || Math.abs(longitude) > 180))) throw Error("invalid coordinates");
  if (time != null && (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) throw Error("invalid time");
  if (zone != null && (typeof zone !== "string" || !zone || /^[+-]/.test(zone))) throw Error("invalid timezone");
  const formatter = zone == null ? null : new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, hourCycle: "h23", year:"numeric", month:"2-digit", day:"2-digit",
    hour:"2-digit", minute:"2-digit", second:"2-digit"
  });
  if (!time || !formatter) return {status: !time ? "unknown-time" : "unknown-zone", instants: []};
  const wall = Date.parse(date + "T" + time + ":00Z");
  function localMillis(utc) {
    const fields = Object.fromEntries(formatter.formatToParts(utc).map(p => [p.type, p.value]));
    return Date.parse(fields.year + "-" + fields.month + "-" + fields.day + "T" + fields.hour + ":" + fields.minute + ":" + fields.second + "Z");
  }
  const offsets = new Set();
  for (const hours of [-36, -12, 0, 12, 36]) {
    const sample = wall + hours * 3600000;
    offsets.add(localMillis(sample) - sample);
  }
  const instants = [...offsets].map(offset => wall - offset).filter(utc => localMillis(utc) === wall)
    .sort((a,b) => a-b).map(utc => new Date(utc).toISOString());
  return {status: ["missing-local-time", "resolved", "ambiguous-time"][instants.length], instants};
}
