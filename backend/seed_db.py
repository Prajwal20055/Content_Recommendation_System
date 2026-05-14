import pandas as pd
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB setup
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/quicz")
client = MongoClient(MONGO_URI)
db = client["quicz"]

# Base path for datasets
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "Content_recommendation_system", "ml_model", "dataset"))

def seed_learning_resources():
    print("Seeding learning resources...")
    df = pd.read_csv(os.path.join(BASE_DIR, "learning_resources.csv"))
    resources = df.to_dict(orient="records")
    
    db.learning_resources.delete_many({}) # Clear existing data
    if resources:
        db.learning_resources.insert_many(resources)
    print(f"Inserted {len(resources)} learning resources.")

def seed_quizzes():
    print("Seeding quizzes...")
    quizzes = [
        {
            "title": "Data Structures Fundamentals",
            "category": "Computer Science",
            "difficulty": "beginner",
            "created_by": "system",
            "questions": [
                {
                    "text": "What is the time complexity of binary search?",
                    "options": ["O(n)", "O(log n)", "O(n²)", "O(1)"],
                    "correctIndex": 1,
                    "explanation": "Binary search halves the search space each iteration, resulting in O(log n)."
                },
                {
                    "text": "Which data structure uses LIFO (Last In, First Out)?",
                    "options": ["Queue", "Stack", "Array", "Linked List"],
                    "correctIndex": 1,
                    "explanation": "A Stack follows the LIFO principle."
                },
                {
                    "text": "What does RAM stand for?",
                    "options": ["Read Access Memory", "Random Access Memory", "Run Access Memory", "Rapid Action Memory"],
                    "correctIndex": 1,
                    "explanation": "RAM stands for Random Access Memory."
                }
            ]
        },
        {
            "title": "Calculus – Derivatives",
            "category": "Mathematics",
            "difficulty": "intermediate",
            "created_by": "system",
            "questions": [
                {
                    "text": "What is the derivative of x²?",
                    "options": ["x", "2x", "x³", "2"],
                    "correctIndex": 1,
                    "explanation": "Using the power rule, d/dx(x^n) = n*x^(n-1), so d/dx(x²) = 2x."
                },
                {
                    "text": "What is the derivative of sin(x)?",
                    "options": ["cos(x)", "-cos(x)", "sin(x)", "-sin(x)"],
                    "correctIndex": 0,
                    "explanation": "The derivative of sin(x) is cos(x)."
                },
                {
                    "text": "What is the integral of 1/x?",
                    "options": ["x²", "ln(x)", "e^x", "1/x²"],
                    "correctIndex": 1,
                    "explanation": "The integral of 1/x is ln|x| + C."
                }
            ]
        },
        {
            "title": "Newton's Laws of Motion",
            "category": "Physics",
            "difficulty": "beginner",
            "created_by": "system",
            "questions": [
                {
                    "text": "Newton's First Law is also known as the law of?",
                    "options": ["Gravity", "Inertia", "Acceleration", "Reaction"],
                    "correctIndex": 1,
                    "explanation": "Newton's First Law states an object remains at rest or in motion unless acted on by a force (inertia)."
                },
                {
                    "text": "What is the formula for Newton's Second Law?",
                    "options": ["F = ma", "E = mc²", "F = mv", "P = mv"],
                    "correctIndex": 0,
                    "explanation": "Force equals mass times acceleration: F = ma."
                },
                {
                    "text": "What is the SI unit of force?",
                    "options": ["Joule", "Watt", "Newton", "Pascal"],
                    "correctIndex": 2,
                    "explanation": "The SI unit of force is the Newton (N)."
                }
            ]
        },
        {
            "title": "Python Programming Basics",
            "category": "Computer Science",
            "difficulty": "beginner",
            "created_by": "system",
            "questions": [
                {
                    "text": "Which keyword is used to define a function in Python?",
                    "options": ["func", "define", "def", "function"],
                    "correctIndex": 2,
                    "explanation": "In Python, 'def' is used to define a function."
                },
                {
                    "text": "What is the output of print(type(3.14))?",
                    "options": ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'double'>"],
                    "correctIndex": 1,
                    "explanation": "3.14 is a floating-point number, so its type is 'float'."
                },
                {
                    "text": "Which of these is a mutable data type in Python?",
                    "options": ["Tuple", "String", "List", "Integer"],
                    "correctIndex": 2,
                    "explanation": "Lists are mutable – you can change their elements after creation."
                }
            ]
        },
        {
            "title": "Organic Chemistry Reactions",
            "category": "Chemistry",
            "difficulty": "advanced",
            "created_by": "system",
            "questions": [
                {
                    "text": "What is the functional group of alcohols?",
                    "options": ["-COOH", "-OH", "-CHO", "-NH2"],
                    "correctIndex": 1,
                    "explanation": "Alcohols contain the hydroxyl (-OH) functional group."
                },
                {
                    "text": "What type of reaction is combustion?",
                    "options": ["Reduction", "Oxidation", "Substitution", "Addition"],
                    "correctIndex": 1,
                    "explanation": "Combustion is a rapid oxidation reaction that releases heat and light."
                },
                {
                    "text": "What is the simplest alkane?",
                    "options": ["Ethane", "Propane", "Methane", "Butane"],
                    "correctIndex": 2,
                    "explanation": "Methane (CH₄) is the simplest alkane with just one carbon atom."
                }
            ]
        },
        {
            "title": "Sorting Algorithms",
            "category": "Computer Science",
            "difficulty": "intermediate",
            "created_by": "system",
            "questions": [
                {
                    "text": "Which sorting algorithm has the best average-case time complexity?",
                    "options": ["Bubble Sort", "Insertion Sort", "Merge Sort", "Selection Sort"],
                    "correctIndex": 2,
                    "explanation": "Merge Sort achieves O(n log n) average and worst-case complexity."
                },
                {
                    "text": "Bubble Sort repeatedly swaps adjacent elements if they are in the wrong order. What is its worst-case complexity?",
                    "options": ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
                    "correctIndex": 2,
                    "explanation": "Bubble Sort has O(n²) worst-case time complexity."
                },
                {
                    "text": "Which sorting algorithm is NOT comparison-based?",
                    "options": ["Quick Sort", "Merge Sort", "Counting Sort", "Heap Sort"],
                    "correctIndex": 2,
                    "explanation": "Counting Sort counts occurrences instead of comparing elements."
                }
            ]
        }
    ]
    
    # ---- Course-specific quizzes (for adaptive recommendations) ----
    course_quizzes = [
        {
            "title": "Java Programming Assessment",
            "category": "Java",
            "course_category": "java",
            "difficulty": "mixed",
            "created_by": "system",
            "questions": [
                {
                    "text": "What is the default value of an int variable in Java?",
                    "options": ["null", "0", "1", "undefined"],
                    "correctIndex": 1,
                    "explanation": "In Java, the default value of an int is 0."
                },
                {
                    "text": "Which keyword is used to inherit a class in Java?",
                    "options": ["implements", "extends", "inherits", "super"],
                    "correctIndex": 1,
                    "explanation": "The 'extends' keyword is used for class inheritance in Java."
                },
                {
                    "text": "What does JVM stand for?",
                    "options": ["Java Visual Machine", "Java Virtual Machine", "Java Variable Method", "Java Verified Module"],
                    "correctIndex": 1,
                    "explanation": "JVM stands for Java Virtual Machine."
                },
                {
                    "text": "Which collection class allows duplicate elements?",
                    "options": ["HashSet", "TreeSet", "ArrayList", "HashMap"],
                    "correctIndex": 2,
                    "explanation": "ArrayList allows duplicate elements. Sets do not allow duplicates."
                },
                {
                    "text": "What is the output of: System.out.println(10 + 20 + \"Hello\")?",
                    "options": ["1020Hello", "30Hello", "Hello1020", "Error"],
                    "correctIndex": 1,
                    "explanation": "10+20 is evaluated first (=30), then concatenated with 'Hello' → '30Hello'."
                }
            ]
        },
        {
            "title": "Python Programming Assessment",
            "category": "Python",
            "course_category": "python",
            "difficulty": "mixed",
            "created_by": "system",
            "questions": [
                {
                    "text": "What is the output of: print(type([]))?",
                    "options": ["<class 'tuple'>", "<class 'list'>", "<class 'dict'>", "<class 'set'>"],
                    "correctIndex": 1,
                    "explanation": "[] creates an empty list, so type([]) returns <class 'list'>."
                },
                {
                    "text": "Which of the following is used to handle exceptions in Python?",
                    "options": ["try-except", "try-catch", "do-except", "handle-error"],
                    "correctIndex": 0,
                    "explanation": "Python uses try-except blocks for exception handling."
                },
                {
                    "text": "What does the 'self' keyword refer to in a Python class?",
                    "options": ["The class itself", "The current instance", "The parent class", "A global variable"],
                    "correctIndex": 1,
                    "explanation": "'self' refers to the current instance of the class."
                },
                {
                    "text": "What is a decorator in Python?",
                    "options": ["A loop construct", "A function that modifies another function", "A data type", "A class method"],
                    "correctIndex": 1,
                    "explanation": "A decorator is a function that takes another function and extends its behavior."
                },
                {
                    "text": "Which library is primarily used for data manipulation in Python?",
                    "options": ["NumPy", "Pandas", "Matplotlib", "Flask"],
                    "correctIndex": 1,
                    "explanation": "Pandas is the primary library for data manipulation and analysis."
                }
            ]
        },
        {
            "title": "Computer Networks Assessment",
            "category": "Computer Networks",
            "course_category": "computer-networks",
            "difficulty": "mixed",
            "created_by": "system",
            "questions": [
                {
                    "text": "How many layers are in the OSI model?",
                    "options": ["5", "6", "7", "4"],
                    "correctIndex": 2,
                    "explanation": "The OSI model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, Application."
                },
                {
                    "text": "Which protocol is used to send email?",
                    "options": ["HTTP", "FTP", "SMTP", "DNS"],
                    "correctIndex": 2,
                    "explanation": "SMTP (Simple Mail Transfer Protocol) is used to send email."
                },
                {
                    "text": "What is the purpose of DNS?",
                    "options": ["Encrypt data", "Assign IP addresses", "Resolve domain names to IP addresses", "Route packets"],
                    "correctIndex": 2,
                    "explanation": "DNS translates human-readable domain names into IP addresses."
                },
                {
                    "text": "Which layer of the OSI model handles routing?",
                    "options": ["Data Link", "Transport", "Network", "Session"],
                    "correctIndex": 2,
                    "explanation": "The Network layer (Layer 3) handles routing and forwarding."
                },
                {
                    "text": "What does TCP guarantee that UDP does not?",
                    "options": ["Speed", "Reliable delivery", "Broadcasting", "Smaller packets"],
                    "correctIndex": 1,
                    "explanation": "TCP provides reliable, ordered delivery of data. UDP is faster but unreliable."
                }
            ]
        }
    ]
    
    db.quizzes.delete_many({})
    db.quizzes.insert_many(quizzes + course_quizzes)
    print(f"Inserted {len(quizzes) + len(course_quizzes)} quizzes ({len(course_quizzes)} course quizzes).")

