import { Briefcase, FolderGit2, GraduationCap, History, Layers, Mail, MailOpen } from 'lucide-react';

export default function AdminOverviewTab({ stats, onNavigateTab }) {
  const counts = stats?.counts || null;
  const recentMessages = stats?.recentMessages || [];
  const recentActivity = stats?.recentActivity || [];

  const cards = [
    {
      label: 'Total Projects',
      value: counts ? counts.totalProjects : '—',
      sub: counts ? `${counts.featuredProjects} featured` : 'Unavailable',
      icon: FolderGit2,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      tab: 'projects',
    },
    {
      label: 'Total Skills',
      value: counts ? counts.totalSkills : '—',
      sub: 'Across 4 categories',
      icon: Layers,
      color: 'bg-sky-50 text-sky-600 border-sky-100',
      tab: 'skills',
    },
    {
      label: 'Experience',
      value: counts ? counts.totalExperiences : '—',
      sub: 'Work & internships',
      icon: Briefcase,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      tab: 'experience',
    },
    {
      label: 'Education',
      value: counts ? counts.totalEducations : '—',
      sub: 'Academic records',
      icon: GraduationCap,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      tab: 'education',
    },
    {
      label: 'Total Messages',
      value: counts ? counts.totalMessages : '—',
      sub: counts ? `${counts.unreadMessages} unread` : 'Unavailable',
      icon: Mail,
      color: 'bg-violet-50 text-violet-600 border-violet-100',
      tab: 'messages',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="text-left bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-slate-500">{card.label}</span>
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="font-display text-3xl font-bold text-[#131936]">{card.value}</p>
              <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Recent Messages */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-[#131936]">Recent Messages</h3>
          <button
            type="button"
            onClick={() => onNavigateTab('messages')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            View All
          </button>
        </div>

        {recentMessages.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No contact messages received yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentMessages.map((msg) => (
              <div key={msg._id} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    {msg.isRead ? (
                      <MailOpen className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 shrink-0" />
                    )}
                    <p className="font-semibold text-sm text-[#131936] truncate">{msg.subject}</p>
                  </div>
                  <p className="text-xs text-slate-500">
                    From <span className="font-medium text-slate-700">{msg.fullName}</span> ({msg.email})
                  </p>
                  <p className="text-sm text-slate-600 line-clamp-1">{msg.message}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(msg.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Admin Activity */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-600" />
            <h3 className="font-display font-bold text-lg text-[#131936]">Recent Activity</h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('activity')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            View Logs
          </button>
        </div>

        {recentActivity.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No admin activity logged yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((log) => (
              <div key={log._id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#131936] truncate">{log.summary}</p>
                  <p className="text-xs text-slate-500">
                    {log.entity} • {log.actorEmail}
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
    </div>
  );
}
