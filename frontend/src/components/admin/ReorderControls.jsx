import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';

export default function ReorderControls({
  onMoveUp,
  onMoveDown,
  disableUp,
  disableDown,
  disabled = false,
  compact = false,
}) {
  return (
    <div className="inline-flex items-center gap-1" title={disabled ? 'Clear filters to reorder' : 'Drag or use arrows to reorder'}>
      <span
        className={`p-1 text-slate-400 ${disabled ? 'opacity-30' : 'cursor-grab active:cursor-grabbing'}`}
        aria-hidden="true"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </span>
      <button
        type="button"
        disabled={disabled || disableUp}
        onClick={onMoveUp}
        aria-label="Move up"
        className={`${compact ? 'p-1' : 'p-1.5'} rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-35`}
      >
        <ArrowUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        disabled={disabled || disableDown}
        onClick={onMoveDown}
        aria-label="Move down"
        className={`${compact ? 'p-1' : 'p-1.5'} rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-35`}
      >
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
