import type { FolderSheet } from "@/components/ui/frosted-folder-lookbook"

export type DrawerId =
  | "story"
  | "levels"
  | "disciplines"
  | "dossier"
  | "camp"
  | "reviews"
  | "location"
  | "booking"

export interface ChamberConfig {
  id: string
  index: number
  code: string
  title: string
  telemetry: string
  caption: string
  ctaLabel: string
  drawerTarget: DrawerId
  secondaryCtaLabel?: string
  secondaryDrawerTarget?: DrawerId
  align: "center" | "left" | "right"
}

export const CHAMBERS: ChamberConfig[] = [
  {
    id: "origin",
    index: 0,
    code: "30.2978° N · 78.0697° E · 640M",
    title: "MUTANT MMA",
    telemetry: "INDIA'S LEADING MMA FIGHT TEAM · DEHRADUN",
    caption: "Forged in the hills of Uttarakhand. Scroll to fly inside the sanctum.",
    ctaLabel: "Book Trial Session",
    drawerTarget: "booking",
    secondaryCtaLabel: "Locate Sanctum",
    secondaryDrawerTarget: "location",
    align: "left",
  },
  {
    id: "grind",
    index: 1,
    code: "EST. 2018 / LEVEL 01 TO 03",
    title: "PURE GRIND",
    telemetry: "THREE LEVELS / INJURY-SAFE PROGRESSION",
    caption: "Started in 2018 by pro fighter Angad Bisht. Day-one beginners and MFN title contenders train on the same floor.",
    ctaLabel: "Explore 3-Level System",
    drawerTarget: "levels",
    secondaryCtaLabel: "Our Story",
    secondaryDrawerTarget: "story",
    align: "right",
  },
  {
    id: "craft",
    index: 2,
    code: "MON TO SAT / 06:30 TO 11:00 & 16:00 TO 20:30",
    title: "THE CRAFT",
    telemetry: "MMA / BOXING / KICKBOXING / BJJ / WRESTLING / S&C",
    caption: "Six combat disciplines under one roof. Kids, women's fitness, beginners, and pro sparring.",
    ctaLabel: "Batches & Schedule",
    drawerTarget: "disciplines",
    secondaryCtaLabel: "4.8 Rated Reviews & FAQ",
    secondaryDrawerTarget: "reviews",
    align: "left",
  },
  {
    id: "brotherhood",
    index: 3,
    code: "MFN 19 · JAN 20  |  LFC-3 · JAN 30",
    title: "CHAMPIONS",
    telemetry: "2× MFN WORLD CHAMPIONS · ROAD TO UFC PEDIGREE",
    caption: "Led by Angad Bisht (11-5) and undefeated MFN Lightweight World Champion Digamber Singh Rawat (7-0).",
    ctaLabel: "Meet the Fighters",
    drawerTarget: "dossier",
    secondaryCtaLabel: "Book a Free Trial",
    secondaryDrawerTarget: "booking",
    align: "right",
  },
  {
    id: "sanctum",
    index: 4,
    code: "RANA PLAZA / DEHRADUN / 4.8 RATED (377)",
    title: "ENTER THE CAGE",
    telemetry: "₹8,500 / 3 MONTHS | ₹25,000 / YEAR | OUTSTATION CAMPS",
    caption: "Train locally in Dehradun or come for a 3-month fight camp. PGs sit two minutes from the gym.",
    ctaLabel: "Find The Gym",
    drawerTarget: "location",
    secondaryCtaLabel: "Outstation 3-Month Camp",
    secondaryDrawerTarget: "camp",
    align: "left",
  },
]

