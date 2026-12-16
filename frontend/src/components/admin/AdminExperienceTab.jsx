import { useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import ConfirmDialog from './ConfirmDialog';
import ReorderControls from './ReorderControls';
import { useListReorder } from '../../hooks/useListReorder';

const EMPTY_FORM = {
  company: '',
  position: '',
  duration: '',
  location: '',
  description: '',
  responsibilities: '',
  technologies: '',
  order: 0,
};

export default function AdminExperienceTab({ experiences, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    orderedItems: orderedExperiences,
    draggedId,
    reordering,
    moveItem,
    getDragProps,
  } = useListReorder(experiences, adminApi.reorderExperiences, notify, 'Experience');

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: experiences.length + 1 });
    setShowForm(true);
  };

  const openEdit = (exp) => {
    setEditingId(exp._id);
    setForm({
      company: exp.company || '',
      position: exp.position || '',
      duration: exp.duration || '',
      location: exp.location || '',
      description: exp.description || '',
      responsibilities: (exp.responsibilities || []).join('\n'),
      technologies: (exp.technologies || []).join(', '),
      order: exp.order ?? 0,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        ...form,
        order: Number(form.order) || 0,
        responsibilities: form.responsibilities
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        technologies: form.technologies
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await adminApi.updateExperience(editingId, payload);
        notify('success', 'Experience updated');
      } else {
        await adminApi.createExperience(payload);
        notify('success', 'Experience added');
      }
      setShowForm(false);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save experience');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteExperience(deleteTarget._id);
      notify('success', 'Experience deleted');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete experience');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-xl text-[#131936]">Experience Management</h3>
          <p className="text-xs text-slate-500">Manage internships and professional experience timeline entries.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="gradient-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Experience</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-indigo-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm text-[#131936]">{editingId ? 'Edit Experience' : 'New Experience'}</h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Company Name"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              required
              placeholder="Position / Designation"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              required
              placeholder="Duration (e.g. June 2025 – October 2025)"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Role summary"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Responsibilities (one per line)"
            value={form.responsibilities}
            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              placeholder="Technologies (comma-separated)"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Order (e.g. 1)"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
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
              className="gradient-btn px-5 py-2 rounded-xl text-white text-sm font-semibold disabled:opacity-70"
            >
              {saving ? 'Saving...' : editingId ? 'Update Experience' : 'Save Experience'}
            </button>
          </div>
        </form>
      )}

      {orderedExperiences.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No experience entries added yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orderedExperiences.map((exp, idx) => (
            <div
              key={exp._id}
              {...getDragProps(exp._id)}
              className={`bg-white rounded-2xl border p-5 flex flex-wrap items-start justify-between gap-4 shadow-sm transition-opacity ${
                draggedId === exp._id ? 'opacity-60 border-indigo-400' : 'border-slate-200/80'
              }`}
            >
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs font-semibold text-indigo-600">{exp.company}</p>
                <h4 className="font-display font-bold text-lg text-[#131936]">{exp.position}</h4>
                <p className="text-xs text-slate-500">
                  {[exp.duration, exp.location].filter(Boolean).join(' • ')}
                </p>
                {exp.description && (
                  <p className="text-xs text-slate-600 pt-1 line-clamp-2">{exp.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <ReorderControls
                  disabled={reordering}
                  disableUp={idx === 0}
                  disableDown={idx === orderedExperiences.length - 1}
                  onMoveUp={() => moveItem(exp._id, -1)}
                  onMoveDown={() => moveItem(exp._id, 1)}
                />
                <button
                  type="button"
                  onClick={() => openEdit(exp)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(exp)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience"
        message={`Delete "${deleteTarget?.position || ''} at ${deleteTarget?.company || ''}"?`}
        confirmLabel="Delete Experience"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
