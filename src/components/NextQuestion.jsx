function NextQuestion({ mode, isLast, canAdvance, dispatch }) {
  if (!canAdvance) return <span className="footer-hint">Choose an answer</span>;

  if (isLast)
    return (
      <button className="btn btn-ui" onClick={() => dispatch({ type: "finish" })}>
        {mode === "quiz" ? "Submit" : "Finish"}
      </button>
    );

  return (
    <button className="btn btn-ui" onClick={() => dispatch({ type: "next" })}>
      Next →
    </button>
  );
}

export default NextQuestion;
