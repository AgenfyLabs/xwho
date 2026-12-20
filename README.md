# XWho · 中文 X 创作者搜索

**AI 解决一半的问题，另一半，得问对人。**

首页默认搜索中文 X 创作者，可切换到[英文库](https://xwho.org/?lang=en)或中英双语搜索。中文赛道与排行榜仅统计中文库。通过公开作品找人，按北京时间查阅有原始出处的每日动态。创作者可从「认领 X 名片」进入本人 X 登录流程。本人可以单独认领名片并接收站内提问。公开资料编辑和入库申请仍由 GitHub 写入模式控制。

首页人数按当前公开档案统计。规格中的 JSON 用于解释结构，测试夹具和隔离验收样本仅用于测试。

## 本地启动

需要 Node.js 22.12+ 和 npm。在项目根目录运行以下命令。

~~~sh
npm ci
npm run validate:data
npm test
npm run build
npm run dev
~~~

浏览 http://localhost:3000 。生产模式执行 npm start。无需 .env 即可查看首页、事件页、工作台和详情路由。空库中任意创作者地址返回 404。导入真实档案后，用 /creator/用户名 查看详情，用户名忽略大小写。

## 页面与数据

| 入口 | 功能 |
| --- | --- |
| / | 按问题推荐、关键词搜索、六个赛道、身份及合作筛选、三种排序、列表与卡片视图，每页 24 人 |
| /creator/[handle] | 作品和出处、粉丝快照、近期事件，以及本人填写的公开留言板 |
| /tracks | 按赛道浏览公开名片 |
| /rankings | 查看按粉丝快照排列的总榜、赛道榜、身份榜和主题榜 |
| /events | 按 UTC+8 日期倒序查看事件，按赛道与类型筛选，按天复制草稿 |
| /dashboard | 登录、认领、暂停或恢复接问，预览公开资料或申请入库 |
| /questions | 我提出的、收到的、刷新和翻页 |
| /questions/new?to=数字ID | 登录后检查草稿和收件人，手动发送 |
| /questions/[id] · /q/[id] | 提问者回看、收件人回答，分别核验登录身份 |

首页按 `/` 聚焦搜索框。输入具体问题后提交，系统从公开档案中最多推荐 5 人，展示匹配到的资料和相关作品。可以按赛道、身份、合作状态或核验级别缩小范围。名片上的「向他/她提问」打开可编辑的草稿，推荐结果会带入问题原文。对方已开放接问时，默认选择「站内私密提问」。也可选择「在 X 公开提问」。只有点击「去 X 编辑」才会把 @用户名和草稿带到 X，由提问者在 X 确认发布。本站不会代发，也不承诺回复。

在「按名字、作品或 X 链接搜索」模式下，可实时搜索名字、@用户名、标签和作品标题。X 主页或带用户名的帖子链接会按用户名精确匹配公开档案，无需访问 X。关键词、筛选条件、页码和视图保存在网址中。问题推荐的正文只在当前页面使用，刷新后不会恢复。

### 站内问答

- 创作者在 `/dashboard` 用 X 只读登录。服务端精确比较数字字符串 ID，只有已收录且公开的名片才可由本人点「认领并接收站内提问」。暂停后仍可回复旧问题。公开合作资料和接问状态相互独立。
- 提问者只需 X 登录。筛选「可站内提问」或在推荐结果中选择接问者。登录跳转前仅将未发送的草稿暂存于当前标签页的 sessionStorage，有效期 10 分钟，读回或退出时清除。回跳网址不含问题正文。确认发送后在「我的问答」查看进展。
- 站内提问免费，问题最多 240 字符，回答最多 5000 字符。每个问题只可回答一次。双方分别从「我提出的」和「收到的」打开详情。普通站内问答正文仅供这两个账号在站内查看，隐藏后不展示。不会自动转发、通知、结算、写入 Git、进入搜索索引或用作 MCP 回答。
- 在已获授权的独立 Neon Postgres 库执行一次 [db/001-questions.sql](db/001-questions.sql)，连接 XWho Production 并配置敏感变量 `DATABASE_URL`。表名为 `xwho.claims`、`xwho.questions`、`xwho.answers`。默认构建不执行迁移。开发与预览环境不连接生产库，未配置时保留搜索和手动 X 草稿。
- `GET /api/qa/status` 提供公开名片接问状态及当前登录者自己的 ID。写入仅接受同源 JSON 和有效签名会话。认领使用 `POST /api/qa/claim`，提问使用 `POST /api/questions`，回答使用 `POST /api/questions/[id]/answer`。同一提问者对相同请求 ID 的原样重试不会重复投递。详情与列表由服务端按当前会话读取。
- `npm test -- tests/qa.test.ts` 用内存中的 PGlite 执行真实表结构与参数化 SQL，覆盖双方身份隔离、暂停、隐藏、重复投递、并发回答和回跳。请勿用生产账号或真实名片填充测试数据。

### 推荐服务

`npm run dev` 与 `npm run build` 先在服务器上为公开名片建立本地语义索引。开发期间更新档案后，重启开发服务即可重新生成。索引保存在已忽略的 `.xwho-search/`。仓库中保留[模型出处和分词器](models/bge/README.md)，权重由锁定的 npm 包提供。推理使用 Node 上的 ONNX Runtime Web 和单线程 WASM，无需额外密钥。问题与档案的语义相似度、作品及标签中实际出现的词和核验级别共同决定排序。

自定义问题由 `POST /api/recommend` 接收，正文为 JSON，`question` 限 1 到 240 字符，可附 `lang`、`vertical`、`role`、`cooperation`、`open`、`accepting` 和 `deep`。只允许固定样例使用 GET，例如 `/api/recommend?example=desktop`、`?example=mcp`、`?example=licence`。推荐请求不会转发给第三方模型，响应禁止缓存。线上使用生产构建时应验证示例能返回带匹配依据的作品。

### 从 AI 对话向真人提问

Claude 和 Grok 支持远程 MCP 的版本可以按 [接入指南](https://xwho.org/developers) 添加 `https://xwho.org/api/mcp/ask`。使用 OAuth 自动注册（DCR）与 PKCE S256，用户在 XWho 授权。若 Grok 要求手动配置，使用公开 ID `xwho-grok`、空密钥和 PKCE S256。支持的回调见 `src/lib/agent/oauth.ts`。消费端实际能否接入取决于工作区权限、回调和当前客户端，协议测试不能替代实际登录验收。无需给 AI 提供 X Cookie、令牌或私密资料。

1. 创作者在「我的名片」认领并接收站内提问后，单独开启 AI 接问。默认关闭。暂停站内接问同时暂停 AI 新问题。
2. `xwho_search_experts` 默认只搜索愿意接问的人。可传 `accepting_only: false` 查阅所有公开作品。以 `accepts_async_questions` 确认接问状态。检索没有结果时应明确告知。
3. 用户选定一人后，`xwho_ask_experts` 接收原始字符串 `expert_id` 和脱敏的 `question`，返回 `question_id` 及确认链接。在 XWho 核对对象与原文，30 分钟内确认才会送到收件箱。取消、投递后清空草稿，超时草稿失效，同一连接下次准备问题时清理过期正文。相同连接、对象、内容重试复用回执。
4. 创作者在收到的提问里看到来源，明确同意回传并提交后，提问者回到原对话询问进展。客户端用原回执调用 `xwho_check_answer`，区分 `awaiting_confirmation`、`waiting_for_answer`、`answered`、`expired`、`cancelled`。可在站内提问详情复制查询语句。回执不授予读取权限，其他连接和普通站内问答互相隔离。
5. 访问令牌有效 1 小时，刷新令牌轮换，授权最长 30 天。在「我的名片」断开后原连接失效，后续回答只留在站内。无法撤回已传至 AI 的内容。没有自动推送、代发、支付或公开答案。

依赖现有问答库和 [db/002-agent-questions.sql](db/002-agent-questions.sql) 中的三张独立表。只在单独授权的 XWho 数据库初始化。普通开发和预览不连接生产库。只有单独授权的生产合并可在提交正文中指定独立标记行 `[xwho-17-init-agent-tables]`。构建成功后，`scripts/setup-agent-qa.mjs` 核对项目、分支、域名和现有表，事务内创建三表和两个索引并核对列，失败会终止部署。常规提交无此标记，不触发建表。测试运行 `npm test -- tests/qa.test.ts tests/agent.test.ts`，使用隔离的 PGlite、签名测试身份和官方 MCP 客户端。Claude 与 Grok 的回调样例用于测试协议和授权隔离，实际验收需分别在客户端使用专门获准的测试账号。

### 只读 MCP 搜索

[接入指南](https://xwho.org/developers)与[中英文 Skill](skills/xwho-ask-human/SKILL.md)介绍如何使用 `https://xwho.org/api/mcp`。使用官方 SDK 的无会话 Streamable HTTP，在客户端通过 POST 初始化并调用。GET 与 DELETE 返回 405。此端点公开读取现有名片，无需 API Key。没有写入工具、付费、代发或后台通知。

唯一工具 `xwho_search_experts` 接受 `question`、可选的 `vertical`、`lang`（默认 `all`，可选 `zh`、`en`）和 `limit`（1–5，默认 5）。网站默认中文。两端共用相同的语义索引和证据筛选。公开档案未覆盖指定牌照、地区等条件时可以返回空结果。泛主页和导航链接不计作推荐作品。结果中的 `coverage` 衡量公开资料的相关性，不能证明从业资质或回答意愿。

只提交可公开的问题。工具返回的 `x_draft_url` 带有问题和 @账号，用户自行选择打开与发布。客户端不得自动抓取或预览草稿链接。工具不返回联系方式、留言板、金句全文或内部来源。隐藏档案在匹配前排除。此端点只读，`accepts_async_questions` 表示是否接受 Agent 发单，目前为 false。站内接问不等于允许 Agent 代发。

仅有邀请、返佣、注册或交易所链接不构成拒收理由。须核实个人原创实绩和活跃度。未认领档案的公开字段不得展示这类链接、联系方式或引流文案。仍排除以带单、喊单为主的账号、空投羊毛、灰产代充、命理擦边、纯搬运营销、互关抽奖、交易所或品牌官方号、媒体机构号、聚合账号和超过 12 个月停更的账号。

正式档案放在 data/creators/<x_user_id>.json，事件放在 data/milestones.json。src/lib/schema.ts 是数据口径的实现，字段示例见 XWho-Codex-Spec.md。未知粉丝快照、金句、最近发帖时间可以为空。深度核验至少需要一项核验作品。接口核验允许作品数组为空。

## 批量导入

~~~sh
npx tsx scripts/import-pool.ts --input /path/to/verified-pool.json
npm run import:pool -- --input /path/to/verified-directory --tier api-verified
~~~

输入可为 JSON 数组、带 creators 数组的对象，或每个 JSON 文件一人的目录。--tier 仅补全缺省层级。脚本按永久数字 ID 合并，跨 ID 的大小写同名会使整批失败。新档案只能以未认领、空留言板状态入库。已有认领或隐藏状态以及本人留言板均保留。同一 ID 的低层级来源只能给深度档案补缺最近发帖时间和来源。重复导入相同数据不会改写文件。

脚本先在内存完成全库校验，再暂存变更、逐文件原子替换，最后重读全库并输出六赛道的公开人数。普通写入失败会回滚本次已替换的文件。并发导入由 data/.xwho-import.lock 互斥。若进程意外退出，先核实锁内 PID 已结束，再清理遗留锁并重跑同一批数据。

## IndexNow

部署完成后，把站点地图中的网址提交给 IndexNow，供 Bing、Yandex、Seznam 和 Naver 接收。`npm run indexnow` 不参与 `npm run build`，CI 也不会执行它。

密钥文件是 `public/abfac3ea7702718243dbe54c6f4d3751.txt`，正文只有密钥本身。线上地址为 `https://xwho.org/abfac3ea7702718243dbe54c6f4d3751.txt`。这是公开校验文件，不是访问凭据。

~~~sh
npm run indexnow -- --dry-run
npm run indexnow
npm run indexnow -- --sitemap https://xwho.org/sitemap.xml
~~~

默认读取 `https://xwho.org/sitemap.xml`。`--sitemap` 可改为其他 http(s) 地址或本地 XML 文件。脚本按最多 10000 条一批，向 `https://api.indexnow.org/indexnow` 提交 JSON，字段为 `host`（`xwho.org`）、`key`、`keyLocation` 和 `urlList`。先确认密钥文件已能从公网打开，再执行不带 `--dry-run` 的命令。HTTP 200 或 202 表示该批已被接受。

## 环境变量

从 .env.example 复制为 .env.local 后按需配置。所有密钥只在服务端使用。

| 名称 | 用途 |
| --- | --- |
| NEXT_PUBLIC_APP_URL | 对外 origin，默认 http://localhost:3000，生产使用 HTTPS |
| X_CLIENT_ID | X OAuth 客户端 ID |
| X_CLIENT_SECRET | 机密客户端的 secret，公开 PKCE 客户端可留空 |
| SESSION_SECRET | 至少 32 字节随机密钥，签名登录流程与会话 Cookie |
| GITHUB_TOKEN | 仅向目标仓库写内容和开 PR 的服务端凭据 |
| GITHUB_REPO_OWNER / GITHUB_REPO_NAME | 默认 AgenfyLabs / xwho |
| GITHUB_BASE_BRANCH | 默认 main |
| GITHUB_WRITE_MODE | 默认 preview。有令牌且显式设为 pr 或 direct 时才允许写入，direct 仅对已有档案生效 |

在 X 开发者控制台登记与 NEXT_PUBLIC_APP_URL 完全一致的 /api/auth/x/callback 回调。登录仅请求 `users.read` 和 `tweet.read`。回调调用 `GET /2/users/me`，用本人的数字 ID、用户名和显示名识别身份，并从 `description`、`protected`、`pinned_tweet_id` 生成申请建议。[X 官方身份接口](https://docs.x.com/x-api/users/get-my-user)

流程使用 PKCE S256 和随机 state，流程 Cookie 有效期为 10 分钟。服务器将身份与筛选后的申请建议写入 7 天的 HMAC 签名会话。Cookie 使用 HttpOnly、SameSite=Lax，HTTPS 附加 Secure。

登录后点「从 X 导入草稿」，可带入适合公开的简介、明确的赛道和本人公开置顶帖。本人可改写简介、移除置顶帖或换成自己的作品。当前标签页为每个账号单独暂存草稿，刷新和再次导入会保留手动修改与删除。退出登录会清理该账号的草稿。

点「预览草稿」可核对即将公开的账号和资料。修改任一字段后需重新预览。开启写入时，只有本人再点「确认公开提交」才会创建或复用审核 PR。登录、授权回跳、导入、编辑与预览均不会访问 GitHub 写入接口。

生产验收期间设置 `GITHUB_WRITE_MODE=preview`。即使有令牌，申请和已有名片修改也只返回预览。缺少 X 配置时，访客仍可试写并预览。

## 贡献、审核与生效时间

- 巡检按工作日轮换，每日约 100 人。按数字 ID 识别改名，检查停更、锁推、封禁与注销。仅使用 X 官方接口或人工核实的公开原始来源。
- 今日大事件单独开 PR，汇总近 24 小时真实动态，目标 5–8 条，每条均附出处。站长按天复制草稿并人工审阅发布。
- 开放写入后，入库申请一律走 PR。data/applications/<id>.json 是待审核材料，网站不读取该目录。维护者核实公开作品、语言、活跃度、数字及反营销红线后，在该 PR 内以 data/creators/<id>.json 替换申请。核实层级和数值后再合并。
- 认领与隐藏根据 OAuth 数字 ID 定位。编辑不得代留联系方式。本人公开的联系方式会进入公开 Git 仓库及历史，请在提交前留意公开范围。隐藏生效后，该 ID 会从网站全部公开入口移除，文件保留用于巡检去重。
- PR 模式在合并并部署后对访客生效，direct 模式在提交并部署后生效。服务器从目标分支读取当前档案，按文件 SHA 防止覆盖并发修改。GitHub Actions 在每次 push 和 PR 上校验数据、执行测试并构建生产版本。
