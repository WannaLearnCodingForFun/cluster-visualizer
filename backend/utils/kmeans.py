"""
Educational K-Means: emit every intermediate step for visualization.

Steps alternate (per iteration):
1. Distance calculation (Euclidean from each point to each centroid)
2. Cluster assignment (argmin)
3. Centroid update (mean of assigned points)

The first block records initial centroid selection (before any assignment).
"""

from __future__ import annotations

import numpy as np


def _euclidean_distances(X: np.ndarray, centroids: np.ndarray) -> np.ndarray:
    """Shape (n_samples, k): distance from each point to each centroid."""
    # Broadcasting: (n,1,2) - (1,k,2) -> (n,k,2)
    diff = X[:, np.newaxis, :] - centroids[np.newaxis, :, :]
    return np.sqrt(np.sum(diff**2, axis=2))


def run_kmeans_stepwise(
    X: np.ndarray,
    k: int,
    random_state: int | None = 42,
) -> tuple[list[dict], int, np.ndarray, np.ndarray]:
    """
    Run K-Means and return a flat list of educational steps.

    Each iteration produces up to three steps:
    - Initial centroids (once)
    - Distance calculation
    - Cluster assignment
    - Centroid update (skipped if empty cluster — uses previous centroid)

    Returns
    -------
    steps : list of dicts matching API contract
    total_iterations : number of outer loops until convergence
    final_labels : (n,)
    final_centroids : (k, 2)
    """
    rng = np.random.default_rng(random_state)
    n = X.shape[0]
    if X.ndim != 2 or X.shape[1] != 2:
        raise ValueError("K-Means demo expects 2D data (n_samples, 2).")
    if k < 2 or k > n:
        raise ValueError("k must be between 2 and the number of data points.")

    # k-means++ style initialization (first centroid random, then weighted by D^2)
    centroids = np.zeros((k, 2), dtype=np.float64)
    idx0 = int(rng.integers(0, n))
    centroids[0] = X[idx0]
    closest = np.full(n, np.inf)
    for j in range(1, k):
        dist = np.sum((X - centroids[j - 1]) ** 2, axis=1)
        closest = np.minimum(closest, dist)
        probs = closest / (closest.sum() + 1e-12)
        cidx = int(rng.choice(n, p=probs))
        centroids[j] = X[cidx]

    steps: list[dict] = []

    # 1) Initial centroid selection
    steps.append(
        {
            "step_name": "Initial Centroids",
            "iteration": 0,
            "centroids": centroids.tolist(),
            "data_points": X.tolist(),
            "labels": None,
            "extra": {
                "description": "Centroids are chosen via k-means++ initialization "
                "(spread across the data).",
            },
        }
    )

    prev_labels: np.ndarray | None = None
    iteration = 0
    max_iter = 100
    labels = np.zeros(n, dtype=int)

    while iteration < max_iter:
        iteration += 1

        # 2) Distance calculation (Euclidean)
        dists = _euclidean_distances(X, centroids)
        steps.append(
            {
                "step_name": "Distance Calculation",
                "iteration": iteration,
                "centroids": centroids.tolist(),
                "data_points": X.tolist(),
                "distances": dists.tolist(),
                "labels": None,
                "extra": {
                    "description": "For each point, Euclidean distance to every centroid "
                    "is computed: d² = (x−cx)² + (y−cy)².",
                },
            }
        )

        # 3) Cluster assignment
        new_labels = np.argmin(dists, axis=1)
        steps.append(
            {
                "step_name": "Cluster Assignment",
                "iteration": iteration,
                "centroids": centroids.tolist(),
                "data_points": X.tolist(),
                "labels": new_labels.astype(int).tolist(),
                "extra": {
                    "description": "Each point joins the cluster with the nearest centroid "
                    "(smallest distance).",
                },
            }
        )

        # 4) Centroid update
        new_centroids = centroids.copy()
        for c in range(k):
            mask = new_labels == c
            if np.any(mask):
                new_centroids[c] = X[mask].mean(axis=0)
            # else: keep previous centroid (rare with small k and bad init)

        converged = prev_labels is not None and np.array_equal(new_labels, prev_labels)
        step_extra = {
            "description": "Each centroid moves to the mean of its assigned points.",
        }
        if converged:
            step_extra["description"] += " Assignments unchanged — algorithm converged."

        steps.append(
            {
                "step_name": "Centroid Update",
                "iteration": iteration,
                "centroids": new_centroids.tolist(),
                "data_points": X.tolist(),
                "labels": new_labels.astype(int).tolist(),
                "converged": converged,
                "extra": step_extra,
            }
        )

        if converged:
            centroids = new_centroids
            labels = new_labels
            break

        prev_labels = new_labels.copy()
        labels = new_labels
        centroids = new_centroids

    # Final summary step
    steps.append(
        {
            "step_name": "Final Clusters",
            "iteration": iteration,
            "centroids": centroids.tolist(),
            "data_points": X.tolist(),
            "labels": labels.astype(int).tolist(),
            "converged": True,
            "extra": {
                "description": "Training finished. Clusters and centroids are stable.",
            },
        }
    )

    return steps, iteration, labels, centroids
