export type Dept = {
  slug: string;
  name: string;
  title: string;
  blurb: string;
  url?: string;
  image?: string;
  status: "live" | "check" | "coming";
};

export const departments: Dept[] = [
  {
    slug: "cantus",
    name: "Cantus",
    title: "Department of Chant",
    blurb: "Gregorian chant, Latin pronunciation and the eight modes — sung one phrase at a time.",
    url: "https://cantus.sagadoglabs.com",
    image: "/depts/cantus.jpg",
    status: "live",
  },
  {
    slug: "polyphony",
    name: "Polyphony",
    title: "Department of Choral Singing",
    blurb: "Learn your own soprano, alto, tenor or bass part in Renaissance and Baroque works, with the other voices beneath you.",
    url: "https://polyphony.sagadoglabs.com",
    status: "check",
  },
  {
    slug: "etude",
    name: "Etude",
    title: "Department of Instruments",
    blurb: "Piano and guitar, learned through short practice loops that speed up as you improve.",
    url: "https://etude.sagadoglabs.com",
    status: "check",
  },
  {
    slug: "reel",
    name: "Reel",
    title: "Irish Traditional Music",
    blurb: "Jigs, reels, hornpipes and airs on whistle, fiddle or flute, learned by ear one phrase at a time.",
    url: "https://reel.sagadoglabs.com",
    status: "check",
  },
  {
    slug: "chorale",
    name: "Chorale",
    title: "Harmony & Ear Training",
    blurb: "Name the chords, hear the cadences, and tap or sing Bach’s bass line, across 331 four-part chorales.",
    url: "https://chorale.sagadoglabs.com",
    status: "check",
  },
];

export const planned: Dept[] = [
  { slug: "neuma", name: "Neuma", title: "Reading Square-Note Notation", blurb: "Read the four-line staff and square neumes with confidence.", status: "coming" },
];

export type Lesson = { label: string; dept: string; href: string };
export type Level = { n: number; name: string; summary: string; lessons: Lesson[]; capstone?: string };

export const levels: Level[] = [
  {
    n: 1,
    name: "Foundations",
    summary: "Find your voice and your pulse. Match pitch, keep time, and learn to read the page.",
    lessons: [
      { label: "Sing a single phrase: Ad te levavi", dept: "Cantus", href: "https://cantus.sagadoglabs.com" },
      { label: "Pitch matching with the tutor", dept: "Cantus", href: "https://cantus.sagadoglabs.com" },
      { label: "A first piece, hands separately", dept: "Etude", href: "https://etude.sagadoglabs.com" },
      { label: "Steady rhythm with practice loops", dept: "Etude", href: "https://etude.sagadoglabs.com" },
    ],
  },
  {
    n: 2,
    name: "Ensemble",
    summary: "Sing one line against others. Learn to listen, blend and hold your part.",
    lessons: [
      { label: "Your part in a four-voice motet", dept: "Polyphony", href: "https://polyphony.sagadoglabs.com" },
      { label: "Switch voices: sing alto, then tenor", dept: "Polyphony", href: "https://polyphony.sagadoglabs.com" },
      { label: "Intervals and simple harmony", dept: "Chorale", href: "https://chorale.sagadoglabs.com" },
      { label: "Chant in the modes", dept: "Cantus", href: "https://cantus.sagadoglabs.com" },
    ],
  },
  {
    n: 3,
    name: "Mastery",
    summary: "Bring it all together in full works, ready for an audience.",
    lessons: [
      { label: "A complete chant, from memory", dept: "Cantus", href: "https://cantus.sagadoglabs.com" },
      { label: "A full choral work with your section", dept: "Polyphony", href: "https://polyphony.sagadoglabs.com" },
      { label: "A recital piece for piano or guitar", dept: "Etude", href: "https://etude.sagadoglabs.com" },
    ],
    capstone: "Final recorded performance",
  },
];

export const steps = [
  { t: "Practice with the tutor", d: "An AI teacher breaks each piece into short phrases, plays them, and explains what you are singing or playing." },
  { t: "Play it back", d: "Sing or play the phrase. Your pitch and tempo are scored against the music, phrase by phrase." },
  { t: "Earn your standing", d: "Collect badges as you improve, and a certificate when you complete each level." },
];

export const plans = [
  {
    name: "Free",
    price: "Always free",
    soon: false,
    points: ["Every tutor site", "Sample pieces in each department", "Pitch and tempo feedback"],
  },
  {
    name: "Member",
    price: "For the dedicated student",
    soon: true,
    points: ["The full music library", "The guided curriculum path", "Progress tracking and streaks", "Level certificates"],
  },
  {
    name: "Choir & Group",
    price: "For church choirs, homeschool co-ops and parish programs",
    soon: true,
    points: ["Everything in Member", "Seats for your whole group", "Assign pieces and follow section progress"],
  },
];
