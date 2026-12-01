import EmbeddedPostgres from "embedded-postgres";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
// Run in a disposable QA directory with embedded-postgres and pg installed.
const migration=process.argv[2];
if(!migration) throw Error("Pass the absolute path to 001_learning.sql");
const server = new EmbeddedPostgres({
  databaseDir:"./cluster-"+randomUUID(),port:55447,persistent:false,user:"postgres",
  password:randomUUID(),autoRehydrateSymlinks:true,
  postgresFlags:["-c","unix_socket_directories="],
  onLog:()=>{},onError:console.error
});
await server.initialise();
await server.start();
const clients=[];
try{
  for(let i=0;i<9;i++){const c=server.getPgClient(); await c.connect(); clients.push(c);}
  const admin=clients[0], users=clients.slice(1);
  await admin.query("create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select current_setting('test.actor')::uuid$$;");
  await admin.query(await readFile(migration,"utf8"));
  await admin.query("insert into sorathai_private.releases(id) values ('race');insert into sorathai_private.active_catalog(release_id) values ('race');insert into sorathai_private.lessons values ('race','western.test','western','{\"en\":[],\"th\":[]}','test',1)");
  const actor=randomUUID();await admin.query("insert into auth.users values ($1)",[actor]);
  for(const c of users) {await c.query("set role authenticated");await c.query("select set_config('test.actor',$1,false)",[actor]);}
  const grants=await Promise.all(users.map(c=>c.query("select public.sorathai_answer('race','western.test',1) as xp")));
  const values=grants.map(r=>r.rows[0].xp).sort((a,b)=>b-a);
  if(values.join(",")!=="25,0,0,0,0,0,0,0")throw Error(JSON.stringify(values));
  console.log("Eight independent sessions:",values);
}finally{await Promise.all(clients.map(c=>c.end()));await server.stop();}
