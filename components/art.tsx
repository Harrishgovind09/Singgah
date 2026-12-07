// Original flat illustrations. Swap for the team's own photos when you have them.
import { type Category } from "@/lib/data";
import { Icon } from "./icons";

export function HeroScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1300 420" preserveAspectRatio="xMidYMax slice" aria-hidden className={className}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16365c" /><stop offset=".65" stopColor="#c9737a" /><stop offset="1" stopColor="#f1c987" />
        </linearGradient>
      </defs>
      <rect width="1300" height="420" fill="url(#sky)" />
      <circle cx="640" cy="210" r="54" fill="#ffe2a8" />
      <path d="M0 290 130 200l90 60 110-90 130 110 110-70 90 60 140-80 150 90 130-110 220 120v100H0Z" fill="#1d4a52" opacity=".75" />
      {/* station */}
      <g>
        <rect x="470" y="238" width="270" height="102" fill="#f6e9cf" />
        <path d="M450 242 605 178l155 64Z" fill="#a52c40" />
        <rect x="560" y="214" width="90" height="22" rx="3" fill="#10243c" />
        <text x="605" y="230" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ddb66c" letterSpacing="2">KLUANG</text>
        {[492, 546, 640, 694].map((x) => <path key={x} d={`M${x} 340v-54a16 16 0 0 1 32 0v54Z`} fill="#7a4a3a" />)}
      </g>
      <rect y="340" width="1300" height="80" fill="#2b3a4a" />
      {/* train */}
      <g>
        <path d="M-20 268h300c60 0 112 28 130 62 4 8-2 16-12 16H-20Z" fill="#f9f6ee" />
        <path d="M-20 318h420l8 14H-20Z" fill="#ddb66c" />
        <path d="M-20 332h428c2 8-2 14-10 14H-20Z" fill="#a52c40" />
        {[10, 70, 130, 190].map((x) => <rect key={x} x={x} y="284" width="46" height="26" rx="6" fill="#10243c" />)}
        <path d="M262 284h30c28 2 54 14 70 26h-100Z" fill="#10243c" />
        {[40, 90, 280, 330].map((x) => <circle key={x} cx={x} cy="350" r="12" fill="#10243c" />)}
      </g>
      <path d="M0 364h1300 M0 378h1300" stroke="#c9c2b2" strokeWidth="3" />
    </svg>
  );
}

const TONE: Record<Category, string> = {
  food: "from-[#b8542f] to-[#e3a55b]",
  craft: "from-[#7a3b46] to-[#c98a6b]",
  sight: "from-[#10243c] to-[#3f6f93]",
  farm: "from-[#12594b] to-[#6fae7c]",
  class: "from-[#4a3526] to-[#b08a5c]",
};

export function PlaceArt({ category, className = "h-28" }: { category: Category; className?: string }) {
  return (
    <div aria-hidden className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${TONE[category]} ${className}`}>
      <span className="absolute -right-6 -top-8 size-24 rounded-full bg-white/15" />
      <span className="absolute -bottom-10 -left-6 size-24 rounded-full bg-black/10" />
      <Icon name={category} className="size-1/2 max-h-12 text-white" />
    </div>
  );
}
