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
    "/api/mcp/ask": searchFiles,
  },
  poweredByHeader: false,
  async headers() {
    return ["/connect/:path*", "/questions/:path*", "/dashboard", "/q/:path*", "/oauth/:path*"].map(source => ({
      source, headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    }));
  },
};

export default config;
