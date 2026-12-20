import { useEffect, useState } from "react";
import axios from "axios";
import { Download, FileText, Loader2, Trash2, Upload } from "lucide-react";
import AdminAlert from "../../components/admin/AdminAlert";
import {
  inputClass,
  labelClass,
  panelClass,
} from "../../components/admin/adminStyles";
import {
  deleteResume,
  fetchResume,
  getResumeDownloadUrl,
  uploadResume,
  type Resume,
} from "../../services/resumeService";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const formatFileSize = (bytes: number) =>
  `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

const AdminResume = () => {
  const [resume, setResume] = useState<Resume | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadResume = async () => {
      try {
        setError("");
        setResume(await fetchResume());
      } catch (loadError) {
        console.error("Failed to load resume:", loadError);
        setError("Failed to load the current resume.");
      } finally {
        setLoading(false);
      }
    };

    void loadResume();
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setError("");
    setSuccess("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      event.target.value = "";
      setError("Choose a PDF file.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      event.target.value = "";
      setError("Resume file must be no larger than 10 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError("Choose a PDF resume to upload.");
      return;
    }

    const form = event.currentTarget;

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const updatedResume = await uploadResume(file);
      setResume(updatedResume);
      setFile(null);
      form.reset();
      setSuccess("Resume uploaded and published successfully.");
    } catch (uploadError: unknown) {
      const responseMessage = axios.isAxiosError<{ message?: string }>(
        uploadError,
      )
        ? uploadError.response?.data?.message
        : undefined;

      console.error("Resume upload failed:", responseMessage || uploadError);
      setError(responseMessage || "Upload failed. Check the backend terminal.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete the current resume from the portfolio?"))
      return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");
      await deleteResume();
      setResume(null);
      setSuccess("Resume deleted successfully.");
    } catch (deleteError) {
      console.error("Failed to delete resume:", deleteError);
      setError("Failed to delete the resume.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.1),_transparent_45%)]" />
      <div className="relative mx-auto max-w-4xl px-6">
        <h1 className="text-4xl font-black md:text-5xl">
          <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
            Resume Management
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          Upload a PDF to publish it on the portfolio. Uploading a new file
          replaces the current resume.
        </p>

        <AdminAlert error={error} success={success} />

        <form
          onSubmit={handleUpload}
          className={`${panelClass} mt-8 space-y-5 p-6`}
        >
          <div>
            <label htmlFor="resume" className={labelClass}>
              Resume PDF
            </label>
            <input
              id="resume"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-zinc-500">
              PDF format only. Maximum file size: 10 MB.
            </p>
          </div>
          <button
            type="submit"
            disabled={!file || saving}
            className="flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black transition hover:bg-[#fde68a] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Upload size={18} />
            )}
            {saving
              ? "Uploading..."
              : resume
                ? "Replace Resume"
                : "Upload Resume"}
          </button>
        </form>

        <div className={`${panelClass} mt-6 p-6`}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
            Published Resume
          </h2>
          {loading ? (
            <p className="mt-5 flex items-center gap-2 text-sm text-zinc-400">
              <Loader2 size={18} className="animate-spin text-[#FACC15]" />
              Loading resume...
            </p>
          ) : resume ? (
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <FileText size={22} className="shrink-0 text-[#FACC15]" />
                <div className="min-w-0">
                  <p className="break-all text-sm font-semibold text-white">
                    {resume.filename}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {formatFileSize(resume.bytes)} · Updated{" "}
                    {new Date(resume.uploadedAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-3">
                <a
                  href={getResumeDownloadUrl()}
                  className="flex items-center gap-2 border border-[#FACC15]/50 px-4 py-2 text-sm text-[#FACC15] transition hover:bg-[#FACC15]/10"
                >
                  <Download size={15} /> Download
                </a>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleting}
                  className="flex items-center gap-2 border border-red-500/40 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-zinc-400">
              No resume is currently published.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default AdminResume;
