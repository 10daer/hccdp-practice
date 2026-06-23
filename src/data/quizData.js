import courseQuestions from "./questions.json";
import examQuestions from "./examQuestions.json";
import servicesQuestions from "./servicesQuestions.json";

export const SET_SIZE = 50;
export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

// Short labels for the course bank's numbered modules.
const SHORT_LABELS = {
  1: "Architecture Design Methodology",
  2: "Typical Service Implementation",
  3: "Cloud Compute",
  4: "Cloud Storage",
  5: "Cloud Network",
  6: "Cloud Database",
  7: "Cloud Security",
  8: "Cloud O&M",
  9: "Distributed Architecture",
  10: "Highly Scalable System",
  11: "Disaster Recovery",
  12: "Automated Deployment",
  13: "Containers & Agility",
  14: "Advanced Services",
};

// Two question banks. The exam bank is flashcard-only.
export const BANKS = {
  course: {
    id: "course",
    label: "Course Bank",
    tagline: "From the 14 HCCDP course modules",
    flashcardOnly: false,
    questions: courseQuestions,
  },
  exam: {
    id: "exam",
    label: "Exam-Style Bank",
    tagline: "Exam-style, scenario-based (flashcard only)",
    flashcardOnly: true,
    questions: examQuestions,
  },
  services: {
    id: "services",
    label: "Services & Resources",
    tagline: "Deep dive on every service — harder, scenario-rich",
    flashcardOnly: false,
    questions: servicesQuestions,
  },
};

export const BANK_LIST = Object.values(BANKS).map((b) => ({
  id: b.id,
  label: b.label,
  tagline: b.tagline,
  flashcardOnly: b.flashcardOnly,
  count: b.questions.length,
}));

function bankQuestions(bank) {
  return (BANKS[bank] || BANKS.course).questions;
}

function moduleNumber(name) {
  const n = parseInt(name.split(".")[0], 10);
  return Number.isNaN(n) ? null : n;
}

// Ordered modules for a bank.
export function modulesForBank(bank) {
  const qs = bankQuestions(bank);
  const order = [];
  const counts = new Map();
  for (const q of qs) {
    if (!counts.has(q.module)) {
      counts.set(q.module, 0);
      order.push(q.module);
    }
    counts.set(q.module, counts.get(q.module) + 1);
  }
  let mods = order.map((name) => {
    const num = moduleNumber(name);
    return {
      key: name,
      number: num,
      label: num != null ? `${num}. ${SHORT_LABELS[num] || name}` : name,
      count: counts.get(name),
    };
  });
  // Course bank: sort numerically. Exam bank: keep authored order.
  if (bank === "course") mods = mods.sort((a, b) => (a.number || 0) - (b.number || 0));
  return mods;
}

// Topic dropdown entries for a bank.
export function topicsForBank(bank) {
  const qs = bankQuestions(bank);
  return [
    { value: "all", label: `All Topics (${qs.length} questions)`, count: qs.length },
    ...modulesForBank(bank).map((m) => ({
      value: m.key,
      label: `${m.label} (${m.count})`,
      count: m.count,
    })),
  ];
}

// Pool of questions for a bank + topic, in id order.
export function poolForTopic(bank, topic) {
  const qs = bankQuestions(bank);
  const pool = topic === "all" ? qs : qs.filter((q) => q.module === topic);
  return [...pool].sort((a, b) => a.id - b.id);
}

// Split a topic into sets of SET_SIZE.
export function setsForTopic(bank, topic) {
  const pool = poolForTopic(bank, topic);
  const sets = [];
  for (let i = 0; i < pool.length; i += SET_SIZE) {
    const slice = pool.slice(i, i + SET_SIZE);
    sets.push({
      index: sets.length,
      label:
        pool.length <= SET_SIZE
          ? `All ${slice.length} questions`
          : `Set ${sets.length + 1} · Q${i + 1}-${i + slice.length} (${slice.length})`,
      count: slice.length,
    });
  }
  return sets;
}

// Fisher-Yates shuffle (returns a new array; does not mutate input).
export function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build the active question array for a bank + topic + set index.
// The set membership is fixed (Set 1 = first 50, etc.), but the question
// ORDER is randomized on every call so each attempt is freshly shuffled.
// Option order is intentionally NOT shuffled (explanations reference A/B/C/D).
export function buildSet(bank, topic, setIndex) {
  const pool = poolForTopic(bank, topic);
  const slice = pool.slice(setIndex * SET_SIZE, setIndex * SET_SIZE + SET_SIZE);
  return shuffle(slice);
}

export function isBankFlashcardOnly(bank) {
  return !!(BANKS[bank] && BANKS[bank].flashcardOnly);
}

// Compare two answer arrays (option indices) for exact equality.
export function isAnswerCorrect(selected, correct) {
  if (!selected || selected.length === 0) return false;
  if (selected.length !== correct.length) return false;
  const a = [...selected].sort((x, y) => x - y);
  const b = [...correct].sort((x, y) => x - y);
  return a.every((v, i) => v === b[i]);
}
