"""ML demo API routes."""

from __future__ import annotations

import numpy as np
from fastapi import APIRouter, File, HTTPException, UploadFile

from models.schemas import IrisDefaultResponse, RunAlgorithmRequest, RunAlgorithmResponse
from utils.data import load_iris_two_features, parse_csv_bytes, validate_data_matrix
from utils.kmeans import run_kmeans_stepwise

router = APIRouter(prefix="/api", tags=["ml"])


@router.get("/iris/default", response_model=IrisDefaultResponse)
def get_default_iris() -> IrisDefaultResponse:
    """Return Iris with sepal length & petal length (2D for plotting)."""
    X, feature_names, target_names, y = load_iris_two_features()
    return IrisDefaultResponse(
        feature_names=feature_names,
        data=X.tolist(),
        target_names=target_names,
        labels=y.astype(int).tolist(),
    )


@router.post("/upload/csv")
async def upload_csv(file: UploadFile = File(...)) -> dict:
    """Parse uploaded CSV; first two numeric columns become 2D features."""
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a .csv file.")
    content = await file.read()
    try:
        X, feature_names = parse_csv_bytes(content)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return {
        "feature_names": list(feature_names),
        "data": X.tolist(),
        "n_samples": int(X.shape[0]),
    }


@router.post("/run", response_model=RunAlgorithmResponse)
def run_algorithm(body: RunAlgorithmRequest) -> RunAlgorithmResponse:
    """Execute K-Means with full step-by-step trace."""
    if body.algorithm != "kmeans":
        raise HTTPException(status_code=400, detail="Only 'kmeans' is implemented.")

    try:
        X = validate_data_matrix(body.data, n_features=2)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    k = body.k
    if k > len(X):
        raise HTTPException(status_code=400, detail="k cannot exceed number of data points.")

    try:
        steps, total_iterations, labels, centroids = run_kmeans_stepwise(X, k=k)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    return RunAlgorithmResponse(
        algorithm=body.algorithm,
        k=k,
        feature_names=body.feature_names,
        data_points=X.tolist(),
        steps=steps,
        total_iterations=total_iterations,
        final_labels=labels.astype(int).tolist(),
        final_centroids=centroids.tolist(),
    )
