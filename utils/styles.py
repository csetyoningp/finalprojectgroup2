"""Group 2 Academic Visual Design System, Custom CSS, and Team Metadata."""

from __future__ import annotations

import base64
from pathlib import Path
from typing import Any

# Group 2 Discrete Mathematics Palette
COLORS = {
    "burgundy": "#6C0820",
    "burgundy_dark": "#4E0517",
    "pink": "#F2AEBC",
    "misty_rose": "#F2DCDB",
    "bg_soft": "#FDF9F9",
    "silver_blue": "#5A86CB",
    "lapis_blue": "#3D5D91",
    "text_dark": "#1F1720",
    "text_muted": "#5A4B56",
    "white": "#FFFFFF",
}

TEAM_MEMBERS: list[dict[str, Any]] = [
    {
        "id": "citra",
        "name": "CITRA AYU SETYONINGPUTRI",
        "short_name": "Citra Ayu S.",
        "nim": "021202600020",
        "role": "⚙️ Project Manager & Discrete Mathematics Lead",
        "accent_hex": "#F2AEBC",
        "accent_border": "#6C0820",
        "text_on_accent": "#6C0820",
        "initials": "CA",
        "contributions": [
            "Led Group 2 by coordinating tasks, milestones, and academic deliverables.",
            "Designed the discrete mathematics graph theory specifications and matrix analysis.",
            "Validated node degree calculations, Handshaking Lemma, and adjacency matrix properties.",
            "Managed GitHub version control, repository structure, and Streamlit Cloud deployment.",
            "Ensured final documentation and web platform met all Discrete Mathematics standards.",
        ],
    },
    {
        "id": "elfiandra",
        "name": "ELFIANDRA PUTRA PERMANA",
        "short_name": "Elfiandra Putra P.",
        "nim": "021202600044",
        "role": "💻 Back-End & Graph Algorithms Engineer",
        "accent_hex": "#A9C9F0",
        "accent_border": "#3D5D91",
        "text_on_accent": "#1E3A63",
        "initials": "EP",
        "contributions": [
            "Developed the core Python & NetworkX graph generation and matrix computation engine.",
            "Built the 68-city Java Island highway graph and Dijkstra shortest-path routing logic.",
            "Integrated live OSRM road-routing API with resilient multi-route fallback algorithms.",
            "Implemented automated mathematical verification tests for graph and route accuracy.",
            "Optimized overall performance, caching, and stability of the Streamlit application.",
        ],
    },
    {
        "id": "rachel",
        "name": "RACHEL LUCIA TABITHA SILITONGA",
        "short_name": "Rachel Lucia T. S.",
        "nim": "021202600024",
        "role": "🎨 Visualization, UI/UX & QA Lead",
        "accent_hex": "#C62845",
        "accent_border": "#6C0820",
        "text_on_accent": "#FFFFFF",
        "initials": "RL",
        "contributions": [
            "Crafted Group 2's Burgundy, Pink, Misty Rose & Blue academic design system.",
            "Designed interactive Matplotlib graph plots, degree charts, and matrix heatmaps.",
            "Built the interactive Folium OpenStreetMap interface with color-coded Java route markers.",
            "Conducted end-to-end QA testing across all pages to ensure zero UI or runtime errors.",
            "Polished responsive layout, typography, and visual clarity for live presentation.",
        ],
    },
]

_TEAM_ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets" / "team"
_IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp")
_MIME_TYPES = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


