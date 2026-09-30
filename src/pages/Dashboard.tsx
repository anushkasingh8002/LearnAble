import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
    BookOpen,
    Bot,
    ClipboardCheck,
    Timer,
    Calendar,
    Award,
    TrendingUp,
    Flame,
    ArrowRight,
    CheckCircle2,
    Sliders,
    Users,
} from "lucide-react";
import StudentNav from "../components/StudentNav";
import {
    getQuizResults,
    getResources,
    getStudyPlan,
} from "../utils/storage";
import type { QuizResult, Resource, StudyPlan } from "../types";
type Doubt = {
    id: string;
    student_id: string;
    subject: string;
    question: string;
    teacher_reply: string | null;
    answered_at: string | null;
    created_at: string;
};
export default function Dashboard() {
    const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
    const [resources, setResources] = useState<Resource[]>([]);
    const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
    const [doubts, setDoubts] = useState<Doubt[]>([]);
    const [subject, setSubject] = useState("");
    const [question, setQuestion] = useState("");
    const [submittingDoubt, setSubmittingDoubt] = useState(false);
    const [doubtMessage, setDoubtMessage] = useState("");
    const [doubtError, setDoubtError] = useState("");
    useEffect(() => {
        setQuizResults(getQuizResults());
        setResources(getResources());
        setStudyPlan(getStudyPlan());
    }, []);
    async function loadDoubts() {
        const { data: authData } = await supabase.auth.getUser();

        if (!authData.user) return;

        const { data, error } = await supabase
            .from("doubts")
            .select("*")
            .eq("student_id", authData.user.id)
            .order("created_at", { ascending: false });

        if (error) {
            setDoubtError(error.message);
            return;
        }

        setDoubts((data ?? []) as Doubt[]);
    }
    useEffect(() => {
        loadDoubts();
    }, []);
    async function submitDoubt() {
        setDoubtMessage("");
        setDoubtError("");

        if (!subject.trim() || !question.trim()) {
            setDoubtError("Please select a subject and write your question.");
            return;
        }

        const { data: authData } = await supabase.auth.getUser();

        if (!authData.user) {
            setDoubtError("Please login again.");
            return;
        }

        try {
            setSubmittingDoubt(true);

            const { error } = await supabase
                .from("doubts")
                .insert({
                    student_id: authData.user.id,
                    subject: subject.trim(),
                    question: question.trim(),
                });

            if (error) throw error;

            setSubject("");
            setQuestion("");
            setDoubtMessage("Doubt submitted successfully.");

            await loadDoubts();
        } catch (err: any) {
            console.error("Doubt submission error:", err);

            setDoubtError(
                err?.message || "Could not submit doubt."
            );
        } finally {
            setSubmittingDoubt(false);
        }
    }
    // Real Calculations
    const quizzesCompleted = quizResults.length;

    const averageScore = quizzesCompleted > 0
        ? Math.round(
            quizResults.reduce((acc, curr) => acc + curr.percentage, 0) / quizzesCompleted
        )
        : 0;

    const approvedResourcesCount = resources.filter((r) => r.status === "Approved").length;

    // Distinct dates of activity calculate streak
    const distinctDates = Array.from(new Set(quizResults.map((r) => r.date)));
    const learningStreak = distinctDates.length > 0 ? distinctDates.length : 1;

    // Subject breakdown for progress cards
    const subjects = [
        { name: "Java", match: "java" },
        { name: "DSA", match: "dsa" },
        { name: "DBMS", match: "dbms" },
        { name: "Operating Systems", match: "operat" },
        { name: "Computer Networks", match: "netw" },
    ];

    const subjectStats = subjects.map((sub) => {
        const matchingQuizzes = quizResults.filter((q) =>
            q.topic.toLowerCase().includes(sub.match)
        );
        const count = matchingQuizzes.length;
        const avg = count > 0
            ? Math.round(matchingQuizzes.reduce((a, b) => a + b.percentage, 0) / count)
            : 0;
        return {
            name: sub.name,
            count,
            avg,
        };
    });

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <StudentNav />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Welcome Banner */}
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-blue-900/40 via-slate-900 to-indigo-900/30 p-6 sm:p-8 backdrop-blur-xl">
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-400 border border-blue-500/20">
                                Student Portal
                            </span>
                            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
                                Welcome Back, Learner 👋
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
                                Track your assessments, explore peer-approved resources, and prepare with focused exam modes.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/quizzes"
                                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
                            >
                                <ClipboardCheck size={16} /> Take a Quiz
                            </Link>
                            <Link
                                to="/ai-assistant"
                                className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                            >
                                <Bot size={16} /> Ask AI
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Key Metrics Stats Grid */}
                <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                Quizzes Completed
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                                <ClipboardCheck size={18} />
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-extrabold text-white">{quizzesCompleted}</p>
                        <p className="mt-1 text-xs text-slate-400">
                            {quizzesCompleted > 0 ? "Saved in test history" : "Take your first quiz"}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                Average Score
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                                <TrendingUp size={18} />
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-extrabold text-emerald-400">{averageScore}%</p>
                        <p className="mt-1 text-xs text-slate-400">Calculated from completed quizzes</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                Study Resources
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                                <BookOpen size={18} />
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-extrabold text-white">{approvedResourcesCount}</p>
                        <p className="mt-1 text-xs text-slate-400">Teacher-approved notes available</p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                Learning Streak
                            </span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                                <Flame size={18} />
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-extrabold text-amber-400">{learningStreak} {learningStreak === 1 ? "day" : "days"}</p>
                        <p className="mt-1 text-xs text-slate-400">Keep practicing daily</p>
                    </div>
                </section>

                {/* Main Dashboard Layout */}
                <div className="mt-8 grid gap-8 lg:grid-cols-3">
                    {/* Left 2 Cols: Learning Tools & Recent Quizzes */}
                    <div className="space-y-8 lg:col-span-2">
                        {/* Quick Learning Tools Grid */}
                        <section>
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-xl font-bold text-white">Learning Features</h2>
                                <span className="text-xs text-slate-400">Quick Access</span>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Link
                                    to="/ai-assistant"
                                    className="group rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-blue-500/50 hover:bg-slate-800/80"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 group-hover:scale-105 transition">
                                        <Bot size={20} />
                                    </div>
                                    <h3 className="mt-3 font-semibold text-white group-hover:text-blue-400">
                                        AI Learning Assistant
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                                        Instant conceptual explanations for Java, DBMS, DSA, and OS.
                                    </p>
                                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-400">
                                        Open Chat <ArrowRight size={12} />
                                    </span>
                                </Link>

                                <Link
                                    to="/exam-mode"
                                    className="group rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-purple-500/50 hover:bg-slate-800/80"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400 group-hover:scale-105 transition">
                                        <Timer size={20} />
                                    </div>
                                    <h3 className="mt-3 font-semibold text-white group-hover:text-purple-400">
                                        Exam / Focus Mode
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                                        Timed tests with browser focus tracking in Warning & Strict modes.
                                    </p>
                                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-400">
                                        Launch Test <ArrowRight size={12} />
                                    </span>
                                </Link>

                                <Link
                                    to="/study-planner"
                                    className="group rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-emerald-500/50 hover:bg-slate-800/80"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-400 group-hover:scale-105 transition">
                                        <Calendar size={20} />
                                    </div>
                                    <h3 className="mt-3 font-semibold text-white group-hover:text-emerald-400">
                                        Rule-Based Study Planner
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                                        Custom daily timetable with task tracking based on your exam date.
                                    </p>
                                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                                        View Schedule <ArrowRight size={12} />
                                    </span>
                                </Link>

                                <Link
                                    to="/accessibility"
                                    className="group rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-amber-500/50 hover:bg-slate-800/80"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600/20 text-amber-400 group-hover:scale-105 transition">
                                        <Sliders size={20} />
                                    </div>
                                    <h3 className="mt-3 font-semibold text-white group-hover:text-amber-400">
                                        Accessibility Center
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                                        Text size, dyslexia fonts, speech read-aloud, and high contrast controls.
                                    </p>
                                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                                        Tune Preferences <ArrowRight size={12} />
                                    </span>
                                </Link>
                            </div>
                        </section>

                        {/* Recent Quiz Results */}
                        <section className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-white">Recent Quiz Attempts</h2>
                                    <p className="text-xs text-slate-400">Live records from your browser storage</p>
                                </div>
                                <Link
                                    to="/quizzes"
                                    className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                                >
                                    View All →
                                </Link>
                            </div>

                            {quizResults.length === 0 ? (
                                <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">
                                    No quizzes taken yet. Visit the Quizzes page to start your practice.
                                </div>
                            ) : (
                                <div className="mt-4 divide-y divide-white/5">
                                    {quizResults.slice(0, 4).map((q) => (
                                        <div key={q.id} className="flex items-center justify-between py-3.5">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-semibold text-white">{q.topic}</p>
                                                    {q.mode === "exam" && (
                                                        <span className="rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] text-purple-400 border border-purple-500/20">
                                                            Exam Mode
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    {q.date} • {q.score}/{q.totalQuestions} questions correct
                                                </p>
                                            </div>
                                            <span
                                                className={`rounded-xl px-2.5 py-1 text-xs font-bold ${q.percentage >= 70
                                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                                    : q.percentage >= 50
                                                        ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                                                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                                                    }`}
                                            >
                                                {q.percentage}%
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right Col: Subject Mastery Progress & Active Study Plan */}
                    <div className="space-y-8">
                        {/* Topic Mastery Progress Cards */}
                        <section className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                                <Award className="text-yellow-400" size={18} />
                                <h2 className="text-lg font-bold text-white">Subject Mastery</h2>
                            </div>

                            <div className="mt-4 space-y-4">
                                {subjectStats.map((sub) => (
                                    <div key={sub.name}>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-slate-200">{sub.name}</span>
                                            <span className="text-slate-400">
                                                {sub.count > 0 ? `${sub.avg}% (${sub.count} tests)` : "Not tested yet"}
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${sub.avg >= 70
                                                    ? "bg-emerald-500"
                                                    : sub.avg >= 50
                                                        ? "bg-blue-500"
                                                        : sub.count > 0
                                                            ? "bg-amber-500"
                                                            : "bg-slate-700"
                                                    }`}
                                                style={{ width: `${sub.count > 0 ? Math.max(sub.avg, 10) : 0}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Active Study Plan Preview */}
                        <section className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                <div className="flex items-center gap-2">
                                    <Calendar className="text-blue-400" size={18} />
                                    <h2 className="text-lg font-bold text-white">Study Plan</h2>
                                </div>
                                <Link
                                    to="/study-planner"
                                    className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                                >
                                    {studyPlan ? "Open" : "Create"} →
                                </Link>
                            </div>

                            {studyPlan ? (
                                <div className="mt-4">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-white">{studyPlan.subject}</span>
                                        <span className="text-slate-400">Exam: {studyPlan.examDate}</span>
                                    </div>
                                    <p className="mt-2 text-xs text-slate-400">
                                        Daily goal: {studyPlan.dailyHours} hrs/day • Focus: {studyPlan.weakAreas || "General"}
                                    </p>
                                    <div className="mt-4 space-y-2">
                                        {studyPlan.days.slice(0, 3).map((d) => (
                                            <div
                                                key={d.day}
                                                className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-950/60 p-2.5 text-xs"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2
                                                        size={14}
                                                        className={d.completed ? "text-emerald-400" : "text-slate-600"}
                                                    />
                                                    <span className={d.completed ? "line-through text-slate-500" : "text-slate-200"}>
                                                        Day {d.day}: {d.topic}
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-slate-500">{d.duration}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-4 text-center">
                                    <p className="text-xs text-slate-400">
                                        No active study plan generated. Set your target exam date to create one.
                                    </p>
                                    <Link
                                        to="/study-planner"
                                        className="mt-3 inline-block rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                                    >
                                        Generate Plan
                                    </Link>
                                </div>
                            )}
                        </section>
                        {/* ASK TEACHER */}
                        <section className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="border-b border-white/10 pb-4">
                                <h2 className="text-lg font-bold text-white">
                                    Ask Your Teacher
                                </h2>

                                <p className="text-xs text-slate-400 mt-1">
                                    Have a doubt? Ask your teacher directly.
                                </p>
                            </div>

                            <div className="mt-4 space-y-3">
                                <select
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 text-sm text-white"
                                >
                                    <option value="">Select Subject</option>
                                    <option value="Java">Java</option>
                                    <option value="DSA">DSA</option>
                                    <option value="DBMS">DBMS</option>
                                    <option value="Operating Systems">
                                        Operating Systems
                                    </option>
                                    <option value="Computer Networks">
                                        Computer Networks
                                    </option>
                                    <option value="Other">Other</option>
                                </select>

                                <textarea
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    placeholder="Write your question..."
                                    className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 text-sm text-white min-h-28"
                                />

                                {doubtError && (
                                    <p className="text-sm text-red-400">
                                        {doubtError}
                                    </p>
                                )}

                                {doubtMessage && (
                                    <p className="text-sm text-green-400">
                                        {doubtMessage}
                                    </p>
                                )}

                                <button
                                    onClick={submitDoubt}
                                    disabled={submittingDoubt}
                                    className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                                >
                                    {submittingDoubt ? "Submitting..." : "Ask Teacher"}
                                </button>
                            </div>
                        </section>

                        {/* MY DOUBTS */}
                        <section className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <h2 className="text-lg font-bold text-white">
                                My Doubts
                            </h2>

                            {doubts.length === 0 ? (
                                <p className="mt-4 text-sm text-slate-500">
                                    You haven't asked any doubts yet.
                                </p>
                            ) : (
                                <div className="mt-4 space-y-4">
                                    {doubts.slice(0, 5).map((doubt) => (
                                        <div
                                            key={doubt.id}
                                            className="rounded-xl border border-white/10 bg-slate-950/60 p-4"
                                        >
                                            <p className="text-xs text-blue-400">
                                                {doubt.subject}
                                            </p>

                                            <p className="mt-2 text-sm text-white">
                                                {doubt.question}
                                            </p>

                                            {doubt.teacher_reply ? (
                                                <div className="mt-3 rounded-lg bg-green-500/10 border border-green-500/20 p-3">
                                                    <p className="text-xs font-semibold text-green-400">
                                                        Teacher Answer
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-300">
                                                        {doubt.teacher_reply}
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="mt-3 text-xs text-yellow-400">
                                                    Waiting for teacher response...
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                        {/* Community Link Banner */}
                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400">
                                    <Users size={20} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Student Community</h3>
                                    <p className="text-xs text-slate-400">Share notes and ask questions</p>
                                </div>
                            </div>
                            <Link
                                to="/student-community"
                                className="mt-4 block w-full rounded-xl bg-slate-800 py-2.5 text-center text-xs font-semibold text-white hover:bg-slate-700"
                            >
                                Visit Community Portal
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}