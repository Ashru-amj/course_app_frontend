import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaDiscourse, FaDownload } from "react-icons/fa";
import { FaCircleUser } from "react-icons/fa6";
import { IoMdSettings } from "react-icons/io";
import { IoLogIn, IoLogOut } from "react-icons/io5";
import { RiHome2Fill } from "react-icons/ri";
import { HiMenu, HiX } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:3000/api/v1";

// ---------- auth helpers (same as other pages) ----------
const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const getToken = () =>
  getStoredUser()?.token || localStorage.getItem("token") || null;

// Works whether "user" is { token, user: {...} } or the user object itself
const getProfile = () => {
  const stored = getStoredUser();
  return stored?.user || stored || {};
};

// Save updated profile back in the same shape it was stored
const saveProfile = (profile) => {
  const stored = getStoredUser();
  if (stored?.user) {
    localStorage.setItem("user", JSON.stringify({ ...stored, user: profile }));
  } else {
    localStorage.setItem("user", JSON.stringify(profile));
  }
};

const getLoginStatus = () =>
  localStorage.getItem("isLoggedIn") === "true" ||
  !!localStorage.getItem("user") ||
  !!localStorage.getItem("token");

const clearAuth = () => {
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("user");
  localStorage.removeItem("token");
};

const authConfig = () => {
  const token = getToken();
  return {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  };
};

const getErrorMessage = (err, fallback) => {
  if (err.response?.status === 404) {
    return "This feature isn't set up on the server yet.";
  }
  const data = err.response?.data;
  if (Array.isArray(data?.errors)) return data.errors.join(", ");
  return data?.errors || data?.message || fallback;
};

// Local preferences (saved in this browser only)
const PREFS_KEY = "settingsPrefs";
const defaultPrefs = { emailUpdates: true, newCourseAlerts: true };

const loadPrefs = () => {
  try {
    return { ...defaultPrefs, ...JSON.parse(localStorage.getItem(PREFS_KEY)) };
  } catch {
    return defaultPrefs;
  }
};

