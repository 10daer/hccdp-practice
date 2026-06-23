import { useEffect, useReducer } from "react";
import "./App.css";
import Header from "./components/Header";
import StartScreen from "./components/StartScreen";
import Progress from "./components/Progress";
import Question from "./components/Question";
import Footer from "./components/Footer";
import Timer from "./components/Timer";
import NextQuestion from "./components/NextQuestion";
import Results from "./components/Results";
import {
  buildSet,
  setsForTopic,
  isAnswerCorrect,
  isBankFlashcardOnly,
} from "./data/quizData";

const SECONDS_PER_QUESTION = 60;
const BEST_KEY = "hccdp_best_v1";

const initialState = {
  status: "ready", // ready | active | finished
  bank: "course", // course | exam
  mode: "quiz", // quiz | flashcard
  topic: "all",
  setIndex: 0,
  questions: [],
  index: 0,
  selections: {}, // questionIndex -> array of option indices
  revealed: {}, // questionIndex -> boolean (flashcard)
  time: 0,
  best: {}, // scopeKey -> { percent, justSet }
};

function scoreOf(questions, selections) {
  let correct = 0;
  questions.forEach((q, i) => {
    if (isAnswerCorrect(selections[i] || [], q.correct)) correct += 1;
  });
  const total = questions.length;
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

function applyFinish(state) {
  const best = { ...state.best };
  if (state.mode === "quiz") {
    const scopeKey = `quiz|${state.bank}|${state.topic}|${state.setIndex}`;
    const { percent } = scoreOf(state.questions, state.selections);
    const prev = best[scopeKey]?.percent ?? -1;
    best[scopeKey] = {
      percent: Math.max(percent, prev < 0 ? percent : prev),
      justSet: percent > prev,
    };
  }
  return { ...state, status: "finished", best };
}

function reducer(state, action) {
  switch (action.type) {
    case "loadBest":
      return { ...state, best: action.payload || {} };

    case "setBank": {
      const bank = action.payload;
      // Exam bank is flashcard-only; force the mode accordingly.
      const mode = isBankFlashcardOnly(bank) ? "flashcard" : state.mode;
      return { ...state, bank, mode, topic: "all", setIndex: 0 };
    }

    case "setMode":
      // Ignore quiz mode for flashcard-only banks.
      if (action.payload === "quiz" && isBankFlashcardOnly(state.bank)) return state;
      return { ...state, mode: action.payload };

    case "setTopic":
      return { ...state, topic: action.payload, setIndex: 0 };

    case "setSet":
      return { ...state, setIndex: action.payload };

    case "start": {
      const questions = buildSet(state.bank, state.topic, state.setIndex);
      if (questions.length === 0) return state;
      return {
        ...state,
        status: "active",
        questions,
        index: 0,
        selections: {},
        revealed: {},
        time: state.mode === "quiz" ? SECONDS_PER_QUESTION * questions.length : 0,
      };
    }

    case "select": {
      const q = state.questions[state.index];
      if (!q) return state;
      if (state.revealed[state.index]) return state; // locked after reveal
      const optionIndex = action.payload;
      const current = state.selections[state.index] || [];
      let next;
      if (q.type === "multiple") {
        next = current.includes(optionIndex)
          ? current.filter((x) => x !== optionIndex)
          : [...current, optionIndex];
      } else {
        next = [optionIndex];
      }
      const selections = { ...state.selections, [state.index]: next };
      // Flashcard single-answer reveals immediately on selection.
      const revealed =
        state.mode === "flashcard" && q.type !== "multiple"
          ? { ...state.revealed, [state.index]: true }
          : state.revealed;
      return { ...state, selections, revealed };
    }

    case "reveal":
      return {
        ...state,
        revealed: { ...state.revealed, [state.index]: true },
      };

    case "next":
      return { ...state, index: Math.min(state.index + 1, state.questions.length - 1) };

    case "finish":
      return applyFinish(state);

    case "tick": {
      if (state.status !== "active" || state.mode !== "quiz") return state;
      const time = state.time - 1;
      if (time <= 0) return applyFinish({ ...state, time: 0 });
      return { ...state, time };
    }

    case "restart": {
      const questions = buildSet(state.bank, state.topic, state.setIndex);
      return {
        ...state,
        status: "active",
        questions,
        index: 0,
        selections: {},
        revealed: {},
        time: state.mode === "quiz" ? SECONDS_PER_QUESTION * questions.length : 0,
      };
    }

    case "home":
      return { ...state, status: "ready", index: 0, selections: {}, revealed: {} };

    default:
      throw new Error("Unknown action: " + action.type);
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const {
    status,
    bank,
    mode,
    topic,
    setIndex,
    questions,
    index,
    selections,
    revealed,
    time,
    best,
  } = state;

  // Load best scores once.
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(BEST_KEY)) || {};
      dispatch({ type: "loadBest", payload: stored });
    } catch {
      /* ignore */
    }
  }, []);

  // Persist best scores whenever they change.
  useEffect(() => {
    if (best && Object.keys(best).length) {
      localStorage.setItem(BEST_KEY, JSON.stringify(best));
    }
  }, [best]);

  // Scroll to top on question change / screen change.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index, status]);

  const total = questions.length;
  const currentQ = questions[index];
  const currentSel = selections[index] || [];
  const isRevealed = !!revealed[index];
  const isLast = index + 1 >= total;
  const answeredCount = Object.values(selections).filter((s) => s && s.length).length;

  // When can the user advance?
  const canAdvance =
    mode === "quiz" ? true : isRevealed; // flashcard requires a reveal first

  const scopeKey = `quiz|${bank}|${topic}|${setIndex}`;
  const setLabel = setsForTopic(bank, topic)[setIndex]?.label || "";

  return (
    <div className="app">
      <Header />
      <main className="main">
        {status === "ready" && (
          <StartScreen
            bank={bank}
            mode={mode}
            topic={topic}
            setIndex={setIndex}
            best={best}
            dispatch={dispatch}
          />
        )}

        {status === "active" && currentQ && (
          <>
            <Progress
              index={index}
              total={total}
              answeredCount={answeredCount}
              mode={mode}
              onExit={() => dispatch({ type: "home" })}
            />
            <Question
              question={currentQ}
              selection={currentSel}
              revealed={isRevealed}
              mode={mode}
              dispatch={dispatch}
            />
            <Footer>
              {mode === "quiz" ? (
                <Timer time={time} dispatch={dispatch} />
              ) : (
                <span className="footer-set">{setLabel}</span>
              )}
              <NextQuestion
                mode={mode}
                isLast={isLast}
                canAdvance={canAdvance}
                dispatch={dispatch}
              />
            </Footer>
          </>
        )}

        {status === "finished" && (
          <Results
            questions={questions}
            selections={selections}
            mode={mode}
            best={best}
            scopeKey={scopeKey}
            dispatch={dispatch}
          />
        )}
      </main>
      <p className="app-foot">HCCDP Practice · 400 questions · Huawei Cloud</p>
    </div>
  );
}
