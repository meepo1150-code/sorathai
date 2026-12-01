// Accept a connected PostgreSQL client. The caller owns credentials and deployment.
export function validateRelease(entries) {
  if (!Array.isArray(entries) || !entries.length) throw Error("empty release");
  const ids = new Map();
  for (const l of entries) {
    if (!l || !/^[a-z][a-z0-9.-]{0,95}$/.test(l.id) || ids.has(l.id)) throw Error("invalid objective");
    if (typeof l.discipline!=="string" || !l.discipline.trim() || typeof l.source!=="string" || !l.source.trim() ||
      ![0,1].includes(l.correct) || !Array.isArray(l.requires) || new Set(l.requires).size!==l.requires.length)
      throw Error("invalid lesson");
    for (const locale of ["en","th"])
      if (!Array.isArray(l[locale]) || l[locale].length!==5 || !l[locale].every(s=>typeof s==="string" && s.trim()))
        throw Error("invalid translation");
    ids.set(l.id,l);
  }
  const visited=new Set(), active=new Set(), ordered=[];
  function visit(id) {
    if (visited.has(id)) return;
    if (!ids.has(id) || active.has(id)) throw Error("invalid prerequisite graph");
    active.add(id);
    ids.get(id).requires.forEach(visit);
    active.delete(id);
    visited.add(id);
    ordered.push(ids.get(id));
  }
  ids.forEach(l=>visit(l.id));
  return ordered;
}

export async function importRelease(client, release, entries) {
  const ordered=validateRelease(entries);
  await client.query("begin");
  try {
    await client.query("insert into sorathai_private.releases(id) values ($1)",[release]);
    for (const l of ordered) {
      await client.query("insert into sorathai_private.lessons values ($1,$2,$3,$4,$5,$6)",
        [release,l.id,l.discipline,JSON.stringify({en:l.en,th:l.th}),l.source,l.correct]);
      for (const required of l.requires) await client.query("insert into sorathai_private.prerequisites values ($1,$2,$3)",[release,l.id,required]);
    }
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  }
}
