import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
    LayoutDashboard,
    BookOpen,
    Bot,
    ClipboardCheck,
    Users,
    Sliders,
    Timer,
    Calendar,
    Menu,
    X,
    LogOut,
    GraduationCap,
} from "lucide-react";
import { STORAGE_KEYS } from "../utils/storage";

export default function StudentNav() {
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navItems = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Study Materials", path: "/study-materials", icon: BookOpen },
        { name: "AI Assistant", path: "/ai-assistant", icon: Bot },
        { name: "Quizzes", path: "/quizzes", icon: ClipboardCheck },
        { name: "Exam Mode", path: "/exam-mode", icon: Timer },
        { name: "Study Planner", path: "/study-planner", icon: Calendar },
        { name: "Community", path: "/student-community", icon: Users },
        { name: "Accessibility", path: "/accessibility", icon: Sliders },
    ];

    const handleLogout = () => {
        localStorage.removeItem(STORAGE_KEYS.LOGGED_IN);
        localStorage.removeItem(STORAGE_KEYS.ROLE);
        navigate("/login");
    };

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
                {/* Brand */}
                <div className="flex items-center gap-6">
                    <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                            <GraduationCap size={20} />
                        </span>
                        Learn<span className="text-blue-500">Able</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden items-center gap-1 lg:flex">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                                        isActive
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "text-slate-400 hover:bg-slate-900 hover:text-white"
                                    }`}
                                >
                                    <Icon size={16} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-3">
                    <Link
                        to="/accessibility"
                        aria-label="Accessibility Settings"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                        title="Accessibility Center"
                    >
                        <Sliders size={16} />
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 sm:flex"
                    >
                        <LogOut size={14} />
                        Logout
                    </button>

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-xs font-bold text-white">
                        S
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900 text-slate-300 lg:hidden"
                        aria-label="Toggle Navigation Menu"
                    >
                        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown */}
            {mobileOpen && (
                <div className="border-b border-white/10 bg-slate-900 px-4 py-3 lg:hidden">
                    <div className="grid grid-cols-2 gap-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ${
                                        isActive
                                            ? "bg-blue-600 text-white"
                                            : "text-slate-300 hover:bg-slate-800"
                                    }`}
                                >
                                    <Icon size={16} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>
                    <div className="mt-3 border-t border-white/10 pt-3">
                        <button
                            onClick={() => {
                                setMobileOpen(false);
                                handleLogout();
                            }}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 py-2.5 text-xs font-semibold text-red-400"
                        >
                            <LogOut size={14} />
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
}
