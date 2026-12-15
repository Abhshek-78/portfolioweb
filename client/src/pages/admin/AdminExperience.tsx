import { useEffect, useState } from "react";
import { BriefcaseBusiness, Loader2, Pencil, Trash2, X } from "lucide-react";
import AdminAlert from "../../components/admin/AdminAlert";
import { inputClass, labelClass, panelClass } from "../../components/admin/adminStyles";
import { createExperience, deleteExperience, fetchExperiences, updateExperience } from "../../services/careerService";
import type { Experience, ExperienceFormData } from "../../types/experience";

const currentYear = new Date().getFullYear();
const emptyForm: ExperienceFormData = {
  companyName: "",
  jobTitle: "",
  employmentType: "Internship",
  startYear: currentYear,
  endYear: String(currentYear),
  responsibilities: [],
  technologies: [],
};

const AdminExperience = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadExperiences = async () => {
    try {
      setError("");
      setExperiences(await fetchExperiences());
    } catch (err) {
      console.error(err);
      setError("Failed to load experience entries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setExperiences(await fetchExperiences());
      } catch (err) {
        console.error(err);
        setError("Failed to load experience entries.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const updateField = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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

    const data: ExperienceFormData = {
      ...form,
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      endYear: form.endYear.trim(),
      responsibilities: form.responsibilities
        .join("\n")
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      technologies: form.technologies
        .join(",")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      setSaving(true);
      if (editingId) {
        await updateExperience(editingId, data);
        setSuccess("Experience updated successfully.");
      } else {
        await createExperience(data);
        setSuccess("Experience added successfully.");
      }
      resetForm();
      await loadExperiences();
    } catch (err) {
      console.error(err);
      setError("Failed to save experience. Check the years and required fields.");
    } finally {
      setSaving(false);
    }
  };

  const editEntry = (entry: Experience) => {
    setEditingId(entry._id);
    setForm({
      companyName: entry.companyName,
      jobTitle: entry.jobTitle,
      employmentType: entry.employmentType,
      startYear: entry.startYear,
      endYear: entry.endYear,
      responsibilities: entry.responsibilities || [],
      technologies: entry.technologies || [],
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeEntry = async (id: string) => {
    if (!window.confirm("Delete this experience entry?")) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");
      await deleteExperience(id);
      if (editingId === id) resetForm();
      setSuccess("Experience deleted successfully.");
      await loadExperiences();
    } catch (err) {
      console.error(err);
      setError("Failed to delete experience.");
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
            Experience Management
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-400">Manage internships, jobs, responsibilities and technologies.</p>
        <AdminAlert error={error} success={success} />

        <form onSubmit={handleSubmit} className={`${panelClass} mt-8 space-y-5 p-6`}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
            {editingId ? "Edit Experience" : "Add Experience"}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="companyName" className={labelClass}>Company Name</label>
              <input id="companyName" name="companyName" value={form.companyName} onChange={updateField} required maxLength={160} className={inputClass} />
            </div>
            <div>
              <label htmlFor="jobTitle" className={labelClass}>Job Title</label>
              <input id="jobTitle" name="jobTitle" value={form.jobTitle} onChange={updateField} required maxLength={160} className={inputClass} placeholder="Software Engineering Intern" />
            </div>
            <div>
              <label htmlFor="employmentType" className={labelClass}>Experience Type</label>
              <select id="employmentType" name="employmentType" value={form.employmentType} onChange={updateField} className={inputClass}>
                <option value="Internship" className="bg-black">Internship</option>
                <option value="Job" className="bg-black">Job</option>
              </select>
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
              <label htmlFor="responsibilities" className={labelClass}>Responsibilities</label>
              <textarea
                id="responsibilities"
                name="responsibilities"
                value={form.responsibilities.join("\n")}
                onChange={(event) => setForm((current) => ({ ...current, responsibilities: event.target.value.split("\n") }))}
                rows={4}
                className={inputClass}
                placeholder="One responsibility per line"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="technologies" className={labelClass}>Technologies Used</label>
              <input
                id="technologies"
                name="technologies"
                value={form.technologies.join(", ")}
                onChange={(event) => setForm((current) => ({ ...current, technologies: event.target.value.split(",") }))}
                className={inputClass}
                placeholder="React, Node.js, MongoDB"
              />
              <p className="mt-2 text-xs text-zinc-500">Separate technologies with commas.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black disabled:opacity-60">
              {saving ? <Loader2 size={18} className="animate-spin" /> : <BriefcaseBusiness size={18} />}
              {saving ? "Saving..." : editingId ? "Update Experience" : "Add Experience"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="flex items-center gap-2 border border-white/20 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5">
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>

        <h2 className="mt-12 text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">Experience Entries</h2>
        {loading ? (
          <p className="mt-5 flex items-center gap-2 text-sm text-zinc-400"><Loader2 size={18} className="animate-spin" /> Loading experience...</p>
        ) : experiences.length === 0 ? (
          <p className={`${panelClass} mt-5 p-8 text-center text-sm text-zinc-400`}>No experience entries yet.</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {experiences.map((entry) => (
              <article key={entry._id} className={`${panelClass} p-5`}>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">{entry.employmentType} · {entry.startYear} – {entry.endYear}</p>
                <h3 className="mt-2 text-xl font-bold">{entry.jobTitle}</h3>
                <p className="mt-1 text-sm text-zinc-300">{entry.companyName}</p>
                {entry.responsibilities.length > 0 && (
                  <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-zinc-400">
                    {entry.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}
                  </ul>
                )}
                {entry.technologies.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {entry.technologies.map((technology) => <span key={technology} className="border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-zinc-300">{technology}</span>)}
                  </div>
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

export default AdminExperience;
