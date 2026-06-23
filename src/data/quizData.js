import questions from "./questions.json";

export const SET_SIZE = 50;

// Short, friendly labels for each module (keyed by the leading number).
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

export const ALL_QUESTIONS = questions;

function moduleNumber(moduleName) {
  return parseInt(moduleName.split(".")[0], 10);
}

// Ordered list of modules with metadata.
export const MODULES = (() => {
  const seen = new Map();
  for (const q of questions) {
    if (!seen.has(q.module)) seen.set(q.module, []);
    seen.get(q.module).push(q);
  }
  return Array.from(seen.entries())
    .map(([name, qs]) => ({
      key: name,
      number: moduleNumber(name),
      label: SHORT_LABELS[moduleNumber(name)] || name,
      fullLabel: name,
      count: qs.length,
    }))
    .sort((a, b) => a.number - b.number);
})();

// Topics shown in the dropdown: "All Topics" + every module.
export const TOPICS = [
  { value: "all", label: `All Topics (${questions.length} questions)`, count: questions.length },
  ...MODULES.map((m) => ({
    value: m.key,
    label: `${m.number}. ${m.label} (${m.count})`,
    count: m.count,
  })),
];

// Return the pool of questions for a topic value, in id order.
export function poolForTopic(topic) {
  const pool =
    topic === "all" ? questions : questions.filter((q) => q.module === topic);
  return [...pool].sort((a, b) => a.id - b.id);
}

// Split a topic into sets of SET_SIZE. Returns set descriptors.
export function setsForTopic(topic) {
  const pool = poolForTopic(topic);
  const sets = [];
  for (let i = 0; i < pool.length; i += SET_SIZE) {
    const slice = pool.slice(i, i + SET_SIZE);
    const setNum = sets.length + 1;
    sets.push({
      index: sets.length,
      label:
        pool.length <= SET_SIZE
          ? `All ${slice.length} questions`
          : `Set ${setNum} · Q${i + 1}-${i + slice.length} (${slice.length})`,
      count: slice.length,
    });
  }
  return sets;
}

// Build the actual question array for a topic + set index.
export function buildSet(topic, setIndex) {
  const pool = poolForTopic(topic);
  return pool.slice(setIndex * SET_SIZE, setIndex * SET_SIZE + SET_SIZE);
}

// Compare two answer arrays (arrays of option indices) for equality.
export function isAnswerCorrect(selected, correct) {
  if (!selected || selected.length === 0) return false;
  if (selected.length !== correct.length) return false;
  const a = [...selected].sort((x, y) => x - y);
  const b = [...correct].sort((x, y) => x - y);
  return a.every((v, i) => v === b[i]);
}

export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];
