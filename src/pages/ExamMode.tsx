import { useState, useEffect, useRef } from "react";
import {
    Timer,
    AlertTriangle,
    Shield,
    CheckCircle2,
    XCircle,
    ArrowLeft,
    ArrowRight,
    Award,
    RotateCcw,
    Lock,
    EyeOff,
    Clock,
    FileText,
} from "lucide-react";

import StudentNav from "../components/StudentNav";
import { QUESTION_BANK } from "../data/quizQuestions";
import type { QuestionData } from "../data/quizQuestions";

import {
    getTeacherQuizzes,
    saveQuizResult,
} from "../utils/storage";

import type { TeacherQuiz, QuizResult } from "../types";

export default function ExamMode() {
    const [selectedSubject, setSelectedSubject] = useState("Java");

    const [examDurationMinutes, setExamDurationMinutes] = useState(5);

    const [focusModeType, setFocusModeType] =
        useState<"warning" | "strict">("warning");

    const [strictViolationLimit] = useState(3);

    const [examStarted, setExamStarted] = useState(false);
    const [examSubmitted, setExamSubmitted] = useState(false);

    const [autoSubmittedReason, setAutoSubmittedReason] =
        useState<string | null>(null);

    const [questions, setQuestions] = useState<QuestionData[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    const [answers, setAnswers] =
        useState<Record<number, number>>({});

    const [secondsLeft, setSecondsLeft] = useState(0);
    const [totalDurationSeconds, setTotalDurationSeconds] = useState(0);

    const [violationsCount, setViolationsCount] = useState(0);

    const [violationLogs, setViolationLogs] =
        useState<string[]>([]);

    const [showWarningModal, setShowWarningModal] =
        useState(false);

    const [teacherQuizzes, setTeacherQuizzes] =
        useState<TeacherQuiz[]>([]);

    const timerRef =
        useRef<ReturnType<typeof setInterval> | null>(null);

    // Prevent duplicate browser events from creating
    // multiple violations at exactly the same time.
    const violationLockRef = useRef(false);

    // Always contains the latest violation count.
    const violationsCountRef = useRef(0);

    // Prevent handleSubmitExam from running more than once.
    const submissionLockRef = useRef(false);

    // --------------------------------------------------
    // Load teacher quizzes
    // --------------------------------------------------

    useEffect(() => {
        setTeacherQuizzes(getTeacherQuizzes());
    }, []);

    // --------------------------------------------------
    // Enter fullscreen
    // --------------------------------------------------

    const enterFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            }
        } catch (error) {
            console.error(
                "Fullscreen request failed:",
                error
            );
        }
    };

    // --------------------------------------------------
    // Exit fullscreen
    // --------------------------------------------------

    const exitFullscreen = async () => {
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error(
                "Fullscreen exit failed:",
                error
            );
        }
    };

    // --------------------------------------------------
    // Start Exam
    // --------------------------------------------------

    const handleStartExam = async () => {
        let pool: QuestionData[] = [];

        const matchedTeacherQuiz =
            teacherQuizzes.find(
                (tq) => tq.id === selectedSubject
            );

        if (matchedTeacherQuiz) {
            pool = matchedTeacherQuiz.questions.map(
                (q, idx) => ({
                    id: `tq-${matchedTeacherQuiz.id}-${idx}`,
                    topic: "Java",
                    difficulty: "Medium",
                    question: q.question,
                    options: [
                        q.options[0] || "",
                        q.options[1] || "",
                        q.options[2] || "",
                        q.options[3] || "",
                    ] as [
                            string,
                            string,
                            string,
                            string
                        ],
                    correctAnswer: q.correctAnswer,
                    explanation:
                        q.explanation ||
                        "Teacher standard solution.",
                })
            );
        } else {
            pool = QUESTION_BANK.filter(
                (q) => q.topic === selectedSubject
            );

            if (pool.length === 0) {
                pool = QUESTION_BANK.slice(0, 5);
            }
        }

        const totalSecs =
            examDurationMinutes * 60;

        // Reset exam data
        setQuestions(pool);
        setAnswers({});
        setCurrentQuestionIndex(0);

        setViolationsCount(0);
        violationsCountRef.current = 0;

        setViolationLogs([]);

        setShowWarningModal(false);

        setAutoSubmittedReason(null);

        setExamSubmitted(false);

        setSecondsLeft(totalSecs);
        setTotalDurationSeconds(totalSecs);

        // IMPORTANT:
        // Reset submission lock before every new exam.
        submissionLockRef.current = false;

        // Reset violation lock.
        violationLockRef.current = false;

        setExamStarted(true);

        // Enter fullscreen directly from the button action.
        await enterFullscreen();
    };

    // --------------------------------------------------
    // Submit Exam
    // --------------------------------------------------

    const handleSubmitExam = async (
        reason?: string
    ) => {
        // VERY IMPORTANT:
        // Prevent multiple submissions caused by
        // timer + blur + visibility + fullscreen events.
        if (submissionLockRef.current) {
            return;
        }

        if (!examStarted || examSubmitted) {
            return;
        }

        submissionLockRef.current = true;

        // Stop timer immediately.
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        // Close warning modal.
        setShowWarningModal(false);

        let correct = 0;

        questions.forEach((q, idx) => {
            if (
                answers[idx] ===
                q.correctAnswer
            ) {
                correct++;
            }
        });

        const percentage =
            questions.length > 0
                ? Math.round(
                    (correct /
                        questions.length) *
                    100
                )
                : 0;

        const newResult: QuizResult = {
            id: Date.now().toString(),

            topic: `${selectedSubject} Exam (${focusModeType === "strict"
                ? "Strict"
                : "Warning"
                } Focus)`,

            difficulty: "Medium",

            score: correct,

            totalQuestions:
                questions.length,

            percentage,

            date: new Date().toLocaleDateString(
                "en-US",
                {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                }
            ),

            mode: "exam",

            // IMPORTANT:
            // Use REF, not React state.
            violations:
                violationsCountRef.current,

            timeSpentSeconds:
                totalDurationSeconds -
                secondsLeft,
        };

        saveQuizResult(newResult);

        if (reason) {
            setAutoSubmittedReason(reason);
        }

        setExamSubmitted(true);

        // Exit fullscreen after submission.
        await exitFullscreen();
    };

    // --------------------------------------------------
    // Countdown Timer
    // --------------------------------------------------

    useEffect(() => {
        if (
            !examStarted ||
            examSubmitted
        ) {
            return;
        }

        timerRef.current = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    if (timerRef.current) {
                        clearInterval(
                            timerRef.current
                        );

                        timerRef.current = null;
                    }

                    // Timer auto-submit.
                    handleSubmitExam(
                        "Time expired! Your exam has been automatically submitted."
                    );

                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) {
                clearInterval(
                    timerRef.current
                );

                timerRef.current = null;
            }
        };
    }, [examStarted, examSubmitted]);

    // --------------------------------------------------
    // Register Focus Violation
    // --------------------------------------------------

    const registerViolation = (
        reason: string
    ) => {
        // Ignore violations when exam isn't active.
        if (
            !examStarted ||
            examSubmitted
        ) {
            return;
        }

        // Ignore if submission has already started.
        if (submissionLockRef.current) {
            return;
        }

        // Ignore duplicate events occurring
        // from the same focus change.
        if (violationLockRef.current) {
            return;
        }

        // IMPORTANT:
        // Never allow the count to exceed 3
        // in strict mode.
        if (
            focusModeType === "strict" &&
            violationsCountRef.current >=
            strictViolationLimit
        ) {
            return;
        }

        violationLockRef.current = true;

        const timestamp =
            new Date().toLocaleTimeString();

        // Calculate the NEW count immediately.
        const newCount =
            violationsCountRef.current + 1;

        // Update ref immediately.
        violationsCountRef.current =
            newCount;

        // Update UI.
        setViolationsCount(newCount);

        // Add log.
        setViolationLogs((logs) => [
            ...logs,
            `${reason} at ${timestamp}`,
        ]);

        // --------------------------------------------------
        // STRICT MODE
        // THIRD VIOLATION = IMMEDIATE SUBMISSION
        // --------------------------------------------------

        if (
            focusModeType === "strict" &&
            newCount >= strictViolationLimit
        ) {
            // Close warning immediately.
            setShowWarningModal(false);

            // Submit immediately.
            handleSubmitExam(
                `Strict Mode Violation Limit (${strictViolationLimit}) reached. Exam automatically terminated and submitted.`
            );

            // Keep lock permanently because exam
            // is being submitted.
            return;
        }

        // --------------------------------------------------
        // Warning / First two strict violations
        // --------------------------------------------------

        setShowWarningModal(true);

        // Allow a NEW focus event after 1.5 seconds.
        setTimeout(() => {
            violationLockRef.current = false;
        }, 1500);
    };

    // --------------------------------------------------
    // Tab switching / minimizing / window focus
    // --------------------------------------------------

    useEffect(() => {
        if (
            !examStarted ||
            examSubmitted
        ) {
            return;
        }

        const handleVisibilityChange = () => {
            if (
                document.visibilityState ===
                "hidden"
            ) {
                registerViolation(
                    "Tab switched, browser minimized, or exam window became hidden"
                );
            }
        };

        const handleWindowBlur = () => {
            registerViolation(
                "Exam window lost focus or another window/application was activated"
            );
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        window.addEventListener(
            "blur",
            handleWindowBlur
        );

        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            window.removeEventListener(
                "blur",
                handleWindowBlur
            );
        };
    }, [
        examStarted,
        examSubmitted,
        focusModeType,
    ]);

    // --------------------------------------------------
    // Fullscreen monitoring
    // --------------------------------------------------

    useEffect(() => {
        if (
            !examStarted ||
            examSubmitted
        ) {
            return;
        }

        const handleFullscreenChange =
            () => {
                if (
                    !document.fullscreenElement
                ) {
                    registerViolation(
                        "Fullscreen mode was exited"
                    );
                }
            };

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, [
        examStarted,
        examSubmitted,
        focusModeType,
    ]);

    // --------------------------------------------------
    // Keyboard shortcuts
    // --------------------------------------------------

    useEffect(() => {
        if (
            !examStarted ||
            examSubmitted
        ) {
            return;
        }

        const handleKeyDown = (
            event: KeyboardEvent
        ) => {
            // F11
            if (event.key === "F11") {
                event.preventDefault();

                registerViolation(
                    "Attempted to change fullscreen mode"
                );

                return;
            }

            // Ctrl + T
            if (
                event.ctrlKey &&
                event.key.toLowerCase() ===
                "t"
            ) {
                event.preventDefault();

                registerViolation(
                    "Attempted to open a new browser tab"
                );

                return;
            }

            // Ctrl + W
            if (
                event.ctrlKey &&
                event.key.toLowerCase() ===
                "w"
            ) {
                event.preventDefault();

                registerViolation(
                    "Attempted to close the exam tab"
                );

                return;
            }

            // Ctrl + Shift + Tab
            if (
                event.ctrlKey &&
                event.shiftKey &&
                event.key === "Tab"
            ) {
                event.preventDefault();

                registerViolation(
                    "Attempted to switch browser tabs"
                );

                return;
            }

            // Ctrl + Tab
            if (
                event.ctrlKey &&
                event.key === "Tab"
            ) {
                event.preventDefault();

                registerViolation(
                    "Attempted to switch browser tabs"
                );

                return;
            }

            // Escape
            if (event.key === "Escape") {
                event.preventDefault();

                registerViolation(
                    "Attempted to exit fullscreen mode"
                );
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [
        examStarted,
        examSubmitted,
        focusModeType,
    ]);

    // --------------------------------------------------
    // Format time
    // --------------------------------------------------

    const formatTime = (
        secs: number
    ) => {
        const m = Math.floor(
            secs / 60
        );

        const s = secs % 60;

        return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""
            }${s}`;
    };

    const currentQ =
        questions[currentQuestionIndex];

    const currentScore =
        questions.reduce(
            (acc, q, idx) => {
                return answers[idx] ===
                    q.correctAnswer
                    ? acc + 1
                    : acc;
            },
            0
        );

    const percentage =
        questions.length > 0
            ? Math.round(
                (currentScore /
                    questions.length) *
                100
            )
            : 0;

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Hide navigation during active exam */}
            {!examStarted ||
                examSubmitted ? (
                <StudentNav />
            ) : null}

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">

                {/* ==================================================
                    SETUP SCREEN
                ================================================== */}

                {!examStarted ? (
                    <div className="space-y-8">

                        <div>
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400">
                                <Timer size={16} />
                                Assessment Focus
                            </div>

                            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
                                Exam & Focus Mode
                            </h1>

                            <p className="mt-2 text-sm text-slate-400">
                                Practice under realistic test conditions with fullscreen exam monitoring and customizable focus rules.
                            </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8 shadow-xl">

                            <h2 className="text-xl font-bold text-white mb-6">
                                Test Configuration
                            </h2>

                            <div className="grid gap-6 sm:grid-cols-3">

                                {/* SUBJECT */}

                                <div>
                                    <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        Select Subject / Quiz
                                    </label>

                                    <select
                                        value={
                                            selectedSubject
                                        }
                                        onChange={(e) =>
                                            setSelectedSubject(
                                                e.target.value
                                            )
                                        }
                                        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                                    >
                                        <optgroup label="Standard Subjects">

                                            <option value="Java">
                                                Java Programming
                                            </option>

                                            <option value="DSA">
                                                Data Structures & Algorithms
                                            </option>

                                            <option value="DBMS">
                                                Database Management (DBMS)
                                            </option>

                                            <option value="Operating Systems">
                                                Operating Systems
                                            </option>

                                            <option value="Computer Networks">
                                                Computer Networks
                                            </option>

                                        </optgroup>

                                        {teacherQuizzes.length >
                                            0 && (
                                                <optgroup label="Teacher Quizzes">

                                                    {teacherQuizzes.map(
                                                        (
                                                            tq
                                                        ) => (
                                                            <option
                                                                key={
                                                                    tq.id
                                                                }
                                                                value={
                                                                    tq.id
                                                                }
                                                            >
                                                                {
                                                                    tq.title
                                                                }{" "}
                                                                (
                                                                {
                                                                    tq.subject
                                                                }
                                                                )
                                                            </option>
                                                        )
                                                    )}

                                                </optgroup>
                                            )}
                                    </select>
                                </div>

                                {/* DURATION */}

                                <div>
                                    <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        Test Duration
                                    </label>

                                    <select
                                        value={
                                            examDurationMinutes
                                        }
                                        onChange={(e) =>
                                            setExamDurationMinutes(
                                                Number(
                                                    e.target
                                                        .value
                                                )
                                            )
                                        }
                                        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                                    >
                                        <option value={3}>
                                            3 Minutes (Speed Test)
                                        </option>

                                        <option value={5}>
                                            5 Minutes (Standard)
                                        </option>

                                        <option value={10}>
                                            10 Minutes (Thorough)
                                        </option>

                                        <option value={15}>
                                            15 Minutes (Comprehensive)
                                        </option>
                                    </select>
                                </div>

                                {/* FOCUS MODE */}

                                <div>
                                    <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                        Focus Enforcement
                                    </label>

                                    <div className="mt-2 grid grid-cols-2 gap-2">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFocusModeType(
                                                    "warning"
                                                )
                                            }
                                            className={`rounded-xl border p-2.5 text-xs font-semibold transition ${focusModeType ===
                                                "warning"
                                                ? "border-purple-500 bg-purple-600 text-white"
                                                : "border-white/10 bg-slate-800 text-slate-400 hover:text-white"
                                                }`}
                                        >
                                            Warning Mode
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFocusModeType(
                                                    "strict"
                                                )
                                            }
                                            className={`rounded-xl border p-2.5 text-xs font-semibold transition ${focusModeType ===
                                                "strict"
                                                ? "border-red-500 bg-red-600 text-white"
                                                : "border-white/10 bg-slate-800 text-slate-400 hover:text-white"
                                                }`}
                                        >
                                            Strict Mode
                                        </button>

                                    </div>
                                </div>

                            </div>

                            {/* MODE DESCRIPTION */}

                            <div className="mt-6 rounded-2xl border border-white/5 bg-slate-950 p-4 text-xs text-slate-300">

                                {focusModeType ===
                                    "warning" ? (

                                    <div className="flex items-start gap-2.5">

                                        <AlertTriangle
                                            size={16}
                                            className="text-yellow-400 mt-0.5 shrink-0"
                                        />

                                        <span>
                                            <strong className="text-white">
                                                Warning Mode:
                                            </strong>{" "}
                                            Leaving the exam window or fullscreen mode records a focus violation. You may continue the exam.
                                        </span>

                                    </div>

                                ) : (

                                    <div className="flex items-start gap-2.5">

                                        <Lock
                                            size={16}
                                            className="text-red-400 mt-0.5 shrink-0"
                                        />

                                        <span>
                                            <strong className="text-white">
                                                Strict Mode:
                                            </strong>{" "}
                                            Leaving fullscreen, switching tabs, minimizing, or changing the exam window counts as a violation. After{" "}
                                            <strong>
                                                {
                                                    strictViolationLimit
                                                }{" "}
                                                violations
                                            </strong>
                                            , the exam is automatically submitted.
                                        </span>

                                    </div>

                                )}

                            </div>

                            {/* START */}

                            <button
                                onClick={
                                    handleStartExam
                                }
                                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition hover:bg-purple-500"
                            >
                                <Timer size={16} />
                                Start Test Now
                            </button>

                        </div>

                        {/* PRIVACY */}

                        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">

                            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400 mb-2">
                                <Shield size={18} />
                                Transparent Privacy Guarantee
                            </div>

                            <div className="space-y-2 text-xs text-slate-400 leading-relaxed">

                                <p>
                                    LearnAble strictly honors your privacy rights:
                                </p>

                                <ul className="list-disc pl-5 space-y-1">

                                    <li>
                                        We <strong>do NOT</strong> access other applications running on your machine.
                                    </li>

                                    <li>
                                        We <strong>do NOT</strong> record your computer screen.
                                    </li>

                                    <li>
                                        We <strong>do NOT</strong> turn on or access your webcam/camera.
                                    </li>

                                    <li>
                                        We <strong>do NOT</strong> listen to or record your microphone.
                                    </li>

                                    <li>
                                        Focus monitoring uses standard browser APIs such as visibility, focus, and fullscreen events.
                                    </li>

                                </ul>

                            </div>

                        </div>

                    </div>

                ) : !examSubmitted ? (

                    /* ==================================================
                       ACTIVE EXAM
                    ================================================== */

                    <div className="space-y-6">

                        {/* HEADER */}

                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900 p-4">

                            <div className="flex items-center gap-3">

                                <div
                                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-mono font-bold ${secondsLeft <
                                        60
                                        ? "bg-red-600/20 text-red-400 border border-red-500 animate-pulse"
                                        : "bg-slate-800 text-white border border-white/10"
                                        }`}
                                >
                                    <Clock size={16} />
                                    {formatTime(
                                        secondsLeft
                                    )}
                                </div>

                                <span className="text-xs text-slate-400">
                                    Question{" "}
                                    {currentQuestionIndex +
                                        1}{" "}
                                    of{" "}
                                    {
                                        questions.length
                                    }
                                </span>

                            </div>

                            <div className="flex items-center gap-3">

                                <div
                                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${violationsCount >
                                        0
                                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                        }`}
                                >

                                    <AlertTriangle size={14} />

                                    Focus Violations:{" "}
                                    {violationsCount}

                                    {focusModeType ===
                                        "strict" &&
                                        ` / ${strictViolationLimit}`}

                                </div>

                                <button
                                    onClick={() =>
                                        handleSubmitExam()
                                    }
                                    className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-purple-500"
                                >
                                    Submit Test
                                </button>

                            </div>

                        </div>

                        {/* QUESTION NUMBERS */}

                        <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-slate-900 p-3">

                            {questions.map(
                                (_, idx) => {

                                    const isAnswered =
                                        answers[idx] !==
                                        undefined;

                                    const isCurrent =
                                        currentQuestionIndex ===
                                        idx;

                                    return (
                                        <button
                                            key={idx}
                                            onClick={() =>
                                                setCurrentQuestionIndex(
                                                    idx
                                                )
                                            }
                                            className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${isCurrent
                                                ? "bg-purple-600 text-white ring-2 ring-purple-400"
                                                : isAnswered
                                                    ? "bg-blue-600/40 text-blue-300 border border-blue-500/30"
                                                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                                                }`}
                                        >
                                            {idx + 1}
                                        </button>
                                    );
                                }
                            )}

                        </div>

                        {/* QUESTION */}

                        {currentQ && (

                            <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8">

                                <div className="flex items-start gap-3">

                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-600/20 text-xs font-bold text-purple-400">
                                        {currentQuestionIndex +
                                            1}
                                    </span>

                                    <h3 className="text-lg font-semibold text-white leading-relaxed">
                                        {
                                            currentQ.question
                                        }
                                    </h3>

                                </div>

                                {/* OPTIONS */}

                                <div className="mt-6 space-y-3">

                                    {currentQ.options.map(
                                        (
                                            opt,
                                            optIdx
                                        ) => {

                                            const isSelected =
                                                answers[
                                                currentQuestionIndex
                                                ] ===
                                                optIdx;

                                            return (
                                                <button
                                                    key={
                                                        optIdx
                                                    }
                                                    type="button"
                                                    onClick={() =>
                                                        setAnswers(
                                                            (
                                                                prev
                                                            ) => ({
                                                                ...prev,
                                                                [currentQuestionIndex]:
                                                                    optIdx,
                                                            })
                                                        )
                                                    }
                                                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm transition ${isSelected
                                                        ? "border-purple-500 bg-purple-600/20 text-purple-200 ring-1 ring-purple-500 font-medium"
                                                        : "border-white/10 bg-slate-950/60 text-slate-300 hover:bg-slate-800"
                                                        }`}
                                                >

                                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-semibold">
                                                        {String.fromCharCode(
                                                            65 +
                                                            optIdx
                                                        )}
                                                    </span>

                                                    <span className="flex-1">
                                                        {
                                                            opt
                                                        }
                                                    </span>

                                                </button>
                                            );
                                        }
                                    )}

                                </div>

                                {/* PREVIOUS / NEXT */}

                                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4">

                                    <button
                                        type="button"
                                        disabled={
                                            currentQuestionIndex ===
                                            0
                                        }
                                        onClick={() =>
                                            setCurrentQuestionIndex(
                                                (
                                                    prev
                                                ) =>
                                                    Math.max(
                                                        0,
                                                        prev -
                                                        1
                                                    )
                                            )
                                        }
                                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
                                    >
                                        <ArrowLeft
                                            size={14}
                                        />
                                        Previous
                                    </button>

                                    <button
                                        type="button"
                                        disabled={
                                            currentQuestionIndex ===
                                            questions.length -
                                            1
                                        }
                                        onClick={() =>
                                            setCurrentQuestionIndex(
                                                (
                                                    prev
                                                ) =>
                                                    Math.min(
                                                        questions.length -
                                                        1,
                                                        prev +
                                                        1
                                                    )
                                            )
                                        }
                                        className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-purple-500 disabled:opacity-40"
                                    >
                                        Next
                                        <ArrowRight
                                            size={14}
                                        />
                                    </button>

                                </div>

                            </div>

                        )}

                        {/* WARNING MODAL */}

                        {showWarningModal && (

                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">

                                <div className="max-w-md w-full rounded-3xl border border-yellow-500/40 bg-slate-900 p-6 text-center shadow-2xl">

                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-500/20 text-yellow-400">
                                        <AlertTriangle
                                            size={32}
                                        />
                                    </div>

                                    <h3 className="mt-4 text-xl font-bold text-white">
                                        Focus Violation Detected
                                    </h3>

                                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                                        You left the exam window, switched tabs, minimized the browser, or exited fullscreen.
                                    </p>

                                    <p className="mt-2 text-xs font-semibold text-yellow-400">

                                        Total Recorded Violations:{" "}

                                        {violationsCount}

                                        {focusModeType ===
                                            "strict" &&
                                            ` / ${strictViolationLimit}`}

                                    </p>

                                    <button
                                        onClick={() =>
                                            setShowWarningModal(
                                                false
                                            )
                                        }
                                        className="mt-6 w-full rounded-xl bg-yellow-500 py-3 text-xs font-bold text-black transition hover:bg-yellow-400"
                                    >
                                        Return to Exam
                                    </button>

                                </div>

                            </div>

                        )}

                    </div>

                ) : (

                    /* ==================================================
                       RESULT SCREEN
                    ================================================== */

                    <div className="space-y-6">

                        {/* AUTO SUBMISSION MESSAGE */}

                        {autoSubmittedReason && (

                            <div className="rounded-2xl border border-red-500/40 bg-red-950/30 p-4 text-xs text-red-300 flex items-center gap-3">

                                <EyeOff
                                    size={18}
                                    className="shrink-0 text-red-400"
                                />

                                <div>

                                    <span className="font-bold text-white">
                                        System Notification:{" "}
                                    </span>

                                    {
                                        autoSubmittedReason
                                    }

                                </div>

                            </div>

                        )}

                        {/* RESULT HEADER */}

                        <div className="rounded-3xl border border-purple-500/30 bg-gradient-to-r from-purple-900/40 via-slate-900 to-indigo-900/40 p-6 sm:p-8">

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">

                                <div className="flex items-center gap-4">

                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-xl shadow-purple-600/30">
                                        <Award size={32} />
                                    </div>

                                    <div>

                                        <h2 className="text-2xl font-bold text-white">
                                            Exam Completed
                                        </h2>

                                        <p className="text-xs text-slate-300 mt-1">
                                            Score:{" "}
                                            {
                                                currentScore
                                            }{" "}
                                            of{" "}
                                            {
                                                questions.length
                                            }{" "}
                                            questions (
                                            {
                                                percentage
                                            }%)
                                        </p>

                                    </div>

                                </div>

                                <div className="flex items-center gap-6">

                                    <div className="text-right">

                                        <span className="text-3xl font-extrabold text-purple-400">
                                            {
                                                percentage
                                            }%
                                        </span>

                                        <p className="text-[11px] text-slate-400">
                                            Final Grade
                                        </p>

                                    </div>

                                    <div className="text-right border-l border-white/10 pl-6">

                                        <span
                                            className={`text-2xl font-bold ${violationsCount ===
                                                0
                                                ? "text-emerald-400"
                                                : "text-amber-400"
                                                }`}
                                        >
                                            {
                                                violationsCount
                                            }
                                        </span>

                                        <p className="text-[11px] text-slate-400">
                                            Focus Violations
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* FOCUS SUMMARY */}

                        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">

                            <h3 className="text-sm font-bold text-white flex items-center gap-2">

                                <FileText
                                    size={16}
                                    className="text-purple-400"
                                />

                                Focus & Integrity Summary

                            </h3>

                            <p className="mt-1 text-xs text-slate-400">

                                Total browser focus changes logged during this test:{" "}

                                {
                                    violationsCount
                                }

                            </p>

                            {violationLogs.length >
                                0 ? (

                                <div className="mt-4 space-y-1.5 max-h-32 overflow-y-auto">

                                    {violationLogs.map(
                                        (
                                            log,
                                            i
                                        ) => (

                                            <div
                                                key={
                                                    i
                                                }
                                                className="rounded-lg bg-slate-950 px-3 py-1.5 text-[11px] text-amber-300 font-mono"
                                            >
                                                [Violation #
                                                {i +
                                                    1}]
                                                {" "}
                                                {
                                                    log
                                                }
                                            </div>

                                        )
                                    )}

                                </div>

                            ) : (

                                <p className="mt-3 text-xs text-emerald-400 flex items-center gap-1.5">

                                    <CheckCircle2
                                        size={14}
                                    />

                                    Perfect focus! No tab switches or distractions detected.

                                </p>

                            )}

                        </div>

                        {/* ANSWER REVIEW */}

                        <div className="space-y-4">

                            <h3 className="text-base font-bold text-white">
                                Answer Review
                            </h3>

                            {questions.map(
                                (q, idx) => {

                                    const userOpt =
                                        answers[
                                        idx
                                        ];

                                    const isCorrect =
                                        userOpt ===
                                        q.correctAnswer;

                                    return (

                                        <div
                                            key={
                                                q.id
                                            }
                                            className={`rounded-2xl border p-5 ${isCorrect
                                                ? "border-emerald-500/20 bg-emerald-950/10"
                                                : "border-red-500/20 bg-red-950/10"
                                                }`}
                                        >

                                            <div className="flex items-start justify-between gap-4">

                                                <span className="text-xs font-semibold text-slate-400">
                                                    Q
                                                    {idx +
                                                        1}
                                                </span>

                                                <p className="flex-1 text-sm font-semibold text-white">
                                                    {
                                                        q.question
                                                    }
                                                </p>

                                                {isCorrect ? (

                                                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">

                                                        <CheckCircle2
                                                            size={
                                                                16
                                                            }
                                                        />

                                                        Correct

                                                    </span>

                                                ) : (

                                                    <span className="flex items-center gap-1 text-xs font-bold text-red-400">

                                                        <XCircle
                                                            size={
                                                                16
                                                            }
                                                        />

                                                        Incorrect

                                                    </span>

                                                )}

                                            </div>

                                            <p className="mt-2 text-xs text-slate-300">

                                                <strong>
                                                    Correct Answer:
                                                </strong>{" "}

                                                {
                                                    q.options[
                                                    q.correctAnswer
                                                    ]
                                                }

                                            </p>

                                            {q.explanation && (

                                                <p className="mt-1 text-xs text-slate-400">
                                                    {
                                                        q.explanation
                                                    }
                                                </p>

                                            )}

                                        </div>

                                    );
                                }
                            )}

                        </div>

                        {/* ACTIONS */}

                        <div className="flex items-center justify-between border-t border-white/10 pt-4">

                            <button
                                onClick={() => {
                                    setExamStarted(
                                        false
                                    );

                                    setExamSubmitted(
                                        false
                                    );

                                    setShowWarningModal(
                                        false
                                    );

                                    setAutoSubmittedReason(
                                        null
                                    );

                                    setViolationsCount(
                                        0
                                    );

                                    violationsCountRef.current = 0;

                                    violationLockRef.current = false;

                                    submissionLockRef.current = false;
                                }}
                                className="flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700"
                            >
                                <RotateCcw
                                    size={14}
                                />

                                Back to Exam Menu
                            </button>

                            <button
                                onClick={
                                    handleStartExam
                                }
                                className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-purple-500"
                            >
                                <RotateCcw
                                    size={14}
                                />

                                Retake Exam
                            </button>

                        </div>

                    </div>

                )}

            </main>
        </div>
    );
}