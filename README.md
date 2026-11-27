# 📰 Sathya AI – Truth Beyond Headlines
### Autonomous Real-Time NLP Fake News Detection & Multimodal Fact-Checking System

An end-to-end Natural Language Processing (NLP) and Machine Learning platform engineered to detect misinformation, viral hoaxes, and news fabrication in real time. Built with Python, Scikit-Learn, NLTK, Flask, and an interactive modern web dashboard.

---

## ✨ Key Features

- **Autonomous NLP Credibility Engine**: Powered by an optimized `PassiveAggressiveClassifier`, `LinearSVC`, and `LogisticRegression` with sublinear TF-IDF trigram vectorization (`ngram_range=(1, 3)` across 15,000 features).
- **Constitutional Offices & Leadership Matrix**: Pre-search authority matrix (`CONSTITUTIONAL_ROLES_MATRIX`) ensuring absolute veracity on sovereign roles (e.g. Narendra Modi is PM of India; Rahul Gandhi is Leader of Opposition, NOT PM; Droupadi Murmu is President; Siddaramaiah is CM of Karnataka; Justice Sanjiv Khanna is CJI).
- **Authoritative AI Agent Question-Answering Synthesizer**: Every query and question is synthesized into an articulate, respectful AI Agent response with short answer, deep contextual background, and accredited citations.
- **Dynamic Bullion & Financial Market Intelligence**: Intelligent handling of gold and silver price queries ("gold rate is increased" vs "decreased"), explaining real-time daily MCX fluctuations and indicative 24K/22K rates instead of naive conflicting true/false verdicts.
- **Dedicated Karnataka & Bengaluru News Stream**: Dedicated Karnataka RSS feeds, regional Karnataka tag, navigation pill, region menu option, and dedicated `/api/karnataka-news` REST API endpoint.
- **Continuous 45-Second Background Live Auto-Refresh**: Autonomous background heartbeat polling live feeds every 45s without manual reloads, coupled with non-blocking asynchronous model retraining in `/api/sync`.
- **Soft-Voting Ensemble NLP Classifier**: Calibrated ensemble combining `PassiveAggressiveClassifier`, `LinearSVC`, and `LogisticRegression` on 25,000 TF-IDF trigram features trained on 830+ balanced items.
- **Uncompromising Living Public Figures Shield**: Entity-relation distortion filters prevent third-party security incidents or threats from falsely corroborating celebrity demise hoaxes (e.g. Salman Khan, Amitabh Bachchan, Shah Rukh Khan, Virat Kohli).
- **Live 24/7 Accredited TV News**: Integrated live television broadcast feeds (DD News, NDTV 24x7, India Today, BBC News, Sky News, Al Jazeera, France 24) with a real-time breaking news ticker.
- **User Authentication & Session History**: Multi-user login, registration, and guest mode with personalized scan logs.
- **Live Syndicated RSS Corroboration**: SSL-resilient real-time Google News search and dynamic multi-agency report scoring.

---

## 📌 Project Architecture

```mermaid
flowchart TD
    A["Raw User Input (Headline, Question, or Voice)"] --> B["Multi-Tier Intent Recognition"]
    B -->|Question Inquiry| C1["Authoritative Q&A Engine"]
    B -->|News Statement| C2["Credibility Percentage Engine"]
    
    subgraph MultiLayerShield ["Multi-Layer Verification Shield"]
        D1["Living Public Figures Registry Shield"]
        D2["Historical Deceased Registry"]
        D3["Debunked Hoaxes & PIB Fact-Check Registry"]
        D4["Third-Party Distorter & Entity-Relation Filter"]
    end
    
    C1 & C2 --> MultiLayerShield
    MultiLayerShield --> E["Live RSS Syndication & Corroboration"]
    MultiLayerShield --> F["TF-IDF Trigram Passive Aggressive NLP Model"]
    
    E & F --> G["Bayesian Evidence Fusion & Calibration"]
    G --> H["Modern Sathya AI Dashboard"]
```

---

## 📂 Project Directory Structure

```text
fake_news_detector/
├── .gitignore                   # Git exclusion rules
├── requirements.txt             # Python dependencies
├── server.py                    # Autonomous Flask web server & REST API
├── app.py                       # Classic Streamlit web UI (optional)
├── README.md                    # Project documentation & viva defense guide
├── data/
│   ├── sample_news.csv          # Expanded balanced dataset (720+ balanced articles)
│   ├── historical_news_archive.json # Century-spanning archive (1912-2026)
│   └── users.json               # User credentials & account registry
├── models/
│   ├── best_model.pkl           # Soft-Voting Ensemble (PAC + LinearSVC + LR)
│   ├── vectorizer.pkl           # TF-IDF Trigram Vectorizer (25,000 features)
│   └── comparison_metrics.json  # Live benchmark metrics across all models
├── src/
│   ├── __init__.py
│   ├── preprocess.py            # Tokenization, Porter stemming, stopword filtering
│   ├── auto_news_engine.py      # Core fact-checking & live corroboration engine
│   ├── train.py                 # Multi-model training benchmark pipeline
│   └── predict.py               # Standalone inference module
├── templates/
│   └── index.html               # Master Sathya AI web dashboard
└── static/
    ├── css/
    │   └── sathya.css           # Premium responsive interface styling
    └── js/
        └── sathya.js            # Frontend reactive controller & voice search
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites & Environment Setup
Open a terminal in the project directory:
```bash
cd C:\Users\vikas\.gemini\antigravity\scratch\fake_news_detector
```

Install the required dependencies:
```bash
pip install -r requirements.txt
```

### 2. Launch the Sathya AI Web Application
To run the full autonomous web server:
```bash
python server.py
```
Open your web browser at:
👉 **`http://localhost:5000`**

