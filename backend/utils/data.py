"""Dataset loading, CSV parsing, and numeric validation."""

from __future__ import annotations

import io
from typing import Any

import numpy as np
import pandas as pd
from sklearn.datasets import load_iris


def load_iris_two_features() -> tuple[np.ndarray, tuple[str, str], list[str], np.ndarray]:
    """
    Load Iris via scikit-learn, convert to a pandas DataFrame, then use
    sepal length & petal length only (columns 0 and 2).

    Returns
    -------
    X : ndarray of shape (n_samples, 2)
    feature_names : (str, str)
    target_names : list of class names
    y : ndarray of integer labels (0/1/2) for reference coloring
    """
    iris = load_iris()
    df = pd.DataFrame(iris.data, columns=list(iris.feature_names))
    # Sepal length (cm), petal length (cm) — two features for 2D plots
    two = df.iloc[:, [0, 2]]
    X = two.to_numpy(dtype=np.float64)
    feature_names = (str(two.columns[0]), str(two.columns[1]))
    return X, feature_names, list(iris.target_names), iris.target.astype(int)


def dataframe_from_iris() -> pd.DataFrame:
    """Iris as DataFrame with two features (educational default)."""
    X, feature_names, _, y = load_iris_two_features()
    df = pd.DataFrame(X, columns=list(feature_names))
    df["species"] = pd.Categorical.from_codes(y, categories=["setosa", "versicolor", "virginica"])
    return df


def parse_csv_bytes(content: bytes) -> tuple[np.ndarray, tuple[str, str]]:
    """
    Parse CSV; require at least 2 numeric columns (first two used as 2D features).

    Raises ValueError with a clear message if invalid.
    """
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:  # noqa: BLE001 — user content
        raise ValueError(f"Could not parse CSV: {e}") from e

    if df.shape[1] < 2:
        raise ValueError("CSV must have at least two numeric columns for 2D visualization.")

    numeric = df.select_dtypes(include=[np.number])
    if numeric.shape[1] < 2:
        raise ValueError("Need at least two numeric columns for 2D visualization.")

    cols = numeric.columns[:2].tolist()
    X = numeric.iloc[:, :2].to_numpy(dtype=np.float64)
    if np.any(np.isnan(X)):
        raise ValueError("Numeric columns contain NaN; remove or replace missing values.")

    feature_names = (str(cols[0]), str(cols[1]))
    return X, feature_names


def validate_data_matrix(rows: list[list[Any]], n_features: int = 2) -> np.ndarray:
    """Validate user table input: M×N numeric, no NaN/inf."""
    if not rows:
        raise ValueError("Data must have at least one row.")
    for i, row in enumerate(rows):
        if len(row) != n_features:
            raise ValueError(f"Row {i} must have exactly {n_features} numeric values.")
        for j, v in enumerate(row):
            try:
                float(v)
            except (TypeError, ValueError) as e:
                raise ValueError(f"Non-numeric value at row {i}, column {j}") from e

    arr = np.asarray(rows, dtype=np.float64)
    if np.any(np.isnan(arr)) or np.any(np.isinf(arr)):
        raise ValueError("Values must be finite numbers.")
    return arr
