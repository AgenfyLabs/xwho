import { z } from "zod";
import { query } from "../qa/database";
import { hash, opaque, scope, accessTTL, type Consent } from "./oauth";
import { readDataset } from "../data";

const grant = z.object({ id: z.uuid(), owner: z.string(), label: z.string() });
export type Grant = z.infer<typeof grant>;
export const visibleOwner = (id: string) => !readDataset().creators.some(c => c.x_user_id === id && c.claim_status === "hidden");

export async function approve(owner: string, data: Consent) {
  if (!visibleOwner(owner)) return null;
  const code = opaque();
  const rows = await query(`INSERT INTO xwho.agent_grants
    (id,owner_id,client_id,client_label,redirect_uri,challenge,code_hash)
    VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING RETURNING id`,
    [data.id, owner, data.clientId, data.label, data.redirect, data.challenge, hash(code)]);
  return rows.length === 1 ? code : null;
}

export async function issue(clientId: string, data: URLSearchParams) {
  const refresh = data.get("grant_type") === "refresh_token";
  const credential = data.get(refresh ? "refresh_token" : "code") ?? "";
  const verifier = data.get("code_verifier") ?? "";
  if (!/^[\w-]{43}$/.test(credential) || (!refresh && (data.get("grant_type") !== "authorization_code" ||
      !/^[a-zA-Z0-9._~-]{43,128}$/.test(verifier)))) return null;
  const access = opaque(), next = opaque();
  const condition = refresh ? "refresh_hash=$4" :
    "code_hash=$4 AND redirect_uri=$5 AND challenge=$6 AND created_at > now() - interval '2 minutes'";
  const rows = await query(`UPDATE xwho.agent_grants SET code_hash=NULL, access_hash=$1, refresh_hash=$2,
      access_expires=now() + interval '1 hour'
    WHERE client_id=$3 AND NOT revoked AND expires_at > now() AND ${condition} RETURNING id`,
    [hash(access), hash(next), clientId, hash(credential), ...(refresh ? [] : [data.get("redirect_uri"), hash(verifier)])]);
  if (rows.length !== 1) return null;
  return { access_token: access, token_type: "Bearer", refresh_token: next, scope, expires_in: accessTTL };
}

export async function bearer(request: Request): Promise<Grant | null> {
  const token = request.headers.get("authorization")?.match(/^Bearer ([\w-]{43})$/i)?.[1];
  if (!token) return null;
  const rows = await query(`SELECT id, owner_id AS owner, client_label AS label FROM xwho.agent_grants
    WHERE access_hash=$1 AND NOT revoked AND access_expires > now() AND expires_at > now()`, [hash(token)]);
  if (!rows.length) return null;
  const value = grant.parse(rows[0]);
  return visibleOwner(value.owner) ? value : null;
}

const revokeSql = "UPDATE xwho.agent_grants SET revoked=true, access_hash=NULL, refresh_hash=NULL, code_hash=NULL";
export async function revokeToken(client: string, token: string) {
  await query(revokeSql + " WHERE client_id=$1 AND (access_hash=$2 OR refresh_hash=$2)", [client, hash(token)]);
}
export async function revokeGrant(owner: string, id: string) {
  const rows = await query(revokeSql + " WHERE id=$1 AND owner_id=$2 RETURNING id", [id, owner]);
  return rows.length > 0;
}
export async function grants(owner: string) {
  const rows = await query(`SELECT id, client_label AS label, created_at AS created FROM xwho.agent_grants
    WHERE owner_id=$1 AND NOT revoked AND expires_at > now() AND access_hash IS NOT NULL ORDER BY created_at DESC`, [owner]);
  return z.array(z.object({ id: z.uuid(), label: z.string(), created: z.coerce.date().transform(v => v.toISOString()) })).parse(rows);
}
