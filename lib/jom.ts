// Example guide for the mockup: keyword matching stands in for the language model.
// It only reads the request. The planner does every time calculation.
import { type Category, type Search } from "./data.ts";

const WORDS: Record<Category, RegExp> = {
  craft: /craft|weav|potter|clay|kraf|anyaman/i,
  food: /food|eat|lunch|snack|hungry|kuih|makan/i,
  farm: /farm|herb|nature|garden|ladang|kebun/i,
  class: /coffee|brew|class|learn|kopi|kelas/i,
  sight: /sight|mural|walk|photo|jalan/i,
};

const TIME = String.raw`(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?`;

function parseTime(m: RegExpMatchArray | null): number | undefined {
  if (!m) return;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const half = m[3]?.toLowerCase();
  if (h > 23 || min > 59) return;
  if (half === "pm" && h < 12) h += 12;
  if (half === "am" && h === 12) h = 0;
  if (!half && h >= 1 && h <= 7) h += 12; // "back by 2" means 2 PM
  return h * 60 + min;
}

export function readRequest(text: string, current: Search): { query: Search; understood: boolean } {
  const interests = (Object.keys(WORDS) as Category[]).filter((c) => WORDS[c].test(text));
  const backBy = parseTime(text.match(new RegExp(String.raw`(?:back|train|leave|until|before|balik)\D{0,20}?${TIME}`, "i")));
  const arrive = parseTime(text.match(new RegExp(String.raw`(?:arriv\w*|reach\w*|start\w*|from|sampai)\D{0,12}?${TIME}`, "i")));
  return {
    understood: interests.length > 0 || backBy !== undefined || arrive !== undefined,
    query: {
      ...current,
      interests: interests.length ? interests : current.interests,
      backBy: backBy ?? current.backBy,
      arrive: arrive ?? current.arrive,
    },
  };
}
