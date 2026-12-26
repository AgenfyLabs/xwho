import type { Creator } from "../schema";
import type { DirectoryResult } from "../data";
import { i18n, type Locale } from "./shared";

// Server-side translations of reviewed editorial copy. A source edit invalidates its translation.
const copy: Record<string, string> = {
  "用 Claude 做周末项目，把美国公开数据变成可以玩的地图，也试着从 Hacker News 的讨论中筛选视频。": "Builds weekend projects with Claude, from a playable map based on US public data to a video discovery tool that draws on Hacker News discussions.",
  "用美国公开数据做游戏地图": "A playable map built from US public data",
  "演示如何让 Claude 把美国政府发布的数据放进一张策略游戏地图。": "Demonstrates how Claude turned data from US government sources into a map for a strategy game.",
  "HackerTube 的视频筛选方法": "How HackerTube picks videos",
  "让 Claude 从 Hacker News 评论里找出读者反复推荐的视频，试验另一种选片方式。": "Uses Claude to surface videos that readers recommend repeatedly in Hacker News comments.",
  "独立开发 Photo AI 和 Interior AI。他给自己定下每月发布一个项目的目标，并记录了为什么收尾往往比开工更难。": "The indie developer behind Photo AI and Interior AI. He set himself a monthly shipping goal and wrote about why finishing can be harder than starting.",
  "一年做十二个项目的计划": "A plan to launch twelve startups in a year",
  "从自己的拖延经历谈起，解释如何用固定的发布日克服完美主义和对失败的担心。": "Describes how a monthly deadline could help him overcome perfectionism and the fear of launching a product.",
  "创建了 Datasette，参与创建 Django。他用录屏讲解如何给数据工具开发插件并发布给其他人使用。": "Created Datasette and co-created Django. His screencasts show developers how to extend a data tool and share the resulting plugins.",
  "从编写到发布一个 Datasette 插件": "Building and publishing a Datasette plugin",
  "通过录屏演示插件的开发过程，讲解如何把写好的扩展发布出去。": "A screencast that walks through writing a plugin for Datasette and releasing it for others to install.",
  "机器学习研究工程师。他在书里拆解大模型的训练过程，并公开了读者可以运行的 PyTorch 代码。": "A machine learning research engineer who teaches language model training with a book and runnable PyTorch examples.",
  "从零构建大语言模型的配套代码": "Code for Build a Large Language Model (From Scratch)",
  "按章节提供代码，带读者实现一个小型 GPT 类模型，完成预训练和微调。": "The chapter examples take readers through implementing, pretraining and fine-tuning a small GPT-style model.",
  "创建了 Keras 和 ARC-AGI，参与创办 Ndea。他也通过 Python 示例教授深度学习。": "Created Keras and ARC-AGI and co-founded Ndea. He also teaches deep learning using Python examples.",
  "《Python 深度学习》第三版在线版": "Deep Learning with Python, third edition",
  "作者在原帖中发布了第三版的在线阅读入口，读者可以免费阅读全文。": "The author announced the free online edition and linked to the full text of the third edition.",
  "担任 Vercel 首席执行官，分享从代码构建完成到访客能打开网页之间的工程细节。": "The CEO of Vercel writes about what happens after a build finishes and before a visitor can load the site.",
  "Vercel 如何衡量部署等待时间": "How Vercel measures deployment latency",
  "拆解构建结束后的部署流程，说明团队用哪个时间段衡量新版本上线的速度。": "Breaks down the steps after a build and explains which interval the team measures to track how quickly a release goes live.",
  "参与 AI Engineer 开发者社区，写作讨论程序员如何公开分享学习过程、积累长期反馈。": "Works with the AI Engineer community and writes about how developers can share what they learn and get feedback over time.",
  "如何公开记录自己的学习过程": "Learn in Public",
  "建议开发者把学习笔记和解决问题的过程写给别人看，在交流中发现自己理解的盲点。": "Encourages developers to share notes and explain how they solve problems so others can help them spot gaps in their understanding.",
  "沃顿商学院教授，研究人工智能。他给不同模型布置同一个任务，公开对照它们做出来的东西。": "A Wharton professor studying AI. He gives several models the same task and shares the results side by side.",
  "用 AI 重建翁贝托·埃科的藏书室": "Reconstructing Umberto Eco’s library with AI",
  "用照片、视频和历史资料让 Fable 和 Opus 分别生成可以漫游的三维藏书室，并展示两个版本。": "Compares two walkable 3D reconstructions that Fable and Opus produced from photos, video and historical records.",
  "在英伟达联合带领 GEAR 团队，研究人形机器人如何把训练中学到的技能用到新场景。": "Co-leads NVIDIA’s GEAR team and studies how humanoid robots can transfer learned skills to new settings.",
  "从长期目标看机器人研究": "Robotics: Endgame",
  "在红杉 AI Ascent 的演讲中，接着上一年的讨论，介绍他对机器人研究方向的判断。": "In a talk at Sequoia’s AI Ascent, Fan revisits the previous year’s discussion and maps out where he thinks robotics research is headed.",
  "在英伟达 GEAR 团队开发人形机器人，关注怎样让机器人在没有预先编排动作的情况下自主完成任务。": "Builds humanoid robots at NVIDIA GEAR, focusing on tasks that require autonomous movement beyond choreographed demonstrations.",
  "SuperSONIC 人形机器人演示": "A demonstration of SuperSONIC for humanoids",
  "在视频和串帖里介绍团队如何让人形机器人走出预先排练好的实验室场景。": "A video and thread introducing the team’s work on getting humanoids to operate outside rehearsed lab scenarios.",
  "在得克萨斯大学奥斯汀分校任教，联合带领英伟达 GEAR 团队，研究人形机器人的移动与操作。": "Teaches at UT Austin and co-leads NVIDIA GEAR, where he studies locomotion and object manipulation in humanoid robots.",
  "用同一套控制策略开柜、取物、上楼": "A single policy for opening cabinets, picking up objects and climbing stairs",
  "介绍团队开发的 SuperSONIC 全身控制器，展示机器人如何边走边搬运物品。": "Shows the team’s SuperSONIC whole-body controller coordinating walking and manipulation as a robot carries an object upstairs.",
  "独立开发 TrustMRR 等产品。他用平台上的创业项目数据，分析订阅软件的客户流失和增长情况。": "An indie founder behind TrustMRR. He uses startup data from the platform to study customer churn and growth in subscription software.",
  "从 TrustMRR 数据看 SaaS 的客户流失": "What TrustMRR data shows about SaaS churn",
  "选取同一批创业项目比较不同月份的流失率，再看新加入平台的项目后续增长如何。": "Compares monthly churn for the same group of startups, then looks at growth in the months after companies joined the platform.",
  "开发了 TypingMind 和 DevUtils，记录自己从受雇的软件工程师转向独立开发的经历。": "Built TypingMind and DevUtils and documented his move from a salaried engineering job to independent software development.",
  "从辞职到做出 TypingMind": "From leaving a software job to building TypingMind",
  "复盘独立开发初期的产品选择，记录怎样试做 TypingMind 原型，以及为什么要为已有产品寻找新的收入来源。": "Recounts how he chose projects, prototyped TypingMind and managed the risks of relying on one product for income.",
  "开发图像与视频自动化工具 Bannerbear，也为浏览器做了一组文件脱敏工具。": "Builds the image and video automation tool Bannerbear and a set of browser-based redaction tools.",
  "在浏览器里遮盖文件中的敏感内容": "Redacting sensitive information in the browser",
  "在发布视频中演示如何模糊人脸、遮盖 PDF 内容，并把聊天记录中的个人信息匿名化。": "A short demo of blurring faces, redacting parts of a PDF and anonymizing information in chat logs.",
  "创办 AI 摄影产品 HeadshotPro，分享产品发布早期和竞品加入后投放搜索广告的经验。": "Founded the AI photography company HeadshotPro and writes about how search advertising changed as competitors entered the market.",
  "HeadshotPro 的搜索广告复盘": "How competition changed HeadshotPro’s ad costs",
  "他回顾了早期购买搜索流量的经历，解释同行竞价怎样影响点击成本和利润。": "Compares his early Google Ads campaigns with later bidding wars and describes the impact on cost per click and profit margins.",
  "创办播客检索平台 Podscan，公开记录如何处理大量音频，并跟踪每笔转录费用能换来多少文本。": "Founded the podcast intelligence platform Podscan. He writes about processing large audio volumes and measuring how many words each dollar of transcription buys.",
  "Podscan 如何控制播客转录开销": "How Podscan manages podcast transcription costs",
  "从本地运行 Whisper 到租用 GPU 服务器，比较不同硬件的转录速度和单位成本。": "Traces the move from running Whisper locally to renting GPU servers, comparing transcription speed and cost across hardware.",
  "和团队一起开发 Revid、Outrank 等产品，写过卖掉上一批产品后重新做软件的经历。": "Builds products including Revid and Outrank with a team. He writes about starting again after selling previous software businesses.",
  "卖掉 Tweet Hunter 和 Taplio 之后": "After selling Tweet Hunter and Taplio",
  "回顾重新发布新产品时的心理压力，以及在早期版本有缺陷、一些尝试失败后如何继续迭代。": "Recounts the pressure of launching again and how he kept shipping after buggy early versions and failed experiments.",
  "开发情侣应用 Lovelee，尝试把需要两个人一起参与的小游戏放进日常互动里。": "Builds the couples app Lovelee and experiments with small games that need both partners to take part.",
  "让情侣共同推进的模拟经营小游戏": "A tycoon game that takes two to play",
  "解释自己在应用内加入的双人进度机制，分享用户对这个小功能的反馈。": "Explains why advancing in the mini-game requires both partners and shares a player’s reaction to the feature.",
  "参与开发广告管理工具 AdKit，记录客户在连接广告平台和首次配置时遇到的问题。": "Works on AdKit, an ad management tool, and documents problems customers encounter during setup.",
  "一次 Google Ads 配置辅导的复盘": "Helping a customer set up Google Ads in AdKit",
  "讲述他怎样通过通话帮客户完成初始配置，以及这次直接支持对客户试用意愿的影响。": "Describes a call with a customer struggling with Google Ads setup and the customer’s response to hands-on support.",
  "联合创办 Sakana AI 并担任首席执行官，分享自动化科研和日语语音合成实验。": "Co-founded Sakana AI and serves as its CEO. He writes about automated research and Japanese speech synthesis.",
  "The AI Scientist 研究的起点": "The question behind The AI Scientist",
  "介绍团队为什么要测试基础模型能否完成整个科研流程，并回顾研究成果在《自然》发表的经历。": "Explains why the team tested whether foundation models could carry out an entire research project and reflects on publication in Nature.",
  "在 Anthropic 做 Claude Code。他写文章讨论工程师把任务交给智能体后如何判断结果是否可靠。": "Works on Claude Code at Anthropic and writes about how engineers can judge the quality of work they delegate to agents.",
  "当智能体动手时，怎样保持独立判断": "Critical thinking when agents do the work",
  "讨论面对智能体给出的答案，怎样保持好奇、提出质疑，再形成自己的判断。": "Looks at how to question an agent’s output, consider different views and reach an independent judgment.",
  "负责开源编程工具 T3 Code，分享如何在同一应用中使用不同的编程智能体。": "Leads T3 Code, an open-source app for working with different coding agents.",
  "T3 Code 0.1.18 版本说明": "T3 Code 0.1.18 release notes",
  "介绍该版本针对 Claude 内存占用所做的调整，以及重新设计的 Copilot 集成。": "Describes changes to memory use with Claude and a redesign of the Copilot integration.",
  "创办 AMI Labs，在纽约大学任教。参与研究如何让模型从图像本身学习视觉表征。": "Founded AMI Labs and teaches at NYU. His research includes learning visual representations from images without labels.",
  "用 I-JEPA 做图像自监督学习": "Self-supervised image learning with I-JEPA",
  "合著论文提出从可见的上下文预测其他图像区域的特征，并分析遮挡策略的作用。": "This co-authored paper predicts representations of image regions from a context block and examines how the masking strategy affects learning.",
  "联合创办 OpenAI 并担任总裁，参与设计用于比较强化学习算法的 Gym 工具包。": "Co-founder and president of OpenAI. He helped design Gym, a toolkit for comparing reinforcement learning algorithms.",
  "OpenAI Gym 设计白皮书": "The design of OpenAI Gym",
  "合著白皮书介绍怎样为不同测试任务提供统一接口，让研究人员比较算法表现。": "The authors describe a common interface for benchmark tasks that lets researchers compare the performance of different algorithms.",
  "正在开发 The Free Intelligence Company 的产品，曾参与 Tally。": "Builds products at The Free Intelligence Company and previously worked on Tally.",
  "创办 Pydantic，围绕 Python 类型标注与数据校验开发工具。": "Founded Pydantic and builds data validation tools based on Python type hints.",
  "开发个人软件的云端运行环境，让不同 Agent 复用已经接好的工具。": "Builds a cloud environment for personal software that lets agents reuse tool integrations.",
  "在 Google DeepMind 负责 Antigravity，分享如何把编程任务分给多个模型，以及如何用手机管理远程智能体。": "Leads Antigravity at Google DeepMind and shows how to split coding tasks across models and manage remote agents from a phone.",
  "在 LangChain Labs 做应用研究，曾在 AWS 工作，博士研究方向是计算机视觉。": "Does applied research at LangChain Labs. Previously worked at AWS and studied computer vision for a PhD.",
  "参与创办编程工具 Cursor，个人简介还提及在 SpaceXAI 的开发工作。": "Co-founded Cursor. His X bio also mentions development work at SpaceXAI.",
  "FastMCP 作者、Prefect 创始人。用 Python 演示如何开发 MCP 服务及交互式应用。": "Created FastMCP and founded Prefect. Shows how to build MCP servers and interactive apps in Python.",
  "撰写 AI、地理和数据分析文章，梳理长上下文中的错误信息与干扰问题。": "Writes about AI, geography and data analysis, including how errors and distractions accumulate in long context windows.",
  "在 Generative Ventures 投资机器经济领域，曾在 Consensys 担任首席经济学家。": "Invests in the machine economy at Generative Ventures. Previously served as chief economist at Consensys.",
  "联合创办 Nine Blocks Capital，在 CNBC Arabia 共同主持 Crypto Weekly。": "Co-founded Nine Blocks Capital and co-hosts Crypto Weekly on CNBC Arabia.",
  "在 Stripe 做产品，参与天使投资，曾带领 Wagon 和 Hyperpublic 团队。": "Works on product at Stripe and invests in early-stage companies. Previously led teams at Wagon and Hyperpublic.",
  "个人简介提到参与 Ethena 的建设。": "Lists work on Ethena in their X bio.",
  "在 Anthropic 创建了 Claude Code。他以自己的日常开发为例，讲解怎样让 Claude 并行处理编程任务、验证修改和审查代码。": "Created Claude Code at Anthropic. Shares how he runs coding tasks in parallel, verifies changes and reviews code in his daily work.",
  "MCP 协议共同创建者，在 Anthropic 从事技术工作，曾在 Meta 任职。": "Co-created the Model Context Protocol and works on the technical team at Anthropic. Previously at Meta.",
  "在 MIT CSAIL 研究语言模型系统，参与提出 DSPy 编程框架与 ColBERT 文本检索方法。": "Researches language model systems at MIT CSAIL and co-authored work on DSPy and ColBERT.",
  "为实时音视频和 AI 应用构建基础设施与开发者工具。": "Builds infrastructure and developer tools for real-time audio, video and AI applications.",
  "创办 Naya，开发金融科技基础设施。": "Founded Naya to build financial technology infrastructure.",
  "参与阶跃星辰的模型平台工作，介绍国内平台的模型接入情况和国际版的用量调整。": "Works on StepFun’s model platform and explains model access in China and usage changes for international users.",
  "在智谱 Z.ai 工作，分享 GLM 模型的开源进展和 API 使用经验，关注多步编程任务与推理耗时。": "Works at Z.ai and shares GLM open-source updates and API techniques for multi-step coding and faster reasoning.",
  "MiniMax Code 研发负责人，自述为开源智能体项目 DeerFlow 的共同作者。在 X 上演示编程智能体和对话界面的新功能。": "Leads MiniMax Code development and describes himself as a co-author of DeerFlow. Demonstrates coding agents and chat interfaces.",
  "Thibault Sottiaux 在 OpenAI 参与 Codex 和 ChatGPT 的开发。他曾在 OpenAI Forum 以 Codex 负责人的身份分享团队如何把编程智能体带到日常工作中。": "Works on Codex and ChatGPT at OpenAI. As Codex lead, Thibault Sottiaux shared how the team brings coding agents into everyday work.",
  "从个人视角讨论人工智能与金融的交叉应用。": "Writes about how AI and finance intersect from a personal perspective.",
  "Google 副总裁，负责 Google Labs、Gemini App 和 AI Studio。介绍 Gemini 如何整理每日信息、持续处理任务，也分享移动端的具体体验改进。": "Leads Google Labs, the Gemini app and AI Studio as a Google VP. Explains daily briefings, ongoing tasks and improvements to the mobile experience.",
  "研究数据分析与商业智能，参与研究如何让大模型评测结果更符合人的判断。": "Researches data analytics, business intelligence and ways to align LLM evaluations with human judgment.",
  "从事机器人产品的工程开发，曾在 Cursor 工作。": "Builds robotics products and previously worked at Cursor.",
  "创办 AI 编程工具 Cline。个人简介提到 Cline 被 Replit 收购。": "Founded the AI coding tool Cline. His bio reports its acquisition by Replit.",
  "联合创办 Anchorage Digital 并担任首席执行官，关注比特币。": "Co-founded Anchorage Digital and serves as CEO. Writes about Bitcoin.",
  "参与 Google AI Studio、Gemini API 和 Kaggle 的开发，面向开发者分享模型接入示例和实时语音交互的用法。": "Works on Google AI Studio, the Gemini API and Kaggle. Shares developer examples for model integration and real-time voice.",
  "在 Google DeepMind 从事开发者体验工作，曾在 ElevenLabs 与 Supabase 任职。": "Works on developer experience at Google DeepMind. Previously at ElevenLabs and Supabase.",
  "担任金融科技公司 Ramp 的首席技术官。": "Serves as CTO of fintech company Ramp.",
  "研究 AI Agent 的评测方法、AI 政策与科学应用，参与分析智能体基准测试的成本和可复现性。": "Studies agent evaluation, AI policy and scientific applications, including the cost and reproducibility of agent benchmarks.",
  "为 AI Agent 开发版本控制系统，关注运行速度与效率。": "Builds version control for AI agents with an emphasis on speed and efficiency.",
  "创办 Frax Finance，并参与创办 IQ。": "Founded Frax Finance and co-founded IQ.",
  "撰写应用机器学习文章，比较用大模型做评委时的效果。曾在亚马逊和阿里巴巴从事机器学习工作。": "Writes about applied machine learning and evaluates LLMs as judges. Previously worked on machine learning at Amazon and Alibaba.",
  "Sky 的联合创始人，项目原名 MakerDAO。": "Co-founded Sky, formerly known as MakerDAO.",
  "在 Anthropic 从事技术工作，撰文介绍 Agent 如何选择、压缩和隔离上下文。": "Works at Anthropic and writes about how agents select, compress and isolate context.",
  "担任 Safe Labs 首席执行官，关注如何让用户更安全地自行保管数字资产。": "Leads Safe Labs as CEO and works on safer ways for people to hold their own digital assets.",
  "创办 CrewAI，关注多个 AI Agent 之间的分工与协作，曾在 Clearbit 工作。": "Founded CrewAI to coordinate work across multiple AI agents. Previously at Clearbit.",
  "创办 LI.FI 并担任首席执行官，关注如何聚合不同 DeFi 市场的流动性。": "Founded LI.FI and serves as CEO, focusing on liquidity aggregation across DeFi markets.",
  "在 Anthropic 从事技术工作，写过一组 Claude Code 实操教程。": "Works at Anthropic and wrote a series of hands-on Claude Code tutorials.",
  "SpaceX 创始人埃隆·马斯克，分享火箭回收和重复使用的工程进展，也讨论怎样把复杂任务交给 Grok。": "Founded SpaceX. Shares engineering updates on rocket recovery and reuse, as well as approaches to delegating complex tasks to Grok.",
  "参与 Composio 项目，个人简介以 composer 描述自己在团队的工作。": "Works on Composio and describes their role on the team as a composer.",
  "从事支付运营，参与过预付卡、企业支付和加密支付业务，曾在西联汇款、Fiserv 与 SoFi 工作。": "Works in payments operations across prepaid cards, business payments and crypto. Previously at Western Union, Fiserv and SoFi.",
  "在哥伦比亚大学商学院担任兼职教授，个人简介称自己为讲解者。": "Teaches as an adjunct professor at Columbia Business School and describes himself as an explainer.",
  "担任 Uquid 首席执行官，使用稳定币支付网络搭建面向全球的数字商务服务。": "Leads Uquid as CEO and builds global digital commerce services on stablecoin payment networks.",
  "共同创办 Gnosis，参与 Circles 和 Gnosis 生态的建设。": "Co-founded Gnosis and contributes to Circles and the Gnosis ecosystem.",
  "Mistral AI 产品经理，参与 Mistral Vibe 的产品发布。此前做过 VS Code 开发和 GitHub Copilot 产品工作。": "Product manager at Mistral AI who helped launch Mistral Vibe. Previously worked on VS Code engineering and GitHub Copilot product development.",
  "在 Anthropic 开发桌面版 Claude Code。": "Builds the desktop version of Claude Code at Anthropic.",
  "负责 LangChain 的应用 AI 工作，关注智能体、无人机和火箭。": "Leads applied AI work at LangChain, with interests in agents, drones and rockets.",
  "撰写 AI 评测实践指南，讨论如何分析错误、设计测试和判断评测是否有效。": "Writes practical guides to AI evaluation, including error analysis, test design and how to assess whether evaluations work.",
  "担任 DSPy 的主要维护者，曾在 Normal Computing 工作。": "Lead maintainer of DSPy. Previously worked at Normal Computing.",
  "担任 Prava Payments 首席执行官，为 AI Agent 开发支付 API。": "Leads Prava Payments as CEO and builds payment APIs for AI agents.",
  "创建 AutoGPT，专注让 AI Agent 自主执行任务。": "Created AutoGPT and works on autonomous task execution by AI agents.",
  "负责 Galaxy 的公司研究工作，曾在富达任职。": "Leads company research at Galaxy. Previously worked at Fidelity.",
  "从事技术并购和风险投资相关法律工作，为多个 DeFi 项目提供法律顾问服务。": "Practices law in technology M&A and venture capital, advising several DeFi projects.",
  "参与 BTCS 建设，创办 Mobilum 并担任董事长。": "Contributes to BTCS and founded Mobilum, where he serves as chair.",
  "个人简介列出参与的 Plasma 和 Split Research 两个项目。": "Lists work on Plasma and Split Research in their X bio.",
  "Antigravity 怎样协调多个模型完成编程任务": "How Antigravity coordinates multiple models on coding tasks",
  "在 Google 访谈中讲解怎样分配规划、执行和测试工作，以及跨代码库管理任务的方式。": "A Google interview about assigning planning, implementation and testing across codebases.",
  "Antigravity 移动端的远程操作": "Remote control with Antigravity on mobile",
  "介绍 Android 和 iOS 应用如何管理远程智能体、远程控制开发环境。": "How the Android and iOS apps manage remote agents and control a development environment.",
  "用 Python 开发 MCP 服务，让工具返回交互式界面。": "Build MCP services in Python with tools that return interactive interfaces.",
  "分析长上下文导致错误积累、注意力分散和信息冲突的机制。": "How errors accumulate, attention drifts and information conflicts in long contexts.",
  "Boris Cherny 的 Claude Code 工作流": "Boris Cherny’s Claude Code workflow",
  "从本地终端切换到云端项目，介绍自动模式的使用方式，以及怎样给 Claude 提供端到端测试环境。": "Moving from a terminal to cloud projects, using auto mode and providing an end-to-end test environment.",
  "合著论文，介绍如何编译和优化语言模型调用流程。": "A co-authored paper on compiling and optimizing language model pipelines.",
  "合著论文，提出使用后期交互的段落检索方法。": "A co-authored paper on late interaction for passage retrieval.",
  "StepFun 平台如何同时提供 Step 5 与 DeepSeek": "How StepFun offers Step 5 and DeepSeek together",
  "说明 DeepSeek V4.1 Flash 与 Step 5 在中国站的可用范围，涵盖按量计费和 Step Plan。": "Availability of DeepSeek V4.1 Flash and Step 5 on the Chinese platform with pay-as-you-go billing and Step Plan.",
  "GLM-5.4 API 的推理耗时怎么调": "Tuning reasoning latency in the GLM-5.4 API",
  "针对简单请求，介绍如何通过提示词让模型更快得出结论，或调低推理强度。": "Prompting the model for faster conclusions or lowering reasoning effort for simple tasks.",
  "MiniMax Code 的 Living UI 演示": "Living UI in MiniMax Code",
  "展示如何把生成的界面直接放进对话中，让用户在聊天时操作和试用。": "A demo of interactive generated interfaces embedded directly in a chat.",
  "Codex 如何用于编程之外的工作": "Using Codex beyond coding",
  "在 OpenAI Forum 访谈中，Tibo 介绍如何用 Codex 整理资料、处理重复任务，并串联不同工具里的工作。": "An OpenAI Forum interview about organizing research, automating repetitive tasks and connecting tools with Codex.",
  "Gemini App 如何从每日简报延伸到持续执行任务": "From daily briefings to ongoing tasks in Gemini",
  "在 Google 官方博客介绍 Daily Brief 如何整理个性化早报，以及 Gemini Spark 如何按用户指示处理任务。": "A Google blog post about personalized updates in Daily Brief and delegated tasks in Gemini Spark.",
  "怎样调整 Gemini 的朗读和对话语速": "Adjusting Gemini’s reading and speaking speed",
  "说明 Android 和 iOS 版的语音设置对 Gemini Live 对话和朗读分别有什么影响。": "How Android and iOS settings affect Gemini Live conversations and read-aloud speed.",
  "合著论文，研究如何让大模型辅助评测贴近人的实际判断。": "A co-authored study on aligning model-assisted evaluations with human judgment.",
  "用 OpenAI 客户端库调用 Gemini API": "Calling the Gemini API with OpenAI client libraries",
  "在 Google 开发者博客用 Python、JavaScript 和 REST 示例说明如何调用 Gemini，介绍聊天补全与嵌入接口的兼容范围。": "Python, JavaScript and REST examples covering compatibility for chat completions and embeddings.",
  "Gemini Live 的全双工语音交互": "Full-duplex voice in Gemini Live",
  "介绍 Gemini Live 系列的实时语音能力，以及全双工模型怎样一边看和听，一边用语音回应。": "How a model watches and listens while responding by voice in real time.",
  "合著论文，讨论 Agent 基准测试的成本、准确率和可复现性。": "A co-authored study of cost, accuracy and reproducibility in agent benchmarks.",
  "比较大模型评委与人工评测，讨论不同任务下的适用范围。": "A comparison of LLM judges and human evaluators across tasks.",
  "讨论智能体在多轮任务中如何管理上下文窗口。": "How agents manage a context window over multiple turns.",
  "按天介绍 Claude Code 的使用方法与开发技巧。": "A daily series of Claude Code techniques for developers.",
  "回收飞船和助推器之后，为什么还要复飞？": "Why fly recovered spacecraft and boosters again?",
  "结合 SpaceX 团队的回收工作，说明他为什么把飞船与助推器的重复使用看作跨行星运输的前提。": "Why Musk considers reuse essential for interplanetary transport, drawing on SpaceX’s recovery work.",
  "VS Code 的智能体模式如何调用 MCP 工具": "How VS Code agent mode calls MCP tools",
  "在 VS Code 官方博客介绍智能体怎样编辑代码、执行命令、根据报错修正结果，并通过 MCP 调用外部工具。": "A VS Code post about editing code, running commands, correcting errors and accessing external tools via MCP.",
  "从错误分析到评测设计的实操问答。": "Practical questions and answers covering error analysis and evaluation design.",
  "AIHOT 2.0 上线并正式开源（采集、评分、聚簇流程与生产 Prompt）": "Released and open-sourced AIHOT 2.0, including collection, scoring, clustering and production prompts.",
  "《科技爱好者周刊》第 420 期《最分心的一年》发布": "Published issue 420 of the Tech Enthusiast Weekly on a year of distractions.",
  "发布字体预览工具 Anyway.Fonts": "Released the Anyway.Fonts type preview tool.",
  "发布 P vs NP 科普视频": "Published a video introduction to P vs NP.",
  "AIHOT 上线半年，首次为一条新闻（黄仁勋辞职）打出 98 分": "Reported AIHOT’s first 98-point news score, six months after launch.",
  "公开拆解 Lighter 被盗 1500 多万美金事件及门罗币洗币路径": "Analyzed a reported theft of over $15 million from Lighter and traced the flow through Monero.",
  "慢雾公开 iOS 利用链样本溯源结果": "SlowMist published its analysis of the origin of iOS exploit samples.",
  "分析 Glamsterdam 升级可能提前至明年 1 月底 2 月初及 L1 扩容影响": "Discussed a possible move of Glamsterdam to late January or early February and its implications for L1 scaling.",
  "整理三大稳定币半年总量下降约 10% 的数据": "Compiled figures showing an approximately 10% drop in the combined supply of three stablecoins over six months.",
  "解读 Claude 桌面版新功能 Install as app 的实现原理（类似 Chrome Web App 的网页壳，需联网与账号）": "Explained how Claude Desktop’s Install as app feature wraps a web app and requires an account and internet access.",
  "解读 Citadel 宏观策略报告：为何当下美股走势与 2018 年末相似": "Reviewed a Citadel macro strategy report comparing US stocks with late 2018.",
  "拆解 Fusionist 跨链桥 ACE 被无限增发事件及 Gate 回滚成交的影响": "Examined the unauthorized minting of ACE on the Fusionist bridge and the impact of Gate’s trade rollback.",
  "用 Three.js 与单段提示词制作可展开的成都旅行地图动画": "Built an unfolding Chengdu travel map animation with Three.js and a single prompt."
};

