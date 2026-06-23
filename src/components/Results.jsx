import { OPTION_LETTERS, isAnswerCorrect } from "../data/quizData";

function emojiFor(percent) {
  if (percent === 100) return "🏅";
  if (percent >= 75) return "🍾";
  if (percent >= 50) return "😊";
  if (percent >= 25) return "😔";
  return "😞";
}

function Results({ questions, selections, mode, best, scopeKey, dispatch }) {
  const total = questions.length;
  let correctCount = 0;
  questions.forEach((q, i) => {
    if (isAnswerCorrect(selections[i] || [], q.correct)) correctCount += 1;
  });
  const percent = total ? Math.round((correctCount / total) * 100) : 0;
  const bestRecord = best[scopeKey];
  const isNewBest = bestRecord && bestRecord.percent === percent && bestRecord.justSet;

  return (
    <div className="results">
      <div className="result-card">
        <p className="result-emoji">{emojiFor(percent)}</p>
        <p className="result-score">
          {correctCount} / {total} correct
        </p>
        <p className="result-percent">{percent}%</p>
        {mode === "quiz" && bestRecord && (
          <p className="result-best">
            {isNewBest ? "🎉 New best score!" : `Best for this set: ${bestRecord.percent}%`}
          </p>
        )}
      </div>

      <div className="result-actions">
        <button
          className="btn btn-cta"
          onClick={() => dispatch({ type: "restart" })}
        >
          Try Again
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => dispatch({ type: "home" })}
        >
          Back to Menu
        </button>
      </div>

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

      <div className="result-actions bottom">
        <button
          className="btn btn-cta"
          onClick={() => dispatch({ type: "restart" })}
        >
          Try Again
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => dispatch({ type: "home" })}
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
}

export default Results;
