// ============================================
// Quiz Page – QuizIQ (List + Active quiz)
// ============================================
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FiFilter } from 'react-icons/fi';
import QuizCard     from '../components/quiz/QuizCard';
import QuizQuestion from '../components/quiz/QuizQuestion';
import QuizTimer    from '../components/quiz/QuizTimer';
import QuizResult   from '../components/quiz/QuizResult';
import Loader       from '../components/common/Loader';
import useAuth      from '../hooks/useAuth';
import { DEFAULT_QUIZ_TIME } from '../utils/constants';
import '../styles/quiz.css';
import api from '../services/api';
import recommendationService from '../services/recommendationService';

// ---- Quiz List View ----
const QuizListView = ({ quizzes, onStart }) => (
  <div className="page-container" id="quiz-list-page">
    <div className="page-header flex-between">
      <div>
        <h1 className="page-title">🧪 <span className="gradient-text">Quizzes</span></h1>
        <p className="page-subtitle">Test your knowledge and track your progress</p>
      </div>
      <button className="btn btn-secondary" id="quiz-filter-btn">
        <FiFilter size={15} /> Filter
      </button>
    </div>

    {quizzes.length === 0 ? (
      <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--color-text-muted)' }}>
        No quizzes available right now. Check back later!
      </div>
    ) : (
      <div className="quiz-grid stagger">
        {quizzes.map((quiz, i) => (
          <div key={quiz.id || quiz._id} onClick={() => onStart(quiz)} style={{ cursor: 'pointer' }}>
            <QuizCard quiz={quiz} delay={i * 0.08} />
          </div>
        ))}
      </div>
    )}
  </div>
);

// ---- Active Quiz View ----
const ActiveQuizView = ({ quiz, onFinish }) => {
  const [currentIdx, setCurrentIdx]   = useState(0);
  const [answers, setAnswers]         = useState({});
  const [selected, setSelected]       = useState(null);
  const [showAnswer, setShowAnswer]   = useState(false);
  const [timeLeft, setTimeLeft]       = useState(DEFAULT_QUIZ_TIME);
  const questions = quiz?.questions && quiz.questions.length > 0 ? quiz.questions : [
    { text: "No questions available for this quiz.", options: ["OK"], correctIndex: 0, explanation: "" }
  ];
  const total     = questions.length;
  const current   = questions[currentIdx];

  // Timer countdown
  useEffect(() => {
    if (showAnswer) return;
    if (timeLeft <= 0) { handleNext(); return; }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, showAnswer]);

  const handleSelect = (idx) => setSelected(idx);

  const handleConfirm = () => {
    if (selected === null) return;
    setAnswers((a) => ({ ...a, [currentIdx]: selected }));
    setShowAnswer(true);
  };

  const handleNext = useCallback(() => {
    if (currentIdx + 1 >= total) {
      // Calculate result
      const correct = Object.entries({ ...answers, [currentIdx]: selected ?? -1 })
        .filter(([qi, ans]) => ans === questions[parseInt(qi)].correctIndex).length;
      onFinish({ correct, total, timeTaken: (total * DEFAULT_QUIZ_TIME) - timeLeft, answers });
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelected(null);
    setShowAnswer(false);
    setTimeLeft(DEFAULT_QUIZ_TIME);
  }, [currentIdx, total, answers, selected, timeLeft, questions, onFinish]);

  const progress = ((currentIdx) / total) * 100;

  return (
    <div className="page-container">
      {/* Quiz Header */}
      <div className="quiz-header">
        <div className="quiz-progress-info">
          <div className="quiz-progress-text">
            Question {currentIdx + 1} of {total}
          </div>
          <div
            className="quiz-progress-bar"
            role="progressbar"
            aria-valuenow={currentIdx + 1}
            aria-valuemin={1}
            aria-valuemax={total}
          >
            <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
          {quiz?.title}
        </div>
        <QuizTimer
          timeLeft={timeLeft}
          totalTime={DEFAULT_QUIZ_TIME}
          onExpire={handleNext}
        />
      </div>

      {/* Question */}
      <div className="quiz-container">
        <QuizQuestion
          question={current}
          questionIndex={currentIdx}
          selectedAnswer={selected}
          onSelect={handleSelect}
          showAnswer={showAnswer}
        />

        {/* Navigation */}
        <div className="quiz-navigation">
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
            {Object.keys(answers).length}/{total} answered
          </span>
          <div style={{ display: 'flex', gap: '12px' }}>
            {!showAnswer ? (
              <button
                id="confirm-answer-btn"
                className="btn btn-primary"
                onClick={handleConfirm}
                disabled={selected === null}
              >
                Confirm Answer
              </button>
            ) : (
              <button id="next-question-btn" className="btn btn-primary" onClick={handleNext}>
                {currentIdx + 1 >= total ? 'Finish Quiz 🎉' : 'Next Question →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---- Main Quiz Page ----
const Quiz = () => {
  const { id, category }     = useParams();
  const navigate             = useNavigate();
  const location             = useLocation();
  const { user }             = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [result, setResult]  = useState(null);
  const [isCourseQuiz, setIsCourseQuiz] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        if (category) {
          // Course quiz flow
          setIsCourseQuiz(true);
          
          const searchParams = new URLSearchParams(location.search);
          const isLevelUp = searchParams.get('levelUp') === 'true';
          
          // 1. Check if user already took this quiz
          try {
            const statusData = await recommendationService.getCourseQuizStatus(category);
            // If they already took it and are NOT doing a level-up assessment, redirect.
            if (statusData && statusData.taken && !isLevelUp) {
              navigate(`/recommendations/course/${encodeURIComponent(category)}?score=${statusData.score}`);
              return;
            }
          } catch (e) {
            console.error('Failed to check quiz status', e);
          }

          // 2. Otherwise, fetch quiz for this specific course
          const { data } = await api.get(`/quiz/course/${encodeURIComponent(category)}`);
          if (data && !data.error) {
            const quiz = { ...data, id: data._id || data.id };
            setActiveQuiz(quiz);
          }
        } else {
          // Normal quiz list flow
          const { data } = await api.get('/quiz/');
          const normalizedData = data.map(q => ({ ...q, id: q._id || q.id }));
          setQuizzes(normalizedData);
          if (id) {
            const q = normalizedData.find((quiz) => quiz.id === id);
            if (q) setActiveQuiz(q);
          }
        }
      } catch (err) {
        console.error('Failed to load quizzes', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, category]);

  const handleStart  = (quiz) => { setActiveQuiz(quiz); setResult(null); navigate(`/quiz/${quiz.id}`); };
  const handleFinish = async (res)  => {
    const score = Math.round((res.correct / res.total) * 100);
    try {
      await api.post(`/quiz/${activeQuiz.id}/submit`, {
        user_id: user?.id,
        score,
        timeTaken: res.timeTaken,
        topic: activeQuiz.category || activeQuiz.course_category || 'general'
      });
    } catch (err) {
      console.error('Failed to submit quiz', err);
    }
    
    // For course quizzes: redirect to recommendations with score
    if (isCourseQuiz && category) {
      navigate(`/recommendations/course/${category}?score=${score}`);
      return;
    }
    
    setResult(res);
  };
  const handleRetry  = ()     => { setResult(null); };

  if (loading) return <div className="page-container flex-center"><Loader /></div>;
  if (result) return <QuizResult result={result} quiz={activeQuiz} onRetry={handleRetry} />;
  if (activeQuiz) return <ActiveQuizView quiz={activeQuiz} onFinish={handleFinish} />;
  return <QuizListView quizzes={quizzes} onStart={handleStart} />;
};

export default Quiz;
