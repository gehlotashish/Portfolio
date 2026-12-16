import { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import TechIcon from '../TechIcon';
import ConfirmDialog from './ConfirmDialog';
import ReorderControls from './ReorderControls';
import { useListReorder } from '../../hooks/useListReorder';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    orderedItems: orderedSkills,
    draggedId,
    reordering,
    moveItem,
    getDragProps,
  } = useListReorder(skills, adminApi.reorderSkills, notify, 'Skills');

  const isFiltered = filterCategory !== 'All' || Boolean(searchQuery.trim());

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedSkills.filter((s) => {
      if (filterCategory !== 'All' && s.category !== filterCategory) return false;
      if (!q) return true;
      return s.name?.toLowerCase().includes(q) || s.category?.toLowerCase().includes(q);
    });
  }, [orderedSkills, filterCategory, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: skills.length + 1 });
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
    const cleanName = form.name.trim();
    if (!cleanName) {
      notify('error', 'Technology name is required.');
      return;
    }
    try {
      setSaving(true);
      const payload = { ...form, name: cleanName, order: Number(form.order) || 0 };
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
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteSkill(deleteTarget._id);
      notify('success', 'Skill removed');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete skill');
    } finally {
      setDeleting(false);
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

      {/* Category filter bar & search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
          />
        </div>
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
            <button
              type="submit"
              disabled={saving}
              className="gradient-btn px-4 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-70"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Skill'}
            </button>
          </div>
        </form>
      )}

      {filteredSkills.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          {skills.length === 0 ? 'No skills added yet.' : 'No skills match the current filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {filteredSkills.map((skill, idx) => (
            <div
              key={skill._id}
              {...getDragProps(skill._id, isFiltered)}
              className={`bg-white rounded-2xl border p-4 flex flex-col items-center text-center gap-2.5 shadow-sm transition-opacity ${
                draggedId === skill._id ? 'opacity-60 border-indigo-400' : 'border-slate-200/80'
              }`}
            >
              <TechIcon iconKey={skill.iconKey} name={skill.name} category={skill.category} />
              <div>
                <p className="font-semibold text-sm text-[#131936]">{skill.name}</p>
                <span className="text-[11px] font-medium text-indigo-600">{skill.category}</span>
              </div>
              <div className="flex items-center gap-1 pt-1">
                <ReorderControls
                  compact
                  disabled={isFiltered || reordering}
                  disableUp={idx === 0}
                  disableDown={idx === filteredSkills.length - 1}
                  onMoveUp={() => moveItem(skill._id, -1)}
                  onMoveDown={() => moveItem(skill._id, 1)}
                />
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
                  onClick={() => setDeleteTarget(skill)}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                  aria-label={`Delete ${skill.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Skill"
        message={`Remove "${deleteTarget?.name || ''}" from your skills list?`}
        confirmLabel="Remove Skill"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
