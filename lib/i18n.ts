"use client";
// Language switch for the main visitor screens. English is the key.
// Draft translations: a native speaker should check them before real use.
import { useStore } from "./store.ts";

export const LANGUAGES = [
  { id: "en", label: "EN" },
  { id: "ms", label: "BM" },
  { id: "zh", label: "中文" },
] as const;

const WORDS: Record<string, [ms: string, zh: string]> = {
  Explore: ["Teroka", "探索"],
  Plan: ["Rancang", "规划"],
  Bookings: ["Tempahan", "预订"],
  "Check-in": ["Daftar masuk", "签到"],
  Me: ["Saya", "我的"],
  "Next Stop Planner": ["Perancang Perhentian", "下一站规划"],
  "Trip details": ["Butiran perjalanan", "行程详情"],
  Interests: ["Minat", "兴趣"],
  "Visit date": ["Tarikh lawatan", "到访日期"],
  "I arrive": ["Saya tiba", "到达时间"],
  "Be back by": ["Balik sebelum", "必须返回"],
  "Safety buffer for delays": ["Masa lebihan jika lewat", "延误缓冲时间"],
  "Travel options": ["Pilihan perjalanan", "出行选项"],
  "Rain plan (indoor only)": ["Pelan hujan (dalam bangunan)", "雨天方案（仅室内）"],
  "Family friendly": ["Mesra keluarga", "适合家庭"],
  "Prayer break": ["Waktu solat", "祈祷时间"],
  "Last train of the day": ["Tren terakhir hari ini", "当天末班车"],
  "Halal certified food": ["Makanan bersijil halal", "清真认证餐饮"],
  "Vegetarian food": ["Makanan vegetarian", "素食"],
  "Budget per person": ["Bajet seorang", "每人预算"],
  "Create my plan →": ["Buat rancangan →", "生成行程 →"],
  "Your Kluang day plan": ["Rancangan hari anda di Kluang", "您的居銮一日行程"],
  "Trip summary": ["Ringkasan", "行程摘要"],
  Stops: ["Perhentian", "站点"],
  "Total time": ["Jumlah masa", "总时长"],
  "Return before": ["Balik sebelum", "返回时限"],
  "Walking distance": ["Jarak berjalan", "步行距离"],
  "Edit plan": ["Ubah rancangan", "修改行程"],
  Directions: ["Arah", "路线"],
  Book: ["Tempah", "预订"],
  Details: ["Butiran", "详情"],
  "Share on WhatsApp": ["Kongsi di WhatsApp", "分享到 WhatsApp"],
  "Save for offline": ["Simpan untuk luar talian", "离线保存"],
};

export function useT() {
  const lang = useStore().lang;
  return (text: string) => (lang === "en" ? text : (WORDS[text]?.[lang === "ms" ? 0 : 1] ?? text));
}
