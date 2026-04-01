/**
 * Algorithm controls: k, run, reset, replay animation.
 */
export default function ControlPanel({
  algorithm,
  onAlgorithmChange,
  k,
  onKChange,
  onRun,
  onReset,
  onReplay,
  running,
  hasSteps,
  iterationCount,
}) {
  return (
    <div className="control-panel">
      <h3 className="control-panel__title">Controls</h3>
      <div className="control-panel__row">
        <label>
          Algorithm
          <select
            value={algorithm}
            onChange={(e) => onAlgorithmChange(e.target.value)}
          >
            <option value="kmeans">K-Means</option>
          </select>
        </label>
        <label>
          k (clusters)
          <input
            type="number"
            min={2}
            max={10}
            value={k}
            onChange={(e) => onKChange(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="control-panel__actions">
        <button
          type="button"
          className="btn btn--primary"
          disabled={running}
          onClick={onRun}
        >
          Run algorithm
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={running}
          onClick={onReset}
        >
          Reset
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={!hasSteps || running}
          onClick={onReplay}
        >
          Replay animation
        </button>
      </div>
      {iterationCount != null && (
        <p className="control-panel__meta">
          Outer iterations until convergence: <strong>{iterationCount}</strong>
        </p>
      )}
    </div>
  );
}
