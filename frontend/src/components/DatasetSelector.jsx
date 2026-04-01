/**
 * Choose data source: Iris default, CSV upload, or manual table.
 */
export default function DatasetSelector({
  mode,
  onModeChange,
  children,
}) {
  return (
    <div className="dataset-selector">
      <h3 className="dataset-selector__title">Data source</h3>
      <div className="dataset-selector__modes" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "iris"}
          className={mode === "iris" ? "tab tab--active" : "tab"}
          onClick={() => onModeChange("iris")}
        >
          Iris (default)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "csv"}
          className={mode === "csv" ? "tab tab--active" : "tab"}
          onClick={() => onModeChange("csv")}
        >
          CSV upload
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "manual"}
          className={mode === "manual" ? "tab tab--active" : "tab"}
          onClick={() => onModeChange("manual")}
        >
          Manual entry
        </button>
      </div>
      <div className="dataset-selector__panel">{children}</div>
    </div>
  );
}
