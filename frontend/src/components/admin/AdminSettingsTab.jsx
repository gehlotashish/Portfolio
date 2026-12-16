import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Eye,
  FileText,
  KeyRound,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { adminApi, portfolioApi } from '../../services/api';

const MAX_CV_SIZE = 10 * 1024 * 1024;
const buildFormState = (config) => ({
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

export default function AdminSettingsTab({ config, stats, onRefresh, notify }) {
  const [form, setForm] = useState(() => buildFormState(config));
  const [cvFile, setCvFile] = useState(null);
  const [clearCv, setClearCv] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewBlobUrl, setPreviewBlobUrl] = useState('');
  const [previewMode, setPreviewMode] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [updatingPwd, setUpdatingPwd] = useState(false);

  useEffect(() => {
    if (config) {
      setForm(buildFormState(config));
      setClearCv(false);
    }
  }, [config]);

  useEffect(() => {
    return () => {
      if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
    };
  }, [previewBlobUrl]);

  const openCvPreview = async (generatedOnly) => {
    try {
      setLoadingPreview(true);
      if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
      const url = await portfolioApi.fetchCvPreviewBlobUrl({ generatedOnly });
      setPreviewBlobUrl(url);
      setPreviewMode(generatedOnly ? 'Auto-Generated ATS CV' : 'Active Public CV');
    } catch (err) {
      notify('error', err.response?.data?.message || 'Could not load CV preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  const closeCvPreview = () => {
    if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
    setPreviewBlobUrl('');
    setPreviewMode('');
  };

  const counts = stats?.counts || {};
  const atsChecks = [
    { label: 'Contact Email', ok: Boolean(form.email.trim()) },
    { label: 'GitHub & LinkedIn URLs', ok: Boolean(form.githubUrl.trim() && form.linkedinUrl.trim()) },
    { label: 'Professional Summary', ok: form.resumeSummary.trim().length >= 30 },
    { label: 'Skills (5+)', ok: (counts.totalSkills ?? 0) >= 5 },
    { label: 'Projects (1+)', ok: (counts.totalProjects ?? 0) >= 1 },
    { label: 'Education (1+)', ok: (counts.totalEducations ?? 0) >= 1 },
  ];
  const atsReadyCount = atsChecks.filter((c) => c.ok).length;

  const handleCvChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setCvFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      notify('error', 'Only PDF files are allowed for CV upload.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_CV_SIZE) {
      notify('error', 'CV PDF size must be 10 MB or less.');
      e.target.value = '';
      return;
    }
    setClearCv(false);
    setCvFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (clearCv) fd.append('clearCv', 'true');
      if (cvFile) fd.append('cv', cvFile);

      await adminApi.updateConfig(fd);
      notify('success', 'Portfolio settings saved');
      setCvFile(null);
      setClearCv(false);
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
            <input
              placeholder="Indore, Madhya Pradesh, India"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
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

        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-600">Upload Custom CV (PDF)</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{cvFile ? cvFile.name : 'Choose PDF (optional — auto-generated CV used otherwise)'}</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={handleCvChange}
              />
            </label>
            <a
              href={portfolioApi.getCvDownloadUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Current CV</span>
            </a>
            {(config?.hasCustomCv || config?.cvUrl) && !clearCv && (
              <button
                type="button"
                onClick={() => {
                  setCvFile(null);
                  setClearCv(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Custom CV</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            {clearCv
              ? 'Custom CV will be removed on Save Settings (auto-generated CV will be used).'
              : config?.hasCustomCv || config?.cvUrl
                ? 'Active CV: Custom uploaded PDF'
                : 'Active CV: Auto-generated dynamic resume PDF'}
          </p>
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

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-[#131936]">ATS Resume Studio</h4>
              <p className="text-xs text-slate-500">
                Readiness score: <span className="font-semibold text-indigo-600">{atsReadyCount}/{atsChecks.length}</span> checks complete
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loadingPreview}
              onClick={() => openCvPreview(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold disabled:opacity-60"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{loadingPreview ? 'Rendering...' : 'Preview Generated ATS CV'}</span>
            </button>
            {(config?.hasCustomCv || config?.cvUrl) && (
              <button
                type="button"
                disabled={loadingPreview}
                onClick={() => openCvPreview(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-60"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Active CV</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {atsChecks.map((check) => (
            <div
              key={check.label}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border ${
                check.ok
                  ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-700'
                  : 'bg-amber-50/70 border-amber-200/80 text-amber-700'
              }`}
            >
              {check.ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CircleAlert className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{check.label}</span>
            </div>
          ))}
        </div>

        {previewBlobUrl && (
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
            <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#131936]">{previewMode}</span>
              <button
                type="button"
                onClick={closeCvPreview}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
                <span>Close Preview</span>
              </button>
            </div>
            <iframe
              src={previewBlobUrl}
              title="Resume PDF Preview"
              className="w-full h-[520px] bg-white"
            />
          </div>
        )}
      </div>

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
