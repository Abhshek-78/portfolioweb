import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Trash2, X, Plus, Loader2 } from "lucide-react";
import {
  fetchSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from "../../services/skillService";
import type { Skill, SkillFormData } from "../../types/skill";
import { iconMap } from "../../components/Skills/iconMap";
import AdminAlert from "../../components/admin/AdminAlert";
import { inputClass, labelClass, panelClass } from "../../components/admin/adminStyles";

const initialFormData: SkillFormData = {
  name: "",
  category: "Frontend",
  proficiency: 50,
  icon: "",
};

const categories = ["Frontend", "Backend", "AI", "Cybersecurity", "Database", "Tools"];

const AdminSkills = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [formData, setFormData] = useState<SkillFormData>(initialFormData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSkills = async () => {
    try {
      setLoadingSkills(true);
      const data = await fetchSkills();
      setSkills(data.skills);
    } catch (err) {
      console.error(err);
      setError("Failed to load skills.");
    } finally {
      setLoadingSkills(false);
    }
  };

  useEffect(() => {
    void loadSkills();
  }, []);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(""), 3000);
    return () => clearTimeout(t);
  }, [success]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "proficiency" ? Number(value) : value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) return setError("Skill name is required."), false;
    if (!formData.category.trim()) return setError("Skill category is required."), false;
    if (formData.proficiency < 0 || formData.proficiency > 100)
      return setError("Proficiency must be between 0 and 100."), false;
    return true;
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!validateForm()) return;

    try {
      setLoading(true);
      const skillData: SkillFormData = {
        name: formData.name.trim(),
        category: formData.category,
        proficiency: formData.proficiency,
        icon: formData.icon.trim(),
      };

      if (editingId) {
        await updateSkill(editingId, skillData);
        setSuccess("Skill updated successfully.");
      } else {
        await createSkill(skillData);
        setSuccess("Skill created successfully.");
      }

      resetForm();
      await loadSkills();
    } catch (err) {
      console.error(err);
      setError(editingId ? "Failed to update skill." : "Failed to create skill.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (skill: Skill) => {
    setEditingId(skill._id);
    setFormData({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      icon: skill.icon || "",
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this skill?")) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");
      await deleteSkill(id);
      if (editingId === id) resetForm();
      setSuccess("Skill deleted successfully.");
      await loadSkills();
    } catch (err) {
      console.error(err);
      setError("Failed to delete skill.");
    } finally {
      setDeletingId(null);
    }
  };

  const previewIcon = iconMap[formData.icon.trim()] ?? iconMap[formData.name.trim()];

  return (
    <section className="relative min-h-screen overflow-hidden py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.1),_transparent_45%)]" />

      <div className="relative mx-auto max-w-6xl px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl font-black md:text-5xl">
            <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
              Skills Management
            </span>
          </h1>
          <p className="mt-3 text-sm text-zinc-400">Add, edit and manage your portfolio skills.</p>
        </motion.div>

        <AdminAlert error={error} success={success} />

        {/* FORM */}
        <motion.form
          layout
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className={`${panelClass} mt-8 p-6`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.14),_transparent_55%)]" />

          <div className="relative">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
                {editingId ? "Edit Skill" : "Add New Skill"}
              </h2>

              {/* live icon preview */}
              <motion.div
                key={formData.icon + formData.name}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex h-12 w-12 items-center justify-center border border-white/10 bg-white/[0.04] text-2xl text-[#FACC15]"
              >
                {previewIcon ?? <span className="text-xs text-zinc-600">icon</span>}
              </motion.div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Skill Name</label>
                <input name="name" value={formData.name} onChange={handleChange} placeholder="React" className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Category</label>
                <select name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                  {categories.map((c) => (
                    <option key={c} value={c} className="bg-black">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Proficiency</label>
                  <span className="font-bold text-[#FACC15]">{formData.proficiency}%</span>
                </div>
                <input
                  type="range"
                  name="proficiency"
                  min="0"
                  max="100"
                  value={formData.proficiency}
                  onChange={handleChange}
                  className="w-full accent-[#FACC15]"
                />
                <div className="mt-2 flex justify-between text-xs text-zinc-500">
                  <span>Beginner</span>
                  <span>Intermediate</span>
                  <span>Advanced</span>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Icon</label>
                <input name="icon" value={formData.icon} onChange={handleChange} placeholder="React" className={inputClass} />
                <p className="mt-2 text-xs text-zinc-500">
                  Use an icon name from your icon map (e.g. React, Docker). Leave empty to match by skill name.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.04, boxShadow: "0 0 20px rgba(250,204,21,0.4)" }}
                whileTap={{ scale: loading ? 1 : 0.96 }}
                className="flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                {loading ? "Saving..." : editingId ? "Update Skill" : "Add Skill"}
              </motion.button>

              {editingId && (
                <motion.button
                  type="button"
                  onClick={resetForm}
                  whileHover={{ scale: 1.04, backgroundColor: "rgba(250,204,21,0.1)" }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 border border-[#FACC15] px-6 py-3 font-semibold text-[#FACC15]"
                >
                  <X size={18} /> Cancel Edit
                </motion.button>
              )}
            </div>
          </div>
        </motion.form>

        {/* LIST */}
        <h2 className="mt-12 text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">Your Skills</h2>

        <div className="mt-5">
          {loadingSkills ? (
            <div className="flex items-center gap-3 text-sm text-zinc-400">
              <Loader2 size={18} className="animate-spin text-[#FACC15]" /> Loading skills...
            </div>
          ) : skills.length === 0 ? (
            <div className="border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-zinc-500">
              No skills found.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {skills.map((skill, i) => (
                  <motion.div
                    key={skill._id}
                    layout
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.4, delay: i * 0.03 }}
                    whileHover={{ y: -5 }}
                    className={`${panelClass} group p-5 transition-shadow hover:shadow-[0_0_30px_rgba(250,204,21,0.22)] ${
                      editingId === skill._id ? "!border-[#FACC15]/60" : ""
                    }`}
                  >
                    <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.18),_transparent_55%)]" />
                    </div>

                    <div className="relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center border border-white/10 bg-white/[0.04] text-2xl text-[#FACC15]">
                            {iconMap[skill.icon || ""] ?? iconMap[skill.name] ?? (
                              <span className="text-xs text-zinc-600">—</span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold">{skill.name}</h3>
                        </div>
                        <span className="border border-[#FACC15]/30 bg-[#FACC15]/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FACC15]">
                          {skill.category}
                        </span>
                      </div>

                      <div className="mt-5 flex justify-between text-sm">
                        <span className="text-zinc-400">Proficiency</span>
                        <span className="font-bold text-[#FACC15]">{skill.proficiency}%</span>
                      </div>
                      <div className="mt-2 h-2.5 overflow-hidden bg-zinc-800">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.proficiency}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, ease: "easeOut" }}
                          className="h-full bg-[linear-gradient(90deg,#facc15,#fde68a)]"
                        />
                      </div>

                      <div className="mt-5 flex gap-3">
                        <motion.button
                          type="button"
                          onClick={() => handleEdit(skill)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex items-center gap-2 border border-[#FACC15] px-4 py-2 text-sm font-semibold text-[#FACC15] transition hover:bg-[#FACC15]/10"
                        >
                          <Pencil size={15} /> Edit
                        </motion.button>

                        <motion.button
                          type="button"
                          onClick={() => handleDelete(skill._id)}
                          disabled={deletingId === skill._id}
                          whileHover={{ scale: deletingId === skill._id ? 1 : 1.05 }}
                          whileTap={{ scale: deletingId === skill._id ? 1 : 0.95 }}
                          className="flex items-center gap-2 border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === skill._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                          Delete
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AdminSkills;