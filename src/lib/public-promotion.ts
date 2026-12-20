// These rules apply to displayed content, never to an editor's source list.
const inviteKey = /^(?:ref|refs|refcode|invite|invitecode|code|aff|affiliate|referral|referralcode|join|via)$/i;
const promoHost = /(?:^|\.)(?:t\.me|telegram\.me|telegram\.org|conso\.tg|share\.ave\.ai|binance\.com|okx\.com|bybit\.com|bitget\.com|kucoin\.com|gate\.(?:io|com)|mexc\.com|htx\.com|coinbase\.com)$/i;
const promoCopy = /用我链接|注册入口|注册\s*ave|打狗就用\s*ave|邀请码|邀请链接|返佣链接|推荐码|助理\s*[:：]?\s*@|@[\w]+\s*(?:小?助理|客服)|(?:分享|领取|福利|空投|专享)\s*(?:福利)?羊毛|羊毛(?:店铺|商店|群)|\b(?:referral|invite)\s+(?:code|link)\b/i;

export function referralUrl(url: string) {
  let parsed: URL;
  try { parsed = new URL(url); }
  catch { return false; }
  if (promoHost.test(parsed.hostname)) return true;
  for (const key of parsed.searchParams.keys()) if (inviteKey.test(key)) return true;
  const parts = parsed.pathname.split("/").filter(Boolean);
  return parts.some((part, i) => /^(?:register|signup|invite|referral)$/i.test(part)
    || (/^join$/i.test(part) && i + 1 < parts.length)
    || (/^r$/i.test(part) && i === 0 && parts.length > 1));
}

export function hasPromotion(raw: string) {
  const text = raw.normalize("NFKC").replace(/\p{Cf}/gu, "");
  if (promoCopy.test(text)) return true;
  const links = text.match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#][^\s，。；、<>「」]*)?/gi) ?? [];
  return links.some(url => referralUrl(/^https?:\/\//i.test(url) ? url : "https://" + url));
}
