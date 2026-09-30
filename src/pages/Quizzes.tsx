import { useState, useEffect } from "react";
import {
    ClipboardCheck,
    Award,
    CheckCircle2,
    XCircle,
    RotateCcw,
    Sparkles,
    Calendar,
    ArrowRight,
    HelpCircle,
    UserCheck,
} from "lucide-react";
import StudentNav from "../components/StudentNav";
import { QUESTION_BANK } from "../data/quizQuestions";
import type { QuestionData } from "../data/quizQuestions";
import {
    getQuizResults,
    saveQuizResult,
    getTeacherQuizzes,
} from "../utils/storage";
import type { QuizResult, TeacherQuiz } from "../types";

export default function Quizzes() {
    // Configuration states
    const [selectedTopic, setSelectedTopic] = useState<string>("Java");
    const [selectedDifficulty, setSelectedDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
    const [questionCount, setQuestionCount] = useState<number>(5);

    // Active Quiz states
    const [quizStarted, setQuizStarted] = useState(false);
    const [activeQuestions, setActiveQuestions] = useState<QuestionData[]>([]);
    const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [activeQuizTitle, setActiveQuizTitle] = useState("");

    // Results history and Teacher quizzes
    const [pastResults, setPastResults] = useState<QuizResult[]>([]);
    const [teacherQuizzes, setTeacherQuizzes] = useState<TeacherQuiz[]>([]);

    useEffect(() => {
        setPastResults(getQuizResults());
        setTeacherQuizzes(getTeacherQuizzes());
    }, [quizSubmitted]);

    // Generate Quiz
    const handleGenerateQuiz = () => {
        // Filter question bank by topic
        let available = QUESTION_BANK.filter((q) => q.topic === selectedTopic);

        // Filter or prioritize difficulty if available
        const diffMatches = available.filter((q) => q.difficulty === selectedDifficulty);
        if (diffMatches.length >= 2) {
            available = [...diffMatches, ...available.filter((q) => q.difficulty !== selectedDifficulty)];
        }

        // Shuffle & slice
        const shuffled = [...available].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));

        setActiveQuestions(selected);
        setUserAnswers({});
        setQuizSubmitted(false);
        setActiveQuizTitle(`${selectedTopic} Assessment (${selectedDifficulty})`);
        setQuizStarted(true);
    };

    // Start a teacher-created quiz
    const handleStartTeacherQuiz = (tq: TeacherQuiz) => {
        const convertedQuestions: QuestionData[] = tq.questions.map((q, idx) => ({
            id: `tq-${tq.id}-${idx}`,
            topic: (["Java", "DSA", "DBMS", "Operating Systems", "Computer Networks"].includes(tq.subject)
                ? tq.subject
                : "Java") as QuestionData["topic"],
            difficulty: "Medium",
            question: q.question,
            options: [q.options[0] || "", q.options[1] || "", q.options[2] || "", q.options[3] || ""] as [string, string, string, string],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation || "Teacher-verified standard answer.",
        }));

        setActiveQuestions(convertedQuestions);
        setUserAnswers({});
        setQuizSubmitted(false);
        setActiveQuizTitle(tq.title);
        setQuizStarted(true);
    };

    const handleSelectAnswer = (questionIndex: number, optionIndex: number) => {
        if (quizSubmitted) return;
        setUserAnswers((prev) => ({
            ...prev,
            [questionIndex]: optionIndex,
        }));
    };

    const handleSubmitQuiz = () => {
        if (activeQuestions.length === 0) return;

        let score = 0;
        activeQuestions.forEach((q, idx) => {
            if (userAnswers[idx] === q.correctAnswer) {
                score++;
            }
        });

        const percentage = Math.round((score / activeQuestions.length) * 100);

        const newResult: QuizResult = {
            id: Date.now().toString(),
            topic: activeQuizTitle,
            difficulty: selectedDifficulty,
            score,
            totalQuestions: activeQuestions.length,
            percentage,
            date: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            }),
            mode: "quiz",
        };

        saveQuizResult(newResult);
        setQuizSubmitted(true);
    };

    const handleRetake = () => {
        setUserAnswers({});
        setQuizSubmitted(false);
    };

    const handleNewQuiz = () => {
        setQuizStarted(false);
        setQuizSubmitted(false);
        setUserAnswers({});
        setActiveQuestions([]);
    };

    // Calculate score for display
    const currentScore = activeQuestions.reduce((acc, q, idx) => {
        return userAnswers[idx] === q.correctAnswer ? acc + 1 : acc;
    }, 0);

    const currentPercentage = activeQuestions.length > 0
        ? Math.round((currentScore / activeQuestions.length) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <StudentNav />

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                        <ClipboardCheck size={16} />
                        Assessment & Practice
                    </div>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
                        Interactive Quizzes
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Test your knowledge across core computer science subjects and teacher-assigned quizzes.
                    </p>
                </div>

                {!quizStarted ? (
                    <div className="space-y-8">
                        {/* Quiz Generator Card */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8 shadow-xl">
                            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
                                    <Sparkles size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Generate Practice Quiz</h2>
                                    <p className="text-xs text-slate-400">Customize topic, difficulty, and question length</p>
                                </div>
                            </div>

                            <div className="mt-6 grid gap-5 sm:grid-cols-3">
                                {/* Topic */}
                                <div>
                                    <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        Topic
                                    </label>
                                    <select
                                        value={selectedTopic}
                                        onChange={(e) => setSelectedTopic(e.target.value)}
                                        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                                    >
                                        <option value="Java">Java</option>
                                        <option value="DSA">DSA (Data Structures & Algos)</option>
                                        <option value="DBMS">DBMS</option>
                                        <option value="Operating Systems">Operating Systems</option>
                                        <option value="Computer Networks">Computer Networks</option>
                                    </select>
                                </div>

                                {/* Difficulty */}
                                <div>
                                    <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        Difficulty
                                    </label>
                                    <select
                                        value={selectedDifficulty}
                                        onChange={(e) => setSelectedDifficulty(e.target.value as "Easy" | "Medium" | "Hard")}
                                        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                                    >
                                        <option value="Easy">Easy</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Hard">Hard</option>
                                    </select>
                                </div>

                                {/* Number of questions */}
                                <div>
                                    <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        Questions
                                    </label>
                                    <select
                                        value={questionCount}
                                        onChange={(e) => setQuestionCount(Number(e.target.value))}
                                        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                                    >
                                        <option value={3}>3 Questions (Quick check)</option>
                                        <option value={5}>5 Questions (Standard)</option>
                                        <option value={10}>10 Questions (In-depth)</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                onClick={handleGenerateQuiz}
                                className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
                            >
                                <Sparkles size={16} />
                                Generate & Start Quiz
                            </button>
                        </div>

                        {/* Teacher Created Quizzes Section */}
                        {teacherQuizzes.length > 0 && (
                            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8 shadow-xl">
                                <div className="mb-4 flex items-center gap-2">
                                    <UserCheck className="text-emerald-400" size={20} />
                                    <h2 className="text-lg font-bold text-white">Teacher Assigned Quizzes</h2>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {teacherQuizzes.map((tq) => (
                                        <div
                                            key={tq.id}
                                            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-950 p-5 transition hover:border-blue-500/40"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between">
                                                    <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-400 border border-blue-500/20">
                                                        {tq.subject}
                                                    </span>
                                                    <span className="text-xs text-slate-500">
                                                        {tq.questions.length} questions
                                                    </span>
                                                </div>
                                                <h3 className="mt-2 text-base font-semibold text-white">{tq.title}</h3>
                                                <p className="mt-1 text-xs text-slate-400">Created by {tq.author}</p>
                                            </div>
                                            <button
                                                onClick={() => handleStartTeacherQuiz(tq)}
                                                className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-600"
                                            >
                                                Start Teacher Quiz <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recent Quiz Results */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8">
                            <h2 className="text-lg font-bold text-white">Your Past Quiz Attempts</h2>
                            <p className="mt-1 text-xs text-slate-400">Saved in your local LearnAble progress profile</p>

                            {pastResults.length === 0 ? (
                                <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">
                                    No completed quizzes yet. Generate a quiz above to start practicing!
                                </div>
                            ) : (
                                <div className="mt-5 space-y-3">
                                    {pastResults.slice(0, 5).map((res) => (
                                        <div
                                            key={res.id}
                                            className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950 p-4"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-white text-sm">{res.topic}</p>
                                                    {res.mode === "exam" && (
                                                        <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] text-purple-400 border border-purple-500/20">
                                                            Exam Mode
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar size={12} /> {res.date}
                                                    </span>
                                                    <span>•</span>
                                                    <span>Score: {res.score} / {res.totalQuestions}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span
                                                    className={`inline-block rounded-xl px-3 py-1.5 text-sm font-bold ${
                                                        res.percentage >= 70
                                                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                                            : res.percentage >= 50
                                                            ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                                                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                                                    }`}
                                                >
                                                    {res.percentage}%
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* Active Quiz View */
                    <div className="space-y-6">
                        {/* Top bar */}
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900 p-4">
                            <div>
                                <h2 className="text-lg font-bold text-white">{activeQuizTitle}</h2>
                                <p className="text-xs text-slate-400">
                                    {Object.keys(userAnswers).length} of {activeQuestions.length} answered
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleNewQuiz}
                                    className="rounded-xl border border-white/10 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
                                >
                                    Cancel & Return
                                </button>
                                {quizSubmitted && (
                                    <button
                                        onClick={handleRetake}
                                        className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                                    >
                                        <RotateCcw size={14} /> Retake
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Submission Result Score Banner */}
                        {quizSubmitted && (
                            <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-900/40 to-slate-900 p-6 sm:p-8">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
                                            <Award size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold text-white">Quiz Results</h3>
                                            <p className="text-sm text-slate-300">
                                                You scored {currentScore} out of {activeQuestions.length} questions correctly.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-center sm:text-right">
                                        <div className="text-4xl font-extrabold text-blue-400">
                                            {currentPercentage}%
                                        </div>
                                        <span className="text-xs text-slate-400">
                                            {currentPercentage >= 80
                                                ? "🌟 Outstanding Knowledge!"
                                                : currentPercentage >= 60
                                                ? "👍 Good Job! Review explanations below."
                                                : "📚 Keep practicing and review topics!"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Questions list */}
                        <div className="space-y-5">
                            {activeQuestions.map((q, qIdx) => {
                                const selectedOpt = userAnswers[qIdx];
                                const isCorrect = selectedOpt === q.correctAnswer;

                                return (
                                    <div
                                        key={q.id}
                                        className={`rounded-2xl border p-5 sm:p-6 transition ${
                                            quizSubmitted
                                                ? isCorrect
                                                    ? "border-emerald-500/30 bg-emerald-950/20"
                                                    : "border-red-500/30 bg-red-950/20"
                                                : "border-white/10 bg-slate-900"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-slate-300">
                                                {qIdx + 1}
                                            </span>
                                            <h3 className="flex-1 text-base font-semibold text-white leading-relaxed">
                                                {q.question}
                                            </h3>

                                            {quizSubmitted && (
                                                <div>
                                                    {isCorrect ? (
                                                        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                                                            <CheckCircle2 size={16} /> Correct
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-xs font-semibold text-red-400">
                                                            <XCircle size={16} /> Incorrect
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Options */}
                                        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                                            {q.options.map((opt, optIdx) => {
                                                const isSelected = selectedOpt === optIdx;
                                                const isActualCorrect = q.correctAnswer === optIdx;

                                                let btnStyle = "border-white/10 bg-slate-950/60 hover:bg-slate-800 text-slate-200";

                                                if (quizSubmitted) {
                                                    if (isActualCorrect) {
                                                        btnStyle = "border-emerald-500 bg-emerald-600/20 text-emerald-200 font-semibold";
                                                    } else if (isSelected && !isCorrect) {
                                                        btnStyle = "border-red-500 bg-red-600/20 text-red-200";
                                                    } else {
                                                        btnStyle = "border-white/5 bg-slate-950/30 opacity-60 text-slate-400";
                                                    }
                                                } else if (isSelected) {
                                                    btnStyle = "border-blue-500 bg-blue-600/20 text-blue-300 font-semibold ring-1 ring-blue-500";
                                                }

                                                return (
                                                    <button
                                                        key={optIdx}
                                                        type="button"
                                                        disabled={quizSubmitted}
                                                        onClick={() => handleSelectAnswer(qIdx, optIdx)}
                                                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${btnStyle}`}
                                                    >
                                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-semibold">
                                                            {String.fromCharCode(65 + optIdx)}
                                                        </span>
                                                        <span className="flex-1">{opt}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Explanation upon submission */}
                                        {quizSubmitted && q.explanation && (
                                            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/80 p-3.5 text-xs text-slate-300">
                                                <div className="flex items-center gap-1.5 font-semibold text-blue-400 mb-1">
                                                    <HelpCircle size={14} /> Explanation:
                                                </div>
                                                <p>{q.explanation}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Submit Actions */}
                        {!quizSubmitted ? (
                            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900 p-5">
                                <p className="text-xs text-slate-400">
                                    {Object.keys(userAnswers).length} of {activeQuestions.length} questions completed
                                </p>
                                <button
                                    onClick={handleSubmitQuiz}
                                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-500"
                                >
                                    Submit & Calculate Score
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900 p-5">
                                <button
                                    onClick={handleNewQuiz}
                                    className="rounded-xl border border-white/10 bg-slate-800 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                                >
                                    Choose Another Quiz
                                </button>
                                <button
                                    onClick={handleRetake}
                                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                                >
                                    <RotateCcw size={14} /> Retake This Quiz
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}