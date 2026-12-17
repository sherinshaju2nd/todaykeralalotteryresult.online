/**
 * Tells search engines that pages changed, so they re-crawl them soon instead of on their own
 * schedule:
 * - IndexNow (Bing, Yandex, Seznam, Naver) takes a list of URLs. The key below is public by
 *   design; the matching file /<key>.txt in /public proves this site sent the request.
 * - WebSub notifies Google's feed hub that /feed.xml has new entries.
 * Both are skipped outside production so local runs never ping real services. Neither throws.
 */
import { SITE_URL } from "./site";

export const INDEXNOW_KEY = "9004e20308a26adecbabee2ed9e4f5a5";

export interface PingResult {
  success: boolean;
  status?: number;
  error?: string;
  count: number;
}

const isProduction = (): boolean => process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview";

export const submitToIndexNow = async (urls: string[]): Promise<PingResult> => {
  const urlList = [...new Set(urls)];
  if (!isProduction()) return { success: false, error: "skipped outside production", count: urlList.length };
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
    });
    return { success: response.ok, status: response.status, count: urlList.length };
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : String(err);
    console.warn("[indexnow] submit failed:", error);
    return { success: false, error, count: urlList.length };
  }
};

export const WEBSUB_HUB = "https://pubsubhubbub.appspot.com/";

export const pingFeedHub = async (): Promise<PingResult> => {
  if (!isProduction()) return { success: false, error: "skipped outside production", count: 1 };
  try {
    const response = await fetch(WEBSUB_HUB, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ "hub.mode": "publish", "hub.url": `${SITE_URL}/feed.xml` }).toString(),
    });
    return { success: response.status >= 200 && response.status < 300, status: response.status, count: 1 };
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : String(err);
    console.warn("[websub] ping failed:", error);
    return { success: false, error, count: 1 };
  }
};
