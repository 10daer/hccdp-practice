import { OPTION_LETTERS, isAnswerCorrect } from "../data/quizData";

function Option({ text, idx, state, onSelect }) {
  // state: { selected, revealed, isCorrectOption, multi }
  const { selected, revealed, isCorrectOption, multi } = state;
  let cls = "btn btn-option";
  if (selected) cls += " selected";
  if (revealed) {
    if (isCorrectOption) cls += " correct";
    else if (selected) cls += " wrong";
  }
  return (
    <button
      className={cls}
      onClick={onSelect}
      disabled={revealed}
      aria-pressed={selected}
    >
      <span className="opt-letter">{OPTION_LETTERS[idx]}</span>
      <span className="opt-text">{text}</span>
      {revealed && isCorrectOption && <span className="opt-mark">✓</span>}
      {revealed && selected && !isCorrectOption && (
        <span className="opt-mark">✗</span>
      )}
      {!revealed && multi && selected && <span className="opt-mark">●</span>}
    </button>
  );
}

function Question({ question, selection, revealed, mode, dispatch }) {
  const multi = question.type === "multiple";
  const sel = selection || [];

  return (
    <div className="question-block">
      <div className="q-meta">
        <span className="q-module">{moduleShort(question.module)}</span>
        {multi && <span className="q-multi">Select all that apply</span>}
      </div>
      <h2 className="q-text">{question.question}</h2>

      <div className="options">
        {question.options.map((opt, i) => (
          <Option
            key={i}
            text={opt}
            idx={i}
            onSelect={() => dispatch({ type: "select", payload: i })}
            state={{
              selected: sel.includes(i),
              revealed,
              isCorrectOption: question.correct.includes(i),
              multi,
            }}
          />
        ))}
      </div>

      {/* Flashcard multi-select needs an explicit "Check" action */}
      {mode === "flashcard" && multi && !revealed && (
        <button
          className="btn btn-check"
          disabled={sel.length === 0}
          onClick={() => dispatch({ type: "reveal" })}
        >
          Check Answer
        </button>
      )}

      {revealed && (
        <div
          className={`explanation ${
            isAnswerCorrect(sel, question.correct) ? "ok" : "bad"
          }`}
        >
          <p className="exp-verdict">
            {isAnswerCorrect(sel, question.correct)
              ? "✅ Correct!"
              : "❌ Not quite."}
            <span className="exp-correct">
              {" "}
              Correct answer:{" "}
              {question.correct.map((c) => OPTION_LETTERS[c]).join(", ")}
            </span>
          </p>
          <p className="exp-text">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}

function moduleShort(name) {
  // "7. Cloud Security Solution Design" -> "7. Cloud Security Solution Design"
  return name;
}

export default Question;
