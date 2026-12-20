import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Tokenizer } from "@huggingface/tokenizers";
import { env, InferenceSession, Tensor } from "onnxruntime-web";
import { roleNames, verticalNames, type Creator } from "./schema";

export const dimension = 512;
export const indexPath = join(process.cwd(), ".xwho-search", "creators.json");

// Older imports sometimes recorded a website or link directory as a work.
// These URLs are useful for discovery, but do not establish subject expertise.
export function isEvidence(work: Creator["verified_works"][number]) {
  return !/本人 X 资料中公开的外链|公开身份页|链接聚合页|^可打开的产品站|^X 简介所挂站点/.test(work.description);
}

export function profileSummary(c: Creator) {
  return c.summary.split("本人 X 简介要点：").at(-1) ?? c.summary;
}

export function documentText(c: Creator) {
  const expertise = [verticalNames[c.vertical], ...c.sub_tags, ...c.role_tags.map(t => roleNames[t])];
  const work = c.verified_works.filter(isEvidence).map(w => w.title).join("，");
  return [expertise.join("，"), work, profileSummary(c)].filter(Boolean).join("。");
}

let model: Promise<InferenceSession> | undefined;
let tokenizer: Tokenizer | undefined;
function load() {
  env.wasm.numThreads = 1;
  const json = (name: string) => JSON.parse(readFileSync(join(process.cwd(), "models/bge", name), "utf8"));
  tokenizer = new Tokenizer(json("tokenizer.json"), json("tokenizer_config.json"));
  const weights = readFileSync(join(process.cwd(), "node_modules/dsh-recall-models/model_merged.onnx"));
  return InferenceSession.create(weights, { executionProviders: ["wasm"] }).catch(error => {
    model = undefined;
    throw error;
  });
}

// The published BGE instructions apply to questions only. Never send text to a model provider.
export async function embed(text: string, kind: "question" | "profile") {
  const session = await (model ??= load());
  const prefix = kind === "question" ? "为这个句子生成表示以用于检索相关文章：" : "";
  const tokens = tokenizer!.encode(prefix + text.normalize("NFKC").toLowerCase()).ids;
  const ids = tokens.length > 256 ? [...tokens.slice(0, 255), tokens[tokens.length - 1]] : tokens;
  const shape = [1, ids.length];
  const result = await session.run({
    input_ids: new Tensor("int64", BigInt64Array.from(ids, BigInt), shape),
    attention_mask: new Tensor("int64", new BigInt64Array(ids.length).fill(1n), shape),
    token_type_ids: new Tensor("int64", new BigInt64Array(ids.length), shape),
  }, ["last_hidden_state"]);
  const values = result.last_hidden_state.data as Float32Array;
  const cls = values.slice(0, dimension);
  const norm = Math.hypot(...cls);
  if (cls.length !== dimension || !(norm > 0)) throw new Error("无效的语义向量");
  return cls.map(x => x / norm);
}