export const ROSTER_FOLDER_SHEETS: FolderSheet[] = [
  {
    image: "/media/angad-octagon.jpg",
    alt: "Angad Bisht, Founder and Head Coach",
    code: "11-5-0",
    title: "Angad Bisht",
    detail: "Founder, Road to UFC / MFN Champ",
  },
  {
    image: "/media/digamber-mfn19.jpg",
    alt: "Digamber Singh Rawat, MFN Lightweight World Champion",
    code: "7-0-0",
    title: "Digamber Rawat",
    detail: "Reigning MFN Lightweight Champ",
  },
  {
    image: "/media/ig-fight-camp.jpg",
    alt: "Team Mutant pro and amateur fight squad",
    code: "MFN 19",
    title: "Team Mutant",
    detail: "Aminder Bisht, Riya Thapa, Squad",
  },
  {
    image: "/media/ig-gym-grappling.jpg",
    alt: "Grappling and striking floor at Rana Plaza, Dehradun",
    code: "640M",
    title: "Rana Plaza",
    detail: "Coach Vijay Thakur, Pro Mats",
  },
]

export interface FighterProfile {
  name: string
  role: string
  handle: string
  division: string
  record: string
  accolade: string
  nextFight: string
  image: string
}

export const FIGHTERS: FighterProfile[] = [
  {
    name: "Angad Bisht",
    role: "Founder & Head Coach",
    handle: "@angad_bisht",
    division: "Flyweight / Bantamweight",
    record: "11-5-0",
    accolade: "Former MFN Flyweight Champion. First MFN fighter to win across three divisions. Road to UFC Season 3 semifinalist.",
    nextFight: "LFC-3 Main Event vs. Sumit Kumar, Jan 30, 2027 (Hyderabad)",
    image: "/media/angad-octagon.jpg",
  },
  {
    name: "Digamber Singh Rawat",
    role: "Pro Fighter / MFN Champion",
    handle: "@digamber_singh_rawat",
    division: "Lightweight",
    record: "7-0-0 (6 TKOs)",
    accolade: "Undefeated MFN Lightweight World Champion from Chamoli, Uttarakhand.",
    nextFight: "MFN 19 Title Defense vs. Rahul Thapa, Jan 20, 2027 (Mumbai)",
    image: "/media/digamber-mfn19.jpg",
  },
  {
    name: "Vijay Thakur",
    role: "Head Striking Coach",
    handle: "@vijaythakur1412",
    division: "Boxing & Kickboxing",
    record: "Striking Coach",
    accolade: "Runs Advance Batch boxing, kickboxing, footwork, and fight-camp striking.",
    nextFight: "Cornering Team Mutant at MFN 19 and LFC-3",
    image: "/media/ig-gym-kickboxing.jpg",
  },
  {
    name: "Riya Thapa & Aminder Bisht",
    role: "MFN Pro Fight Team",
    handle: "@riyathapa_mma / @aminder_bisht",
    division: "Women's & Men's Pro MMA",
    record: "MFN 19 Lineup",
    accolade: "Fighting out of Dehradun on India's biggest MMA card.",
    nextFight: "Matrix Fight Night 19, Jan 20, 2027 (Mumbai)",
    image: "/media/ig-fight-camp.jpg",
  },
]

export const TRAINING_LEVELS = [
  {
    level: "LEVEL 01",
    name: "Fundamentals & Fitness",
    audience: "Beginners, Men & Women Fitness, Kids (Tiniest Warriors)",
    focus: "Stance, clean jab and cross mechanics, guard control, sweeps, basic submissions, and conditioning.",
    safety: "No hard sparring. Supervised technical drills keep beginners injury-free from day one.",
  },
  {
    level: "LEVEL 02",
    name: "Intermediate & Amateur Prep",
    audience: "Experienced Students & Amateur Competitors",
    focus: "Combination striking, side-step counters, chain wrestling, cage control, and live situational rounds.",
    safety: "No spinning back kicks, elbows, or uncontrolled knees. Joints and ligaments stay intact.",
  },
  {
    level: "LEVEL 03",
    name: "Advance / Pro Fight Team",
    audience: "National & International Amateur and Pro Fighters",
    focus: "Two sessions a day: 8 AM live grappling, Advance boxing and kickboxing, Friday S&C, hill work, and weight cuts.",
    safety: "Full camp supervision under Angad Bisht and Coach Vijay Thakur.",
  },
]

