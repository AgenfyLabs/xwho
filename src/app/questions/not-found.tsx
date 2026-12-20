import Link from "next/link";

export default function QuestionNotFound() {
  return <section className="reading page-intro"><h1>无法查看此问题</h1>
    <p>问题不存在，或当前账号没有查看权限。请检查登录的 X 账号。</p>
    <Link className="btn" href="/questions">返回我的问答</Link>
  </section>;
}
