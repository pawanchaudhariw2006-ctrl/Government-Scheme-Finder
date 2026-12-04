import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { Clock, Bell } from "lucide-react";

const API_URL = "http://localhost:8000";

// How long a fetched notification set stays "current" before we ask the
// backend for fresh ones again. 24 hours = new notifications each day.
const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000;

const CACHE_KEY = "yojana_notifications_cache";   // { notifications, fetchedAt }
const READ_KEY = "yojana_notifications_read";     // array of notification ids marked read

function loadReadIds() {
  try {
    return JSON.parse(localStorage.getItem(READ_KEY)) || [];
  } catch {
    return [];
  }
}

function saveReadIds(ids) {
  localStorage.setItem(READ_KEY, JSON.stringify(ids));
}

export default function Notification({
  notifications: notificationsProp, // optional — if the parent already fetched data, we use it as-is
  onNotificationClick,
  onMarkAllRead,
  onUnreadCountChange, // optional — called whenever the unread count changes, so Navbar can show the badge
  onViewAll, // optional — called when "View all" is clicked, so the parent can open the full NotificationsPage
}) {
  const [notifications, setNotifications] = useState(notificationsProp || []);
  const [loading, setLoading] = useState(!notificationsProp);

  // Report unread count up to whoever renders the bell badge (e.g. Navbar)
  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length;
    onUnreadCountChange?.(unread);
  }, [notifications, onUnreadCountChange]);

  // Self-fetch with a 24h cache when the parent hasn't already passed data in.
  useEffect(() => {
    if (notificationsProp) return; // parent is controlling the data — don't override it

    let cancelled = false;

    const applyReadState = (list) => {
      const readIds = loadReadIds();
      return list.map(n => ({ ...n, read: readIds.includes(n.id) }));
    };

    const fetchFresh = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/notifications`);
        const fresh = res.data.notifications || [];
        localStorage.setItem(CACHE_KEY, JSON.stringify({ notifications: fresh, fetchedAt: Date.now() }));
        if (!cancelled) setNotifications(applyReadState(fresh));
      } catch (err) {
        console.error("Failed to load notifications", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
      const isStale = !cached || (Date.now() - cached.fetchedAt) > REFRESH_INTERVAL_MS;

      if (cached && !isStale) {
        // Cache is still within the last 24h — use it, no network call.
        setNotifications(applyReadState(cached.notifications));
        setLoading(false);
      } else {
        // No cache yet, or it's been 24h+ — pull fresh notifications.
        fetchFresh();
      }
    } catch {
      fetchFresh();
    }

    return () => { cancelled = true; };
  }, [notificationsProp]);

  const handleNotificationClick = (n) => {
    // Persist read state locally so it survives refresh/reopen
    const readIds = loadReadIds();
    if (!readIds.includes(n.id)) {
      const updated = [...readIds, n.id];
      saveReadIds(updated);
    }
    setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));

    // If this notification links somewhere, open it in a new tab
    if (n.url) {
      window.open(n.url, "_blank", "noopener,noreferrer");
    }

    // Still let the parent know, in case it tracks its own state (e.g. bell badge count)
    onNotificationClick?.(n);
  };

  const handleMarkAllRead = () => {
    const allIds = notifications.map(n => n.id);
    saveReadIds(allIds);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    onMarkAllRead?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
    >
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <p className="font-bold text-gray-900 text-sm">Notifications</p>
        <button
          onClick={handleMarkAllRead}
          className="text-xs text-[#1a5c38] font-semibold hover:underline"
        >
          Mark all read
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {loading && (
          <div className="p-6 text-center text-xs text-gray-400">Loading notifications…</div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="p-8 text-center">
            <Bell className="w-6 h-6 text-gray-300 mx-auto mb-2" />
            <p className="text-xs text-gray-400">No notifications yet.</p>
          </div>
        )}

        {!loading && notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => handleNotificationClick(n)}
            className={`p-4 border-b border-gray-50 hover:bg-emerald-50/50 transition-colors cursor-pointer ${
              !n.read ? "bg-white font-medium" : "bg-gray-50/60 opacity-70"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-xl">{n.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 font-medium">{n.text}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {n.time}
                  </p>
                  {n.url && (
                    <span className="text-[11px] font-bold text-[#1a5c38]">View →</span>
                  )}
                </div>
              </div>
              {!n.read && (
                <span className="w-2 h-2 rounded-full bg-[#1a5c38] mt-1.5 flex-shrink-0" />
              )}
            </div>
          </div>
        ))}
      </div>

      {onViewAll && (
        <button
          onClick={onViewAll}
          className="w-full py-3 text-xs font-bold text-[#1a5c38] bg-emerald-50/60 hover:bg-emerald-50 transition-colors border-t border-gray-100"
        >
          View all notifications
        </button>
      )}
    </motion.div>
  );
}
