import { Link } from 'react-router-dom';
import { useTitle } from '../lib';

export default function NotFound() {
  useTitle('Page not found');
  return <div className="wrap section"><p className="eyebrow">404</p><h1 className="h2">This page does not exist.</h1><Link to="/" className="btn-green mt-8">Go to Home</Link></div>;
}
