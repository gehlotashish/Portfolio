import { useEffect, useMemo, useState } from 'react';
import { Edit2, Eye, Layers, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';
import ConfirmDialog from './ConfirmDialog';
import ProjectModal from '../ProjectModal';
import ReorderControls from './ReorderControls';
import { useListReorder } from '../../hooks/useListReorder';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const isSafeHttpUrl = (val) => {
  if (!val || !val.trim()) return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};
const isSafeMediaUrl = (val) => {
  if (!val || !val.trim()) return true;
  const trimmed = val.trim();
  if (!trimmed.includes('..') && (trimmed.startsWith('/videos/') || trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/'))) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
};

const EMPTY_FORM = {
  title: '',
  category: '',
  description: '',
  technologies: '',
  features: '',
  imageUrl: '',
  videoUrl: '',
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
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState('all');
  const [viewingProject, setViewingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  const {
    orderedItems: orderedProjects,
    draggedId,
    reordering,
    moveItem,
    getDragProps,
  } = useListReorder(projects, adminApi.reorderProjects, notify, 'Projects');

  const isFiltered = Boolean(searchQuery.trim()) || featuredFilter !== 'all';

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedProjects.filter((proj) => {
      if (featuredFilter === 'featured' && !proj.featured) return false;
      if (featuredFilter === 'standard' && proj.featured) return false;
      if (!q) return true;
      return (
        proj.title?.toLowerCase().includes(q) ||
        proj.category?.toLowerCase().includes(q) ||
        (proj.technologies || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [orderedProjects, searchQuery, featuredFilter]);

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
    setForm({ ...EMPTY_FORM, order: projects.length + 1 });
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
      videoUrl: proj.videoUrl || '',
      liveUrl: proj.liveUrl || '',
      githubUrl: proj.githubUrl || '',
      featured: Boolean(proj.featured),
      order: proj.order ?? 0,
    });
    setImageFile(null);
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      notify('error', 'Only JPG, JPEG, PNG, and WEBP images are allowed.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      notify('error', 'Image size must be 5 MB or less.');
      e.target.value = '';
      return;
    }
    setImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const techList = form.technologies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (techList.length === 0) {
      notify('error', 'Please enter at least one technology.');
      return;
    }
    if (!isSafeHttpUrl(form.liveUrl)) {
      notify('error', 'Live Demo URL must start with http:// or https://.');
      return;
    }
    if (!isSafeHttpUrl(form.githubUrl)) {
      notify('error', 'GitHub URL must start with http:// or https://.');
      return;
    }
    if (!isSafeMediaUrl(form.videoUrl)) {
      notify('error', 'Teaser Video URL must start with http(s):// or /videos/.');
      return;
    }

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
      setImageFile(null);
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteProject(deleteTarget._id);
      notify('success', 'Project deleted');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete project');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search projects or tech..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          />
        </div>
        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
          {[
            { id: 'all', label: `All (${projects.length})` },
            { id: 'featured', label: `Featured (${projects.filter((p) => p.featured).length})` },
            { id: 'standard', label: `Standard (${projects.filter((p) => !p.featured).length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFeaturedFilter(item.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                featuredFilter === item.id
                  ? 'gradient-btn text-white'
                  : 'text-slate-600 hover:text-indigo-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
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

          <input
            placeholder="Teaser Video URL (optional, e.g. /videos/farmwise-teaser.mp4 or YouTube/MP4 URL)"
            value={form.videoUrl}
            onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />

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
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageChange}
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
            <div className="flex items-start gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 w-48">
                <img
                  src={previewUrl || resolveMediaUrl(form.imageUrl)}
                  alt="Project preview"
                  className="w-full aspect-[16/10] object-cover rounded-lg"
                />
              </div>
              {imageFile && (
                <button
                  type="button"
                  onClick={() => setImageFile(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Clear File
                </button>
              )}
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

      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          {projects.length === 0 ? 'No projects added yet.' : 'No projects match your search or filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((proj, idx) => {
            const imgSrc = resolveMediaUrl(proj.imageUrl);
            const showFallback = !imgSrc || brokenImages[proj._id];

            return (
              <div
                key={proj._id}
                {...getDragProps(proj._id, isFiltered)}
                className={`bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col transition-opacity ${
                  draggedId === proj._id ? 'opacity-60 border-indigo-400' : 'border-slate-200/80'
                }`}
              >
                <div className="aspect-[16/9] bg-slate-100 relative">
                  {!showFallback ? (
                    <img
                      src={imgSrc}
                      alt={proj.title}
                      onError={() => setBrokenImages((prev) => ({ ...prev, [proj._id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                      <Layers className="w-7 h-7" />
                      <span className="text-[11px] font-medium">No preview image</span>
                    </div>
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
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display font-bold text-base text-[#131936] truncate">{proj.title}</h4>
                      {proj.videoUrl && (
                        <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                          Teaser
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{proj.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <ReorderControls
                      compact
                      disabled={isFiltered || reordering}
                      disableUp={idx === 0}
                      disableDown={idx === filteredProjects.length - 1}
                      onMoveUp={() => moveItem(proj._id, -1)}
                      onMoveDown={() => moveItem(proj._id, 1)}
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingProject(proj)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(proj)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proj)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProjectModal project={viewingProject} onClose={() => setViewingProject(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Permanently delete "${deleteTarget?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete Project"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
