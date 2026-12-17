import { notFound } from "next/navigation";
import { initLocale } from "@/lib/i18n/locale";

/** Any address no other route claims: show the not-found page in the visitor's language. */
const UnknownPage = async ({ params }: { params: Promise<{ lang: string; rest: string[] }> }) => {
  await initLocale(params);
  notFound();
};

export default UnknownPage;
