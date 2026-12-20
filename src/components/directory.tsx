"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, Check, LayoutGrid, List, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import type { DirectoryResult } from "@/lib/data";
import type { Recommendation } from "@/lib/recommend";
import { englishExamples, examples, isQuestion, questionLimit } from "@/lib/question";
import { defaults, queryFor, readFilters, xHandleFromLink, type Filters } from "@/lib/directory-filters";
import { roleNames, roles, verticalNames, verticals } from "@/lib/schema";
import { CreatorCard } from "./creator-card";
import { Empty } from "./empty";

const suggestions = ["AI Agent", "独立开发", "出海增长", "比特币", "播客"];
const switches = [["accepting", "可站内提问"], ["claimedFirst", "已认领优先"], ["open", "正在接合作"], ["deep", "只看深度核验"]] as const;
const views = [["list", "列表视图", List], ["grid", "卡片视图", LayoutGrid]] as const;

const languages = [["zh", "中文"], ["en", "英文"], ["all", "全部语言"]] as const;
export function Directory({ initial, counts }: { initial: DirectoryResult; counts?: Record<string, DirectoryResult["counts"]> }) {
  const [filters, setFilters] = useState<Filters>(defaults);
  const [result, setResult] = useState(initial);
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [keywordMode, setKeywordMode] = useState(false);
  const [matches, setMatches] = useState<Recommendation[]>([]);
  const [coverageReason, setCoverageReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"list" | "grid">("list");
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLElement>(null);
  const role = roles.find(tag => tag === filters.role);
  const active = [
    ["role", role && roleNames[role]], ["cooperation", filters.cooperation],
    ...switches.filter(([key]) => filters[key]),
  ] as const;
  const activeOptions = active.filter(([, label]) => label).length;
  const query = queryFor(filters);

  const scope = counts?.[filters.lang] ?? initial.counts;
  const language = filters.lang === "all" ? "中英文" : filters.lang === "en" ? "英文" : "中文";
  const prompts = filters.lang === "zh" ? examples : englishExamples;
  const keywords = filters.lang === "en" ? ["FastMCP", "Claude Code", "DSPy", "Stripe"] : suggestions;
  const items = question ? matches : result.items;
  function update(next: Filters, layout = view, ask = question) {
    setQuestion(ask);
    setFilters(next);
    setView(layout);
    // Only directory keywords go into URLs. Never keep a submitted question in history.
    const url = new URL(window.location.href);
    for (const key of Object.keys(defaults)) url.searchParams.delete(key);
    new URLSearchParams(queryFor(next)).forEach((value, key) => url.searchParams.set(key, value));
    if (layout === "grid") url.searchParams.set("view", layout);
    else url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
  }
  function change<K extends keyof Filters>(key: K, value: Filters[K]) {
    update({ ...filters, page: 1, [key]: value });
  }
  function enter(value: string) {
    setText(value);
    if (!value.trim() || keywordMode || /^@[a-z0-9_]{1,15}$/i.test(value) || xHandleFromLink(value)) {
      update({ ...filters, page: 1, q: value.trim() ? value : "" }, view, "");
    }
  }
  function reset() {
    setKeywordMode(false);
    setText("");
    update(defaults, view, "");
  }
  function submit(value: string, asQuestion = !keywordMode && isQuestion(value)) {
    const input = value.trim();
    setText(input);
    if (asQuestion && input) {
      setKeywordMode(false);
      setMatches([]);
      setLoading(true);
      setRetry(n => n + 1);
      update({ ...filters, page: 1, q: "", sort: "tier", claimedFirst: false }, view, input);
    } else {
      update({ ...filters, page: 1, q: input }, view, "");
    }
    showResults();
  }
  function showResults() {
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }
  function turnPage(page: number) {
    change("page", page);
    showResults();
  }
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(window.location.search);
      const next = readFilters(params, initial.cooperationTags);
      setFilters(next);
      setText(next.q);
      setKeywordMode(false);
      setQuestion("");
      setView(params.get("view") === "grid" ? "grid" : "list");
    }
    function shortcut(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey || event.isComposing ||
        (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input, textarea, select")))) return;
      event.preventDefault();
      search.current?.focus();
    }
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("keydown", shortcut);
    };
  }, [initial]);
  useEffect(() => {
    if (!query && !question) { setResult(initial); setLoading(false); setError(""); return; }
    const controller = new AbortController();
    const signal = controller.signal;
    setLoading(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        if (question) {
          const { lang, vertical, role, cooperation, accepting, open, deep } = readFilters(new URLSearchParams(query), initial.cooperationTags);
          const example = !query && examples.find(item => item.question === question);
          const response = example
            ? await fetch(`/api/recommend?example=${example.key}`, { signal })
            : await fetch("/api/recommend", {
              method: "POST", headers: { "Content-Type": "application/json" }, signal,
              body: JSON.stringify({ question, lang, vertical, role, cooperation, accepting, open, deep }),
            });
          if (!response.ok) throw new Error();
          const next: { items: Recommendation[]; coverage: string; coverage_reason: string } = await response.json();
          if (!signal.aborted) {
            setMatches(next.items);
            setCoverageReason(next.coverage === "sufficient" ? "" : next.coverage_reason);
          }
        } else {
          const response = await fetch(`/api/directory?${query}`, { signal });
          if (!response.ok) throw new Error();
          const next: DirectoryResult = await response.json();
          if (!signal.aborted) setResult(next);
        }
      } catch {
        if (!signal.aborted) setError(question ? "AI 推荐暂时不可用。" : "搜索结果暂时无法加载。");
      } finally { if (!signal.aborted) setLoading(false); }
    }, question ? 0 : 130);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [question, query, initial, retry]);

  return <>
    <section className="hero" aria-labelledby="search-title">
      <h1 id="search-title"><span>AI 解决一半的问题，</span><span>另一半，得问对人。</span></h1>
      <p><span>从 {scope.all.toLocaleString("zh-CN")} 位{language} X 创作者中，</span><span>找到做过这件事的人。</span></p>
      <form role="search" className="search" onSubmit={event => { event.preventDefault(); submit(text); }}>
        {keywordMode ? <Search size={22} aria-hidden="true" /> : <Sparkles size={22} aria-hidden="true" />}
        <input ref={search} type="search" aria-label={keywordMode ? "搜索创作者" : "输入问题，帮你找到最合适的人"} aria-keyshortcuts="/" autoComplete="off" maxLength={questionLimit}
          placeholder={keywordMode ? "名字、作品、@账号、X 链接" : "输入问题，帮你找到最合适的人"} value={text} onChange={event => enter(event.target.value)} />
        {text ? <button type="button" aria-label="清空搜索" className="clear-search" onClick={() => {
          enter(""); search.current?.focus();
        }}><X size={18} aria-hidden="true" /></button> : <kbd aria-hidden="true">/</kbd>}
        <button type="submit" className="btn primary">{keywordMode ? "搜索" : "找人"} <ArrowRight size={17} aria-hidden="true" /></button>
      </form>
      <div className="suggestions" role="group" aria-label={keywordMode ? "试试这些关键词" : "试试这些问题"}>
        <span>试试</span>{keywordMode ? keywords.map(q =>
          <button type="button" key={q} onClick={() => submit(q, false)}><span aria-hidden="true">#</span>{q}</button>)
          : prompts.map(item => <button type="button" key={item.key} onClick={() => submit(item.question, true)}>{item.question}</button>)}
      </div>
      <div className="search-options">
        <div role="group" aria-label="创作者内容语言" className="language-switch">
          {languages.map(([value, label]) => <button key={value} type="button" aria-pressed={filters.lang === value}
            onClick={() => change("lang", value)}>{label}</button>)}
        </div>
        <button className="search-mode" type="button" onClick={() => {
          setText("");
          update({ ...filters, page: 1, q: "" }, view, "");
          setKeywordMode(!keywordMode);
          search.current?.focus();
        }}>{keywordMode ? "按问题找人" : "按名字、作品或 X 链接搜索"}</button>
      </div>
    </section>

    <section ref={results} className="directory" tabIndex={-1} aria-label="创作者搜索结果">
      <div className="directory-tools">
        <div className="tabs" role="group" aria-label="按赛道筛选">
          {(["", ...verticals] as const).map(v => <button type="button" key={v} aria-pressed={filters.vertical === v}
            onClick={() => change("vertical", v)}>{v ? verticalNames[v] : "全部"}<span>{v ? scope[v] : scope.all}</span></button>)}
        </div>
        <div className="actions">
          <button type="button" className="btn filter-toggle" aria-expanded={filtersOpen} aria-controls="directory-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={15} aria-hidden="true" />筛选{activeOptions > 0 && <span>{activeOptions}</span>}
          </button>
          {!question && <label className="sort-label"><ArrowUpDown aria-hidden="true" size={15} /><span className="sr-only">排序</span>
            <select value={filters.sort} onChange={e => change("sort", e.target.value)}>
              <option value="tier">深度核验优先</option><option value="followers">粉丝从高到低</option><option value="active">最近活跃</option>
            </select>
          </label>}
          <div className="view-toggle" role="group" aria-label="显示方式">{views.map(([id, title, Icon]) =>
            <button type="button" key={id} aria-label={title} title={title} aria-pressed={id === view} onClick={() => update(filters, id)}>
              <Icon size={17} aria-hidden="true" />
            </button>)}</div>
        </div>
      </div>
      <div id="directory-filters" className="directory-filters" hidden={!filtersOpen}>
        <label><span className="sr-only">身份背景</span><select value={filters.role} onChange={e => change("role", e.target.value)}>
          <option value="">全部身份</option>{roles.map(t => <option key={t} value={t}>{roleNames[t]}</option>)}</select></label>
        <label><span className="sr-only">合作标签</span><select disabled={!initial.cooperationTags.length} value={filters.cooperation} onChange={e => change("cooperation", e.target.value)}>
          <option value="">{initial.cooperationTags.length ? "全部合作标签" : "暂无合作标签"}</option>{initial.cooperationTags.map(t => <option key={t}>{t}</option>)}</select></label>
        <div className="switches">
          {switches.filter(([key]) => !question || key !== "claimedFirst").map(([key, name]) =>
            <label key={key} className="check"><input type="checkbox" checked={filters[key]} onChange={e => change(key, e.target.checked)} />
              <span aria-hidden="true"><Check size={12} /></span>{name}</label>)}
        </div>
      </div>
      {question && <div className="question-heading">
        <h2><Sparkles size={18} aria-hidden="true" />AI 推荐</h2>
        <span>{question}</span>
        <button type="button" className="text-link" onClick={() => { search.current?.focus(); search.current?.select(); }}>修改问题</button>
      </div>}
      {(query || question) && <div className="result-info">
        <span role="status">{error ? "搜索失败" : loading ? question ? "正在匹配公开档案和作品…" : "正在筛选…"
          : question ? matches.length ? `推荐 ${matches.length} 人，按问题匹配度排序` : "暂无合适人选" : `找到 ${result.total} 位创作者`}</span>
        {filters.q.trim() && !question && result.total > 0 && !loading && !filters.q.startsWith("@") && !xHandleFromLink(filters.q) && filters.q.length <= questionLimit &&
          <button type="button" className="text-link" onClick={() => submit(filters.q, true)}>按问题推荐</button>}
        {filters.q.trim() && <button type="button" className="query-tag" aria-label="移除关键词" onClick={() => enter("")}>
          <span>{filters.q}</span><X size={14} aria-hidden="true" /></button>}
        {active.map(([key, label]) => label && <button type="button" className="query-tag" key={key}
          aria-label={`移除筛选 ${label}`} onClick={() => change(key, defaults[key])}>
          <span>{label}</span><X size={14} aria-hidden="true" /></button>)}
        <button className="text-link" type="button" onClick={reset}>重置</button>
      </div>}
      {question && !error && !loading && matches.length > 0 && coverageReason &&
        <p className="meta coverage-reason">{coverageReason}</p>}
      <div aria-busy={loading}>
        {error ? <div className="notice" role="alert">{error} <button className="text-link" onClick={() => setRetry(n => n + 1)}>重试</button></div>
          : loading && (question || result.items.some(c => filters.lang !== "all" && c.language !== filters.lang)) ? <div className="matching" aria-hidden="true" />
          : items.length ? <div className={view === "list" ? "creator-list" : "card-grid"}>
            {view === "list" && <div className="list-labels" aria-hidden="true"><span>创作者</span><span>赛道</span><span>{question ? "推荐依据与作品" : "简介与代表作"}</span><span>粉丝快照</span><span>操作</span></div>}
            {items.map((c, index) => {
              const match = question ? matches[index] : undefined;
              return <CreatorCard key={c.x_user_id} c={c} question={question} reason={match?.reason} relatedWork={match?.relatedWork} />;
            })}
          </div>
          : filters.accepting ? <Empty kind="search" title="暂时没人符合这些接问条件">
            可查看其他创作者的作品，或选择在 X 上公开提问。{" "}
            <button type="button" className="text-link" onClick={() => change("accepting", false)}>取消「可站内提问」筛选</button>
          </Empty>
          : question ? <Empty kind="search" title="没有足够的相关资料">{coverageReason} {filters.lang !== "all" &&
            <button type="button" className="text-link" onClick={() => change("lang", "all")}>搜索全部语言</button>} {activeOptions + Number(!!filters.vertical) > 0 &&
            <button type="button" className="text-link" onClick={() => update({ ...defaults, lang: filters.lang })}>移除其他筛选</button>}</Empty>
          : scope.all ? <Empty kind="search" title="没有匹配的创作者">{filters.lang !== "all" &&
            <button type="button" className="text-link" onClick={() => change("lang", "all")}>搜索全部语言</button>} {filters.q && !xHandleFromLink(filters.q) && !filters.q.startsWith("@") && filters.q.length <= questionLimit &&
            <button className="text-link" onClick={() => submit(filters.q, true)}>按问题推荐</button>} <button className="text-link" onClick={reset}>清除筛选</button></Empty>
          : <Empty title="暂时没有公开名片">前往<Link className="text-link" href="/dashboard">我的名片</Link>，提交你的第一件代表作。</Empty>}
      </div>
      {!question && !error && result.total > 0 && <div className="pagination"><span>{loading ? "正在筛选…" : `显示 ${result.offset + 1}–${result.offset + result.items.length} / ${result.total} 人`}</span>
        {result.pages > 1 && <div className="actions">
          <button className="btn small" disabled={loading || result.page <= 1} onClick={() => turnPage(result.page - 1)}>上一页</button>
          <span>{result.page} / {result.pages}</span>
          <button className="btn small" disabled={loading || result.page >= result.pages} onClick={() => turnPage(result.page + 1)}>下一页</button>
        </div>}</div>}
    </section>
  </>;
}
