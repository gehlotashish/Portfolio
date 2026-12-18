import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Settings,
  Wrench,
  XCircle,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { adminApi, portfolioApi } from '../services/api';
import { ADMIN_LOGIN_PATH, useNoIndexMeta } from '../utils/adminRoutes';
import { saveLivePortfolioCache } from '../utils/portfolioCache';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminProjectsTab from '../components/admin/AdminProjectsTab';
import AdminSkillsTab from '../components/admin/AdminSkillsTab';
import AdminExperienceTab from '../components/admin/AdminExperienceTab';
import AdminEducationTab from '../components/admin/AdminEducationTab';
import AdminMessagesTab from '../components/admin/AdminMessagesTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';
import AdminActivityTab from '../components/admin/AdminActivityTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'activity', label: 'Activity', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  useNoIndexMeta();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [state, setState] = useState({
    stats: null,
    projects: [],
    skills: [],
    experiences: [],
    educations: [],
    messages: [],
    config: null,
  });

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoadError('');
    try {
      const results = await Promise.allSettled([
        adminApi.getDashboardStats(),
        portfolioApi.getProjects(),
        portfolioApi.getSkills(),
        portfolioApi.getExperiences(),
        portfolioApi.getEducations(),
        adminApi.getMessages(),
        portfolioApi.getConfig(),
      ]);

      const [statsRes, projectsRes, skillsRes, experiencesRes, educationsRes, messagesRes, configRes] = results;

      setState((prev) => {
        const next = {
          stats: statsRes.status === 'fulfilled' ? statsRes.value : prev.stats,
          projects: projectsRes.status === 'fulfilled' ? projectsRes.value : prev.projects,
          skills: skillsRes.status === 'fulfilled' ? skillsRes.value : prev.skills,
          experiences: experiencesRes.status === 'fulfilled' ? experiencesRes.value : prev.experiences,
          educations: educationsRes.status === 'fulfilled' ? educationsRes.value : prev.educations,
          messages: messagesRes.status === 'fulfilled' ? messagesRes.value : prev.messages,
          config: configRes.status === 'fulfilled' ? configRes.value : prev.config,
        };
        if (configRes.status === 'fulfilled' || projectsRes.status === 'fulfilled') {
          saveLivePortfolioCache(next);
        }
        return next;
      });

      const firstFailure = results.find((r) => r.status === 'rejected');
      if (firstFailure) {
        const err = firstFailure.reason;
        const msg = err?.response?.data?.message || err?.message || 'Failed to load some dashboard data';
        setLoadError(msg);
        if (err?.response?.status === 401) {
          logout();
          navigate(ADMIN_LOGIN_PATH, { replace: true });
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to load dashboard data';
      setLoadError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleLogout = () => {
    logout();
    navigate(ADMIN_LOGIN_PATH, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F6FB] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0B1026] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <BrandLogo size={34} />
            <div>
              <h1 className="font-display font-bold text-base leading-tight">Admin CMS</h1>
              <p className="text-[11px] text-indigo-300">Ashish Gehlot</p>
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const unread = tab.id === 'messages' ? state.stats?.counts?.unreadMessages : 0;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium shrink-0 transition-all ${
                    isActive
                      ? 'gradient-btn text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </span>
                  {unread > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-indigo-200 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Portfolio</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg text-[#131936] capitalize">
              {activeTab}
            </h2>
            <p className="text-xs text-slate-500 truncate">Signed in as {admin?.email}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshing || loading}
              onClick={() => {
                setRefreshing(true);
                fetchAllData();
              }}
              aria-label="Refresh dashboard data"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <Link
                to="/"
                className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold"
              >
                View Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 max-w-6xl w-full mx-auto">
          {loadError && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium border bg-rose-50 text-rose-700 border-rose-200">
              <div className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>Could not load dashboard data: {loadError}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  fetchAllData();
                }}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {toast && (
            <div
              className={`mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium border ${
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          )}

          {loading ? (
            <div className="py-20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <AdminOverviewTab stats={state.stats} onNavigateTab={setActiveTab} />
              )}
              {activeTab === 'projects' && (
                <AdminProjectsTab projects={state.projects} onRefresh={fetchAllData} notify={notify} />
              )}
              {activeTab === 'skills' && (
                <AdminSkillsTab skills={state.skills} onRefresh={fetchAllData} notify={notify} />
              )}
              {activeTab === 'experience' && (
                <AdminExperienceTab
                  experiences={state.experiences}
                  onRefresh={fetchAllData}
                  notify={notify}
                />
              )}
              {activeTab === 'education' && (
                <AdminEducationTab
                  educations={state.educations}
                  onRefresh={fetchAllData}
                  notify={notify}
                />
              )}
              {activeTab === 'messages' && (
                <AdminMessagesTab messages={state.messages} onRefresh={fetchAllData} notify={notify} />
              )}
              {activeTab === 'activity' && <AdminActivityTab notify={notify} />}
              {activeTab === 'settings' && (
                <AdminSettingsTab
                  key={state.config ? 'loaded' : 'empty'}
                  config={state.config}
                  stats={state.stats}
                  onRefresh={fetchAllData}
                  notify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
