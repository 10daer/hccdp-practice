import { OPTION_LETTERS, isAnswerCorrect } from "../data/quizData";

function emojiFor(percent) {
  if (percent === 100) return "🏅";
  if (percent >= 75) return "🍾";
  if (percent >= 50) return "😊";
  if (percent >= 25) return "😔";
  return "😞";
}

function Results({
  questions,
  selections,
  mode,
  best,
  scopeKey,
  retakeMissed,
  isRetakeRound,
  hasNextSet,
  dispatch,
}) {
  const total = questions.length;
  let correctCount = 0;
  questions.forEach((q, i) => {
    if (isAnswerCorrect(selections[i] || [], q.correct)) correctCount += 1;
  });
  const missedCount = total - correctCount;
  const percent = total ? Math.round((correctCount / total) * 100) : 0;
  const bestRecord = best[scopeKey];
  const isNewBest =
    bestRecord && bestRecord.percent === percent && bestRecord.justSet && !isRetakeRound;

  // Gate: when retake is on and there are misses, the user must clear them
  // before the "Next Set" option unlocks.
  const mustRetake = retakeMissed && missedCount > 0;

  const Actions = () => (
    <div className="result-actions">
      {mustRetake ? (
        <button
          className="btn btn-cta"
          onClick={() => dispatch({ type: "retakeMissed" })}
        >
          Retake {missedCount} missed question{missedCount > 1 ? "s" : ""}
        </button>
      ) : (
        <>
          {hasNextSet && (
            <button
              className="btn btn-cta"
              onClick={() => dispatch({ type: "nextSet" })}
            >
              Next Set →
            </button>
          )}
          <button
            className="btn btn-ghost"
            onClick={() => dispatch({ type: "restart" })}
          >
            Restart Set
          </button>
        </>
      )}
      <button
        className="btn btn-ghost"
        onClick={() => dispatch({ type: "home" })}
      >
        Back to Menu
      </button>
    </div>
  );

  return (
    <div className="results">
      <div className="result-card">
        {isRetakeRound && <p className="retake-badge">🔁 Retake round</p>}
        <p className="result-emoji">{emojiFor(percent)}</p>
        <p className="result-score">
          {correctCount} / {total} correct
        </p>
        <p className="result-percent">{percent}%</p>
        {mode === "quiz" && bestRecord && !isRetakeRound && (
          <p className="result-best">
            {isNewBest
              ? "🎉 New best score!"
              : `Best for this set: ${bestRecord.percent}%`}
          </p>
        )}
        {mustRetake && (
          <p className="retake-note">
            Clear the {missedCount} missed question
            {missedCount > 1 ? "s" : ""} to unlock the next set.
          </p>
        )}
        {retakeMissed && missedCount === 0 && (
          <p className="retake-note ok">✅ All questions cleared!</p>
        )}
      </div>

      <Actions />

      <h3 className="review-title">Answer Review</h3>
      <div className="review-list">
        {questions.map((q, i) => {
          const sel = selections[i] || [];
          const ok = isAnswerCorrect(sel, q.correct);
          return (
            <div key={q.id} className={`review-item ${ok ? "ok" : "bad"}`}>
              <p className="review-q">
                <span className="review-num">{i + 1}.</span> {q.question}
              </p>
              <ul className="review-opts">
                {q.options.map((opt, oi) => {
                  const isCorrect = q.correct.includes(oi);
                  const isChosen = sel.includes(oi);
                  let tag = "";
                  if (isCorrect) tag = "correct";
                  else if (isChosen) tag = "wrong";
                  return (
                    <li key={oi} className={`review-opt ${tag}`}>
                      <span className="opt-letter">{OPTION_LETTERS[oi]}</span>
                      <span>{opt}</span>
                      {isCorrect && <span className="opt-mark">✓</span>}
                      {!isCorrect && isChosen && (
                        <span className="opt-mark">✗</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="review-answer">
                {ok ? "✅ You answered correctly" : "❌ "}
                {!ok && (
                  <>
                    Your answer:{" "}
                    {sel.length
                      ? sel.map((s) => OPTION_LETTERS[s]).join(", ")
                      : "—"}{" "}
                    · Correct:{" "}
                    {q.correct.map((c) => OPTION_LETTERS[c]).join(", ")}
                  </>
                )}
              </p>
              <p className="review-exp">{q.explanation}</p>
            </div>
          );
        })}
      </div>

      <Actions />
    </div>
  );
}

export default Results;