def get_member_avatar_data_uri(member: dict[str, Any]) -> str:
    """Return a base64 data URI for the member's photo, or a styled SVG monogram fallback."""
    member_id = member["id"]
    for ext in _IMAGE_EXTS:
        candidate = _TEAM_ASSETS_DIR / f"{member_id}{ext}"
        if candidate.is_file():
            encoded = base64.b64encode(candidate.read_bytes()).decode("ascii")
            mime = _MIME_TYPES[ext]
            return f"data:{mime};base64,{encoded}"

    # Fallback: crisp academic circular SVG monogram with member's exact identity accent
    bg = member["accent_hex"]
    fg = member["text_on_accent"]
    initials = member["initials"]
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
      <defs>
        <linearGradient id="g_{member_id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="{bg}" stop-opacity="1"/>
          <stop offset="100%" stop-color="{bg}" stop-opacity="0.82"/>
        </linearGradient>
      </defs>
      <circle cx="110" cy="110" r="108" fill="url(#g_{member_id})"/>
      <circle cx="110" cy="110" r="96" fill="none" stroke="{fg}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="6 5"/>
      <text x="110" y="126" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="66" font-weight="800" fill="{fg}" letter-spacing="2">{initials}</text>
    </svg>"""
    encoded_svg = base64.b64encode(svg.encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{encoded_svg}"


def get_custom_css() -> str:
    """Return the complete custom CSS for Group 2's Discrete Mathematics Streamlit app."""
    return """
<style>
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Poppins:wght@300;400;500;600&display=swap');

    /* Main Application Shell */
    .stApp {
        background-color: #FDF9F9;
        color: #1F1720;
        font-family: 'Poppins', sans-serif;
    }

    /* Typography */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 700 !important;
        color: #1F1720 !important;
    }

    .main-title {
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 800 !important;
        font-size: 2.65rem !important;
        color: #FFFFFF !important;
        text-align: center;
        margin: 0 0 0.45rem 0 !important;
        letter-spacing: 0.03em;
    }

    .main-subtitle {
        font-family: 'Poppins', sans-serif !important;
        font-weight: 400 !important;
        font-size: 1.08rem !important;
        color: #F2DCDB !important;
        text-align: center;
        margin: 0 !important;
    }

    .section-title {
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 800 !important;
        font-size: 1.95rem !important;
        color: #6C0820 !important;
        border-bottom: 3px solid #6C0820;
        padding-bottom: 0.5rem;
        margin-bottom: 1.2rem !important;
    }

    .card-heading {
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 700 !important;
        font-size: 1.15rem !important;
        color: #6C0820 !important;
        margin: 0 0 0.75rem 0 !important;
    }

    /* Sidebar Styling (modern stable Streamlit selectors) */
    section[data-testid="stSidebar"] {
        background: linear-gradient(180deg, #F2DCDB 0%, #FAF0F0 100%) !important;
        border-right: 1px solid rgba(108, 8, 32, 0.14);
    }

    section[data-testid="stSidebar"] .stMarkdown,
    section[data-testid="stSidebar"] p,
    section[data-testid="stSidebar"] li {
        color: #1F1720;
    }

    /* Hero Header Banner */
    .main-header {
        background: linear-gradient(135deg, #6C0820 0%, #8E1535 55%, #3D5D91 100%);
        padding: 36px 28px;
        border-radius: 20px;
        margin-bottom: 28px;
        text-align: center;
        color: #FFFFFF;
        box-shadow: 0 10px 28px rgba(108, 8, 32, 0.24);
    }

    .group-pill {
        display: inline-block;
        background: rgba(242, 174, 188, 0.22);
        border: 1px solid rgba(242, 174, 188, 0.55);
        color: #FFFFFF;
        font-family: 'Montserrat', sans-serif;
        font-size: 0.76rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        padding: 5px 16px;
        border-radius: 999px;
        margin-bottom: 12px;
    }

    /* Team Profile Cards */
    .profile-card {
        background: #FFFFFF;
        padding: 26px 22px;
        border-radius: 20px;
        margin: 8px 0 16px 0;
        box-shadow: 0 8px 24px rgba(108, 8, 32, 0.08);
        border: 2px solid #F2DCDB;
        text-align: center;
        transition: transform 0.25s ease, box-shadow 0.25s ease;
        min-height: 585px;
        display: flex;
        flex-direction: column;
    }

    .profile-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 14px 32px rgba(108, 8, 32, 0.14);
        border-color: #F2AEBC;
    }

    .profile-photo-wrap {
        display: flex;
        justify-content: center;
        margin-bottom: 16px;
    }

    .profile-photo {
        width: 164px !important;
        height: 164px !important;
        min-width: 164px !important;
        min-height: 164px !important;
        border-radius: 50% !important;
        object-fit: cover !important;
        object-position: center 15% !important;
        display: block;
        box-shadow: 0 8px 20px rgba(108, 8, 32, 0.18);
    }

    .member-name {
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 800 !important;
        font-size: 1.08rem !important;
        color: #6C0820 !important;
        margin: 0 0 6px 0 !important;
        line-height: 1.35;
    }

    .member-nim {
        font-family: 'Poppins', sans-serif;
        font-weight: 600;
        font-size: 0.9rem;
        color: #3D5D91;
        margin: 0 0 12px 0;
    }

    .role-badge {
        display: inline-block;
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 700;
        margin: 0 auto 14px auto;
        font-family: 'Montserrat', sans-serif;
        line-height: 1.35;
    }

    .contribution-list {
        text-align: left;
        margin-top: 8px;
        padding-top: 12px;
        border-top: 1px dashed #F2DCDB;
        font-size: 0.88rem;
        color: #382D36;
        flex: 1;
    }

    .contribution-list strong {
        color: #6C0820;
        font-family: 'Montserrat', sans-serif;
        font-size: 0.86rem;
    }

    .contribution-list ul {
        padding-left: 18px;
        margin: 8px 0 0 0;
    }

    .contribution-list li {
        margin-bottom: 8px;
        line-height: 1.5;
    }

    /* Overview Cards */
    .overview-card {
        background: #FFFFFF;
        padding: 24px 26px;
        border-radius: 16px;
        box-shadow: 0 6px 18px rgba(108, 8, 32, 0.07);
        border: 1.5px solid #F2DCDB;
        border-left: 5px solid #6C0820;
        height: 100%;
    }

    .overview-card h3 {
        color: #6C0820 !important;
        font-size: 1.2rem !important;
        margin-top: 0 !important;
        margin-bottom: 12px !important;
    }

    .overview-card ul {
        padding-left: 20px;
        margin: 0;
        color: #352A33;
        font-size: 0.94rem;
    }

    .overview-card li {
        margin-bottom: 8px;
        line-height: 1.55;
    }

    /* Styled Bordered Containers (replaces broken split-div wrappers) */
    div[data-testid="stVerticalBlockBorderWrapper"] {
        background: #FFFFFF !important;
        border: 1.5px solid #F2DCDB !important;
        border-radius: 16px !important;
        padding: 18px 20px !important;
        box-shadow: 0 6px 18px rgba(108, 8, 32, 0.06) !important;
    }

    /* Primary & Secondary Buttons */
    .stButton > button {
        border-radius: 10px !important;
        padding: 0.65rem 1.15rem !important;
        font-weight: 700 !important;
        font-family: 'Montserrat', sans-serif !important;
        transition: all 0.22s ease !important;
        font-size: 0.9rem !important;
    }

    .stButton > button[kind="primary"] {
        background: linear-gradient(135deg, #6C0820, #8E1535) !important;
        color: #FFFFFF !important;
        border: none !important;
        box-shadow: 0 5px 14px rgba(108, 8, 32, 0.25) !important;
    }

    .stButton > button[kind="primary"] p,
    .stButton > button[kind="primary"] span {
        color: #FFFFFF !important;
    }

    .stButton > button[kind="primary"]:hover {
        background: linear-gradient(135deg, #4E0517, #6C0820) !important;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(108, 8, 32, 0.34) !important;
    }

    .stButton > button[kind="secondary"] {
        background: #FFFFFF !important;
        color: #6C0820 !important;
        border: 1.5px solid rgba(108, 8, 32, 0.25) !important;
    }

    .stButton > button[kind="secondary"]:hover {
        background: #F2DCDB !important;
        border-color: #6C0820 !important;
        color: #4E0517 !important;
        transform: translateY(-1px);
    }

    /* Tabs Styling */
    button[data-baseweb="tab"] {
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 700 !important;
        color: #3D5D91 !important;
        font-size: 0.92rem !important;
        padding: 10px 18px !important;
    }

    button[data-baseweb="tab"][aria-selected="true"] {
        color: #6C0820 !important;
    }

    div[data-baseweb="tab-highlight"] {
        background-color: #6C0820 !important;
        height: 3px !important;
    }

    /* Metrics Styling */
    div[data-testid="stMetric"] {
        background: #FDF9F9;
        border: 1px solid #F2DCDB;
        border-radius: 12px;
        padding: 10px 14px;
    }

    div[data-testid="stMetricLabel"] {
        color: #3D5D91 !important;
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 600 !important;
    }

    div[data-testid="stMetricValue"] {
        color: #6C0820 !important;
        font-family: 'Montserrat', sans-serif !important;
        font-weight: 800 !important;
    }

    /* Route Option Cards */
    .route-card {
        background: #FFFFFF;
        padding: 16px 18px;
        border-radius: 12px;
        margin: 10px 0 8px 0;
        border: 2px solid #F2DCDB;
        position: relative;
        transition: all 0.2s ease;
    }

    .route-card.selected {
        border-color: #6C0820;
        background: #FDF4F6;
        box-shadow: 0 5px 14px rgba(108, 8, 32, 0.12);
    }

    .recommended-badge {
        display: inline-block;
        background: #6C0820;
        color: #FFFFFF;
        padding: 2px 10px;
        border-radius: 999px;
        font-size: 0.68rem;
        font-weight: 700;
        font-family: 'Montserrat', sans-serif;
        letter-spacing: 0.05em;
        margin-left: 6px;
        vertical-align: middle;
    }

    .map-legend {
        background: #FAF1F1;
        border: 1px solid #F2DCDB;
        padding: 14px 16px;
        border-radius: 12px;
        margin-top: 12px;
        font-size: 0.88rem;
        color: #2E232B;
        line-height: 1.65;
    }

    .sidebar-team-box {
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(108, 8, 32, 0.14);
        border-radius: 12px;
        padding: 12px 14px;
        font-size: 0.84rem;
        line-height: 1.65;
    }

    .app-footer {
        text-align: center;
        color: #5A4B56;
        padding: 22px 12px 10px 12px;
        font-family: 'Poppins', sans-serif;
        font-size: 0.85rem;
    }
</style>
"""
