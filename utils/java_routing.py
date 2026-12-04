"""Java Island 68-City Database, Connected Highway Graph, OSRM & Dijkstra Routing."""

from __future__ import annotations

from math import atan2, cos, radians, sin, sqrt
from typing import Any

import networkx as nx
import requests

# Comprehensive 68 Java Island cities database: {name: [lat, lon]}
JAVA_CITIES: dict[str, list[float]] = {
    # Banten
    "Serang": [-6.1200, 106.1503],
    "Cilegon": [-6.0025, 106.0112],
    # Jakarta & Surroundings
    "Jakarta": [-6.2088, 106.8456],
    "Bogor": [-6.5971, 106.8060],
    "Depok": [-6.4025, 106.7942],
    "Tangerang": [-6.1783, 106.6319],
    "Bekasi": [-6.2383, 106.9756],
    # West Java
    "Bandung": [-6.9175, 107.6191],
    "Cimahi": [-6.8722, 107.5425],
    "Cirebon": [-6.7320, 108.5523],
    "Tasikmalaya": [-7.3274, 108.2207],
    "Sukabumi": [-6.9277, 106.9300],
    "Garut": [-7.2279, 107.9087],
    "Sumedang": [-6.8586, 107.9194],
    "Majalengka": [-6.8364, 108.2279],
    "Kuningan": [-6.9759, 108.4839],
    "Ciamis": [-7.3331, 108.3494],
    "Banjar": [-7.3708, 108.5346],
    "Purwakarta": [-6.5550, 107.4430],
    "Subang": [-6.5700, 107.7630],
    "Indramayu": [-6.3373, 108.3258],
    "Karawang": [-6.3227, 107.3376],
    # Central Java
    "Semarang": [-6.9667, 110.4167],
    "Surakarta (Solo)": [-7.5755, 110.8243],
    "Magelang": [-7.4706, 110.2177],
    "Salatiga": [-7.3307, 110.4922],
    "Pekalongan": [-6.8895, 109.6750],
    "Tegal": [-6.8694, 109.1400],
    "Cilacap": [-7.7255, 109.0244],
    "Purwokerto": [-7.4314, 109.2479],
    "Klaten": [-7.7050, 110.6060],
    "Demak": [-6.8903, 110.6392],
    "Kudus": [-6.8048, 110.8405],
    "Jepara": [-6.5944, 110.6711],
    "Pati": [-6.7550, 111.0380],
    "Blora": [-6.9698, 111.4185],
    "Rembang": [-6.8083, 111.6219],
    # DI Yogyakarta
    "Yogyakarta": [-7.7956, 110.3695],
    "Bantul": [-7.8833, 110.3333],
    "Sleman": [-7.7167, 110.3500],
    "Gunung Kidul": [-7.9833, 110.6167],
    "Kulon Progo": [-7.8667, 110.1500],
    # East Java
    "Surabaya": [-7.2575, 112.7521],
    "Malang": [-7.9666, 112.6326],
    "Kediri": [-7.8467, 112.0178],
    "Blitar": [-8.0986, 112.1683],
    "Madiun": [-7.6298, 111.5239],
    "Pasuruan": [-7.6453, 112.9075],
    "Probolinggo": [-7.7543, 113.2159],
    "Mojokerto": [-7.4664, 112.4338],
    "Jember": [-8.1845, 113.7032],
    "Banyuwangi": [-8.2191, 114.3691],
    "Lumajang": [-8.1335, 113.2242],
    "Bondowoso": [-7.9135, 113.8212],
    "Situbondo": [-7.7062, 114.0095],
    "Tulungagung": [-8.0643, 111.9023],
    "Trenggalek": [-8.0500, 111.7167],
    "Ponorogo": [-7.8667, 111.4667],
    "Pacitan": [-8.2067, 111.0933],
    "Ngawi": [-7.4044, 111.4464],
    "Magetan": [-7.6494, 111.3381],
    "Nganjuk": [-7.6050, 111.9036],
    "Bojonegoro": [-7.1500, 111.8833],
    "Tuban": [-6.8976, 112.0649],
    "Lamongan": [-7.1167, 112.4167],
    "Gresik": [-7.1556, 112.6542],
    "Sidoarjo": [-7.4481, 112.7183],
    "Jombang": [-7.5500, 112.2333],
}

