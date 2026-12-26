import { existsSync } from "node:fs";
import { i18n } from "../src/lib/i18n/shared";
import * as language from "../src/lib/i18n/server";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import WishlistPage from "../src/app/ai-wishlist/page";
import { wishlistEntries } from "../src/app/ai-wishlist/products";
import { englishTopics, filterWishes, wishIntent } from "../src/app/ai-wishlist/wishes";
import * as data from "../src/lib/data";
import { creator } from "./fixtures";

afterEach(() => { vi.restoreAllMocks(); });

const associations = [
  ["1953337039510003712", ["Codex", "ChatGPT"]],
  ["159337660", ["Claude Code"]],
  ["206546319", ["Gemini App"]],
  ["284333988", ["Google AI Studio", "Gemini API"]],
  ["1086145626633494528", ["Antigravity"]],
  ["1902919415928328192", ["MiniMax Code"]],
  ["1896810733423493120", ["GLM"]],
  ["1730196507758886912", ["StepFun"]],
  ["72390247", ["Mistral Vibe"]],
  ["44196397", ["Grok"]],
  ["25401953", ["OpenClaw"]],
  ["14046502", ["Dify"]],
  ["811160412901117952", ["LobeHub"]],
  ["759894532649545732", ["Perplexity"]],
  ["166138615", ["Replit"]],
  ["786375418685165568", ["T3 Code"]],
  ["2728439146", ["LangChain", "LangSmith"]],
  ["717359704226172928", ["Unsloth"]],
  ["3300401027", ["llama.cpp"]],
  ["369777416", ["LlamaIndex"]],
  ["4823778449", ["LocalAI"]],
  ["7016592", ["Open Notebook"]],
  ["1064372126227066880", ["AnythingLLM"]],
  ["73105934", ["MagicPath"]],
  ["1284436941803606016", ["FASHN AI"]],
  ["1442906958", ["You.com"]],
  ["189876762", ["Pi"]],
  ["17203692", ["Instructor"]],
  ["874126509245476864", ["Claude"]],
  ["610552974", ["Cohere Command"]],
  ["246939962", ["Transformers"]],
  ["85328138", ["RubyLLM"]],
  ["967200699896352768", ["Devin"]],
  ["2314443930", ["Microsoft Copilot"]],
  ["180115578", ["Tinker"]],
  ["726009698", ["MLX-VLM"]],
  ["5797422", ["Aura"]],
  ["13920962", ["Weights & Biases"]],
  ["842560988683550721", ["Superdesign"]],
  ["14260608", ["YouSpot"]],
  ["480233486", ["Agent Swarm"]],
  ["4774517295", ["OnDevice LLM"]],
  ["225323876", ["Offview"]],
  ["788724763", ["Tasqex"]],
  ["1445819223771533313", ["Lingue"]],
  ["2786008474", ["TurkishFluent", "Français Avec Marcel"]],
  ["158899715", ["Inbox Zero", "Rakazo"]],
  ["626572662", ["Chat to Markdown"]],
  ["1371757592", ["Ekly"]],
  ["38644891", ["Vibe Coding Plan"]],
  ["1133281994698371073", ["Gensta.ai"]],
  ["1512167175682994179", ["Draki"]],
  ["1454140604867358720", ["Global Impact AI Navigator"]],
  ["145228166", ["Pal"]],
  ["1803079663373123585", ["Runmeg"]],
  ["1710680552238641152", ["Agents-Kart"]],
  ["1636019771761377282", ["InterviewU"]],
  ["2057389155500367872", ["SemanticFS", "Promptura"]],
  ["81074209", ["Sectio"]],
  ["1921809000175169536", ["Snibet"]],
  ["1467908975056330759", ["Zevari"]],
  ["1893653481858433024", ["Gojiberry AI"]],
  ["2087806997911474176", ["AI Errand"]],
  ["248951926", ["Osmantic ODS"]],
  ["1163045996755951619", ["PDF Vector"]],
  ["1648699406760255488", ["Cloudroom"]],
  ["2097720418690035712", ["TimeVP"]],
  ["74246812", ["Merge Agent Handler"]],
  ["15411204", ["REPPED"]],
  ["132895688", ["Fencio"]],
  ["1979617515866062848", ["Offrun"]],
  ["1683353539312242689", ["LocalGPT"]],
  ["1364105804996087809", ["post2all"]],
  ["1241319991372394496", ["Stepshots"]],
  ["2017573759951974400", ["LeadsRover"]],
  ["1600587450514083851", ["SPECTRE Legal"]],
  ["1935040560370454529", ["Fibonna"]],
  ["1856625261724225536", ["HypeDesk"]],
  ["1836438388632588288", ["Operic"]],
  ["1765236702996840448", ["Stashr"]],
  ["1553821304041734144", ["CrewBot", "FocusFlow"]],
  ["544294132", ["Replyless"]],
  ["2767679609", ["Tuik"]],
  ["1187429873108824065", ["Plate"]],
  ["1590803533070147584", ["Wanderskip"]],
  ["1949885442049843200", ["Chat2Sheet"]],
  ["1357611597649350659", ["longbook"]],
  ["970370468472483840", ["Keyfold"]],
  ["2009454565524164611", ["ConvoSparr"]],
  ["1807062940748816384", ["AEOFlow"]],
  ["1649703014377070592", ["Widgets For Notion", "PocketClaw"]],
  ["2053081827942838279", ["phaseproof"]],
  ["1453603946791120896", ["Wimi"]],
  ["2017072359115509760", ["Potluck"]],
  ["1206350354541101057", ["Launchverse"]],
  ["1849513610382352384", ["UniPrep"]],
  ["16550586", ["UserLoop"]],
  ["753034490", ["dectus", "lottum"]],
  ["1915114021990346752", ["VeloxDB"]],
  ["1219421120463548416", ["own.page"]],
  ["1688699368445235200", ["VideoDraft"]],
  ["4240095987", ["usectl"]],
  ["1325447074721181696", ["Julie AI"]],
  ["1971298747905867781", ["Liza AI"]],
  ["1968276431252959232", ["Unified AI"]],
  ["1064943052605685760", ["ActionClip", "GoPublish", "Alt Magic"]],
  ["946298910", ["Mindstamp"]],
  ["1346952460196339715", ["GetTrafficFast"]],
  ["209309032", ["Frontman"]],
  ["1669268639982424064", ["Doodlyo"]],
  ["1933504931979292672", ["calendar0", "ShadowGit"]],
  ["1870642493693583360", ["Be Underwater"]],
  ["1473541605726601216", ["Moonrank"]],
  ["1279674074382209025", ["WarmDesk"]],
  ["1528394805650370561", ["PlanMoon"]],
  ["2056846581333135361", ["QueryDive"]],
  ["1990277467886772224", ["AutoDocParse"]],
  ["1883961278869204993", ["Agent Office", "shepetal", "jerrycan"]],
  ["1660291137825808386", ["Crosspublish"]],
  ["2091148207518552064", ["AppsGolem"]],
  ["2085766391148507137", ["Cartha"]],
  ["2053647894641561600", ["Bonds"]],
  ["1220292873570021377", ["Dialog365", "SIPRTC"]],
  ["1343307080413929473", ["Alfera"]],
  ["1247683916271583233", ["Howseen AI"]],
  ["1753930671557406720", ["AlphaMa"]],
  ["2542929338", ["Social Kirin"]],
  ["2049950519108464640", ["Viewlio"]],
  ["875727883444129792", ["Invited"]],
  ["1720579445440860160", ["BetterImage"]],
  ["1116458034505629696", ["Concord AI"]],
  ["809034664090464256", ["Genlook"]],
  ["237830227", ["RapidForm"]],
  ["1353447414624116736", ["RedditGrow"]],
  ["856505068299747328", ["noodlbox"]],
  ["1202617234109194240", ["ShipSafe AI"]],
  ["17432774", ["Agent Action Firewall", "Vitly"]],
  ["1366404877", ["Melso"]],
  ["2092362966889111552", ["Acquire Scout"]],
  ["2065583277402886144", ["RankX AI", "Voice AI Portal"]],
  ["1704089904983007232", ["ChatView"]],
  ["2071556456487550976", ["Selka"]],
  ["1259873865909616640", ["Nems"]],
  ["433930822", ["August"]],
  ["2077747462219902977", ["ContextBolt SEO", "Context Board", "ContextBolt Bookmarks"]],
  ["1604780066612908032", ["meetergo"]],
  ["1899108087169974272", ["Wysera"]],
  ["1452670859718676483", ["Kalent"]],
  ["1026782631441166336", ["ReleaseRocket"]],
  ["1654077919", ["SAGLY"]],
  ["390289138", ["Rainfrog"]],
  ["1338290707", ["Botric"]],
  ["1395397145939808261", ["BarberReceptionist"]],
  ["1865870013208412160", ["OutFy", "CalorieCam"]],
  ["2622810082", ["Blinkin"]],
  ["1484875712767139842", ["Polarcut"]],
  ["1701678193147580416", ["Boldbobbin"]],
  ["2088116129625681920", ["Versadox"]],
  ["2091890499154042880", ["built.new"]],
  ["1912705085651709952", ["Lyvia"]],
  ["1789602756170264578", ["Devo"]],
  ["1495844054474452995", ["SERPsmith", "FocusClaw"]],
  ["1253785522331365376", ["Repo-st"]],
  ["1885670320880922625", ["Krawlup"]],
  ["1038673047685746688", ["Clicky for Mac (VamC)"]],
  ["1136925724810653696", ["Conch"]],
  ["2015849083391397888", ["Billionhands"]],
  ["1352883189556137985", ["Grammar"]],
  ["860831697796988928", ["Verant"]],
  ["1239560555314040833", ["AgentForge"]],
  ["1776717530968502272", ["Zeda", "Short.now"]],
  ["2079461324808224769", ["Humanize AI Writer"]],
  ["1764526695711748096", ["TokenNations"]],
  ["3286871", ["AgentCenter"]],
  ["1131141644097642497", ["Braus"]],
  ["22621006", ["Retrospecty"]],
  ["1821706269012398080", ["GigScout"]],
  ["5408192", ["Bold Video"]],
  ["1277184830590070785", ["MarsClip"]],
  ["172021389", ["GainFrame"]],
  ["1938575194144038912", ["OrbitAgents"]],
  ["110022253", ["Local Bakery"]],
  ["2018226141304070145", ["Perked"]],
  ["1680742316213141509", ["VideoTranslatorAI"]],
  ["14754929", ["ResumeGeni"]],
  ["1711685149019062272", ["Reforgers"]],
  ["562095541", ["UpperSearch"]],
  ["2074044013691207680", ["Allowbar"]],
  ["2057348338408964096", ["Sitemotion"]],
  ["1691206731785789440", ["CharacterLab"]],
  ["2087128985977454592", ["Timothe AI"]],
  ["1473080211218567168", ["Ai Kosmo"]],
  ["1296406318371102720", ["DistilBook"]],
  ["159808434", ["Booklingua"]],
  ["1040117906720215040", ["Celesto CI"]],
  ["1873066818178564101", ["Freegate"]],
  ["1475997838404370433", ["Puchi"]],
  ["1046844574486818816", ["Cortex AI Gateway"]],
  ["2610102511", ["Writesonic"]],
  ["793023", ["Particle"]],
  ["535358285", ["Midjourney"]],
  ["1260142508748804096", ["BERTopic"]],
  ["731538535795163136", ["Adaption"]],
  ["1981320910154924032", ["Senix"]],
  ["2371185438", ["VibeFrames", "Evercall"]],
  ["14280661", ["OpenCog Hyperon"]],
  ["22113265", ["Un-0"]],
  ["19739933", ["Zoom AI Companion"]],
  ["942412840673169408", ["Statefold"]],
  ["68904398", ["Sound Native"]],
  ["122679255", ["Monocards"]],
  ["1887872383748636672", ["SoftSync"]],
  ["104504161", ["ask.recipes"]],
  ["616998786", ["SWE-agent", "ProgramBench"]],
  ["917822058255577089", ["AI Selfie Studio"]],
  ["11768582", ["gstack", "GBrain"]],
  ["81185431", ["NEAR AI Cloud", "NEAR AI Private Chat"]],
  ["16520821", ["Amp"]],
  ["26957643", ["Depot Review Agents"]],
  ["289403", ["Superpowers"]],
  ["88450167", ["Rinhelp"]],
  ["14647871", ["Physical Intelligence π"]],
  ["1947492610463223808", ["AEOMaster"]],
  ["1795074895728050176", ["TrustScope"]],
  ["2026762644477120512", ["Power Sessions", "Mountin"]],
  ["3918887764", ["WorkGo"]],
  ["547417813", ["Inflight"]],
  ["3183099291", ["locktfin"]],
  ["2095432507504091139", ["INFLU"]],
  ["2097587100275060737", ["DanteShot"]],
  ["17046072", ["Transistor"]],
  ["864197593940844546", ["gymclaw"]],
  ["1160064457546113026", ["AI Canvas"]],
  ["1570889834876526595", ["WasItAIGenerated"]],
  ["1917818664801206272", ["Rankdawn"]],
  ["9550352", ["Mima"]],
  ["1354758335720009728", ["TwinTone"]],
  ["97205267", ["AI co-scientist", "AMIE"]],
  ["10162102", ["issue_autofix"]],
  ["389681470", ["Kody"]],
  ["10230812", ["Tidewave"]],
  ["3222018178", ["Figure Helix"]],
  ["35803", ["iMCP"]],
  ["28870687", ["Laravel AI SDK"]],
  ["285428413", ["Zoo Design Studio"]],
  ["3374231", ["IrnBru"]],
  ["668863", ["Vercel Agent"]],
  ["1365020011123773442", ["Hermes Agent"]],
  ["884406703", ["Featherless.ai"]],
  ["2385913832", ["Letta"]],
  ["5483052", ["Glif"]],
  ["2353861069", ["Make Sense"]],
  ["557902603", ["timm"]],
  ["834956706", ["SupportFast"]],
  ["788107483306942464", ["Runway"]],
  ["29239591", ["MCP Agent Mail"]],
  ["240008974", ["ARC-AGI-3"]],
  ["89538466", ["Spellbook"]],
  ["91159914", ["IDOL Commons"]],
  ["79957442", ["Lovable"]],
  ["9533042", ["Brave Leo"]],
  ["14660297", ["Peacock for Claude", "AI Ready"]],
  ["91646306", ["Review Central"]],
  ["9973082", ["PRzilla"]],
  ["14835908", ["Air"]],
  ["11322372", ["Signed"]],
  ["58784294", ["Scenario"]],
  ["249552023", ["Persi", "SpecWeave"]],
  ["972069545363017728", ["Voicy", "RomeoSEO"]],
  ["1310309538", ["Radar Lab"]],
  ["100599752", ["Jasper"]],
  ["1102622174274310149", ["PufferLib"]],
  ["15780523", ["Talon"]],
  ["1543121", ["LifeOS", "Fabric"]],
  ["14057543", ["Agent Buddy"]],
  ["34269907", ["OKBrain Harness"]],
  ["67653490", ["Surge AI"]],
  ["900948658299953152", ["world-taste", "pixel-taste"]],
  ["34786569", ["Magai"]],
  ["1227148724557598720", ["Rezi"]],
  ["5685522", ["Grunt Bench"]],
  ["7129932", ["MLX", "node-mlx", "Chie"]],
  ["23302930", ["term-llm"]],
  ["2972744345", ["Handwired"]],
  ["14788250", ["Schematik"]],
  ["85343092", ["WakaTime"]],
  ["45217765", ["MechBench"]],
  ["1214851", ["Cotton"]],
  ["1836078160653246464", ["CrusaderBench"]],
  ["1987422853269233707", ["RecruitAffiliates"]],
  ["248815441", ["Kōlea"]],
  ["1493071", ["Notion Agent"]],
  ["3291691", ["8090"]],
  ["9551792", ["Dagger"]],
  ["915264349", ["Minecraft Agent Swarm"]],
  ["268705815", ["t0ggles"]],
  ["122053508", ["Temporal"]],
  ["14710664", ["Flighty"]],
  ["15524875", ["Circe"]],
  ["1993565247639371781", ["RedFox Agent Plugins"]],
  ["1091048659284721664", ["BuildBase"]],
  ["772096081", ["BloodQL"]],
  ["451874359", ["HandWrought"]],
  ["821545835389485056", ["Gear Shift AI"]],
  ["960205532", ["HMU"]],
  ["871750791706681345", ["Video to Skill"]],
  ["1430917412451360768", ["Greenwash", "Rewind Director"]],
  ["942382652694282240", ["Jot"]],
  ["1718885711276134400", ["Make Agent Fast"]],
  ["2110241", ["HiDock"]],
  ["1004659232631861248", ["SnapPile"]],
  ["1316064120", ["Rehearse"]],
  ["2859390582", ["DeskKeeper", "SiteSeed", "StreakPlan", "HookPlaybook"]],
  ["485519497", ["Codex Limits", "Murmurd"]],
  ["1691821349566631936", ["RAG Config Lab", "AI Debate Arena"]],
  ["2591804196", ["NoBurn"]],
  ["1946270459110301696", ["Orchestrator"]],
  ["1444536780372467722", ["Nova"]],
  ["3827710402", ["Guard Skills", "Delegate Skills"]],
  ["1733127218987982849", ["Customa"]],
  ["2331400403", ["GoLongtail"]],
  ["706585611013066753", ["LitPost"]],
  ["825500256", ["Supaslides"]],
  ["349957702", ["PostFast", "SendHeron"]],
  ["375849578", ["GuruSup"]],
  ["2381762070", ["Ontor"]],
  ["806058672619212800", ["Mistral Large 4", "Voxtral"]],
  ["1526312725", ["PushyCMO"]],
  ["10580512", ["Dust"]],
  ["1480815621076049920", ["FounderDesk Margin", "GrowthX"]],
  ["1679450770448732160", ["Cullibrate"]],
  ["342578839", ["Nabla"]],
  ["1767029215688286208", ["Plany"]],
  ["1775774741061656576", ["Hundrd", "Routine AI"]],
  ["2832427459", ["How for Cursor", "Noodle"]],
  ["1097821544", ["Trezio"]],
  ["1174897878398976000", ["RecallAI", "AI CV Critic"]],
  ["2020417140688400384", ["Otlet"]],
  ["1671265166753710080", ["CiteGPT"]],
  ["2068311349222924288", ["Cask Studio"]],
  ["1577595947793645568", ["BoringOnePage"]],
  ["22930532", ["Gressio"]],
  ["1841413938069602304", ["Maniza"]],
  ["1099809385398841344", ["Loura AI"]],
  ["618868451", ["promptman-test", "KaneLoop"]],
  ["1985827750515720192", ["MinionArts"]],
  ["1864353928001015809", ["HiringAnt", "RentPrompts"]],
  ["1850138735309930496", ["Summit AI Notes"]],
  ["2005682764725772295", ["PostCred"]],
  ["1926342211353837568", ["Presence"]],
  ["190493046", ["ClipBo", "LiveTranslate Overlay"]],
  ["1760527642619514880", ["TrenTorch"]],
  ["1723615060709494784", ["Alchemyst AI"]],
  ["1635008213023170560", ["PatientGPT"]],
  ["2092824800666497024", ["phi coding agent"]],
  ["1389815582334218243", ["EasyProcure"]],
  ["2200516093", ["Layerize"]],
  ["1811129640821399552", ["ProgressFolio"]],
  ["1417911033696505860", ["Podsqueeze", "Audio Enhancer", "Flarecut"]],
  ["1382736418930237441", ["Ottune", "PixelErase"]],
  ["1730972369253212160", ["gitmuse"]],
  ["2010471638924722176", ["Dot for macOS", "Gistsmith", "Cognitive Codebase Matrix"]],
  ["95311965", ["Capitaale"]],
  ["1384930157136318465", ["Magnetic", "QuizPrep"]],
  ["1908568694810087424", ["Besidka"]],
  ["1991453673386573824", ["MarketHQ"]],
  ["14007802", ["GoShipped", "Quothly"]],
  ["2081775833056972801", ["Übungszeit"]],
  ["16684495", ["Skillsight"]],
  ["456421115", ["pi-fusion", "Buddy ESP32 Signal"]],
  ["54013365", ["O2OBOTS"]],
  ["1729907218487611392", ["Steward", "Fainance"]],
  ["1305912725537783808", ["Notiky"]],
  ["1350384906766061568", ["RankBuddy"]],
  ["2793230414", ["Aetrix"]],
  ["2019393542938918913", ["Spectr", "Resolut"]],
  ["2068453732434513920", ["ChatBakers"]],
  ["1298240486273101827", ["ChatSEO"]],
  ["1991205418094456832", ["Build Tailored Resume"]],
  ["923584860", ["AICamp"]],
  ["338266323", ["Tuton AI"]],
  ["1131253583658323968", ["Tensol"]],
  ["1828743658994040833", ["VOKS"]],
  ["456966378", ["RealtyOps"]],
  ["3159091102", ["Dezygn"]],
  ["1381246436973686788", ["Lumah"]],
  ["299607676", ["DerrickCPP"]],
  ["1837022309800103936", ["BotSees", "SnapCanvas"]],
  ["460175871", ["Agentic Development Framework"]],
  ["1348438177", ["VamosPRO"]],
  ["1071513904705081346", ["Queryna"]],
  ["1653468054708207643", ["Esquseo"]],
  ["1010237522843197440", ["Agentic UI"]],
  ["1944683302419595264", ["Roamer"]],
  ["837377461490966530", ["T1dApp"]],
  ["2234239250", ["EchoAI"]],
  ["1945438334966460416", ["Misaki Studio"]],
  ["1479773051294298113", ["Idearify"]],
  ["1521276848507817985", ["FusionMCP", "Liroo"]],
  ["1203723517629325312", ["Mercon.ai"]],
  ["1943716107795238915", ["myjobb AI"]],
  ["1910356675996860416", ["Coral Terminal"]],
  ["1856553601583460352", ["Eloqra"]],
  ["944483519039922178", ["Faceless"]],
  ["1018875718120296448", ["Reachlee AI"]],
  ["1938827527994384387", ["The Artifact"]],
  ["1791100529948479489", ["Prefer"]],
  ["2905837002", ["Pokobot"]],
  ["1844017390092271616", ["Feeqd"]],
  ["1139968142703243265", ["TourSync", "Tattooist", "Insect Identifier"]],
  ["1650376699580936192", ["Sona UI"]],
  ["2729480450", ["Vocasun"]],
  ["361311792", ["Domainiom", "Postivate"]],
  ["1713767384849485824", ["OpenFix.AI"]],
  ["1457655137334333444", ["Masters AI"]],
  ["1599892120202010624", ["ShipDocs"]],
  ["2480319486", ["Marketing Skills"]],
  ["1409436325", ["Traccia"]],
  ["1857516996755165184", ["Feectory"]],
  ["1184383192058519552", ["DobroDesk"]],
  ["2030572533251006464", ["Localdock", "Build Mac App"]],
  ["2080391252806184960", ["Fyslide", "LocalASO"]],
  ["1768960564070424576", ["Evidella", "App Preview Video"]],
  ["993110802", ["Excerpo AI"]],
  ["1107539185563590656", ["seenode"]],
  ["894590724322213888", ["Anthony Fu’s Skills"]],
  ["1514266603080548357", ["vue-skills"]],
  ["1783584819735343106", ["Walnut AI"]],
  ["1925532009725571072", ["Picmim"]],
  ["2059511261872656386", ["Meali", "AdPilot MCP", "Contract Analyzer", "SleepLink"]],
  ["1531753697436368896", ["Funizy", "OwnPod"]],
  ["1546431284041469952", ["FarmerBench", "skillenv"]],
  ["1599526746117722112", ["FAST/OS"]],
  ["1242311710960021505", ["Ampere"]],
  ["1528943930028355584", ["Slate"]],
  ["1809072881709821952", ["OldMate"]],
  ["101198215", ["Microlink"]],
  ["887701094884880385", ["One Design"]],
  ["227512407", ["Postede"]],
  ["1827630563966251008", ["Supahelp"]],
  ["1897807821216878592", ["Revertix"]],
  ["1693348398873681920", ["LightUGC"]],
  ["1412380177703702528", ["Detectif.ai"]],
  ["913499519593172992", ["Pond AI"]],
  ["81775512", ["A2A PHP", "Diagnose Cursor Crash"]],
  ["17650681", ["Moonstone"]],
  ["829651460795277312", ["Molted Email"]],
  ["630182011", ["SavedHub"]],
  ["8781682", ["Lathe"]],
  ["1292698981571727361", ["Rank-Hub"]],
  ["802798065761406976", ["Morphic"]],
  ["270428735", ["Avocado AI"]],
  ["2013369544639684608", ["MailBridge"]],
  ["374020612", ["Ferrel", "UXMagic"]],
  ["1777423933647503360", ["Amatra"]],
  ["703548055", ["Caption Creator"]],
  ["2096953966663745536", ["Pulse SDK"]],
  ["1496443494776205316", ["maubot-fedora-contrib"]],
  ["1337016395050209280", ["ThumblifyAI"]],
  ["791392986", ["Superscribe", "VoxConvo"]],
  ["2354260247", ["MentionsAPI", "LandKit"]],
  ["57283046", ["Gyde"]],
  ["1421843768475533315", ["Captureze"]],
  ["986522701580984320", ["Scribetape"]],
  ["2056747633725804544", ["DodoPrep"]],
  ["961932682493091840", ["Alokai"]],
  ["1151425052942000128", ["Flowbite MCP"]],
  ["905338848447627264", ["Supabase Assistant"]],
  ["108987106", ["Nuvio"]],
  ["714384529495105537", ["MyMenu"]],
  ["1162775414768635909", ["Docny"]],
  ["845896752783937537", ["Planes Agent Kit"]],
  ["1695257180", ["VibeTwin"]],
  ["1937476938551218176", ["GRAI Voice Bench"]],
  ["1184396023151714304", ["Eureka"]],
  ["813021076393443328", ["CookThis", "Meni"]],
  ["8293072", ["SuperChild"]],
  ["1605955089822277634", ["SquidX", "Fromly"]],
  ["1120682963165949952", ["Hardal MCP"]],
  ["1488577826374795267", ["Pingo"]],
  ["1505078587057229827", ["Zepqora"]],
  ["22716716", ["MaybeUndo"]],
  ["99577810", ["Vistaran AI Node"]],
  ["1714659670248349696", ["Overload"]],
  ["922500103570522114", ["Vaani"]],
  ["1905970540403470337", ["Cue"]],
  ["1333022625216360455", ["CareTalk"]],
  ["1847076633184030724", ["Raylight"]],
  ["1456938774802284551", ["Clip Utils"]],
  ["2072217036512731136", ["ToneScribe"]],
  ["2082391845338783744", ["SwarmPane"]],
  ["330942076", ["Bereah"]],
  ["305049198", ["BesTest"]],
  ["3246815913", ["RoomGPT", "RestorePhotos", "LlamaCoder"]],
  ["1215867524861943808", ["Crayon"]],
  ["1450388034050879489", ["Cekura Bench"]],
  ["82497649", ["Phonic"]],
  ["1074448308578336768", ["Memo"]],
  ["1870923516675289088", ["Jevmeter"]],
  ["152108221", ["zerolang", "agent-browser", "json-render"]],
  ["1728160536", ["Stitch SDK"]],
  ["2606432720", ["Agentation", "Stageshow"]],
  ["31032895", ["PaperQA"]],
  ["970818500", ["Compound Writing"]],
  ["2914778029", ["KRNL OS"]],
  ["1658829246", ["Embo Cortex"]],
  ["229021888", ["prompts.chat"]],
  ["2036503273591676928", ["Pune Events"]],
  ["435945593", ["WarpFusion", "ArcaneGAN"]],
  ["886311068", ["Edge0"]],
  ["2015234942213783552", ["Miso One"]],
  ["706960089257787392", ["Ciridae"]],
  ["481229497", ["FormNX"]],
  ["1459168397523140614", ["Freefall", "Looot"]],
  ["1175747039390588928", ["EchoTrust AI"]],
  ["914061", ["Box AI"]],
  ["992126114", ["Stately Agent"]],
  ["1231267366262247425", ["HeySpring"]],
  ["1998221941300490241", ["Hermes Dreaming", "Hermes Vault"]],
] as const;
const people = associations.map(([x_user_id], index) => creator({
  x_user_id, handle: `Maker_${String(index).padStart(4, "0")}`, display_name: `Person ${String(index).padStart(4, "0")}`, language: "en",
}));
const entries = wishlistEntries(people);

