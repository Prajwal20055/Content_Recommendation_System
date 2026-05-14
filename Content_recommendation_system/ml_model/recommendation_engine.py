import pandas as pd
import joblib
import os
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def get_recommendations(weaknesses, lowest_score, num_recommendations=3):
    # Load the trained model and resources
    try:
        model_path = os.path.join(BASE_DIR, 'models', 'recommender.pkl')
        model = joblib.load(model_path)
        resources = model['resource_data']
    except Exception as e:
        return f"Error loading model: {e}"

    # 1. Cold Start Logic: If no weaknesses, recommend top/default resources
    if not weaknesses:
        return resources.head(num_recommendations)[['title', 'type', 'tags']]

    # 2. Determine the student's difficulty level from their lowest score
    if lowest_score < 40:
        target_difficulty = "Beginner"
    elif lowest_score < 60:
        target_difficulty = "Intermediate"
    else:
        target_difficulty = "Advanced"

    filtered_resources = resources[resources['difficulty'] == target_difficulty]
    if filtered_resources.empty:
        filtered_resources = resources

    # 3. Convert student weakness into the same vector space as the resources
    query_text = " ".join(weaknesses)
    query_vec = model['tfidf_vectorizer'].transform([query_text.lower()])

    # 4. Calculate Similarity between the student's gap and filtered resources
    filtered_indices = filtered_resources.index.tolist()
    filtered_tfidf_matrix = model['tfidf_matrix'][filtered_indices]
    similarity_scores = cosine_similarity(query_vec, filtered_tfidf_matrix).flatten()

    # 5. Get top N indices from the filtered subset
    top_indices = similarity_scores.argsort()[-num_recommendations:][::-1]

    return filtered_resources.iloc[top_indices][['title', 'type', 'tags']]


def predict_difficulty(title, resource_type, tags):
    try:
        model_path = os.path.join(BASE_DIR, 'models', 'recommender.pkl')
        model = joblib.load(model_path)
        classifier = model.get('difficulty_classifier')
        vectorizer = model.get('difficulty_vectorizer')
        if classifier is None or vectorizer is None:
            return None

        text = " ".join([str(title or ''), str(resource_type or ''), str(tags or '')]).strip().lower()
        return classifier.predict(vectorizer.transform([text]))[0]
    except Exception:
        return None


if __name__ == "__main__":
    # Test the system for a dynamic user
    print("\n--- Generating Recommendations for a Student with Calculus Weakness ---")
    recommendations = get_recommendations(weaknesses=["calculus"], lowest_score=35)
    print(recommendations)
