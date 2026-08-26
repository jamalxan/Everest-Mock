// Demo / static data for the Vocably Mock prototype.
// Persistence (DB, auth) and AI grading are wired via the backend (see backend/exam.py, backend/ai_grading.py).

export const LOCATIONS = [
  "Vocably Mock — Chilonzor",
  "Vocably Mock — Yunusobod",
  "Vocably Mock — Sergeli",
  "Vocably Mock — Mirzo Ulug'bek",
];

export const LEVELS = ["A2 / Beginner", "B1 / Pre-Intermediate", "B2 / Intermediate", "C1 / Advanced", "5.0 - 5.5", "6.0 - 6.5", "7.0+"];

// OFFLINE prices (higher: live examiner + venue + feedback folder)
export const OFFLINE_TARIFFS = [
  { id: "one", key: "One Timer", price: 80000, sessions: 1, per: 80000, popular: false },
  { id: "three", key: "Three Sessions", price: 180000, sessions: 3, per: 60000, popular: true },
  { id: "six", key: "Six Sessions", price: 300000, sessions: 6, per: 50000, popular: false },
  { id: "twelve", key: "Twelve Sessions", price: 500000, sessions: 12, per: 42000, popular: false },
];

// ONLINE prices (much cheaper: automatic / AI scoring, no venue or examiner)
export const ONLINE_PLANS = [
  { id: "trial", nameKey: "trial", descKey: "trialD", price: 0, popular: false, highlight: true },
  { id: "single", nameKey: "single", descKey: "singleD", price: 15000, popular: false },
  { id: "weekly", nameKey: "weekly", descKey: "weeklyD", price: 39000, popular: true },
  { id: "monthly", nameKey: "monthly", descKey: "monthlyD", price: 99000, popular: false },
];

export const TESTIMONIALS = [
  {
    name: "Madina Karimova", band: "8.0", loc: "Yunusobod", rating: 5,
    uz: "Vocably Mock haqiqiy imtihondan farq qilmadi. Batafsil AI feedback tufayli zaif tomonlarimni aniq bildim.",
    ru: "Vocably Mock не отличался от настоящего экзамена. Благодаря подробному AI-фидбеку я точно понял свои слабые места.",
    en: "Vocably Mock felt exactly like the real exam. The detailed AI feedback showed me exactly where to improve."
  },
  {
    name: "Jasur Toshmatov", band: "7.5", loc: "Sergeli", rating: 5,
    uz: "Online mock'larda cheksiz mashq qildim. AI feedback Writing'da menga juda yordam berdi.",
    ru: "Я бесконечно тренировался на онлайн mock. AI фидбек очень помог мне в Writing.",
    en: "I practiced endlessly with the online mocks. The AI feedback helped me a lot in Writing."
  },
  {
    name: "Nilufar Ahmedova", band: "8.5", loc: "Onlayn", rating: 5,
    uz: "Speaking'ni yozib olib, AI'dan bir necha soniyada batafsil tahlil oldim. Ishonchim oshdi va maqsadli bandimga erishdim!",
    ru: "Записала Speaking и через несколько секунд получила подробный анализ от AI. Уверенность выросла, и я достигла целевого балла!",
    en: "I recorded my Speaking and got a detailed AI analysis within seconds. My confidence grew and I reached my target band!"
  },
];

export const CONTACT = {
  telegram: "@vocably_uz",
  telegramHref: "https://t.me/vocably_uz",
  website: "vocably.uz",
  websiteHref: "https://vocably.uz",
  email: "support@vocably.uz",
  emailHref: "mailto:support@vocably.uz",
};

// ---- Payment methods (Uzbekistan) ----
// Demo only — no real gateway; selecting one simulates a redirect/processing flow.
export const PAYMENT_METHODS = [
  { id: "payme", name: "Payme", color: "#27C2D6", short: "P", descKey: "payme" },
  { id: "click", name: "Click", color: "#00A6E9", short: "C", descKey: "click" },
  { id: "uzum", name: "Uzum Bank", color: "#7B2FF7", short: "U", descKey: "uzum" },
  { id: "cash", name: "Cash", color: "#1DB879", short: "₴", descKey: "cash" },
];

// ---- Offline seat availability (deterministic demo) ----
// Each branch runs a fixed number of seats per shift. We derive a stable
// "taken" count from a hash of branch+date+shift so the same selection always
// shows the same availability (no backend yet).
export const SEATS_PER_SHIFT = 18;

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0; // force 32-bit int
  }
  return Math.abs(h);
}

function dateKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// Returns { total, taken, available, status } or null if inputs incomplete.
export function getSeatAvailability(location, date, shift) {
  if (!location || !date || !shift) return null;
  const total = SEATS_PER_SHIFT;
  const h = hashString(`${location}|${dateKey(date)}|${shift}`);
  const taken = h % (total + 1); // 0..total
  const available = Math.max(0, total - taken);
  let status = "available";
  if (available <= 0) status = "full";
  else if (available <= 4) status = "limited";
  return { total, taken, available, status };
}

// ---- Demo mock content (test interface fallback — mirrors backend/content.py) ----
const READING_HEADINGS = [
  "A surprising discovery that changed scientific understanding",
  "The remarkable scale of an insect-built structure",
  "Applying nature's design to human buildings",
];

export const DEMO_MOCK = {
  id: "full-8",
  title: "Full Mock #8",
  type: "Academic",
  sections: {
    listening: {
      audioLabel: "Section 1 — A phone call about community centre membership",
      audioScript: "Staff: Good afternoon, Riverside Community Centre, how can I help you? Caller: Hi, I would like to ask about becoming a member, please. Staff: Of course. We are open from six a.m. until nine p.m. on weekdays. Caller: And what about the membership fee? Staff: The annual fee for adults is sixty dollars, but students pay less. Caller: Good to know. Is the swimming pool open every day? Staff: Yes, except Wednesdays, when we close it for cleaning. Caller: And how many books can members borrow from the library? Staff: Members can borrow up to five items at a time, for two whole weeks. Caller: Perfect. Could I get the centre's postcode for our records? Staff: Yes, it's S W 1, 4 R T. Caller: Thank you so much! Staff: You're welcome, have a nice day.",
      questions: [
        { id: "l1", type: "gap", text: "The centre is open until ______ on weekdays.", correct: ["9 pm", "9pm", "nine pm", "9", "nine"] },
        { id: "l2", type: "gap", text: "The annual membership fee for adults is $______.", correct: ["60", "sixty", "$60"] },
        { id: "l3", type: "gap", text: "The swimming pool is closed on ______.", correct: ["wednesday", "wednesdays"] },
        { id: "l4", type: "gap", text: "Members can borrow up to ______ items from the library.", correct: ["5", "five"] },
        { id: "l5", type: "mcq", text: "How long can members keep a borrowed item?", options: ["One week", "Two weeks", "Three weeks", "One month"], correct: 1 },
        { id: "l6", type: "gap", text: "The centre's postcode is ______.", correct: ["sw1 4rt", "sw14rt"] },
      ],
    },
    reading: {
      passageTitle: "The Architecture of Termite Mounds",
      passage: "Termite mounds are among the most remarkable structures built by any non-human species. Despite being constructed by insects only a few millimetres long, these towers can reach heights of several metres and remain standing for decades. The internal architecture of a mound is a sophisticated ventilation system. As the colony metabolises, it generates heat and carbon dioxide, which must be removed to keep conditions stable for the millions of termites within.\n\nScientists once believed that mounds worked like chimneys, with warm air rising and escaping through a hole at the top. However, more recent research has shown that many mounds are in fact closed at the top. Instead, the structure relies on daily temperature swings between day and night. During the day, the outer walls heat up, driving air upward through the outer channels; at night the process reverses. This oscillating flow gradually flushes stale air out and draws fresh air in, without any single permanent opening.\n\nEngineers have begun to study these structures for inspiration. Buildings modelled on termite ventilation can maintain comfortable internal temperatures while using a fraction of the energy required by conventional air conditioning. The principle is elegantly simple: rather than fighting the external climate, the design works with the natural rhythm of heating and cooling.",
      headings: READING_HEADINGS,
      questions: [
        { id: "r1", type: "mcq", text: "What is the main function of a termite mound's internal architecture?", options: ["Storing food", "Ventilation and temperature control", "Protection from predators", "Water collection"], correct: 1 },
        { id: "r2", type: "mcq", text: "What did scientists originally believe about how mounds worked?", options: ["They worked like chimneys", "They were solid throughout", "They stored cold air underground", "They had no airflow"], correct: 0 },
        { id: "r3", type: "tfng", text: "All termite mounds have an opening at the top that lets warm air escape.", options: ["True", "False", "Not Given"], correct: 1 },
        { id: "r4", type: "tfng", text: "Engineers have found no practical use for studying termite mounds.", options: ["True", "False", "Not Given"], correct: 1 },
        { id: "r5", type: "gap", text: "Airflow in many mounds is driven by daily ______ swings between day and night.", correct: ["temperature", "temperature swings"] },
        { id: "r6", type: "matching", text: "Which heading best fits Paragraph 1?", options: READING_HEADINGS, correct: 1 },
        { id: "r7", type: "matching", text: "Which heading best fits Paragraph 2?", options: READING_HEADINGS, correct: 0 },
        { id: "r8", type: "matching", text: "Which heading best fits Paragraph 3?", options: READING_HEADINGS, correct: 2 },
      ],
    },
    writing: {
      task1: "The chart below shows the number of students who took the IELTS mock exam on Vocably Mock over six months. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
      task2: "Some people believe that practising under exam conditions is the best way to prepare for a test, while others think that relaxed, untimed study is more effective. Discuss both views and give your own opinion. Write at least 250 words.",
    },
    speaking: {
      parts: [
        { id: "s1", label: "Part 1 — Introduction", question: "Let's talk about your hometown. Where are you from, and what do you like most about it?" },
        { id: "s2", label: "Part 2 — Cue card", question: "Describe a goal you worked hard to achieve. You should say: what it was, how you prepared, what difficulties you faced, and how you felt when you achieved it." },
        { id: "s3", label: "Part 3 — Discussion", question: "Do you think setting ambitious goals is always a good idea? Why or why not?" },
      ],
    },
  },
};

