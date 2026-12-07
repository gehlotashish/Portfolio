import { useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';

const EMPTY_FORM = {
  company: '',
  position: '',
  duration: '',
  location: '',
  description: '',
  responsibilities: '',
  technologies: '',
};

export default function AdminExperienceTab({ experiences, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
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
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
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
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience entry?')) return;
    try {
      await adminApi.deleteExperience(id);
      notify('success', 'Experience deleted');
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete experience');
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
          <input
            placeholder="Technologies (comma-separated)"
            value={form.technologies}
            onChange={(e) => setForm({ ...form, technologies: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="submit" className="gradient-btn px-5 py-2 rounded-xl text-white text-sm font-semibold">
              {editingId ? 'Update Experience' : 'Save Experience'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {experiences.map((exp) => (
          <div
            key={exp._id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-start justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-indigo-600">{exp.company}</p>
              <h4 className="font-display font-bold text-lg text-[#131936]">{exp.position}</h4>
              <p className="text-xs text-slate-500">{exp.duration}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(exp)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(exp._id)}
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