it("只为名单中的公开创作者生成独立产品入口，保持原始 ID 精度", () => {
  const others = [creator(), creator({ x_user_id: "1953337039510003713", handle: "Other" })];
  expect(wishlistEntries(others)).toEqual([]);
  const count = associations.flatMap(([, products]) => products).length;
  expect(entries).toHaveLength(count);
  expect(new Set(entries.map(item => item.name)).size).toBe(count);
  associations.forEach(([, products], index) => {
    expect(entries.filter(item => item.handle === people[index].handle).map(item => item.name)).toEqual(products);
  });
  for (const entry of entries) {
    expect(existsSync(`public/ai-products/${entry.icon}.svg`)).toBe(true);
    expect(englishTopics[entry.topics]).toMatch(/^[^\p{Script=Han}]+$/u);
    expect(entry).not.toHaveProperty("ownerId");
    expect(entry).not.toHaveProperty("x_user_id");
    expect(entry).not.toHaveProperty("service_board");
  }
});

it("隐藏负责人时同时撤下该账号的所有产品，保留其他产品", () => {
  const owner = entries.find(item => item.name === "LangChain")!.handle;
  const remaining = wishlistEntries(people.map(person =>
    person.handle === owner ? { ...person, claim_status: "hidden" as const } : person
  ));
  expect(remaining.map(item => item.name)).toEqual(
    entries.map(item => item.name).filter(name => !["LangChain", "LangSmith"].includes(name)),
  );
});

