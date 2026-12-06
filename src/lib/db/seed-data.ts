import type { ExperienceLevel, QuizDefinition } from "@/types/xplo";

export interface SeedGame {
  slug: string;
  name: string;
  description: string;
  isPrimary: boolean;
  genre: string;
}

export const SEED_GAMES: SeedGame[] = [
  {
    slug: "valorant",
    name: "Valorant",
    description: "5v5 tactical shooter focused on crisp aim, utility synergy, and map control.",
    isPrimary: true,
    genre: "Tactical FPS",
  },
  {
    slug: "bgmi",
    name: "BGMI",
    description: "Mobile battle royale requiring drop strategy, zone rotations, and recoil control.",
    isPrimary: true,
    genre: "Battle Royale",
  },
  {
    slug: "fortnite",
    name: "Fortnite",
    description: "Fast-paced battle royale blending building mechanics, editing, and positioning.",
    isPrimary: true,
    genre: "Battle Royale",
  },
  {
    slug: "minecraft",
    name: "Minecraft",
    description: "Sandbox survival and creative game spanning resource routing, redstone, and PvP.",
    isPrimary: true,
    genre: "Sandbox / Survival",
  },
  {
    slug: "counter-strike-2",
    name: "Counter-Strike 2",
    description: "Classic tactical shooter emphasizing economy, spray control, and site executes.",
    isPrimary: false,
    genre: "Tactical FPS",
  },
  {
    slug: "league-of-legends",
    name: "League of Legends",
    description: "5v5 MOBA centered on wave management, vision, and objective teamfighting.",
    isPrimary: false,
    genre: "MOBA",
  },
  {
    slug: "apex-legends",
    name: "Apex Legends",
    description: "Squad-based hero battle royale built on movement tech and third-party timing.",
    isPrimary: false,
    genre: "Battle Royale",
  },
  {
    slug: "rocket-league",
    name: "Rocket League",
    description: "Vehicular soccer demanding boost management, aerial control, and rotation.",
    isPrimary: false,
    genre: "Sports / Arcade",
  },
];

export const GAME_INTERESTS: Record<string, string[]> = {
  valorant: [
    "Aim and accuracy",
    "Crosshair placement",
    "Game sense",
    "Positioning",
    "Agent abilities",
    "Communication",
  ],
  bgmi: [
    "Recoil and spray control",
    "Drop spots and looting",
    "Zone rotations",
    "Close-range gunfights",
    "Squad callouts",
    "Sensitivity & HUD setup",
  ],
  fortnite: [
    "Building fundamentals",
    "Piece control & editing",
    "Box fighting",
    "Drop & surge rotations",
    "Loadout & resource management",
    "High-ground positioning",
  ],
  minecraft: [
    "Survival efficiency",
    "Redstone & automation",
    "Building & architecture",
    "Speedrun routing",
    "Combat & crystal/axe PvP",
    "Resource & farm optimization",
  ],
  default: [
    "Core mechanics",
    "Map & spatial awareness",
    "Decision making",
    "Positioning",
    "Team communication",
    "Consistency & review",
  ],
};

export function getInterestsForGames(gameSlugs: string[]): string[] {
  const seen = new Set<string>();
  for (const slug of gameSlugs) {
    const list = GAME_INTERESTS[slug] ?? GAME_INTERESTS.default;
    for (const item of list) {
      seen.add(item);
    }
  }
  if (seen.size === 0) {
    return GAME_INTERESTS.default;
  }
  return Array.from(seen);
}

export interface SeedLesson {
  id: string;
  gameSlug: string;
  title: string;
  topic: string;
  difficulty: ExperienceLevel;
  estimatedDuration: number;
  content: string;
}

