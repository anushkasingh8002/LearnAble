import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Material = {
    id: string;
    title: string;
    subject: string;
    description: string | null;
    file_url: string;
    status: "pending" | "approved" | "rejected" | "needs_improvement";
    uploaded_by: string;
    teacher_feedback: string | null;
    created_at: string;
};

type Doubt = {
    id: string;
    student_id: string;
    subject: string;
    question: string;
    teacher_reply: string | null;
    answered_by: string | null;
    created_at: string;
};

function TeacherDashboard() {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [feedback, setFeedback] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [doubts, setDoubts] = useState<Doubt[]>([]);
    const [replies, setReplies] = useState<Record<string, string>>({});
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState<File | null>(null);

    // Current logged-in teacher ID
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);

    async function loadMaterials() {
        setLoading(true);

        const { data, error } = await supabase
            .from("study_materials")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            setError(error.message);
        } else {
            setMaterials((data ?? []) as Material[]);
        }

        setLoading(false);
    }

    async function loadDoubts() {
        const { data, error } = await supabase
            .from("doubts")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            setError(error.message);
            return;
        }

        setDoubts((data ?? []) as Doubt[]);
    }

    useEffect(() => {
        async function initialize() {
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (user) {
                setCurrentUserId(user.id);
            }

            await loadMaterials();
            await loadDoubts();
        }

        initialize();
    }, []);

    async function reviewMaterial(
        id: string,
        status: "approved" | "rejected" | "needs_improvement"
    ) {
        setError("");

        const { data: authData } = await supabase.auth.getUser();

        const { error } = await supabase
            .from("study_materials")
            .update({
                status,
                teacher_feedback: feedback[id] || null,
                reviewed_by: authData.user?.id,
                reviewed_at: new Date().toISOString(),
            })
            .eq("id", id);

        if (error) {
            setError(error.message);
            return;
        }

        setMessage(
            status === "approved"
                ? "Material approved successfully."
                : status === "needs_improvement"
                    ? "Improvement feedback sent to student."
                    : "Material rejected."
        );

        await loadMaterials();
    }

    async function openMaterial(path: string) {
        const { data, error } = await supabase.storage
            .from("study-materials")
            .createSignedUrl(path, 3600);

        if (error || !data?.signedUrl) {
            setError("Could not open material.");
            return;
        }

        window.open(data.signedUrl, "_blank");
    }

    async function deleteMaterial(material: Material) {
        const confirmed = window.confirm(
            `Delete "${material.title}"? This cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            setError("Please login again.");
            return;
        }

        if (material.uploaded_by !== user.id) {
            setError("You can delete only your own uploads.");
            return;
        }

        setError("");
        setMessage("");

        const { error: storageError } = await supabase.storage
            .from("study-materials")
            .remove([material.file_url]);

        if (storageError) {
            setError(storageError.message);
            return;
        }

        const { error: dbError } = await supabase
            .from("study_materials")
            .delete()
            .eq("id", material.id)
            .eq("uploaded_by", user.id);

        if (dbError) {
            setError(dbError.message);
            return;
        }

        setMessage("Material deleted successfully.");

        await loadMaterials();
    }

    async function answerDoubt(id: string) {
        const reply = replies[id]?.trim();

        if (!reply) {
            setError("Please write an answer first.");
            return;
        }

        const { data: authData } = await supabase.auth.getUser();

        if (!authData.user) {
            setError("Please login again.");
            return;
        }

        const { error } = await supabase
            .from("doubts")
            .update({
                teacher_reply: reply,
                answered_by: authData.user.id,
                answered_at: new Date().toISOString(),
            })
            .eq("id", id);

        if (error) {
            setError(error.message);
            return;
        }

        setMessage("Answer posted successfully.");

        setReplies({
            ...replies,
            [id]: "",
        });

        await loadDoubts();
    }

    async function handleLogout() {
        await supabase.auth.signOut();
        localStorage.removeItem("learnable_role");
        localStorage.removeItem("learnable_logged_in");
        window.location.href = "/login";
    }

    async function uploadTeacherMaterial(
        e: React.FormEvent
    ) {
        e.preventDefault();

        setError("");
        setMessage("");

        if (!title.trim() || !subject.trim() || !file) {
            setError("Enter title, subject and select a file.");
            return;
        }

        const allowed = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "image/webp",
        ];

        if (!allowed.includes(file.type)) {
            setError("Only PDF, PNG, JPG or WEBP files are allowed.");
            return;
        }

        if (file.size > 50 * 1024 * 1024) {
            setError("File must be smaller than 50 MB.");
            return;
        }

        const { data: authData } = await supabase.auth.getUser();

        if (!authData.user) {
            setError("Please login again.");
            return;
        }

        try {
            setUploading(true);

            const safeName = file.name.replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );

            const filePath =
                `${authData.user.id}/teacher-${Date.now()}-${safeName}`;

            const { error: uploadError } =
                await supabase.storage
                    .from("study-materials")
                    .upload(filePath, file, {
                        contentType: file.type,
                        upsert: false,
                    });

            if (uploadError) throw uploadError;

            const { error: dbError } = await supabase
                .from("study_materials")
                .insert({
                    title: title.trim(),
                    subject: subject.trim(),
                    description: description.trim(),
                    file_url: filePath,
                    uploaded_by: authData.user.id,
                    status: "approved",
                });

            if (dbError) {
                await supabase.storage
                    .from("study-materials")
                    .remove([filePath]);

                throw dbError;
            }

            setTitle("");
            setSubject("");
            setDescription("");
            setFile(null);

            const input = document.getElementById(
                "teacher-file"
            ) as HTMLInputElement | null;

            if (input) input.value = "";

            setMessage("Notes uploaded successfully.");

            await loadMaterials();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Upload failed."
            );
        } finally {
            setUploading(false);
        }
    }

    const pending = materials.filter(
        (m) => m.status === "pending"
    );

    const myUploadedNotes = materials.filter(
        (material) => material.uploaded_by === currentUserId
    );

    return (
        <div className="min-h-screen bg-slate-950 text-white px-6 py-10">
            <div className="max-w-7xl mx-auto">

                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-3xl font-bold">
                        Teacher Dashboard
                    </h1>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-500/20 px-4 py-2 text-red-400 font-medium hover:bg-red-500/30"
                    >
                        Logout
                    </button>
                </div>

                <p className="text-slate-400 mt-2 mb-10">
                    Manage learning resources, review student content
                    and support students.
                </p>

                {message && (
                    <div className="mb-5 rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-green-400">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-5 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-red-400">
                        {error}
                    </div>
                )}

                {/* TEACHER UPLOAD */}
                <section className="bg-slate-900 border border-white/10 rounded-2xl p-6 mb-10">
                    <h2 className="text-2xl font-semibold mb-5">
                        Upload Study Notes
                    </h2>

                    <form
                        onSubmit={uploadTeacherMaterial}
                        className="grid md:grid-cols-2 gap-4"
                    >
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Note title"
                            className="rounded-xl bg-slate-800 px-4 py-3"
                        />

                        <input
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Subject"
                            className="rounded-xl bg-slate-800 px-4 py-3"
                        />

                        <textarea
                            value={description}
                            onChange={(e) =>
                                setDescription(e.target.value)
                            }
                            placeholder="Description"
                            className="rounded-xl bg-slate-800 px-4 py-3 md:col-span-2"
                        />

                        <input
                            id="teacher-file"
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            onChange={(e) =>
                                setFile(e.target.files?.[0] ?? null)
                            }
                            className="rounded-xl bg-slate-800 px-4 py-3 md:col-span-2"
                        />

                        <button
                            disabled={uploading}
                            className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 md:w-fit disabled:opacity-50"
                        >
                            {uploading
                                ? "Uploading..."
                                : "Upload Notes"}
                        </button>
                    </form>
                </section>

                {/* MY UPLOADED NOTES */}
                <section className="mb-10">

                    <h2 className="text-2xl font-semibold mb-5">
                        My Uploaded Notes
                    </h2>

                    {loading ? (
                        <p className="text-slate-400">
                            Loading...
                        </p>
                    ) : myUploadedNotes.length === 0 ? (
                        <div className="bg-slate-900 rounded-2xl p-6 text-slate-400">
                            No notes uploaded yet.
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-6">

                            {myUploadedNotes.map((material) => (

                                <div
                                    key={material.id}
                                    className="bg-slate-900 border border-white/10 rounded-2xl p-6"
                                >

                                    <div className="flex justify-between gap-4">

                                        <div>
                                            <h3 className="text-xl font-semibold">
                                                {material.title}
                                            </h3>

                                            <p className="text-cyan-400 mt-1">
                                                {material.subject}
                                            </p>
                                        </div>

                                        <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full h-fit">
                                            Teacher Upload
                                        </span>

                                    </div>

                                    {material.description && (
                                        <p className="text-slate-400 mt-3">
                                            {material.description}
                                        </p>
                                    )}

                                    <div className="flex gap-3 mt-5">

                                        <button
                                            onClick={() =>
                                                openMaterial(
                                                    material.file_url
                                                )
                                            }
                                            className="rounded-lg bg-cyan-500 px-4 py-2 text-slate-950 font-medium"
                                        >
                                            <span className="flex items-center gap-2">
                                                View
                                            </span>
                                        </button>

                                        <button
                                            onClick={() =>
                                                deleteMaterial(material)
                                            }
                                            className="rounded-lg bg-red-500/20 px-4 py-2 text-red-400 font-medium hover:bg-red-500/30"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>
                    )}

                </section>

                {/* REVIEW */}
                <section>
                    <h2 className="text-2xl font-semibold mb-5">
                        Review Student Materials
                    </h2>

                    {loading ? (
                        <p className="text-slate-400">Loading...</p>
                    ) : pending.length === 0 ? (
                        <div className="bg-slate-900 rounded-2xl p-6 text-slate-400">
                            No pending student materials.
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-6">
                            {pending.map((material) => (
                                <div
                                    key={material.id}
                                    className="bg-slate-900 border border-white/10 rounded-2xl p-6"
                                >
                                    <h3 className="text-xl font-semibold">
                                        {material.title}
                                    </h3>

                                    <p className="text-cyan-400 mt-1">
                                        {material.subject}
                                    </p>

                                    {material.description && (
                                        <p className="text-slate-400 mt-3">
                                            {material.description}
                                        </p>
                                    )}

                                    <button
                                        onClick={() =>
                                            openMaterial(material.file_url)
                                        }
                                        className="mt-5 rounded-lg bg-cyan-500 px-4 py-2 text-slate-950 font-medium"
                                    >
                                        View Material
                                    </button>

                                    <textarea
                                        value={feedback[material.id] || ""}
                                        onChange={(e) =>
                                            setFeedback({
                                                ...feedback,
                                                [material.id]: e.target.value,
                                            })
                                        }
                                        placeholder="Teacher feedback / improvement comment..."
                                        className="w-full mt-4 rounded-xl bg-slate-800 p-4 min-h-24"
                                    />

                                    <div className="flex flex-wrap gap-3 mt-4">

                                        <button
                                            onClick={() =>
                                                reviewMaterial(
                                                    material.id,
                                                    "approved"
                                                )
                                            }
                                            className="rounded-lg bg-green-500 px-4 py-2 text-slate-950 font-medium"
                                        >
                                            Approve
                                        </button>

                                        <button
                                            onClick={() =>
                                                reviewMaterial(
                                                    material.id,
                                                    "needs_improvement"
                                                )
                                            }
                                            className="rounded-lg bg-yellow-500 px-4 py-2 text-slate-950 font-medium"
                                        >
                                            Needs Improvement
                                        </button>

                                        <button
                                            onClick={() =>
                                                reviewMaterial(
                                                    material.id,
                                                    "rejected"
                                                )
                                            }
                                            className="rounded-lg bg-red-500 px-4 py-2 font-medium"
                                        >
                                            Reject
                                        </button>

                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* STUDENT DOUBTS */}
                <section className="mt-12">
                    <h2 className="text-2xl font-semibold mb-5">
                        Student Doubts
                    </h2>

                    {doubts.length === 0 ? (
                        <div className="bg-slate-900 rounded-2xl p-6 text-slate-400">
                            No student doubts yet.
                        </div>
                    ) : (
                        <div className="space-y-5">

                            {doubts.map((doubt) => (

                                <div
                                    key={doubt.id}
                                    className="bg-slate-900 border border-white/10 rounded-2xl p-6"
                                >

                                    <p className="text-cyan-400 text-sm">
                                        {doubt.subject}
                                    </p>

                                    <h3 className="text-lg font-semibold mt-2">
                                        {doubt.question}
                                    </h3>

                                    {doubt.teacher_reply && (
                                        <div className="mt-4 bg-green-500/10 border border-green-500/20 rounded-xl p-4">

                                            <p className="text-green-400 font-medium">
                                                Teacher Answer
                                            </p>

                                            <p className="text-slate-300 mt-1">
                                                {doubt.teacher_reply}
                                            </p>

                                        </div>
                                    )}

                                    {!doubt.teacher_reply && (
                                        <>
                                            <textarea
                                                value={replies[doubt.id] || ""}
                                                onChange={(e) =>
                                                    setReplies({
                                                        ...replies,
                                                        [doubt.id]: e.target.value,
                                                    })
                                                }
                                                placeholder="Write your answer..."
                                                className="w-full mt-5 rounded-xl bg-slate-800 p-4 min-h-24"
                                            />

                                            <button
                                                onClick={() =>
                                                    answerDoubt(doubt.id)
                                                }
                                                className="mt-3 rounded-lg bg-cyan-500 px-5 py-2 font-medium text-slate-950"
                                            >
                                                Answer Student
                                            </button>
                                        </>
                                    )}

                                </div>

                            ))}

                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}

export default TeacherDashboard;