it("按产品、公司别名、账号和建议方向搜索，可与分类组合", () => {
  const names = (q: string) => filterWishes(entries, q, "全部").map(item => item.name);
  expect(names("  ｃｌＡｕＤｅ-code  ")).toEqual(["Claude Code"]);
  expect(names("Le Chat")).toEqual(["Mistral Vibe"]);
  expect(names("  LE   cHaT ")).toEqual(["Mistral Vibe"]);
  expect(filterWishes(entries, "Le Chat", "AI 助手")).toEqual([]);
  expect(names("Claude")).toEqual(["Claude Code", "Claude", "Peacock for Claude"]);
  expect(names("Anthropic Artifacts")).toEqual(["Claude"]);
  expect(names("Command A")).toEqual(["Cohere Command"]);
  expect(names("Hugging Face")).toEqual(["Transformers"]);
  expect(names("Ruby LLM")).toEqual(["RubyLLM"]);
  expect(names("Rails 评测")).toEqual(["RubyLLM"]);
  expect(names("Cognition Desktop")).toEqual(["Devin"]);
  expect(names("微软")).toEqual(["Microsoft Copilot"]);
  expect(names("GitHub Copilot")).toEqual([]);
  expect(names("TinkerBench")).toEqual(["Tinker"]);
  expect(names("mlx_vlm")).toEqual(["MLX-VLM"]);
  expect(names("Aura.build")).toEqual(["Aura"]);
  expect(names("W&B")).toEqual(["Weights & Biases"]);
  expect(names("wandb 模型评测")).toEqual(["Weights & Biases"]);
  expect(names("weights and biases")).toEqual(["Weights & Biases"]);
  expect(names("super design")).toEqual(["Superdesign"]);
  expect(names("solo crm")).toEqual(["YouSpot"]);
  expect(names("agent-swarm.dev")).toEqual(["Agent Swarm"]);
  expect(names("on-device llm")).toEqual(["OnDevice LLM"]);
  expect(names("off view")).toEqual(["Offview"]);
  expect(names("kanban MCP")).toEqual(["Tasqex"]);
  expect(names("ASO 截图")).toEqual(["Lingue"]);
  expect(names("Turkish Fluent")).toEqual(["TurkishFluent"]);
  expect(names("francais avec marcel")).toEqual(["Français Avec Marcel"]);
  expect(names("法语 听写")).toEqual(["Français Avec Marcel"]);
  expect(names("getinboxzero")).toEqual(["Inbox Zero"]);
  expect(names("Rakazo")).toEqual(["Rakazo"]);
  expect(names("Obsidian 笔记")).toEqual(["Chat to Markdown"]);
  expect(names("Ekly.ai")).toEqual(["Ekly"]);
  expect(names("VibeCoderPlanner")).toEqual(["Vibe Coding Plan"]);
  expect(names("Gensta API")).toEqual(["Gensta.ai"]);
  expect(names("Draki 会面")).toEqual(["Draki"]);
  expect(names("GIAN")).toEqual(["Global Impact AI Navigator"]);
  expect(names("Pal Plugin")).toEqual(["Pal"]);
  expect(names("Runmeg 视频重剪")).toEqual(["Runmeg"]);
  expect(names("AgentsKart")).toEqual(["Agents-Kart"]);
  expect(names("模拟面试")).toEqual(["InterviewU"]);
  expect(names("Semantic FS")).toEqual(["SemanticFS"]);
  expect(names("Promptura")).toEqual(["Promptura"]);
  expect(names("Sectio 网页区块")).toEqual(["Sectio"]);
  expect(names("Snibet")).toEqual(["Snibet"]);
  expect(names("Zevari")).toEqual(["Zevari"]);
  expect(names("Gojiberry")).toEqual(["Gojiberry AI"]);
  expect(names("电话交办")).toEqual(["AI Errand"]);
  expect(names("Osmantic Deployment")).toEqual(["Osmantic ODS"]);
  expect(names("PDFVector")).toEqual(["PDF Vector"]);
  expect(names("Cloudroom")).toEqual(["Cloudroom"]);
  expect(names("Time VP")).toEqual(["TimeVP"]);
  expect(names("Merge Agent Handler")).toEqual(["Merge Agent Handler"]);
  expect(names("ArtsEnvoy")).toEqual(["REPPED"]);
  expect(names("Fencio")).toEqual(["Fencio"]);
  expect(names("Offrun")).toEqual(["Offrun"]);
  expect(names("Local GPT")).toEqual(["LocalGPT"]);
  expect(names("Post 2 All")).toEqual(["post2all"]);
  expect(names("Stepshots")).toEqual(["Stepshots"]);
  expect(names("Leads Rover")).toEqual(["LeadsRover"]);
  expect(names("案卷分析")).toEqual(["SPECTRE Legal"]);
  expect(names("Fibonna")).toEqual(["Fibonna"]);
  expect(names("Hype Desk")).toEqual(["HypeDesk"]);
  expect(names("Operic")).toEqual(["Operic"]);
  expect(names("Stashr")).toEqual(["Stashr"]);
  expect(names("Crew Bot")).toEqual(["CrewBot"]);
  expect(names("Focus Flow")).toEqual(["FocusFlow"]);
  expect(names("Replyless")).toEqual(["Replyless"]);
  expect(names("Tuik")).toEqual(["Tuik"]);
  expect(names("Recipe Keeper")).toEqual(["Plate"]);
  expect(names("Wander Skip")).toEqual(["Wanderskip"]);
  expect(names("消息转表格")).toEqual(["Chat2Sheet"]);
  expect(names("Long Book")).toEqual(["longbook"]);
  expect(names("Keyfold")).toEqual(["Keyfold"]);
  expect(names("Convo Sparr")).toEqual(["ConvoSparr"]);
  expect(names("AEO Flow")).toEqual(["AEOFlow"]);
  expect(names("WidgetsForNotion")).toEqual(["Widgets For Notion"]);
  expect(names("Pocket Claw")).toEqual(["PocketClaw"]);
  expect(names("Phase Proof")).toEqual(["phaseproof"]);
  expect(names("Wimi CLI")).toEqual(["Wimi"]);
  expect(names("Potluck AI")).toEqual(["Potluck"]);
  expect(names("Launch Verse")).toEqual(["Launchverse"]);
  expect(names("Uni Prep")).toEqual(["UniPrep"]);
  expect(names("User Loop")).toEqual(["UserLoop"]);
  expect(names("视频赞助")).toEqual(["dectus"]);
  expect(names("房地产文档")).toEqual(["lottum"]);
  expect(names("Velox DB")).toEqual(["VeloxDB"]);
  expect(names("ownpage")).toEqual(["own.page"]);
  expect(names("Video Draft")).toEqual(["VideoDraft"]);
  expect(names("Use CTL")).toEqual(["usectl"]);
  expect(names("JulieAI")).toEqual(["Julie AI"]);
  expect(names("LizaAI")).toEqual(["Liza AI"]);
  expect(names("UnifiedAI")).toEqual(["Unified AI"]);
  expect(names("Action Clip")).toEqual(["ActionClip"]);
  expect(names("Go Publish")).toEqual(["GoPublish"]);
  expect(names("AltMagic")).toEqual(["Alt Magic"]);
  expect(names("Mind Stamp")).toEqual(["Mindstamp"]);
  expect(names("Get Traffic Fast")).toEqual(["GetTrafficFast"]);
  expect(names("Front Man")).toEqual(["Frontman"]);
  expect(names("涂色书")).toEqual(["Doodlyo"]);
  expect(names("Calendar Zero")).toEqual(["calendar0"]);
  expect(names("Shadow Git")).toEqual(["ShadowGit"]);
  expect(names("BeUnderwater")).toEqual(["Be Underwater"]);
  expect(names("Moon Rank")).toEqual(["Moonrank"]);
  expect(names("Warm Desk")).toEqual(["WarmDesk"]);
  expect(names("Plan Moon")).toEqual(["PlanMoon"]);
  expect(names("Query Dive")).toEqual(["QueryDive"]);
  expect(names("Auto Doc Parse")).toEqual(["AutoDocParse"]);
  expect(names("AgentOffice")).toEqual(["Agent Office"]);
  expect(names("Shepetal")).toEqual(["shepetal"]);
  expect(names("Jerry Can")).toEqual(["jerrycan"]);
  expect(names("Cross Publish")).toEqual(["Crosspublish"]);
  expect(names("Apps Golem")).toEqual(["AppsGolem"]);
  expect(names("Cartha")).toEqual(["Cartha"]);
  expect(names("Bonds Chat")).toEqual(["Bonds"]);
  expect(names("Dialog 365")).toEqual(["Dialog365"]);
  expect(names("SIP RTC")).toEqual(["SIPRTC"]);
  expect(names("Alfera")).toEqual(["Alfera"]);
  expect(names("HowseenAI")).toEqual(["Howseen AI"]);
  expect(names("Alpha Mothers")).toEqual(["AlphaMa"]);
  expect(names("SocialKirin")).toEqual(["Social Kirin"]);
  expect(names("观众留存")).toEqual(["Viewlio"]);
  expect(names("Invited Labs")).toEqual(["Invited"]);
  expect(names("Better Image")).toEqual(["BetterImage"]);
  expect(names("ConcordAI")).toEqual(["Concord AI"]);
  expect(names("Gen Look")).toEqual(["Genlook"]);
  expect(names("Rapid Form")).toEqual(["RapidForm"]);
  expect(names("Reddit Grow")).toEqual(["RedditGrow"]);
  expect(names("Noodl Box")).toEqual(["noodlbox"]);
  expect(names("ShipSafeAI")).toEqual(["ShipSafe AI"]);
  expect(names("AgentActionFirewall")).toEqual(["Agent Action Firewall"]);
  expect(names("会面选址")).toEqual(["Vitly"]);
  expect(names("Melso AI")).toEqual(["Melso"]);
  expect(names("AcquireScout")).toEqual(["Acquire Scout"]);
  expect(names("RankXAI")).toEqual(["RankX AI"]);
  expect(names("VoiceAIPortal")).toEqual(["Voice AI Portal"]);
  expect(names("手机审阅")).toEqual(["ChatView"]);
  expect(names("Selka AI")).toEqual(["Selka"]);
  expect(names("Nems Terminal")).toEqual(["Nems"]);
  expect(names("MeetAugust")).toEqual(["August"]);
  expect(names("Context Bolt SEO")).toEqual(["ContextBolt SEO"]);
  expect(names("ContextBoard")).toEqual(["Context Board"]);
  expect(names("书签整理")).toEqual(["ContextBolt Bookmarks"]);
  expect(names("Meeter Go")).toEqual(["meetergo"]);
  expect(names("PostWyse")).toEqual(["Wysera"]);
  expect(names("Kalent AI")).toEqual(["Kalent"]);
  expect(names("Release Rocket")).toEqual(["ReleaseRocket"]);
  expect(names("AI Lazy Setup")).toEqual(["SAGLY"]);
  expect(names("Rainfrog AI")).toEqual(["Rainfrog"]);
  expect(names("Botric AI")).toEqual(["Botric"]);
  expect(names("Barber Receptionist")).toEqual(["BarberReceptionist"]);
  expect(names("穿搭预览")).toEqual(["OutFy"]);
  expect(names("Calorie Cam")).toEqual(["CalorieCam"]);
  expect(names("现场图像")).toEqual(["Blinkin"]);
  expect(names("Polar Cut")).toEqual(["Polarcut"]);
  expect(names("Bold Bobbin")).toEqual(["Boldbobbin"]);
  expect(names("简历检查")).toEqual(["Versadox"]);
  expect(names("BuiltNew")).toEqual(["built.new"]);
  expect(names("Lyvia Art")).toEqual(["Lyvia"]);
  expect(names("应用诊断")).toEqual(["Devo"]);
  expect(names("发布后检查")).toEqual(["SERPsmith"]);
  expect(names("Focus Claw")).toEqual(["FocusClaw"]);
  expect(names("版本日志")).toEqual(["Repo-st"]);
  expect(names("Krawl Up")).toEqual(["Krawlup"]);
  expect(names("光标动画")).toEqual(["Clicky for Mac (VamC)"]);
  expect(names("Conch Agent")).toEqual(["Conch"]);
  expect(names("榜单初稿")).toEqual(["Billionhands"]);
  expect(names("讨论画布")).toEqual(["Grammar"]);
  expect(names("Verant AI")).toEqual(["Verant"]);
  expect(names("Agent Forge")).toEqual(["AgentForge"]);
  expect(names("跨窗口队列")).toEqual(["Zeda"]);
  expect(names("竖屏构图")).toEqual(["Short.now"]);
  expect(names("增删对照")).toEqual(["Humanize AI Writer"]);
  expect(names("Token Nations")).toEqual(["TokenNations"]);
  expect(names("端口占用")).toEqual(["AgentCenter"]);
  expect(names("Braus AI")).toEqual(["Braus"]);
  expect(names("失败案例")).toEqual(["Retrospecty"]);
  expect(names("职位重排")).toEqual(["GigScout"]);
  expect(names("BoldVideo")).toEqual(["Bold Video"]);
  expect(names("竖屏排期")).toEqual(["MarsClip"]);
  expect(names("训练照片")).toEqual(["GainFrame"]);
  expect(names("Orbit Agents")).toEqual(["OrbitAgents"]);
  expect(names("LocalBakery")).toEqual(["Local Bakery"]);
  expect(names("休眠控制")).toEqual(["Perked"]);
  expect(names("摘要格式")).toEqual(["VideoTranslatorAI"]);
  expect(names("Resume Geni")).toEqual(["ResumeGeni"]);
  expect(names("照片建模")).toEqual(["Reforgers"]);
  expect(names("Upper Search")).toEqual(["UpperSearch"]);
  expect(names("终端切换")).toEqual(["Allowbar"]);
  expect(names("网站短片")).toEqual(["Sitemotion"]);
  expect(names("渲染评分")).toEqual(["CharacterLab"]);
  expect(names("TimotheAI")).toEqual(["Timothe AI"]);
  expect(names("酒店接待")).toEqual(["Ai Kosmo"]);
  expect(names("解说稿审阅")).toEqual(["DistilBook"]);
  expect(names("书稿翻译")).toEqual(["Booklingua"]);
  expect(names("执行器缓存")).toEqual(["Celesto CI"]);
  expect(names("流式回复")).toEqual(["Freegate"]);
  expect(names("共享预算")).toEqual(["Puchi"]);
  expect(names("模型准入")).toEqual(["Cortex AI Gateway"]);
  expect(names("情感倾向")).toEqual(["Writesonic"]);
  expect(names("TraceBench")).toEqual(["Particle"]);
  expect(names("灵感图")).toEqual(["Midjourney"]);
  expect(names("文档聚类")).toEqual(["BERTopic"]);
  expect(names("AutoScientist")).toEqual(["Adaption"]);
  expect(names("风险标签")).toEqual(["Senix"]);
  expect(names("对话剪辑")).toEqual(["VibeFrames"]);
  expect(names("来电分流")).toEqual(["Evercall"]);
  expect(names("Open Cog Hyperon")).toEqual(["OpenCog Hyperon"]);
  expect(names("振荡器模型")).toEqual(["Un-0"]);
  expect(names("Zoom Companion")).toEqual(["Zoom AI Companion"]);
  expect(names("State Fold")).toEqual(["Statefold"]);
  expect(names("SoundNative")).toEqual(["Sound Native"]);
  expect(names("品牌样式")).toEqual(["Monocards"]);
  expect(names("跟进审批")).toEqual(["SoftSync"]);
  expect(names("个人食谱集")).toEqual(["ask.recipes"]);
  expect(names("SWEagent")).toEqual(["SWE-agent"]);
  expect(names("程序重建")).toEqual(["ProgramBench"]);
  expect(names("人像风格")).toEqual(["AI Selfie Studio"]);
  expect(names("需求推敲")).toEqual(["gstack"]);
  expect(names("决策检索")).toEqual(["GBrain"]);
  expect(names("环境证明")).toEqual(["NEAR AI Cloud"]);
  expect(names("隐私对话")).toEqual(["NEAR AI Private Chat"]);
  expect(names("AmpCode")).toEqual(["Amp"]);
  expect(names("审查范围")).toEqual(["Depot Review Agents"]);
  expect(names("技能组合")).toEqual(["Superpowers"]);
  expect(names("Rin Help")).toEqual(["Rinhelp"]);
  expect(names("Physical Intelligence")).toEqual(["Physical Intelligence π"]);
  expect(names("机器人控制")).toEqual(["Physical Intelligence π"]);
  expect(names("模型提及")).toEqual(["AEOMaster"]);
  expect(names("地点口碑")).toEqual(["TrustScope"]);
  expect(names("Orca Power Sessions")).toEqual(["Power Sessions"]);
  expect(names("门店调拨")).toEqual(["Mountin"]);
  expect(names("作品匹配")).toEqual(["WorkGo"]);
  expect(names("原型评论")).toEqual(["Inflight"]);
  expect(names("locktfin")).toEqual(["locktfin"]);
  expect(names("文案对照")).toEqual(["INFLU"]);
  expect(names("自拍参考")).toEqual(["DanteShot"]);
  expect(names("播客转写")).toEqual(["Transistor", "Podsqueeze"]);
  expect(names("组间计时")).toEqual(["gymclaw"]);
  expect(names("AICanvas")).toEqual(["AI Canvas"]);
  expect(names("多媒体检测")).toEqual(["WasItAIGenerated"]);
  expect(names("Rank Dawn")).toEqual(["Rankdawn"]);
  expect(names("Mima Social")).toEqual(["Mima"]);
  expect(names("直播问答")).toEqual(["TwinTone"]);
  expect(names("科研假设")).toEqual(["AI co-scientist"]);
  expect(names("模拟问诊")).toEqual(["AMIE"]);
  expect(names("问题标签")).toEqual(["issue_autofix"]);
  expect(names("Kody Codes")).toEqual(["Kody"]);
  expect(names("Tidewave IDE")).toEqual(["Tidewave"]);
  expect(names("上身控制")).toEqual(["Figure Helix"]);
  expect(names("日历授权")).toEqual(["iMCP"]);
  expect(names("Laravel SDK")).toEqual(["Laravel AI SDK"]);
  expect(names("Zookeeper")).toEqual(["Zoo Design Studio"]);
  expect(names("Irn Bru")).toEqual(["IrnBru"]);
  expect(names("生产排障")).toEqual(["Vercel Agent"]);
  expect(names("智能体技能")).toEqual(["Hermes Agent"]);
  expect(names("无服务器推理")).toEqual(["Featherless.ai"]);
  expect(names("MemGPT")).toEqual(["Letta"]);
  expect(names("Glif V2")).toEqual(["Glif"]);
  expect(names("makesense.ai")).toEqual(["Make Sense"]);
  expect(names("PyTorch Image Models")).toEqual(["timm"]);
  expect(names("客服组件")).toEqual(["SupportFast"]);
  expect(names("RunwayML")).toEqual(["Runway"]);
  expect(names("文件预约")).toEqual(["MCP Agent Mail"]);
  expect(names("ARC Prize")).toEqual(["ARC-AGI-3"]);
  expect(names("合同批注")).toEqual(["Spellbook"]);
  expect(names("高斯泼溅")).toEqual(["IDOL Commons"]);
  expect(names("Lovable.dev")).toEqual(["Lovable"]);
  expect(names("标签页问答")).toEqual(["Brave Leo"]);
  expect(names("会话配色")).toEqual(["Peacock for Claude"]);
  expect(names("仓库配置生成")).toEqual(["AI Ready"]);
  expect(names("工单关联")).toEqual(["Review Central"]);
  expect(names("白板识别")).toEqual(["PRzilla"]);
  expect(names("Feldroy")).toEqual(["Air"]);
  expect(names("投资组合更新")).toEqual(["Signed"]);
  expect(names("游戏美术素材")).toEqual(["Scenario"]);
  expect(names("多助手审查")).toEqual(["Persi"]);
  expect(names("验收条件交接")).toEqual(["SpecWeave"]);
  expect(names("UseVoicy")).toEqual(["Voicy"]);
  expect(names("旧文更新")).toEqual(["RomeoSEO"]);
  expect(names("电子简报赞助")).toEqual(["Radar Lab"]);
  expect(names("Jasper Art")).toEqual(["Jasper"]);
  expect(names("PufferAI")).toEqual(["PufferLib"]);
  expect(names("Talon Voice")).toEqual(["Talon"]);
  expect(names("OurLifeOS")).toEqual(["LifeOS"]);
  expect(names("任务模板复用")).toEqual(["Fabric"]);
  expect(names("GetAgentBuddy")).toEqual(["Agent Buddy"]);
  expect(names("本地对话记录")).toEqual(["OKBrain Harness"]);
  expect(names("专家标注反馈")).toEqual(["Surge AI"]);
  expect(names("三维布景")).toEqual(["world-taste"]);
  expect(names("像素画风")).toEqual(["pixel-taste"]);
  expect(names("并排比较语气")).toEqual(["Magai"]);
  expect(names("岗位关键词")).toEqual(["Rezi"]);
  expect(names("GruntBench")).toEqual(["Grunt Bench"]);
  expect(names("统一内存计算")).toEqual(["MLX"]);
  expect(names("NodeMLX")).toEqual(["node-mlx"]);
  expect(names("原生聊天客户端")).toEqual(["Chie"]);
  expect(names("TermLLM")).toEqual(["term-llm"]);
  expect(names("可微程序转换")).toEqual(["Handwired"]);
  expect(names("硬件接线图")).toEqual(["Schematik"]);
  expect(names("编程用时统计")).toEqual(["WakaTime"]);
  expect(names("模型实验调度")).toEqual(["MechBench"]);
  expect(names("HeyCotton")).toEqual(["Cotton"]);
  expect(names("CrusaderArena")).toEqual(["CrusaderBench"]);
  expect(names("相似品牌研究")).toEqual(["RecruitAffiliates"]);
  expect(names("邮件序列编排")).toEqual(["Kōlea"]);
  expect(names("工作区页面编辑")).toEqual(["Notion Agent"]);
  expect(names("旧系统梳理")).toEqual(["8090"]);
  expect(names("Dagger CI")).toEqual(["Dagger"]);
  expect(names("MinecraftAgentSwarm")).toEqual(["Minecraft Agent Swarm"]);
  expect(names("协作项目看板")).toEqual(["t0ggles"]);
  expect(names("智能体插件版本")).toEqual(["Temporal"]);
  expect(names("桌面智能体切换")).toEqual(["Circe"]);
  expect(names("航班延误预测")).toEqual(["Flighty"]);
  expect(names("红狐创作技能")).toEqual(["RedFox Agent Plugins"]);
  expect(names("智能体授权管理")).toEqual(["BuildBase"]);
  expect(names("智能体仪表盘")).toEqual(["BloodQL"]);
  expect(names("文档内写作编辑")).toEqual(["HandWrought"]);
  expect(names("模型换挡")).toEqual(["Gear Shift AI"]);
  expect(names("附近活动匹配")).toEqual(["HMU"]);
  expect(names("教程转技能")).toEqual(["Video to Skill"]);
  expect(names("弱化断言检查")).toEqual(["Greenwash"]);
  expect(names("回顾短片剪辑")).toEqual(["Rewind Director"]);
  expect(names("本地笔记检索")).toEqual(["Jot"]);
  expect(names("客服知识审核")).toEqual(["Make Agent Fast"]);
  expect(names("会议录音转写")).toEqual(["HiDock"]);
  expect(names("截图栈")).toEqual(["SnapPile"]);
  expect(names("演讲语速分析")).toEqual(["Rehearse"]);
  expect(names("团队回复学习")).toEqual(["DeskKeeper"]);
  expect(names("站点文章规划")).toEqual(["SiteSeed"]);
  expect(names("短视频片段挑选")).toEqual(["StreakPlan"]);
  expect(names("热门表达结构")).toEqual(["HookPlaybook"]);
  expect(names("额度重置预测")).toEqual(["Codex Limits"]);
  expect(names("团队异步简报")).toEqual(["Murmurd"]);
  expect(names("检索配置评测")).toEqual(["RAG Config Lab"]);
  expect(names("辩论评委")).toEqual(["AI Debate Arena"]);
  expect(names("客户调用预算")).toEqual(["NoBurn"]);
  expect(names("智能体执行路径")).toEqual(["Orchestrator"]);
  expect(names("手机提醒助手")).toEqual(["Nova"]);
  expect(names("智能体改动复审")).toEqual(["Guard Skills"]);
  expect(names("命令行任务分派")).toEqual(["Delegate Skills"]);
  expect(names("扫码问候")).toEqual(["Customa"]);
  expect(names("品牌配色与字体")).toEqual(["Supaslides"]);
  expect(names("语音基线")).toEqual(["Ontor"]);
  expect(names("Mistral Large")).toEqual(["Mistral Large 4"]);
  expect(names("Voxtral 3.1")).toEqual(["Voxtral"]);
  expect(names("临床文书助手")).toEqual(["Nabla"]);
  expect(names("Plany Intelligence")).toEqual(["Plany"]);
  expect(names("Poteto How")).toEqual(["How for Cursor"]);
  expect(names("RAW 智能选片")).toEqual(["Cullibrate"]);
  expect(names("收藏语义搜索")).toEqual(["Trezio"]);
  expect(names("Uzair RecallAI")).toEqual(["RecallAI"]);
  expect(names("AI-CV-Critic")).toEqual(["AI CV Critic"]);
  expect(names("Otlet Plugin")).toEqual(["Otlet"]);
  expect(names("站内引用问答")).toEqual(["CiteGPT"]);
  expect(names("三维分镜预演")).toEqual(["Cask Studio"]);
  expect(names("Boring One Page")).toEqual(["BoringOnePage"]);
  expect(names("格速")).toEqual(["Gressio"]);
  expect(names("订单报价复核")).toEqual(["Maniza"]);
  expect(names("LouraAI")).toEqual(["Loura AI"]);
  expect(names("Promptman Test")).toEqual(["promptman-test"]);
  expect(names("Kane Loop")).toEqual(["KaneLoop"]);
  expect(names("短剧分镜")).toEqual(["MinionArts"]);
  expect(names("Hiring Ant")).toEqual(["HiringAnt"]);
  expect(names("Rent Prompts")).toEqual(["RentPrompts"]);
  expect(names("Summit Notes")).toEqual(["Summit AI Notes"]);
  expect(names("一周口述起稿")).toEqual(["PostCred"]);
  expect(names("Adit Presence")).toEqual(["Presence"]);
  expect(names("剪贴板快捷操作")).toEqual(["ClipBo"]);
  expect(names("LiveTransOverlay")).toEqual(["LiveTranslate Overlay"]);
  expect(names("Tren Torch")).toEqual(["TrenTorch"]);
  expect(names("Alchemyst Labs")).toEqual(["Alchemyst AI"]);
  expect(names("K Health")).toEqual(["PatientGPT"]);
  expect(names("pulseaiclub")).toEqual(["phi coding agent"]);
  expect(names("采购单草稿")).toEqual(["EasyProcure"]);
  expect(names("Layerize PSD")).toEqual(["Layerize"]);
  expect(names("Progress Folio")).toEqual(["ProgressFolio"]);
  expect(names("Pod Squeeze")).toEqual(["Podsqueeze"]);
  expect(names("AudioEnhancer")).toEqual(["Audio Enhancer"]);
  expect(names("Flare Cut")).toEqual(["Flarecut"]);
  expect(names("Ottune GEO")).toEqual(["Ottune"]);
  expect(names("Pixel Erase")).toEqual(["PixelErase"]);
  expect(names("Git Muse")).toEqual(["gitmuse"]);
  expect(names("Senol Dot")).toEqual(["Dot for macOS"]);
  expect(names("Gist Smith")).toEqual(["Gistsmith"]);
  expect(names("代码结构图")).toEqual(["Cognitive Codebase Matrix"]);
  expect(names("塞尔维亚发票")).toEqual(["Capitaale"]);
  expect(names("Magnetic Speech")).toEqual(["Magnetic"]);
  expect(names("Quiz Prep")).toEqual(["QuizPrep"]);
  expect(names("Besidka Chat")).toEqual(["Besidka"]);
  expect(names("Market HQ")).toEqual(["MarketHQ"]);
  expect(names("Go Shipped")).toEqual(["GoShipped"]);
  expect(names("语录检索")).toEqual(["Quothly"]);
  expect(names("Uebungszeit")).toEqual(["Übungszeit"]);
  expect(names("Skill Sight")).toEqual(["Skillsight"]);
  expect(names("Pi Fusion")).toEqual(["pi-fusion"]);
  expect(names("tjansn Buddy")).toEqual(["Buddy ESP32 Signal"]);
  expect(names("O2O Bots")).toEqual(["O2OBOTS"]);
  expect(names("邮件任务原型")).toEqual(["Steward"]);
  expect(names("F-AI-nance")).toEqual(["Fainance"]);
  expect(names("Notiky MCP")).toEqual(["Notiky"]);
  expect(names("Rank Buddy")).toEqual(["RankBuddy"]);
  expect(names("Aetrix MCP")).toEqual(["Aetrix"]);
  expect(names("Spectr PM")).toEqual(["Spectr"]);
  expect(names("Resolut AI")).toEqual(["Resolut"]);
  expect(names("Chat Bakers")).toEqual(["ChatBakers"]);
  expect(names("Chat SEO")).toEqual(["ChatSEO"]);
  expect(names("Sankai Resume")).toEqual(["Build Tailored Resume"]);
  expect(names("AICamp Teamspace")).toEqual(["AICamp"]);
  expect(names("Vaaryan")).toEqual(["Tuton AI"]);
  expect(names("硬件需求追踪")).toEqual(["Tensol"]);
  expect(names("Voks Voice")).toEqual(["VOKS"]);
  expect(names("Realty Ops")).toEqual(["RealtyOps"]);
  expect(names("Dezygn Awa")).toEqual(["Dezygn"]);
  expect(names("Lumah Journal")).toEqual(["Lumah"]);
  expect(names("Derrick.cpp")).toEqual(["DerrickCPP"]);
  expect(names("Bot Sees")).toEqual(["BotSees"]);
  expect(names("Snap Canvas")).toEqual(["SnapCanvas"]);
  expect(names("Tolga ADF")).toEqual(["Agentic Development Framework"]);
  expect(names("板式网球")).toEqual(["VamosPRO"]);
  expect(names("Queryna MCP")).toEqual(["Queryna"]);
  expect(names("Esquseo AI")).toEqual(["Esquseo"]);
  expect(names("AgenticUI")).toEqual(["Agentic UI"]);
  expect(names("Roamer Travel Planner")).toEqual(["Roamer"]);
  expect(names("T1d App")).toEqual(["T1dApp"]);
  expect(names("Loopxo")).toEqual(["EchoAI"]);
  expect(names("MisakiStudio")).toEqual(["Misaki Studio"]);
  expect(names("Spark AI")).toEqual(["Idearify"]);
  expect(names("Fusion 360 MCP")).toEqual(["FusionMCP"]);
  expect(names("Liroo Project")).toEqual(["Liroo"]);
  expect(names("Mercon B2B")).toEqual(["Mercon.ai"]);
  expect(names("myjobb.ai")).toEqual(["myjobb AI"]);
  expect(names("Coral Mac")).toEqual(["Coral Terminal"]);
  expect(names("Eloqra Chat")).toEqual(["Eloqra"]);
  expect(names("Faceless.so")).toEqual(["Faceless"]);
  expect(names("ReachleeAI")).toEqual(["Reachlee AI"]);
  expect(names("theartifact.art")).toEqual(["The Artifact"]);
  expect(names("TryPrefer")).toEqual(["Prefer"]);
  expect(names("Poko Bot")).toEqual(["Pokobot"]);
  expect(names("FeeqdKit")).toEqual(["Feeqd"]);
  expect(names("TourSync App")).toEqual(["TourSync"]);
  expect(names("Tattooist AI")).toEqual(["Tattooist"]);
  expect(names("Insect Identifier Bug AI")).toEqual(["Insect Identifier"]);
  expect(names("SonaUI")).toEqual(["Sona UI"]);
  expect(names("Vocasun SRS")).toEqual(["Vocasun"]);
  expect(names("Domainiom AI")).toEqual(["Domainiom"]);
  expect(names("Postivate AI")).toEqual(["Postivate"]);
  expect(names("OpenFix AI")).toEqual(["OpenFix.AI"]);
  expect(names("Masters.chat")).toEqual(["Masters AI"]);
  expect(names("ShipDocs.sh")).toEqual(["ShipDocs"]);
  expect(names("MarketingSkills")).toEqual(["Marketing Skills"]);
  expect(names("Traccia AI")).toEqual(["Traccia"]);
  expect(names("Feectory AI")).toEqual(["Feectory"]);
  expect(names("Dobro Desk")).toEqual(["DobroDesk"]);
  expect(names("Localdock Dev")).toEqual(["Localdock"]);
  expect(names("Buildmac.app")).toEqual(["Build Mac App"]);
  expect(names("Fy Slide")).toEqual(["Fyslide"]);
  expect(names("Local ASO Mac")).toEqual(["LocalASO"]);
  expect(names("Evidella RFP")).toEqual(["Evidella"]);
  expect(names("App Preview Skill")).toEqual(["App Preview Video"]);
  expect(names("ExcerpoAI")).toEqual(["Excerpo AI"]);
  expect(names("seenode MCP")).toEqual(["seenode"]);
  expect(names("Antfu Skills")).toEqual(["Anthony Fu’s Skills"]);
  expect(names("VueJS AI Skills")).toEqual(["vue-skills"]);
  expect(names("Walnut Network")).toEqual(["Walnut AI"]);
  expect(names("Picmim MCP")).toEqual(["Picmim"]);
  expect(names("Meali Food Journal")).toEqual(["Meali"]);
  expect(names("AdPilotMCP")).toEqual(["AdPilot MCP"]);
  expect(names("ContractAnalyzer")).toEqual(["Contract Analyzer"]);
  expect(names("Sleep Link CPAP")).toEqual(["SleepLink"]);
  expect(names("Funizy AI Travel")).toEqual(["Funizy"]);
  expect(names("Own Pod")).toEqual(["OwnPod"]);
  expect(names("Farmer Bench")).toEqual(["FarmerBench"]);
  expect(names("skillenv CLI")).toEqual(["skillenv"]);
  expect(names("Swenson FAST")).toEqual(["FAST/OS"]);
  expect(names("Ampere.sh")).toEqual(["Ampere"]);
  expect(names("UseSlate")).toEqual(["Slate"]);
  expect(names("AskOldMate")).toEqual(["OldMate"]);
  expect(names("Microlink.io")).toEqual(["Microlink"]);
  expect(names("OneDesign Studio")).toEqual(["One Design"]);
  expect(names("Postede AI")).toEqual(["Postede"]);
  expect(names("Supa Help")).toEqual(["Supahelp"]);
  expect(names("Revertix WP")).toEqual(["Revertix"]);
  expect(names("Light UGC")).toEqual(["LightUGC"]);
  expect(names("DetectifAI")).toEqual(["Detectif.ai"]);
  expect(names("JoinPond")).toEqual(["Pond AI"]);
  expect(names("A2A Laravel")).toEqual(["A2A PHP"]);
  expect(names("CursorCrash")).toEqual(["Diagnose Cursor Crash"]);
  expect(names("Moonstone Chat")).toEqual(["Moonstone"]);
  expect(names("MoltedEmail")).toEqual(["Molted Email"]);
  expect(names("Saved Hub")).toEqual(["SavedHub"]);
  expect(names("LatheApp")).toEqual(["Lathe"]);
  expect(names("RankHub")).toEqual(["Rank-Hub"]);
  expect(names("Morphic.io")).toEqual(["Morphic"]);
  expect(names("AvocadoAI")).toEqual(["Avocado AI"]);
  expect(names("UseMailbridge")).toEqual(["MailBridge"]);
  expect(names("Ferrel.ai")).toEqual(["Ferrel"]);
  expect(names("UXMagic.ai")).toEqual(["UXMagic"]);
  expect(names("Amatra.ai")).toEqual(["Amatra"]);
  expect(names("CaptionCreator")).toEqual(["Caption Creator"]);
  expect(names("PulseSDK")).toEqual(["Pulse SDK"]);
  expect(names("FedoraContribBot")).toEqual(["maubot-fedora-contrib"]);
  expect(names("Thumblify AI")).toEqual(["ThumblifyAI"]);
  expect(names("Super Scribe")).toEqual(["Superscribe"]);
  expect(names("Vox Convo")).toEqual(["VoxConvo"]);
  expect(names("Mentions API")).toEqual(["MentionsAPI"]);
  expect(names("LandKit.pro")).toEqual(["LandKit"]);
  expect(names("GydeAI")).toEqual(["Gyde"]);
  expect(names("Captureze.com")).toEqual(["Captureze"]);
  expect(names("Scribetape Transcripts")).toEqual(["Scribetape"]);
  expect(names("DodoPrep Study")).toEqual(["DodoPrep"]);
  expect(names("Alokai Commerce Apps")).toEqual(["Alokai"]);
  expect(names("Flowbite Components")).toEqual(["Flowbite MCP"]);
  expect(names("Supabase AI Assistant")).toEqual(["Supabase Assistant"]);
  expect(names("Nuvio Finance")).toEqual(["Nuvio"]);
  expect(names("MyMenu Planner")).toEqual(["MyMenu"]);
  expect(names("Docny Docs")).toEqual(["Docny"]);
  expect(names("UsePlanes")).toEqual(["Planes Agent Kit"]);
  expect(names("VibeTwin Hiring")).toEqual(["VibeTwin"]);
  expect(names("GRAI Labs")).toEqual(["GRAI Voice Bench"]);
  expect(names("Eureka MD")).toEqual(["Eureka"]);
  expect(names("CookThis Recipes")).toEqual(["CookThis"]);
  expect(names("Meni Scanner")).toEqual(["Meni"]);
  expect(names("SuperChild Practice")).toEqual(["SuperChild"]);
  expect(names("SquidX Social")).toEqual(["SquidX"]);
  expect(names("Fromly Mail")).toEqual(["Fromly"]);
  expect(names("Hardal Analytics")).toEqual(["Hardal MCP"]);
  expect(names("Pingo Travel")).toEqual(["Pingo"]);
  expect(names("Zepqora Notes")).toEqual(["Zepqora"]);
  expect(names("Maybe Undo")).toEqual(["MaybeUndo"]);
  expect(names("Vistaran Node")).toEqual(["Vistaran AI Node"]);
  expect(names("Overload Mac")).toEqual(["Overload"]);
  expect(names("MyRefrence Vaani")).toEqual(["Vaani"]);
  expect(names("Cue Design")).toEqual(["Cue"]);
  expect(names("CareTalk Skynetex")).toEqual(["CareTalk"]);
  expect(names("Raylight Iris")).toEqual(["Raylight"]);
  expect(names("ClipUtils")).toEqual(["Clip Utils"]);
  expect(names("Tone Scribe")).toEqual(["ToneScribe"]);
  expect(names("Swarm Pane")).toEqual(["SwarmPane"]);
  expect(names("Bereah Study")).toEqual(["Bereah"]);
  expect(names("BesTest Jira")).toEqual(["BesTest"]);
  expect(names("Room GPT")).toEqual(["RoomGPT"]);
  expect(names("Restore Photos")).toEqual(["RestorePhotos"]);
  expect(names("Llama Coder")).toEqual(["LlamaCoder"]);
  expect(names("UseCrayon")).toEqual(["Crayon"]);
  expect(names("Cekura Voice")).toEqual(["Cekura Bench"]);
  expect(names("Phonic-1")).toEqual(["Phonic"]);
  expect(names("Sunday Robotics")).toEqual(["Memo"]);
  expect(names("Jev Meter")).toEqual(["Jevmeter"]);
  expect(names("Zero Prove")).toEqual(["zerolang"]);
  expect(names("Agent Browser CLI")).toEqual(["agent-browser"]);
  expect(names("JSON Render")).toEqual(["json-render"]);
  expect(names("Google Stitch")).toEqual(["Stitch SDK"]);
  expect(names("Agentation UI")).toEqual(["Agentation"]);
  expect(names("Stage Show")).toEqual(["Stageshow"]);
  expect(names("Paper QA")).toEqual(["PaperQA"]);
  expect(names("Every Compound")).toEqual(["Compound Writing"]);
  expect(names("KRNL Studio")).toEqual(["KRNL OS"]);
  expect(names("Cortex Humanoid")).toEqual(["Embo Cortex"]);
  expect(names("FKA Prompts")).toEqual(["prompts.chat"]);
  expect(names("Pune Calendar")).toEqual(["Pune Events"]);
  expect(names("Warp Fusion")).toEqual(["WarpFusion"]);
  expect(names("Arcane GAN")).toEqual(["ArcaneGAN"]);
  expect(names("Edge Zero")).toEqual(["Edge0"]);
  expect(names("Miso Labs")).toEqual(["Miso One"]);
  expect(names("Ciridae Business")).toEqual(["Ciridae"]);
  expect(names("FormNX AI")).toEqual(["FormNX"]);
  expect(names("Freefall Desktop")).toEqual(["Freefall"]);
  expect(names("Looot AI")).toEqual(["Looot"]);
  expect(names("Echo Trust")).toEqual(["EchoTrust AI"]);
  expect(names("Box Enterprise")).toEqual(["Box AI"]);
  expect(names("XState Agent")).toEqual(["Stately Agent"]);
  expect(names("Hey Spring")).toEqual(["HeySpring"]);
  expect(names("HermesDreaming")).toEqual(["Hermes Dreaming"]);
  expect(names("HermesVault")).toEqual(["Hermes Vault"]);
  expect(names("龙虾")).toEqual(["OpenClaw"]);
  expect(names("Dify 插件市场")).toEqual(["Dify"]);
  expect(names("Lobe Chat")).toEqual(["LobeHub"]);
  expect(names("virtual try-on")).toEqual(["FASHN AI"]);
  expect(names("llama.cpp")).toEqual(["llama.cpp"]);
  expect(names("LlamaParse")).toEqual(["LlamaIndex"]);
  expect(names("智谱")).toEqual(["GLM"]);
  expect(names("智谱GLM")).toEqual(["GLM"]);
  expect(names("谷歌 api")).toEqual(["Gemini API"]);
  expect(names("@MAKER_0003")).toEqual(["Google AI Studio", "Gemini API"]);
  expect(names("Person 0001")).toEqual(["Claude Code"]);
  expect(names("Person 0101")).toEqual(["usectl"]);
  expect(names("@MAKER_0103")).toEqual(["Liza AI"]);
  expect(names("usage limits")).toEqual(["Codex", "Codex Limits", "NoBurn"]);
  expect(names("CodexLimits")).toEqual(["Codex Limits"]);
  expect(names("Codex Limits")).toEqual(["Codex", "Codex Limits"]);
  expect(names("用量限制")).toEqual(["Codex"]);
  expect(filterWishes(entries, "Gemini", "AI 助手").map(item => item.name)).toEqual(["Gemini App"]);
  expect(filterWishes(entries, "Gemini", "模型与 API").map(item => item.name)).toEqual(["Gemini API"]);
  expect(filterWishes(entries, "Codex", "AI 助手")).toEqual([]);
});

