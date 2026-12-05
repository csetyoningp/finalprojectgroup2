"""
Group 2 — Discrete Mathematics Final Project
Graph Matrix Application & Java Island Route Planner
Pure Python Streamlit Application
"""

from __future__ import annotations

import folium
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import streamlit as st
from streamlit_folium import st_folium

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
    find_all_routes,
    format_duration_hm,
)
from utils.styles import (
    COLORS,
    TEAM_MEMBERS,
    get_custom_css,
    get_member_avatar_data_uri,
)

# =========================
# PAGE CONFIGURATION
# =========================
st.set_page_config(
    page_title="Group 2 — Discrete Mathematics Final Project",
    page_icon="🌐",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Inject Group 2 Custom Academic CSS
st.markdown(get_custom_css(), unsafe_allow_html=True)

# =========================
# SESSION STATE INITIALIZATION
# =========================
if "graph" not in st.session_state:
    default_g, default_pos = create_random_graph(num_nodes=6, num_edges=8, seed=42)
    st.session_state.graph = default_g
    st.session_state.node_positions = default_pos

if "node_positions" not in st.session_state:
    st.session_state.node_positions = {}

if "current_page" not in st.session_state:
    st.session_state.current_page = "Team Profiles"

if "available_routes" not in st.session_state:
    st.session_state.available_routes = None

if "selected_route_idx" not in st.session_state:
    st.session_state.selected_route_idx = 0

if "route_warning" not in st.session_state:
    st.session_state.route_warning = None

# =========================
# SIDEBAR NAVIGATION
# =========================
with st.sidebar:
    st.markdown(
        """
        <div style='text-align: center; padding: 14px 4px 10px 4px;'>
            <div style='display: inline-block; background: #6C0820; color: #FFFFFF; font-family: Montserrat, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; padding: 4px 12px; border-radius: 999px; margin-bottom: 10px;'>
                GROUP 2
            </div>
            <h2 style='color: #6C0820; margin: 0 0 6px 0; font-family: Montserrat, sans-serif; font-weight: 800; font-size: 1.28rem; line-height: 1.3;'>
                🌐 DISCRETE MATHEMATICS FINAL PROJECT
            </h2>
            <p style='color: #3D5D91; font-size: 13px; font-family: Poppins, sans-serif; margin: 0;'>
                Graph Analysis &amp; Java Route Platform
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    st.markdown("---")

    nav_options = {
        "👥 TEAM PROFILES": "Team Profiles",
        "📊 GRAPH MATRIX APP": "Graph Matrix App",
        "🗺️ JAVA ROUTE FINDER": "Java Route Finder",
    }

    for nav_label, page_id in nav_options.items():
        is_active = st.session_state.current_page == page_id
        if st.button(
            nav_label,
            key=f"nav_{page_id}",
            type="primary" if is_active else "secondary",
            use_container_width=True,
        ):
            st.session_state.current_page = page_id
            st.rerun()

    # Quick Graph Stats when viewing Graph Matrix App
    if (
        len(st.session_state.graph.nodes()) > 0
        and st.session_state.current_page == "Graph Matrix App"
    ):
        st.markdown("---")
        st.markdown("### 📈 CURRENT GRAPH")
        stat_c1, stat_c2 = st.columns(2)
        with stat_c1:
            st.metric("Nodes", len(st.session_state.graph.nodes()))
        with stat_c2:
            st.metric("Edges", len(st.session_state.graph.edges()))

    st.markdown("---")
    st.markdown("### 👥 DEVELOPMENT TEAM")
    team_lines = "".join(
        f"<div style='margin-bottom: 6px;'>"
        f"<span style='display:inline-block;width:9px;height:9px;border-radius:50%;background:{m['accent_hex']};border:1px solid #6C0820;margin-right:7px;'></span>"
        f"<strong>{m['short_name']}</strong><br/>"
        f"<span style='color:#3D5D91;font-size:0.78rem;padding-left:16px;'>NIM: {m['nim']}</span>"
        f"</div>"
        for m in TEAM_MEMBERS
    )
    st.markdown(f"<div class='sidebar-team-box'>{team_lines}</div>", unsafe_allow_html=True)


# =========================
# PAGE 1: TEAM PROFILES
# =========================
def render_team_profiles_page() -> None:
    st.markdown(
        """
        <div class="main-header">
            <div class="group-pill">Group 2 · Discrete Mathematics</div>
            <h1 class="main-title">TEAM MEMBER PROFILES</h1>
            <p class="main-subtitle">Meet the talented team behind Graph Matrix &amp; Java Route Planner</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    cols = st.columns(3, gap="large")
    for col, member in zip(cols, TEAM_MEMBERS):
        avatar_uri = get_member_avatar_data_uri(member)
        contributions_html = "".join(
            f"<li>{item}</li>" for item in member["contributions"]
        )
        with col:
            st.markdown(
                f"""
                <div class="profile-card">
                    <div class="profile-photo-wrap">
                        <img
                            src="{avatar_uri}"
                            alt="{member['name']}"
                            class="profile-photo"
                            style="width: 164px; height: 164px; border-radius: 50%; object-fit: cover; object-position: center 15%; border: 5px solid {member['accent_hex']};"
                        />
                    </div>
                    <h3 class="member-name">{member['name']}</h3>
                    <p class="member-nim">NIM: {member['nim']}</p>
                    <div
                        class="role-badge"
                        style="background: {member['accent_hex']}; color: {member['text_on_accent']};"
                    >
                        {member['role']}
                    </div>
                    <div class="contribution-list">
                        <strong>Contributions:</strong>
                        <ul>{contributions_html}</ul>
                    </div>
                </div>
                """,
                unsafe_allow_html=True,
            )

    st.markdown("---")
    st.markdown('<h2 class="section-title">📋 PROJECT OVERVIEW</h2>', unsafe_allow_html=True)

    overview_col1, overview_col2 = st.columns(2, gap="large")
    with overview_col1:
        st.markdown(
            """
            <div class="overview-card">
                <h3>🎯 Project Objectives</h3>
                <ul>
                    <li>Develop an interactive graph theory visualization and discrete mathematics analysis tool.</li>
                    <li>Provide real-time node degree statistics, distribution charts, and graph connectivity properties.</li>
                    <li>Build an adjacency matrix inspector with numerical matrix properties and heatmaps.</li>
                    <li>Create a Java Island city route planner combining OSRM driving routes and Dijkstra's algorithm.</li>
                    <li>Deploy a clean, responsive web application on Streamlit Community Cloud.</li>
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )

    with overview_col2:
        st.markdown(
            """
            <div class="overview-card" style="border-left-color: #3D5D91;">
                <h3>🛠️ Technologies Used</h3>
                <ul>
                    <li><strong>Frontend &amp; Maps:</strong> Streamlit, Folium, Streamlit-Folium, Matplotlib</li>
                    <li><strong>Backend &amp; Math:</strong> Python, NetworkX, NumPy, Pandas</li>
                    <li><strong>Algorithms:</strong> Weighted Graph Theory, Adjacency Matrices, Dijkstra's Algorithm</li>
                    <li><strong>Routing Engine:</strong> Open Source Routing Machine (OSRM) + Highway Graph Fallback</li>
                    <li><strong>Design &amp; Deployment:</strong> Custom Group 2 Academic CSS, GitHub, Streamlit Cloud</li>
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )


# =========================
# PAGE 2: GRAPH MATRIX APP
# =========================
def render_graph_matrix_page() -> None:
    st.markdown('<h1 class="section-title">📊 GRAPH MATRIX APPLICATION</h1>', unsafe_allow_html=True)
    st.markdown(
        '<p style="font-family: Poppins, sans-serif; font-size: 1.02rem; color: #5A4B56; margin-bottom: 1.2rem;">'
        "This application demonstrates core Discrete Mathematics graph theory concepts including weighted random graph visualization, "
        "vertex degree calculation, structural properties, and adjacency matrix representation."
        "</p>",
        unsafe_allow_html=True,
    )

    tab1, tab2, tab3 = st.tabs(
        ["🎲 GRAPH VISUALIZATION", "📈 NODE DEGREES", "🔢 ADJACENCY MATRIX"]
    )

    # ---- TAB 1: GRAPH VISUALIZATION ----
    with tab1:
        col1, col2 = st.columns([1, 1.55], gap="large")

        with col1:
            with st.container(border=True):
                st.markdown('<h3 class="card-heading">⚙️ GRAPH CONFIGURATION</h3>', unsafe_allow_html=True)
                st.write("**Create a Random Weighted Graph**")

                num_nodes = st.slider("Number of Nodes", 2, 15, 6, key="viz_nodes")
                max_edges = num_nodes * (num_nodes - 1) // 2
                min_edges = 0 if max_edges <= 1 else 1
                default_edges = min(8, max_edges)
                if "viz_edges" not in st.session_state:
                    st.session_state["viz_edges"] = default_edges
                else:
                    st.session_state["viz_edges"] = min(
                        max(int(st.session_state["viz_edges"]), min_edges),
                        max_edges,
                    )
                num_edges = st.slider(
                    "Number of Edges",
                    min_value=min_edges,
                    max_value=max_edges,
                    key="viz_edges",
                )

                if st.button(
                    "🎲 GENERATE RANDOM GRAPH",
                    key="generate_viz",
                    type="primary",
                    use_container_width=True,
                ):
                    G, positions = create_random_graph(num_nodes, num_edges)
                    st.session_state.graph = G
                    st.session_state.node_positions = positions
                    st.success(f"✅ Generated graph with {num_nodes} nodes and {num_edges} edges!")

                st.markdown("---")

                if len(st.session_state.graph.nodes()) > 0:
                    st.markdown('<h4 class="card-heading">📊 GRAPH INFORMATION</h4>', unsafe_allow_html=True)
                    props = compute_graph_properties(st.session_state.graph)
                    info_c1, info_c2 = st.columns(2)
                    with info_c1:
                        st.metric("Nodes |V|", props["num_nodes"])
                        st.metric("Density", f"{props['density']:.3f}")
                    with info_c2:
                        st.metric("Edges |E|", props["num_edges"])
                        st.metric("Connected", "Yes" if props["is_connected"] else "No")

        with col2:
            with st.container(border=True):
                st.markdown('<h3 class="card-heading">👁️ GRAPH VISUALIZATION</h3>', unsafe_allow_html=True)
                if len(st.session_state.graph.nodes()) > 0:
                    fig = visualize_graph(st.session_state.graph, st.session_state.node_positions)
                    st.pyplot(fig, use_container_width=True)
                    plt.close(fig)
                else:
                    st.info("👆 Please generate a random graph using the controls on the left to see the visualization here.")

    # ---- TAB 2: NODE DEGREES ----
    with tab2:
        if len(st.session_state.graph.nodes()) == 0:
            st.warning("⚠️ Please generate a graph first in the Graph Visualization tab.")
        else:
            degrees = calculate_degree(st.session_state.graph)
            props = compute_graph_properties(st.session_state.graph)

            col1, col2 = st.columns(2, gap="large")
            with col1:
                with st.container(border=True):
                    st.markdown('<h3 class="card-heading">📊 NODE DEGREES CALCULATION</h3>', unsafe_allow_html=True)
                    fig = plot_degree_distribution(degrees)
                    st.pyplot(fig, use_container_width=True)
                    plt.close(fig)
                    st.caption(
                        "Color key: Burgundy = Maximum Degree · Silver Blue = Intermediate · Lapis Blue = Minimum Degree"
                    )

            with col2:
                with st.container(border=True):
                    st.markdown('<h3 class="card-heading">📈 DEGREE STATISTICS</h3>', unsafe_allow_html=True)
                    st.write("**Degree of Each Node:**")

                    deg_df = pd.DataFrame(
                        {
                            "Node": [f"Node {node}" for node in degrees.keys()],
                            "Degree deg(v)": list(degrees.values()),
                            "Connections": [
                                f"{deg} connection(s)" for deg in degrees.values()
                            ],
                        }
                    )
                    st.dataframe(deg_df, use_container_width=True, hide_index=True, height=215)

                    st.markdown("---")
                    s1, s2, s3, s4 = st.columns(4)
                    with s1:
                        st.metric("Maximum", max(degrees.values()))
                    with s2:
                        st.metric("Minimum", min(degrees.values()))
                    with s3:
                        st.metric("Average", f"{sum(degrees.values()) / len(degrees):.2f}")
                    with s4:
                        st.metric("Total ∑deg", sum(degrees.values()))

                    st.caption(
                        f"Handshaking Lemma verified: ∑deg(v) = {sum(degrees.values())} = 2 × |E| = 2 × {props['num_edges']}"
                    )

                    st.markdown("---")
                    st.markdown('<h4 class="card-heading">📋 GRAPH PROPERTIES</h4>', unsafe_allow_html=True)
                    p1, p2 = st.columns(2)
                    with p1:
                        st.write(f"**Is Connected:** {'Yes' if props['is_connected'] else 'No'}")
                        st.write(
                            f"**Diameter:** {props['diameter'] if props['diameter'] is not None else 'N/A (Disconnected)'}"
                        )
                        st.write(f"**Average Clustering:** {props['avg_clustering']:.3f}")
                    with p2:
                        st.write(f"**Connected Components:** {props['num_components']}")
                        st.write(f"**Graph Density:** {props['density']:.3f}")
                        st.write(f"**Is Eulerian:** {'Yes' if props['is_eulerian'] else 'No'}")

    # ---- TAB 3: ADJACENCY MATRIX ----
    with tab3:
        if len(st.session_state.graph.nodes()) == 0:
            st.warning("⚠️ Please generate a graph first in the Graph Visualization tab.")
        else:
            adj_matrix = get_adjacency_matrix(st.session_state.graph)
            nodes = sorted(st.session_state.graph.nodes())

            col1, col2 = st.columns(2, gap="large")
            with col1:
                with st.container(border=True):
                    st.markdown('<h3 class="card-heading">🔢 ADJACENCY MATRIX</h3>', unsafe_allow_html=True)
                    adj_df = pd.DataFrame(adj_matrix, index=nodes, columns=nodes)
                    st.dataframe(adj_df, use_container_width=True)

                    st.markdown("---")
                    st.markdown('<h4 class="card-heading">📊 MATRIX PROPERTIES</h4>', unsafe_allow_html=True)
                    m1, m2 = st.columns(2)
                    with m1:
                        st.write(f"**Shape:** {adj_matrix.shape}")
                        st.write(f"**Total Elements:** {adj_matrix.size}")
                        st.write(f"**Non-zero Elements:** {int(np.count_nonzero(adj_matrix))}")
                    with m2:
                        st.write(f"**Matrix Density:** {np.count_nonzero(adj_matrix) / adj_matrix.size:.3f}")
                        st.write(f"**Symmetric:** {bool(np.array_equal(adj_matrix, adj_matrix.T))}")
                        st.write(f"**Trace:** {int(np.trace(adj_matrix))}")

            with col2:
                with st.container(border=True):
                    st.markdown('<h3 class="card-heading">🎨 MATRIX HEATMAP</h3>', unsafe_allow_html=True)
                    fig = plot_adjacency_heatmap(adj_matrix, nodes)
                    st.pyplot(fig, use_container_width=True)
                    plt.close(fig)


# =========================
# PAGE 3: JAVA ROUTE FINDER
# =========================
def render_java_route_finder_page() -> None:
    st.markdown('<h1 class="section-title">🗺️ JAVA ISLAND ROUTE PLANNER</h1>', unsafe_allow_html=True)
    st.markdown(
        f'<p style="font-family: Poppins, sans-serif; font-size: 1.02rem; color: #5A4B56; margin-bottom: 1.2rem;">'
        f"Plan optimal driving and shortest-path highway routes across <strong>{len(JAVA_CITIES)} cities in Java Island</strong> "
        f"using real-world OSRM road geometry with automatic Dijkstra weighted-graph fallback."
        "</p>",
        unsafe_allow_html=True,
    )

    col1, col2 = st.columns([1, 1.55], gap="large")

    city_list = sorted(JAVA_CITIES.keys())

    with col1:
        with st.container(border=True):
            st.markdown('<h3 class="card-heading">📍 SELECT YOUR ROUTE</h3>', unsafe_allow_html=True)

            start_city = st.selectbox(
                "🚗 Start City:",
                city_list,
                index=city_list.index("Jakarta"),
                key="java_start_city",
            )

            dest_list = [city for city in city_list if city != start_city]
            default_dest_idx = dest_list.index("Surabaya") if "Surabaya" in dest_list else 0
            end_city = st.selectbox(
                "🎯 Destination City:",
                dest_list,
                index=default_dest_idx,
                key="java_end_city",
            )

            st.markdown("#### 🔧 Routing Options")
            use_osrm = st.checkbox(
                "Use OSRM for accurate routing (recommended)",
                value=True,
                key="java_use_osrm",
            )
            show_alternatives = st.checkbox(
                "Show alternative routes",
                value=True,
                key="java_show_alt",
            )

            if st.button("🔍 FIND ROUTES", type="primary", use_container_width=True):
                with st.spinner("Finding optimal routes across Java Island..."):
                    routes, warning = find_all_routes(
                        start_city,
                        end_city,
                        use_osrm=use_osrm,
                        show_alternatives=show_alternatives,
                    )
                    st.session_state.route_warning = warning
                    if routes:
                        st.session_state.available_routes = routes
                        st.session_state.selected_route_idx = 0
                        st.success(f"✅ Found {len(routes)} route option(s)!")
                    else:
                        st.session_state.available_routes = None
                        st.session_state.selected_route_idx = 0
                        st.error("❌ No routes found between the selected cities.")

            if st.session_state.route_warning:
                st.info(f"ℹ️ {st.session_state.route_warning}")

            # Available Routes List
            available_routes = st.session_state.available_routes
            selected_route = None
            if available_routes:
                selected_idx = min(
                    st.session_state.selected_route_idx, len(available_routes) - 1
                )
                selected_route = available_routes[selected_idx]

                st.markdown("---")
                st.markdown('<h4 class="card-heading">🛣️ AVAILABLE ROUTES</h4>', unsafe_allow_html=True)

                for i, route in enumerate(available_routes):
                    is_selected = i == selected_idx
                    hours, mins = format_duration_hm(route["duration"])
                    badge = '<span class="recommended-badge">RECOMMENDED</span>' if i == 0 else ""
                    card_cls = "route-card selected" if is_selected else "route-card"

                    st.markdown(
                        f"""
                        <div class="{card_cls}">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
                                <div>
                                    <div style="font-family:Montserrat,sans-serif; font-weight:700; color:#6C0820; font-size:0.95rem;">
                                        {route['name']}{badge}
                                    </div>
                                    <div style="font-size:0.84rem; color:#382D36; margin-top:4px;">
                                        📍 {' → '.join(route['path'])}
                                    </div>
                                    <div style="font-size:0.75rem; color:#5A86CB; margin-top:4px; font-weight:600;">
                                        Source: {route['source']}
                                    </div>
                                </div>
                                <div style="text-align:right; white-space:nowrap;">
                                    <div style="font-family:Montserrat,sans-serif; font-weight:800; color:#6C0820; font-size:1rem;">
                                        {route['distance']} km
                                    </div>
                                    <div style="font-size:0.82rem; color:#3D5D91; font-weight:600;">
                                        ⏱️ {hours}h {mins}m
                                    </div>
                                </div>
                            </div>
                        </div>
                        """,
                        unsafe_allow_html=True,
                    )

                    if st.button(
                        "✓ Selected Route" if is_selected else "Select This Route",
                        key=f"select_route_{i}",
                        type="primary" if is_selected else "secondary",
                        use_container_width=True,
                    ):
                        st.session_state.selected_route_idx = i
                        st.rerun()

                # Route Details Breakdown
                if selected_route:
                    st.markdown("---")
                    st.markdown('<h4 class="card-heading">📋 ROUTE DETAILS</h4>', unsafe_allow_html=True)
                    hours, mins = format_duration_hm(selected_route["duration"])

                    d1, d2, d3 = st.columns(3)
                    with d1:
                        st.metric("Distance", f"{selected_route['distance']} km")
                    with d2:
                        st.metric("Est. Time", f"{hours}h {mins}m")
                    with d3:
                        st.metric("Stops", len(selected_route["path"]))

                    st.write("**Route Breakdown:**")
                    for idx_stop, city in enumerate(selected_route["path"]):
                        if idx_stop == 0:
                            st.markdown(f"🚩 **START:** {city}")
                        elif idx_stop == len(selected_route["path"]) - 1:
                            st.markdown(f"🏁 **DESTINATION:** {city}")
                        else:
                            st.markdown(f"**{idx_stop}.** Stop {idx_stop}: {city}")

    with col2:
        with st.container(border=True):
            st.markdown('<h3 class="card-heading">🗺️ INTERACTIVE JAVA MAP</h3>', unsafe_allow_html=True)

            available_routes = st.session_state.available_routes
            selected_route = None
            if available_routes:
                selected_idx = min(
                    st.session_state.selected_route_idx, len(available_routes) - 1
                )
                selected_route = available_routes[selected_idx]

            java_center = [-7.35, 110.2]
            m = folium.Map(
                location=java_center,
                zoom_start=7,
                tiles="OpenStreetMap",
            )

            # Draw non-selected alternative routes as dashed Silver Lake Blue lines
            if available_routes and len(available_routes) > 1:
                for i, alt_route in enumerate(available_routes):
                    if selected_route and i == st.session_state.selected_route_idx:
                        continue
                    alt_coords = alt_route.get("coordinates") or [
                        JAVA_CITIES[c] for c in alt_route["path"]
                    ]
                    folium.PolyLine(
                        alt_coords,
                        color=COLORS["silver_blue"],
                        weight=4,
                        opacity=0.6,
                        dash_array="8 6",
                        tooltip=f"{alt_route['name']} ({alt_route['distance']} km)",
                    ).add_to(m)

            # Draw selected main route in Group 2 Burgundy
            if selected_route:
                route_coords = selected_route.get("coordinates") or [
                    JAVA_CITIES[c] for c in selected_route["path"]
                ]
                folium.PolyLine(
                    route_coords,
                    color=COLORS["burgundy"],
                    weight=6,
                    opacity=0.92,
                    popup=folium.Popup(
                        f"<b>{selected_route['name']}</b><br>"
                        f"Distance: {selected_route['distance']} km<br>"
                        f"{' → '.join(selected_route['path'])}",
                        max_width=320,
                    ),
                    tooltip="Click for route details",
                ).add_to(m)

                if len(route_coords) >= 2:
                    lats = [pt[0] for pt in route_coords]
                    lons = [pt[1] for pt in route_coords]
                    m.fit_bounds([[min(lats), min(lons)], [max(lats), max(lons)]], padding=(32, 32))

            # Add all 68 Java city markers
            active_path = selected_route["path"] if selected_route else []
            for city, coord in JAVA_CITIES.items():
                if active_path and city == active_path[0]:
                    icon_color, icon_type = "green", "play"
                    popup_text = f"<b>START: {city}</b>"
                elif active_path and city == active_path[-1]:
                    icon_color, icon_type = "red", "stop"
                    popup_text = f"<b>DESTINATION: {city}</b>"
                elif active_path and city in active_path:
                    icon_color, icon_type = "blue", "info-sign"
                    popup_text = f"<b>{city}</b> (Route Stop)"
                else:
                    icon_color, icon_type = "gray", "info-sign"
                    popup_text = f"<b>{city}</b>"

                folium.Marker(
                    coord,
                    popup=popup_text,
                    tooltip=city,
                    icon=folium.Icon(color=icon_color, icon=icon_type, prefix="fa"),
                ).add_to(m)

            st_folium(
                m,
                use_container_width=True,
                height=580,
                returned_objects=[],
                key="java_route_map",
            )

            st.markdown(
                """
                <div class="map-legend">
                    <strong>Map Legend:</strong><br/>
                    🟢 <span style='color: #15803D; font-weight: 600;'>Start City</span> &nbsp;|&nbsp;
                    🔴 <span style='color: #B91C1C; font-weight: 600;'>Destination</span> &nbsp;|&nbsp;
                    🔵 <span style='color: #2563EB; font-weight: 600;'>Route Stops</span> &nbsp;|&nbsp;
                    ⚫ <span style='color: #4B5563; font-weight: 600;'>Other Cities</span><br/>
                    <strong>Routing Info:</strong>
                    <span style='color: #6C0820; font-weight: 700;'>Solid Burgundy Line</span> = Selected Route &nbsp;·&nbsp;
                    <span style='color: #5A86CB; font-weight: 700;'>Dashed Blue Line</span> = Alternative Route &nbsp;·&nbsp;
                    Click markers or lines for details.
                </div>
                """,
                unsafe_allow_html=True,
            )

            if selected_route:
                if selected_route["source"] == "OSRM":
                    st.success("✅ Using OSRM for accurate road routing")
                else:
                    st.info("ℹ️ Using Dijkstra weighted highway graph for route calculation")


# =========================
# ROUTER
# =========================
if st.session_state.current_page == "Team Profiles":
    render_team_profiles_page()
elif st.session_state.current_page == "Graph Matrix App":
    render_graph_matrix_page()
elif st.session_state.current_page == "Java Route Finder":
    render_java_route_finder_page()

# =========================
# FOOTER
# =========================
st.markdown("---")
st.markdown(
    """
    <div class="app-footer">
        🌐 <strong>GROUP 2 — DISCRETE MATHEMATICS FINAL PROJECT</strong> &nbsp;|&nbsp;
        GRAPH MATRIX ANALYSIS &amp; JAVA ISLAND ROUTE PLANNER &nbsp;|&nbsp;
        BUILT WITH STREAMLIT, NETWORKX &amp; FOLIUM
    </div>
    """,
    unsafe_allow_html=True,
)