export const DISCIPLINES_SCHEDULE = [
  {
    time: "06:30 to 11:00",
    session: "Morning Combat & Fight Camp",
    details: "8:00 AM live grappling and BJJ rounds, Advance striking, Friday fighter S&C, and morning fitness batches.",
  },
  {
    time: "16:00 to 20:30",
    session: "Evening Fundamentals, Kids & Striking",
    details: "6:00 PM Beginners Fundamentals with Angad Bisht, Kids Tiniest Warriors, all-age fitness, and Advance boxing and kickboxing.",
  },
  {
    time: "SUNDAY",
    session: "Recovery & Hill Conditioning",
    details: "Gym closed for mat sanitization and recovery. Outdoor hill conditioning runs during active fight camps.",
  },
]

export const PRICING_PLANS = [
  {
    title: "3-Month Grind",
    price: "₹8,500",
    effective: "~₹2,833 / month",
    tag: "Most Popular / Local & Outstation",
    points: [
      "Full access to your assigned level (L1 to L3) and all classes",
      "The 3-month block Angad recommends for outstation fighters",
      "PGs and rental rooms sit within walking distance of Rana Plaza",
    ],
  },
  {
    title: "1-Year Brotherhood",
    price: "₹25,000",
    effective: "~₹2,083 / month",
    tag: "Best Value / Full Year",
    points: [
      "12 months of steady progression from fundamentals to competition",
      "Train directly under active MFN and Road to UFC fighters",
      "Built to keep real MMA training affordable in India",
    ],
  },
]

export const ACADEMY_LOCATION = {
  name: "MUTANT MMA & FITNESS ACADEMY",
  shortAddress: "Top Floor, Rana Plaza, 6 No. Puliya, Dehradun",
  exactAddress:
    "Top Floor, Rana Plaza, 6 No. Puliya, Chakdalanwala, Danda Dharampur, Indraprastha, Dehradun, Uttarakhand 248014, India",
  phoneDisplay: "+91 92584 30106",
  phoneRaw: "919258430106",
  email: "mutantmmaacademy@gmail.com",
  coordinates: [78.0697354, 30.2978054] as [number, number], // [lng, lat]
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=30.2978054,78.0697354&query_place_id=ChIJBXSV-gkpCTkRk_N8GyvhlnE",
  rating: "4.8",
  reviewsCount: 377,
}

/* ============================================================================
 * EXTENDED KNOWLEDGE-BASE DATA (verified from Tapology, IG, YouTube, Google)
 * ========================================================================== */

export const FIGHT_EVENTS = [
  {
    id: "mfn19",
    name: "MFN 19",
    short: "MFN 19 · MUMBAI",
    date: "2027-01-20T00:00:00+05:30",
    dateLabel: "JAN 20, 2027",
    venue: "Mumbai",
    bouts: [
      { slot: "Lightweight Title Defense", text: "Digamber Singh Rawat (c) vs. Rahul Thapa" },
      { slot: "Women's MMA", text: "Riya Thapa vs. Jojo Rajkumari" },
      { slot: "Team Mutant", text: "Aminder Bisht on the official MFN 19 lineup" },
    ],
  },
  {
    id: "lfc3",
    name: "LFC-3",
    short: "LFC-3 · HYDERABAD",
    date: "2027-01-30T00:00:00+05:30",
    dateLabel: "JAN 30, 2027",
    venue: "Hyderabad",
    bouts: [{ slot: "Main Event", text: "Angad Bisht vs. Sumit Kumar" }],
  },
]

export type FormResult = { r: "W" | "L"; m: string; when: string }

export interface FightCard {
  id: string
  name: string
  role: string
  handle: string
  igUrl: string
  division: string
  record: string
  image: string
  bio: string
  accolade: string
  trains: string
  form?: FormResult[]
  nextEventId?: string
  coachOption: string
}

export const COACH_OPTIONS = [
  "No preference",
  "Angad Bisht (Head Coach)",
  "Vijay Thakur (Striking Coach)",
  "Team Digamber Singh Rawat",
  "Team Riya Thapa / Aminder Bisht",
]

