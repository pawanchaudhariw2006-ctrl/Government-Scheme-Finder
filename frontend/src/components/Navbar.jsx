import { useState } from "react";
import { Bell, LogOut, User } from "lucide-react";
import Notification from "./Notification";

export default function Navbar({
  user,
  onEditProfile,
  onLogout,
}) {
  const [showNotif, setShowNotif] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  return (
    <nav className="bg-white border-b border-gray-100 px-6 py-4 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1a5c38] flex items-center justify-center text-white font-black text-sm">
            Y
          </div>
          <span className="font-black text-xl text-gray-900">
            Yojana<span className="text-[#1a5c38]">.ai</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification Bell & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <Bell className="w-4 h-4 text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotif && (
              <Notification onUnreadCountChange={setUnreadCount} />
            )}
          </div>

          {/* User Profile */}
          <button
            onClick={onEditProfile}
            className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-xl transition-colors"
          >
            <div className="w-8 h-8 rounded-xl bg-[#1a5c38]/10 flex items-center justify-center">
              <User className="w-4 h-4 text-[#1a5c38]" />
            </div>
            <span className="text-sm font-semibold text-gray-700 hidden md:block">
              {user?.name || "User"}
            </span>
          </button>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-red-50 transition-colors group"
          >
            <LogOut className="w-4 h-4 text-gray-500 group-hover:text-red-500 transition-colors" />
          </button>
        </div>
      </div>
    </nav>
  );
}
