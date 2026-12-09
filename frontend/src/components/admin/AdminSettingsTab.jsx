import { useState } from 'react';
import { KeyRound, Save, Upload } from 'lucide-react';
import { adminApi } from '../../services/api';

export default function AdminSettingsTab({ config, onRefresh, notify }) {
  const [form, setForm] = useState({
    email: config?.email || '',
    phone: config?.phone || '',
    location: config?.location || 'Indore, Madhya Pradesh, India',
    githubUrl: config?.githubUrl || '',
    linkedinUrl: config?.linkedinUrl || '',
    portfolioUrl: config?.portfolioUrl || 'https://portfolio-frontend-zeta-jet.vercel.app',
    yearsOfLearning: config?.yearsOfLearning || '',
    internshipExperience: config?.internshipExperience || '5 Months',
    resumeSummary: config?.resumeSummary || '',
    resumeCertificationsText: config?.resumeCertificationsText || '',
    resumeHobbiesText: config?.resumeHobbiesText || 'Editing & Designing',
  });
  const [cvFile, setCvFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (cvFile) fd.append('cv', cvFile);

      await adminApi.updateConfig(fd);
      notify('success', 'Portfolio settings saved');
      setCvFile(null);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h3 className="font-display font-bold text-xl text-[#131936]">Profile &amp; Contact Settings</h3>
        <p className="text-xs text-slate-500">
          Configure contact email, phone, social links, statistics, and custom CV PDF.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Email</label>
            <input
              type="email"
              placeholder="your-email@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
            <input
              placeholder="+91 ..."
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">GitHub URL</label>
            <input
              placeholder="https://github.com/username"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">LinkedIn URL</label>
            <input
              placeholder="https://linkedin.com/in/username"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Portfolio URL</label>
            <input
              type="url"
              placeholder="https://your-portfolio.vercel.app"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Years of Learning</label>
            <input
              placeholder="e.g. 3+"
              value={form.yearsOfLearning}
              onChange={(e) => setForm({ ...form, yearsOfLearning: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Internship Experience</label>
            <input
              placeholder="e.g. 5 Months"
              value={form.internshipExperience}
              onChange={(e) => setForm({ ...form, internshipExperience: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-4">
          <div>
            <h4 className="font-display font-bold text-base text-[#131936]">Resume Content</h4>
            <p className="text-xs text-slate-500 mt-1">
              These fields update the auto-generated resume. Existing Projects, Skills, Experience, and Education tabs also appear in the resume.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Summary</label>
            <textarea
              rows={5}
              placeholder="Write your professional summary"
              value={form.resumeSummary}
              onChange={(e) => setForm({ ...form, resumeSummary: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Certifications (one per line: Title | Date | Clickable URL)
            </label>
            <textarea
              rows={4}
              placeholder="Frontend Developer (React) Certification | Dec 2025 | https://..."
              value={form.resumeCertificationsText}
              onChange={(e) => setForm({ ...form, resumeCertificationsText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hobbies (one per line)</label>
            <textarea
              rows={2}
              placeholder="Editing & Designing"
              value={form.resumeHobbiesText}
              onChange={(e) => setForm({ ...form, resumeHobbiesText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Upload Custom CV (PDF)</label>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{cvFile ? cvFile.name : 'Choose PDF (optional — auto-generated CV used otherwise)'}</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setCvFile(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="gradient-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      <div className="pt-2">
        <h3 className="font-display font-bold text-xl text-[#131936]">Account Security</h3>
        <p className="text-xs text-slate-500">Update your Admin CMS login password.</p>
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (pwdForm.newPassword.length < 6) {
            notify('error', 'New password must be at least 6 characters.');
            return;
          }
          if (pwdForm.newPassword !== pwdForm.confirmPassword) {
            notify('error', 'New password and confirmation do not match.');
            return;
          }
          try {
            setUpdatingPwd(true);
            await adminApi.updatePassword({
              currentPassword: pwdForm.currentPassword,
              newPassword: pwdForm.newPassword,
            });
            notify('success', 'Admin password updated successfully');
            setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
          } catch (err) {
            notify('error', err.response?.data?.message || 'Failed to update password');
          } finally {
            setUpdatingPwd(false);
          }
        }}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updatingPwd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-70"
          >
            <KeyRound className="w-4 h-4" />
            <span>{updatingPwd ? 'Updating...' : 'Update Password'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
