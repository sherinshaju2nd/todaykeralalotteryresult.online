/** Everything the homepage needs, loaded once and handed to the active site's layout. */
import { getLatestDraws, getRecentSummaries, hasFirstPrize, type Draw } from "./draws";
import { getWeeklyLotteryForDate, type Lottery } from "./lotteries";
import { getPrizeTiers } from "./prizes";
import { getDrawPhase, getISTDate, type DrawPhase } from "./time";

export interface HomeData {
  today: string;
  todayLottery: Lottery;
  /** Today's draw once at least one number has been published. */
  todayDraw: Draw | null;
  /** The draw shown in full: today's if it exists, otherwise the most recent one. */
  featured: Draw | null;
  recent: Draw[];
  phase: DrawPhase;
  /** True when today's result looks finished (lowest tiers are in). */
  complete: boolean;
}

export const getHomeData = async (): Promise<HomeData> => {
  const today = getISTDate();
  const [latest, recent] = await Promise.all([getLatestDraws(4), getRecentSummaries(15)]);
  const todayDraw = latest.find((draw) => draw.draw_date === today && hasFirstPrize(draw)) ?? null;
  const featured = todayDraw ?? latest.find(hasFirstPrize) ?? latest[0] ?? null;
  const complete = todayDraw ? getPrizeTiers(todayDraw).length >= 8 : false;
  return {
    today,
    todayLottery: getWeeklyLotteryForDate(today),
    todayDraw,
    featured,
    recent: recent.filter((draw) => draw.draw_date !== featured?.draw_date || draw.lottery_code !== featured?.lottery_code),
    phase: getDrawPhase(),
    complete,
  };
};
