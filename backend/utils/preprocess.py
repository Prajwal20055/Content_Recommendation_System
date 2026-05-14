import re

def clean_text(text):
    """Remove special characters and normalize whitespace."""
    text = re.sub(r"[^a-zA-Z0-9\s]", "", text)
    return text.strip().lower()

def tokenize(text):
    """Tokenize a string into a list of words."""
    return clean_text(text).split()

def normalize_score(score, min_val=0, max_val=100):
    """Normalize a score to a 0-1 range."""
    if max_val == min_val:
        return 0
    return (score - min_val) / (max_val - min_val)
