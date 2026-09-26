import { useEffect, useState } from "react";

import {
  fetchSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from "../../services/skillService";

import type {
  Skill,
  SkillFormData,
} from "../../types/skill";

const initialFormData: SkillFormData = {
  name: "",
  category: "Frontend",
  proficiency: 50,
  icon: "",
};

const categories = [
  "Frontend",
  "Backend",
  "AI",
  "Cybersecurity",
  "Database",
  "Tools",
];

const AdminSkills = () => {
  const [skills, setSkills] = useState<Skill[]>([]);

  const [formData, setFormData] =
    useState<SkillFormData>(initialFormData);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [loadingSkills, setLoadingSkills] =
    useState(true);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // --------------------------------
  // LOAD SKILLS
  // --------------------------------

  const loadSkills = async () => {
    try {
      setLoadingSkills(true);
      setError("");

      const data = await fetchSkills();

      setSkills(data.skills);
    } catch (error) {
      console.error(error);

      setError("Failed to load skills.");
    } finally {
      setLoadingSkills(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  // --------------------------------
  // HANDLE INPUT
  // --------------------------------

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "proficiency"
          ? Number(value)
          : value,
    }));
  };

  // --------------------------------
  // VALIDATION
  // --------------------------------

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Skill name is required.");
      return false;
    }

    if (!formData.category.trim()) {
      setError("Skill category is required.");
      return false;
    }

    if (
      formData.proficiency < 0 ||
      formData.proficiency > 100
    ) {
      setError(
        "Proficiency must be between 0 and 100."
      );

      return false;
    }

    return true;
  };

  // --------------------------------
  // RESET FORM
  // --------------------------------

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
  };

  // --------------------------------
  // SUBMIT
  // --------------------------------

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const skillData: SkillFormData = {
        name: formData.name.trim(),
        category: formData.category,
        proficiency: formData.proficiency,
        icon: formData.icon.trim(),
      };

      if (editingId) {
        await updateSkill(
          editingId,
          skillData
        );

        setSuccess(
          "Skill updated successfully."
        );
      } else {
        await createSkill(skillData);

        setSuccess(
          "Skill created successfully."
        );
      }

      resetForm();

      await loadSkills();
    } catch (error) {
      console.error(error);

      setError(
        editingId
          ? "Failed to update skill."
          : "Failed to create skill."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // EDIT
  // --------------------------------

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

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------
  // DELETE
  // --------------------------------

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await deleteSkill(id);

      setSuccess(
        "Skill deleted successfully."
      );

      await loadSkills();
    } catch (error) {
      console.error(error);

      setError("Failed to delete skill.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // INITIAL LOADING
  // --------------------------------

  if (loadingSkills) {
    return (
      <div className="p-8 text-white">
        Loading skills...
      </div>
    );
  }

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="p-8 text-white">

      {/* HEADER */}

      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Skills Management
        </h1>

        <p className="mt-2 text-slate-400">
          Add, edit and manage your portfolio
          skills.
        </p>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="mb-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-400">
          {success}
        </div>
      )}

      {/* FORM */}

      <div className="mb-10 rounded-xl border border-slate-700 bg-slate-900 p-6">

        <h2 className="mb-6 text-xl font-semibold">
          {editingId
            ? "Edit Skill"
            : "Add New Skill"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* NAME */}

          <div>
            <label className="mb-2 block text-sm">
              Skill Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="React.js"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* CATEGORY */}

          <div>
            <label className="mb-2 block text-sm">
              Category
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            >
              {categories.map(
                (category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                )
              )}
            </select>
          </div>

          {/* PROFICIENCY */}

          <div>

            <div className="mb-2 flex items-center justify-between">

              <label className="text-sm">
                Proficiency
              </label>

              <span className="font-semibold text-blue-400">
                {formData.proficiency}%
              </span>

            </div>

            <input
              type="range"
              name="proficiency"
              min="0"
              max="100"
              value={formData.proficiency}
              onChange={handleChange}
              className="w-full"
            />

            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>Beginner</span>
              <span>Intermediate</span>
              <span>Advanced</span>
            </div>

          </div>

          {/* ICON */}

          <div>
            <label className="mb-2 block text-sm">
              Icon
            </label>

            <input
              type="text"
              name="icon"
              value={formData.icon}
              onChange={handleChange}
              placeholder="react"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 outline-none focus:border-blue-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Enter an icon name or icon identifier.
            </p>
          </div>

          {/* BUTTONS */}

          <div className="flex gap-3">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : editingId
                ? "Update Skill"
                : "Add Skill"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-slate-700 px-5 py-3 font-medium hover:bg-slate-600"
              >
                Cancel Edit
              </button>
            )}

          </div>

        </form>
      </div>

      {/* SKILL LIST */}

      <div>

        <h2 className="mb-6 text-xl font-semibold">
          Your Skills
        </h2>

        {skills.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-8 text-center text-slate-400">
            No skills found.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {skills.map((skill) => (

              <div
                key={skill._id}
                className="rounded-xl border border-slate-700 bg-slate-900 p-6"
              >

                {/* NAME */}

                <div className="flex items-center justify-between">

                  <h3 className="text-xl font-semibold">
                    {skill.name}
                  </h3>

                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                    {skill.category}
                  </span>

                </div>

                {/* PROFICIENCY */}

                <div className="mt-6">

                  <div className="mb-2 flex justify-between text-sm">

                    <span className="text-slate-400">
                      Proficiency
                    </span>

                    <span className="font-semibold">
                      {skill.proficiency}%
                    </span>

                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{
                        width: `${skill.proficiency}%`,
                      }}
                    />

                  </div>

                </div>

                {/* ICON */}

                {skill.icon && (
                  <p className="mt-4 text-sm text-slate-500">
                    Icon: {skill.icon}
                  </p>
                )}

                {/* ACTIONS */}

                <div className="mt-6 flex gap-3">

                  <button
                    onClick={() =>
                      handleEdit(skill)
                    }
                    className="rounded-lg bg-yellow-600 px-4 py-2 hover:bg-yellow-700"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(skill._id)
                    }
                    disabled={loading}
                    className="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
};

export default AdminSkills;