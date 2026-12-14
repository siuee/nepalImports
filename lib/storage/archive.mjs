// Node worker only. Never open a serverless filesystem as durable storage.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { validateRelease } from "../sources/market.mjs";
import { check } from "../domain/values.mjs";

export function openArchive(path) {
  const db = new DatabaseSync(path);
  db.exec("PRAGMA busy_timeout=5000");
  db.exec("PRAGMA foreign_keys=ON");
  const version=db.prepare("PRAGMA user_version").get().user_version;
  check(version<=3,"migration");
  for(const [i,file] of ["001_archive.sql","002_trade.sql","003_review.sql"].entries()) {
    if(version<=i) db.exec(readFileSync(new URL("../../migrations/"+file,import.meta.url),"utf8"));
  }
  return db;
}

const now = () => new Date().toISOString();
export async function ingest(db, board, fetcher) {
  const run = randomUUID();
  const id = board.market.id;
  db.prepare("INSERT INTO runs(id,source_id,scope,started_at,status) VALUES(?,?,?,?,'running')")
    .run(run,board.sourceId,id,now());
  const finish = db.prepare("UPDATE runs SET finished_at=?,status=?,reason=?,accepted=? WHERE id=?");
  try {
    const value = await fetcher(board);
    db.exec("BEGIN IMMEDIATE");
    const prev = db.prepare(`SELECT d.board_day AS referenceDate,d.release_id AS id,
      (SELECT count(*) FROM quotes WHERE release_id=d.release_id) AS count
      FROM accepted_days d WHERE d.market=? ORDER BY board_day DESC LIMIT 1`).get(id);
    validateRelease(board,value,prev);
    const key = value.sourceReleaseId;
    const same = prev?.id === key;
    if (!same) {
      check(!db.prepare("SELECT id FROM releases WHERE id=?").get(key),"replay");
      db.prepare("INSERT INTO releases VALUES(?,?,?,?,?,?,?,?,?,?)").run(key,board.sourceId,id,
        value.referenceDate,board.sourceUrl,value.rawHash,value.fetchedAt,value.parserVersion,prev?.id ?? null,run);
      const insert = db.prepare("INSERT INTO quotes VALUES(?,?,?,?,?,?,?,?,?,?)");
      for (const r of value.items) insert.run(key,r.commodity,r.commodityId,r.unit,r.minimum,r.average,
        r.maximum,r.rawUnit,JSON.stringify(r.rawPrices),r.sourceLocator);
      db.prepare(`INSERT INTO accepted_days VALUES(?,?,?)
        ON CONFLICT(market,board_day) DO UPDATE SET release_id=excluded.release_id`).run(id,value.referenceDate,key);
    }
    const status = same ? "unchanged" : "saved";
    finish.run(now(),status,null,same ? 0 : value.count,run);
    db.exec("COMMIT");
    return {run,status,key};
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    const reason = ["date","unit","range","row_count","regression","collapse","duplicate","headers",
      "replay","size","mime","rate_limit","integrity","source","schema","columns","metadata","upstream"]
      .includes(error?.code) ? error.code : "ingestion_failure";
    finish.run(now(),"rejected",reason,0,run);
    return {run,status:"rejected",reason};
  }
}
