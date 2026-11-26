"""
Text Preprocessing Pipeline for NLP Fake News Detection.

Handles:
- HTML tag stripping
- URL and mention removal
- Punctuation & numeric filtering
- Lowercasing and tokenization
- Stopwords filtering (with built-in fallback)
- Stemming via PorterStemmer
"""

import re
import string

# Robust NLTK import with fallback
try:
    import nltk
    from nltk.corpus import stopwords
    from nltk.stem.porter import PorterStemmer

    # Attempt to load stopwords; if missing, download silently
    try:
        STOPWORDS = set(stopwords.words("english"))
    except (LookupError, AttributeError):
        try:
            nltk.download("stopwords", quiet=True)
            STOPWORDS = set(stopwords.words("english"))
        except Exception:
            STOPWORDS = set()
    STEMMER = PorterStemmer()
except ImportError:
    STOPWORDS = set()
    STEMMER = None

# Comprehensive fallback stop words list (in case NLTK data download fails or is offline)
FALLBACK_STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
    "aren't", "as", "at", "be", "because", "been", "before", "being", "below", "between", "both",
    "but", "by", "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't",
    "doing", "don't", "down", "during", "each", "few", "for", "from", "further", "had", "hadn't",
    "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here",
    "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll",
    "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's",
    "me", "more", "most", "mustn't", "my", "myself", "no", "nor", "not", "of", "off", "on", "once",
    "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same",
    "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such",
    "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
    "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those",
    "through", "to", "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd",
    "we'll", "we're", "we've", "were", "weren't", "what", "what's", "when", "when's", "where",
    "where's", "which", "while", "who", "who's", "whom", "why", "why's", "with", "won't", "would",
    "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself",
    "yourselves"
}

ACTIVE_STOPWORDS = STOPWORDS if STOPWORDS else FALLBACK_STOPWORDS


def clean_text(text: str, stem: bool = True) -> str:
    """
    Cleans raw input text:
    1. Removes HTML tags and URLs
    2. Keeps only alphabetic characters
    3. Converts to lowercase
    4. Removes stop words
    5. Applies Porter stemming (optional)
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    # Remove HTML tags
    text = re.sub(r"<.*?>", " ", text)
    # Remove URLs
    text = re.sub(r"https?://\S+|www\.\S+", " ", text)
    # Remove user mentions/handles
    text = re.sub(r"@\w+", " ", text)
    # Keep only alphabetic characters and spaces
    text = re.sub(r"[^a-zA-Z\s]", " ", text)
    # Lowercase
    text = text.lower()
    # Tokenize by whitespace
    tokens = text.split()

    # Filter stopwords & short tokens
    filtered_tokens = [t for t in tokens if t not in ACTIVE_STOPWORDS and len(t) > 2]

    # Apply stemming if requested and stemmer available
    if stem and STEMMER:
        filtered_tokens = [STEMMER.stem(t) for t in filtered_tokens]

    return " ".join(filtered_tokens)


def combine_features(title: str = "", text: str = "", author: str = "") -> str:
    """
    Combines headline/title and body text into a single unified representation.
    Title is repeated to give higher weight to prominent headline terms.
    """
    title = str(title).strip() if title else ""
    text = str(text).strip() if text else ""
    author = str(author).strip() if author else ""

    # Giving slight structural weight to headline
    parts = []
    if title:
        parts.append(title)
        parts.append(title)  # Title weighting
    if author:
        parts.append(f"Author {author}")
    if text:
        parts.append(text)

    return " ".join(parts)


if __name__ == "__main__":
    sample = "BREAKING: Scientists have found 100% cure for virus at https://fake-news.xyz! Don't miss it."
    print("Original:", sample)
    print("Cleaned: ", clean_text(sample))