const tags: Record<string, string> = {
  "数据校验": "Data validation", "Agent 集成": "Agent integration", "个人软件": "Personal software",
  "编程智能体": "Coding agents", "多模型协作": "Multi-model workflows", "应用研究": "Applied research",
  "计算机视觉": "Computer vision", "AI 编程": "AI coding", "上下文工程": "Context engineering",
  "机器经济": "Machine economy", "投资": "Investing", "加密市场": "Crypto markets",
  "产品开发": "Product development", "天使投资": "Angel investing", "代码审查": "Code review",
  "信息检索": "Information retrieval", "实时音视频": "Real-time media", "语音 AI": "Voice AI",
  "金融科技基础设施": "Fintech infrastructure", "阶跃星辰": "StepFun", "模型接入": "Model integration",
  "智谱": "Zhipu", "模型 API": "Model APIs", "交互设计": "Interaction design", "AI 与金融": "AI in finance",
  "金融科技": "Fintech", "LLM 评测": "LLM evaluation", "数据分析": "Data analytics", "商业智能": "Business intelligence",
  "软件工程": "Software engineering", "开发者体验": "Developer experience", "Agent 评测": "Agent evaluation",
  "AI 政策": "AI policy", "版本控制": "Version control", "开发工具": "Developer tools",
  "应用机器学习": "Applied machine learning", "自托管钱包": "Self-custody wallets", "多 Agent": "Multi-agent systems",
  "开源": "Open source", "流动性聚合": "Liquidity aggregation", "开发者社区": "Developer communities",
  "火箭回收": "Rocket recovery", "支付运营": "Payments operations", "预付卡": "Prepaid cards", "B2B 支付": "B2B payments",
  "商学教育": "Business education", "稳定币支付": "Stablecoin payments", "数字商务": "Digital commerce",
  "链上治理": "On-chain governance", "桌面应用": "Desktop apps", "应用 AI": "Applied AI",
  "错误分析": "Error analysis", "开源维护": "Open-source maintenance", "Agent 支付": "Agent payments",
  "支付 API": "Payment APIs", "自主 Agent": "Autonomous agents", "加密研究": "Crypto research",
  "技术并购": "Technology M&A", "风险投资": "Venture capital", "DeFi 法律": "DeFi law",
  "开发者": "Development", "产品": "Product", "创业": "Startups", "工具分享": "Tools", "科技观察": "Technology",
  "视频": "Video", "增长": "Growth", "内容创作": "Content creation", "时事评论": "Current affairs",
  "财经": "Finance", "综合观察": "Commentary", "工程师": "Engineering", "生活": "Lifestyle", "程序员": "Programming",
  "设计": "Design", "提示词": "Prompts", "教程": "Tutorials", "大模型": "LLMs", "投研": "Investment research",
  "宏观": "Macroeconomics", "Apple 开发": "Apple development", "游戏": "Games", "评测": "Evaluation",
  "评估": "Evaluation", "上下文": "Context", "智能体": "Agents", "翻译": "Translation", "生成式引擎优化": "GEO",
  "工作流": "Workflows", "支付": "Payments", "语言模型": "Language models", "香港": "Hong Kong", "稳定币": "Stablecoins",
};

