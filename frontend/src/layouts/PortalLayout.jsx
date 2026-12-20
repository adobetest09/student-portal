import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import WelcomeBloom from '../components/WelcomeBloom.jsx';
import Navbar from '../components/Navbar.jsx';
import AnimatedFlowers from '../components/AnimatedFlowers.jsx';
import BackgroundOrbs from '../components/BackgroundOrbs.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function PortalLayout() {
  const { student, studentApi } = useAuth();
  const [welcoming, setWelcoming] = useState(() => student.welcomeUntil > Date.now());
  useEffect(() => {
    const timer = setTimeout(() => setWelcoming(false), Math.max(0, student.welcomeUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [student.welcomeUntil]);
  const location = useLocation();
  const [content, setContent] = useState(null);
  const [contentError, setContentError] = useState('');

  useEffect(() => {
    let alive = true;
    studentApi('/content')
      .then((data) => alive && setContent(data))
      .catch((err) => alive && setContentError(err.message));
    return () => {
      alive = false;
    };
  }, [studentApi]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  if (welcoming) return <WelcomeBloom name={student.name} />;

  const motto = location.pathname.startsWith('/gallery') ? content?.galleryMotto : content?.homeMotto;

  return (
    <div className="portal-bg relative flex flex-col overflow-x-hidden">
      <BackgroundOrbs />
      <Navbar />
      <main className="relative z-10 flex-1 flex flex-col">
        <div key={location.pathname} className="animate-fade-up flex-1">
          <Outlet context={{ content, contentError }} />
        </div>
      </main>
      <AnimatedFlowers motto={motto} />
    </div>
  );
}
