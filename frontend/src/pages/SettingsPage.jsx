import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  User,
  Bell,
  Shield,
  LogOut,
  Loader2,
} from "lucide-react";

// NOTE: adjust this if your backend mounts auth.py under a different
// prefix — this assumes `app.include_router(auth.router, prefix="/auth")`
// in main.py, matching the route names inside auth.py (/login, /signup,
// /profile, /change-password, /preferences, etc.)
const AUTH_URL = "http://localhost:8000/auth";

const STATES = ["Maharashtra", "Delhi", "Uttar Pradesh", "Bihar", "Rajasthan", "Madhya Pradesh", "Gujarat", "Karnataka", "Tamil Nadu", "West Bengal", "Andhra Pradesh", "Telangana", "Kerala", "Punjab", "Haryana"];
const INCOME_OPTIONS = ["Below ₹1 Lakh", "₹1-2 Lakh", "₹2-5 Lakh", "₹5-8 Lakh", "Above ₹8 Lakh"];
const CASTE_OPTIONS = ["General", "OBC", "SC", "ST", "Minority", "EWS"];

const SECTIONS = [
  { id: "profile", label: "Personal Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
];

function getIdentifier(user) {
  return user?.email || user?.phone || "";
}

function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`w-11 h-6 rounded-full flex items-center px-0.5 transition-colors shrink-0 ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${checked ? "bg-[#1a5c38] justify-end" : "bg-gray-200 justify-start"}`}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// Personal Profile section
// ═══════════════════════════════════════════════════════════════
function PersonalProfileSection({ user, onUpdateUser, onRunEligibility }) {
  const [form, setForm] = useState({
    name: user?.name || "",
    mobile: user?.phone || "",
    email: user?.email || "",
    dob: user?.dob || "",
    landOwned: user?.land_area ? String(user.land_area) : "",
    familySize: user?.family_size ? String(user.family_size) : "",
    state: user?.state || STATES[0],
    income: user?.income || INCOME_OPTIONS[1],
    caste: user?.caste || "General",
    occupation: user?.occupation || "",
  });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null); // { type: "success" | "error", text }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async () => {
    const identifier = getIdentifier(user);
    if (!identifier) {
      setSaveMsg({ type: "error", text: "Can't save — no account identifier found." });
      return;
    }
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await axios.put(`${AUTH_URL}/profile`, {
        identifier,
        name: form.name || undefined,
        phone: form.mobile || undefined,
        email: form.email || undefined,
        dob: form.dob || undefined,
        land_area: form.landOwned ? parseFloat(form.landOwned) : undefined,
        family_size: form.familySize ? parseInt(form.familySize, 10) : undefined,
        state: form.state || undefined,
        income: form.income || undefined,
        caste: form.caste || undefined,
        occupation: form.occupation || undefined,
      });
      onUpdateUser?.(res.data.user);
      setSaveMsg({ type: "success", text: "Saved." });
    } catch (err) {
      setSaveMsg({
        type: "error",
        text: err?.response?.data?.detail || "Couldn't save changes. Try again.",
      });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(null), 3000);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
      <h2 className="text-xl font-black text-gray-900 mb-6">Personal Information</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
        <div>
          <label className="text-sm font-semibold text-gray-700">Full Name</label>
          <input
            value={form.name}
            onChange={set("name")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">Mobile Number</label>
          <input
            value={form.mobile}
            onChange={set("mobile")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Email Address</label>
          <input
            value={form.email}
            onChange={set("email")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">Date of Birth</label>
          <input
            type="date"
            value={form.dob}
            onChange={set("dob")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Land Owned (acres)</label>
          <input
            value={form.landOwned}
            onChange={set("landOwned")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">Family Size</label>
          <input
            value={form.familySize}
            onChange={set("familySize")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">State</label>
          <select
            value={form.state}
            onChange={set("state")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          >
            {STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700">Annual Income</label>
          <select
            value={form.income}
            onChange={set("income")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          >
            {INCOME_OPTIONS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="text-sm font-semibold text-gray-700">Caste Category</label>
          <div className="flex flex-wrap gap-2 mt-1.5">
            {CASTE_OPTIONS.map((c) => (
              <button
                key={c}
                onClick={() => setForm((f) => ({ ...f, caste: c }))}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  form.caste === c
                    ? "bg-[#1a5c38] border-[#1a5c38] text-white"
                    : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="text-sm font-semibold text-gray-700">Occupation</label>
          <input
            value={form.occupation}
            onChange={set("occupation")}
            className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 mt-7">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-[#1a5c38] hover:bg-[#134429] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button
          onClick={onRunEligibility}
          className="bg-white border border-gray-200 hover:bg-emerald-50 text-gray-700 text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
        >
          Re-run Eligibility Check
        </button>
        {saveMsg && (
          <span className={`text-sm font-semibold ${saveMsg.type === "success" ? "text-emerald-600" : "text-red-500"}`}>
            {saveMsg.text}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Notifications section
// ═══════════════════════════════════════════════════════════════
function NotificationsSection({ user, onUpdateUser }) {
  const defaults = {
    deadlineReminders: true,
    newMatches: true,
    statusUpdates: true,
    newsletter: false,
    sms: true,
    whatsapp: false,
  };
  const [prefs, setPrefs] = useState({ ...defaults, ...(user?.notification_prefs || {}) });
  const [savingKey, setSavingKey] = useState(null);

  const set = async (key) => async (val) => {
    const updated = { ...prefs, [key]: val };
    setPrefs(updated);

    const identifier = getIdentifier(user);
    if (!identifier) return;

    setSavingKey(key);
    try {
      const res = await axios.put(`${AUTH_URL}/preferences`, {
        identifier,
        notification_prefs: updated,
      });
      onUpdateUser?.(res.data.user);
    } catch {
      // Revert on failure
      setPrefs(prefs);
    } finally {
      setSavingKey(null);
    }
  };

  const rows = [
    { key: "deadlineReminders", title: "Application deadline reminders", desc: "Get alerted 7 days and 1 day before a scheme deadline" },
    { key: "newMatches", title: "New matching schemes", desc: "When a new scheme matches your profile" },
    { key: "statusUpdates", title: "Application status updates", desc: "When your application status changes" },
    { key: "newsletter", title: "Monthly scheme newsletter", desc: "Summary of new schemes and policy updates" },
    { key: "sms", title: "SMS notifications", desc: "Receive alerts via SMS" },
    { key: "whatsapp", title: "WhatsApp notifications", desc: "Receive alerts via WhatsApp" },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
      <h2 className="text-xl font-black text-gray-900 mb-6">Notification Preferences</h2>
      <div className="flex flex-col divide-y divide-gray-100">
        {rows.map((row) => (
          <div key={row.key} className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">{row.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{row.desc}</p>
            </div>
            <Toggle
              checked={prefs[row.key]}
              onChange={set(row.key)}
              disabled={savingKey === row.key}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Security section
// ═══════════════════════════════════════════════════════════════
function SecuritySection({ user, onUpdateUser }) {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [revokingId, setRevokingId] = useState(null);

  const handleUpdate = async () => {
    if (!user?.email) {
      setMsg({ type: "error", text: "Password login isn't set up for this account." });
      return;
    }
    if (!pw.current || !pw.next) {
      setMsg({ type: "error", text: "Fill in both password fields." });
      return;
    }
    if (pw.next !== pw.confirm) {
      setMsg({ type: "error", text: "New passwords don't match." });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      await axios.post(`${AUTH_URL}/change-password`, {
        identifier: user.email,
        current_password: pw.current,
        new_password: pw.next,
      });
      setMsg({ type: "success", text: "Password updated." });
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      setMsg({
        type: "error",
        text: err?.response?.data?.detail || "Couldn't update password.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeSession = async (sessionId) => {
    const identifier = getIdentifier(user);
    if (!identifier) return;

    setRevokingId(sessionId);
    try {
      const res = await axios.post(`${AUTH_URL}/sessions/revoke`, {
        identifier,
        session_id: sessionId,
      });
      onUpdateUser?.(res.data.user);
    } catch (err) {
      console.error("Couldn't revoke session:", err);
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
        <h2 className="text-xl font-black text-gray-900 mb-6">Security Settings</h2>

        <div className="flex flex-col gap-5 max-w-md">
          <div>
            <label className="text-sm font-semibold text-gray-700">Current Password</label>
            <input
              type="password"
              value={pw.current}
              onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
              className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">New Password</label>
            <input
              type="password"
              value={pw.next}
              onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
              className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Confirm New Password</label>
            <input
              type="password"
              value={pw.confirm}
              onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
              className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1a5c38]"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={handleUpdate}
            disabled={saving}
            className="flex items-center gap-2 bg-[#1a5c38] hover:bg-[#134429] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? "Updating..." : "Update Password"}
          </button>
          {msg && (
            <span className={`text-sm font-semibold ${msg.type === "success" ? "text-emerald-600" : "text-red-500"}`}>
              {msg.text}
            </span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm">
        <h2 className="text-lg font-black text-gray-900 mb-4">Active Sessions</h2>
        <div className="flex flex-col divide-y divide-gray-100">
          {(user?.sessions || []).map((s) => (
            <div key={s.id} className="flex items-center justify-between py-3">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{s.device}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {s.ip_address && `IP: ${s.ip_address} • `}
                  Active {s.last_active}
                </p>
              </div>
              {s.is_current ? (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  This device
                </span>
              ) : (
                <button
                  onClick={() => handleRevokeSession(s.id)}
                  disabled={revokingId === s.id}
                  className="text-xs font-semibold text-red-500 hover:underline cursor-pointer disabled:opacity-50"
                >
                  {revokingId === s.id ? "Revoking..." : "Revoke"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Main Settings page — sidebar + section switcher
// ═══════════════════════════════════════════════════════════════
export default function SettingsPage({
  user,
  onBack,
  onLogout,
  onUpdateUser,
  onRunEligibility,
}) {
  const [activeSection, setActiveSection] = useState("profile");

  return (
    <div className="max-w-6xl mx-auto px-3 md:px-6 py-4 md:py-8">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-6 md:mb-8"
      >
        <button
          onClick={onBack}
          className="p-2 bg-emerald-50 rounded-xl hover:bg-emerald-100 cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 md:w-5 h-4 md:h-5 text-[#1a5c38]" />
        </button>
        <h1 className="text-xl md:text-2xl font-black text-gray-900">Settings</h1>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Sidebar — horizontal scroll on mobile, vertical on desktop */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1"
        >
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-1.5 md:p-2 flex lg:flex-col gap-1.5 overflow-x-auto overflow-y-hidden lg:overflow-x-visible pb-2 lg:pb-0">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2.5 px-3 md:px-3.5 py-2 md:py-2.5 rounded-lg md:rounded-xl text-xs md:text-sm font-semibold text-left transition-colors cursor-pointer whitespace-nowrap lg:whitespace-normal shrink-0 lg:shrink-0 ${
                    active
                      ? "bg-emerald-50 text-[#1a5c38]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{section.label}</span>
                </button>
              );
            })}

            <div className="border-t border-gray-100 mt-1.5 pt-1.5 lg:mt-2 lg:pt-2 hidden lg:block w-full">
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
          {/* Mobile logout button */}
          <button
            onClick={onLogout}
            className="lg:hidden w-full mt-3 flex items-center justify-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors cursor-pointer border border-red-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="lg:col-span-3"
        >
          {activeSection === "profile" && (
            <PersonalProfileSection user={user} onUpdateUser={onUpdateUser} onRunEligibility={onRunEligibility} />
          )}
          {activeSection === "notifications" && (
            <NotificationsSection user={user} onUpdateUser={onUpdateUser} />
          )}
          {activeSection === "security" && <SecuritySection user={user} onUpdateUser={onUpdateUser} />}
        </motion.div>
      </div>
    </div>
  );
}
