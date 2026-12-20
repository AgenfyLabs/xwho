import type { NextConfig } from "next";

const searchFiles = [
  "./.xwho-search/creators.json", "./models/bge/*.json",
  "./node_modules/dsh-recall-models/model_merged.onnx",
  "./node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs",
  "./node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
];

const config: NextConfig = {
  agentRules: false,
  serverExternalPackages: ["onnxruntime-web", "@huggingface/tokenizers"],
  outputFileTracingIncludes: {
    "/*": ["./data/**/*.json", "./data/creators/.gitkeep"],
    "/api/recommend": searchFiles,
    "/api/mcp": searchFiles,
  },
  poweredByHeader: false,
};

export default config;
