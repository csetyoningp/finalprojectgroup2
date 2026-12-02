"""
Group 2 — Discrete Mathematics
Graph Neural Network — Interactive Learning Platform
Streamlit Community Cloud Entrypoint
"""

from pathlib import Path
import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="Group 2 — Graph Neural Network Learning Platform",
    page_icon="🧠",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Full-viewport academic presentation shell inside Streamlit
st.markdown(
    """
    <style>
      #MainMenu, header[data-testid="stHeader"], footer, div[data-testid="stToolbar"] {
        display: none !important;
      }
      .stApp, .main, .block-container {
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100% !important;
        background: #FDF9F9 !important;
      }
      section.main > div {
        padding: 0 !important;
      }
      iframe[title="streamlit_components_v1.html"],
      div[data-testid="stElementContainer"] iframe {
        display: block !important;
        width: 100vw !important;
        height: 100vh !important;
        border: none !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)

BUNDLE_PATH = Path(__file__).parent / "streamlit_dist" / "index.html"

if not BUNDLE_PATH.exists():
    st.error(
        "Built bundle `streamlit_dist/index.html` not found. "
        "Run `npm run build:streamlit` to generate it before deploying."
    )
    st.stop()

html_content = BUNDLE_PATH.read_text(encoding="utf-8")
components.html(html_content, height=1000, scrolling=True)
