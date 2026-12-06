import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function RealtimeNotifications({ onCountChange }) {
  const { user } = useAuth();
  const [notice, setNotice] = useState(null);
  const previousCount = useRef(null);

  useEffect(() => {
    if (!user) { previousCount.current = null; onCountChange?.(0); return undefined; }
    let alive = true;
    const poll = async () => {
      try {
        const { data } = await client.get('/notifications');
        if (!alive) return;
        onCountChange?.(data.unreadCount || 0);
        if (previousCount.current !== null && data.unreadCount > previousCount.current) {
          const newest = data.notifications?.find((item) => !item.isRead);
          if (newest) { setNotice(newest); window.setTimeout(() => setNotice(null), 6000); }
        }
        previousCount.current = data.unreadCount || 0;
      } catch { /* a temporary network error should not interrupt the app */ }
    };
    poll();
    const timer = window.setInterval(poll, 15000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [user, onCountChange]);

  return <AnimatePresence>{notice && <motion.aside className="ride-alert" role="status" initial={{ opacity: 0, y: -18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }}><span>✦</span><div><strong>{notice.title}</strong><p>{notice.message}</p></div><button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notification">×</button></motion.aside>}</AnimatePresence>;
}
