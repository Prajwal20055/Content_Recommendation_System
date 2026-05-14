# schema.py
# MongoDB collections reference (no migration needed — schema is schema-less).

"""
Collections:
  - users:
      _id (ObjectId), username, email, password_hash, created_at

  - quizzes:
      _id (ObjectId), title, category, difficulty, created_by (user ObjectId str), created_at

  - questions:
      _id (ObjectId), quiz_id (ObjectId str), question_text, options [list], correct_answer

  - quiz_attempts:
      _id (ObjectId), user_id (ObjectId str), quiz_id (ObjectId str), score, attempted_at

  - recommendations:
      _id (ObjectId), user_id (ObjectId str), quiz_id (ObjectId str), score, recommended_at

  - learning_resources:
      _id (ObjectId), title, url, category, description
"""