it("中英文草稿都只提及当前账号和所选产品，打开 X 编辑器", () => {
  for (const entry of entries) {
    for (const language of ["zh", "en"] as const) {
      const url = new URL(wishIntent(entry, language));
      expect(url.origin + url.pathname).toBe("https://x.com/intent/tweet");
      expect([...url.searchParams.keys()]).toEqual(["text"]);
      const text = url.searchParams.get("text")!;
      expect(text.startsWith(`@${entry.handle} `)).toBe(true);
      expect(text.match(/@/g)).toHaveLength(1);
      expect(text).toContain(entry.name);
      expect(text).toContain(language === "zh" ? "希望" : "love to see");
      // Product names may overlap, for example Codex and Codex Limits.
      const expected = language === "zh"
        ? `@${entry.handle} 我想给 ${entry.name} 提个建议，希望能 `
        : `@${entry.handle} One thing I’d love to see in ${entry.name} is `;
      expect(text).toBe(expected);
    }
  }
});

it("改名后名片、预填账号和结构化数据同步更新，隐藏时全部撤下", async () => {
  const visible = { ...people[0], handle: "Renamed_X", display_name: "New Name" };
  const hidden = { ...people[3], claim_status: "hidden" as const };
  vi.spyOn(data, "readDataset").mockReturnValue({ creators: [visible, hidden], milestones: [] });
  vi.spyOn(language, "getI18n").mockResolvedValue(i18n("en"));
  const html = renderToStaticMarkup(await WishlistPage());
  expect(html).toContain("AI product wishlist");
  expect(html).toContain('href="/creator/Renamed_X"');
  expect(html).toContain("https://xwho.org/creator/Renamed_X");
  expect(html).toContain('"numberOfItems":2');
  expect(html.match(/https:\/\/x\.com\/intent\/tweet\?text=%40Renamed_X/g)).toHaveLength(2);
  expect(html).not.toContain(people[0].handle);
  for (const value of [hidden.x_user_id, hidden.handle, hidden.display_name, "Google AI Studio", "Gemini API"]) {
    expect(html).not.toContain(value);
  }
});
