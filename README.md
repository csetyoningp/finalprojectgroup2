# Group 2 — Discrete Mathematics Final Project

An interactive **Python + Streamlit** web application for **Discrete Mathematics** combining **Graph Matrix Analysis** and a **Java Island Route Planner**, styled with **Group 2's Academic Palette** (Burgundy `#6C0820`, Cherry Blossom Pink `#F2AEBC`, Misty Rose `#F2DCDB`, Silver Lake Blue `#5A86CB`, and Lapis Lazuli `#3D5D91`).

---

## Team Members — Group 2

| Member | NIM | Role | Identity Color |
| :--- | :--- | :--- | :--- |
| **Citra Ayu Setyoningputri** | `021202600020` | Project Manager & Discrete Mathematics Lead | Pink (`#F2AEBC`) |
| **Elfiandra Putra Permana** | `021202600044` | Back-End & Graph Algorithms Engineer | Light Blue (`#A9C9F0`) |
| **Rachel Lucia Tabitha Silitonga** | `021202600024` | Visualization, UI/UX & QA Lead | Red (`#C62845`) |

---

## Key Features

### 1. 👥 Team Profiles & Project Overview
- Dedicated member profile cards with circular portrait avatars (automatic loading from `assets/team/` with identity-colored SVG monogram fallback), NIM, role badges, and individual contributions.
- Project Objectives & Technologies Used summary cards.

### 2. 📊 Graph Matrix Application
Organized into three interactive tabs backed by **NetworkX**, **NumPy**, **Pandas**, and **Matplotlib**:
- **🎲 Graph Visualization:** Configure the number of nodes (`2–15`) and edges, generate weighted undirected random graphs on demand, inspect live graph metrics (`|V|`, `|E|`, Density, Connected), and view the high-contrast weighted graph plot.
- **📈 Node Degrees:** Interactive degree distribution bar chart, per-node degree table, summary statistics (`Maximum`, `Minimum`, `Average`, `Total ∑deg`), Handshaking Lemma verification ($\sum \deg(v) = 2|E|$), and structural properties (`Is Connected`, `Diameter`, `Average Clustering`, `Connected Components`, `Graph Density`, `Is Eulerian`).
- **🔢 Adjacency Matrix:** Weighted adjacency matrix table, matrix properties (`Shape`, `Total Elements`, `Non-zero Elements`, `Matrix Density`, `Symmetric`, `Trace`), and an annotated Burgundy-scale heatmap.

### 3. 🗺️ Java Island Route Planner
- Covers **68 cities across Java Island** (Banten, DKI Jakarta, West Java, Central Java, DI Yogyakarta, and East Java).
- Supports **OSRM real road routing** with automatic **Dijkstra weighted highway graph** fallback (100% connected across all 68 cities) and up to 3 alternative route options.
- Interactive **Folium OpenStreetMap** visualization with color-coded markers (Green Start, Red Destination, Blue Route Stops, Gray Other Cities), solid Burgundy selected route polyline, dashed Blue alternative routes, and stop-by-stop route breakdown.

---

## Project Structure

```text
.
├── .streamlit/
│   └── config.toml          # Group 2 Streamlit theme configuration
├── assets/
│   └── team/                # Optional team portraits (citra.jpg, elfiandra.jpg, rachel.jpg)
├── docs/
│   └── screenshots/         # Live captured application screenshots
├── tests/
│   └── test_app_logic.py    # Unit tests for graph math & Java routing
├── utils/
│   ├── graph_utils.py       # Random graph generator, degrees, matrices & Matplotlib plots
│   ├── java_routing.py      # 68 Java cities, connected highway graph, OSRM & Dijkstra
│   └── styles.py            # Group 2 CSS design system, palette & team metadata
├── requirements.txt         # Python dependencies for local & Streamlit Cloud
└── streamlit_app.py         # Main Streamlit application entrypoint
```

---

## Running Locally

```bash
# 1. Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Launch the Streamlit application
streamlit run streamlit_app.py
```

## Running Automated Tests

```bash
.venv/bin/python -m unittest discover -s tests -v
```

---

## Adding Team Portrait Photos

Place square portrait photos inside `assets/team/`:
- `assets/team/citra.jpg`
- `assets/team/elfiandra.jpg`
- `assets/team/rachel.jpg`

Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`. If a file is absent, an identity-colored circular monogram avatar renders automatically.

---

## Deploying to Streamlit Community Cloud

1. Push this repository to GitHub.
2. Go to [share.streamlit.io](https://share.streamlit.io/) and select **New app**.
3. Set **Main file path** to `streamlit_app.py`.
4. Streamlit Cloud automatically installs `requirements.txt` and applies `.streamlit/config.toml`.
