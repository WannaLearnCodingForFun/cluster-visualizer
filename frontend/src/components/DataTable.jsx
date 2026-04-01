import { useCallback } from "react";

const DEFAULT_ROWS = 8;

/**
 * Editable M×2 numeric table for manual data entry.
 */
export default function DataTable({
  rows,
  featureNames,
  onChange,
  onFeatureNamesChange,
  disabled,
}) {
  const safeRows = rows.length ? rows : Array.from({ length: DEFAULT_ROWS }, () => ["", ""]);

  const updateCell = useCallback(
    (i, j, value) => {
      const next = safeRows.map((r, ri) =>
        ri === i ? r.map((c, ci) => (ci === j ? value : c)) : [...r]
      );
      onChange(next);
    },
    [onChange, safeRows]
  );

  const addRow = () => {
    onChange([...safeRows, ["", ""]]);
  };

  const removeRow = (i) => {
    if (safeRows.length <= 1) return;
    onChange(safeRows.filter((_, ri) => ri !== i));
  };

  return (
    <div className="data-table-wrap">
      <div className="data-table__names">
        <label>
          Feature 1
          <input
            type="text"
            value={featureNames[0]}
            disabled={disabled}
            onChange={(e) =>
              onFeatureNamesChange([e.target.value, featureNames[1]])
            }
          />
        </label>
        <label>
          Feature 2
          <input
            type="text"
            value={featureNames[1]}
            disabled={disabled}
            onChange={(e) =>
              onFeatureNamesChange([featureNames[0], e.target.value])
            }
          />
        </label>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>{featureNames[0]}</th>
            <th>{featureNames[1]}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {safeRows.map((row, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>
                <input
                  type="text"
                  inputMode="decimal"
                  disabled={disabled}
                  value={row[0]}
                  onChange={(e) => updateCell(i, 0, e.target.value)}
                />
              </td>
              <td>
                <input
                  type="text"
                  inputMode="decimal"
                  disabled={disabled}
                  value={row[1]}
                  onChange={(e) => updateCell(i, 1, e.target.value)}
                />
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={disabled}
                  onClick={() => removeRow(i)}
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="btn btn--secondary" disabled={disabled} onClick={addRow}>
        Add row
      </button>
    </div>
  );
}