export const SEED_LESSONS: SeedLesson[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    gameSlug: "valorant",
    title: "Crosshair Placement Fundamentals",
    topic: "Crosshair placement",
    difficulty: "Beginner",
    estimatedDuration: 15,
    content: `## Why Crosshair Placement Beats Flicking
Great Valorant players rarely rely on huge flick shots. Instead, they keep their crosshair pre-aimed at **head height** along the exact angle an opponent will appear.

### Three Rules to Practice Today
1. **Use environmental head-height markers:** Boxes, doorway trims, and wall seams on every Valorant map are intentionally sized to player height.
2. **Trace corners as you slice the angle:** Keep your crosshair glued to the corner edge while clearing one angle at a time ("slicing the pie").
3. **Adjust distance for peek speed:** Hold your crosshair slightly wider off the wall if an enemy might wide-swing, and tighter if you expect a slow shoulder peek.

### 10-Minute Range Drill
- Enter the Practice Range and spawn Easy bots.
- Keep your crosshair at head level between spawns—never let it dip toward the floor.
- Tap 1–2 bullets per burst, reset movement completely before firing.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    gameSlug: "valorant",
    title: "Economy, Buy Rounds & Spike Timing",
    topic: "Game sense",
    difficulty: "Intermediate",
    estimatedDuration: 20,
    content: `## Playing the Round Clock & Team Economy
Winning rounds in Valorant is about coordinating rifles and utility together rather than forcing weak buys alone.

### Core Economy Checkpoints
- **Full Buy vs Eco:** Sync your buy with teammates so everyone enters key gun rounds with rifles, armor, and core abilities.
- **Post-Plant Positioning:** Once the Spike is planted, your objective shifts from hunting kills to **denying the defuse** from crossfires.
- **45-Second Spike Timer:** Learn the visual and audio pulse speeds so you know whether to stick a half-defuse or tap-fake to bait a defender peek.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    gameSlug: "bgmi",
    title: "Zone Rotations & Safe Cover Paths",
    topic: "Zone rotations",
    difficulty: "Beginner",
    estimatedDuration: 15,
    content: `## Surviving Mid-Game Circles in BGMI
Most early eliminations happen during late, panic-driven rotations across open terrain.

### Rotation Checklist
1. **Scout the next circle early:** Move within the first 45 seconds of a new zone shift before choke points are gated.
2. **Play terrain ridges and vehicles:** Use dips, rocks, and parked vehicles as mobile hard cover when crossing open fields.
3. **Carry utility for rotation:** Keep at least 3–4 smoke grenades specifically for crossing exposed roads or reviving teammates.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    gameSlug: "bgmi",
    title: "Recoil Control & Gyroscope Stability",
    topic: "Recoil and spray control",
    difficulty: "Intermediate",
    estimatedDuration: 20,
    content: `## Tightening Your Mid-Range Sprays
Consistent AR sprays come from matching crouch-firing with smooth downward pull.

### Training Ground Routine
- **Crouch before firing:** Crouching immediately reduces vertical and horizontal spread on 5.56mm rifles.
- **Pull smoothly for the first 12 bullets:** Focus on landing accurate 10–15 round bursts instead of emptying a full magazine inaccurately.
- **Tune red-dot and 3x sensitivities separately:** Adjust ADS gyroscope sensitivity in small 5–10% increments until your crosshair stays level on a 50m moving target.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    gameSlug: "fortnite",
    title: "Defensive Box Building & Right-Hand Peeks",
    topic: "Building fundamentals",
    difficulty: "Beginner",
    estimatedDuration: 15,
    content: `## Protecting Yourself Before Returning Fire
In Fortnite, taking zero unnecessary damage is just as valuable as hitting high pump shots.

### Key Habits
1. **Build first when tagged:** Immediately place a wall and ramp toward incoming shots to reset the fight.
2. **Use right-hand peeks:** Because your camera sits over the right shoulder, top-right triangle edits and right-side window peeks expose minimal hitbox.
3. **Never jump blindly into someone else's box** unless you already hold ownership of the separating wall or cone.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    gameSlug: "fortnite",
    title: "Piece Control & Cone Placement",
    topic: "Piece control & editing",
    difficulty: "Intermediate",
    estimatedDuration: 20,
    content: `## Controlling Space Around Your Opponent
Piece control means claiming the walls, floor, and cones around an opponent's movement path before they do.

### Practice Sequence
- **Cone slide:** Place a cone over an opponent's ramp early to stop them from building upward.
- **Box through a window:** Edit a center window, place a cone inside their box, then claim side walls safely from behind cover.
- **Reset immediately:** Practice single-tile edit + confirm + instant reset after every shot.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    gameSlug: "minecraft",
    title: "First-Day Survival & Iron Efficiency",
    topic: "Survival efficiency",
    difficulty: "Beginner",
    estimatedDuration: 15,
    content: `## Clean First-Day Progression in Survival
Having reliable food, shelter, and iron gear before nightfall removes early survival stress.

### Step-by-Step Opening
1. **Gather 16–20 logs** immediately and craft a wooden pickaxe only long enough to mine 11 cobblestone (stone pickaxe + furnace + stone axe).
2. **Prioritize a shield and iron pickaxe** with your first 4 iron ingots—a shield blocks skeleton arrows and creeper blasts completely.
3. **Carry a water bucket** on your hotbar once you collect 3 more iron to prevent fall damage and create safe cave descents.`,
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    gameSlug: "minecraft",
    title: "Redstone Signals, Repeaters & Simple Automation",
    topic: "Redstone & automation",
    difficulty: "Intermediate",
    estimatedDuration: 25,
    content: `## Understanding Redstone Power Flow
Every automated farm or hidden door in Minecraft follows two simple ideas: signal strength (0–15) and block powering.

### Core Components
- **Redstone Dust:** Carries signal up to 15 blocks before fading.
- **Repeaters:** Refresh signal back to 15, add 1–4 ticks of delay, and lock signals in one direction.
- **Observers:** Emit a brief 1-tick pulse whenever the block directly in front of them changes state—ideal for automatic sugarcane or bamboo harvesters.`,
  },
];

