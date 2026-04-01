/**
 * Step-by-step panel: names, distances table, navigation.
 */
export default function StepViewer({
  steps,
  currentIndex,
  onPrev,
  onNext,
  totalSteps,
}) {
  if (!totalSteps) {
    return (
      <div className="step-viewer">
        <p className="muted">Run the algorithm to see each step.</p>
      </div>
    );
  }

  const step = steps[currentIndex];
  if (!step) {
    return (
      <div className="step-viewer">
        <p className="muted">Invalid step index.</p>
      </div>
    );
  }

  const distances = step.distances?.slice(0, 12);
  const distTruncated = (step.distances?.length || 0) > 12;

  return (
    <div className="step-viewer">
      <div className="step-viewer__nav">
        <button
          type="button"
          className="btn btn--secondary"
          disabled={currentIndex <= 0}
          onClick={onPrev}
        >
          Previous
        </button>
        <span className="step-viewer__counter">
          Step {currentIndex + 1} / {totalSteps}
        </span>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={currentIndex >= totalSteps - 1 || totalSteps === 0}
          onClick={onNext}
        >
          Next
        </button>
      </div>
      <div className="step-viewer__card step-viewer__card--active">
        <h4 className="step-viewer__name">{step.step_name}</h4>
        {step.iteration != null && step.iteration > 0 && (
          <p className="step-viewer__iter">Iteration: {step.iteration}</p>
        )}
        {step.extra?.description && (
          <p className="step-viewer__desc">{step.extra.description}</p>
        )}
        {step.converged && (
          <p className="step-viewer__badge">Converged</p>
        )}
        {step.distances && (
          <div className="step-viewer__dist">
            <h5>Sample distances (Euclidean to each centroid)</h5>
            <p className="muted small">
              Showing first {distances.length} points
              {distTruncated ? " (truncated)" : ""}.
            </p>
            <div className="dist-table-wrap">
              <table className="dist-table">
                <thead>
                  <tr>
                    <th>Point</th>
                    {step.distances[0]?.map((_, j) => (
                      <th key={j}>To C{j}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {distances.map((row, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      {row.map((d, j) => (
                        <td key={j}>{d.toFixed(4)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
