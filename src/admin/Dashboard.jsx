import React from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../public/logo.webp";
import toast from "react-hot-toast";
import axios from "axios";

const BACKEND_URL = "http://localhost:3000/api/v1";

const icons = {
  courses: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v14H5.5A1.5 1.5 0 0 0 4 19.5v-14z" />
      <path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3" />
    </svg>
  ),
  create: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  home: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </svg>
  ),
  logout: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" />
      <path d="M16 8l4 4-4 4M20 12H9" />
    </svg>
  ),
};

const navItemClass =
  "flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/10 hover:text-white";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/admin/logout`, {
        withCredentials: true,
      });
      toast.success(response.data.message);
      localStorage.removeItem("admin");
      navigate("/admin/login");
    } catch (error) {
      console.log("Error in logging out ", error);
      toast.error(error.response?.data?.errors || "Error in logging out");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-black via-slate-950 to-blue-950 text-white md:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-white/10 bg-white/5 p-5 backdrop-blur-xl md:min-h-screen md:w-72 md:border-b-0 md:border-r">
        <div className="mb-8 flex flex-col items-center">
          <img
            src={logo}
            alt="Admin profile"
            className="h-20 w-20 rounded-full ring-2 ring-orange-500/60"
          />
          <h2 className="mt-4 text-lg font-semibold">Admin</h2>
          <span className="mt-1 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-medium text-orange-400">
            CourseHaven
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-2">
          <Link to="/admin/our-courses" className={navItemClass}>
            <span className="text-orange-500">{icons.courses}</span>
            Our Courses
          </Link>
          <Link to="/admin/create-course" className={navItemClass}>
            <span className="text-orange-500">{icons.create}</span>
            Create Course
          </Link>
          <Link to="/" className={navItemClass}>
            <span className="text-orange-500">{icons.home}</span>
            Home
          </Link>
        </nav>

        <button
          onClick={handleLogout}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
        >
          {icons.logout}
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden p-6">
        <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative z-10 w-full max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Welcome back, <span className="text-orange-500">Admin</span>
          </h1>
          <p className="mt-3 text-gray-400">
            Manage your courses and grow your platform from one place.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Link
              to="/admin/our-courses"
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 text-left backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-500/50 hover:bg-white/10"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
                {icons.courses}
              </div>
              <h3 className="text-lg font-semibold">Our Courses</h3>
              <p className="mt-1 text-sm text-gray-400">
                View, edit and delete the courses you have published.
              </p>
            </Link>

            <Link
              to="/admin/create-course"
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 text-left backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-500/50 hover:bg-white/10"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
                {icons.create}
              </div>
              <h3 className="text-lg font-semibold">Create Course</h3>
              <p className="mt-1 text-sm text-gray-400">
                Add a new course with a title, price and image.
              </p>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;