export const FIGHT_CARDS: FightCard[] = [
  {
    id: "angad",
    name: "Angad Bisht",
    role: "Founder & Head Coach",
    handle: "@angad_bisht",
    igUrl: "https://www.instagram.com/angad_bisht/",
    division: "Flyweight / Bantamweight",
    record: "11-5-0",
    image: "/media/angad-octagon.jpg",
    bio: "Won three pro fights in Super Fight League, then built Mutant MMA in 2018 so he could train day and night in the hills. Still fights, still teaches the 6 PM beginners class himself.",
    accolade:
      "Former MFN Flyweight World Champion · first MFN fighter to win in three weight divisions · Road to UFC Season 3 semifinalist",
    trains: "Beginners Fundamentals · Grappling & Submissions · Fight Camps · Weight cuts",
    form: [
      { r: "W", m: "SUB", when: "Oct 2026" },
      { r: "L", m: "DEC", when: "Aug 2025" },
      { r: "L", m: "DEC", when: "Aug 2024" },
      { r: "W", m: "TKO", when: "May 2024" },
      { r: "W", m: "SUB", when: "Nov 2022" },
      { r: "W", m: "SUB", when: "Jun 2022" },
      { r: "W", m: "SUB", when: "Apr 2022" },
    ],
    nextEventId: "lfc3",
    coachOption: "Angad Bisht (Head Coach)",
  },
  {
    id: "digamber",
    name: "Digamber Singh Rawat",
    role: "Pro Fighter · MFN World Champion",
    handle: "@digamber_singh_rawat",
    igUrl: "https://www.instagram.com/digamber_singh_rawat/",
    division: "Lightweight",
    record: "7-0-0",
    image: "/media/digamber-mfn19.jpg",
    bio: "From Aali Village, Chamoli, Uttarakhand. Undefeated as a pro, six of seven wins by TKO, and the reigning MFN Lightweight World Champion.",
    accolade: "Undefeated reigning MFN Lightweight World Champion · 6 TKOs, 1 decision",
    trains: "Advance fighter batch with the Mutant fight team",
    form: [
      { r: "W", m: "TKO", when: "May 2026" },
      { r: "W", m: "TKO", when: "Feb 2025" },
      { r: "W", m: "TKO", when: "Aug 2024" },
      { r: "W", m: "TKO", when: "Jul 2023" },
      { r: "W", m: "DEC", when: "Nov 2022" },
      { r: "W", m: "TKO", when: "Jun 2022" },
      { r: "W", m: "TKO", when: "Oct 2021" },
    ],
    nextEventId: "mfn19",
    coachOption: "Team Digamber Singh Rawat",
  },
  {
    id: "vijay",
    name: "Vijay Thakur",
    role: "Striking Coach",
    handle: "@vijaythakur1412",
    igUrl: "https://www.instagram.com/vijaythakur1412/",
    division: "Boxing & Kickboxing",
    record: "Head Striking Coach",
    image: "/media/ig-gym-kickboxing.jpg",
    bio: "Runs the Advance Batch boxing and kickboxing sessions: side-step counters, footwork drills and fight-camp striking.",
    accolade: "Leads Advance Batch Boxing & Kickboxing for the Mutant fight team",
    trains: "Boxing for MMA, Kickboxing, Footwork & Counters",
    coachOption: "Vijay Thakur (Striking Coach)",
  },
  {
    id: "riya-aminder",
    name: "Riya Thapa & Aminder Bisht",
    role: "MFN 19 Pro Lineup",
    handle: "@riyathapa_mma · @aminder_bisht",
    igUrl: "https://www.instagram.com/riyathapa_mma/",
    division: "Women's & Men's MMA",
    record: "Official MFN 19 lineup",
    image: "/media/ig-fight-camp.jpg",
    bio: "Representing Team Mutant on the MFN 19 card in Mumbai. Riya fights Jojo Rajkumari; Aminder is on the official lineup.",
    accolade: "Both named on Team Mutant's official MFN 19 lineup",
    trains: "Fight camp under Angad Bisht & Vijay Thakur",
    nextEventId: "mfn19",
    coachOption: "Team Riya Thapa / Aminder Bisht",
  },
]

