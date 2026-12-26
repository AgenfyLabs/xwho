import type { Creator } from "../schema";
import type { DirectoryResult } from "../data";
import { i18n, type Locale } from "./shared";

// Server-side translations of reviewed editorial copy. A source edit invalidates its translation.
const copy: Record<string, string> = {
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
