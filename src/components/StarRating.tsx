import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  size?: 'sm' | 'md';
  onChange?: (rating: number) => void;
  label?: string;
}

export function StarRating({ value, size = 'sm', onChange, label = 'Rating' }: StarRatingProps) {
  const iconClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  if (onChange) {
    return (
      <div className="inline-flex items-center gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={Math.round(value) === star}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            onClick={() => onChange(star)}
            className="p-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <Star
              className={`${iconClass} transition-colors ${
                star <= value
                  ? 'fill-amber-500 text-amber-500'
                  : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= Math.round(value)
              ? 'fill-amber-500 text-amber-500'
              : 'text-slate-300 dark:text-slate-700'
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
