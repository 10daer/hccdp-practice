import { TOPICS, setsForTopic } from "../data/quizData";

function StartScreen({ mode, topic, setIndex, best, dispatch }) {
  const sets = setsForTopic(topic);
  const activeSet = sets[setIndex] || sets[0];
  const scopeKey = `quiz|${topic}|${setIndex}`;
  const bestRecord = best[scopeKey];

  return (
    <div className="start">
      <h2>Test your Huawei Cloud HCCDP knowledge</h2>
      <p className="subtitle">
        400 multiple-choice questions across 14 modules. Pick a mode and a
        topic to begin.
      </p>

      <div className="mode-toggle" role="tablist" aria-label="Practice mode">
        <button
          role="tab"
          aria-selected={mode === "quiz"}
          className={`mode-btn ${mode === "quiz" ? "active" : ""}`}
          onClick={() => dispatch({ type: "setMode", payload: "quiz" })}
        >
          <span className="mode-title">⏱️ Quiz</span>
          <span className="mode-desc">Timed set, review at the end</span>
        </button>
        <button
          role="tab"
          aria-selected={mode === "flashcard"}
          className={`mode-btn ${mode === "flashcard" ? "active" : ""}`}
          onClick={() => dispatch({ type: "setMode", payload: "flashcard" })}
        >
          <span className="mode-title">🃏 Flashcard</span>
          <span className="mode-desc">See the answer instantly</span>
        </button>
      </div>

      <label className="field">
        <span className="field-label">Topic</span>
        <select
          value={topic}
          onChange={(e) =>
            dispatch({ type: "setTopic", payload: e.target.value })
          }
        >
          {TOPICS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      {sets.length > 1 && (
        <label className="field">
          <span className="field-label">Set</span>
          <select
            value={setIndex}
            onChange={(e) =>
              dispatch({ type: "setSet", payload: Number(e.target.value) })
            }
          >
            {sets.map((s) => (
              <option key={s.index} value={s.index}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="start-meta">
        <span className="pill">{activeSet ? activeSet.count : 0} questions</span>
        {mode === "quiz" && activeSet && (
          <span className="pill">
            ⏱ {Math.round((activeSet.count * 60) / 60)} min limit
          </span>
        )}
        {mode === "quiz" && bestRecord && (
          <span className="pill best">★ Best {bestRecord.percent}%</span>
        )}
      </div>

      <button className="btn btn-cta" onClick={() => dispatch({ type: "start" })}>
        {mode === "quiz" ? "Start Quiz" : "Start Flashcards"}
      </button>

      <p className="hint">
        {mode === "quiz"
          ? "Answer every question, then submit to see your score and a full answer review."
          : "Tap an option to reveal the correct answer and explanation right away."}
      </p>
    </div>
  );
}

export default StartScreen;
