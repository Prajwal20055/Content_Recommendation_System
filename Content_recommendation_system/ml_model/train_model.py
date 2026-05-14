import os
import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def build_difficulty_text(resources):
    title = resources['title'].fillna('')
    resource_type = resources['type'].fillna('')
    tags = resources['tags'].fillna('')
    return (title + ' ' + resource_type + ' ' + tags).str.lower()


def train():
    model_dir = os.path.join(BASE_DIR, 'models')
    if not os.path.exists(model_dir):
        os.makedirs(model_dir)

    resource_path = os.path.join(BASE_DIR, 'dataset', 'learning_resources.csv')
    resources = pd.read_csv(resource_path)
    if resources.empty:
        print("Error: No resource data found.")
        return

    resources['tags'] = (
        resources['tags']
            .fillna('')
            .str.lower()
            .str.replace(',', ' ', regex=False)
    )
    tag_vectorizer = TfidfVectorizer(stop_words='english')
    tfidf_matrix = tag_vectorizer.fit_transform(resources['tags'])
    cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

    resources['difficulty_text'] = build_difficulty_text(resources)
    difficulty_vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2), max_features=2000)
    difficulty_vectors = difficulty_vectorizer.fit_transform(resources['difficulty_text'])

    if len(resources['difficulty'].unique()) < 2:
        print("Not enough difficulty labels to train a classifier.")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        difficulty_vectors,
        resources['difficulty'],
        test_size=0.2,
        random_state=42,
        stratify=resources['difficulty']
    )

    difficulty_classifier = LogisticRegression(max_iter=1000, solver='lbfgs', random_state=42)
    difficulty_classifier.fit(X_train, y_train)
    y_pred = difficulty_classifier.predict(X_test)

    print("Difficulty classifier accuracy:", accuracy_score(y_test, y_pred))
    print(classification_report(y_test, y_pred, zero_division=0))

    model_artifacts = {
        'tfidf_vectorizer': tag_vectorizer,
        'tfidf_matrix': tfidf_matrix,
        'cosine_sim': cosine_sim,
        'resource_data': resources,
        'difficulty_vectorizer': difficulty_vectorizer,
        'difficulty_classifier': difficulty_classifier
    }
    
    joblib.dump(model_artifacts, os.path.join(model_dir, 'recommender.pkl'))
    print(f"Step 2 Complete: Model trained and saved in '{os.path.join(model_dir, 'recommender.pkl')}'.")

if __name__ == "__main__":
    train()