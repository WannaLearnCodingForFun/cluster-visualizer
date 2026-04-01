"""
FastAPI entry point for the ML educational demo (K-Means on 2D data).
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import ml

app = FastAPI(
    title="ML Step-by-Step Demo API",
    description="K-Means with full intermediate steps for teaching.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ml.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
