import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import Logo from './Logo';
import RealtimeNotifications from './RealtimeNotifications';

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [welcomeName, setWelcomeName] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const logout = () => { signOut(); setMenuOpen(false); navigate('/'); };

  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem('bikepool_theme') || 'light';
  }, []);

  useEffect(() => {
    const name = sessionStorage.getItem('bikepool_welcome_name');
    if (!name) return undefined;
    sessionStorage.removeItem('bikepool_welcome_name');
    setWelcomeName(name);
    const timer = setTimeout(() => setWelcomeName(''), 4200);
    return () => clearTimeout(timer);
  }, [user]);

  return <>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <header className="app-header">
      <Logo onClick={() => setMenuOpen(false)} />
      <button className="menu-button" type="button" aria-label="Toggle navigation menu" aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}><i /><i /><i /></button>
      <nav className={`app-nav ${menuOpen ? 'is-open' : ''}`} id="primary-navigation" aria-label="Primary navigation">
        <NavLink to="/rides" onClick={() => setMenuOpen(false)}>Find rides</NavLink>
        <NavLink to="/safety" onClick={() => setMenuOpen(false)}>Safety</NavLink>
        {user && <NavLink to="/offer-ride" onClick={() => setMenuOpen(false)}>Offer a ride</NavLink>}
        {user && <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
        {user && <NavLink to="/insights" onClick={() => setMenuOpen(false)}>Insights</NavLink>}
        {user && <NavLink to="/inbox" onClick={() => setMenuOpen(false)}>Inbox</NavLink>}
        {user && <NavLink to="/settings" onClick={() => setMenuOpen(false)}>Settings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
      </nav>
      <div className="account-area">
        {user ? <><NavLink className="notification-link" to="/inbox" aria-label={`Inbox${unreadCount ? `, ${unreadCount} unread` : ''}`}><span aria-hidden="true">♢</span>{unreadCount > 0 && <b>{unreadCount > 9 ? '9+' : unreadCount}</b>}</NavLink><div className="profile-menu"><button className="profile-link profile-trigger" type="button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}><Avatar user={user} size="sm" /><span>{user.name.split(' ')[0]}</span><i>⌄</i></button>{profileOpen && <div className="profile-dropdown"><NavLink to="/profile" onClick={() => setProfileOpen(false)}>My profile</NavLink><NavLink to="/settings" onClick={() => setProfileOpen(false)}>Preferences</NavLink><NavLink to="/dashboard" onClick={() => setProfileOpen(false)}>My rides</NavLink><button type="button" onClick={logout}>Log out</button></div>}</div></> : <><NavLink className="text-button" to="/login">Log in</NavLink><NavLink className="button button-primary" to="/register">Sign Up</NavLink></>}
      </div>
    </header>
    {welcomeName && <div className="welcome-toast" role="status"><span>✓</span> Hello, {welcomeName}! Welcome back to BikePool.</div>}
    <RealtimeNotifications onCountChange={setUnreadCount} />
    <AnimatePresence mode="wait"><motion.div id="main-content" tabIndex="-1" key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .24, ease: 'easeOut' }}><Outlet /></motion.div></AnimatePresence>
    <footer className="footer"><Logo compact /><span>© 2026, BikePool | Share the Ride, Share the Cost | <NavLink to="/terms">T&amp;C Apply.</NavLink></span></footer>
  </>;
}