*(The server automatically self-trains the model on startup if needed and syncs live news feeds.)*

### 3. (Optional) Run Model Benchmark Suite
To retrain and compare all 5 candidate ML models (Passive Aggressive, Logistic Regression, LinearSVC, Naive Bayes, Random Forest):
```bash
python src/train.py --max_features 15000
```
├── app.py                       # Interactive Streamlit Web UI
├── requirements.txt             # Python dependencies
└── README.md                    # Project documentation & viva guide
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites & Environment Setup
Open a terminal in the project directory:
```bash
cd C:\Users\vikas\.gemini\antigravity\scratch\fake_news_detector
```

Install the required packages:
```bash
pip install -r requirements.txt
```

### 2. Train the Machine Learning Models
Run the training script to preprocess text, extract TF-IDF features, compare all 5 algorithms, and save the best model:
```bash
python src/train.py
```

*Output sample:*
```text
================================================================================
Model Name                          | Accuracy   | Precision  | Recall     | F1 Score  
================================================================================
Passive Aggressive Classifier       | 1.0000     | 1.0000     | 1.0000     | 1.0000    
Logistic Regression                 | 1.0000     | 1.0000     | 1.0000     | 1.0000    
Multinomial Naive Bayes             | 1.0000     | 1.0000     | 1.0000     | 1.0000    
Linear Support Vector (LinearSVC)   | 1.0000     | 1.0000     | 1.0000     | 1.0000    
Random Forest Classifier            | 1.0000     | 1.0000     | 1.0000     | 1.0000    
================================================================================
[+] Best Model Selected: 'Passive Aggressive Classifier'
```

### 3. Launch the Sathya AI Web Application
To run the full **Sathya AI** frontend dashboard:
```bash
python server.py
```
Open your browser at:
👉 **`http://localhost:5000`**

*(Alternatively, you can also launch the classic Streamlit view via `streamlit run app.py` at `http://localhost:8501`)*

---

## 🧪 Testing with Your Own Articles or External Datasets

### A. Testing from Command Line
You can test individual articles via `src/predict.py`:
```bash
python src/predict.py
```

### B. Plugging in Kaggle / WELFake Datasets
To scale to a 20,000+ or 72,000+ article dataset:
1. Download `train.csv` from the [Kaggle Fake News Competition](https://www.kaggle.com/c/fake-news/data) or WELFake.
2. Place the file inside the `data/` folder (e.g. `data/kaggle_train.csv`).
3. Run:
   ```bash
   python src/train.py --data data/kaggle_train.csv --max_features 10000
   ```
4. Restart Streamlit to view updated model metrics.

---

## 🧠 Key Machine Learning & NLP Concepts

### 1. TF-IDF (Term Frequency - Inverse Document Frequency)
TF-IDF calculates how important a word is to a document relative to the whole corpus:
$$\text{TF-IDF}(t, d, D) = \text{TF}(t, d) \times \log\left(\frac{N}{|\{d \in D : t \in d\}|}\right)$$
- Penalizes ubiquitous common words while magnifying domain-specific signals.
- Uses **unigrams and bigrams** (`ngram_range=(1,2)`) to capture phrases like *"miracle cure"* or *"secret memo"*.

### 2. Why Passive Aggressive Classifier?
- Highly effective for **text classification** with sparse, high-dimensional TF-IDF vectors.
- Online learning algorithm: stays **passive** if prediction is correct and confident, and **aggressive** (updates weights) on classification errors.
- Low computational overhead and fast training time compared to deep neural networks.

---

## 🎓 Viva & Project Defense Cheat-Sheet

| Question | Short Answer for Examiners |
| :--- | :--- |
| **Why not use CountVectorizer?** | CountVectorizer counts only term frequency. Words occurring frequently across both real and fake news get undue importance. TF-IDF downweights corpus-wide frequent words and focuses on discriminative words. |
| **Why is Porter Stemming applied?** | To reduce morphological variants to their root form (e.g., `claimed`, `claiming`, `claims` $\rightarrow$ `claim`), preventing feature sparsity and vocabulary explosion. |
| **Why not just measure Accuracy?** | In real-world fake news datasets, label distributions are frequently skewed. F1-Score balances precision and recall, ensuring false positives and false negatives are properly weighted. |
| **How is confidence score calculated for Passive Aggressive?** | Since Passive Aggressive produces decision distances rather than probabilities, we apply a sigmoid calibration: $\sigma(z) = \frac{1}{1 + e^{-z}}$. |
| **Future Enhancements?** | Bidirectional Transformers (BERT, RoBERTa), Multimodal analysis (verifying images against text), and Google Fact Check API integration. |
