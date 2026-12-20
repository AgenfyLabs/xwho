import { z } from "zod";
import { readDataset, publicCreators } from "../data";
import { ChangeError, type Identity } from "../identity";
import type { Creator } from "../schema";
import { configured, query, type Query } from "./database";
import { answerInput, askInput, claimInput, pageSize, type PublicClaims, type Question } from "./shared";

const unavailable = () => new ChangeError(404, "问题不存在或当前账号无法查看。");
const accountChanged = () => new ChangeError(403, "当前登录账号与操作账号不一致，请刷新页面。");
const iso = z.coerce.date().transform(value => value.toISOString());
const thread = z.object({
  id: z.uuid(), expertId: z.string(), agent: z.string().nullable(),
  agentActive: z.boolean(), receipt: z.uuid().nullable(), askerHandle: z.string(), question: z.string(),
  createdAt: iso, answer: z.string().nullable(), answeredAt: iso.nullable(),
});
const joins = `FROM xwho.questions q LEFT JOIN xwho.answers a ON q.id=a.question_id
  LEFT JOIN xwho.agent_requests r ON r.question_id=q.id LEFT JOIN xwho.agent_grants g ON g.id=r.grant_id`;
const fields = `q.id, q.expert_id AS "expertId", q.asker_handle AS "askerHandle",
  g.client_label AS agent, (g.id IS NOT NULL AND NOT g.revoked AND g.expires_at > now()) AS "agentActive",
  CASE WHEN q.asker_id=$1 AND NOT g.revoked AND g.expires_at > now() THEN r.id END AS receipt,
  q.question_text AS question, q.created_at AS "createdAt",
  a.answer_text AS answer, a.answered_at AS "answeredAt"`;

