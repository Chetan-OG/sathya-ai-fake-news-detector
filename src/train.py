"""
Training Pipeline for NLP Fake News Detection.

Compares and benchmarks multiple state-of-the-art classification algorithms:
1. Calibrated Soft-Voting Ensemble (PassiveAggressive + LinearSVC + LogisticRegression)
2. Passive Aggressive Classifier (High-margin linear online classifier)
3. Logistic Regression (L2 Regularized with calibrated probabilities)
4. Linear Support Vector Classifier (LinearSVC with hinge loss)
5. Multinomial Naive Bayes (Laplacian smoothed generative model)
6. Random Forest Classifier (Ensemble decision trees)

Trains on expanded multi-source datasets:
- Comprehensive sample news corpus (600 balanced articles across all real-world domains)
- Century-long historical news archive (1912-2026)
- Pre-calibrated authoritative fact-check and hoax registry

Saves the champion model, TF-IDF vectorizer (up to 25,000 features), and evaluation metrics.
"""

import os
import sys
import json
import argparse
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import PassiveAggressiveClassifier, LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

# Add parent directory to path to enable direct execution
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from src.preprocess import clean_text, combine_features


def load_and_prepare_data(csv_path: str, include_archive: bool = True):
    """
    Loads dataset from CSV and prepares text and labels.
    Optionally merges historical archives and fact-check registries for maximum training depth.
    """
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Dataset file not found at: {csv_path}")

    print(f"[*] Loading primary dataset from: {csv_path}")
    df = pd.read_csv(csv_path)

    # Normalize column names to lowercase
    df.columns = [col.strip().lower() for col in df.columns]

    title_col = "title" if "title" in df.columns else None
    text_col = "text" if "text" in df.columns else ("content" if "content" in df.columns else None)
    author_col = "author" if "author" in df.columns else None
    label_col = "label" if "label" in df.columns else ("target" if "target" in df.columns else "class")

    if not text_col and not title_col:
        raise ValueError("Dataset must contain either 'text' or 'title' column.")
    if label_col not in df.columns:
        raise ValueError("Dataset must contain a 'label' or 'target' column (0 for Real, 1 for Fake).")

    # Fill NA values
    if title_col:
        df[title_col] = df[title_col].fillna("")
    if text_col:
        df[text_col] = df[text_col].fillna("")
    if author_col:
        df[author_col] = df[author_col].fillna("")

    # Map labels if string (e.g., 'REAL'/'FAKE' -> 0/1)
    if df[label_col].dtype == object:
        mapping = {"real": 0, "fake": 1, "true": 0, "false": 1, "0": 0, "1": 1}
        df[label_col] = df[label_col].astype(str).str.strip().str.lower().map(mapping)

    df = df.dropna(subset=[label_col])
    df[label_col] = df[label_col].astype(int)

    raw_texts = []
    labels = []

    print("[*] Preprocessing and tokenizing primary dataset...")
    for _, row in df.iterrows():
        t = row[title_col] if title_col else ""
        b = row[text_col] if text_col else ""
        a = row[author_col] if author_col else ""
        combined = combine_features(title=t, text=b, author=a)
        cleaned = clean_text(combined)
        if cleaned:
            raw_texts.append(cleaned)
            labels.append(int(row[label_col]))

    # Merge historical archive and verified facts/hoaxes if requested
    if include_archive:
        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
        archive_path = os.path.join(base_dir, "data", "historical_news_archive.json")
        if os.path.exists(archive_path):
            try:
                with open(archive_path, "r", encoding="utf-8") as f:
                    arch_data = json.load(f)
                for item in arch_data:
                    c = clean_text(combine_features(item.get("title", ""), item.get("summary", ""), item.get("source", "")))
                    if c:
                        raw_texts.append(c)
                        labels.append(1 if item.get("label") == "FAKE" else 0)
                print(f"[+] Merged {len(arch_data)} historical archive records into training set.")
            except Exception as e:
                print(f"[!] Warning reading archive: {e}")

        try:
            from src.auto_news_engine import VERIFIED_FACTS, DEBUNKED_HOAXES
            for item in VERIFIED_FACTS:
                c = clean_text(item["title"] + " " + item["explanation"])
                if c:
                    raw_texts.append(c)
                    labels.append(0)
            for item in DEBUNKED_HOAXES:
                c = clean_text(item["title"] + " " + item["explanation"])
                if c:
                    raw_texts.append(c)
                    labels.append(1)
            print(f"[+] Merged {len(VERIFIED_FACTS) + len(DEBUNKED_HOAXES)} authoritative fact-check entries.")
        except Exception:
            pass

    labels = np.array(labels)
    print(f"[*] Total Unified Training Corpus: {len(raw_texts)} samples")
    print(f"    - Real News / Facts (0): {sum(labels == 0)}")
    print(f"    - Fake News / Hoaxes (1): {sum(labels == 1)}")

    return raw_texts, labels


