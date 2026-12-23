import { useEffect, useState } from "react";
import { Award, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import AdminAlert from "../../components/admin/AdminAlert";
import {
  inputClass,
  labelClass,
  panelClass,
} from "../../components/admin/adminStyles";
import {
  createCertificate,
  deleteCertificate,
  fetchCertificates,
  updateCertificate,
} from "../../services/certificateService";
import type { Certificate, CertificateFormData } from "../../types/certificate";

const emptyForm = {
  title: "",
  issuer: "",
  issueDate: "",
  credentialUrl: "",
};

const AdminCertificates = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState<File | undefined>();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCertificates = async () => {
    try {
      setError("");
      setCertificates(await fetchCertificates());
    } catch (loadError) {
      console.error(loadError);
      setError("Failed to load certificates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setCertificates(await fetchCertificates());
      } catch (loadError) {
        console.error(loadError);
        setError("Failed to load certificates.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setImage(undefined);
    setEditingId(null);
  };

  const updateField = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!editingId && !image) {
      setError("Choose a certificate image.");
      return;
    }

    const data: CertificateFormData = {
      ...form,
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      credentialUrl: form.credentialUrl.trim(),
      image,
    };

    try {
      setSaving(true);
      if (editingId) {
        await updateCertificate(editingId, data);
        setSuccess("Certificate updated successfully.");
      } else {
        await createCertificate(data);
        setSuccess("Certificate added successfully.");
      }
      resetForm();
      await loadCertificates();
    } catch (saveError) {
      console.error(saveError);
      setError(editingId ? "Failed to update certificate." : "Failed to add certificate.");
    } finally {
      setSaving(false);
    }
  };

  const editCertificate = (certificate: Certificate) => {
    setEditingId(certificate._id);
    setForm({
      title: certificate.title,
      issuer: certificate.issuer,
      issueDate: certificate.issueDate,
      credentialUrl: certificate.credentialUrl,
    });
    setImage(undefined);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeCertificate = async (id: string) => {
    if (!window.confirm("Delete this certificate and its image?")) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");
      await deleteCertificate(id);
      if (editingId === id) resetForm();
      setSuccess("Certificate deleted successfully.");
      await loadCertificates();
    } catch (deleteError) {
      console.error(deleteError);
      setError("Failed to delete certificate.");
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
            Certificate Management
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          Add, edit and remove certificates and their database-stored images.
        </p>
        <AdminAlert error={error} success={success} />

        <form onSubmit={handleSubmit} className={`${panelClass} mt-8 space-y-5 p-6`}>
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
            {editingId ? "Edit Certificate" : "Add Certificate"}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="title" className={labelClass}>Certificate Title</label>
              <input id="title" name="title" value={form.title} onChange={updateField} required maxLength={160} className={inputClass} />
            </div>
            <div>
              <label htmlFor="issuer" className={labelClass}>Issuing Organization</label>
              <input id="issuer" name="issuer" value={form.issuer} onChange={updateField} maxLength={160} className={inputClass} />
            </div>
            <div>
              <label htmlFor="issueDate" className={labelClass}>Issue Date</label>
              <input id="issueDate" name="issueDate" type="month" value={form.issueDate} onChange={updateField} className={inputClass} />
            </div>
            <div>
              <label htmlFor="credentialUrl" className={labelClass}>Credential URL</label>
              <input id="credentialUrl" name="credentialUrl" type="url" value={form.credentialUrl} onChange={updateField} maxLength={2048} className={inputClass} placeholder="https://example.com/credential" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="image" className={labelClass}>
                Certificate Image {editingId ? "(optional replacement)" : ""}
              </label>
              <input
                id="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required={!editingId}
                onChange={(event) => setImage(event.target.files?.[0])}
                className={`${inputClass} file:mr-4 file:border-0 file:bg-[#FACC15] file:px-3 file:py-2 file:font-semibold file:text-black`}
              />
              <p className="mt-2 text-xs text-zinc-500">JPEG, PNG or WebP; maximum 5 MB.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="flex items-center gap-2 bg-[#FACC15] px-6 py-3 font-semibold text-black disabled:opacity-60">
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
              {saving ? "Saving..." : editingId ? "Update Certificate" : "Add Certificate"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="flex items-center gap-2 border border-white/20 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5">
                <X size={17} /> Cancel
              </button>
            )}
          </div>
        </form>

        <h2 className="mt-12 text-xs font-semibold uppercase tracking-[0.24em] text-[#FACC15]">
          Certificates
        </h2>
        {loading ? (
          <p className="mt-5 flex items-center gap-2 text-sm text-zinc-400">
            <Loader2 size={18} className="animate-spin" /> Loading certificates...
          </p>
        ) : certificates.length === 0 ? (
          <p className={`${panelClass} mt-5 p-8 text-center text-sm text-zinc-400`}>
            No certificates yet.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {certificates.map((certificate) => (
              <article key={certificate._id} className={`${panelClass} p-5`}>
                <img
                  src={certificate.imageUrl}
                  alt={certificate.title}
                  className="h-48 w-full border border-white/10 object-contain"
                />
                <h3 className="mt-4 flex items-center gap-2 text-xl font-bold">
                  <Award size={19} className="text-[#FACC15]" />
                  {certificate.title}
                </h3>
                {certificate.issuer && <p className="mt-1 text-sm text-zinc-400">{certificate.issuer}</p>}
                {certificate.issueDate && <p className="mt-1 text-xs text-zinc-500">{certificate.issueDate}</p>}
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => editCertificate(certificate)} className="flex items-center gap-2 border border-[#FACC15]/50 px-4 py-2 text-sm text-[#FACC15] hover:bg-[#FACC15]/10">
                    <Pencil size={15} /> Edit
                  </button>
                  <button type="button" onClick={() => void removeCertificate(certificate._id)} disabled={deletingId === certificate._id} className="flex items-center gap-2 border border-red-500/40 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-60">
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AdminCertificates;
