# cluster-visualizer


This is a simple web app I built to understand how the K-Means algorithm actually works step by step.

Instead of just showing the final output, the app breaks everything down — from picking initial centroids to updating them until convergence. The idea is to make the algorithm feel more visual and intuitive.

It uses the Iris dataset, but only two features so everything can be plotted clearly in 2D.

How to run this project: Backend (FastAPI) cd backend python3 -m venv .venv source .venv/bin/activate # On Windows: .venv\Scripts\activate pip install -r requirements.txt uvicorn app:app --reload --host 127.0.0.1 --port 8000

Frontend (React + Vite) Open another terminal and run: cd frontend npm install npm run dev

What This Project Does Loads the Iris dataset using scikit-learn Uses only two features (sepal length & petal length) for visualization Lets you: Use default dataset Upload your own CSV Enter data manually K-Means Step-by-Step Breakdown

The main goal of this project is to clearly show how K-Means works internally.

Here’s what the app visualizes:

Initial centroid selection (k-means++) Distance calculation (Euclidean) Assigning points to nearest centroid Updating centroids Repeating iterations Final clusters after convergence

Each step is shown visually, and you can move forward/backward through the process.

Notes The focus of this project is understanding the algorithm, not just running it Visualization is kept simple so it’s easier to follow Works best with small 2D datasets
