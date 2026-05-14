import requests
from database.db import mongo
from app import app
from bson import ObjectId

BASE_URL = 'http://127.0.0.1:5000/api'
USER_ID = '101'
HEADERS = {'Authorization': f'Bearer mock-jwt-token-{USER_ID}', 'Content-Type': 'application/json'}

with app.app_context():
    mongo.db.quiz_attempts.delete_many({'user_id': USER_ID})
    mongo.db.user_resources.delete_many({'user_id': USER_ID})

    print('\n--- Test 2: Submit a quiz for Java ---')
    mongo.db.quiz_attempts.insert_one({
        'user_id': USER_ID,
        'topic': 'java',
        'score': 30,
    })

print('\n--- Test 3: Verify Quiz Status AFTER taking quiz ---')
res = requests.get(f'{BASE_URL}/quiz/course/java/status', headers=HEADERS)
print('Status response:', res.json())

print('\n--- Test 4: Get Recommendations (should be Beginner) ---')
res = requests.get(f'{BASE_URL}/recommendations/course/java', headers=HEADERS)
data = res.json()
print('Difficulty:', data['difficulty'])
print('Total Resources:', data['total'])
if data['total'] > 0:
    for r in data['resources']:
        print(f"- {r['resource_id']}: {r['title']}")

print('\n--- Test 5: Mark all Beginner resources as Completed ---')
with app.app_context():
    for r in data['resources']:
        mongo.db.user_resources.insert_one({
            'user_id': USER_ID,
            'resource_id': r['resource_id'],
            'status': 'completed'
        })

print('\n--- Test 6: Get Recommendations (should Level Up to Intermediate) ---')
res = requests.get(f'{BASE_URL}/recommendations/course/java', headers=HEADERS)
data = res.json()
print('Difficulty:', data['difficulty'])
print('Total Resources:', data['total'])
if data['total'] > 0:
    for r in data['resources']:
        print(f"- {r['resource_id']}: {r['title']}")
