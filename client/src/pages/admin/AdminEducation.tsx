import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import AdminAlert from "../../components/admin/AdminAlert";
import { inputClass, labelClass, panelClass } from "../../components/admin/adminStyles";
import { createEducation, deleteEducation, fetchEducation, updateEducation } from "../../services/careerService";
import type { Education, EducationFormData } from "../../types/education";

const currentYear = new Date().getFullYear();
const emptyForm: EducationFormData = {
  institutionName: "",
  degree: "",
  course: "",
  startYear: currentYear,
  endYear: String(currentYear),
  description: "",
  achievements: [],
};

const AdminEducation = () => {
  const [education, setEducation] = useState<Education[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEducation = async () => {
    try {
      setError("");
      setEducation(await fetchEducation());
    } catch (err) {
      console.error(err);
      setError("Failed to load education entries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setEducation(await fetchEducation());
      } catch (err) {
        console.error(err);
        setError("Failed to load education entries.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const updateField = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "startYear" ? Number(value) : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const data: EducationFormData = {
      ...form,
      institutionName: form.institutionName.trim(),
      degree: form.degree.trim(),
      course: form.course.trim(),
      endYear: form.endYear.trim(),
      description: form.description.trim(),
      achievements: form.achievements
        .join("\n")
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      setSaving(true);
      if (editingId) {
        await updateEducation(editingId, data);
        setSuccess("Education updated successfully.");
      } else {
        await createEducation(data);
        setSuccess("Education added successfully.");
      }
      resetForm();
      await loadEducation();
    } catch (err) {
      console.error(err);
      setError("Failed to save education. Check the years and required fields.");
    } finally {
      setSaving(false);
    }
  };

  const editEntry = (entry: Education) => {
    setEditingId(entry._id);
    setForm({
      institutionName: entry.institutionName,
      degree: entry.degree,
      course: entry.course || "",
      startYear: entry.startYear,
      endYear: entry.endYear,
      description: entry.description || "",
      achievements: entry.achievements || [],
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeEntry = async (id: string) => {
    if (!window.confirm("Delete this education entry?")) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");
      await deleteEducation(id);
      if (editingId === id) resetForm();
      setSuccess("Education deleted successfully.");
      await loadEducation();
    } catch (err) {
      console.error(err);
      setError("Failed to delete education.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.1),_transparent_45%)]" />
      <div className="relative mx-auto max-w-6xl px-6">
        <h1 className="text-4xl font-black md:text-5xl">
          <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
            Education Management
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-400">Add, edit and remove education from your public profile.</p>
        <AdminAlert error={error} success={success} />

        <form onSubmit={handleSubmit} className={`${panelClass} mt-8 space-y-5 p-6`}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
            {editingId ? "Edit Education" : "Add Education"}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="institutionName" className={labelClass}>Institution Name</label>
              <input id="institutionName" name="institutionName" value={form.institutionName} onChange={updateField} required maxLength={160} className={inputClass} />
            </div>
            <div>
              <label htmlFor="degree" className={labelClass}>Degree</label>
              <input id="degree" name="degree" value={form.degree} onChange={updateField} required maxLength={120} className={inputClass} placeholder="Bachelor of Technology" />
            </div>
            <div>
              <label htmlFor="course" className={labelClass}>Course</label>
              <input id="course" name="course" value={form.course} onChange={updateField} maxLength={160} className={inputClass} placeholder="Computer Science" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="startYear" className={labelClass}>Start Year</label>
                <input id="startYear" name="startYear" type="number" min="1900" max="2200" value={form.startYear} onChange={updateField} required className={inputClass} />
              </div>
              <div>
                <label htmlFor="endYear" className={labelClass}>End Year</label>
                <input id="endYear" name="endYear" value={form.endYear} onChange={updateField} required className={inputClass} placeholder="2026 or Present" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className={labelClass}>Description</label>
              <textarea id="description" name="description" value={form.description} onChange={updateField} rows={3} maxLength={3000} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="achievements" className={labelClass}>Achievements</label>
              <textarea
                id="achievements"
                name="achievements"
                value={form.achievements.join("\n")}
                onChange={(event) => setForm((current) => ({ ...current, achievements: event.target.value.split("\n") }))}
                rows={3}
                className={inputClass}
                placeholder="One achievement per line"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black disabled:opacity-60">
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
              {saving ? "Saving..." : editingId ? "Update Education" : "Add Education"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="flex items-center gap-2 border border-white/20 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5">
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>

        <h2 className="mt-12 text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">Education Entries</h2>
        {loading ? (
          <p className="mt-5 flex items-center gap-2 text-sm text-zinc-400"><Loader2 size={18} className="animate-spin" /> Loading education...</p>
        ) : education.length === 0 ? (
          <p className={`${panelClass} mt-5 p-8 text-center text-sm text-zinc-400`}>No education entries yet.</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {education.map((entry) => (
              <article key={entry._id} className={`${panelClass} p-5`}>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">{entry.startYear} – {entry.endYear}</p>
                <h3 className="mt-2 text-xl font-bold">{entry.institutionName}</h3>
                <p className="mt-1 text-sm text-zinc-300">{entry.degree}{entry.course ? ` · ${entry.course}` : ""}</p>
                {entry.description && <p className="mt-3 whitespace-pre-line text-sm text-zinc-400">{entry.description}</p>}
                {entry.achievements.length > 0 && (
                  <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-zinc-400">
                    {entry.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
                  </ul>
                )}
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => editEntry(entry)} className="flex items-center gap-2 border border-[#FACC15]/50 px-4 py-2 text-sm text-[#FACC15] hover:bg-[#FACC15]/10"><Pencil size={15} /> Edit</button>
                  <button type="button" onClick={() => void removeEntry(entry._id)} disabled={deletingId === entry._id} className="flex items-center gap-2 border border-red-500/40 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-60"><Trash2 size={15} /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminEducation;
