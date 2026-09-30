import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Material = {
    id: string;
    title: string;
    subject: string;
    description: string | null;
    file_url: string;
    status: "pending" | "approved" | "rejected";
    uploaded_by: string;
    created_at: string;
};

function StudentCommunity() {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [currentUserId, setCurrentUserId] = useState("");

    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState<File | null>(null);

    async function loadMaterials() {
        setLoading(true);
        setError("");

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            setError("Please login first.");
            setLoading(false);
            return;
        }

        setCurrentUserId(user.id);

        // Get all student profile IDs
        const { data: studentProfiles, error: profileError } =
            await supabase
                .from("profiles")
                .select("id")
                .eq("role", "student");

        if (profileError) {
            setError(profileError.message);
            setLoading(false);
            return;
        }

        const studentIds =
            studentProfiles?.map((profile) => profile.id) ?? [];

        if (studentIds.length === 0) {
            setMaterials([]);
            setLoading(false);
            return;
        }

        // Show ONLY materials uploaded by students
        // Includes pending, approved and rejected uploads
        const { data, error: materialsError } = await supabase
            .from("study_materials")
            .select("*")
            .in("uploaded_by", studentIds)
            .order("created_at", { ascending: false });

        if (materialsError) {
            setError(materialsError.message);
        } else {
            setMaterials((data ?? []) as Material[]);
        }

        setLoading(false);
    }

    useEffect(() => {
        loadMaterials();
    }, []);

    async function handleUpload(e: React.FormEvent) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!title.trim() || !subject.trim() || !file) {
            setError("Please enter title, subject and select a file.");
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only PDF, PNG, JPG, JPEG or WEBP files are allowed.");
            return;
        }

        if (file.size > 50 * 1024 * 1024) {
            setError("File must be smaller than 50 MB.");
            return;
        }

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            setError("You must be logged in.");
            return;
        }

        try {
            setUploading(true);

            const safeName = file.name.replace(
                /[^a-zA-Z0-9._-]/g,
                "_"
            );

            const filePath = `${user.id}/${Date.now()}-${safeName}`;

            // Upload file to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from("study-materials")
                .upload(filePath, file, {
                    contentType: file.type,
                    upsert: false,
                });

            if (uploadError) {
                throw uploadError;
            }

            // Save material information in database
            const { error: dbError } = await supabase
                .from("study_materials")
                .insert({
                    title: title.trim(),
                    subject: subject.trim(),
                    description: description.trim(),
                    file_url: filePath,
                    uploaded_by: user.id,
                    status: "pending",
                });

            if (dbError) {
                // Remove uploaded file if DB insertion fails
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
                "material-file"
            ) as HTMLInputElement | null;

            if (input) {
                input.value = "";
            }

            setMessage(
                "Material uploaded successfully. Waiting for teacher approval."
            );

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

    async function openMaterial(path: string) {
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
        const { data, error } = await supabase.storage
            .from("study-materials")
            .createSignedUrl(path, 3600, {
                download: `${title}.pdf`,
            });

        if (error || !data?.signedUrl) {
            setError("Could not download this material.");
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

        // Extra frontend ownership check
        if (material.uploaded_by !== user.id) {
            setError("You can delete only your own uploads.");
            return;
        }

        setMessage("");
        setError("");

        // Delete file from Storage
        const { error: storageError } = await supabase.storage
            .from("study-materials")
            .remove([material.file_url]);

        if (storageError) {
            setError(storageError.message);
            return;
        }

        // Delete database record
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

    return (
        <div className="min-h-screen bg-slate-950 text-white px-6 py-10">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold">
                        Student Community
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Share useful study material with other students.
                    </p>
                </div>

                {/* Upload Section */}
                <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 mb-10">

                    <h2 className="text-xl font-semibold mb-5">
                        Upload Study Material
                    </h2>

                    <form
                        onSubmit={handleUpload}
                        className="space-y-4"
                    >

                        <input
                            value={title}
                            onChange={(e) =>
                                setTitle(e.target.value)
                            }
                            placeholder="Material title"
                            className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 outline-none"
                        />

                        <input
                            value={subject}
                            onChange={(e) =>
                                setSubject(e.target.value)
                            }
                            placeholder="Subject e.g. DBMS"
                            className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 outline-none"
                        />

                        <textarea
                            value={description}
                            onChange={(e) =>
                                setDescription(e.target.value)
                            }
                            placeholder="Short description"
                            rows={3}
                            className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3 outline-none"
                        />

                        <input
                            id="material-file"
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            onChange={(e) =>
                                setFile(
                                    e.target.files?.[0] ?? null
                                )
                            }
                            className="w-full rounded-xl bg-slate-800 border border-white/10 px-4 py-3"
                        />

                        <button
                            type="submit"
                            disabled={uploading}
                            className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-50"
                        >
                            {uploading
                                ? "Uploading..."
                                : "Upload Material"}
                        </button>

                    </form>

                    {message && (
                        <p className="mt-4 text-green-400">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="mt-4 text-red-400">
                            {error}
                        </p>
                    )}

                </div>

                {/* Student Uploads */}
                <div className="mb-5">
                    <h2 className="text-2xl font-semibold">
                        Student Uploads
                    </h2>

                    <p className="text-slate-400 mt-1">
                        Materials shared by students in the community.
                    </p>
                </div>

                {loading ? (
                    <p className="text-slate-400">
                        Loading student materials...
                    </p>
                ) : materials.length === 0 ? (
                    <p className="text-slate-400">
                        No student uploads yet.
                    </p>
                ) : (
                    <div className="grid md:grid-cols-2 gap-5">

                        {materials.map((material) => (

                            <div
                                key={material.id}
                                className="rounded-2xl border border-white/10 bg-slate-900 p-6"
                            >

                                {/* Title + Status */}
                                <div className="flex justify-between gap-4">

                                    <div>
                                        <h3 className="text-lg font-semibold">
                                            {material.title}
                                        </h3>

                                        <p className="text-cyan-400 text-sm mt-1">
                                            {material.subject}
                                        </p>
                                    </div>

                                    <span
                                        className={`text-xs px-3 py-1 rounded-full h-fit ${material.status === "approved"
                                                ? "bg-green-500/20 text-green-400"
                                                : material.status === "pending"
                                                    ? "bg-yellow-500/20 text-yellow-400"
                                                    : "bg-red-500/20 text-red-400"
                                            }`}
                                    >
                                        {material.status}
                                    </span>

                                </div>

                                {/* Description */}
                                {material.description && (
                                    <p className="text-slate-400 mt-4">
                                        {material.description}
                                    </p>
                                )}

                                {/* Buttons */}
                                <div className="flex flex-wrap gap-3 mt-5">

                                    {material.status === "approved" && (
                                        <>
                                            <button
                                                onClick={() =>
                                                    openMaterial(
                                                        material.file_url
                                                    )
                                                }
                                                className="rounded-lg bg-cyan-500 px-4 py-2 text-slate-950 font-medium"
                                            >
                                                Open
                                            </button>

                                            <button
                                                onClick={() =>
                                                    downloadMaterial(
                                                        material.file_url,
                                                        material.title
                                                    )
                                                }
                                                className="rounded-lg bg-slate-700 px-4 py-2"
                                            >
                                                Download
                                            </button>
                                        </>
                                    )}

                                    {/* Only uploader can delete */}
                                    {material.uploaded_by ===
                                        currentUserId && (
                                            <button
                                                onClick={() =>
                                                    deleteMaterial(material)
                                                }
                                                className="rounded-lg bg-red-500/20 px-4 py-2 text-red-400 hover:bg-red-500/30"
                                            >
                                                Delete
                                            </button>
                                        )}

                                </div>

                                {/* Pending message */}
                                {material.status === "pending" && (
                                    <p className="text-xs text-yellow-400 mt-4">
                                        Waiting for teacher approval.
                                    </p>
                                )}

                                {/* Rejected message */}
                                {material.status === "rejected" && (
                                    <p className="text-xs text-red-400 mt-4">
                                        This material was rejected by the teacher.
                                    </p>
                                )}

                            </div>

                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default StudentCommunity;