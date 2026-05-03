"""
main.py — VectorShift Pipeline API

Endpoints:
  GET  /                  Health-check / ping
  POST /pipelines/parse   Analyse a pipeline: returns node count, edge count,
                          and whether the graph is a Directed Acyclic Graph (DAG).
"""

from __future__ import annotations

import json
from collections import deque
from typing import Any

from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="VectorShift Pipeline API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Health-check
# ---------------------------------------------------------------------------

@app.get("/")
def read_root() -> dict[str, str]:
    """Simple ping endpoint used by the frontend to check backend availability."""
    return {"Ping": "Pong"}


# ---------------------------------------------------------------------------
# Pipeline parse
# ---------------------------------------------------------------------------

@app.post("/pipelines/parse")
def parse_pipeline(pipeline: str = Form(...)) -> dict[str, Any]:
    """
    Parse a pipeline and return:
      - num_nodes : total node count
      - num_edges : total edge count
      - is_dag    : True if the graph is a Directed Acyclic Graph
                    (detected via Kahn's Algorithm / BFS topological sort)

    Expected body (form-encoded):
      pipeline = JSON string with keys "nodes" (list) and "edges" (list).
      Each edge must have "source" and "target" fields matching node IDs.
    """
    try:
        pipeline_data: dict = json.loads(pipeline)
    except json.JSONDecodeError as exc:
        return {"status": "error", "message": f"Invalid JSON: {exc}"}

    if not isinstance(pipeline_data, dict):
        return {"status": "error", "message": "Pipeline must be a JSON object."}

    nodes: list[dict] = pipeline_data.get("nodes", [])
    edges: list[dict] = pipeline_data.get("edges", [])

    num_nodes: int = len(nodes)
    num_edges: int = len(edges)

    is_dag: bool = _is_dag(nodes, edges)

    return {
        "num_nodes": num_nodes,
        "num_edges": num_edges,
        "is_dag":    is_dag,
    }


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _is_dag(nodes: list[dict], edges: list[dict]) -> bool:
    """
    Use Kahn's Algorithm (BFS-based topological sort) to decide whether the
    graph formed by *nodes* and *edges* is a Directed Acyclic Graph.

    Returns True  — all nodes can be topologically sorted (no cycle).
    Returns False — at least one cycle exists.
    """
    node_ids: set[str] = {node["id"] for node in nodes if "id" in node}

    # Build adjacency list and in-degree map, restricted to known node IDs
    adj: dict[str, list[str]] = {nid: [] for nid in node_ids}
    in_degree: dict[str, int] = {nid: 0 for nid in node_ids}

    for edge in edges:
        src = edge.get("source")
        tgt = edge.get("target")
        # Skip malformed or dangling edges (endpoints not in node set)
        if src in node_ids and tgt in node_ids:
            adj[src].append(tgt)
            in_degree[tgt] += 1

    # Seed the queue with all source nodes (in-degree == 0)
    queue: deque[str] = deque(
        nid for nid, deg in in_degree.items() if deg == 0
    )
    visited_count: int = 0

    while queue:
        node = queue.popleft()
        visited_count += 1
        for neighbour in adj[node]:
            in_degree[neighbour] -= 1
            if in_degree[neighbour] == 0:
                queue.append(neighbour)

    # If every node was processed the graph is acyclic.
    # Remaining nodes with in_degree > 0 are part of at least one cycle.
    return visited_count == len(node_ids)
