function Progress({ index, total, answeredCount, mode, onExit }) {
  return (
    <div className="progress">
      <div className="progress-top">
        <button className="exit-btn" onClick={onExit} aria-label="Exit to menu">
          ✕ Exit
        </button>
        <span className="mode-tag">
          {mode === "quiz" ? "⏱️ Quiz" : "🃏 Flashcard"}
        </span>
      </div>
      <progress max={total} value={Math.max(index, answeredCount)} />
      <p>
        Question <strong>{index + 1}</strong> / {total}
      </p>
    </div>
  );
}

export default Progress;