# Fully connected weighted highway & arterial network across all 68 Java cities
JAVA_HIGHWAY_EDGES: list[tuple[str, str, int]] = [
    # Banten & Jabodetabek
    ("Cilegon", "Serang", 19),
    ("Serang", "Tangerang", 64),
    ("Tangerang", "Jakarta", 28),
    ("Jakarta", "Depok", 26),
    ("Jakarta", "Bekasi", 23),
    ("Depok", "Bogor", 27),
    ("Bogor", "Sukabumi", 60),
    ("Bogor", "Cimahi", 118),
    ("Bekasi", "Karawang", 46),
    # West Java
    ("Karawang", "Purwakarta", 36),
    ("Karawang", "Subang", 58),
    ("Purwakarta", "Cimahi", 52),
    ("Purwakarta", "Subang", 40),
    ("Cimahi", "Bandung", 12),
    ("Sukabumi", "Bandung", 96),
    ("Subang", "Indramayu", 75),
    ("Subang", "Sumedang", 54),
    ("Bandung", "Sumedang", 47),
    ("Bandung", "Garut", 64),
    ("Sumedang", "Majalengka", 44),
    ("Majalengka", "Cirebon", 48),
    ("Indramayu", "Cirebon", 54),
    ("Cirebon", "Kuningan", 36),
    ("Garut", "Tasikmalaya", 54),
    ("Tasikmalaya", "Ciamis", 20),
    ("Kuningan", "Ciamis", 55),
    ("Ciamis", "Banjar", 27),
    # West Java <-> Central Java
    ("Cirebon", "Tegal", 74),
    ("Banjar", "Cilacap", 68),
    ("Banjar", "Purwokerto", 88),
    ("Tegal", "Purwokerto", 92),
    # Central Java & DI Yogyakarta
    ("Tegal", "Pekalongan", 65),
    ("Pekalongan", "Semarang", 95),
    ("Purwokerto", "Cilacap", 48),
    ("Purwokerto", "Magelang", 132),
    ("Cilacap", "Kulon Progo", 138),
    ("Semarang", "Salatiga", 48),
    ("Semarang", "Demak", 28),
    ("Demak", "Kudus", 27),
    ("Demak", "Jepara", 46),
    ("Kudus", "Jepara", 34),
    ("Kudus", "Pati", 26),
    ("Pati", "Rembang", 38),
    ("Pati", "Blora", 56),
    ("Rembang", "Blora", 36),
    ("Salatiga", "Magelang", 46),
    ("Salatiga", "Surakarta (Solo)", 52),
    ("Magelang", "Sleman", 33),
    ("Sleman", "Yogyakarta", 12),
    ("Yogyakarta", "Bantul", 13),
    ("Yogyakarta", "Kulon Progo", 29),
    ("Yogyakarta", "Gunung Kidul", 39),
    ("Yogyakarta", "Klaten", 31),
    ("Klaten", "Surakarta (Solo)", 33),
    ("Gunung Kidul", "Pacitan", 68),
    # Central Java <-> East Java
    ("Rembang", "Tuban", 65),
    ("Blora", "Bojonegoro", 64),
    ("Blora", "Ngawi", 66),
    ("Surakarta (Solo)", "Ngawi", 82),
    ("Surakarta (Solo)", "Magetan", 72),
    ("Surakarta (Solo)", "Pacitan", 98),
    # East Java
    ("Tuban", "Bojonegoro", 44),
    ("Tuban", "Lamongan", 54),
    ("Bojonegoro", "Lamongan", 68),
    ("Bojonegoro", "Nganjuk", 65),
    ("Lamongan", "Gresik", 29),
    ("Gresik", "Surabaya", 22),
    ("Ngawi", "Madiun", 34),
    ("Ngawi", "Nganjuk", 58),
    ("Magetan", "Madiun", 25),
    ("Madiun", "Ponorogo", 30),
    ("Madiun", "Nganjuk", 49),
    ("Pacitan", "Ponorogo", 78),
    ("Ponorogo", "Trenggalek", 51),
    ("Trenggalek", "Tulungagung", 33),
    ("Tulungagung", "Kediri", 31),
    ("Tulungagung", "Blitar", 34),
    ("Nganjuk", "Kediri", 34),
    ("Nganjuk", "Jombang", 41),
    ("Kediri", "Jombang", 44),
    ("Kediri", "Blitar", 43),
    ("Jombang", "Mojokerto", 29),
    ("Mojokerto", "Surabaya", 51),
    ("Mojokerto", "Sidoarjo", 39),
    ("Surabaya", "Sidoarjo", 25),
    ("Blitar", "Malang", 76),
    ("Sidoarjo", "Malang", 68),
    ("Sidoarjo", "Pasuruan", 41),
    ("Malang", "Pasuruan", 56),
    ("Malang", "Lumajang", 112),
    ("Pasuruan", "Probolinggo", 42),
    ("Probolinggo", "Lumajang", 49),
    ("Probolinggo", "Situbondo", 97),
    ("Lumajang", "Jember", 64),
    ("Jember", "Bondowoso", 34),
    ("Jember", "Banyuwangi", 102),
    ("Bondowoso", "Situbondo", 36),
    ("Situbondo", "Banyuwangi", 92),
]


