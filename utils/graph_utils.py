"""Graph generation, discrete mathematics analysis, and Group 2 Matplotlib plots."""

from __future__ import annotations

import random
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
import networkx as nx
import numpy as np

from utils.styles import COLORS

# Custom Group 2 colormap: Soft Blush -> Cherry Blossom Pink -> Burgundy
GROUP2_HEATMAP_CMAP = LinearSegmentedColormap.from_list(
    "group2_burgundy",
    ["#FDF9F9", "#F2DCDB", "#F2AEBC", "#A62647", "#6C0820"],
)


def create_random_graph(
    num_nodes: int,
    num_edges: int,
    seed: int | None = None,
) -> tuple[nx.Graph, dict[int, tuple[float, float]]]:
    """Create a weighted undirected random graph with circular node positions."""
    rng = random.Random(seed) if seed is not None else random
    G = nx.Graph()
    nodes = list(range(1, num_nodes + 1))
    G.add_nodes_from(nodes)

    all_possible_edges = [
        (i, j)
        for i in range(1, num_nodes + 1)
        for j in range(i + 1, num_nodes + 1)
    ]
    clamped_edges = min(max(num_edges, 0), len(all_possible_edges))
    selected_edges = rng.sample(all_possible_edges, clamped_edges)

    for u, v in selected_edges:
        weight = rng.randint(1, 20)
        G.add_edge(u, v, weight=weight)

    positions: dict[int, tuple[float, float]] = {}
    center_x, center_y = 5.0, 5.0
    radius = 4.0
    for idx, node in enumerate(nodes):
        angle = 2.0 * np.pi * idx / len(nodes)
        positions[node] = (
            center_x + radius * float(np.cos(angle)),
            center_y + radius * float(np.sin(angle)),
        )

    return G, positions


def calculate_degree(G: nx.Graph) -> dict[int, int]:
    """Calculate the degree of every vertex in graph G."""
    return {node: int(deg) for node, deg in sorted(G.degree())}


def get_adjacency_matrix(G: nx.Graph) -> np.ndarray:
    """Return the weighted adjacency matrix of graph G ordered by sorted node IDs."""
    nodes = sorted(G.nodes())
    n = len(nodes)
    if n == 0:
        return np.array([])

    adj = np.zeros((n, n), dtype=int)
    for i, u in enumerate(nodes):
        for j, v in enumerate(nodes):
            if G.has_edge(u, v):
                adj[i, j] = int(G[u][v].get("weight", 1))
    return adj


def compute_graph_properties(G: nx.Graph) -> dict[str, Any]:
    """Compute core discrete mathematics properties for graph G."""
    num_nodes = G.number_of_nodes()
    num_edges = G.number_of_edges()
    if num_nodes == 0:
        return {
            "num_nodes": 0,
            "num_edges": 0,
            "density": 0.0,
            "is_connected": False,
            "diameter": None,
            "avg_clustering": 0.0,
            "num_components": 0,
            "is_eulerian": False,
        }

    is_connected = nx.is_connected(G)
    return {
        "num_nodes": num_nodes,
        "num_edges": num_edges,
        "density": float(nx.density(G)),
        "is_connected": is_connected,
        "diameter": int(nx.diameter(G)) if is_connected else None,
        "avg_clustering": float(nx.average_clustering(G)),
        "num_components": int(nx.number_connected_components(G)),
        "is_eulerian": bool(nx.is_eulerian(G)),
    }


def visualize_graph(
    G: nx.Graph,
    positions: dict[int, tuple[float, float]],
) -> plt.Figure:
    """Render the weighted undirected graph using Group 2's high-contrast academic palette."""
    fig, ax = plt.subplots(figsize=(9.5, 7.2), dpi=120)
    ax.set_facecolor(COLORS["bg_soft"])
    fig.patch.set_facecolor(COLORS["bg_soft"])

    if G.number_of_nodes() == 0:
        ax.text(
            0.5,
            0.5,
            "No graph to display",
            horizontalalignment="center",
            verticalalignment="center",
            transform=ax.transAxes,
            fontsize=15,
            color=COLORS["burgundy"],
            fontweight="bold",
        )
        ax.axis("off")
        return fig

    nx.draw_networkx_edges(
        G,
        positions,
        ax=ax,
        edge_color=COLORS["lapis_blue"],
        width=2.4,
        alpha=0.82,
    )

    nx.draw_networkx_nodes(
        G,
        positions,
        ax=ax,
        node_color=COLORS["burgundy"],
        node_size=1050,
        edgecolors=COLORS["pink"],
        linewidths=2.8,
    )

    nx.draw_networkx_labels(
        G,
        positions,
        ax=ax,
        font_size=13,
        font_weight="bold",
        font_color=COLORS["white"],
    )

    edge_labels = nx.get_edge_attributes(G, "weight")
    if edge_labels:
        nx.draw_networkx_edge_labels(
            G,
            positions,
            edge_labels=edge_labels,
            ax=ax,
            font_size=10,
            font_weight="bold",
            font_color=COLORS["burgundy"],
            bbox=dict(
                boxstyle="round,pad=0.22",
                facecolor=COLORS["white"],
                edgecolor=COLORS["misty_rose"],
                alpha=0.92,
            ),
        )

    ax.set_title(
        "Graph Visualization  G = (V, E)",
        fontsize=17,
        pad=16,
        color=COLORS["burgundy"],
        fontweight="bold",
    )
    ax.grid(True, alpha=0.45, color=COLORS["misty_rose"], linestyle="--")
    ax.set_xlim(0.2, 9.8)
    ax.set_ylim(0.2, 9.8)
    ax.set_aspect("equal", adjustable="box")
    for spine in ax.spines.values():
        spine.set_color(COLORS["misty_rose"])
        spine.set_linewidth(1.2)
    ax.tick_params(colors=COLORS["text_muted"], labelsize=9)
    fig.tight_layout()
    return fig


