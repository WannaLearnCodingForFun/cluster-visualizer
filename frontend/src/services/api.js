/** Empty string uses Vite dev proxy to FastAPI (see vite.config.js). */
const API_BASE = import.meta.env.VITE_API_URL ?? "";

async function handleJson(res) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const err = await res.json();
      detail = err.detail ?? JSON.stringify(err);
    } catch {
      /* ignore */
    }
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  return res.json();
}

export async function fetchDefaultIris() {
  const res = await fetch(`${API_BASE}/api/iris/default`);
  return handleJson(res);
}

export async function uploadCsv(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${API_BASE}/api/upload/csv`, {
    method: "POST",
    body: fd,
  });
  return handleJson(res);
}

export async function runKMeans({ data, k, featureNames }) {
  const res = await fetch(`${API_BASE}/api/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      algorithm: "kmeans",
      k,
      data,
      feature_names: featureNames,
    }),
  });
  return handleJson(res);
}
