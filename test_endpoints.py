import urllib.request
import urllib.error
import json
import sys

# Force UTF-8 output on Windows
sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://127.0.0.1:5000"
PASS = "PASS"
FAIL = "FAIL"
results = []

def make_request(endpoint, method="GET", data=None):
    url = f"{BASE_URL}{endpoint}"
    headers = {'Content-Type': 'application/json'}
    req_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            body = json.loads(response.read().decode('utf-8'))
            return response.getcode(), body
    except urllib.error.HTTPError as e:
        try:
            body = json.loads(e.read().decode('utf-8'))
        except:
            body = {}
        return e.code, body
    except urllib.error.URLError as e:
        return None, str(e.reason)

def test(name, endpoint, method="GET", data=None, expected_status=200):
    status, body = make_request(endpoint, method, data)
    ok = status == expected_status
    tag = PASS if ok else FAIL
    results.append((tag, name, status, expected_status))
    status_icon = "✅" if ok else "❌"
    print(f"  {status_icon} [{tag}] {name}")
    print(f"       {method} {endpoint}  →  got {status} (expected {expected_status})")
    if not ok:
        print(f"       Response: {json.dumps(body, indent=6)}")
    return body

def run():
    print("\n" + "="*60)
    print("        QUICZ API — FULL ROUTE TEST (MongoDB)")
    print("="*60)

    # ── HEALTH CHECK ─────────────────────────────────────────────
    print("\n[1] Health Check")
    test("Root health check", "/", expected_status=200)

    # ── AUTH ─────────────────────────────────────────────────────
    print("\n[2] Auth Routes")
    reg = test("Register new user", "/api/auth/register", "POST",
               {"username": "mongotester", "email": "mongo@example.com", "password": "test123"},
               expected_status=201)

    # Capture real user_id (MongoDB ObjectId string)
    user_id = "000000000000000000000000"
    if reg and "user" in reg and "id" in reg["user"]:
        user_id = reg["user"]["id"]

    test("Register duplicate user (should fail gracefully)", "/api/auth/register", "POST",
         {"username": "mongotester", "email": "mongo@example.com", "password": "test123"},
         expected_status=400)

    test("Login with correct credentials", "/api/auth/login", "POST",
         {"email": "mongo@example.com", "password": "test123"},
         expected_status=200)

    test("Login with wrong password", "/api/auth/login", "POST",
         {"email": "mongo@example.com", "password": "wrongpass"},
         expected_status=401)

    test("Logout", "/api/auth/logout", "POST", expected_status=200)

    # ── QUIZ ─────────────────────────────────────────────────────
    print("\n[3] Quiz Routes")
    test("Get all quizzes", "/api/quiz/", expected_status=200)

    quiz_resp = test("Create a quiz", "/api/quiz/create", "POST",
                     {"title": "MongoDB Basics", "category": "Database", "difficulty": "Beginner",
                      "created_by": user_id},
                     expected_status=201)

    quiz_id = quiz_resp.get("quiz_id", "000000000000000000000000") if quiz_resp else "000000000000000000000000"

    test("Get quiz by ID (exists)",    f"/api/quiz/{quiz_id}",    expected_status=200)
    test("Get quiz by ID (not found)", "/api/quiz/000000000000000000000000", expected_status=404)
    test("Get quiz by ID (bad format)", "/api/quiz/notanid",      expected_status=400)

    test("Submit quiz", f"/api/quiz/{quiz_id}/submit", "POST",
         {"user_id": user_id, "answers": {"q1": "a", "q2": "b"}},
         expected_status=200)

    # ── USER ─────────────────────────────────────────────────────
    print("\n[4] User Routes")
    test("Get user profile (exists)",    f"/api/user/profile/{user_id}",            expected_status=200)
    test("Get user profile (not found)", "/api/user/profile/000000000000000000000000", expected_status=404)
    test("Get user profile (bad format)", "/api/user/profile/notanid",              expected_status=400)

    test("Update user profile", f"/api/user/profile/{user_id}", "PUT",
         {"username": "mongotester_updated"},
         expected_status=200)

    test("Get user quiz history", f"/api/user/history/{user_id}", expected_status=200)

    # ── RECOMMENDATIONS ──────────────────────────────────────────
    print("\n[5] Recommendation Routes")
    test("Get recommendations for user",          f"/api/recommendations/{user_id}",          expected_status=200)
    test("Generate recommendations for user",     f"/api/recommendations/generate/{user_id}", "POST", expected_status=200)

    # ── SUMMARY ──────────────────────────────────────────────────
    total  = len(results)
    passed = sum(1 for r in results if r[0] == PASS)
    failed = total - passed

    print("\n" + "="*60)
    print(f"  RESULTS:  {passed}/{total} passed   |   {failed} failed")
    print("="*60)
    if failed > 0:
        print("\n  Failed routes:")
        for tag, name, got, expected in results:
            if tag == FAIL:
                print(f"    ❌ {name}  (got {got}, expected {expected})")
    print()

if __name__ == "__main__":
    run()
