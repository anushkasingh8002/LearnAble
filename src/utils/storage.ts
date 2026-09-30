import type {
    Resource,
    QuizResult,
    TeacherQuiz,
    Doubt,
    AccessibilitySettings,
    StudyPlan,
} from "../types";

export const STORAGE_KEYS = {
    LOGGED_IN: "learnable_logged_in",
    ROLE: "learnable_role",
    RESOURCES: "learnable_resources",
    QUIZ_RESULTS: "learnable_quiz_results",
    TEACHER_QUIZZES: "learnable_teacher_quizzes",
    DOUBTS: "learnable_doubts",
    ACCESSIBILITY: "learnable_accessibility",
    STUDY_PLAN: "learnable_study_plan",
} as const;

export const DEFAULT_RESOURCES: Resource[] = [
    {
        id: 1,
        title: "Java OOP Notes & Design Principles",
        subject: "Java",
        description: "Comprehensive breakdown of Inheritance, Encapsulation, Polymorphism, and Abstraction with code examples.",
        status: "Approved",
        uploadedBy: "Student",
        createdAt: "2026-09-20",
    },
    {
        id: 2,
        title: "DBMS Important Questions & Normalization",
        subject: "DBMS",
        description: "Review of 1NF to BCNF with functional dependencies and relational algebra cheat-sheet.",
        status: "Approved",
        uploadedBy: "Student",
        createdAt: "2026-09-22",
    },
    {
        id: 3,
        title: "DSA Graph Algorithms Quick Sheet",
        subject: "DSA",
        description: "BFS, DFS, Dijkstra, and Topological Sort implementations and time complexities.",
        status: "Approved",
        uploadedBy: "Student",
        createdAt: "2026-09-24",
    },
];

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
    textSize: "medium",
    dyslexiaFont: false,
    highContrast: false,
    lineSpacing: "normal",
    reducedMotion: false,
    speechRate: 1.0,
};

// Safe JSON parser
function safeParse<T>(raw: string | null, fallback: T): T {
    if (!raw) return fallback;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
}

// Storage helpers
export function getResources(): Resource[] {
    const raw = localStorage.getItem(STORAGE_KEYS.RESOURCES);
    if (!raw) {
        localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(DEFAULT_RESOURCES));
        return DEFAULT_RESOURCES;
    }
    return safeParse<Resource[]>(raw, DEFAULT_RESOURCES);
}

export function saveResources(resources: Resource[]): void {
    localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(resources));
}

export function getQuizResults(): QuizResult[] {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_RESULTS);
    return safeParse<QuizResult[]>(raw, []);
}

export function saveQuizResult(result: QuizResult): void {
    const existing = getQuizResults();
    const updated = [result, ...existing];
    localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify(updated));
}

export function getTeacherQuizzes(): TeacherQuiz[] {
    const raw = localStorage.getItem(STORAGE_KEYS.TEACHER_QUIZZES);
    return safeParse<TeacherQuiz[]>(raw, []);
}

export function saveTeacherQuizzes(quizzes: TeacherQuiz[]): void {
    localStorage.setItem(STORAGE_KEYS.TEACHER_QUIZZES, JSON.stringify(quizzes));
}

export function getDoubts(): Doubt[] {
    const raw = localStorage.getItem(STORAGE_KEYS.DOUBTS);
    return safeParse<Doubt[]>(raw, []);
}

export function saveDoubts(doubts: Doubt[]): void {
    localStorage.setItem(STORAGE_KEYS.DOUBTS, JSON.stringify(doubts));
}

export function getAccessibility(): AccessibilitySettings {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCESSIBILITY);
    return safeParse<AccessibilitySettings>(raw, DEFAULT_ACCESSIBILITY);
}

export function saveAccessibility(settings: AccessibilitySettings): void {
    localStorage.setItem(STORAGE_KEYS.ACCESSIBILITY, JSON.stringify(settings));
    applyAccessibilityToDOM(settings);
}

export function getStudyPlan(): StudyPlan | null {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDY_PLAN);
    return safeParse<StudyPlan | null>(raw, null);
}

export function saveStudyPlan(plan: StudyPlan | null): void {
    if (!plan) {
        localStorage.removeItem(STORAGE_KEYS.STUDY_PLAN);
    } else {
        localStorage.setItem(STORAGE_KEYS.STUDY_PLAN, JSON.stringify(plan));
    }
}

// Apply accessibility classes to document root
export function applyAccessibilityToDOM(settings: AccessibilitySettings): void {
    const root = document.documentElement;

    // Text size
    root.classList.remove("text-size-small", "text-size-medium", "text-size-large");
    root.classList.add(`text-size-${settings.textSize}`);

    // Dyslexia mode
    if (settings.dyslexiaFont) {
        root.classList.add("dyslexia-mode");
    } else {
        root.classList.remove("dyslexia-mode");
    }

    // High contrast
    if (settings.highContrast) {
        root.classList.add("high-contrast-mode");
    } else {
        root.classList.remove("high-contrast-mode");
    }

    // Line spacing
    root.classList.remove("line-spacing-normal", "line-spacing-relaxed", "line-spacing-loose");
    root.classList.add(`line-spacing-${settings.lineSpacing}`);

    // Reduced motion
    if (settings.reducedMotion) {
        root.classList.add("reduced-motion-mode");
    } else {
        root.classList.remove("reduced-motion-mode");
    }
}
