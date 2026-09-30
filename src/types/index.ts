export interface Resource {
    id: number;
    title: string;
    subject: string;
    description?: string;
    status: "Pending Review" | "Approved" | "Rejected";
    uploadedBy: string;
    createdAt?: string;
}

export interface QuizQuestion {
    id: number | string;
    question: string;
    options: string[];
    correctAnswer: number; // 0, 1, 2, 3
    explanation?: string;
}

export interface TeacherQuiz {
    id: string;
    title: string;
    subject: string;
    durationMinutes: number;
    questions: QuizQuestion[];
    createdAt: string;
    author: string;
}

export interface QuizResult {
    id: string;
    topic: string;
    difficulty: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    date: string;
    mode?: "quiz" | "exam";
    violations?: number;
    timeSpentSeconds?: number;
}

export interface Doubt {
    id: string;
    studentName: string;
    subject: string;
    question: string;
    answer?: string;
    status: "Pending" | "Answered";
    createdAt: string;
    answeredAt?: string;
    answeredBy?: string;
}

export interface AccessibilitySettings {
    textSize: "small" | "medium" | "large";
    dyslexiaFont: boolean;
    highContrast: boolean;
    lineSpacing: "normal" | "relaxed" | "loose";
    reducedMotion: boolean;
    speechRate: number;
}

export interface StudyPlanDay {
    day: number;
    topic: string;
    duration: string;
    task: string;
    completed: boolean;
}

export interface StudyPlan {
    id: string;
    subject: string;
    examDate: string;
    dailyHours: number;
    weakAreas: string;
    createdAt: string;
    days: StudyPlanDay[];
}
