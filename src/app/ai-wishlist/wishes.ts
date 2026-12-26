import { questionText, xComposer } from "@/lib/question";

export const categories = ["全部", "编程工具", "AI 助手", "模型与 API"] as const;
export type Category = (typeof categories)[number];

export type Product = {
  name: string;
  icon: string;
  category: Exclude<Category, "全部">;
  topics: string;
  aliases: string;
  formerName?: string;
};
export type WishEntry = Product & { handle: string; displayName: string };

export const englishTopics: Record<string, string> = {
  "引用跟踪、关键词对照、页面起草": "Citation tracking, keyword comparisons, page drafts",
  "理发店来电、预约登记、日历同步": "Salon calls, bookings, calendar sync",
  "穿搭预览、衣物质感、照片光影": "Outfit previews, fabric texture, photo lighting",
  "餐盘照片、成分估计、用餐记录": "Meal photos, nutrient estimates, food logs",
  "现场图像、技术指导、可视化编辑": "Field images, technical guidance, visual editing",
  "素材剪辑、品牌风格、短片审阅": "Footage editing, brand style, video review",
  "刺绣图案、针迹编辑、助手连接": "Embroidery design, stitch editing, agent connection",
  "简历检查、岗位对照、表述建议": "Résumé checks, role comparisons, wording suggestions",
  "应用构思、界面设计、原生代码": "App concepts, screen design, native code",
  "镜头描述、参考图片、模型选择": "Shot descriptions, image references, model selection",
  "购物问答、商品提及、搜索排名": "Shopping answers, product mentions, search rankings",
  "通话归档、语音转写、结果复核": "Call history, transcripts, outcome review",
  "手机审阅、任务进度、操作确认": "Mobile review, task progress, action confirmation",
  "问题聚类、引用网站、页面建议": "Query clusters, cited sites, page suggestions",
  "终端会话、项目空间、远程回复": "Terminal sessions, project spaces, remote replies",
  "报告提问、对话记录、历史信息": "Report questions, chat history, prior context",
  "关键词比较、搜索表现、网站计划": "Keyword comparison, search performance, site plans",
  "共享看板、计划更新、指标笔记": "Shared boards, project updates, metric notes",
  "书签整理、主题分类、跨站检索": "Bookmark organization, topic grouping, cross-site search",
  "时段查询、预约改期、参与者管理": "Available slots, rescheduling, guest management",
  "内容起草、客户管理、对外审批": "Content drafts, customer records, action approvals",
  "岗位需求、人才搜索、回复管理": "Role requirements, talent search, reply management",
  "版本变更、公告草稿、发布确认": "Version changes, announcement drafts, release approval",
  "车型选择、避震设置、骑行档案": "Bike selection, suspension setup, rider profiles",
  "创意画布、参考素材、视频生成": "Creative canvas, visual references, video generation",
  "分享卡片、链接预览、元标签": "Social cards, link previews, metadata",
  "智能体通信、任务交接、共享状态": "Agent messaging, task handoff, shared state",
  "服装预览、顾客照片、店铺接入": "Clothing previews, shopper photos, store integration",
  "表单生成、网页嵌入、提交管理": "Form generation, site embedding, response management",
  "话题筛选、讨论背景、草稿审阅": "Topic filters, discussion context, draft review",
  "代码上下文、接口查询、项目文档": "Code context, interface lookup, project docs",
  "上线审查、问题记录、复测报告": "Launch reviews, issue logs, retest reports",
  "执行规则、人工确认、审计记录": "Action policies, human approval, audit trails",
  "会面选址、路程对比、地点建议": "Meeting spots, travel times, venue suggestions",
  "语音开票、草稿确认、账目整理": "Voice invoicing, draft review, bookkeeping",
  "企业筛选、挂牌对照、问题起草": "Business filters, listing comparisons, draft questions",
  "需求分析、客户研究、内容规划": "Needs analysis, customer research, content planning",
  "问句对照、引用分析、内容结构": "Query comparisons, citation analysis, content structure",
  "字段提取、可信度、人工复核": "Field extraction, confidence scores, human review",
  "岗位设置、工作汇报、审批条件": "Role configuration, reporting, approval conditions",
  "本地听写、快捷键、跨应用输入": "Local dictation, keyboard shortcuts, input across apps",
  "后端生成、模块测试、契约检查": "Backend generation, module tests, contract checks",
  "账号连接、跨平台排期、表现跟踪": "Account connections, post scheduling, performance tracking",
  "片段选择、视频剪辑、MCP 接入": "Clip selection, video cutting, MCP access",
  "预算控制、工具调用、审批策略": "Budget controls, tool calls, approval rules",
  "群聊伙伴、个性设置、共用小应用": "Group companions, personalities, shared mini apps",
  "语音接待、人工转接、对话摘要": "Voice reception, human handoff, call summaries",
  "语音接口、实时音频流、通话测试": "Voice API, live audio streams, call testing",
  "执行审批、权限分工、决策记录": "Action approvals, permission roles, decision records",
  "品牌提及、来源对照、买家问题": "Brand mentions, source comparisons, buyer questions",
  "对话整理、家庭任务、清单分担": "Conversation notes, household tasks, shared lists",
  "评论管理、垃圾过滤、常见问题": "Comment moderation, spam filtering, common questions",
  "留存曲线、片段分析、剪辑反馈": "Retention curves, segment analysis, editing feedback",
  "资料片段、共享选择、助手连接": "Profile fragments, sharing choices, assistant connections",
  "站点导入、页面布局、文字改版": "Site imports, page layouts, edits by prompt",
  "素材管理、智能剪辑、字幕与混音": "Media library, assisted cuts, captions and mixing",
  "仓库部署、数据服务、本地模型": "Repository deployment, data services, local models",
  "家庭记录、日程查询、育儿问答": "Family logs, routine lookup, parenting questions",
  "收据识别、语音记账、分类核对": "Receipt capture, voice entries, category review",
  "调用检查、策略配置、人工确认": "Tool use checks, policy settings, human review",
  "划词翻译、模型选择、定制操作": "Selection translation, model choice, custom actions",
  "文稿导出、格式保留、图片处理": "Document export, formatting, image processing",
  "图像描述、遗漏检查、批量生成": "Image descriptions, missing text checks, batch generation",
  "视频问答、交互选择、回应记录": "Video questions, interactive choices, response records",
  "选题日历、文章草稿、站内链接": "Editorial calendar, article drafts, internal links",
  "页面点选、源码编辑、效果检查": "Page selection, source edits, visual checks",
  "插图生成、大纲修改、图书导出": "Illustrations, outline edits, book export",
  "日程合并、文字排期、冲突检查": "Calendar views, scheduling by text, conflict checks",
  "本地历史、助手查询、版本恢复": "Local history, assistant queries, version restore",
  "潜水搜索、活动要求、空位查询": "Dive discovery, activity requirements, availability checks",
  "问题追踪、品牌对照、搜索可见度": "Query tracking, brand comparisons, search visibility",
  "来电接听、预约确认、日历查询": "Call answering, appointment confirmation, calendar lookup",
  "挂件生成、交互预览、样式调整": "Widget generation, interactive previews, style changes",
  "移动端对话、云端任务、结果查看": "Chat on a phone, cloud tasks, reviewing results",
  "计划审阅、人工批准、写入控制": "Plan review, human approval, edit controls",
  "命令行控制、工作区分配、窗口布局": "CLI access, workspace assignment, window layouts",
  "设备协作、模型分配、跨机记忆": "Device coordination, model splitting, shared memory",
  "语音指令、任务分配、进度查看": "Voice requests, task assignment, progress tracking",
  "复习计划、学习助手、模拟机考": "Revision planning, study assistance, practice exams",
  "问卷设计、反馈查询、客服草稿": "Survey design, feedback queries, support drafts",
  "视频分析、品牌识别、赞助报告": "Video analysis, brand detection, sponsorship reports",
  "文档分类、字段校对、目录导出": "Document classification, field review, folder exports",
  "只读连接、SQL 审阅、MCP 集成": "Read-only connections, SQL review, MCP integration",
  "菜谱识别、配料整理、烹饪计时": "Recipe recognition, ingredient lists, cooking timers",
  "阅读主题、定时发现、推荐反馈": "Reading topics, scheduled discovery, recommendation feedback",
  "消息解析、记录分类、表格同步": "Message parsing, entry categories, spreadsheet sync",
  "账单导入、修改审批、来源追溯": "Statement imports, edit approvals, source history",
  "桌面搜索、请求确认、MCP 集成": "Desktop lookup, request approval, MCP integration",
  "语音对练、买家角色、通话反馈": "Voice practice, buyer roles, call feedback",
  "文章解析、问题提取、结构化标记": "Article analysis, question extraction, structured markup",
  "内容日历、跨平台排期、命令行集成": "Content calendar, cross-platform scheduling, CLI integration",
  "操作录制、演示校验、AI 沙盒": "Walkthroughs, demo checks, AI sandboxes",
  "社区筛选、需求识别、匹配原因": "Community filters, intent detection, match explanations",
  "材料分类、时间线、原文追溯": "Document categories, timelines, source references",
  "共享记忆、项目决策、跨工具同步": "Shared memory, project decisions, cross-tool sync",
  "渠道筛选、表单预填、提交确认": "Channel matching, form preparation, submission review",
  "任务拆分、角色分配、审批收件箱": "Task breakdown, role assignment, approvals inbox",
  "收藏整理、语义检索、书签导出": "Saved collections, semantic search, bookmark exports",
  "智能体分工、任务跟踪、交付物": "Agent roles, task tracking, deliverables",
  "目标拆解、子任务排序、专注计时": "Goal planning, task ordering, focus timer",
  "邮件分组、回复草稿、发件前审核": "Inbox groups, draft replies, review before sending",
  "自托管、会议记录、资料检索": "Self-hosting, meeting notes, document search",
  "连接器配置、工具调用授权、审计记录": "Connector setup, tool permissions, audit logs",
  "艺术家档案、作品补录、同名辨别": "Artist profiles, project credits, name matching",
  "操作审批、权限规则、拦截日志": "Action approvals, access rules, blocked actions",
  "编程会话、项目分组、云端定时任务": "Coding sessions, project groups, cloud schedules",
  "本地文档、混合检索、模型切换": "Local documents, hybrid search, model switching",
  "意向信号、客户匹配、反馈跟进": "Intent signals, prospect matching, follow-up",
  "电话交办、任务回拨、故障说明": "Phone requests, callbacks, issue summaries",
  "硬件识别、本地推理、服务管理": "Hardware detection, local inference, service management",
  "论文查询、引用图谱、元数据字段": "Paper search, citation graphs, metadata fields",
  "云端沙箱、任务隔离、会话延续": "Cloud sandboxes, task isolation, session persistence",
  "工时汇总、项目归类、时段修正": "Timesheets, project grouping, time corrections",
  "资助检索、申请状态、原文核对": "Grant discovery, application status, source checks",
  "资料整理、页面关联、引用回溯": "Note organization, wiki links, source citations",
  "参考片节奏、素材重剪、转场与字幕": "Reference pacing, recuts, transitions and captions",
  "智能体配置、文件接入、运行记录": "Agent setup, file connections, run history",
  "语音面试、行业场景、回答反馈": "Voice interviews, industry scenarios, answer feedback",
  "本地索引、文档分段、语义检索": "Local indexing, document chunks, semantic search",
  "候选提示词、结果对照、反馈迭代": "Prompt variants, output comparison, feedback loops",
  "区块生成、页面组合、源码导出": "Section generation, page assembly, code export",
  "短帖草稿、个人语气、想法整理": "Post drafts, personal voice, idea organization",
  "受众筛选、信号识别、消息审批": "Audience filters, signal detection, message approval",
  "分镜设计、参考图、镜头衔接": "Storyboards, reference images, shot continuity",
  "任务拆分、提示词顺序、代码审查": "Task breakdown, prompt sequencing, code review",
  "照片动画、视频模板、生成接口": "Photo animation, video templates, generation API",
  "会面记录、语音笔记、会后跟进": "Meeting history, voice notes, follow-ups",
  "邮件分类、回复草稿、附件整理": "Email labeling, reply drafts, attachment management",
  "团队对话、模型选择、智能体记忆": "Team chat, model selection, agent memory",
  "对话导出、笔记属性、每日链接": "Chat exports, note properties, daily links",
  "离线对话、模型导入、内存限制": "Offline chat, model imports, memory limits",
  "浏览器回放、信息遮挡、录像导出": "Browser replay, redaction, video export",
  "任务看板、智能体协作、MCP 接口": "Task boards, agent collaboration, MCP integration",
  "商店截图、文案生成、多语言排版": "Store screenshots, copy generation, localized layouts",
  "土耳其语对话、口语纠错、词汇复习": "Turkish conversations, speaking feedback, vocabulary review",
  "法语拼写、听写练习、语法讲解": "French spelling, dictation, grammar explanations",
  "实验追踪、训练记录、模型评测": "Experiment tracking, training logs, model evaluation",
  "界面草图、组件生成、设计画布": "UI mockups, component generation, design canvas",
  "个人客户管理、对话检索、跟进提醒": "Personal CRM, conversation search, follow-up reminders",
  "任务分派、执行进度、编辑器集成": "Task assignment, progress tracking, editor integrations",
  "任务规划、本地与云端智能体、合并请求": "Task planning, local and cloud agents, pull requests",
  "对话体验、个性化、内容推荐": "Conversations, personalization, recommendations",
  "微调接口、训练数据、评测": "Fine-tuning API, training data, evaluations",
  "Mac 本地推理、图像输入、模型微调": "Local inference on Mac, image inputs, fine-tuning",
  "网页生成、页面布局、视觉设计": "Website generation, page layouts, visual design",
  "Rails 集成、工具调用、智能体评测": "Rails integration, tool calls, agent evaluation",
  "长文分析、文件问答、交互式内容": "Long documents, questions about files, Artifacts",
  "多语言生成、检索、来源引用": "Multilingual generation, retrieval, citations",
  "加载模型、分词器、模型微调": "Model loading, tokenizers, fine-tuning",
  "聊天应用接入、本地运行、技能": "Chat integrations, local setup, skills",
  "工作流编排、知识库、插件市场": "Workflows, knowledge bases, plugins",
  "智能体协作、记忆管理、桌面端": "Agent collaboration, memory, desktop app",
  "搜索结果、来源引用、多智能体任务": "Search, citations, multi-agent tasks",
  "浏览器编程、智能体任务、应用部署": "Browser coding, agent tasks, deployment",
  "并行编程、会话切换、代码差异": "Parallel coding, sessions, diffs",
  "智能体开发、工具调用、模型集成": "Agent development, tool calls, integrations",
  "运行追踪、评测、沙箱文件": "Tracing, evaluations, sandbox files",
  "模型微调、显存占用、模型导出": "Fine-tuning, GPU memory, model export",
  "本地推理、量化、硬件兼容": "Local inference, quantization, hardware",
  "文档解析、表格提取、检索": "Document parsing, table extraction, retrieval",
  "本地部署、语音处理、接口兼容": "Local hosting, speech, API compatibility",
  "资料整理、模型选择、自托管": "Research sources, model choice, self-hosting",
  "桌面应用、文档对话、本地模型": "Desktop app, document chat, local models",
  "交互设计、原型、设计评估": "Interaction design, prototypes, design review",
  "虚拟试衣、服装图像、节点集成": "Virtual try-on, apparel images, integrations",
  "网页搜索、内容提取、研究接口": "Web search, content extraction, research API",
  "终端编程、工具扩展、上下文管理": "Terminal coding, extensions, context",
  "结构化输出、字段校验、失败重试": "Structured output, validation, retries",
  "代码修改、任务执行、用量限制": "Code edits, tasks, usage limits",
  "终端操作、工具权限、代码审查": "Terminal, permissions, code review",
  "移动端体验、语音对话、每日简报": "Mobile, voice chat, daily briefings",
  "对话体验、文件处理、记忆功能": "Chat, files, memory",
  "提示词调试、原型搭建、应用预览": "Prompts, prototypes, app previews",
  "编辑器、远程智能体、多模型协作": "Editor, remote agents, model coordination",
  "编程智能体、交互界面、插件": "Coding agents, interface, plugins",
  "智谱模型、推理强度、接口调用": "GLM models, reasoning effort, API calls",
  "阶跃星辰、模型接入、用量管理": "Model access, plans, usage tracking",
  "命令行编程、模型切换、开发体验": "CLI, switching models, developer experience",
  "模型调用、接口兼容、实时语音": "Compatibility, API calls, live audio",
  "对话体验、搜索、复杂任务处理": "Chat, search, complex tasks"
};

export const englishCategories: Record<Category, string> = {
  "全部": "All", "编程工具": "Coding", "AI 助手": "Assistants", "模型与 API": "Models & APIs",
};

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s@._-]/g, "");
}

export function filterWishes(entries: WishEntry[], query: string, category: Category) {
  // Keep a complete former name together so “Le Chat” does not match “mobile” and “chat”.
  const compact = normalize(query);
  const terms = entries.some(entry => entry.formerName && normalize(entry.formerName) === compact)
    ? [compact]
    : query.trim().split(/\s+/).map(normalize).filter(Boolean);
  return entries.filter(entry => {
    if (category !== "全部" && category !== entry.category) return false;
    const fields = [entry.name, entry.aliases, entry.formerName ?? "", entry.topics, englishTopics[entry.topics] ?? "", entry.displayName, entry.handle].map(normalize);
    return terms.every(term => fields.some(field => field.includes(term)));
  });
}

export function wishIntent(entry: WishEntry, language: "zh" | "en") {
  const intro = language === "zh"
    ? `我想给 ${entry.name} 提个建议，希望能`
    : `One thing I’d love to see in ${entry.name} is`;
  return xComposer(questionText(entry.handle, intro) + " ");
}
