import type { Locale } from "./shared";

// API clients keep the original contract. Only localize feedback in the web interface.
const errors: Record<string, string> = {
  "问题不存在或当前账号无法查看": "This question is missing or inaccessible to your account.",
  "当前登录账号与操作账号不一致，请刷新页面": "Your signed-in account has changed. Refresh this page.",
  "暂时无法连接站内问答，请稍后重试": "Q&A is currently unavailable. Try again later.",
  "当前账号没有可认领的公开名片": "There’s no public profile for this account to claim.",
  "请先认领名片": "Claim your profile first.",
  "不能向自己提问": "You cannot ask yourself.",
  "对方暂不接收提问，或该请求已经提交。请先查看我的问答": "The recipient has paused questions or this question was already sent. Check My Q&A first.",
  "该问题已经回答过了，请刷新查看": "This question already has an answer. Refresh to see it.",
  "站内问答暂未开放": "Private Q&A is unavailable.",
  "请求来源不匹配": "Reopen XWho and try again.",
  "请先使用 X 登录": "Sign in with X first.",
  "内容太长": "Shorten your submission and try again.",
  "请核对名片与认领操作": "Check the profile and claim action.",
  "请检查回答内容及长度": "Check your answer and its length.",
  "请检查提问内容及长度": "Check your question and its length.",
  "站内问答暂时不可用，请稍后重试": "Q&A is currently unavailable. Try again later.",
  "请在 XWho 页面操作": "Open this action on XWho.",
  "登录已过期，请刷新后重新登录": "Your session expired. Refresh and sign in again.",
  "登录账号已切换，请刷新": "The signed-in account has changed. Refresh this page.",
  "未找到该连接": "Connection not found.",
  "当前操作暂时不可用，请重试": "This action is unavailable. Try again later.",
  "找不到这条提问，或当前账号没有权限": "This question is unavailable to the current account.",
  "对方暂不接收 AI 提问，请重新选择": "Select another creator. This person has paused AI questions.",
  "请先认领本人名片，并恢复接收站内提问": "Claim your profile and resume private questions first.",
  "对方当前不接问，或待确认草稿过多。请先处理已有草稿": "The creator is unavailable or you have too many pending drafts. Review your drafts first.",
  "这份草稿已失效，请在 AI 对话中重新提问": "This draft expired. Ask again in your AI chat.",
  "草稿状态已变化，请刷新": "The draft status changed. Refresh this page.",
  "请重新预览草稿，再点「确认公开提交」": "Preview the draft again before confirming public submission.",
  "登录的 X 账号已更换，请刷新后用当前账号重新预览": "Your X account changed. Refresh and preview the draft again.",
  "只能维护与登录 X ID 对应的档案": "You can edit only the profile matching your signed-in X account.",
  "此档案当前未隐藏": "This profile is already visible.",
  "请先恢复档案，再修改公开资料": "Restore your profile before editing public details.",
  "此 X ID 已有档案，请使用本人认领入口": "A profile already exists for your X account. Use the claim option.",
  "仓库中已有此 X ID 的待核验申请": "An application for your X account is already under review.",
  "仓库版本已变化，请刷新后重试": "This profile has changed. Refresh before trying again.",
  "GitHub 暂未完成写入，请检查仓库权限后重试": "GitHub could not save this change. Check repository access and try again.",
  "合作说明最多 280 字": "Your pitch can contain up to 280 characters.",
  "此字段不能为空": "This field is required.",
  "需要完整的 HTTP(S) 链接": "Enter a full HTTP or HTTPS link.",
};

export function errorText(message: string, locale: Locale) {
  if (locale === "zh" || !/\p{Script=Han}/u.test(message)) return message;
  return message.split("\n").map(line => {
    const code = line.split(" · ").at(-1)!.replace(/。$/, "");
    return Object.hasOwn(errors, code) ? errors[code] : "We couldn’t complete this action. Check your input and refresh before trying again.";
  }).join(" ");
}
