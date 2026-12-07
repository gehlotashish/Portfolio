import { useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';

const EMPTY_FORM = {
  degree: '',
  institution: '',
  university: '',
  passingYear: '',
  duration: '',
  score: '',
  description: '',
};

export default function AdminEducationTab({ educations, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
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
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await adminApi.updateEducation(editingId, form);
        notify('success', 'Education updated');
      } else {
        await adminApi.createEducation(form);
        notify('success', 'Education added');
      }
      setShowForm(false);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save education');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this education entry?')) return;
    try {
      await adminApi.deleteEducation(id);
      notify('success', 'Education deleted');
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete education');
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
          <textarea
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <div className="flex justify-end">
            <button type="submit" className="gradient-btn px-5 py-2 rounded-xl text-white text-sm font-semibold">
              {editingId ? 'Update Education' : 'Save Education'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {educations.map((edu) => (
          <div
            key={edu._id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-start justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <h4 className="font-display font-bold text-lg text-[#131936]">{edu.degree}</h4>
              <p className="text-xs text-slate-500">
                {[edu.institution, edu.university, edu.passingYear].filter(Boolean).join(' • ') ||
                  'Configure college, university, and passing year in Edit'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(edu)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(edu._id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
