import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTitle } from '../lib';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <div className="wrap section max-w-2xl">
      <div className="card p-8 text-center sm:p-12">
        <p className="eyebrow justify-center">Error 404</p>
        <h1 className="h2">This page does not exist.</h1>
        <p className="mt-3 text-ink/75">The link may be outdated or the page may have moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-green"><ArrowLeft size={16} aria-hidden />Go to Home</Link>
          <Link to="/courses" className="btn-line">Browse Courses</Link>
        </div>
      </div>
    </div>
  );
}
