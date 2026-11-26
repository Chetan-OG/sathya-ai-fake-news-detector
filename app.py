"""
Streamlit Web Application for NLP Fake News Detection.

Features:
- Real-time News Verification with Calibrated Confidence
- Built-in Curated Test Samples for One-Click Demonstrations
- Comparative Evaluation Dashboard for 5 Machine Learning Algorithms
- NLP Feature & Token Preprocessing Visualizer
- Academic Viva Preparation Guide & Project Architecture Notes
"""

import os
import sys
import json
import streamlit as st
import pandas as pd

# Add src to system path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.append(CURRENT_DIR)

from src.predict import FakeNewsDetector
from src.preprocess import clean_text
from src.train import train_and_evaluate

# Page configuration
st.set_page_config(
    page_title="NLP Fake News Detector",
    page_icon="📰",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for polished academic UI
st.markdown("""
<style>
    .main-title {
        font-size: 2.3rem;
        font-weight: 700;
        color: #1E293B;
        margin-bottom: 0.2rem;
    }
    .subtitle {
        font-size: 1.05rem;
        color: #64748B;
        margin-bottom: 1.5rem;
    }
    .metric-card {
        background-color: #F8FAFC;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 16px;
        margin-bottom: 12px;
    }
    .real-badge {
        background-color: #DCFCE7;
        color: #166534;
        padding: 8px 16px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 1.25rem;
        display: inline-block;
        border: 1px solid #86EFAC;
    }
    .fake-badge {
        background-color: #FEE2E2;
        color: #991B1B;
        padding: 8px 16px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 1.25rem;
        display: inline-block;
        border: 1px solid #FCA5A5;
    }
    .keyword-chip {
        display: inline-block;
        background-color: #EDE9FE;
        color: #5B21B6;
        padding: 4px 10px;
        border-radius: 16px;
        margin: 4px;
        font-size: 0.85rem;
        font-weight: 600;
    }
</style>
""", unsafe_allow_html=True)


# Preset test samples for live testing during viva / demo
DEMO_SAMPLES = {
    "Select a pre-loaded sample...": {
        "title": "",
        "author": "",
        "text": ""
    },
    "[REAL] NASA James Webb Telescope Water Discovery": {
        "title": "NASA James Webb Telescope Discovers Atmospheric Water on Exoplanet",
        "author": "Dr. Sarah Jenkins",
        "text": "Astronomers utilizing the James Webb Space Telescope have detected clear chemical signatures of water vapor in the atmosphere of an exoplanet orbiting a sun-like star roughly 700 light-years away. The spectroscopic data collected confirms the presence of clouds, haze, and carbon dioxide, marking a significant milestone in exoplanetary characterization."
    },
    "[REAL] Federal Reserve Keeps Interest Rates Steady": {
        "title": "Federal Reserve Keeps Benchmark Interest Rates Steady Amid Inflation Slowdown",
        "author": "Michael Roberts",
        "text": "The Federal Reserve announced on Wednesday that it will maintain the federal funds interest rate at its current target range following a two-day policy meeting. Chairman Jerome Powell stated that recent economic indicators suggest inflation has cooled gradually, while job gains remain resilient."
    },
    "[FAKE] Secret Government Nanobots in Tap Water": {
        "title": "BREAKING: Secret Government Nanobots Found in Tap Water Across All Major Cities",
        "author": "FreedomWarrior88",
        "text": "A leaked memo from an anonymous whistleblower alleges that micro-surveillance nanobots have been covertly injected into public municipal water reservoirs worldwide. According to unverified claims, these microscopic machines are activated by radio towers to monitor citizens thoughts and biological vitals."
    },
    "[FAKE] Miracle Lemon Peel Cancer Remedy": {
        "title": "MIRACLE CURE: Eating Lemon Peels with Baking Soda Cures Stage 4 Cancer in 48 Hours",
        "author": "HealthTruthExposed",
        "text": "Doctors hate this simple trick! An ancient Himalayan remedy combining raw lemon peels, baking soda, and morning sunlight has been proven to eradicate 100% of cancer cells within 48 hours. Mainstream pharmaceutical companies have spent billions covering up this secret so they can continue profiting off chemotherapy."
    }
}


def load_metrics():
    metrics_path = os.path.join(CURRENT_DIR, "models", "comparison_metrics.json")
    if os.path.exists(metrics_path):
        try:
            with open(metrics_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return None
    return None


# Sidebar
with st.sidebar:
    st.image("https://cdn-icons-png.flaticon.com/512/3208/3208799.png", width=70)
    st.title("NLP Project Controls")
    st.caption("Machine Learning based Fake News Detection")

    detector = FakeNewsDetector()

    if detector.is_ready():
        st.success("🟢 Model Loaded & Ready")
    else:
        st.warning("⚠️ Model Artifacts Not Found")
        st.info("Train the model using the sample dataset to initialize.")
        if st.button("🚀 Train Model Now (One-Click)", type="primary"):
            with st.spinner("Training models and extracting TF-IDF features..."):
                data_path = os.path.join(CURRENT_DIR, "data", "sample_news.csv")
                output_dir = os.path.join(CURRENT_DIR, "models")
                train_and_evaluate(data_path, output_dir=output_dir)
                st.rerun()

    st.markdown("---")
    st.markdown("### 📋 Tech Stack")
    st.markdown("""
    - **Language:** Python 3.x
    - **Feature Extraction:** TF-IDF (1-2 N-Grams)
    - **Preprocessing:** NLTK Porter Stemmer
    - **Algorithms:** Passive Aggressive, Logistic Regression, Naive Bayes, Linear SVC, Random Forest
    - **UI Framework:** Streamlit
    """)

    st.markdown("---")
    st.caption("Mini Project Submission | NLP & Machine Learning")


# Header
st.markdown('<div class="main-title">📰 NLP-Based Fake News Detection System</div>', unsafe_allow_html=True)
st.markdown('<div class="subtitle">An automated machine learning pipeline to classify news credibility using natural language processing and statistical text representations.</div>', unsafe_allow_html=True)

# Main Navigation Tabs
tab_detector, tab_metrics, tab_docs = st.tabs([
    "🔍 Real-time Article Verifier",
    "📊 Model Performance & Benchmarking",
    "📚 Project Architecture & Viva Q&A"
])

# ==============================================================================
# TAB 1: ARTICLE DETECTOR
# ==============================================================================
with tab_detector:
    col_input, col_result = st.columns([1.1, 0.9], gap="large")

    with col_input:
        st.markdown("### ✍️ Article Input")

        selected_sample = st.selectbox("📂 Load a pre-configured sample article:", list(DEMO_SAMPLES.keys()))
        preset = DEMO_SAMPLES[selected_sample]

        title_input = st.text_input("News Headline / Title:", value=preset["title"], placeholder="e.g. Breaking: New breakthrough in...")
        author_input = st.text_input("Author / Source (Optional):", value=preset["author"], placeholder="e.g. Associated Press or Blog Name")
        text_input = st.text_area("Article Body Text:", value=preset["text"], height=190, placeholder="Paste the full news article content here...")

        analyze_clicked = st.button("🔎 Analyze News Authenticity", type="primary", use_container_width=True)

    with col_result:
        st.markdown("### 🎯 Classification Result")

        if analyze_clicked or (preset["title"] and not analyze_clicked):
            if not detector.is_ready():
                st.error("Please click 'Train Model Now' in the sidebar first to generate the model artifacts.")
            elif not title_input.strip() and not text_input.strip():
                st.warning("Please enter a title or news text to analyze.")
            else:
                with st.spinner("Processing text and calculating probability..."):
                    result = detector.predict(title=title_input, text=text_input, author=author_input)

                # Prediction badge
                if result["label"] == "REAL":
                    st.markdown('<div class="real-badge">✅ VERIFIED REAL NEWS</div>', unsafe_allow_html=True)
                    st.caption("Content matches verified journalistic and scientific linguistic patterns.")
                else:
                    st.markdown('<div class="fake-badge">⚠️ DETECTED AS FAKE / UNVERIFIED</div>', unsafe_allow_html=True)
                    st.caption("Content displays lexical characteristics common in misleading or sensational claims.")

                st.markdown("#### Confidence Breakdown")
                col_c1, col_c2 = st.columns(2)
                col_c1.metric("Real Probability", f"{result['prob_real']*100:.1f}%")
                col_c2.metric("Fake Probability", f"{result['prob_fake']*100:.1f}%")

                st.progress(result["prob_real"], text=f"Real Probability: {result['prob_real']*100:.1f}%")

                # Salient Keywords
                st.markdown("#### 🔑 Salient Informative Terms (TF-IDF)")
                if result["top_keywords"]:
                    chips_html = "".join([f'<span class="keyword-chip">{k["word"]} ({k["weight"]})</span>' for k in result["top_keywords"]])
                    st.markdown(chips_html, unsafe_allow_html=True)
                else:
                    st.caption("No strong vocabulary overlaps detected.")

                # NLP Processing View
                with st.expander("🛠️ View Cleaned & Stemmed NLP Tokens"):
                    st.code(result["cleaned_text"] if result["cleaned_text"] else "(Empty)")
        else:
            st.info("👈 Enter news details or select a demo sample from the left panel and click **Analyze News Authenticity**.")


# ==============================================================================
# TAB 2: MODEL BENCHMARKING
# ==============================================================================
with tab_metrics:
    st.markdown("### 📈 Multi-Model Comparative Evaluation")
    st.write("Comparison of classification models trained on the news corpus using TF-IDF feature representations.")

    metrics_data = load_metrics()

    if metrics_data and "all_models" in metrics_data:
        models_dict = metrics_data["all_models"]
        table_rows = []
        for name, m in models_dict.items():
            table_rows.append({
                "Algorithm": name,
                "Accuracy": f"{m['accuracy']*100:.2f}%",
                "Precision": f"{m['precision']*100:.2f}%",
                "Recall": f"{m['recall']*100:.2f}%",
                "F1-Score": f"{m['f1_score']*100:.2f}%"
            })

        df_metrics = pd.DataFrame(table_rows)
        st.dataframe(df_metrics, use_container_width=True, hide_index=True)

        st.markdown(f"**Selected Deployment Model:** `{metrics_data.get('best_model_name', 'Passive Aggressive Classifier')}`")

        # Visual bar chart of accuracies
        chart_data = pd.DataFrame({
            "Algorithm": [m["Algorithm"] for m in table_rows],
            "Accuracy": [float(m["Accuracy"].replace("%", "")) for m in table_rows]
        }).set_index("Algorithm")

        st.markdown("#### Accuracy Comparison Across Algorithms")
        st.bar_chart(chart_data)

    else:
        st.info("Metrics not yet generated. Click **Train Model Now** in the sidebar to run model benchmarking.")


# ==============================================================================
# TAB 3: PROJECT ARCHITECTURE & VIVA PREPARATION
# ==============================================================================
with tab_docs:
    st.markdown("### 🎓 Project Architecture & Examiner Viva Cheat-Sheet")

    with st.expander("🏗️ 1. Complete NLP Pipeline Architecture", expanded=True):
        st.markdown("""
        1. **Data Ingestion:** Title, author, and article body are merged. Title words are given weighted importance.
        2. **Noise Removal:** Regular expressions strip HTML markup, URLs, social handles, and numeric symbols.
        3. **Case Normalization & Tokenization:** Lowercasing and whitespace splitting.
        4. **Stopwords Elimination:** Common grammatical function words ('the', 'in', 'and') are filtered out.
        5. **Stemming:** Porter Stemmer reduces word variants to root lemmas (e.g., 'revealing', 'revealed' -> 'reveal').
        6. **Vectorization:** TF-IDF (Term Frequency-Inverse Document Frequency) generates sparse n-gram feature vectors.
        7. **Classification:** Trained supervised classifiers infer probability and decision boundary.
        """)

    with st.expander("❓ 2. Top Viva / Oral Examination Questions & Answers", expanded=True):
        st.markdown("""
        **Q1: Why is Passive Aggressive Classifier specifically suited for Fake News detection?**
        > *Answer:* Passive Aggressive is an online learning algorithm ideal for large-scale, high-dimensional streaming text. It stays **passive** if an instance is correctly classified with sufficient margin, and **aggressive** (updates weights) upon misclassification. It handles sparse TF-IDF vectors very efficiently.

        **Q2: What is the difference between Bag-of-Words (CountVectorizer) and TF-IDF?**
        > *Answer:* CountVectorizer only counts raw frequency. High-frequency common words across all documents get inflated weights. **TF-IDF** penalizes words that appear everywhere across the corpus, highlighting domain-specific terms that truly discriminate real from fake articles.

        **Q3: Why is F1-Score preferable over Accuracy in fake news datasets?**
        > *Answer:* Real-world fake news datasets are often imbalanced. Accuracy can be deceiving (e.g. predicting everything as real in a 95% real corpus yields 95% accuracy). F1-Score balances precision (minimizing false alarms) and recall (catching fake news).

        **Q4: How would you expand this project for production deployment?**
        > *Answer:* Integrating transformer models (BERT / RoBERTa), multimodal verification (checking accompanying images via CLIP), fact-checking API integration (Google Fact Check Tools), and source domain reputation scoring.
        """)

    with st.expander("💾 3. How to Plug In Larger Datasets (Kaggle / WELFake)"):
        st.markdown("""
        To train on Kaggle's 20,800 article dataset:
        1. Download `train.csv` from Kaggle's Fake News competition or WELFake.
        2. Place the file inside the `data/` directory.
        3. Run in terminal:
        ```bash
        python src/train.py --data data/train.csv --max_features 10000
        ```
        4. Rerun `streamlit run app.py` to inspect the updated model metrics!
        """)
