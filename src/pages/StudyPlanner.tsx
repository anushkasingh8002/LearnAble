import { useState, useEffect } from "react";
import {
    Calendar,
    Sparkles,
    CheckCircle2,
    RotateCcw,
    BookOpen,
    Clock,
    Target,
} from "lucide-react";
import StudentNav from "../components/StudentNav";
import {
    getStudyPlan,
    saveStudyPlan,
} from "../utils/storage";
import type { StudyPlan, StudyPlanDay } from "../types";

export default function StudyPlanner() {
    const [subject, setSubject] = useState("Java");
    const [examDate, setExamDate] = useState("");
    const [dailyHours, setDailyHours] = useState(2);
    const [weakAreas, setWeakAreas] = useState("");

    const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);

    useEffect(() => {
        const existing = getStudyPlan();
        if (existing) {
            setActivePlan(existing);
            setSubject(existing.subject);
            setExamDate(existing.examDate);
            setDailyHours(existing.dailyHours);
            setWeakAreas(existing.weakAreas);
        } else {
            // Default exam date = 7 days from now
            const future = new Date();
            future.setDate(future.getDate() + 7);
            setExamDate(future.toISOString().split("T")[0]);
        }
    }, []);

    // Rule-based plan generator
    const handleGeneratePlan = () => {
        if (!subject.trim()) {
            alert("Please specify a subject.");
            return;
        }

        // Calculate days between today and exam date
        let targetDays = 7;
        if (examDate) {
            const today = new Date();
            const target = new Date(examDate);
            const diffTime = target.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays > 0) {
                targetDays = Math.min(Math.max(diffDays, 3), 14); // sensible 3-14 days range
            }
        }

        const days: StudyPlanDay[] = [];
        const focusArea = weakAreas.trim() || "Core Concepts & Fundamentals";

        const templateTasks = [
            {
                topic: `${subject} Architecture & Core Foundations`,
                task: `Read summary notes in Study Materials; build a 1-page visual cheat-sheet of key definitions and principles.`,
            },
            {
                topic: `Deep Dive: ${focusArea}`,
                task: `Dedicated revision session targeting weak points. Ask LearnAble AI for step-by-step code and concept simplifications.`,
            },
            {
                topic: `Practical Problem Solving & Exercises`,
                task: `Implement 3-5 core coding problems or write SQL queries hands-on to build muscle memory.`,
            },
            {
                topic: `Active Assessment: Practice Quizzes`,
                task: `Take 2 topic assessments in LearnAble Quizzes. Review any incorrect answers and read provided explanations.`,
            },
            {
                topic: `Peer Review & Doubt Clarification`,
                task: `Review teacher-approved notes in Student Community. Submit remaining questions to teacher in Student Doubts.`,
            },
            {
                topic: `Weak Area Consolidation & Formula Drill`,
                task: `Intensive drill on ${focusArea}. Re-test concepts using AI Assistant practice questions.`,
            },
            {
                topic: `Simulated Exam Mode Final Mock`,
                task: `Take a timed exam in LearnAble Exam Mode without leaving the tab. Review your focus score and readiness.`,
            },
        ];

        for (let i = 1; i <= targetDays; i++) {
            const template = templateTasks[(i - 1) % templateTasks.length];
            days.push({
                day: i,
                topic: template.topic,
                duration: `${dailyHours} hour${dailyHours > 1 ? "s" : ""}`,
                task: template.task,
                completed: false,
            });
        }

        const newPlan: StudyPlan = {
            id: Date.now().toString(),
            subject,
            examDate: examDate || "Upcoming Exam",
            dailyHours,
            weakAreas,
            createdAt: new Date().toLocaleDateString(),
            days,
        };

        saveStudyPlan(newPlan);
        setActivePlan(newPlan);
    };

    const handleToggleDay = (dayNum: number) => {
        if (!activePlan) return;

        const updatedDays = activePlan.days.map((d) =>
            d.day === dayNum ? { ...d, completed: !d.completed } : d
        );

        const updatedPlan: StudyPlan = {
            ...activePlan,
            days: updatedDays,
        };

        setActivePlan(updatedPlan);
        saveStudyPlan(updatedPlan);
    };

    const handleResetPlan = () => {
        if (confirm("Are you sure you want to reset your study plan?")) {
            saveStudyPlan(null);
            setActivePlan(null);
        }
    };

    const completedDaysCount = activePlan ? activePlan.days.filter((d) => d.completed).length : 0;
    const progressPercent = activePlan && activePlan.days.length > 0
        ? Math.round((completedDaysCount / activePlan.days.length) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <StudentNav />

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        <Calendar size={16} /> Roadmap & Productivity
                    </div>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
                        Study Planner
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Generate a structured, rule-based daily study plan customized to your exam date and weak areas.
                    </p>
                </div>

                {!activePlan ? (
                    /* Plan Creator Form */
                    <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8 shadow-xl">
                        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-400">
                                <Sparkles size={20} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">Create Your Study Roadmap</h2>
                                <p className="text-xs text-slate-400">Set your goals and let LearnAble craft an actionable timetable</p>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-6 sm:grid-cols-2">
                            {/* Subject */}
                            <div>
                                <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Target Subject
                                </label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="e.g. Java OOP, DBMS, DSA"
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                                />
                            </div>

                            {/* Exam Date */}
                            <div>
                                <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Exam / Target Date
                                </label>
                                <input
                                    type="date"
                                    value={examDate}
                                    onChange={(e) => setExamDate(e.target.value)}
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                                />
                            </div>

                            {/* Daily Available Hours */}
                            <div>
                                <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Daily Available Study Time
                                </label>
                                <select
                                    value={dailyHours}
                                    onChange={(e) => setDailyHours(Number(e.target.value))}
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                                >
                                    <option value={1}>1 Hour / day (Light)</option>
                                    <option value={2}>2 Hours / day (Balanced)</option>
                                    <option value={3}>3 Hours / day (Focused)</option>
                                    <option value={4}>4 Hours / day (Intensive)</option>
                                    <option value={6}>6 Hours / day (Bootcamp)</option>
                                </select>
                            </div>

                            {/* Weak Areas */}
                            <div>
                                <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Weak Areas / Focus Topics
                                </label>
                                <input
                                    type="text"
                                    value={weakAreas}
                                    onChange={(e) => setWeakAreas(e.target.value)}
                                    placeholder="e.g. Recursion, Normalization, Paging"
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleGeneratePlan}
                            className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-500"
                        >
                            <Sparkles size={16} /> Generate Study Plan
                        </button>
                    </div>
                ) : (
                    /* Active Plan View */
                    <div className="space-y-6">
                        {/* Progress Overview Card */}
                        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 p-6 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                                            {activePlan.subject}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            Exam Target: {activePlan.examDate}
                                        </span>
                                    </div>
                                    <h2 className="mt-2 text-2xl font-bold text-white">
                                        Active Study Roadmap
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-300">
                                        {activePlan.dailyHours} hrs/day • Focus: {activePlan.weakAreas || "General Foundations"}
                                    </p>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <span className="text-3xl font-extrabold text-emerald-400">{progressPercent}%</span>
                                        <p className="text-[11px] text-slate-400">
                                            {completedDaysCount} of {activePlan.days.length} Days Done
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleResetPlan}
                                        className="rounded-xl border border-white/10 bg-slate-800 p-3 text-slate-400 hover:bg-slate-700 hover:text-white"
                                        title="Create New Plan"
                                    >
                                        <RotateCcw size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                                <div
                                    className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>

                        {/* Daily Schedule List */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <BookOpen size={18} className="text-emerald-400" />
                                Daily Schedule & Milestones
                            </h3>

                            <div className="space-y-3">
                                {activePlan.days.map((d) => (
                                    <div
                                        key={d.day}
                                        className={`rounded-2xl border p-5 transition ${
                                            d.completed
                                                ? "border-emerald-500/30 bg-emerald-950/20"
                                                : "border-white/10 bg-slate-900"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleDay(d.day)}
                                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                                                        d.completed
                                                            ? "border-emerald-500 bg-emerald-600 text-white"
                                                            : "border-white/20 bg-slate-800 text-transparent hover:border-emerald-500"
                                                    }`}
                                                >
                                                    <CheckCircle2 size={16} />
                                                </button>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                                                            Day {d.day}
                                                        </span>
                                                        <span className="text-slate-500">•</span>
                                                        <span className="flex items-center gap-1 text-xs text-slate-400">
                                                            <Clock size={12} /> {d.duration}
                                                        </span>
                                                    </div>
                                                    <h4
                                                        className={`mt-1 font-semibold text-sm ${
                                                            d.completed ? "line-through text-slate-400" : "text-white"
                                                        }`}
                                                    >
                                                        {d.topic}
                                                    </h4>
                                                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                                                        {d.task}
                                                    </p>
                                                </div>
                                            </div>

                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                                    d.completed
                                                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                                        : "bg-slate-800 text-slate-400"
                                                }`}
                                            >
                                                {d.completed ? "Done" : "Pending"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between border-t border-white/10 pt-4">
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Target size={14} className="text-emerald-400" /> Plan saved to local profile
                            </span>
                            <button
                                onClick={handleResetPlan}
                                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                            >
                                <RotateCcw size={14} /> Reset & Create New Plan
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
