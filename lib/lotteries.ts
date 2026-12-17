/** Kerala State lottery catalog: the 7 weekly draws and 6 bumpers. Data only. */

export interface Lottery {
  code: string;
  slug: string;
  name: string;
  nameMl: string;
  /** Weekday for weekly draws, season label for bumpers. */
  day: string;
  isBumper: boolean;
  jackpot: string;
  ticketPrice: string;
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export const WEEKLY_LOTTERIES: Lottery[] = [
  { code: "SM", slug: "samrudhi", name: "Samrudhi", nameMl: "സമൃദ്ധി", day: "Sunday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
  { code: "BT", slug: "bhagyathara", name: "Bhagyathara", nameMl: "ഭാഗ്യതാര", day: "Monday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
  { code: "SS", slug: "sthreesakthi", name: "Sthree Sakthi", nameMl: "സ്ത്രീശക്തി", day: "Tuesday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
  { code: "DL", slug: "dhanalekshmi", name: "Dhanalekshmi", nameMl: "ധനലക്ഷ്മി", day: "Wednesday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
  { code: "KN", slug: "karunyaplus", name: "Karunya Plus", nameMl: "കാരുണ്യ പ്ലസ്", day: "Thursday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
  { code: "SK", slug: "suvarnakeralam", name: "Suvarna Keralam", nameMl: "സുവർണ്ണ കേരളം", day: "Friday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
  { code: "KR", slug: "karunya", name: "Karunya", nameMl: "കാരുണ്യ", day: "Saturday", isBumper: false, jackpot: "₹1 Crore", ticketPrice: "₹50" },
];

export const BUMPER_LOTTERIES: Lottery[] = [
  { code: "XN", slug: "christmas-new-year-bumper", name: "Christmas New Year Bumper", nameMl: "ക്രിസ്മസ് ന്യൂ ഇയർ ബംപർ", day: "January – February", isBumper: true, jackpot: "₹25 Crore", ticketPrice: "₹450" },
  { code: "SB", slug: "summer-bumper", name: "Summer Bumper", nameMl: "സമ്മർ ബംപർ", day: "March", isBumper: true, jackpot: "₹10 Crore", ticketPrice: "₹250" },
  { code: "VB", slug: "vishu-bumper", name: "Vishu Bumper", nameMl: "വിഷു ബംപർ", day: "May", isBumper: true, jackpot: "₹12 Crore", ticketPrice: "₹300" },
  { code: "MB", slug: "monsoon-bumper", name: "Monsoon Bumper", nameMl: "മൺസൂൺ ബംപർ", day: "July", isBumper: true, jackpot: "₹10 Crore", ticketPrice: "₹250" },
  { code: "TH", slug: "thiruvonam-bumper", name: "Thiruvonam Bumper", nameMl: "തിരുവോണം ബംപർ", day: "September", isBumper: true, jackpot: "₹30 Crore", ticketPrice: "₹500" },
  { code: "PB", slug: "pooja-bumper", name: "Pooja Bumper", nameMl: "പൂജ ബംപർ", day: "November", isBumper: true, jackpot: "₹12 Crore", ticketPrice: "₹300" },
];

export const ALL_LOTTERIES: Lottery[] = [...WEEKLY_LOTTERIES, ...BUMPER_LOTTERIES];

export const getLotteryByCode = (code: string | null | undefined): Lottery | undefined =>
  ALL_LOTTERIES.find((lottery) => lottery.code === (code ?? "").toUpperCase());

export const getLotteryBySlug = (slug: string): Lottery | undefined =>
  ALL_LOTTERIES.find((lottery) => lottery.slug === slug.toLowerCase());

/** The weekly lottery drawn on a YYYY-MM-DD date. */
export const getWeeklyLotteryForDate = (date: string): Lottery => {
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  return WEEKLY_LOTTERIES.find(({ day }) => day === weekday) ?? WEEKLY_LOTTERIES[0];
};
