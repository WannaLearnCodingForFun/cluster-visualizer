import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ControlPanel from "../components/ControlPanel.jsx";
import DataTable from "../components/DataTable.jsx";
import DatasetSelector from "../components/DatasetSelector.jsx";
import FileUpload from "../components/FileUpload.jsx";
import VisualizationCanvas from "../components/VisualizationCanvas.jsx";
import StepViewer from "../components/StepViewer.jsx";
import { fetchDefaultIris, runKMeans, uploadCsv } from "../services/api.js";

const DEFAULT_NAMES = ["sepal length (cm)", "petal length (cm)"];

function parseManualRows(rows) {
  const out = [];
  for (const r of rows) {
    const a = parseFloat(String(r[0]).trim());
    const b = parseFloat(String(r[1]).trim());
    if (Number.isFinite(a) && Number.isFinite(b)) out.push([a, b]);
  }
  return out;
}

export default function MlDemoPage() {
  const [mode, setMode] = useState("iris");
  const [featureNames, setFeatureNames] = useState(DEFAULT_NAMES);
  const [data, setData] = useState([]);
  const [trueLabels, setTrueLabels] = useState(null);
  const [tableRows, setTableRows] = useState(
    Array.from({ length: 8 }, () => ["", ""])
  );
  const [k, setK] = useState(3);
  const [algorithm, setAlgorithm] = useState("kmeans");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const timerRef = useRef(null);

  const loadIris = useCallback(async () => {
    setError(null);
    const res = await fetchDefaultIris();
    setFeatureNames([res.feature_names[0], res.feature_names[1]]);
    setData(res.data);
    setTrueLabels(res.labels);
    setMode("iris");
  }, []);

  useEffect(() => {
    loadIris().catch((e) => setError(e.message));
  }, [loadIris]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const onCsvParsed = async (file) => {
    setError(null);
    const res = await uploadCsv(file);
    setFeatureNames([res.feature_names[0], res.feature_names[1]]);
    setData(res.data);
    setTrueLabels(null);
    setMode("csv");
  };

  const handleUseIris = () => {
    loadIris().catch((e) => setError(e.message));
  };

  const handleRun = async () => {
    let rows = data;
    if (mode === "manual") {
      rows = parseManualRows(tableRows);
      if (rows.length < k) {
        setError(`Enter at least ${k} valid numeric rows (two columns each).`);
        return;
      }
    }
    if (!rows.length) {
      setError("No data to run.");
      return;
    }
    setError(null);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(true);
    setResult(null);
    setStepIndex(0);
    try {
      const res = await runKMeans({
        data: rows,
        k,
        featureNames,
      });
      setResult(res);
      setStepIndex(0);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setStepIndex(0);
    setError(null);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    loadIris().catch((e) => setError(e.message));
  };

  const handleReplay = () => {
    if (!result?.steps?.length) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const max = result.steps.length - 1;
    setStepIndex(0);
    timerRef.current = setInterval(() => {
      setStepIndex((i) => {
        if (i >= max) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return i;
        }
        return i + 1;
      });
    }, 900);
  };

  const steps = result?.steps || [];
  const currentStep = steps[stepIndex];
  const labelsForViz = currentStep?.labels ?? null;
  const centroidsForViz = currentStep?.centroids ?? null;

  const inputVizTitle = useMemo(
    () =>
      mode === "iris" && trueLabels
        ? "Input data (Iris — true species labels for reference)"
        : "Input data",
    [mode, trueLabels]
  );

  const inputLabels = mode === "iris" && trueLabels ? trueLabels : null;

  return (
    <div className="ml-demo">
      <header className="ml-demo__header">
        <h1>ML step-by-step: K-Means</h1>
        <p className="ml-demo__lead">
          Explore K-Means on 2D data (Iris: sepal length vs petal length). The
          backend records every distance matrix, assignment, and centroid move.
        </p>
      </header>

      <div className="ml-demo__grid">
        <section className="card">
          <DatasetSelector mode={mode} onModeChange={setMode}>
            {mode === "iris" && (
              <div className="stack">
                <p className="muted">
                  Scikit-learn Iris dataset, two features for visualization.
                </p>
                <button type="button" className="btn btn--primary" onClick={handleUseIris}>
                  Use default dataset (Iris)
                </button>
              </div>
            )}
            {mode === "csv" && (
              <div className="stack">
                <p className="muted">First two numeric columns are used as x and y.</p>
                <FileUpload
                  onParsed={onCsvParsed}
                  disabled={running}
                />
              </div>
            )}
            {mode === "manual" && (
              <DataTable
                rows={tableRows}
                featureNames={featureNames}
                onChange={setTableRows}
                onFeatureNamesChange={setFeatureNames}
                disabled={running}
              />
            )}
          </DatasetSelector>

          <ControlPanel
            algorithm={algorithm}
            onAlgorithmChange={setAlgorithm}
            k={k}
            onKChange={setK}
            onRun={handleRun}
            onReset={handleReset}
            onReplay={handleReplay}
            running={running}
            hasSteps={!!result?.steps?.length}
            iterationCount={result?.total_iterations}
          />

          {error && <p className="error">{error}</p>}
        </section>

        <section className="card">
          <h3>Input visualization</h3>
          <VisualizationCanvas
            dataPoints={data}
            labels={inputLabels}
            centroids={[]}
            featureNames={featureNames}
            title={inputVizTitle}
          />
        </section>

        <section className="card card--wide">
          <h3>Algorithm animation</h3>
          <VisualizationCanvas
            dataPoints={result?.data_points || data}
            labels={labelsForViz}
            centroids={centroidsForViz}
            featureNames={result?.feature_names || featureNames}
            title={
              currentStep
                ? `${currentStep.step_name} (iteration ${currentStep.iteration ?? "—"})`
                : "Run the algorithm to animate centroids and clusters"
            }
          />
        </section>

        <section className="card">
          <h3>Step-by-step</h3>
          <StepViewer
            steps={steps}
            currentIndex={stepIndex}
            totalSteps={steps.length}
            onPrev={() => setStepIndex((i) => Math.max(0, i - 1))}
            onNext={() =>
              setStepIndex((i) => Math.min(Math.max(steps.length - 1, 0), i + 1))
            }
          />
        </section>
      </div>
    </div>
  );
}
