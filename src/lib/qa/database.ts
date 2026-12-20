import { neon } from "@neondatabase/serverless";
import { ChangeError } from "../identity";

export type Query = (sql: string, params: unknown[]) => Promise<unknown[]>;
export const configured = () => Boolean(process.env.DATABASE_URL?.trim());
export const query: Query = async (statement, params) => {
  const url = process.env.DATABASE_URL;
  if (!url?.trim()) throw new ChangeError(503, "站内问答暂未开放。");
  const db = neon(url, { fetchOptions: { cache: "no-store", signal: AbortSignal.timeout(8000) } });
  return db.query(statement, params);
};
