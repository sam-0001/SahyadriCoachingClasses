import '@fontsource-variable/manrope';
import '@fontsource-variable/noto-sans-devanagari';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { SettingsContext, Status } from './components/ui';
import './index.css';
import { useApi, type Settings } from './lib';
import Courses, { CourseDetail } from './pages/Courses';
import { BookDemo, ContactPage } from './pages/Enquiry';
import Home from './pages/Home';
import { About, Faqs, Privacy, Terms } from './pages/Info';
import NotFound from './pages/NotFound';
import { FacultyPage, Gallery, Results } from './pages/Showcase';

const Admin = lazy(() => import('./admin/Admin'));

function App() {
  const q = useApi<Settings>('/settings');
  if (!q.data) return <div className="p-6"><Status {...q}>{null}</Status></div>;
  return (
    <SettingsContext value={q.data}>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/*" element={<Suspense fallback={<p className="p-6">Loading…</p>}><Admin reloadSite={q.reload} /></Suspense>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:slug" element={<CourseDetail />} />
            <Route path="results" element={<Results />} />
            <Route path="faculty" element={<FacultyPage />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="book-demo" element={<BookDemo />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="faqs" element={<Faqs />} />
            <Route path="privacy-policy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsContext>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </LazyMotion>
  </StrictMode>,
);