def haversine_km(coord1: list[float], coord2: list[float]) -> float:
    """Compute great-circle distance in kilometers between two [lat, lon] points."""
    earth_radius_km = 6371.0
    lat1, lon1 = radians(coord1[0]), radians(coord1[1])
    lat2, lon2 = radians(coord2[0]), radians(coord2[1])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return earth_radius_km * 2.0 * atan2(sqrt(a), sqrt(1.0 - a))


def create_java_highway_graph() -> nx.Graph:
    """Build the connected weighted Java Island highway graph G = (V, E)."""
    G = nx.Graph()
    for city, coord in JAVA_CITIES.items():
        G.add_node(city, pos=coord)
    for city1, city2, dist in JAVA_HIGHWAY_EDGES:
        if city1 in JAVA_CITIES and city2 in JAVA_CITIES:
            G.add_edge(city1, city2, weight=dist)
    return G


def calculate_path_distance(G: nx.Graph, path: list[str]) -> float:
    """Sum edge weights along a city path in graph G."""
    total = 0.0
    for i in range(len(path) - 1):
        if G.has_edge(path[i], path[i + 1]):
            total += float(G[path[i]][path[i + 1]]["weight"])
    return round(total, 1)


def find_closest_city(
    coords: list[float],
    exclude_cities: set[str],
    max_km: float = 28.0,
) -> str | None:
    """Return the nearest Java city within max_km of [lat, lon], excluding given cities."""
    min_dist = float("inf")
    closest: str | None = None
    for city, city_coords in JAVA_CITIES.items():
        if city in exclude_cities:
            continue
        dist = haversine_km(coords, city_coords)
        if dist < min_dist:
            min_dist = dist
            closest = city
    return closest if min_dist <= max_km else None


