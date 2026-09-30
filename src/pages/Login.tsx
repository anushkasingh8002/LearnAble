import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Login() {
    const navigate = useNavigate();

    const [loginType, setLoginType] = useState<"student" | "teacher">(
        "student"
    );

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();

        setError("");

        if (!email.trim() || !password.trim()) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            // 1. Authenticate with Supabase
            const { data, error: loginError } =
                await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });

            if (loginError) {
                throw loginError;
            }

            if (!data.user) {
                throw new Error("Login failed. Please try again.");
            }

            // 2. Get the user's REAL role from the database
            const { data: profile, error: profileError } =
                await supabase
                    .from("profiles")
                    .select("role")
                    .eq("id", data.user.id)
                    .single();

            if (profileError) {
                await supabase.auth.signOut();

                throw new Error(
                    "Invalid user. Please check your login type and credentials."
                );
            }

            // 3. Check whether selected login type matches
            // the REAL role stored in the database
            if (profile.role !== loginType) {
                await supabase.auth.signOut();

                throw new Error(
                    `Invalid user.`
                );
            }

            // 4. Store ONLY the verified database role
            localStorage.setItem(
                "learnable_role",
                profile.role
            );

            localStorage.setItem(
                "learnable_logged_in",
                "true"
            );

            // 5. Redirect according to verified role
            if (profile.role === "student") {
                navigate("/dashboard");
            } else {
                navigate("/teacher-dashboard");
            }
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Login failed.";

            setError(message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/80 p-8 shadow-2xl">

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold">
                        Welcome to LearnAble
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Choose your account type to continue
                    </p>
                </div>

                {/* Student / Teacher Login */}
                <div className="grid grid-cols-2 gap-2 mb-6 rounded-xl bg-slate-800 p-1">

                    <button
                        type="button"
                        onClick={() => {
                            setLoginType("student");
                            setError("");
                        }}
                        className={`rounded-lg py-3 font-semibold transition ${loginType === "student"
                            ? "bg-cyan-500 text-slate-950"
                            : "text-slate-400 hover:text-white"
                            }`}
                    >
                        Student Login
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setLoginType("teacher");
                            setError("");
                        }}
                        className={`rounded-lg py-3 font-semibold transition ${loginType === "teacher"
                            ? "bg-cyan-500 text-slate-950"
                            : "text-slate-400 hover:text-white"
                            }`}
                    >
                        Teacher Login
                    </button>

                </div>

                <div className="mb-6 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3">
                    <p className="text-sm text-slate-300 text-center">
                        Signing in as{" "}
                        <span className="font-semibold text-cyan-400">
                            {loginType === "student"
                                ? "Student"
                                : "Teacher"}
                        </span>
                    </p>
                </div>

                <form
                    onSubmit={handleLogin}
                    className="space-y-5"
                >

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            placeholder="you@example.com"
                            className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-slate-300 mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            placeholder="Enter your password"
                            className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400"
                            required
                        />
                    </div>

                    {error && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-cyan-500 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                    >
                        {loading
                            ? "Signing in..."
                            : `Sign In as ${loginType === "student"
                                ? "Student"
                                : "Teacher"
                            }`}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Login;