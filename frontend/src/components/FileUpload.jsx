/**
 * CSV file upload; parent receives parsed payload from API.
 */
export default function FileUpload({ onParsed, disabled }) {
  async function onChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onParsed(file);
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="file-upload">
      <input
        type="file"
        accept=".csv"
        disabled={disabled}
        onChange={onChange}
        className="file-upload__input"
        id="csv-upload"
      />
      <label
        htmlFor="csv-upload"
        className={`file-upload__label${disabled ? " file-upload__label--disabled" : ""}`}
        aria-disabled={disabled}
      >
        Upload CSV
      </label>
    </div>
  );
}
