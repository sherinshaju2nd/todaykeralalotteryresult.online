/** The site's typeface: Poppins, regular weight only, for headings, numbers and text. */
import { Poppins } from "next/font/google";

const poppins = Poppins({ weight: "400", subsets: ["latin"], variable: "--font-body", display: "swap" });

export const fontClasses = poppins.variable;
