import { useState, useRef, useEffect } from "react";
import {
    Bot,
    Send,
    Trash2,
    Sparkles,
    User,
    RefreshCw,
} from "lucide-react";
import StudentNav from "../components/StudentNav";
import { supabase } from "../lib/supabase";

interface Message {
    id: string;
    role: "user" | "ai";
    text: string;
    timestamp: string;
}

const INITIAL_MESSAGES: Message[] = [
    {
        id: "1",
        role: "ai",
        text: "👋 Hello! I am the **LearnAble AI Assistant**, your inclusive study partner. You can ask me to explain concepts, give code examples, generate study plans, or create practice quizzes. What are you learning today?",
        timestamp: "Just now",
    },
];

export default function AIAssistant() {
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
    const [isTyping, setIsTyping] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Send message to Gemini through Supabase Edge Function
    const handleSend = async (textToSend?: string) => {
        const query = (textToSend ?? input).trim();

        if (!query || isTyping) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            text: query,
            timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        try {
            const { data, error } = await supabase.functions.invoke(
                "gemini-chat",
                {
                    body: {
                        message: query,
                    },
                }
            );

            if (error) {
                throw error;
            }

            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                text:
                    data?.answer ||
                    "Sorry, I couldn't generate a response.",
                timestamp: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            };

            setMessages((prev) => [...prev, aiMsg]);
        } catch (error) {
            console.error("Gemini error:", error);

            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: "ai",
                text:
                    "Sorry, I'm unable to connect to the AI right now. Please try again.",
                timestamp: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            };

            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleClearChat = () => {
        setMessages(INITIAL_MESSAGES);
    };

    const suggestedQuestions = [
        "Explain Java inheritance",
        "What is DBMS?",
        "Explain binary search",
        "Give me a study plan",
        "Explain operating systems",
        "Create 5 quiz questions about Java",
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <StudentNav />

            <main className="mx-auto flex h-[calc(100vh-65px)] max-w-5xl flex-col p-4 sm:p-6">

                {/* Header */}
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md shadow-blue-500/20">
                            <Bot
                                className="text-white"
                                size={22}
                            />
                        </div>

                        <div>
                            <div className="flex items-center gap-2">

                                <h1 className="text-xl font-bold tracking-tight text-white">
                                    LearnAble AI Assistant
                                </h1>

                                <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-blue-400">
                                    INCLUSIVE AI
                                </span>

                            </div>

                            <p className="text-xs text-slate-400">
                                Instant concept explanations, quiz prep, and study assistance
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleClearChat}
                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        title="Clear conversation"
                    >
                        <Trash2 size={14} />

                        <span className="hidden sm:inline">
                            Clear Chat
                        </span>
                    </button>

                </div>

                {/* Chat Area */}
                <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-sm sm:p-6">

                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex items-start gap-3 ${msg.role === "user"
                                    ? "flex-row-reverse"
                                    : "flex-row"
                                }`}
                        >

                            {/* Avatar */}
                            <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${msg.role === "user"
                                        ? "bg-blue-600 text-white"
                                        : "bg-gradient-to-tr from-indigo-600 to-blue-500 text-white shadow-sm"
                                    }`}
                            >
                                {msg.role === "user" ? (
                                    <User size={16} />
                                ) : (
                                    <Bot size={16} />
                                )}
                            </div>

                            {/* Message */}
                            <div
                                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed sm:max-w-2xl ${msg.role === "user"
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "border border-white/10 bg-slate-900 text-slate-200 shadow-md"
                                    }`}
                            >

                                <div className="mb-1 flex items-center justify-between gap-4 text-[11px] opacity-75">

                                    <span className="font-semibold">
                                        {msg.role === "user"
                                            ? "You"
                                            : "LearnAble AI"}
                                    </span>

                                    <span>
                                        {msg.timestamp}
                                    </span>

                                </div>

                                <div className="whitespace-pre-wrap break-words leading-6">
                                    {msg.text}
                                </div>

                            </div>

                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex items-start gap-3">

                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white">
                                <Bot size={16} />
                            </div>

                            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-xs text-slate-400">

                                <RefreshCw
                                    className="animate-spin text-blue-400"
                                    size={14}
                                />

                                <span>
                                    LearnAble AI is generating explanation...
                                </span>

                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />

                </div>

                {/* Suggested Questions */}
                <div className="mt-3">

                    <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">

                        <Sparkles
                            size={13}
                            className="text-yellow-400"
                        />

                        Suggested Questions:

                    </p>

                    <div className="flex flex-wrap gap-2">

                        {suggestedQuestions.map((q, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSend(q)}
                                disabled={isTyping}
                                className="rounded-xl border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-blue-500/50 hover:bg-slate-800 hover:text-white disabled:opacity-50"
                            >
                                {q}
                            </button>
                        ))}

                    </div>

                </div>

                {/* Input */}
                <div className="mt-3">

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="flex gap-2"
                    >

                        <input
                            type="text"
                            value={input}
                            onChange={(e) =>
                                setInput(e.target.value)
                            }
                            placeholder="Ask LearnAble AI about Java, DBMS, DSA, Operating Systems..."
                            disabled={isTyping}
                            className="flex-1 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                        />

                        <button
                            type="submit"
                            disabled={
                                !input.trim() || isTyping
                            }
                            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-40"
                        >

                            <Send size={16} />

                            <span className="hidden sm:inline">
                                Send
                            </span>

                        </button>

                    </form>

                    <p className="mt-2 text-center text-[11px] text-slate-500">
                        LearnAble AI Assistant • Powered by Gemini
                    </p>

                </div>

            </main>
        </div>
    );
}