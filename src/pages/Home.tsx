import { Link } from "react-router-dom";

function Home() {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Navigation */}
            <header className="border-b border-white/10">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
                    <Link to="/" className="text-2xl font-bold">
                        LearnAble
                    </Link>

                    <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
                        <a href="#features" className="hover:text-white">
                            Features
                        </a>

                        <a href="#about" className="hover:text-white">
                            About
                        </a>
                    </nav>

                    <Link
                        to="/login"
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500"
                    >
                        Get Started
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <main>
                <section className="mx-auto max-w-7xl px-6 py-24">
                    <div className="max-w-4xl">
                        <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                            Inclusive AI-Powered Learning
                        </p>

                        <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
                            Learn better.
                            <br />
                            <span className="text-blue-400">Learn your way.</span>
                        </h1>

                        <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
                            LearnAble helps students understand difficult concepts, create
                            study materials, practice with quizzes, and learn through
                            accessible and personalized tools.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-4">
                            <Link
                                to="/login"
                                className="rounded-xl bg-blue-600 px-6 py-3.5 font-semibold hover:bg-blue-500"
                            >
                                Start Learning
                            </Link>

                            <a
                                href="#features"
                                className="rounded-xl border border-white/15 px-6 py-3.5 font-semibold hover:bg-white/10"
                            >
                                Explore Features
                            </a>
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section
                    id="features"
                    className="border-y border-white/10 bg-slate-900/50"
                >
                    <div className="mx-auto max-w-7xl px-6 py-20">
                        <div className="mb-12 max-w-2xl">
                            <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                                What LearnAble provides
                            </p>

                            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                                One platform for your learning journey.
                            </h2>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            <Feature
                                title="AI Learning Assistant"
                                description="Understand concepts with simple explanations, examples, key points, and practice questions."
                            />

                            <Feature
                                title="Study Materials"
                                description="Organize your learning resources and turn them into useful study material."
                            />

                            <Feature
                                title="Smart Quizzes"
                                description="Practice with quizzes designed around your learning topics and difficulty level."
                            />

                            <Feature
                                title="Flashcards"
                                description="Review important concepts using quick and focused revision cards."
                            />

                            <Feature
                                title="Accessible Learning"
                                description="Customize text size, contrast, spacing, motion, and other learning preferences."
                            />

                            <Feature
                                title="Progress Tracking"
                                description="Track your learning activity and understand how your preparation is progressing."
                            />
                        </div>
                    </div>
                </section>

                {/* About */}
                <section id="about" className="mx-auto max-w-7xl px-6 py-24">
                    <div className="max-w-3xl">
                        <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                            Built for students
                        </p>

                        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                            Learning should adapt to the learner.
                        </h2>

                        <p className="mt-6 text-lg leading-8 text-slate-300">
                            LearnAble is designed around the idea that students have
                            different learning needs, preferences, and accessibility
                            requirements.
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

function Feature({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-white/10 bg-slate-950 p-6">
            <h3 className="text-xl font-semibold">{title}</h3>

            <p className="mt-3 leading-7 text-slate-400">{description}</p>
        </div>
    );
}

export default Home;