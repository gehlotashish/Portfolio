import { Code2, Database, Globe, Server, Terminal } from 'lucide-react';

export default function TechIcon({ iconKey, name, category }) {
  const key = (iconKey || name || '').toLowerCase().replace(/[\s.]/g, '');

  const icons = {
    html5: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path fill="#E65100" d="M41 5H7l3 34 14 4 14-4 3-34z" />
        <path fill="#FF6D00" d="M24 8v31.9l11.2-3.2L37.7 8H24z" />
        <path fill="#FFF" d="M24 25v-4h8.6l-.7 11.5L24 35.1v-4.2l4.1-1.4.3-4.5H24zm8.9-8 .3-4H24v4h8.9z" />
        <path fill="#EEE" d="M24 30.9v4.2l-7.9-2.6-.4-5.5h4l.2 2.5 4.1 1.4zm-4.9-10.9-.3-3H24v-4h-9.2l.7 12H24v-4h-4.9z" />
      </svg>
    ),
    css3: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path fill="#0277BD" d="M41 5H7l3 34 14 4 14-4 3-34z" />
        <path fill="#039BE5" d="M24 8v31.9l11.2-3.2L37.7 8H24z" />
        <path fill="#FFF" d="M33.1 13H24v4h4.9l-.3 4H24v4h4.4l-.3 4.5-4.1 1.4v4.2l7.9-2.6L33.1 13z" />
        <path fill="#EEE" d="M24 13v4h-8.9l-.3-4H24zm0 8v4h-4.9l-.3-4H24zm0 9.9v4.2l-7.9-2.6-.4-5.5h4l.2 2.5 4.1 1.4z" />
      </svg>
    ),
    javascript: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="6" fill="#F7DF1E" />
        <path
          fill="#1E293B"
          d="M22.2 33.6c0 3.2-1.9 4.7-4.6 4.7-2.4 0-3.8-1.2-4.5-2.7l2.5-1.5c.5.8.9 1.5 2 1.5 1 0 1.6-.4 1.6-2V22.8h3v10.8zm13.4-1.3c0 3.4-2 5.9-5.8 5.9-3.1 0-5.1-1.5-6-3.4l2.5-1.5c.7 1.1 1.5 1.9 3.1 1.9 1.3 0 2.2-.7 2.2-1.6 0-1.1-.9-1.5-2.4-2.2l-.8-.4c-2.4-1-3.9-2.3-3.9-5 0-2.5 1.9-4.4 4.9-4.4 2.1 0 3.6.7 4.7 2.7l-2.6 1.6c-.6-1-1.2-1.4-2.1-1.4-1 0-1.6.6-1.6 1.4 0 1 .6 1.4 2.1 2l.8.4c2.8 1.2 4.3 2.4 4.3 5z"
        />
      </svg>
    ),
    react: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <circle cx="24" cy="24" r="4.2" fill="#0EA5E9" />
        <g stroke="#0EA5E9" strokeWidth="2.4" fill="none">
          <ellipse cx="24" cy="24" rx="18" ry="7" />
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)" />
          <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(120 24 24)" />
        </g>
      </svg>
    ),
    reactjs: null,
    tailwind: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path
          fill="#06B6D4"
          d="M24 12c-5.3 0-8.7 2.7-10 8 2-2.7 4.3-3.7 7-3 1.5.4 2.6 1.5 3.8 2.7 2 2 4.3 4.3 9.2 4.3 5.3 0 8.7-2.7 10-8-2 2.7-4.3 3.7-7 3-1.5-.4-2.6-1.5-3.8-2.7C31.2 14.3 28.9 12 24 12zM14 24c-5.3 0-8.7 2.7-10 8 2-2.7 4.3-3.7 7-3 1.5.4 2.6 1.5 3.8 2.7 2 2 4.3 4.3 9.2 4.3 5.3 0 8.7-2.7 10-8-2 2.7-4.3 3.7-7 3-1.5-.4-2.6-1.5-3.8-2.7C21.2 26.3 18.9 24 14 24z"
        />
      </svg>
    ),
    nodejs: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path fill="#339933" d="M24 4L7 13.8v20.4L24 44l17-9.8V13.8L24 4z" />
        <path
          fill="#FFF"
          d="M24 14.5c-5.3 0-9.5 4.2-9.5 9.5s4.2 9.5 9.5 9.5c4.1 0 7.6-2.6 8.9-6.2h-4.1c-.9 1.6-2.7 2.7-4.8 2.7-3 0-5.5-2.5-5.5-5.5s2.5-5.5 5.5-5.5c2.1 0 3.9 1.1 4.8 2.7h4.1c-1.3-3.6-4.8-6.2-8.9-6.2z"
        />
      </svg>
    ),
    express: (
      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-display font-bold text-xs tracking-tight shadow-sm">
        EX
      </div>
    ),
    restapi: (
      <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
        <Globe className="w-6 h-6" />
      </div>
    ),
    mongodb: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path
          fill="#47A248"
          d="M24 5c-4.5 6.8-10 13.4-10 21.8 0 6.8 4.4 11.4 8.6 13.5l.6 3.7h1.6l.6-3.7c4.2-2.1 8.6-6.7 8.6-13.5C34 18.4 28.5 11.8 24 5z"
        />
        <path fill="#B8E0B9" d="M24 9v31.3c.4-.2.8-.4 1.2-.6V11.2c-.4-.8-.8-1.5-1.2-2.2z" />
      </svg>
    ),
    mongoose: (
      <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center font-display font-bold text-xs">
        MG
      </div>
    ),
    git: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path
          fill="#F05032"
          d="M42.2 22.1L25.9 5.8c-1-1-2.7-1-3.8 0l-3.4 3.4 4.3 4.3c1-.3 2.2-.1 3 .7.8.8 1 2 .7 3l4.1 4.1c1-.3 2.2-.1 3 .7 1.1 1.1 1.1 2.9 0 4-1.1 1.1-2.9 1.1-4 0-.9-.9-1.1-2.1-.7-3.2l-3.8-3.8v10.1c.3.1.6.3.9.6 1.1 1.1 1.1 2.9 0 4-1.1 1.1-2.9 1.1-4 0-1.1-1.1-1.1-2.9 0-4 .3-.3.7-.5 1.1-.7V18.6c-.4-.2-.8-.4-1.1-.7-.9-.9-1.1-2.1-.7-3.2l-4.2-4.2-11.2 11.2c-1 1-1 2.7 0 3.8l16.3 16.3c1 1 2.7 1 3.8 0l16.2-16.2c1-1 1-2.7 0-3.5z"
        />
      </svg>
    ),
    github: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path
          fill="#181717"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M24 6C14.1 6 6 14.1 6 24c0 8 5.2 14.7 12.3 17.1.9.2 1.2-.4 1.2-.9v-3.1c-5 1.1-6.1-2.4-6.1-2.4-.8-2.1-2-2.6-2-2.6-1.6-1.1.1-1.1.1-1.1 1.8.1 2.8 1.9 2.8 1.9 1.6 2.7 4.2 1.9 5.3 1.5.2-1.2.6-1.9 1.1-2.4-4-.5-8.2-2-8.2-8.9 0-2 .7-3.6 1.9-4.8-.2-.5-.8-2.3.2-4.8 0 0 1.5-.5 5 1.9 1.4-.4 3-.6 4.5-.6s3.1.2 4.5.6c3.5-2.4 5-1.9 5-1.9 1 2.5.4 4.3.2 4.8 1.2 1.2 1.9 2.9 1.9 4.8 0 6.9-4.2 8.4-8.2 8.9.6.5 1.2 1.6 1.2 3.3v4.9c0 .5.3 1.1 1.2.9C36.8 38.7 42 32 42 24c0-9.9-8.1-18-18-18z"
        />
      </svg>
    ),
    vscode: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path fill="#007ACC" d="M35.5 6L17.8 22.2 10.6 16.5 7 18.4v11.2l3.6 1.9 7.2-5.7L35.5 42 41 39.3V8.7L35.5 6zm-.5 26.8L23.2 24 35 15.2v17.6z" />
      </svg>
    ),
    postman: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <circle cx="24" cy="24" r="18" fill="#FF6C37" />
        <path
          fill="#FFF"
          d="M31.8 17.5l-9.2 9.2-3.4-3.4-2.3 2.3 5.7 5.7 11.5-11.5-2.3-2.3z"
        />
      </svg>
    ),
    figma: (
      <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
        <path fill="#F24E1E" d="M18 24a5 5 0 01-5-5 5 5 0 015-5h6v10h-6z" />
        <path fill="#FF7262" d="M24 14h6a5 5 0 010 10h-6V14z" />
        <path fill="#A259FF" d="M18 34a5 5 0 010-10h6v10h-6z" />
        <path fill="#1ABCFE" d="M30 24a5 5 0 110 10 5 5 0 010-10z" />
        <path fill="#0ACF83" d="M18 44a5 5 0 010-10h6v5a5 5 0 01-5 5h-1z" />
      </svg>
    ),
  };

  const aliasMap = {
    reactjs: 'react',
    tailwindcss: 'tailwind',
    expressjs: 'express',
    restapis: 'restapi',
    visualstudiocode: 'vscode',
  };

  const resolvedKey = aliasMap[key] || key;
  if (icons[resolvedKey]) return icons[resolvedKey];

  const categoryFallback = {
    Frontend: <Code2 className="w-7 h-7 text-indigo-600" />,
    Backend: <Server className="w-7 h-7 text-violet-600" />,
    Database: <Database className="w-7 h-7 text-emerald-600" />,
    Tools: <Terminal className="w-7 h-7 text-sky-600" />,
  };

  return (
    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
      {categoryFallback[category] || <Code2 className="w-7 h-7 text-indigo-600" />}
    </div>
  );
}
