import { useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import ConfirmDialog from './ConfirmDialog';
import ReorderControls from './ReorderControls';
import { useListReorder } from '../../hooks/useListReorder';

const EMPTY_FORM = {
  degree: '',
  institution: '',
  university: '',
  passingYear: '',
  duration: '',
  score: '',
  description: '',
  order: 0,
};

export default function AdminEducationTab({ educations, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    orderedItems: orderedEducations,
    draggedId,
    reordering,
    moveItem,
    getDragProps,
  } = useListReorder(educations, adminApi.reorderEducations, notify, 'Education');

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: educations.length + 1 });
    setShowForm(true);
  };

  const openEdit = (edu) => {
    setEditingId(edu._id);
    setForm({
      degree: edu.degree || '',
      institution: edu.institution || '',
      university: edu.university || '',
      passingYear: edu.passingYear || '',
      duration: edu.duration || '',
      score: edu.score || '',
      description: edu.description || '',
      order: edu.order ?? 0,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editingId) {
        await adminApi.updateEducation(editingId, payload);
        notify('success', 'Education updated');
      } else {
        await adminApi.createEducation(payload);
        notify('success', 'Education added');
      }
      setShowForm(false);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save education');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteEducation(deleteTarget._id);
      notify('success', 'Education deleted');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete education');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-xl text-[#131936]">Education Management</h3>
          <p className="text-xs text-slate-500">Configure degree, college name, university, and passing year.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="gradient-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-indigo-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm text-[#131936]">{editingId ? 'Edit Education' : 'New Education'}</h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Degree (e.g. B.Tech – Computer Science)"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="College / Institution Name"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="University Name"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="Passing Year (e.g. 2025)"
              value={form.passingYear}
              onChange={(e) => setForm({ ...form, passingYear: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="Duration (optional)"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              placeholder="CGPA / Percentage (optional)"
              value={form.score}
              onChange={(e) => setForm({ ...form, score: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <textarea
              rows={2}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Order (e.g. 1)"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm self-start"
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
              {saving ? 'Saving...' : editingId ? 'Update Education' : 'Save Education'}
            </button>
          </div>
        </form>
      )}

      {orderedEducations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No education entries added yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orderedEducations.map((edu, idx) => (
            <div
              key={edu._id}
              {...getDragProps(edu._id)}
              className={`bg-white rounded-2xl border p-5 flex flex-wrap items-start justify-between gap-4 shadow-sm transition-opacity ${
                draggedId === edu._id ? 'opacity-60 border-indigo-400' : 'border-slate-200/80'
              }`}
            >
              <div className="space-y-1 max-w-2xl">
                <h4 className="font-display font-bold text-lg text-[#131936]">{edu.degree}</h4>
                <p className="text-xs text-slate-500">
                  {[edu.institution, edu.university, edu.passingYear, edu.duration, edu.score]
                    .filter(Boolean)
                    .join(' • ') || 'Configure college, university, and passing year in Edit'}
                </p>
                {edu.description && (
                  <p className="text-xs text-slate-600 pt-1 line-clamp-2">{edu.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <ReorderControls
                  disabled={reordering}
                  disableUp={idx === 0}
                  disableDown={idx === orderedEducations.length - 1}
                  onMoveUp={() => moveItem(edu._id, -1)}
                  onMoveDown={() => moveItem(edu._id, 1)}
                />
                <button
                  type="button"
                  onClick={() => openEdit(edu)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(edu)}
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
        title="Delete Education"
        message={`Delete "${deleteTarget?.degree || ''}"?`}
        confirmLabel="Delete Education"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
