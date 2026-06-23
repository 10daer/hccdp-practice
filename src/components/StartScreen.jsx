import {
  BANK_LIST,
  topicsForBank,
  setsForTopic,
  isBankFlashcardOnly,
} from "../data/quizData";

function StartScreen({ bank, mode, topic, setIndex, retakeMissed, best, dispatch }) {
  const topics = topicsForBank(bank);
  const sets = setsForTopic(bank, topic);
  const activeSet = sets[setIndex] || sets[0];
  const flashcardOnly = isBankFlashcardOnly(bank);
  const effectiveMode = flashcardOnly ? "flashcard" : mode;
  const scopeKey = `quiz|${bank}|${topic}|${setIndex}`;
  const bestRecord = best[scopeKey];

  return (
    <div className="start">
      <h2>Test your Huawei Cloud HCCDP knowledge</h2>
      <p className="subtitle">
        Choose a question bank, a mode, and a topic to begin.
      </p>

      {/* Bank selector */}
      <div className="bank-toggle" role="tablist" aria-label="Question bank">
        {BANK_LIST.map((b) => (
          <button
            key={b.id}
            role="tab"
            aria-selected={bank === b.id}
            className={`bank-btn ${bank === b.id ? "active" : ""}`}
            onClick={() => dispatch({ type: "setBank", payload: b.id })}
          >
            <span className="bank-title">{b.label}</span>
            <span className="bank-count">{b.count} questions</span>
            <span className="bank-tagline">{b.tagline}</span>
          </button>
        ))}
      </div>

      {/* Mode selector */}
      <div className="mode-toggle" role="tablist" aria-label="Practice mode">
        <button
          role="tab"
          aria-selected={effectiveMode === "quiz"}
          className={`mode-btn ${effectiveMode === "quiz" ? "active" : ""} ${
            flashcardOnly ? "disabled" : ""
          }`}
          onClick={() => dispatch({ type: "setMode", payload: "quiz" })}
          disabled={flashcardOnly}
          title={flashcardOnly ? "This bank is flashcard-only" : undefined}
        >
          <span className="mode-title">⏱️ Quiz</span>
          <span className="mode-desc">
            {flashcardOnly ? "Not available for this bank" : "Timed set, review at the end"}
          </span>
        </button>
        <button
          role="tab"
          aria-selected={effectiveMode === "flashcard"}
          className={`mode-btn ${effectiveMode === "flashcard" ? "active" : ""}`}
          onClick={() => dispatch({ type: "setMode", payload: "flashcard" })}
        >
          <span className="mode-title">🃏 Flashcard</span>
          <span className="mode-desc">See the answer instantly</span>
        </button>
      </div>

      {/* Topic selector */}
      <label className="field">
        <span className="field-label">Topic</span>
        <select
          value={topic}
          onChange={(e) =>
            dispatch({ type: "setTopic", payload: e.target.value })
          }
        >
          {topics.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      {/* Set selector (only when a topic splits into multiple sets) */}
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

      <label className="retake-toggle">
        <input
          type="checkbox"
          checked={retakeMissed}
          onChange={(e) =>
            dispatch({ type: "setRetake", payload: e.target.checked })
          }
        />
        <span className="retake-switch" aria-hidden="true" />
        <span className="retake-label">
          <strong>Retake missed questions</strong>
          <small>Re-quiz the ones you miss before the next set unlocks</small>
        </span>
      </label>

      <div className="start-meta">
        <span className="pill">{activeSet ? activeSet.count : 0} questions</span>
        {effectiveMode === "quiz" && activeSet && (
          <span className="pill">⏱ {activeSet.count} min limit</span>
        )}
        {effectiveMode === "quiz" && bestRecord && (
          <span className="pill best">★ Best {bestRecord.percent}%</span>
        )}
      </div>

      <button className="btn btn-cta" onClick={() => dispatch({ type: "start" })}>
        {effectiveMode === "quiz" ? "Start Quiz" : "Start Flashcards"}
      </button>

      <p className="hint">
        {effectiveMode === "quiz"
          ? "Answer every question, then submit to see your score and a full answer review."
          : "Tap an option to reveal the correct answer and explanation right away."}
      </p>
    </div>
  );
}

export default StartScreen;
