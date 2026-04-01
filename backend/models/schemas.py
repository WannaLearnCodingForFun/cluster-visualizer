"""Pydantic schemas for ML demo API requests and responses."""

from typing import Any, Literal

from pydantic import BaseModel, Field


class RunAlgorithmRequest(BaseModel):
    """Payload to run K-Means on user-provided or default data."""

    algorithm: Literal["kmeans"] = "kmeans"
    k: int = Field(default=3, ge=2, le=10, description="Number of clusters")
    data: list[list[float]] = Field(
        ...,
        description="Rows of numeric features; each row must have exactly 2 values",
    )
    feature_names: tuple[str, str] = ("Feature 1", "Feature 2")


class StepPayload(BaseModel):
    """One step in the educational trace."""

    step_name: str
    iteration: int = 0
    centroids: list[list[float]] | None = None
    data_points: list[list[float]] | None = None
    distances: list[list[float]] | None = None
    labels: list[int] | None = None
    converged: bool | None = None
    extra: dict[str, Any] | None = None


class RunAlgorithmResponse(BaseModel):
    """Full response including all intermediate steps."""

    algorithm: str
    k: int
    feature_names: tuple[str, str]
    data_points: list[list[float]]
    steps: list[dict[str, Any]]
    total_iterations: int
    final_labels: list[int]
    final_centroids: list[list[float]]


class IrisDefaultResponse(BaseModel):
    """Default Iris subset for visualization."""

    feature_names: tuple[str, str]
    data: list[list[float]]
    target_names: list[str]
    labels: list[int]