def plot_degree_distribution(degrees: dict[int, int]) -> plt.Figure:
    """Render the Node Degrees Distribution bar chart styled in Group 2 colors."""
    fig, ax = plt.subplots(figsize=(8.5, 5.4), dpi=120)
    ax.set_facecolor(COLORS["bg_soft"])
    fig.patch.set_facecolor(COLORS["bg_soft"])

    nodes = [str(n) for n in degrees.keys()]
    values = list(degrees.values())
    max_deg = max(values)
    min_deg = min(values)

    bar_colors = [
        COLORS["burgundy"]
        if d == max_deg
        else (COLORS["lapis_blue"] if d == min_deg else COLORS["silver_blue"])
        for d in values
    ]

    bars = ax.bar(
        nodes,
        values,
        color=bar_colors,
        edgecolor=COLORS["text_dark"],
        linewidth=1.3,
        width=0.62,
    )

    for bar in bars:
        height = bar.get_height()
        ax.text(
            bar.get_x() + bar.get_width() / 2.0,
            height + 0.08,
            f"{int(height)}",
            ha="center",
            va="bottom",
            color=COLORS["text_dark"],
            fontweight="bold",
            fontsize=10,
        )

    ax.set_xlabel("Node (Vertex)", color=COLORS["text_dark"], fontsize=11, fontweight="bold")
    ax.set_ylabel("Degree  deg(v)", color=COLORS["text_dark"], fontsize=11, fontweight="bold")
    ax.set_title(
        "Node Degrees Distribution",
        color=COLORS["burgundy"],
        fontsize=15,
        fontweight="bold",
        pad=14,
    )
    ax.set_ylim(0, max_deg + 1.2)
    ax.tick_params(colors=COLORS["text_dark"])
    ax.grid(True, axis="y", alpha=0.5, color=COLORS["misty_rose"], linestyle="--")
    for spine in ax.spines.values():
        spine.set_color(COLORS["misty_rose"])
    fig.tight_layout()
    return fig


def plot_adjacency_heatmap(adj_matrix: np.ndarray, nodes: list[int]) -> plt.Figure:
    """Render an annotated Adjacency Matrix heatmap using Group 2's Burgundy palette."""
    fig, ax = plt.subplots(figsize=(7.6, 5.8), dpi=120)
    ax.set_facecolor(COLORS["bg_soft"])
    fig.patch.set_facecolor(COLORS["bg_soft"])

    im = ax.imshow(adj_matrix, cmap=GROUP2_HEATMAP_CMAP, interpolation="nearest")

    ax.set_xticks(range(len(nodes)))
    ax.set_yticks(range(len(nodes)))
    ax.set_xticklabels(nodes, color=COLORS["text_dark"], fontweight="bold")
    ax.set_yticklabels(nodes, color=COLORS["text_dark"], fontweight="bold")

    max_val = float(adj_matrix.max()) if adj_matrix.size else 1.0
    threshold = max_val * 0.52
    for i in range(len(nodes)):
        for j in range(len(nodes)):
            val = int(adj_matrix[i, j])
            txt_color = COLORS["white"] if val > threshold else COLORS["text_dark"]
            ax.text(
                j,
                i,
                str(val),
                ha="center",
                va="center",
                color=txt_color,
                fontsize=9 if len(nodes) <= 10 else 7.5,
                fontweight="bold" if val > 0 else "normal",
            )

    ax.set_title(
        "Adjacency Matrix Heatmap",
        color=COLORS["burgundy"],
        fontsize=15,
        fontweight="bold",
        pad=16,
    )
    cbar = plt.colorbar(im, ax=ax)
    cbar.ax.tick_params(colors=COLORS["text_dark"])
    cbar.set_label("Edge Weight", color=COLORS["text_dark"], fontweight="bold")
    fig.tight_layout()
    return fig
