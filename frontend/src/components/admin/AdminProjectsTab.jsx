import { useEffect, useState } from 'react';
import { Edit2, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';

const EMPTY_FORM = {
  title: '',
  category: '',
  description: '',
  technologies: '',
  features: '',
  imageUrl: '',
  liveUrl: '',
  githubUrl: '',
  featured: false,
  order: 0,
};

export default function AdminProjectsTab({ projects, onRefresh, notify }) {
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return;
    }
    const objUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [imageFile]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (proj) => {
    setEditingId(proj._id);
    setForm({
      title: proj.title || '',
      category: proj.category || '',
      description: proj.description || '',
      technologies: (proj.technologies || []).join(', '),
      features: (proj.features || []).join(', '),
      imageUrl: proj.imageUrl || '',
      liveUrl: proj.liveUrl || '',
      githubUrl: proj.githubUrl || '',
      featured: Boolean(proj.featured),
      order: proj.order ?? 0,
    });
    setImageFile(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      // Use JSON for normal saves. Only use multipart when a new image is
      // selected, avoiding Vercel's multipart parsing path unnecessarily.
      const payload = imageFile ? new FormData() : { ...form };
      if (imageFile) {
        Object.entries(form).forEach(([k, v]) => payload.append(k, String(v)));
        payload.append('image', imageFile);
      }

      if (editingId) {
        await adminApi.updateProject(editingId, payload);
        notify('success', 'Project updated successfully');
      } else {
        await adminApi.createProject(payload);
        notify('success', 'Project created successfully');
      }
      setShowForm(false);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      await adminApi.toggleProjectFeatured(id);
      notify('success', 'Featured status updated');
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to update featured toggle');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await adminApi.deleteProject(id);
      notify('success', 'Project deleted');
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete project');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-xl text-[#131936]">Project Management</h3>
          <p className="text-xs text-slate-500">
            Manage featured portfolio projects, screenshots, links, and technologies.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="gradient-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-base text-[#131936]">
              {editingId ? 'Edit Project' : 'New Project'}
            </h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Project Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              required
              placeholder="Category (e.g. Smart Agriculture Platform)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>

          <textarea
            required
            rows={3}
            placeholder="Project Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Technologies (comma-separated: React.js, Node.js, MongoDB)"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="Features (comma-separated)"
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="Live Demo URL (optional)"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="GitHub Repository URL (optional)"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
            <input
              placeholder="Image URL (or upload)"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">{imageFile ? imageFile.name : 'Upload Screenshot'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
            <input
              type="number"
              min={0}
              placeholder="Order (e.g. 1)"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Featured on Home</span>
            </label>
          </div>

          {(previewUrl || form.imageUrl) && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 w-48">
              <img
                src={previewUrl || resolveMediaUrl(form.imageUrl)}
                alt="Project preview"
                className="w-full aspect-[16/10] object-cover rounded-lg"
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="gradient-btn px-5 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-70"
            >
              {saving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((proj) => (
          <div
            key={proj._id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-slate-100 relative">
              {proj.imageUrl && (
                <img
                  src={resolveMediaUrl(proj.imageUrl)}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => handleToggleFeatured(proj._id)}
                title="Toggle Featured"
                className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-sm ${
                  proj.featured
                    ? 'bg-amber-400 text-slate-900'
                    : 'bg-white/90 text-slate-600'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${proj.featured ? 'fill-slate-900' : ''}`} />
                <span>{proj.featured ? 'Featured' : 'Standard'}</span>
              </button>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-indigo-600 uppercase">{proj.category}</p>
                <h4 className="font-display font-bold text-base text-[#131936]">{proj.title}</h4>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{proj.description}</p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEdit(proj)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(proj._id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