const sections: Record<string, string> = {
  "AI / 开发": "AI and development", "科技内容 / 媒体": "technology and media", "Web3 / 加密": "Web3 and crypto",
  "财经投资": "finance and investing", "泛话题评论": "current affairs", "创业 / 商业": "startups and business",
  "设计 / 产品": "design and product", "电商 / 副业增长": "e-commerce and side projects", "GEO / SEO / 出海增长": "GEO, SEO and global growth",
};

// Translate editorial framing only. Preserve quoted X bios in the author's language.
export function editorial(text: string, locale: Locale) {
  if (locale === "zh") return text;
  if (Object.hasOwn(copy, text)) return copy[text];
  const match = text.match(/^(.{1,24})方向的中文 X 创作者(?:（([^）]+)）)?。(?:本人 X 简介要点：「([\s\S]+)」[。]?)?$/);
  if (!match || !Object.hasOwn(sections, match[1])) return text;
  const topics = match[2]?.split("、").map(tag => topic(tag, locale)).join(", ");
  const bio = match[3] ? " X bio excerpt “" + match[3] + "”" : "";
  return "Posts in Chinese about " + sections[match[1]] + (topics ? " (" + topics + ")" : "") + "." + bio;
}

export function topic(text: string, locale: Locale) {
  if (locale === "zh") return text;
  return Object.hasOwn(tags, text) ? tags[text] : i18n(locale).label(text);
}

