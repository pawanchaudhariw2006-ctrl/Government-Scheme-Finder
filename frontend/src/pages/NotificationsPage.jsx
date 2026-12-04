import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { ArrowLeft, Bell, Clock } from "lucide-react";

const API_URL = "http://localhost:8000";

// Same keys as Notification.jsx (the dropdown) so both stay perfectly in sync —
// marking something read here also marks it read in the dropdown, and vice versa.
const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_KEY = "yojana_notifications_cache";
const READ_KEY = "yojana_notifications_read";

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

export default function NotificationsPage({ onBack }) {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all"); // all | unread
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        setNotifications(applyReadState(cached.notifications));
        setLoading(false);
      } else {
        fetchFresh();
      }
    } catch {
      fetchFresh();
    }

    return () => { cancelled = true; };
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;
  const visible = filter === "unread" ? notifications.filter(n => !n.read) : notifications;

  const markAllRead = () => {
    const allIds = notifications.map(n => n.id);
    saveReadIds(allIds);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markOneRead = (id) => {
    const readIds = loadReadIds();
    if (!readIds.includes(id)) saveReadIds([...readIds, id]);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { font-family: 'Inter', sans-serif; }
      `}</style>

      {/* Header banner — brand green */}
      <div className="bg-[#1a5c38] px-6 py-8 md:px-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <button onClick={onBack}
              className="flex items-center gap-1.5 text-emerald-200 hover:text-white text-xs font-semibold mb-3 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <h1 className="text-2xl md:text-3xl font-black text-white">Notifications</h1>
            <p className="text-emerald-100 text-sm mt-1">
              {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
            </p>
          </div>
          <button onClick={markAllRead}
            className="text-xs font-bold text-white border border-white/30 rounded-full px-4 py-2 hover:bg-white/10 transition-colors flex-shrink-0">
            Mark all read
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 md:px-10 py-6">
        {/* Filter pills — green when active, white otherwise */}
        <div className="flex gap-2 mb-5">
          <button onClick={() => setFilter("all")}
            className={`text-xs font-bold px-4 py-2 rounded-full transition-all border ${
              filter === "all" ? "bg-[#1a5c38] text-white border-[#1a5c38]" : "bg-white border-gray-200 text-gray-500"
            }`}>
            All ({notifications.length})
          </button>
          <button onClick={() => setFilter("unread")}
            className={`text-xs font-bold px-4 py-2 rounded-full transition-all border ${
              filter === "unread" ? "bg-[#1a5c38] text-white border-[#1a5c38]" : "bg-white border-gray-200 text-gray-500"
            }`}>
            Unread ({unreadCount})
          </button>
        </div>

        {loading && (
          <div className="text-center py-16 text-gray-400 text-sm">Loading notifications…</div>
        )}

        {!loading && visible.length === 0 && (
          <div className="text-center py-16">
            <Bell className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">
              {filter === "unread" ? "No unread notifications." : "No notifications yet."}
            </p>
          </div>
        )}

        {/* Notification cards — white background, green accents only */}
        <div className="space-y-3">
          {visible.map((n, i) => (
            <motion.div
              key={n.id ?? i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => markOneRead(n.id)}
              className={`relative bg-white rounded-2xl border p-4 md:p-5 flex items-start gap-4 cursor-pointer transition-all hover:shadow-md ${
                n.read ? "border-gray-100" : "border-[#1a5c38]/30 shadow-sm"
              }`}
            >
              {/* unread dot */}
              {!n.read && (
                <span className="absolute top-4 right-4 w-2 h-2 rounded-full bg-[#1a5c38]" />
              )}

              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 text-lg">
                {n.icon || <Bell className="w-4 h-4 text-[#1a5c38]" />}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 leading-snug pr-4">
                  {n.text}
                </p>
                <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
                  <span className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {n.time || "Recently"}
                  </span>

                  {n.url && (
                    <a href={n.url} target="_blank" rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-bold text-[#1a5c38] bg-emerald-50 hover:bg-emerald-100 rounded-full px-3.5 py-1.5 transition-colors">
                      View →
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {!loading && notifications.length > 0 && (
          <p className="text-center text-xs text-gray-400 mt-8">
            New notifications refresh automatically every 24 hours.
          </p>
        )}
      </div>
    </div>
  );
}