def get_osrm_route(
    start_coords: list[float],
    end_coords: list[float],
    timeout: int = 8,
) -> tuple[list[dict[str, Any]] | None, str | None]:
    """Fetch driving routes with full GeoJSON geometry from the public OSRM API."""
    start_lon, start_lat = start_coords[1], start_coords[0]
    end_lon, end_lat = end_coords[1], end_coords[0]
    url = (
        f"https://router.project-osrm.org/route/v1/driving/"
        f"{start_lon},{start_lat};{end_lon},{end_lat}"
        f"?overview=full&geometries=geojson&alternatives=3&steps=true"
    )
    try:
        resp = requests.get(url, timeout=timeout)
        resp.raise_for_status()
        data = resp.json()
        if data.get("code") != "Ok" or not data.get("routes"):
            return None, "OSRM returned no driving route. Switched to Dijkstra highway graph."

        routes: list[dict[str, Any]] = []
        for idx, route in enumerate(data["routes"][:3]):
            distance_km = round(route["distance"] / 1000.0, 1)
            duration_min = round(route["duration"] / 60.0, 1)
            geometry = route["geometry"]["coordinates"]
            coordinates = [[pt[1], pt[0]] for pt in geometry]

            # Sample points along geometry to identify intermediate Java cities cleanly
            step_stride = max(1, len(coordinates) // 60)
            sampled_points = coordinates[::step_stride]

            routes.append(
                {
                    "distance": distance_km,
                    "duration": duration_min,
                    "coordinates": coordinates,
                    "sampled_points": sampled_points,
                    "name": "Recommended Route" if idx == 0 else f"Alternative Route {idx}",
                }
            )
        return routes, None
    except Exception as exc:
        return None, f"OSRM unavailable ({type(exc).__name__}). Switched to Dijkstra highway graph."


def find_fallback_routes(
    start_city: str,
    end_city: str,
    max_routes: int = 3,
) -> list[dict[str, Any]]:
    """Compute shortest and alternative simple paths using Dijkstra on the Java highway graph."""
    if start_city == end_city:
        return []

    G = create_java_highway_graph()
    if start_city not in G or end_city not in G:
        return []

    try:
        # nx.shortest_simple_paths implements Yen's k-shortest simple paths algorithm
        path_gen = nx.shortest_simple_paths(G, start_city, end_city, weight="weight")
        routes: list[dict[str, Any]] = []
        seen_sets: list[set[str]] = []

        for candidate in path_gen:
            candidate_list = list(candidate)
            # Keep routes meaningfully distinct when possible
            cand_mid = set(candidate_list[1:-1])
            if len(routes) >= 1 and cand_mid and any(
                len(cand_mid ^ prev) <= 1 for prev in seen_sets
            ):
                if len(seen_sets) < 12:
                    continue

            dist_km = calculate_path_distance(G, candidate_list)
            # Average inter-city highway speed ~60 km/h => duration in minutes
            duration_min = round((dist_km / 60.0) * 60.0, 1)
            idx = len(routes)
            routes.append(
                {
                    "path": candidate_list,
                    "distance": dist_km,
                    "duration": duration_min,
                    "coordinates": [JAVA_CITIES[c] for c in candidate_list],
                    "name": "Shortest Route" if idx == 0 else f"Alternative Route {idx}",
                    "type": "shortest" if idx == 0 else "alternative",
                    "source": "Graph Algorithm (Dijkstra)",
                }
            )
            seen_sets.append(cand_mid)
            if len(routes) >= max_routes:
                break

        return routes
    except nx.NetworkXNoPath:
        return []


def find_all_routes(
    start_city: str,
    end_city: str,
    use_osrm: bool = True,
    show_alternatives: bool = True,
) -> tuple[list[dict[str, Any]], str | None]:
    """Find optimal Java routes via OSRM (with automatic Dijkstra graph fallback)."""
    routes: list[dict[str, Any]] = []
    warning: str | None = None

    if use_osrm and start_city in JAVA_CITIES and end_city in JAVA_CITIES:
        osrm_routes, warning = get_osrm_route(JAVA_CITIES[start_city], JAVA_CITIES[end_city])
        if osrm_routes:
            for idx, r in enumerate(osrm_routes):
                seen = {start_city, end_city}
                intermediate: list[str] = []
                for pt in r["sampled_points"]:
                    city = find_closest_city(pt, seen, max_km=22.0)
                    if city:
                        intermediate.append(city)
                        seen.add(city)
                routes.append(
                    {
                        "path": [start_city] + intermediate + [end_city],
                        "distance": r["distance"],
                        "duration": r["duration"],
                        "coordinates": r["coordinates"],
                        "name": r["name"],
                        "type": "osrm" if idx == 0 else "alternative",
                        "source": "OSRM",
                    }
                )

    if not routes:
        routes = find_fallback_routes(start_city, end_city, max_routes=3)

    routes.sort(key=lambda item: item["distance"])

    if not show_alternatives and routes:
        routes = [routes[0]]

    if routes:
        routes[0]["name"] = "⭐ " + routes[0]["name"]

    return routes, warning


def format_duration_hm(duration_minutes: float) -> tuple[int, int]:
    """Convert duration in minutes into (hours, minutes)."""
    total_mins = max(0, int(round(duration_minutes)))
    return total_mins // 60, total_mins % 60
