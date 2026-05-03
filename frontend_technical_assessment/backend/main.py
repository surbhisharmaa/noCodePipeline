from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware
from collections import deque
import json

app = FastAPI(title="VectorShift Pipeline API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"Ping": "Pong"}


@app.post("/pipelines/parse")
def parse_pipeline(pipeline: str = Form(...)):
    """
    Parse a pipeline and return:
      - num_nodes  : total node count
      - num_edges  : total edge count
      - is_dag     : True if the graph is a Directed Acyclic Graph
                     (detected via Kahn's Algorithm / topological sort)
    """
    try:
        pipeline_data = json.loads(pipeline)
        nodes: list = pipeline_data.get("nodes", [])
        edges: list = pipeline_data.get("edges", [])
    except (json.JSONDecodeError, AttributeError) as exc:
        return {"status": "error", "message": str(exc)}

    num_nodes = len(nodes)
    num_edges = len(edges)

    # ── Kahn's Algorithm (BFS-based topological sort) ─────────────────────
    # Build adjacency list and in-degree map restricted to known node IDs.
    node_ids = {node["id"] for node in nodes}
    adj:      dict[str, list[str]] = {nid: [] for nid in node_ids}
    in_degree: dict[str, int]      = {nid: 0  for nid in node_ids}

    for edge in edges:
        src = edge.get("source")
        tgt = edge.get("target")
        # Only consider edges whose both endpoints exist in the node set
        if src in node_ids and tgt in node_ids:
            adj[src].append(tgt)
            in_degree[tgt] += 1

    # Seed the queue with all nodes that have no incoming edges
    queue: deque[str] = deque(nid for nid, deg in in_degree.items() if deg == 0)
    visited_count = 0

    while queue:
        node = queue.popleft()
        visited_count += 1
        for neighbour in adj[node]:
            in_degree[neighbour] -= 1
            if in_degree[neighbour] == 0:
                queue.append(neighbour)

    # If every node was processed the graph is acyclic (a DAG).
    # Any remaining node with in_degree > 0 is part of a cycle.
    is_dag: bool = visited_count == num_nodes

    return {
        "num_nodes": num_nodes,
        "num_edges": num_edges,
        "is_dag":    is_dag,
    }
