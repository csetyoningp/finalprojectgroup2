"""Automated verification tests for Group 2 Discrete Mathematics graph & routing logic."""

from __future__ import annotations

import unittest

import networkx as nx
import numpy as np

from utils.graph_utils import (
    calculate_degree,
    compute_graph_properties,
    create_random_graph,
    get_adjacency_matrix,
    plot_adjacency_heatmap,
    plot_degree_distribution,
    visualize_graph,
)
from utils.java_routing import (
    JAVA_CITIES,
    create_java_highway_graph,
    find_all_routes,
    find_fallback_routes,
    format_duration_hm,
)
from utils.styles import TEAM_MEMBERS, get_member_avatar_data_uri


class TestGraphUtils(unittest.TestCase):
    def test_random_graph_and_handshaking_lemma(self) -> None:
        G, pos = create_random_graph(8, 12, seed=7)
        self.assertEqual(G.number_of_nodes(), 8)
        self.assertEqual(G.number_of_edges(), 12)
        self.assertEqual(len(pos), 8)

        degrees = calculate_degree(G)
        # Handshaking Lemma: sum(deg(v)) == 2 * |E|
        self.assertEqual(sum(degrees.values()), 2 * G.number_of_edges())

    def test_adjacency_matrix_symmetry_and_trace(self) -> None:
        G, _ = create_random_graph(6, 9, seed=11)
        adj = get_adjacency_matrix(G)
        self.assertEqual(adj.shape, (6, 6))
        self.assertTrue(np.array_equal(adj, adj.T))
        self.assertEqual(int(np.trace(adj)), 0)
        self.assertEqual(int(np.count_nonzero(adj)), 18)

    def test_properties_and_figures_render(self) -> None:
        G, pos = create_random_graph(6, 8, seed=42)
        props = compute_graph_properties(G)
        self.assertEqual(props["num_nodes"], 6)
        self.assertEqual(props["num_edges"], 8)
        self.assertGreater(props["density"], 0.0)

        fig1 = visualize_graph(G, pos)
        fig2 = plot_degree_distribution(calculate_degree(G))
        fig3 = plot_adjacency_heatmap(get_adjacency_matrix(G), sorted(G.nodes()))
        self.assertIsNotNone(fig1)
        self.assertIsNotNone(fig2)
        self.assertIsNotNone(fig3)


class TestJavaRouting(unittest.TestCase):
    def test_java_highway_graph_is_fully_connected(self) -> None:
        G = create_java_highway_graph()
        self.assertEqual(G.number_of_nodes(), len(JAVA_CITIES))
        self.assertGreaterEqual(len(JAVA_CITIES), 66)
        self.assertTrue(
            nx.is_connected(G),
            "All Java cities must be connected so Dijkstra fallback never fails",
        )

    def test_fallback_routes_jakarta_to_surabaya(self) -> None:
        routes = find_fallback_routes("Jakarta", "Surabaya", max_routes=3)
        self.assertGreaterEqual(len(routes), 2)
        self.assertEqual(routes[0]["path"][0], "Jakarta")
        self.assertEqual(routes[0]["path"][-1], "Surabaya")
        self.assertGreater(routes[0]["distance"], 500)
        # Duration must be in realistic minutes (> 600 min for Jakarta-Surabaya)
        self.assertGreater(routes[0]["duration"], 500)
        hours, mins = format_duration_hm(routes[0]["duration"])
        self.assertGreaterEqual(hours, 10)
        self.assertTrue(0 <= mins < 60)

    def test_find_all_routes_without_osrm(self) -> None:
        routes, _ = find_all_routes("Bandung", "Yogyakarta", use_osrm=False, show_alternatives=True)
        self.assertGreaterEqual(len(routes), 2)
        self.assertTrue(routes[0]["name"].startswith("⭐ "))
        # Sorted by ascending distance
        distances = [r["distance"] for r in routes]
        self.assertEqual(distances, sorted(distances))


class TestTeamMetadata(unittest.TestCase):
    def test_group2_members_and_avatars(self) -> None:
        self.assertEqual(len(TEAM_MEMBERS), 3)
        nims = {m["nim"] for m in TEAM_MEMBERS}
        self.assertEqual(nims, {"021202600020", "021202600044", "021202600024"})
        for m in TEAM_MEMBERS:
            uri = get_member_avatar_data_uri(m)
            self.assertTrue(uri.startswith("data:image/"))


if __name__ == "__main__":
    unittest.main()