def seed_students():
    print("Seeding students (as users)...")
    df = pd.read_csv(os.path.join(BASE_DIR, "students.csv"))
    users = df.to_dict(orient="records")
    
    # Only delete seeded dummy users, NOT real registered users
    db.users.delete_many({"password_hash": "dummy_hash_for_seeded_user"})
    for user in users:
        # Convert student to user document format
        user_doc = {
            "username": user["name"].replace(" ", "").lower(),
            "email": f"{user['name'].replace(' ', '').lower()}@example.com",
            "password_hash": "dummy_hash_for_seeded_user",  # Since they are mock users
            "student_id": user["student_id"], # Keep original id for ML logic
            "age": user["age"],
            "preferred_subjects": user["preferred_subjects"]
        }
        db.users.insert_one(user_doc)
    print(f"Inserted {len(users)} users.")

def seed_quiz_scores():
    print("Seeding quiz scores (as quiz_attempts)...")
    df = pd.read_csv(os.path.join(BASE_DIR, "quiz_scores.csv"))
    scores = df.to_dict(orient="records")
    
    # db.quiz_attempts.delete_many({}) # Commented out to prevent wiping your progress!
    if scores:
        for score in scores:
            # Use upsert to merge CSV data without deleting your existing manual quiz results
            db.quiz_attempts.update_one(
                {"student_id": score.get("student_id"), "topic": score.get("topic")},
                {"$set": score},
                upsert=True
            )
    print(f"Sample quiz scores synced from CSV.")

