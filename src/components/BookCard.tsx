import { Link } from 'react-router-dom';
import { Check, Plus, Star } from 'lucide-react';
import type { Ebook } from '../types';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { calculateDiscountPercent, formatCurrency } from '../utils/commerce';
import { BookCover } from './BookCover';

interface BookCardProps {
  ebook: Ebook;
}

export function BookCard({ ebook }: BookCardProps) {
  const { addToCart, hasItem, openDrawer } = useCart();
  const { notify } = useToast();
  const inCart = hasItem(ebook.id);
  const discountPct = calculateDiscountPercent(ebook.regularPrice, ebook.discountedPrice);
  const activePrice = ebook.discountedPrice > 0 ? ebook.discountedPrice : ebook.regularPrice;

  const editionLabel = ebook.isBestseller
    ? 'Bestseller'
    : ebook.isNewArrival
      ? 'New Arrival'
      : null;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart) {
      openDrawer();
      return;
    }
    addToCart(ebook, true);
    notify(`Added "${ebook.title}" to your cart.`, 'success');
  };

  return (
    <article className="group flex h-full flex-col">
      <Link
        to={`/books/${ebook.slug}`}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-[4px]"
        aria-label={`View ${ebook.title} by ${ebook.author}`}
      >
        <div className="bg-[#EEF2F6] dark:bg-[#111B33] p-6 sm:p-7 transition-colors duration-200">
          <div className="mx-auto max-w-[220px]">
            <BookCover
              title={ebook.title}
              author={ebook.author}
              cover={ebook.cover}
              size="md"
            />
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span className="truncate">{ebook.categoryName}</span>
          {editionLabel && (
            <span className="shrink-0 font-medium text-[#172554] dark:text-[#14B8A6]">
              {editionLabel}
            </span>
          )}
        </div>

        <Link
          to={`/books/${ebook.slug}`}
          className="mt-1.5 font-display text-[19px] font-semibold leading-snug text-[#0F172A] dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-1"
        >
          {ebook.title}
        </Link>

        <div className="mt-1 flex items-center gap-2 text-[13px] text-[#64748B] dark:text-slate-400">
          <span className="truncate">{ebook.author}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-[#0F172A] dark:text-slate-200">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            {ebook.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[16px] font-semibold text-[#0F172A] dark:text-white">
              {formatCurrency(activePrice, ebook.currency)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="text-xs text-[#64748B] dark:text-slate-500 line-through">
                  {formatCurrency(ebook.regularPrice, ebook.currency)}
                </span>
                <span className="text-xs font-medium text-[#0F766E] dark:text-[#14B8A6]">
                  -{discountPct}%
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={inCart ? `View ${ebook.title} in cart` : `Add ${ebook.title} to cart`}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              inCart
                ? 'bg-[#172554] text-white hover:bg-[#1E3A8A] dark:bg-[#14B8A6] dark:text-[#0B1120] dark:hover:bg-[#2DD4BF]'
                : 'border border-slate-300 dark:border-slate-700 text-[#0F172A] dark:text-slate-100 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]'
            }`}
          >
            {inCart ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                In Cart
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
