import { describe, expect, it } from "vitest";
import { contactViolations, referralUrl } from "../scripts/validate-data";
import { publicCreatorByHandle, directory } from "../src/lib/data";
import { xApplication } from "../src/lib/x-application";
import { planImport } from "../scripts/import-pool";
import { board, creator, work } from "./fixtures";

describe("未认领档案不得公开联系方式或邀请链接", () => {
  it("拦住微信、QQ、邮箱、电话和私信引流", () => {
    for (const summary of [
      "合作请加 wx: abc",
      "QQ群：123456",
      "客服联系QQ：2304588786",
      "邮箱 hello@example.com",
      "电话 13800138000",
      "欢迎+v: name",
      "请私信合作",
      "telegram: @name",
    ]) {
      expect(contactViolations(creator({ summary })).length, summary).toBeGreaterThan(0);
    }
  });
  it("拦住邀请参数、Ave 注册页、/r/ 邀请路径和 Telegram 入口", () => {
    for (const url of [
      "https://share.ave.ai?lang=zh-cn&code=1",
      "https://example.com/join?inviteCode=abc",
      "https://example.com/?aff=1",
      "https://example.com/?ref=1",
      "https://gmgn.ai/r/abc",
      "https://t.me/example",
    ]) {
      expect(referralUrl(url), url).toBe(true);
      expect(contactViolations(creator({ verified_works: [{ ...work, url }] })).length, url).toBeGreaterThan(0);
    }
    expect(contactViolations(creator({ summary: "注册ave用我链接", verified_works: [] })).length).toBeGreaterThan(0);
  });
  it("保留作品站点、否认私信、行情代码和已认领留言板", () => {
    expect(referralUrl("https://example.org/work")).toBe(false);
    expect(referralUrl("https://mp.weixin.qq.com/s/abc")).toBe(false);
    expect(referralUrl("https://ftqq.com")).toBe(false);
    expect(contactViolations(creator({
      summary: "不会私信，也不会私聊。指数 QQQ。微信公众号：示例。注册用户 120 万。",
      verified_works: [{ ...work, title: "mp.weixin.qq.com", url: "https://mp.weixin.qq.com/s/abc" }],
    }))).toEqual([]);
    expect(contactViolations(creator({ display_name: "Adam@Greeks.live", summary: "期权交易" }))).toEqual([]);
    expect(contactViolations(creator({
      claim_status: "claimed", service_board: board, summary: "wx: owner",
    }))).toEqual([]);
  });
});

it("个人介绍中的邀请链接不会否决原创作者，摘要在推广语前截断", () => {
  const description = "开发开源工具。https://example.org/join/xyz?ref=test";
  const suggested = xApplication({ description, protected: false }, "fixture");
  expect(suggested.summary).toBe("开发开源工具。");
  const c = creator({ summary: suggested.summary, verified_works: [work], lead_sources: ["editor-request"] });
  const result = planImport({creators: [], milestones: []}, [c]);
  expect(result.creators).toEqual([c]);
  expect(JSON.stringify(directory(result.creators))).not.toContain("ref=test");
});

it.each(["https://example.org/signup?ref=abc", "example.org/join/abc", "https://example.org/?referral=abc",
  "助理：@test", "分享福利羊毛", "羊毛店铺", "邀请码 123", "https://www.binance.com/zh-CN"])
  ("简介截断并拦截公开推广内容 %s", tail => {
    expect(xApplication({description: "研究支付。"+tail, protected: false}, "fixture").summary).toBe("研究支付。");
    const c = creator({summary: tail});
    expect(contactViolations(c)).not.toEqual([]);
    expect(() => planImport({creators: [], milestones: []}, [c])).toThrow("未认领档案");
  });

it("会员入口不作为作品展示，原始资料保持不变", () => {
  const c = creator({verified_works: [work, {...work, url: "https://example.org/join"}]});
  expect(publicCreatorByHandle([c], c.handle)?.verified_works).toEqual([work]);
  expect(directory([c]).items[0].works).toEqual([work]);
  expect(c.verified_works).toHaveLength(2);
});
