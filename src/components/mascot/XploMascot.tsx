import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export type XploMascotState =
  | "hero"
  | "waving"
  | "gaming"
  | "thinking"
  | "celebrating"
  | "controller"
  | "reading"
  | "insights"
  | "superhero"
  | "encouraging"
  | "meditating"
  | "trophy"
  | "focused"
  | "idea"
  | "analyzing"
  | "voice"
  | "sleeping"
  | "peeking"
  | "starEyes"
  | "checklist"
  | "running";

export type XploMascotSize = "small" | "medium" | "large";

interface MascotConfig {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const MASCOT_ASSETS: Record<XploMascotState, MascotConfig> = {
  hero: {
    src: "/xplo/mascot/01_XPLO_Main_Hero.png",
    alt: "XPLO, your AI Gaming Mentor, giving a confident thumbs up",
    width: 436,
    height: 870,
  },
  waving: {
    src: "/xplo/mascot/02_XPLO_Waving.png",
    alt: "XPLO waving hello to welcome you",
    width: 261,
    height: 247,
  },
  gaming: {
    src: "/xplo/mascot/03_XPLO_Gaming_Laptop.png",
    alt: "XPLO training on a gaming laptop",
    width: 254,
    height: 258,
  },
  thinking: {
    src: "/xplo/mascot/04_XPLO_Thinking.png",
    alt: "XPLO thinking carefully about your question",
    width: 233,
    height: 246,
  },
  celebrating: {
    src: "/xplo/mascot/05_XPLO_Celebrating.png",
    alt: "XPLO celebrating your achievement",
    width: 240,
    height: 243,
  },
  controller: {
    src: "/xplo/mascot/06_XPLO_Holding_Controller.png",
    alt: "XPLO holding a glowing gaming controller",
    width: 219,
    height: 237,
  },
  reading: {
    src: "/xplo/mascot/07_XPLO_Reading_Lesson.png",
    alt: "XPLO reading a gaming strategy guide",
    width: 241,
    height: 261,
  },
  insights: {
    src: "/xplo/mascot/08_XPLO_Presenting_Insights.png",
    alt: "XPLO presenting your learning progress and insights",
    width: 286,
    height: 251,
  },
  superhero: {
    src: "/xplo/mascot/09_XPLO_Superhero.png",
    alt: "XPLO in superhero cape cheering you on",
    width: 237,
    height: 321,
  },
  encouraging: {
    src: "/xplo/mascot/10_XPLO_Heart_Encouragement.png",
    alt: "XPLO offering supportive encouragement",
    width: 216,
    height: 253,
  },
  meditating: {
    src: "/xplo/mascot/11_XPLO_Meditating.png",
    alt: "XPLO meditating for calm focus",
    width: 232,
    height: 286,
  },
  trophy: {
    src: "/xplo/mascot/12_XPLO_Trophy.png",
    alt: "XPLO holding a golden trophy",
    width: 272,
    height: 267,
  },
  focused: {
    src: "/xplo/mascot/13_XPLO_Focused_Gaming.png",
    alt: "XPLO focused intently during practice and quizzes",
    width: 236,
    height: 229,
  },
  idea: {
    src: "/xplo/mascot/14_XPLO_Idea.png",
    alt: "XPLO sharing a bright recommendation",
    width: 241,
    height: 272,
  },
  analyzing: {
    src: "/xplo/mascot/15_XPLO_Analyzing.png",
    alt: "XPLO analyzing performance data with a visor",
    width: 239,
    height: 252,
  },
  voice: {
    src: "/xplo/mascot/16_XPLO_Voice_Assistant.png",
    alt: "XPLO voice mentor ready to listen",
    width: 323,
    height: 258,
  },
  sleeping: {
    src: "/xplo/mascot/17_XPLO_Sleeping.png",
    alt: "XPLO resting in idle mode",
    width: 273,
    height: 220,
  },
  peeking: {
    src: "/xplo/mascot/18_XPLO_Peeking.png",
    alt: "XPLO peeking up excitedly",
    width: 268,
    height: 186,
  },
  starEyes: {
    src: "/xplo/mascot/19_XPLO_Star_Eyes.png",
    alt: "XPLO with star eyes after a great discovery",
    width: 274,
    height: 251,
  },
  checklist: {
    src: "/xplo/mascot/20_XPLO_Checklist.png",
    alt: "XPLO holding your learning roadmap checklist",
    width: 299,
    height: 271,
  },
  running: {
    src: "/xplo/mascot/21_XPLO_Running.png",
    alt: "XPLO dashing forward to the next level",
    width: 345,
    height: 279,
  },
};

const SIZE_CLASSES: Record<XploMascotSize, string> = {
  small: "h-12 w-12",
  medium: "h-24 w-24 sm:h-28 sm:w-28",
  large: "h-48 w-48 sm:h-64 sm:w-64",
};

export interface XploMascotProps {
  state: XploMascotState;
  size?: XploMascotSize;
  animate?: boolean;
  priority?: boolean;
  className?: string;
}

export function XploMascot({
  state,
  size = "medium",
  animate = false,
  priority = false,
  className,
}: XploMascotProps) {
  const asset = MASCOT_ASSETS[state];
  const isHero = state === "hero";

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center select-none",
        isHero && size === "large" ? "h-72 w-40 sm:h-[420px] sm:w-56" : SIZE_CLASSES[size],
        animate && "xplo-float",
        className
      )}
    >
      <Image
        src={asset.src}
        alt={asset.alt}
        width={asset.width}
        height={asset.height}
        priority={priority}
        loading={priority ? undefined : "eager"}
        className="h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(139,92,246,0.28)]"
      />
    </div>
  );
}
