import type { ScreenTab } from "@/components/ScreenTabs";

/** One tab of an app screen, made of the sections whose headings have these ids (or other selectors). */
export const screenTab = (id: string, label: string, headings: string[] = [], others: string[] = []): ScreenTab => ({
  id,
  label,
  parts: [...headings.map((heading) => `[aria-labelledby="${heading}"]`), ...others],
});
