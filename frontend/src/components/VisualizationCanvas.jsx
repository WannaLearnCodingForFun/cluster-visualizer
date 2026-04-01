import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

const CLUSTER_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#9333ea", "#0891b2", "#db2777", "#4f46e5"];

function buildPointRows(dataPoints, labels, featureNames) {
  const fx = featureNames[0];
  const fy = featureNames[1];
  return dataPoints.map((p, i) => ({
    x: p[0],
    y: p[1],
    cluster: labels != null && labels[i] != null ? labels[i] : -1,
    id: i,
    fx,
    fy,
  }));
}

function centroidRows(centroids) {
  if (!centroids?.length) return [];
  return centroids.map((c, i) => ({
    x: c[0],
    y: c[1],
    k: i,
  }));
}

/**
 * 2D scatter: data points + centroids; points colored by cluster label when set.
 */
export default function VisualizationCanvas({
  dataPoints,
  labels,
  centroids,
  featureNames,
  title,
}) {
  const points = buildPointRows(dataPoints, labels, featureNames);
  const centers = centroidRows(centroids);

  const clustersToShow =
    labels != null && labels.length
      ? [...new Set(labels)].sort((a, b) => a - b)
      : [-1];

  return (
    <div className="viz-canvas">
      {title && <h4 className="viz-canvas__title">{title}</h4>}
      <ResponsiveContainer width="100%" height={360}>
        <ScatterChart margin={{ top: 16, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            type="number"
            dataKey="x"
            name={featureNames[0]}
            unit=""
            label={{ value: featureNames[0], position: "bottom", offset: 0 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={featureNames[1]}
            label={{ value: featureNames[1], angle: -90, position: "insideLeft" }}
          />
          <ZAxis range={[40, 40]} />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            formatter={(value, name, props) => {
              if (props.payload?.k != null) return [`(${props.payload.x.toFixed(3)}, ${props.payload.y.toFixed(3)})`, "Centroid"];
              return [value, name];
            }}
          />
          <Legend />
          {clustersToShow.map((c) => {
            const subset = points.filter((p) => p.cluster === c);
            if (!subset.length) return null;
            const color =
              c < 0 ? "#94a3b8" : CLUSTER_COLORS[c % CLUSTER_COLORS.length];
            return (
              <Scatter
                key={`c-${c}`}
                name={c < 0 ? "Points" : `Cluster ${c}`}
                data={subset}
                fill={color}
              />
            );
          })}
          {centers.length > 0 && (
            <Scatter
              name="Centroids"
              data={centers}
              shape="cross"
              fill="#0f172a"
              stroke="#0f172a"
            />
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
