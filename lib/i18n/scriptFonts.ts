/**
 * A Noto Sans family for each Indic script (--font-script). They are not preloaded: a script's
 * font files are only downloaded on pages written in that language.
 */
import {
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
  Noto_Sans_Malayalam,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
} from "next/font/google";
import type { Locale } from "./config";

const malayalam = Noto_Sans_Malayalam({ subsets: ["malayalam"], weight: "variable", display: "swap", preload: false, variable: "--font-script" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: "variable", display: "swap", preload: false, variable: "--font-script" });
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: "variable", display: "swap", preload: false, variable: "--font-script" });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], weight: "variable", display: "swap", preload: false, variable: "--font-script" });
const kannada = Noto_Sans_Kannada({ subsets: ["kannada"], weight: "variable", display: "swap", preload: false, variable: "--font-script" });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], weight: "variable", display: "swap", preload: false, variable: "--font-script" });

const SCRIPT_FONT_CLASS: Record<Locale, string> = {
  en: "",
  ml: malayalam.variable,
  ta: tamil.variable,
  hi: devanagari.variable,
  te: telugu.variable,
  kn: kannada.variable,
  bn: bengali.variable,
};

export const getScriptFontClass = (locale: Locale): string => SCRIPT_FONT_CLASS[locale];
