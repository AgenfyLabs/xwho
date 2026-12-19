import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { publicCreators, readDataset } from "../src/lib/data";
import { documentText, embed, indexPath } from "../src/lib/embeddings";

const creators = publicCreators(readDataset().creators);
const rows: Record<string, string> = {};
console.time("公开档案向量索引");
for (const creator of creators) {
  const vector = await embed(documentText(creator), "profile");
  rows[creator.x_user_id] = Buffer.from(vector.buffer).toString("base64");
}
mkdirSync(dirname(indexPath), { recursive: true });
writeFileSync(indexPath, JSON.stringify(rows));
console.timeEnd("公开档案向量索引");
console.log(`已为 ${creators.length} 位公开创作者建立本地语义索引。`);