export function qaStore(creators: Creator[] = readDataset().creators, run: Query = query) {
  const visible = new Set(creators.filter(c => c.claim_status !== "hidden").map(c => c.x_user_id));
  const hidden = creators.filter(c => c.claim_status === "hidden").map(c => c.x_user_id);
  const allowed = (id: string) => !hidden.includes(id);
  const read = async (sql: string, params: unknown[]) => {
    try { return await run(sql, params); }
    catch { throw new ChangeError(503, "暂时无法连接站内问答，请稍后重试。"); }
  };

  return {
    async claims(): Promise<PublicClaims> {
      const rows = await read("SELECT expert_id, accepting FROM xwho.claims", []);
      const claims = z.array(z.object({ expert_id: z.string(), accepting: z.boolean() })).parse(rows);
      return Object.fromEntries(claims.filter(c => visible.has(c.expert_id)).map(c => [c.expert_id, c.accepting]));
    },

    async claim(owner: Identity, input: z.infer<typeof claimInput>) {
      const { expertId, action } = input;
      if (expertId !== owner.id) throw accountChanged();
      if (!visible.has(expertId)) throw new ChangeError(404, "当前账号没有可认领的公开名片。");
      if (action === "claim") {
        // A delayed retry must never undo a later pause.
        await read("INSERT INTO xwho.claims(expert_id) VALUES ($1) ON CONFLICT DO NOTHING", [owner.id]);
      } else {
        const rows = await read("UPDATE xwho.claims SET accepting=$2 WHERE expert_id=$1 RETURNING expert_id",
          [owner.id, action === "resume"]);
        if (!rows.length) throw new ChangeError(409, "请先认领名片。");
      }
    },

    async ask(owner: Identity, input: z.infer<typeof askInput>) {
      if (input.accountId !== owner.id) throw accountChanged();
      if (!allowed(owner.id) || !visible.has(input.expertId)) throw unavailable();
      if (input.expertId === owner.id) throw new ChangeError(400, "不能向自己提问。");
      // Lock the claim through the insert. Replaying an identical request returns the original receipt.
      const rows = await read(`
        INSERT INTO xwho.questions AS q (asker_id, asker_handle, expert_id, question_text, request_id)
        SELECT $1, $2, c.expert_id, $4, $5 FROM xwho.claims c
        WHERE c.expert_id=$3 AND c.accepting FOR SHARE
        ON CONFLICT (asker_id, request_id) DO UPDATE SET request_id=excluded.request_id
        WHERE q.expert_id=excluded.expert_id AND q.question_text=excluded.question_text
        RETURNING id`, [owner.id, owner.username, input.expertId, input.text, input.requestId]);
      if (!rows.length) throw new ChangeError(409, "对方暂不接收提问，或该请求已经提交。请先查看我的问答。");
      return z.object({ id: z.uuid() }).parse(rows[0]);
    },

    async answer(owner: Identity, id: string, input: z.infer<typeof answerInput>) {
      if (input.accountId !== owner.id) throw accountChanged();
      if (!visible.has(owner.id) || !z.uuid().safeParse(id).success) throw unavailable();
      // Pausing new requests doesn't invalidate already delivered questions.
      const rows = await read(`
        WITH target AS (
          SELECT id, expert_id FROM xwho.questions
          WHERE id=$1 AND expert_id=$2 AND NOT (asker_id=ANY($4::text[]))
            AND $5::boolean = EXISTS (SELECT 1 FROM xwho.agent_requests r JOIN xwho.agent_grants g ON g.id=r.grant_id
              WHERE r.question_id=$1 AND NOT g.revoked AND g.expires_at>now())
        ), sent AS (
          INSERT INTO xwho.answers(question_id,expert_id,answer_text)
          SELECT id,expert_id,$3 FROM target
          ON CONFLICT (question_id) DO NOTHING RETURNING question_id
        ), shared AS (
          UPDATE xwho.agent_requests r SET shared_at=now() FROM sent
          WHERE $5::boolean AND sent.question_id=r.question_id
        ) SELECT EXISTS(SELECT FROM target) AS permitted, EXISTS(SELECT FROM sent) AS saved`,
        [id, owner.id, input.text, hidden, input.shareWithAgent === true]);
      const row = z.object({ permitted: z.boolean(), saved: z.boolean() }).parse(rows[0]);
      if (!row.permitted) throw unavailable();
      if (!row.saved) throw new ChangeError(409, "该问题已经回答过了，请刷新查看。");
    },

    async inbox(owner: Identity, received: boolean, page: number) {
      if (!allowed(owner.id)) return { items: [], hasMore: false };
      const rows = await read(`
        SELECT ${fields} ${joins}
        WHERE ${received ? "q.expert_id" : "q.asker_id"}=$1 AND q.expert_id=ANY($2::text[])
          AND NOT (q.asker_id=ANY($3::text[]))
        ORDER BY q.created_at DESC, q.id DESC LIMIT $4 OFFSET $5`,
        [owner.id, [...visible], hidden, pageSize + 1, (page - 1) * pageSize]);
      return { items: thread.array().parse(rows.slice(0, pageSize)), hasMore: rows.length > pageSize };
    },

    async detail(owner: Identity, id: string, received: boolean): Promise<Question | null> {
      if (!allowed(owner.id) || !z.uuid().safeParse(id).success) return null;
      const rows = await read(`
        SELECT ${fields} ${joins}
        WHERE q.id=$2 AND ${received ? "q.expert_id" : "q.asker_id"}=$1
          AND q.expert_id=ANY($3::text[]) AND NOT (q.asker_id=ANY($4::text[]))`, [owner.id, id, [...visible], hidden]);
      return rows.length ? thread.parse(rows[0]) : null;
    },
  };
}

// Keep original contact filtering intact, including for newly claimed records.
export async function withClaims(creators: Creator[], acceptingOnly = false) {
  const fallback = acceptingOnly ? [] : creators;
  if (!configured()) return fallback;
  try {
    const claims = await qaStore(creators).claims();
    return publicCreators(creators).filter(c => !acceptingOnly || claims[c.x_user_id]).map(c => Object.hasOwn(claims, c.x_user_id)
      ? { ...c, claim_status: "claimed" as const } : c);
  } catch {
    return fallback;
  }
}
