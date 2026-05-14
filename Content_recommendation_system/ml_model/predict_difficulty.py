import os
import joblib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'models', 'recommender.pkl')


def build_text(title, resource_type, tags):
    return ' '.join([str(title or ''), str(resource_type or ''), str(tags or '')]).strip().lower()


def predict_difficulty(title, resource_type, tags):
    model = joblib.load(MODEL_PATH)
    classifier = model.get('difficulty_classifier')
    vectorizer = model.get('difficulty_vectorizer')
    if classifier is None or vectorizer is None:
        raise RuntimeError('Difficulty classifier not found. Run train_model.py first.')

    text = build_text(title, resource_type, tags)
    return classifier.predict(vectorizer.transform([text]))[0]


def main():
    examples = [
        {
            'title': 'Intro to Python Data Analysis',
            'type': 'Video',
            'tags': 'python, data analysis, pandas'
        },
        {
            'title': 'Fundamentals of Machine Learning',
            'type': 'Notes',
            'tags': 'machine learning, supervised, algorithms'
        },
        {
            'title': 'Advanced Java Concurrency',
            'type': 'Video',
            'tags': 'java, concurrency, multithreading'
        },
        {
            'title': 'Basic Organic Chemistry Reactions',
            'type': 'Quiz',
            'tags': 'chemistry, organic, reactions'
        },
        {
            'title': 'Networking Protocols and Standards',
            'type': 'Notes',
            'tags': 'networking, tcp/ip, protocols'
        }
    ]

    print('Difficulty predictions for example courses:')
    for course in examples:
        difficulty = predict_difficulty(course['title'], course['type'], course['tags'])
        print(f"- {course['title']} ({course['type']}) => {difficulty}")


if __name__ == '__main__':
    main()
