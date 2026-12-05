import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-3xl bg-surface border border-divider px-6 py-14 text-center max-w-xl mx-auto shadow-card">
      <div className="w-12 h-12 rounded-full bg-rose-blush text-rose-cta flex items-center justify-center mx-auto mb-4">
        <Sparkles className="w-5 h-5" />
      </div>
      <h3 className="font-serif text-2xl sm:text-3xl text-espresso mb-2">{title}</h3>
      <p className="text-cocoa mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-rose-cta hover:bg-rose-cta-hover text-white font-medium transition-colors touch-target"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
