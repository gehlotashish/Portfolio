import { useEffect, useMemo, useState } from 'react';
import { Check, Mail, MailOpen, Reply, Search, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import ConfirmDialog from './ConfirmDialog';

const PAGE_SIZE = 5;

export default function AdminMessagesTab({ messages, onRefresh, notify }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const counts = useMemo(
    () => ({
      all: messages.length,
      unread: messages.filter((m) => !m.isRead).length,
      read: messages.filter((m) => m.isRead).length,
    }),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((msg) => {
      if (filter === 'unread' && msg.isRead) return false;
      if (filter === 'read' && !msg.isRead) return false;
      if (!q) return true;
      return (
        msg.fullName?.toLowerCase().includes(q) ||
        msg.email?.toLowerCase().includes(q) ||
        msg.subject?.toLowerCase().includes(q) ||
        msg.message?.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [filter, query]);

  const paginatedMessages = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredMessages.slice(start, start + PAGE_SIZE);
  }, [filteredMessages, currentPage]);

  const handleToggleRead = async (msg) => {
    try {
      setBusyId(msg._id);
      await adminApi.markMessageRead(msg._id, !msg.isRead);
      notify('success', msg.isRead ? 'Marked as unread' : 'Marked as read');
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to update message');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteMessage(deleteTarget._id);
      notify('success', 'Message deleted');
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete message');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-xl text-[#131936]">Contact Messages</h3>
          <p className="text-xs text-slate-500">
            Review recruiter inquiries and messages submitted via the portfolio form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Search messages..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
            />
          </div>

          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
            {[
              { id: 'all', label: `All (${counts.all})` },
              { id: 'unread', label: `Unread (${counts.unread})` },
              { id: 'read', label: `Read (${counts.read})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  filter === item.id
                    ? 'gradient-btn text-white'
                    : 'text-slate-600 hover:text-indigo-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredMessages.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          {messages.length === 0 ? 'No messages found.' : 'No messages match the current filter.'}
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedMessages.map((msg) => (
            <div
              key={msg._id}
              className={`bg-white rounded-2xl border p-5 shadow-sm space-y-3 ${
                msg.isRead ? 'border-slate-200/80' : 'border-indigo-300 ring-1 ring-indigo-100'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {msg.isRead ? (
                      <MailOpen className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Mail className="w-4 h-4 text-indigo-600" />
                    )}
                    <h4 className="font-display font-bold text-base text-[#131936]">{msg.subject}</h4>
                    {!msg.isRead && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    From <span className="font-semibold text-slate-700">{msg.fullName}</span> •{' '}
                    <a href={`mailto:${msg.email}`} className="text-indigo-600 hover:underline">
                      {msg.email}
                    </a>{' '}
                    • {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </a>
                  <button
                    type="button"
                    disabled={busyId === msg._id}
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 disabled:opacity-60"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{msg.isRead ? 'Mark Unread' : 'Mark as Read'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === msg._id}
                    onClick={() => setDeleteTarget(msg)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-4 whitespace-pre-wrap">
                {msg.message}
              </p>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-500">
                Page {currentPage} of {totalPages} ({filteredMessages.length} messages)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        message={`Delete message "${deleteTarget?.subject || ''}" from ${deleteTarget?.fullName || ''}?`}
        confirmLabel="Delete Message"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
