import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import AdminAlert from "../../components/admin/AdminAlert";
import { inputClass, labelClass, panelClass } from "../../components/admin/adminStyles";
import { fetchPortfolioProfile, updatePortfolioProfile } from "../../services/portfolioProfileService";
import type { PortfolioProfile } from "../../types/portfolioProfile";

const emptyProfile: PortfolioProfile = {
  introduction: "",
  role: "",
  location: "",
  heroVideo: "",
};

const AdminProfile = () => {
  const [profile, setProfile] = useState<PortfolioProfile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setError("");
        setProfile(await fetchPortfolioProfile());
      } catch (err) {
        console.error(err);
        setError("Failed to load your portfolio profile.");
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);
      const savedProfile = await updatePortfolioProfile({
        introduction: profile.introduction.trim(),
        role: profile.role.trim(),
        location: profile.location.trim(),
        heroVideo: profile.heroVideo.trim(),
      });
      setProfile(savedProfile);
      setSuccess("Portfolio profile updated successfully.");
    } catch (err) {
      console.error(err);
      setError("Failed to save your profile. Check the video URL and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-zinc-400">
        <Loader2 size={18} className="animate-spin text-[#FACC15]" />
        Loading portfolio profile...
      </div>
    );
  }

  return (
    <section className="relative min-h-screen overflow-hidden py-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.1),_transparent_45%)]" />
      <div className="relative mx-auto max-w-4xl px-6">
        <h1 className="text-4xl font-black md:text-5xl">
          <span className="bg-gradient-to-r from-[#FACC15] via-[#fde68a] to-white bg-clip-text text-transparent">
            Portfolio Profile
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          Update the content and video shown on your home page.
        </p>

        <AdminAlert error={error} success={success} />

        <form onSubmit={handleSubmit} className={`${panelClass} mt-8 space-y-6 p-6`}>
          <div>
            <label htmlFor="introduction" className={labelClass}>Introduction</label>
            <textarea
              id="introduction"
              name="introduction"
              value={profile.introduction}
              onChange={handleChange}
              rows={7}
              maxLength={4000}
              required
              className={inputClass}
              placeholder="Write the introduction shown in the About Me section."
            />
            <p className="mt-2 text-xs text-zinc-500">{profile.introduction.length}/4000 characters</p>
          </div>

          <div>
            <label htmlFor="role" className={labelClass}>Professional Title</label>
            <input
              id="role"
              name="role"
              value={profile.role}
              onChange={handleChange}
              maxLength={160}
              required
              className={inputClass}
              placeholder="Full Stack Developer"
            />
          </div>

          <div>
            <label htmlFor="location" className={labelClass}>Location</label>
            <input
              id="location"
              name="location"
              value={profile.location}
              onChange={handleChange}
              maxLength={160}
              required
              className={inputClass}
              placeholder="City, Country"
            />
          </div>

          <div>
            <label htmlFor="heroVideo" className={labelClass}>Hero Video URL</label>
            <input
              id="heroVideo"
              name="heroVideo"
              type="text"
              value={profile.heroVideo}
              onChange={handleChange}
              maxLength={2048}
              className={inputClass}
              placeholder="https://example.com/hero-video.mp4"
            />
            <p className="mt-2 text-xs text-zinc-500">
              Use a direct HTTPS video URL or a same-site absolute path. Leave blank to use the current portfolio video.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black transition hover:bg-[#fde68a] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AdminProfile;
