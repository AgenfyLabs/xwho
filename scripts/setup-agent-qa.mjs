import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

// A single opted-in production merge can provision the three tables after a successful build.
// Preview builds, local builds and ordinary commits have no database access from this script.
const env = process.env;
const marker = "[xwho-17-init-agent-tables]";
if (env.VERCEL === "1" && env.VERCEL_ENV === "production" && env.VERCEL_GIT_COMMIT_MESSAGE?.split("\n").includes(marker)) {
  if (env.VERCEL_PROJECT_ID !== "prj_u6cimRgWyfOzPFFfLSHDfdoW26mN" ||
      env.VERCEL_GIT_REPO_OWNER?.toLowerCase() !== "agenfylabs" || env.VERCEL_GIT_REPO_SLUG !== "xwho" ||
      env.VERCEL_GIT_COMMIT_REF !== "main" || !env.DATABASE_URL ||
      env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") !== "https://xwho.org") {
    throw new Error("Unexpected XWho production target. No schema changes made.");
  }

  try {
    const db = neon(env.DATABASE_URL);
    const [result] = await db.query(`SELECT
      to_regclass('xwho.claims') IS NOT NULL AND to_regclass('xwho.questions') IS NOT NULL
      AND to_regclass('xwho.answers') IS NOT NULL AS onsite`);
    if (!result?.onsite) throw new Error("Missing prerequisite");
    const script = readFileSync(new URL("../db/002-agent-questions.sql", import.meta.url), "utf8");
    const statements = script.replace(/^--.*$/gm, "").split(";").map(s => s.trim()).filter(Boolean);
    if (statements.length !== 5 || statements.some(s => !/^CREATE (TABLE|INDEX) IF NOT EXISTS (xwho\.)?agent_/.test(s))) {
      throw new Error("Unexpected statements");
    }
    const verify = `SELECT p.enabled, g.owner_id, g.access_hash, r.draft, r.question_id, r.shared_at
      FROM xwho.agent_requests r JOIN xwho.agent_grants g ON g.id=r.grant_id
      JOIN xwho.agent_preferences p ON p.expert_id=r.expert_id LIMIT 0`;
    await db.transaction([...statements, verify].map(sql => db.query(sql)));
    console.log("XWho agent schema 002 verified.");
  } catch {
    throw new Error("XWho agent schema 002 unavailable. Check the target and schema before deploying.");
  }
}