export const STORY_TIMELINE = [
  {
    year: "2018",
    title: "Three wins, one decision",
    text: "After winning three pro fights in Super Fight League, Angad left Delhi's one-hour fitness gyms and opened Mutant MMA in Dehradun, so he could train day and night in the mountains. Rent: ₹19,000 a month.",
  },
  {
    year: "2022",
    title: "The belt",
    text: "Nov 18: Angad submits Mohamed Gamal at MFN 10 to take the Flyweight title. Digamber Singh Rawat makes his MFN debut earlier that year with a TKO.",
  },
  {
    year: "2024",
    title: "Road to UFC",
    text: "May: first-round TKO of John Dave Almanza in the Season 3 quarterfinal. August: a decision loss to Dong Hun Choi in the Las Vegas semifinal.",
  },
  {
    year: "2025",
    title: "Built from scratch",
    text: "Angad films the academy tour: three levels, injury-free sparring, ₹8,500 for three months. Rent is now ₹1,00,000 a month. Business comes second, training first.",
  },
  {
    year: "2026",
    title: "Two champions, one gym",
    text: "Digamber goes 7-0 at MFN 18 in May. Angad submits Marvin Malunes on October 24. The academy holds a 4.8 rating across 377 Google reviews.",
  },
  {
    year: "2027",
    title: "Fight camp is on",
    text: "Jan 20: MFN 19 in Mumbai with Digamber, Riya Thapa and Aminder Bisht. Jan 30: Angad headlines LFC-3 in Hyderabad.",
  },
]

export const STORY_QUOTES = [
  { text: "For me business comes second. Training comes first. It's not a business, it's a pure grind.", who: "Angad Bisht" },
  { text: "Mutant means something different from others. We don't go easy on training. We go hard, but smart.", who: "Angad Bisht" },
]

export const REVIEW_QUOTES = [
  {
    text: "The best MMA academy in India according to my experience. A great coach who built this from scratch, more economical than other academies, and the high-altitude training gives a real edge.",
    who: "Rashmikant Bhuriya",
    tag: "Fighter",
  },
  {
    text: "Great experience with experienced and helping coaches, seniors are also helpful, facilities are great. I'd recommend it to anyone looking to make a career in MMA or just get fit.",
    who: "Kanha",
    tag: "Student",
  },
  {
    text: "Hardcore workout for fitness as well as boxing, and the trainer is very supportive and corrects our mistakes. He makes you cross the boundaries.",
    who: "Sakshi Rawat",
    tag: "Women's fitness",
  },
  {
    text: "Exceptional. The coaching is top-notch, the environment is welcoming and the facilities are spotless. They prioritize safety.",
    who: "Yash Prateek",
    tag: "Student",
  },
  {
    text: "Really good place to learn MMA from scratch. The trainer is patient, hardworking and pays attention to each student.",
    who: "Ankit",
    tag: "Beginner",
  },
]

export const FAQS = [
  {
    q: "I'm 25, over 85 kg. Is it too late to start MMA?",
    a: "No. Level 01 is built for adults starting from zero: stance, basic strikes, guard control, conditioning. Come for a trial, and the coaches place you in the right batch.",
  },
  {
    q: "Do I need experience before joining?",
    a: "None. The 6 PM Beginners Fundamentals class is taught by Angad Bisht himself. Sparring only starts once your basics are safe.",
  },
  {
    q: "Is there a kids or women's batch?",
    a: "Yes. There is an all-age fitness and self-defence batch, including the kids' 'Tiniest Warriors' group, and women train in the boxing and fitness classes.",
  },
  {
    q: "How is injury risk handled?",
    a: "Strict rules: no uncontrolled spinning back-kicks, elbows or knees on newer students. Angad's stated priority is keeping every amateur injury-free.",
  },
  {
    q: "What are the fees, and can I get a refund?",
    a: "₹8,500 for 3 months or ₹25,000 for a year. Memberships are non-refundable once paid, so start with a free trial before committing.",
  },
  {
    q: "I live outside Dehradun. Can I come for a camp?",
    a: "Yes. Many students do a 3-month block, go home to level up and return. PGs and rooms are available around the academy. Use the Outstation Camp planner.",
  },
]

