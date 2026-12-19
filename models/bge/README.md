# 中文问题检索模型

[BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5/tree/7999e1d3359715c523056ef9478215996d62a620) 的分词器与配置来自这个固定版本。tokenizer.json 只压缩了 JSON 排版。两份上游文件的 SHA-256 见下表。

| 文件 | SHA-256 |
| --- | --- |
| tokenizer.json | 48cea5d44424912a6fd1ea647bf4fe50b55ab8b1e5879c3275f80e339e8fae26 |
| tokenizer_config.json | e6f3b96db926a37d4039995fbf5ad17de158dfb8f6343d607e4dbaad18d75f5a |

权重使用 npm 锁定的 [dsh-recall-models 0.1.0](https://www.npmjs.com/package/dsh-recall-models/v/0.1.0) 中的 int8 ONNX 版本。model_merged.onnx 的 SHA-256 为 `277740d23747fa6dbe5b3afa74fca21d818fb89556ce5c819ce1d3896e6e4c25`。

模型与分词器归功于 BAAI 和 [FlagEmbedding](https://github.com/FlagOpen/FlagEmbedding/blob/master/LICENSE) 项目。两项分发均标注 MIT 许可，见 [LICENSE](LICENSE)。
