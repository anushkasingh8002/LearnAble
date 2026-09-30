import { useState, useEffect } from "react";
import {
    BookOpen,
    Search,
    Download,
    Eye,
    X,
    CheckCircle2,
    FileText,
} from "lucide-react";
import StudentNav from "../components/StudentNav";
import { supabase } from "../lib/supabase";

type Material = {
    id: string;
    title: string;
    subject: string;
    description: string | null;
    file_url: string;
    status: "pending" | "approved" | "rejected" | "needs_improvement";
    uploaded_by: string;
    created_at: string;
};

export default function StudyMaterials() {
    const [resources, setResources] = useState<Material[]>([]);
    const [search, setSearch] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeViewResource, setActiveViewResource] =
        useState<Material | null>(null);

    async function loadMaterials() {
        setLoading(true);
        setError("");

        // Get all profiles
        const { data: profiles, error: profileError } =
            await supabase
                .from("profiles")
                .select("id, role");

        if (profileError) {
            setError(profileError.message);
            setLoading(false);
            return;
        }

        const teacherIds =
            profiles
                ?.filter((profile) => profile.role === "teacher")
                .map((profile) => profile.id) ?? [];

        const studentIds =
            profiles
                ?.filter((profile) => profile.role === "student")
                .map((profile) => profile.id) ?? [];

        // Get all materials
        const { data, error: materialError } = await supabase
            .from("study_materials")
            .select("*")
            .order("created_at", { ascending: false });

        if (materialError) {
            setError(materialError.message);
            setLoading(false);
            return;
        }

        /*
         * Show:
         * 1. ALL teacher uploads
         * 2. ONLY approved student uploads
         */
        const visibleMaterials = (data ?? []).filter((material) => {
            const isTeacherUpload = teacherIds.includes(
                material.uploaded_by
            );

            const isApprovedStudentUpload =
                studentIds.includes(material.uploaded_by) &&
                material.status === "approved";

            return isTeacherUpload || isApprovedStudentUpload;
        });

        setResources(visibleMaterials as Material[]);
        setLoading(false);
    }

    useEffect(() => {
        loadMaterials();
    }, []);

    const filteredResources = resources.filter((resource) => {
        const matchesSubject =
            selectedSubject === "All" ||
            resource.subject.toLowerCase() ===
            selectedSubject.toLowerCase();

        const searchText = search.toLowerCase();

        const matchesSearch =
            resource.title.toLowerCase().includes(searchText) ||
            resource.subject.toLowerCase().includes(searchText) ||
            (resource.description ?? "")
                .toLowerCase()
                .includes(searchText);

        return matchesSubject && matchesSearch;
    });

    async function openMaterial(path: string) {
        setError("");

        const { data, error } = await supabase.storage
            .from("study-materials")
            .createSignedUrl(path, 3600);

        if (error || !data?.signedUrl) {
            setError("Could not open this material.");
            return;
        }

        window.open(data.signedUrl, "_blank");
    }

    async function downloadMaterial(
        path: string,
        title: string
    ) {
        setError("");

        const { data, error } = await supabase.storage
            .from("study-materials")
            .createSignedUrl(path, 3600, {
                download: title,
            });

        if (error || !data?.signedUrl) {
            setError("Could not download this material.");
            return;
        }

        window.open(data.signedUrl, "_blank");
    }

    const subjectsList = [
        "All",
        "Java",
        "DSA",
        "DBMS",
        "Operating Systems",
        "Computer Networks",
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <StudentNav />

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">

                {/* Header */}
                <div className="border-b border-white/10 pb-6">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                        <BookOpen size={16} />
                        Learning Resources
                    </div>

                    <h1 className="mt-1 text-3xl font-bold">
                        Study Materials
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Teacher notes and approved student study materials.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Search */}
                <div className="mt-6">
                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search study materials..."
                            className="w-full rounded-2xl border border-white/10 bg-slate-900 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                {/* Subjects */}
                <div className="mt-4 flex flex-wrap gap-2">
                    {subjectsList.map((subject) => (
                        <button
                            key={subject}
                            onClick={() =>
                                setSelectedSubject(subject)
                            }
                            className={`rounded-xl px-4 py-2 text-xs font-semibold ${selectedSubject === subject
                                    ? "bg-blue-600 text-white"
                                    : "border border-white/10 bg-slate-900 text-slate-400 hover:text-white"
                                }`}
                        >
                            {subject}
                        </button>
                    ))}
                </div>

                {/* Materials */}
                <div className="mt-8">

                    {loading ? (
                        <p className="text-slate-400">
                            Loading study materials...
                        </p>
                    ) : filteredResources.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-white/10 bg-slate-900/50 p-12 text-center">
                            <FileText
                                size={40}
                                className="mx-auto mb-3 text-slate-600"
                            />

                            <h3 className="text-base font-semibold">
                                No Study Materials Found
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                                Teacher notes and approved student
                                materials will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                            {filteredResources.map((resource) => {

                                const isTeacherMaterial =
                                    resource.uploaded_by !== "" &&
                                    resource.status !== "approved";

                                return (
                                    <div
                                        key={resource.id}
                                        className="flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-md"
                                    >

                                        <div>

                                            <div className="flex items-center justify-between gap-3">

                                                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 border border-blue-500/20">
                                                    {resource.subject}
                                                </span>

                                                <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                                                    <CheckCircle2 size={12} />

                                                    {isTeacherMaterial
                                                        ? "Teacher"
                                                        : "Approved"}
                                                </span>

                                            </div>

                                            <h3 className="mt-4 font-bold text-lg">
                                                {resource.title}
                                            </h3>

                                            <p className="mt-2 text-xs text-slate-400 line-clamp-3">
                                                {resource.description ||
                                                    "Study material available for students."}
                                            </p>

                                        </div>

                                        <div className="mt-6 border-t border-white/10 pt-4">

                                            <div className="mb-4 text-[11px] text-slate-500">
                                                {isTeacherMaterial
                                                    ? "Uploaded by Teacher"
                                                    : "Approved Student Material"}
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">

                                                <button
                                                    onClick={() =>
                                                        setActiveViewResource(
                                                            resource
                                                        )
                                                    }
                                                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-slate-800 py-2.5 text-xs font-semibold hover:bg-slate-700"
                                                >
                                                    <Eye size={14} />
                                                    View
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        downloadMaterial(
                                                            resource.file_url,
                                                            resource.title
                                                        )
                                                    }
                                                    className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600/10 border border-blue-500/30 py-2.5 text-xs font-semibold text-blue-400"
                                                >
                                                    <Download size={14} />
                                                    Download
                                                </button>

                                            </div>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </div>

                {/* View Modal */}
                {activeViewResource && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">

                        <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">

                            <div className="flex items-start justify-between">

                                <div>
                                    <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                                        {activeViewResource.subject}
                                    </span>

                                    <h2 className="mt-3 text-2xl font-bold">
                                        {activeViewResource.title}
                                    </h2>
                                </div>

                                <button
                                    onClick={() =>
                                        setActiveViewResource(null)
                                    }
                                    className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            <div className="mt-6">

                                <p className="rounded-2xl bg-slate-950 border border-white/5 p-4 text-sm text-slate-300">
                                    {activeViewResource.description ||
                                        "Study material available for students."}
                                </p>

                            </div>

                            <div className="mt-6 flex justify-end gap-3">

                                <button
                                    onClick={() =>
                                        setActiveViewResource(null)
                                    }
                                    className="rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-semibold"
                                >
                                    Close
                                </button>

                                <button
                                    onClick={() =>
                                        openMaterial(
                                            activeViewResource.file_url
                                        )
                                    }
                                    className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950"
                                >
                                    <Eye size={14} />
                                    Open File
                                </button>

                                <button
                                    onClick={() =>
                                        downloadMaterial(
                                            activeViewResource.file_url,
                                            activeViewResource.title
                                        )
                                    }
                                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold"
                                >
                                    <Download size={14} />
                                    Download
                                </button>

                            </div>

                        </div>

                    </div>
                )}

            </main>
        </div>
    );
}