export const SEED_QUIZZES: QuizDefinition[] = [
  {
    id: "quiz-valorant-fundamentals",
    gameId: "valorant",
    gameSlug: "valorant",
    gameName: "Valorant",
    topic: "Crosshair Placement & Round Fundamentals",
    difficulty: "Beginner",
    description:
      "Test your understanding of head-height pre-aim, movement accuracy, economy sync, and Spike timing.",
    isSample: true,
    questions: [
      {
        id: "val-q1",
        prompt: "Why is keeping your crosshair at head height more reliable than relying on flick shots?",
        options: [
          "It reduces the distance your mouse must travel when an enemy peeks",
          "It increases rifle magazine capacity",
          "It makes footsteps quieter when walking",
          "It disables weapon recoil completely",
        ],
        correctIndex: 0,
        explanation:
          "Pre-aiming at head height minimizes mouse travel and reaction time required to land an accurate first shot.",
      },
      {
        id: "val-q2",
        prompt: "What happens if you fire a rifle in Valorant while still running at full speed?",
        options: [
          "Bullets travel faster",
          "Movement inaccuracy causes shots to spread unpredictably",
          "Abilities recharge immediately",
          "Headshot damage doubles",
        ],
        correctIndex: 1,
        explanation:
          "Stopping movement cleanly before shooting is essential because moving severely increases rifle spread.",
      },
      {
        id: "val-q3",
        prompt: "What is 'slicing the pie' when clearing a site or hallway?",
        options: [
          "Throwing all utility at the start of the round",
          "Clearing one potential enemy angle at a time while keeping cover",
          "Jumping sideways into the middle of the site",
          "Always rotating to the opposite site without checking corners",
        ],
        correctIndex: 1,
        explanation:
          "Slicing angles isolates one threat at a time so you aren't exposed to multiple defenders simultaneously.",
      },
      {
        id: "val-q4",
        prompt: "Once your team plants the Spike, what should your main priority become?",
        options: [
          "Chasing surviving enemies across the map alone",
          "Playing crossfires and delaying the defuse safely",
          "Dropping your primary rifle for a pistol",
          "Standing directly on top of the Spike without cover",
        ],
        correctIndex: 1,
        explanation:
          "After planting, defenders must come to you—holding safe crossfires and burning clock wins rounds reliably.",
      },
      {
        id: "val-q5",
        prompt: "Why should teammates coordinate buy rounds and save rounds together?",
        options: [
          "So the whole team has rifles and utility at the same time for higher-odds rounds",
          "Because the game bans buying armor on odd rounds",
          "It automatically grants bonus ultimates",
          "It reduces Spike plant time by half",
        ],
        correctIndex: 0,
        explanation:
          "Coordinated team buys ensure everyone enters gun rounds with full rifles, shields, and supportive utility.",
      },
    ],
  },
  {
    id: "quiz-bgmi-fundamentals",
    gameId: "bgmi",
    gameSlug: "bgmi",
    gameName: "BGMI",
    topic: "Rotations, Cover & Recoil Control",
    difficulty: "Beginner",
    description:
      "Assess your knowledge of safe zone rotations, smoke utility, crouching sprays, and mid-game positioning.",
    isSample: true,
    questions: [
      {
        id: "bgmi-q1",
        prompt: "When is the safest time to rotate toward a new playzone in BGMI?",
        options: [
          "Right after the blue zone starts closing behind you",
          "Early after the new circle appears, before choke points are camped",
          "Only when you run out of healing items",
          "By running straight across open fields without scouting",
        ],
        correctIndex: 1,
        explanation:
          "Early rotations let your squad claim strong compound or ridge cover before opponents lock down entry routes.",
      },
      {
        id: "bgmi-q2",
        prompt: "What immediate effect does crouching have during a mid-range AR spray?",
        options: [
          "It lowers recoil and tightens bullet spread",
          "It increases scope magnification",
          "It makes armor indestructible",
          "It reloads faster",
        ],
        correctIndex: 0,
        explanation:
          "Crouching stabilizes your stance and noticeably reduces rifle recoil during sustained bursts.",
      },
      {
        id: "bgmi-q3",
        prompt: "Why should you carry multiple smoke grenades into late circles?",
        options: [
          "They deal direct explosive damage through walls",
          "They create visual cover for revives, looting, and open-ground crossings",
          "They make vehicles drive faster",
          "They reveal enemy positions on the minimap",
        ],
        correctIndex: 1,
        explanation:
          "Smokes block enemy sightlines so your squad can cross open terrain or safely revive downed teammates.",
      },
      {
        id: "bgmi-q4",
        prompt: "What is the advantage of burst-firing 10–15 bullets instead of spraying an entire 40-round mag at 100m?",
        options: [
          "Resetting recoil keeps shots on target instead of drifting sideways",
          "Bullets deal double damage after 15 rounds",
          "It hides your weapon on audio",
          "It disables enemy helmets",
        ],
        correctIndex: 0,
        explanation:
          "Horizontal recoil becomes harder to control deep into a spray; short bursts keep accuracy high.",
      },
      {
        id: "bgmi-q5",
        prompt: "Why do experienced squads park vehicles strategically near ridges or compounds?",
        options: [
          "To block their own doorway",
          "To use the vehicle chassis as emergency hard cover and quick exit transport",
          "Because vehicles generate extra ammo",
          "To attract every nearby squad immediately",
        ],
        correctIndex: 1,
        explanation:
          "Vehicles double as emergency cover in open terrain and preserve fast rotation options for the next zone.",
      },
    ],
  },
  {
    id: "quiz-fortnite-fundamentals",
    gameId: "fortnite",
    gameSlug: "fortnite",
    gameName: "Fortnite",
    topic: "Building, Peeks & Piece Control",
    difficulty: "Beginner",
    description:
      "Check your mastery of defensive building, right-hand peeks, cone control, and edit resets.",
    isSample: true,
    questions: [
      {
        id: "fn-q1",
        prompt: "Why are right-hand edits (like top-right corner triangles) preferred in box fights?",
        options: [
          "Your camera sits over your right shoulder, letting you see enemies while exposing less of your hitbox",
          "Right-hand edits give structures double health",
          "Shotguns fire faster through right-hand windows",
          "Left-hand edits cannot be reset",
        ],
        correctIndex: 0,
        explanation:
          "Fortnite's third-person camera is offset to the right, making right-hand peeks much safer than left-hand peeks.",
      },
      {
        id: "fn-q2",
        prompt: "What should your first reaction usually be when surprised by enemy shots from an unknown angle?",
        options: [
          "Stand still and look around before building",
          "Place protective walls/ramp toward the shots first, then locate the opponent",
          "Sprint straight forward with your pickaxe out",
          "Drop all healing items",
        ],
        correctIndex: 1,
        explanation:
          "Building immediate cover stops follow-up damage and gives you space to orient and counter-attack.",
      },
      {
        id: "fn-q3",
        prompt: "What does 'piece control' mean in Fortnite?",
        options: [
          "Collecting only one weapon type",
          "Building walls, floors, and cones around an enemy's path to limit their escape",
          "Never editing any structure during a match",
          "Playing strictly on the edge of the map",
        ],
        correctIndex: 1,
        explanation:
          "Piece control means claiming surrounding building tiles early so you dictate angles and prevent opponent escapes.",
      },
      {
        id: "fn-q4",
        prompt: "Why is placing a cone on top of an opponent's ramp so effective?",
        options: [
          "It blocks their upward ramp momentum and traps them underneath",
          "It heals your shield automatically",
          "It destroys their inventory",
          "It increases storm speed",
        ],
        correctIndex: 0,
        explanation:
          "Coning an enemy's ramp stops their high-ground push and forces them to change direction or edit defensively.",
      },
      {
        id: "fn-q5",
        prompt: "What should you do right after taking a quick peek shot through an edited wall?",
        options: [
          "Leave the edit wide open while reloading",
          "Reset the edit immediately to restore solid cover",
          "Break your own wall with a pickaxe",
          "Stand directly in the open window",
        ],
        correctIndex: 1,
        explanation:
          "Resetting the edit immediately blocks the opponent's return shot and keeps control of the fight.",
      },
    ],
  },
  {
    id: "quiz-minecraft-fundamentals",
    gameId: "minecraft",
    gameSlug: "minecraft",
    gameName: "Minecraft",
    topic: "Survival Progression & Redstone Basics",
    difficulty: "Beginner",
    description:
      "Verify your knowledge of early survival priorities, shields, water buckets, and Redstone signal mechanics.",
    isSample: true,
    questions: [
      {
        id: "mc-q1",
        prompt: "Why is crafting a shield with your early iron so impactful in survival?",
        options: [
          "It lets you block skeleton arrows, melee hits, and creeper blasts",
          "It mines obsidian faster than diamond",
          "It eliminates hunger permanently",
          "It doubles XP drops from coal",
        ],
        correctIndex: 0,
        explanation:
          "A shield costs just 1 iron ingot and planks, yet prevents massive early-game damage from skeletons and creepers.",
      },
      {
        id: "mc-q2",
        prompt: "What are two key survival uses for carrying a water bucket on your hotbar?",
        options: [
          "Speeding up furnaces and breeding wolves",
          "Breaking fall damage (MLG water) and turning lava into safe obsidian paths",
          "Mining bedrock and enchanting tools",
          "Stopping phantom spawns permanently",
        ],
        correctIndex: 1,
        explanation:
          "Water buckets save you from fatal falls and convert dangerous lava lakes in caves into walkable obsidian.",
      },
      {
        id: "mc-q3",
        prompt: "How far can a Redstone signal travel along Redstone Dust before losing all power?",
        options: ["5 blocks", "15 blocks", "32 blocks", "64 blocks"],
        correctIndex: 1,
        explanation:
          "Redstone power starts at level 15 and drops by 1 per block of dust, reaching 0 after 15 blocks without a repeater.",
      },
      {
        id: "mc-q4",
        prompt: "What does a Redstone Repeater do when placed in a Redstone line?",
        options: [
          "Refreshes signal strength back to 15 and can add 1–4 ticks of delay",
          "Turns iron ore into gold",
          "Powers blocks in all 6 directions equally without delay",
          "Breaks adjacent pistons",
        ],
        correctIndex: 0,
        explanation:
          "Repeaters boost fading signals back to full strength (15), enforce one-way signal flow, and add configurable tick delay.",
      },
      {
        id: "mc-q5",
        prompt: "Which Redstone block emits a short pulse whenever the block in front of it changes?",
        options: ["Hopper", "Observer", "Dispenser", "Comparator"],
        correctIndex: 1,
        explanation:
          "Observers detect block-state updates (like crop growth or piston movement) and output a brief Redstone pulse.",
      },
    ],
  },
];
