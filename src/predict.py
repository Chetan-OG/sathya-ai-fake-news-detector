"""
Inference engine for NLP Fake News Detection.

Loads the trained model and TF-IDF vectorizer to evaluate input articles,
returning predictions, calibrated confidence scores, and salient predictive keywords.
"""

import os
import sys
import math
import joblib
import numpy as np

# Add parent directory to path to enable direct execution
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from src.preprocess import clean_text, combine_features


class FakeNewsDetector:
    def __init__(self, model_path: str = None, vectorizer_path: str = None):
        base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
        self.model_path = model_path or os.path.join(base_dir, "models", "best_model.pkl")
        self.vectorizer_path = vectorizer_path or os.path.join(base_dir, "models", "vectorizer.pkl")

        self.model = None
        self.vectorizer = None
        self.is_loaded = False
        self._load()

    def _load(self):
        """Loads model and vectorizer artifacts if available."""
        if os.path.exists(self.model_path) and os.path.exists(self.vectorizer_path):
            try:
                self.model = joblib.load(self.model_path)
                self.vectorizer = joblib.load(self.vectorizer_path)
                self.is_loaded = True
            except Exception as e:
                print(f"[!] Warning: Could not load model artifacts: {e}")
                self.is_loaded = False
        else:
            self.is_loaded = False

    def is_ready(self) -> bool:
        return self.is_loaded and self.model is not None and self.vectorizer is not None

    def predict(self, title: str = "", text: str = "", author: str = "") -> dict:
        """
        Classifies input news content.

        Returns:
            dict containing label, confidence, probabilities, and top predictive terms.
        """
        if not self.is_ready():
            raise RuntimeError(
                "Model is not loaded. Please train the model first by running `python src/train.py`."
            )

        combined = combine_features(title=title, text=text, author=author)
        cleaned = clean_text(combined)

        if not cleaned.strip():
            return {
                "label": "UNKNOWN",
                "label_id": -1,
                "confidence": 0.0,
                "prob_real": 0.5,
                "prob_fake": 0.5,
                "top_keywords": [],
                "cleaned_text": ""
            }

        X_vec = self.vectorizer.transform([cleaned])
        pred_label_id = int(self.model.predict(X_vec)[0])

        # Calculate calibrated probabilities
        if hasattr(self.model, "predict_proba"):
            probs = self.model.predict_proba(X_vec)[0]
            prob_real = float(probs[0])
            prob_fake = float(probs[1])
        elif hasattr(self.model, "decision_function"):
            decision = float(self.model.decision_function(X_vec)[0])
            # Sigmoid calibration: 1 / (1 + exp(-decision))
            prob_fake = 1.0 / (1.0 + math.exp(-decision))
            prob_real = 1.0 - prob_fake
        else:
            prob_fake = 1.0 if pred_label_id == 1 else 0.0
            prob_real = 1.0 - prob_fake

        confidence = prob_fake if pred_label_id == 1 else prob_real
        label_str = "FAKE" if pred_label_id == 1 else "REAL"

        # Extract top keywords present in this text according to TF-IDF score
        feature_names = np.array(self.vectorizer.get_feature_names_out())
        row_vec = X_vec.toarray()[0]
        nonzero_indices = np.where(row_vec > 0)[0]

        top_keywords = []
        if len(nonzero_indices) > 0:
            sorted_indices = nonzero_indices[np.argsort(row_vec[nonzero_indices])[::-1]]
            top_keywords = [
                {"word": feature_names[idx], "weight": round(float(row_vec[idx]), 4)}
                for idx in sorted_indices[:8]
            ]

        return {
            "label": label_str,
            "label_id": pred_label_id,
            "confidence": round(float(confidence), 4),
            "prob_real": round(float(prob_real), 4),
            "prob_fake": round(float(prob_fake), 4),
            "top_keywords": top_keywords,
            "cleaned_text": cleaned
        }


if __name__ == "__main__":
    detector = FakeNewsDetector()
    if not detector.is_ready():
        print("[!] Model artifacts not found. Please run 'python src/train.py' first.")
    else:
        sample_title = "Secret Nanobots Found in Tap Water Across Major Cities"
        sample_text = "Anonymous whistleblower leaked memo saying micro surveillance nanobots are in water."
        result = detector.predict(title=sample_title, text=sample_text)
        print("\nPrediction Result:")
        print(f"Label: {result['label']} (Confidence: {result['confidence']*100:.1f}%)")
        print(f"Probabilities -> Real: {result['prob_real']*100:.1f}%, Fake: {result['prob_fake']*100:.1f}%")
        print("Top Keywords:", [k["word"] for k in result["top_keywords"]])