export const CAMP_CHECKLIST = [
  "Build baseline cardio and stamina before you arrive",
  "Strengthen chest, back and core with regular gym work",
  "Learn your basics: a clean jab and cross, and know your tap signals",
  "Pack mouthguard, shin guards and 16oz gloves, or ask the academy first",
  "Plan a 3-month block: train, go home, level up, return",
]

export const ARRIVAL_ROUTES = [
  {
    label: "From Dehradun Railway Station",
    url: "https://www.google.com/maps/dir/?api=1&origin=Dehradun+Railway+Station&destination=30.2978054,78.0697354",
  },
  {
    label: "From ISBT Dehradun",
    url: "https://www.google.com/maps/dir/?api=1&origin=ISBT+Dehradun&destination=30.2978054,78.0697354",
  },
  {
    label: "From Jolly Grant Airport (DED)",
    url: "https://www.google.com/maps/dir/?api=1&origin=Dehradun+Airport&destination=30.2978054,78.0697354",
  },
]

export const DISCIPLINE_CHIPS = [
  { id: "boxing", label: "Boxing", spin: -0.9, coach: "Vijay Thakur", note: "Advance Batch · footwork, side-step counters" },
  { id: "kick", label: "Kickboxing", spin: -0.35, coach: "Vijay Thakur", note: "Advance Batch · kicks, clinch, pad work" },
  { id: "bjj", label: "BJJ & Grappling", spin: 0.45, coach: "Angad Bisht", note: "8 AM live grappling rounds · scrambles to submissions" },
  { id: "kids", label: "Kids & Fitness", spin: 1.0, coach: "Mutant coaching team", note: "All-age batch · self-defence · 'Tiniest Warriors'" },
  { id: "sc", label: "Strength & Conditioning", spin: 1.6, coach: "Fight team", note: "Friday morning fighter S&C" },
]

export const MEDIA_LINKS = [
  { label: "Academy Instagram", sub: "32.8K followers", url: "https://www.instagram.com/mutantmmacademydehradun/" },
  { label: "Fight Team Instagram", sub: "Fighter collabs & S&C vlogs", url: "https://www.instagram.com/mutantmmafightteam/" },
  { label: "Built From Scratch (YouTube)", sub: "Angad Bisht on the academy", url: "https://www.youtube.com/watch?v=DHT3JwvsIcA" },
  { label: "Academy YouTube", sub: "Training highlights", url: "https://www.youtube.com/@Mutantmmaacadmey_" },
]

export const QUIZ_STEPS = [
  {
    q: "Who is training?",
    options: ["Adult, new to martial arts", "Kid or teen", "Experienced, want to compete"],
  },
  {
    q: "What's the main goal?",
    options: ["Fitness & fat loss", "Self-defence", "Fight in the cage"],
  },
]

export function recommendBatch(who: string, goal: string) {
  if (who.startsWith("Kid"))
    return {
      level: 0,
      title: "Kids 'Tiniest Warriors' & All-Age Fitness",
      detail: "Level 01 · evening all-age fitness and self-defence batch. Safe, supervised, no hard sparring.",
      coach: "Mutant coaching team",
    }
  if (who.startsWith("Experienced") || goal.startsWith("Fight"))
    return {
      level: 2,
      title: "Advance Batch & Fight Camp",
      detail: "Level 02 to 03. 8 AM live grappling, Advance boxing and kickboxing, Friday S&C. Coming from outside Dehradun? Ask about the 3-month camp.",
      coach: "Angad Bisht (Head Coach)",
    }
  return {
    level: 0,
    title: "6 PM Beginners Fundamentals",
    detail: "Level 01, taught by Angad Bisht. Stance, guard control, sweeps, and basic submissions. Fitness and self-defence built in.",
    coach: "Angad Bisht (Head Coach)",
  }
}
