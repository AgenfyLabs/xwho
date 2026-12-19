"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, Check, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import type { DirectoryResult } from "@/lib/data";
import { defaults, queryFor, readFilters, type Filters } from "@/lib/directory-filters";
import { roleNames, roles, verticalNames, verticals } from "@/lib/schema";
import { CreatorCard } from "./creator-card";
import { Empty } from "./empty";

const suggestions = ["AI Agent", "独立开发", "出海增长", "比特币", "播客"];
const switches = [["claimedFirst", "已认领优先"], ["open", "正在接合作"], ["deep", "只看深度核验"]] as const;
const views = [["list", "列表视图", List], ["grid", "卡片视图", LayoutGrid]] as const;

export function Directory({ initial }: { initial: DirectoryResult }) {
  const [filters, setFilters] = useState<Filters>(defaults);
  const [result, setResult] = useState(initial);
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

  function update(next: Filters, layout = view) {
    setFilters(next);
    setView(layout);
    // Keep a single history entry while typing. Back from a profile restores the search.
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
      setFilters(readFilters(params, initial.cooperationTags));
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
    if (!query) { setResult(initial); setLoading(false); setError(""); return; }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/directory?${query}`, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const next: DirectoryResult = await response.json();
        if (!controller.signal.aborted) setResult(next);
      } catch {
        if (!controller.signal.aborted) setError("搜索结果暂时无法加载。");
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }, 130);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, initial, retry]);

  return <>
    <section className="hero" aria-labelledby="search-title">
      <h1 id="search-title"><span>AI 解决一半的问题，</span><span>另一半，得问对人。</span></h1>
      <p><span>从 {initial.counts.all.toLocaleString("zh-CN")} 位中文 X 创作者中，</span><span>找到做过这件事的人。</span></p>
      <form role="search" className="search" onSubmit={event => { event.preventDefault(); showResults(); }}>
        <Search size={22} aria-hidden="true" />
        <input ref={search} type="search" aria-label="搜索创作者" aria-keyshortcuts="/" autoComplete="off"
          placeholder="名字、作品、@账号、X 链接" value={filters.q} onChange={event => change("q", event.target.value)} />
        {filters.q ? <button type="button" aria-label="清空搜索" className="clear-search" onClick={() => {
          change("q", ""); search.current?.focus();
        }}><X size={18} aria-hidden="true" /></button> : <kbd aria-hidden="true">/</kbd>}
        <button type="submit" className="btn primary">找人 <ArrowRight size={17} aria-hidden="true" /></button>
      </form>
      <div className="suggestions" role="group" aria-label="试试这些关键词">
        <span>试试</span>{suggestions.map(q => <button type="button" key={q} onClick={() => {
          change("q", q); showResults();
        }}><span aria-hidden="true">#</span>{q}</button>)}
      </div>
    </section>

    <section ref={results} className="directory" tabIndex={-1} aria-label="创作者搜索结果">
      <div className="directory-tools">
        <div className="tabs" role="group" aria-label="按赛道筛选">
          {(["", ...verticals] as const).map(v => <button type="button" key={v} aria-pressed={filters.vertical === v}
            onClick={() => change("vertical", v)}>{v ? verticalNames[v] : "全部"}<span>{v ? initial.counts[v] : initial.counts.all}</span></button>)}
        </div>
        <div className="actions">
          <button type="button" className="btn filter-toggle" aria-expanded={filtersOpen} aria-controls="directory-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={15} aria-hidden="true" />筛选{activeOptions > 0 && <span>{activeOptions}</span>}
          </button>
          <label className="sort-label"><ArrowUpDown aria-hidden="true" size={15} /><span className="sr-only">排序</span>
            <select value={filters.sort} onChange={e => change("sort", e.target.value)}>
              <option value="tier">深度核验优先</option><option value="followers">粉丝从高到低</option><option value="active">最近活跃</option>
            </select>
          </label>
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
          {switches.map(([key, name]) =>
            <label key={key} className="check"><input type="checkbox" checked={filters[key]} onChange={e => change(key, e.target.checked)} />
              <span aria-hidden="true"><Check size={12} /></span>{name}</label>)}
        </div>
      </div>
      {query && <div className="result-info">
        <span role="status">{error ? "搜索失败" : loading ? "正在筛选…" : `找到 ${result.total} 位创作者`}</span>
        {filters.q.trim() && <button type="button" className="query-tag" aria-label="移除关键词" onClick={() => change("q", "")}>
          <span>{filters.q}</span><X size={14} aria-hidden="true" /></button>}
        {active.map(([key, label]) => label && <button type="button" className="query-tag" key={key}
          aria-label={`移除筛选 ${label}`} onClick={() => change(key, defaults[key])}>
          <span>{label}</span><X size={14} aria-hidden="true" /></button>)}
        <button className="text-link" type="button" onClick={() => update(defaults)}>重置</button>
      </div>}
      <div aria-busy={loading}>
        {error ? <div className="notice" role="alert">{error} <button className="text-link" onClick={() => setRetry(n => n + 1)}>重试</button></div>
          : result.items.length ? <div className={view === "list" ? "creator-list" : "card-grid"}>
            {view === "list" && <div className="list-labels" aria-hidden="true"><span>创作者</span><span>赛道</span><span>简介与代表作</span><span>粉丝快照</span><span>操作</span></div>}
            {result.items.map(c => <CreatorCard key={c.x_user_id} c={c} />)}
          </div>
          : initial.counts.all ? <Empty kind="search" title="没有匹配的创作者">试试其他关键词，或<button className="text-link" onClick={() => update(defaults)}>清除筛选</button>。</Empty>
          : <Empty title="暂时没有公开名片">前往<Link className="text-link" href="/dashboard">我的名片</Link>，提交你的第一件代表作。</Empty>}
      </div>
      {!error && result.total > 0 && <div className="pagination"><span>{loading ? "正在筛选…" : `显示 ${result.offset + 1}–${result.offset + result.items.length} / ${result.total} 人`}</span>
        {result.pages > 1 && <div className="actions">
          <button className="btn small" disabled={loading || result.page <= 1} onClick={() => turnPage(result.page - 1)}>上一页</button>
          <span>{result.page} / {result.pages}</span>
          <button className="btn small" disabled={loading || result.page >= result.pages} onClick={() => turnPage(result.page + 1)}>下一页</button>
        </div>}</div>}
    </section>
  </>;
}
