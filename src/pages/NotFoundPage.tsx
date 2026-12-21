import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found — NOTEORBIT',
    description: 'The requested page could not be found on NOTEORBIT.',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <EmptyState
        title="Page not found"
        description="The page you requested does not exist or may have moved."
        action={
          <Link
            to="/"
            className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
          >
            Back to Bookstore
          </Link>
        }
      />
    </div>
  );
}