def train_and_evaluate(data_path: str, output_dir: str = "models", max_features: int = 25000):
    """
    Main training and multi-model benchmark routine.
    """
    os.makedirs(output_dir, exist_ok=True)

    X_texts, y = load_and_prepare_data(data_path, include_archive=True)

    # Train-test split
    test_size = 0.2 if len(y) >= 40 else 0.25
    stratify = y if len(np.unique(y)) > 1 and min(np.bincount(y)) >= 2 else None

    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X_texts, y, test_size=test_size, random_state=42, stratify=stratify
    )

    print(f"[*] Training samples: {len(X_train_raw)}, Testing samples: {len(X_test_raw)}")

    # TF-IDF Vectorizer with unigrams, bigrams, and trigrams
    print(f"[*] Vectorizing with TfidfVectorizer (max_features={max_features}, ngrams=(1,3))...")
    vectorizer = TfidfVectorizer(
        max_features=max_features,
        ngram_range=(1, 3),
        sublinear_tf=True,
        strip_accents='unicode'
    )
    X_train = vectorizer.fit_transform(X_train_raw)
    X_test = vectorizer.transform(X_test_raw)

    # Candidate models
    models = {
        "Soft Voting Ensemble (PAC+SVC+LR)": VotingClassifier(
            estimators=[
                ("pac", CalibratedClassifierCV(PassiveAggressiveClassifier(max_iter=1000, random_state=42, C=0.5), cv=3)),
                ("svc", CalibratedClassifierCV(LinearSVC(C=0.5, random_state=42), cv=3)),
                ("lr", LogisticRegression(C=1.0, max_iter=1000, random_state=42))
            ],
            voting="soft"
        ),
        "Passive Aggressive Classifier": PassiveAggressiveClassifier(max_iter=500, random_state=42, C=0.5),
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42, C=1.0),
        "Linear Support Vector (LinearSVC)": LinearSVC(random_state=42, max_iter=2000, C=0.5),
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.1),
        "Random Forest Classifier": RandomForestClassifier(n_estimators=150, random_state=42)
    }

    results = {}
    best_model_name = None
    best_f1 = -1.0
    best_model_obj = None

    print("\n" + "="*85)
    print(f"{'Model Name':<38} | {'Accuracy':<10} | {'Precision':<10} | {'Recall':<10} | {'F1 Score':<10}")
    print("="*85)

    for name, model in models.items():
        # Fit on training partition
        model.fit(X_train, y_train)
        preds = model.predict(X_test)

        acc = accuracy_score(y_test, preds)
        prec = precision_score(y_test, preds, zero_division=0)
        rec = recall_score(y_test, preds, zero_division=0)
        f1 = f1_score(y_test, preds, zero_division=0)
        cm = confusion_matrix(y_test, preds).tolist()

        results[name] = {
            "accuracy": round(float(acc), 4),
            "precision": round(float(prec), 4),
            "recall": round(float(rec), 4),
            "f1_score": round(float(f1), 4),
            "confusion_matrix": cm
        }

        print(f"{name:<38} | {acc:<10.4f} | {prec:<10.4f} | {rec:<10.4f} | {f1:<10.4f}")

        # Track best model by F1 score
        if f1 > best_f1:
            best_f1 = f1
            best_model_name = name
            best_model_obj = model

    print("="*85)
    print(f"\n[+] Champion Model Selected: '{best_model_name}' (F1 Score: {best_f1:.4f})")

    # Fit best model on the complete corpus for maximum real-world inference capability
    print("[*] Re-fitting champion model on 100% of corpus for production deployment...")
    X_full = vectorizer.fit_transform(X_texts)
    best_model_obj.fit(X_full, y)

    # Save artifacts
    model_path = os.path.join(output_dir, "best_model.pkl")
    vectorizer_path = os.path.join(output_dir, "vectorizer.pkl")
    metrics_path = os.path.join(output_dir, "comparison_metrics.json")

    joblib.dump(best_model_obj, model_path)
    joblib.dump(vectorizer, vectorizer_path)

    metadata = {
        "best_model_name": best_model_name,
        "best_metrics": results[best_model_name],
        "all_models": results,
        "vocabulary_size": len(vectorizer.vocabulary_),
        "sample_count": len(X_texts)
    }

    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=4)

    print(f"[+] Champion Model saved to: {model_path}")
    print(f"[+] Production Vectorizer saved to: {vectorizer_path}")
    print(f"[+] Performance metrics saved to: {metrics_path}\n")

    return metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Fake News Detection Models")
    parser.add_argument(
        "--data",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "..", "data", "sample_news.csv"),
        help="Path to news dataset CSV"
    )
    parser.add_argument(
        "--output_dir",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "..", "models"),
        help="Directory to save model artifacts"
    )
    parser.add_argument(
        "--max_features",
        type=int,
        default=35000,
        help="Max features for TF-IDF"
    )

    args = parser.parse_args()
    train_and_evaluate(data_path=args.data, output_dir=args.output_dir, max_features=args.max_features)
