import { useCallback, useEffect, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import { adminApi } from '../../services/api';

const ENTITIES = ['all', 'Admin', 'Project', 'Skill', 'Experience', 'Education', 'ContactMessage', 'SiteConfig'];
const ACTIONS = [
  'all',
  'login',
  'password_update',
  'create',
  'update',
  'delete',
  'reorder',
  'toggle_featured',
  'settings_update',
];

const ACTION_STYLES = {
  login: 'bg-sky-50 text-sky-700 border-sky-200',
  password_update: 'bg-amber-50 text-amber-700 border-amber-200',
  create: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  update: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delete: 'bg-rose-50 text-rose-700 border-rose-200',
  reorder: 'bg-violet-50 text-violet-700 border-violet-200',
  toggle_featured: 'bg-amber-50 text-amber-700 border-amber-200',
  settings_update: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export default function AdminActivityTab({ notify }) {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [entity, setEntity] = useState('all');
  const [action, setAction] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAuditLogs({ page, limit: 12, entity, action });
      setLogs(res.logs || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [action, entity, notify, page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-xl text-[#131936]">Admin Activity &amp; Audit Logs</h3>
          <p className="text-xs text-slate-500">
            Track authentication events, content mutations, reordering, and settings changes (retained for 90 days).
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={loadLogs}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-slate-700 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by entity"
          value={entity}
          onChange={(e) => {
            setEntity(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700"
        >
          {ENTITIES.map((item) => (
            <option key={item} value={item}>
              {item === 'all' ? 'All Entities' : item}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by action"
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-700"
        >
          {ACTIONS.map((item) => (
            <option key={item} value={item}>
              {item === 'all' ? 'All Actions' : item.replace('_', ' ')}
            </option>
          ))}
        </select>

        <span className="text-xs text-slate-500 ml-auto">{pagination.total} event(s)</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading && logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading activity logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <History className="w-6 h-6 text-slate-400" />
            <span>No audit events match the selected filters.</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div
                key={log._id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        ACTION_STYLES[log.action] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {log.action.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-600">{log.entity}</span>
                    <span className="text-sm font-medium text-[#131936]">{log.summary}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Actor: <span className="font-medium text-slate-700">{log.actorEmail}</span>
                    {log.ipAddress ? ` • IP: ${log.ipAddress}` : ''}
                  </p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