def seed_courses():
    print("Seeding courses...")
    courses = [
        {
            "name": "Java Programming",
            "slug": "java",
            "description": "Master Java from basics to advanced OOP concepts, including multithreading and design patterns.",
            "category": "Computer Science",
            "difficulty": "Intermediate",
            "tags": ["java", "programming", "oop", "backend"],
            "instructor": "System Admin",
            "duration_hours": 40,
            "students_enrolled": 1250,
            "rating": 4.8,
            "modules": [
                "Java Basics & Syntax",
                "Object-Oriented Programming",
                "Collections & Generics",
                "Multithreading",
                "Design Patterns",
                "Java Advanced Topics"
            ]
        },
        {
            "name": "Python for Data Science",
            "slug": "python",
            "description": "Learn Python programming with focus on data science, machine learning, and data analysis using pandas, numpy, and scikit-learn.",
            "category": "Computer Science",
            "difficulty": "Beginner",
            "tags": ["python", "data science", "machine learning", "programming"],
            "instructor": "System Admin",
            "duration_hours": 50,
            "students_enrolled": 2100,
            "rating": 4.9,
            "modules": [
                "Python Basics",
                "Data Structures",
                "Libraries: NumPy & Pandas",
                "Data Visualization",
                "Exploratory Data Analysis",
                "Machine Learning with scikit-learn"
            ]
        },
        {
            "name": "Computer Networks (CN)",
            "slug": "computer-networks",
            "description": "Deep dive into networking fundamentals, OSI model, TCP/IP, protocols, and network security.",
            "category": "Computer Science",
            "difficulty": "Intermediate",
            "tags": ["networking", "cn", "protocols", "tcp/ip", "security"],
            "instructor": "System Admin",
            "duration_hours": 35,
            "students_enrolled": 820,
            "rating": 4.7,
            "modules": [
                "Network Fundamentals & OSI Model",
                "TCP/IP Protocol Suite",
                "Routing & Switching",
                "DNS & DHCP",
                "Network Security",
                "Wireless Networks"
            ]
        },
        {
            "name": "Digital Electronics",
            "slug": "digital-electronics",
            "description": "Understand digital logic, combinational circuits, sequential circuits, and microprocessor architecture.",
            "category": "Electronics",
            "difficulty": "Intermediate",
            "tags": ["electronics", "digital", "logic gates", "circuits", "microprocessor"],
            "instructor": "System Admin",
            "duration_hours": 45,
            "students_enrolled": 650,
            "rating": 4.6,
            "modules": [
                "Number Systems & Boolean Algebra",
                "Logic Gates & Truth Tables",
                "Combinational Circuits",
                "Sequential Circuits & Flip-Flops",
                "Counters & Registers",
                "Microprocessor Architecture"
            ]
        }
    ]
    
    db.courses.delete_many({})
    db.courses.insert_many(courses)
    print(f"Inserted {len(courses)} courses.")

if __name__ == "__main__":
    try:
        seed_learning_resources()
        seed_students()
        seed_quiz_scores()
        seed_quizzes()
        seed_courses()
        print("Database seeded successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