export const SECTION_META = {
  listening: { time: 30 * 60, icon: "Headphones" },
  reading: { time: 60 * 60, icon: "BookOpen" },
  writing: { time: 60 * 60, icon: "PenLine" },
  speaking: { time: 14 * 60, icon: "Mic" },
};

// ---- Dashboard demo ----
export const DASH_STATS = { lastOverall: 6.0, growth: 1.0, mocksTaken: 7, streak: 5, targetBand: 7.5 };

// Only mocks with real backend content are listed — every card here must
// actually work end-to-end when started (no dead-end demo entries).
export const AVAILABLE_MOCKS = [
  { id: "full-8", title: "Full Mock #8", type: "Academic", sections: 4, duration: "2h 45m" },
];

export const RECENT_RESULTS = [
  { id: "mock-7", title: "Full Mock #7", overall: 6.0, date: "12 Fev" },
  { id: "mock-6", title: "Full Mock #6", overall: 5.5, date: "05 Fev" },
  { id: "mock-5", title: "Reading Set #5", overall: 6.5, date: "28 Yan" },
];

// ---- Result / feedback demo ----
export const DEMO_RESULT = {
  mockTitle: "Full Mock #8",
  date: "19 Fev 2025",
  overall: 7.5,
  sections: [
    { key: "listening", band: 8.5 },
    { key: "reading", band: 7.0 },
    { key: "writing", band: 7.0 },
    { key: "speaking", band: 7.0 },
  ],
  feedback: {
    listening: {
      uz: { s: ["Map va diagram savollarida juda kuchli", "Raqam va sanalarni aniq ushlaysiz"], i: ["Distractor (chalg'ituvchi) javoblarga ehtiyot bo'ling"] },
      ru: { s: ["Очень сильны в вопросах с картами и диаграммами", "Точно улавливаете числа и даты"], i: ["Остерегайтесь отвлекающих вариантов"] },
      en: { s: ["Very strong on map and diagram questions", "You catch numbers and dates accurately"], i: ["Watch out for distractor options"] },
    },
    reading: {
      uz: { s: ["Skimming va scanning tezligi yaxshi"], i: ["True/False/Not Given'da ehtiyot bo'ling", "Matching headings'da ko'proq mashq qiling"] },
      ru: { s: ["Хорошая скорость skimming и scanning"], i: ["Будьте осторожны с True/False/Not Given", "Больше практики в matching headings"] },
      en: { s: ["Good skimming and scanning speed"], i: ["Be careful with True/False/Not Given", "Practice matching headings more"] },
    },
    writing: {
      uz: { s: ["Task 2 strukturasi aniq va mantiqiy"], i: ["Lexical resource'ni boyiting", "Task 1'da overview'ni unutmang"] },
      ru: { s: ["Структура Task 2 чёткая и логичная"], i: ["Обогатите lexical resource", "Не забывайте overview в Task 1"] },
      en: { s: ["Task 2 structure is clear and logical"], i: ["Enrich your lexical resource", "Don't forget the overview in Task 1"] },
    },
    speaking: {
      uz: { s: ["Ravon gapirasiz, pauzalar kam"], i: ["Part 3'da fikrlaringizni kengaytiring", "Idiomatik iboralardan foydalaning"] },
      ru: { s: ["Говорите бегло, мало пауз"], i: ["Расширяйте идеи в Part 3", "Используйте идиоматические выражения"] },
      en: { s: ["You speak fluently with few pauses"], i: ["Expand your ideas in Part 3", "Use more idiomatic expressions"] },
    },
  },
};

export function formatSoum(n) {
  return new Intl.NumberFormat("ru-RU").format(n);
}