// ---------- small UI pieces ----------
const Card = ({ title, description, children }) => (
  <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <h2 className="text-lg font-bold">{title}</h2>
    {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

const inputClass =
  "w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-orange-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500";
const labelClass = "mb-1 block text-sm font-semibold text-gray-700";

const Toggle = ({ checked, onChange, label, description }) => (
  <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
    <span>
      <span className="block font-medium">{label}</span>
      {description && <span className="block text-sm text-gray-500">{description}</span>}
    </span>
    <span className="relative inline-flex shrink-0">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="h-6 w-11 rounded-full bg-gray-300 transition peer-checked:bg-orange-500" />
      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
    </span>
  </label>
);

// ---------- page ----------
function Settings() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(getLoginStatus);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Profile
  const initialProfile = getProfile();
  const [firstName, setFirstName] = useState(initialProfile.firstName || "");
  const [lastName, setLastName] = useState(initialProfile.lastName || "");
  const [email] = useState(initialProfile.email || "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Preferences
  const [prefs, setPrefs] = useState(loadPrefs);

  // Redirect if not logged in
  useEffect(() => {
    if (!getLoginStatus()) {
      toast.error("Please log in to open settings");
      navigate("/login");
    }
  }, [navigate]);

  // Keep login status in sync
  useEffect(() => {
    const check = () => setIsLoggedIn(getLoginStatus());
    window.addEventListener("authChanged", check);
    window.addEventListener("storage", check);
    return () => {
      window.removeEventListener("authChanged", check);
      window.removeEventListener("storage", check);
    };
  }, []);

  const handleSessionExpired = () => {
    clearAuth();
    window.dispatchEvent(new Event("authChanged"));
    toast.error("Session expired. Please log in again.");
    navigate("/login");
  };

  // Save profile
  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      toast.error("First and last name are required");
      return;
    }

    try {
      setSavingProfile(true);
      const response = await axios.put(
        `${API_BASE}/user/update`,
        { firstName: firstName.trim(), lastName: lastName.trim() },
        authConfig()
      );

      const updated = response.data?.user || {
        ...getProfile(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };
      saveProfile(updated);
      toast.success(response.data?.message || "Profile updated");
    } catch (err) {
      console.error("Error updating profile:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleSessionExpired();
        return;
      }
      toast.error(getErrorMessage(err, "Could not update profile"));
    } finally {
      setSavingProfile(false);
    }
  };

  // Change password
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from the current one.");
      return;
    }

    try {
      setSavingPassword(true);
      const response = await axios.put(
        `${API_BASE}/user/change-password`,
        { currentPassword, newPassword },
        authConfig()
      );

      toast.success(response.data?.message || "Password changed");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Error changing password:", err);
      if (err.response?.status === 403) {
        handleSessionExpired();
        return;
      }
      setPasswordError(getErrorMessage(err, "Could not change password"));
    } finally {
      setSavingPassword(false);
    }
  };

  // Preferences (local only)
  const updatePref = (key, value) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      /* ignore storage errors */
    }
    toast.success("Preference saved");
  };

  // Logout
  const handleLogout = async () => {
    try {
      const response = await axios.get(`${API_BASE}/user/logout`, {
        withCredentials: true,
      });
      toast.success(response.data?.message || "Logout successful");
    } catch (err) {
      console.error("Error in logging out:", err);
      toast.error(getErrorMessage(err, "Error in logging out"));
    } finally {
      clearAuth();
      setIsLoggedIn(false);
      window.dispatchEvent(new Event("authChanged"));
      navigate("/login");
    }
  };

  const closeSidebar = () => setIsSidebarOpen(false);
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Your account";

  return (
    <div className="flex min-h-screen">
      {/* Mobile menu button */}
      <button
        type="button"
        aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
        className="fixed left-4 top-4 z-50 rounded-lg bg-blue-600 p-2 text-white md:hidden"
        onClick={() => setIsSidebarOpen((open) => !open)}
      >
        {isSidebarOpen ? <HiX className="text-2xl" /> : <HiMenu className="text-2xl" />}
      </button>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={closeSidebar} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-gray-100 p-5 transition-transform duration-300 ease-in-out md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="mb-10 mt-14 flex items-center md:mt-0">
          <img src="/logo.webp" alt="CourseHeaven logo" className="h-12 w-12 rounded-full object-cover" />
        </div>

        <nav>
          <ul>
            <li className="mb-4">
              <Link to="/" className="flex items-center" onClick={closeSidebar}>
                <RiHome2Fill className="mr-2" /> Home
              </Link>
            </li>
            <li className="mb-4">
              <Link to="/courses" className="flex items-center" onClick={closeSidebar}>
                <FaDiscourse className="mr-2" /> Courses
              </Link>
            </li>
            <li className="mb-4">
              <Link to="/purchases" className="flex items-center" onClick={closeSidebar}>
                <FaDownload className="mr-2" /> Purchases
              </Link>
            </li>
            <li className="mb-4">
              <Link to="/settings" className="flex items-center text-blue-500" onClick={closeSidebar}>
                <IoMdSettings className="mr-2" /> Settings
              </Link>
            </li>
            <li>
              {isLoggedIn ? (
                <button type="button" onClick={handleLogout} className="flex items-center">
                  <IoLogOut className="mr-2" /> Logout
                </button>
              ) : (
                <Link to="/login" className="flex items-center" onClick={closeSidebar}>
                  <IoLogIn className="mr-2" /> Login
                </Link>
              )}
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <main className="w-full flex-1 bg-gray-50 p-6 pt-20 md:ml-64 md:p-10">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <FaCircleUser className="text-5xl text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold">Settings</h1>
              <p className="text-sm text-gray-500">
                {fullName}
                {email && ` · ${email}`}
              </p>
            </div>
          </div>

          {/* Profile */}
          <Card title="Profile" description="Update your name. Your email can't be changed.">
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className={labelClass}>First name</label>
                  <input
                    id="firstName"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={inputClass}
                    autoComplete="given-name"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className={labelClass}>Last name</label>
                  <input
                    id="lastName"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                    autoComplete="family-name"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input id="email" type="email" value={email} disabled className={inputClass} />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Save changes"}
              </button>
            </form>
          </Card>

          {/* Password */}
          <Card title="Change password" description="Use at least 6 characters.">
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label htmlFor="currentPassword" className={labelClass}>Current password</label>
                <input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputClass}
                  autoComplete="current-password"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="newPassword" className={labelClass}>New password</label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputClass}
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className={labelClass}>Confirm new password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {passwordError && (
                <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600" role="alert">
                  {passwordError}
                </p>
              )}

              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-lg bg-orange-500 px-5 py-2 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPassword ? "Updating..." : "Update password"}
              </button>
            </form>
          </Card>

          {/* Preferences */}
          <Card title="Notifications" description="Saved in this browser.">
            <div className="divide-y divide-gray-100">
              <Toggle
                label="Email updates"
                description="News and tips from CourseHeaven"
                checked={prefs.emailUpdates}
                onChange={(v) => updatePref("emailUpdates", v)}
              />
              <Toggle
                label="New course alerts"
                description="Hear when a new course is published"
                checked={prefs.newCourseAlerts}
                onChange={(v) => updatePref("newCourseAlerts", v)}
              />
            </div>
          </Card>

          {/* Account */}
          <Card title="Account">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/purchases"
                className="rounded-lg border border-gray-300 px-5 py-2 text-center font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500"
              >
                View my purchases
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-red-500 px-5 py-2 font-semibold text-white transition hover:bg-red-600"
              >
                Log out
              </button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default Settings;