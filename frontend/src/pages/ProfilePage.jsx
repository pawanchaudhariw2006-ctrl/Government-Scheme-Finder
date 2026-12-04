import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Settings,
  CheckCircle2,
  Info,
  FileText,
  Bookmark,
  Sparkles,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────
// Applications and Saved Schemes are both driven by real user data,
// passed in as props from Dashboard.jsx:
//   applications  → user.applications  (set by POST /auth/applications,
//                   fired when the user clicks "Apply Now" in App.jsx)
//   savedSchemes  → user.saved_schemes (set by POST /auth/saved-schemes,
//                   fired by the "Save" button on each scheme card)
// Clicking a card calls onOpenScheme(item), which opens
// item.application_url in a new tab (see Dashboard.jsx).
// ─────────────────────────────────────────────────────────────────

const STATUS_STYLES = {
  Approved: "bg-emerald-50 text-emerald-700",
  Processing: "bg-amber-50 text-amber-700",
  Rejected: "bg-red-50 text-red-700",
};

const TABS = [
  { id: "applications", label: "Applications", icon: FileText },
  { id: "saved", label: "Saved Schemes", icon: Bookmark },
  { id: "recommendations", label: "AI Recommendations", icon: Sparkles },
];

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

export default function ProfilePage({
  user,
  onOpenSettings,
  onFindSchemes,
  applications = [],
  savedSchemes = [],
  onOpenScheme,
}) {
  const [activeProfileTab, setActiveProfileTab] = useState("applications");
  const [editingAppId, setEditingAppId] = useState(null);
  const [editStatus, setEditStatus] = useState("");
  const [updatingAppId, setUpdatingAppId] = useState(null);

  const handleUpdateStatus = async (appId, currentStatus) => {
    setEditingAppId(appId);
    setEditStatus(currentStatus);
  };

  const saveStatusUpdate = async (appId) => {
    if (!editStatus.trim()) return;
    
    const identifier = user?.email || user?.phone;
    if (!identifier) return;

    setUpdatingAppId(appId);
    try {
      await axios.put(`http://localhost:8000/auth/applications/${appId}/status`, {
        identifier,
        application_id: appId,
        status: editStatus,
      });
      // Refresh would happen via App.jsx passing updated user, but for now just close the edit
      setEditingAppId(null);
    } catch (err) {
      console.error("Couldn't update status:", err);
    } finally {
      setUpdatingAppId(null);
    }
  };

  return (
    <div>
      {/* ── Hero: Welcome banner ────────────────────────────────── */}
      <div className="relative left-1/2 -translate-x-1/2 w-screen bg-[#1a5c38] text-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs md:text-sm text-white/70">Welcome back,</p>
            <h1 className="text-2xl md:text-3xl font-black mt-0.5">{user?.name || "Your Name"}</h1>
            <p className="text-xs md:text-sm text-white/70 mt-1">
              {user?.occupation || "Member"}
              {user?.state ? ` · ${user.state}` : ""}
            </p>
          </div>

          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center md:justify-start gap-2 border border-white/30 hover:bg-white/10 px-4 py-2 md:py-2.5 rounded-lg md:rounded-xl text-xs md:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Profile Settings</span>
            <span className="sm:hidden">Settings</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* ── Left: Avatar / summary card ───────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1 flex flex-col gap-4 md:gap-6"
          >
            <div className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 border border-emerald-100 shadow-sm">
              <div className="w-12 md:w-14 h-12 md:h-14 rounded-xl md:rounded-2xl bg-[#1a5c38] flex items-center justify-center text-white font-black text-sm md:text-base mb-3 md:mb-4">
                {getInitials(user?.name)}
              </div>
              <h2 className="text-base md:text-lg font-bold text-gray-900">
                {user?.name || "Your Name"}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {user?.occupation || "Member"}
                {user?.state ? ` · ${user.state}` : ""}
              </p>

              <div className="mt-5 pt-5 border-t border-gray-100 flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">State</span>
                  <span className="font-semibold text-gray-900">
                    {user?.state || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Category</span>
                  <span className="font-semibold text-gray-900">
                    {user?.caste || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Income</span>
                  <span className="font-semibold text-gray-900">
                    {user?.income ? `₹${user.income}/year` : "—"}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onFindSchemes}
              className="flex items-center justify-center gap-2 bg-white border border-emerald-100 hover:bg-emerald-50 text-[#1a5c38] font-semibold text-sm px-4 py-3.5 rounded-2xl shadow-sm transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Find More Schemes
            </button>
          </motion.div>

          {/* ── Right: Tabs + content ─────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="lg:col-span-2"
          >
            {/* Tab bar — boxed active state, scrollable on mobile */}
            <div className="flex items-center gap-1 md:gap-2 mb-3 overflow-x-auto pb-2 md:pb-0">
              {TABS.map((tab) => {
                const active = activeProfileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveProfileTab(tab.id)}
                    className={`px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 md:shrink ${
                      active
                        ? "border border-[#1a5c38] text-[#1a5c38] bg-white"
                        : "border border-transparent text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="border-b border-gray-200 mb-5" />

            {/* Applications tab */}
            {activeProfileTab === "applications" && (
              <div className="flex flex-col gap-4">
                {applications.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 border border-emerald-100 shadow-sm flex flex-col items-center text-center gap-2">
                    <FileText className="w-8 h-8 text-emerald-200" />
                    <p className="text-sm text-gray-500">
                      You haven't applied to any schemes yet.
                    </p>
                    <button
                      onClick={onFindSchemes}
                      className="text-sm font-semibold text-[#1a5c38] hover:underline cursor-pointer mt-1"
                    >
                      Find schemes to apply
                    </button>
                  </div>
                ) : (
                  applications.map((app) => (
                    <button
                      key={app.id}
                      onClick={() => onOpenScheme?.(app)}
                      className="text-left bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900">{app.scheme || app.name}</h3>
                          <p className="text-xs text-gray-400 mt-0.5">{app.id}</p>
                        </div>
                        {editingAppId === app.id ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs font-semibold px-2 py-1 rounded-lg border border-emerald-200 bg-white focus:outline-none"
                            >
                              <option>Processing</option>
                              <option>Approved</option>
                              <option>Rejected</option>
                              <option>Pending Documents</option>
                            </select>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                saveStatusUpdate(app.id);
                              }}
                              disabled={updatingAppId === app.id}
                              className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg hover:bg-emerald-100 disabled:opacity-50"
                            >
                              Save
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingAppId(null);
                              }}
                              className="px-2 py-1 bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateStatus(app.id, app.status);
                            }}
                            className={`text-xs font-semibold px-3 py-1 rounded-full cursor-pointer hover:opacity-80 ${STATUS_STYLES[app.status] || "bg-gray-50 text-gray-600"}`}
                            title="Click to edit status"
                          >
                            {app.status}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-5 mt-3 text-sm text-gray-500">
                        <span>
                          Applied: <span className="font-semibold text-gray-700">{app.applied}</span>
                        </span>
                        {app.benefit && (
                          <span>
                            Benefit: <span className="font-semibold text-gray-700">{app.benefit}</span>
                          </span>
                        )}
                      </div>

                      {app.note && (
                        <div className="flex items-center gap-2 mt-3 bg-orange-50 text-orange-700 text-sm px-3 py-2 rounded-xl">
                          <Info className="w-4 h-4 shrink-0" />
                          {app.note}
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Saved Schemes tab */}
            {activeProfileTab === "saved" && (
              <div className="flex flex-col gap-4">
                {savedSchemes.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 border border-emerald-100 shadow-sm flex flex-col items-center text-center gap-2">
                    <Bookmark className="w-8 h-8 text-emerald-200" />
                    <p className="text-sm text-gray-500">
                      You haven't saved any schemes yet.
                    </p>
                    <button
                      onClick={onFindSchemes}
                      className="text-sm font-semibold text-[#1a5c38] hover:underline cursor-pointer mt-1"
                    >
                      Browse schemes
                    </button>
                  </div>
                ) : (
                  savedSchemes.map((scheme) => (
                    <button
                      key={scheme.id}
                      onClick={() => onOpenScheme?.(scheme)}
                      className="text-left bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer"
                    >
                      <h3 className="font-bold text-gray-900">{scheme.name}</h3>
                      {scheme.category && (
                        <p className="text-xs text-gray-400 mt-0.5">{scheme.category}</p>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}

            {/* AI Recommendations tab — empty state until backend is wired */}
            {activeProfileTab === "recommendations" && (
              <div className="bg-white rounded-2xl p-10 border border-emerald-100 shadow-sm flex flex-col items-center text-center gap-2">
                <Sparkles className="w-8 h-8 text-emerald-200" />
                <p className="text-sm text-gray-500">
                  Personalized recommendations will show up here.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
