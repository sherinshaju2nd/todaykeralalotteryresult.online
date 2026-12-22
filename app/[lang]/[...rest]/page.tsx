import { notFound } from "next/navigation";
import { initLocale } from "@/lib/i18n/locale";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

/** Any address no other route claims: show the not-found page in the visitor's language. */
const UnknownPage = async ({ params }: { params: Promise<{ lang: string; rest: string[] }> }) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  notFound();
};

export default UnknownPage;
