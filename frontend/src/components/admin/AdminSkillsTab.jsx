import { useMemo, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import TechIcon from '../TechIcon';

const CATEGORIES = ['Frontend', 'Backend', 'Database', 'Tools'];
const ICON_PRESETS = [
  'html5',
  'css3',
  'javascript',
  'react',
  'tailwind',
  'nodejs',
  'express',
  'restapi',
  'mongodb',
  'mongoose',
  'git',
  'github',
  'vscode',
  'postman',
  'figma',
];
const EMPTY_FORM = { name: '', category: 'Frontend', iconKey: '', order: 0 };

export default function AdminSkillsTab({ skills, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');

  const filteredSkills = useMemo(() => {
    if (filterCategory === 'All') return skills;
    return skills.filter((s) => s.category === filterCategory);
  }, [skills, filterCategory]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      name: skill.name,
      category: skill.category,
      iconKey: skill.iconKey || '',
      order: skill.order ?? 0,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editingId) {
        await adminApi.updateSkill(editingId, payload);
        notify('success', 'Skill updated');
      } else {
        await adminApi.createSkill(payload);
        notify('success', 'Skill added');
      }
      setShowForm(false);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save skill');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this skill?')) return;
    try {
      await adminApi.deleteSkill(id);
      notify('success', 'Skill removed');
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete skill');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-xl text-[#131936]">Skills Management</h3>
          <p className="text-xs text-slate-500">Add, categorize, or update technologies shown in the carousel.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="gradient-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {/* Category filter bar */}
      <div className="flex flex-wrap gap-2">
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              filterCategory === cat
                ? 'gradient-btn text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-indigo-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm text-[#131936]">{editingId ? 'Edit Skill' : 'Add Skill'}</h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              required
              placeholder="Technology Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              list="skill-icon-presets"
              placeholder="Icon key (e.g. react)"
              value={form.iconKey}
              onChange={(e) => setForm({ ...form, iconKey: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <datalist id="skill-icon-presets">
              {ICON_PRESETS.map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
            <input
              type="number"
              min={0}
              placeholder="Order"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            <button type="submit" className="gradient-btn px-4 py-2.5 rounded-xl text-white text-sm font-semibold">
              {editingId ? 'Save Changes' : 'Add Skill'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {filteredSkills.map((skill) => (
          <div
            key={skill._id}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col items-center text-center gap-2.5 shadow-sm"
          >
            <TechIcon iconKey={skill.iconKey} name={skill.name} category={skill.category} />
            <div>
              <p className="font-semibold text-sm text-[#131936]">{skill.name}</p>
              <span className="text-[11px] font-medium text-indigo-600">{skill.category}</span>
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => openEdit(skill)}
                className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                aria-label={`Edit ${skill.name}`}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(skill._id)}
                className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                aria-label={`Delete ${skill.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
