import { useState, useEffect } from "react";
import {
    Sliders,
    Type,
    Volume2,
    VolumeX,
    Play,
    Pause,
    Square,
    Eye,
    Zap,
    RotateCcw,
    Check,
    Keyboard,
    ShieldAlert,
    Sparkles,
} from "lucide-react";
import StudentNav from "../components/StudentNav";
import {
    getAccessibility,
    saveAccessibility,
    DEFAULT_ACCESSIBILITY,
} from "../utils/storage";
import type { AccessibilitySettings } from "../types";

export default function Accessibility() {
    const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_ACCESSIBILITY);
    const [savedSuccess, setSavedSuccess] = useState(false);

    // Read Aloud State
    const [readText, setReadText] = useState(
        "Welcome to LearnAble. LearnAble is an inclusive, AI-powered learning platform designed to adapt to your personal pace, preferences, and comfort. You can customize text sizing, enable high contrast, and listen to any study material aloud."
    );
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const loaded = getAccessibility();
        setSettings(loaded);
    }, []);

    const updateSetting = <K extends keyof AccessibilitySettings>(
        key: K,
        val: AccessibilitySettings[K]
    ) => {
        const updated = { ...settings, [key]: val };
        setSettings(updated);
        saveAccessibility(updated);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2000);
    };

    const handleReset = () => {
        setSettings(DEFAULT_ACCESSIBILITY);
        saveAccessibility(DEFAULT_ACCESSIBILITY);
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setIsPaused(false);
        }
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2000);
    };

    // SpeechSynthesis logic
    const handleSpeak = () => {
        if (!("speechSynthesis" in window)) {
            alert("Speech Synthesis is not supported in this browser.");
            return;
        }

        if (isPaused) {
            window.speechSynthesis.resume();
            setIsPaused(false);
            setIsSpeaking(true);
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(readText);
        utterance.rate = settings.speechRate || 1.0;

        utterance.onend = () => {
            setIsSpeaking(false);
            setIsPaused(false);
        };

        utterance.onerror = () => {
            setIsSpeaking(false);
            setIsPaused(false);
        };

        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
        setIsPaused(false);
    };

    const handlePause = () => {
        if (window.speechSynthesis && isSpeaking) {
            window.speechSynthesis.pause();
            setIsPaused(true);
            setIsSpeaking(false);
        }
    };

    const handleStop = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setIsPaused(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <StudentNav />

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-6">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                            <Sliders size={16} /> Inclusive Design
                        </div>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
                            Accessibility Center
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            Personalize reading comfort, sensory adjustments, and auditory assistance.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {savedSuccess && (
                            <span className="flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                                <Check size={14} /> Saved & Applied
                            </span>
                        )}
                        <button
                            onClick={handleReset}
                            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        >
                            <RotateCcw size={14} /> Reset Defaults
                        </button>
                    </div>
                </div>

                <div className="mt-8 space-y-8">
                    {/* Controls Grid */}
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* 1. Text Sizing */}
                        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400">
                                    <Type size={18} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-white">Text Size</h2>
                                    <p className="text-xs text-slate-400">Adjust the base font scaling across the app</p>
                                </div>
                            </div>

                            <div className="mt-5 grid grid-cols-3 gap-2.5">
                                {(["small", "medium", "large"] as const).map((size) => (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => updateSetting("textSize", size)}
                                        className={`rounded-xl border py-3 text-xs font-semibold capitalize transition ${
                                            settings.textSize === size
                                                ? "border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                                : "border-white/10 bg-slate-950/60 text-slate-300 hover:bg-slate-800"
                                        }`}
                                    >
                                        {size}
                                        <span className="block mt-1 text-[10px] opacity-75">
                                            {size === "small" ? "14px" : size === "medium" ? "16px" : "18px"}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 2. Line Spacing */}
                        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400">
                                    <Sliders size={18} />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-white">Line Spacing</h2>
                                    <p className="text-xs text-slate-400">Increase vertical reading spacing between lines</p>
                                </div>
                            </div>

                            <div className="mt-5 grid grid-cols-3 gap-2.5">
                                {(["normal", "relaxed", "loose"] as const).map((space) => (
                                    <button
                                        key={space}
                                        type="button"
                                        onClick={() => updateSetting("lineSpacing", space)}
                                        className={`rounded-xl border py-3 text-xs font-semibold capitalize transition ${
                                            settings.lineSpacing === space
                                                ? "border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                                                : "border-white/10 bg-slate-950/60 text-slate-300 hover:bg-slate-800"
                                        }`}
                                    >
                                        {space}
                                        <span className="block mt-1 text-[10px] opacity-75">
                                            {space === "normal" ? "1.5x" : space === "relaxed" ? "1.8x" : "2.1x"}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 3. Dyslexia-Friendly Mode */}
                        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400">
                                            <Sparkles size={18} />
                                        </div>
                                        <div>
                                            <h2 className="text-base font-bold text-white">Dyslexia-Friendly Mode</h2>
                                            <p className="text-xs text-slate-400">High-legibility font with wide letter spacing</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => updateSetting("dyslexiaFont", !settings.dyslexiaFont)}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            settings.dyslexiaFont ? "bg-purple-600" : "bg-slate-700"
                                        }`}
                                        aria-label="Toggle Dyslexia-Friendly Mode"
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                settings.dyslexiaFont ? "translate-x-5" : "translate-x-0"
                                            }`}
                                        />
                                    </button>
                                </div>
                                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                                    Uses heavily weighted baselines and distinct letter shapes to reduce visual crowding and character confusion.
                                </p>
                            </div>
                            <div className="mt-4 rounded-xl border border-white/5 bg-slate-950 p-3 text-xs text-slate-300">
                                Sample Preview: The quick brown fox jumps over the lazy dog.
                            </div>
                        </div>

                        {/* 4. High Contrast & Reduced Motion */}
                        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 flex flex-col justify-between space-y-4">
                            {/* High Contrast */}
                            <div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-400">
                                            <Eye size={18} />
                                        </div>
                                        <div>
                                            <h2 className="text-base font-bold text-white">High Contrast Mode</h2>
                                            <p className="text-xs text-slate-400">Deep blacks & pronounced border outlines</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => updateSetting("highContrast", !settings.highContrast)}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            settings.highContrast ? "bg-emerald-600" : "bg-slate-700"
                                        }`}
                                        aria-label="Toggle High Contrast Mode"
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                settings.highContrast ? "translate-x-5" : "translate-x-0"
                                            }`}
                                        />
                                    </button>
                                </div>
                            </div>

                            <hr className="border-white/10" />

                            {/* Reduced Motion */}
                            <div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600/20 text-amber-400">
                                            <Zap size={18} />
                                        </div>
                                        <div>
                                            <h2 className="text-base font-bold text-white">Reduced Motion</h2>
                                            <p className="text-xs text-slate-400">Minimize animations and moving transitions</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => updateSetting("reducedMotion", !settings.reducedMotion)}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                            settings.reducedMotion ? "bg-amber-600" : "bg-slate-700"
                                        }`}
                                        aria-label="Toggle Reduced Motion"
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                settings.reducedMotion ? "translate-x-5" : "translate-x-0"
                                            }`}
                                        />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 5. Read Aloud Speech Synthesis */}
                    <div className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
                                    <Volume2 size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-white">Read Aloud (Text-to-Speech)</h2>
                                    <p className="text-xs text-slate-400">Listen to study content using browser speech synthesis</p>
                                </div>
                            </div>

                            {/* Speaking indicator */}
                            {isSpeaking && (
                                <span className="flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 animate-pulse border border-blue-500/20">
                                    <span className="h-2 w-2 rounded-full bg-blue-400" /> Speaking...
                                </span>
                            )}
                            {isPaused && (
                                <span className="flex items-center gap-2 rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-400 border border-yellow-500/20">
                                    <Pause size={12} /> Paused
                                </span>
                            )}
                        </div>

                        <div className="mt-5 space-y-4">
                            <div>
                                <label className="text-xs font-medium text-slate-400">
                                    Text to Read:
                                </label>
                                <textarea
                                    rows={3}
                                    value={readText}
                                    onChange={(e) => setReadText(e.target.value)}
                                    className="mt-1.5 w-full rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm text-white outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* Controls */}
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleSpeak}
                                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-blue-500"
                                    >
                                        <Play size={14} />
                                        {isPaused ? "Resume" : "Read Aloud"}
                                    </button>

                                    {isSpeaking && (
                                        <button
                                            type="button"
                                            onClick={handlePause}
                                            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
                                        >
                                            <Pause size={14} /> Pause
                                        </button>
                                    )}

                                    {(isSpeaking || isPaused) && (
                                        <button
                                            type="button"
                                            onClick={handleStop}
                                            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-red-600/10 px-4 py-2.5 text-xs font-medium text-red-400 hover:bg-red-600/20"
                                        >
                                            <Square size={14} /> Stop
                                        </button>
                                    )}
                                </div>

                                {/* Speed Slider */}
                                <div className="flex items-center gap-3">
                                    <VolumeX size={14} className="text-slate-500" />
                                    <span className="text-xs text-slate-400">Speed: {settings.speechRate || 1.0}x</span>
                                    <input
                                        type="range"
                                        min="0.75"
                                        max="1.5"
                                        step="0.25"
                                        value={settings.speechRate || 1.0}
                                        onChange={(e) => updateSetting("speechRate", parseFloat(e.target.value))}
                                        className="accent-blue-500 cursor-pointer"
                                    />
                                    <Volume2 size={16} className="text-blue-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 6. Keyboard-Friendly Navigation Guide */}
                    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-blue-400">
                                <Keyboard size={18} />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-white">Keyboard Navigation Shortcuts</h2>
                                <p className="text-xs text-slate-400">LearnAble supports standard accessible keyboard controls</p>
                            </div>
                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
                            <div className="rounded-xl border border-white/5 bg-slate-950 p-3">
                                <span className="font-mono rounded bg-slate-800 px-1.5 py-0.5 text-blue-400 font-bold">Tab</span> / <span className="font-mono rounded bg-slate-800 px-1.5 py-0.5 text-blue-400 font-bold">Shift+Tab</span>
                                <p className="mt-1 text-slate-400">Navigate forward and backward through interactive buttons & inputs.</p>
                            </div>
                            <div className="rounded-xl border border-white/5 bg-slate-950 p-3">
                                <span className="font-mono rounded bg-slate-800 px-1.5 py-0.5 text-blue-400 font-bold">Enter</span> / <span className="font-mono rounded bg-slate-800 px-1.5 py-0.5 text-blue-400 font-bold">Space</span>
                                <p className="mt-1 text-slate-400">Activate selected buttons, trigger AI queries, and select quiz answers.</p>
                            </div>
                            <div className="rounded-xl border border-white/5 bg-slate-950 p-3">
                                <span className="font-mono rounded bg-slate-800 px-1.5 py-0.5 text-blue-400 font-bold">Escape</span>
                            <p className="mt-1 text-slate-400">Close active modal popups, dialogs, and exit full-screen views.</p>
                            </div>
                        </div>
                    </div>

                    {/* Disclaimer - Explicit requirement */}
                    <div className="rounded-2xl border border-blue-500/20 bg-blue-950/20 p-5">
                        <div className="flex items-start gap-3">
                            <ShieldAlert className="mt-0.5 text-blue-400 shrink-0" size={18} />
                            <div className="text-xs leading-relaxed text-slate-300">
                                <span className="font-semibold text-white">Accessibility & Usability Disclaimer: </span>
                                LearnAble accessibility options are customizable user-interface preferences intended to provide an inclusive and comfortable learning environment. LearnAble makes no claim of medical diagnosis, clinical rehabilitation, or medical treatment.
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
