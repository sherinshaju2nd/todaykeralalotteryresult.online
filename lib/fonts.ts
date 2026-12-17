/** The site's two typefaces: one for headings and numbers, one for text. */
import { Plus_Jakarta_Sans, Sora } from "next/font/google";

const display = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const fontClasses = `${display.variable} ${body.variable}`;