function work(item: Creator["verified_works"][number], locale: Locale) {
  return { ...item, title: editorial(item.title, locale), description: editorial(item.description, locale) };
}

export function localProfile(c: Creator, locale: Locale) {
  if (locale === "zh") return c;
  return { ...c, summary: editorial(c.summary, locale), verified_works: c.verified_works.map(w => work(w, locale)) };
}

export function localCard<C extends DirectoryResult["items"][number]>(card: C, locale: Locale): C {
  if (locale === "zh") return card;
  const result = {
    ...card, summary: editorial(card.summary, locale), works: card.works.map(w => work(w, locale)),
    sub_tags: [...new Set(card.sub_tags.map(tag => topic(tag, locale)))],
  };
  if ("reason" in result && typeof result.reason === "string") {
    const terms = result.reason.replace(/^(作品与档案涉及|公开档案涉及) /, "").split("、");
    result.reason = (result.works.length ? "Work and profile cover " : "Profile covers ")
      + terms.map(term => topic(term, locale)).join(", ");
  }
  return result;
}

export function localDirectory(data: DirectoryResult, locale: Locale) {
  return { ...data, items: data.items.map(c => localCard(c, locale)) };
}

export function matchesTranslation(c: Creator, needle: string) {
  return [c.summary, ...c.verified_works.map(w => w.title)].some(s => editorial(s, "en").toLowerCase().includes(needle))
    || [...c.sub_tags, ...c.role_tags.map(role => role.replaceAll("-", " "))].some(s => topic(s, "en").toLowerCase().includes(needle));
}
