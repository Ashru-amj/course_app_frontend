import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaCircleUser, FaDownload } from "react-icons/fa6";
import { RiHome2Fill } from "react-icons/ri";
import { FaDiscourse } from "react-icons/fa";
import { IoMdSettings } from "react-icons/io";
import { IoLogIn, IoLogOut } from "react-icons/io5";
import { FiSearch } from "react-icons/fi";
import { HiMenu, HiX } from "react-icons/hi";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

// Local backend
const API_BASE = "http://localhost:3000/api/v1";

// Same login check as Home.jsx
const getLoginStatus = () =>
    localStorage.getItem("isLoggedIn") === "true" ||
    !!localStorage.getItem("user") ||
    !!localStorage.getItem("token");

const clearAuth = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
};

const getImageUrl = (image) =>
    typeof image === "string" ? image : image?.url || "/logo.webp";

function Courses() {
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [isLoggedIn, setIsLoggedIn] = useState(getLoginStatus);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Keep login status in sync
    useEffect(() => {
        const checkLoginStatus = () => setIsLoggedIn(getLoginStatus());

        window.addEventListener("authChanged", checkLoginStatus);
        window.addEventListener("storage", checkLoginStatus);

        return () => {
            window.removeEventListener("authChanged", checkLoginStatus);
            window.removeEventListener("storage", checkLoginStatus);
        };
    }, []);

    // Fetch courses
    useEffect(() => {
        const controller = new AbortController();

        const fetchCourses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axios.get(`${API_BASE}/course/courses`, {
                    withCredentials: true,
                    signal: controller.signal,
                });

                const data = response.data;
                const courseList = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.courses)
                        ? data.courses
                        : Array.isArray(data?.data)
                            ? data.data
                            : [];

                setCourses(courseList);
            } catch (err) {
                if (err.name === "CanceledError" || axios.isCancel(err)) return;

                console.error("Error in fetchCourses:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load courses. Is the backend running on port 3000?"
                );
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchCourses();

        return () => controller.abort();
    }, []);

    // Logout
    const handleLogout = async () => {
        try {
            const response = await axios.get(`${API_BASE}/user/logout`, {
                withCredentials: true,
            });
            toast.success(response.data?.message || "Logout successful");
        } catch (err) {
            console.error("Error in logging out:", err);
            toast.error(
                err.response?.data?.errors ||
                err.response?.data?.message ||
                "Error in logging out"
            );
        } finally {
            clearAuth();
            setIsLoggedIn(false);
            window.dispatchEvent(new Event("authChanged"));
            navigate("/");
        }
    };

    // Search filter
    const filteredCourses = courses.filter((course) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            course.title?.toLowerCase().includes(q) ||
            course.description?.toLowerCase().includes(q)
        );
    });

    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="flex min-h-screen">
            {/* Hamburger button (mobile) */}
            <button
                type="button"
                aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
                className="fixed left-4 top-4 z-30 text-3xl text-gray-800 md:hidden"
                onClick={() => setIsSidebarOpen((open) => !open)}
            >
                {isSidebarOpen ? <HiX /> : <HiMenu />}
            </button>

            {/* Dark overlay behind sidebar (mobile) */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-10 bg-black/40 md:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-0 z-20 h-screen w-64 transform bg-gray-100 p-5 transition-transform duration-300 ease-in-out md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="mb-10 mt-10 flex items-center md:mt-0">
                    <img
                        src="/logo.webp"
                        alt="CourseHeaven logo"
                        className="h-12 w-12 rounded-full object-cover"
                    />
                </div>

                <nav>
                    <ul>
                        <li className="mb-4">
                            <Link to="/" className="flex items-center" onClick={closeSidebar}>
                                <RiHome2Fill className="mr-2" /> Home
                            </Link>
                        </li>
                        <li className="mb-4">
                            <Link
                                to="/courses"
                                className="flex items-center text-blue-500"
                                onClick={closeSidebar}
                            >
                                <FaDiscourse className="mr-2" /> Courses
                            </Link>
                        </li>
                        <li className="mb-4">
                            <Link
                                to="/purchases"
                                className="flex items-center"
                                onClick={closeSidebar}
                            >
                                <FaDownload className="mr-2" /> Purchases
                            </Link>
                        </li>
                        <li className="mb-4">
                            <Link
                                to="/settings"
                                className="flex items-center"
                                onClick={closeSidebar}
                            >
                                <IoMdSettings className="mr-2" /> Settings
                            </Link>
                        </li>
                        <li>
                            {isLoggedIn ? (
                                <button
                                    type="button"
                                    className="flex items-center"
                                    onClick={handleLogout}
                                >
                                    <IoLogOut className="mr-2" /> Logout
                                </button>
                            ) : (
                                <Link
                                    to="/login"
                                    className="flex items-center"
                                    onClick={closeSidebar}
                                >
                                    <IoLogIn className="mr-2" /> Login
                                </Link>
                            )}
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* Main content */}
            <main className="w-full bg-white p-6 pt-16 md:ml-64 md:p-10">
                <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-xl font-bold">Courses</h1>

                    <div className="flex items-center space-x-3">
                        <form
                            className="flex items-center"
                            onSubmit={(e) => e.preventDefault()}
                        >
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Type here to search..."
                                className="h-10 rounded-l-full border border-gray-300 px-4 py-2 focus:outline-none"
                            />
                            <button
                                type="submit"
                                aria-label="Search"
                                className="flex h-10 items-center justify-center rounded-r-full border border-gray-300 px-4"
                            >
                                <FiSearch className="text-xl text-gray-600" />
                            </button>
                        </form>

                        <FaCircleUser className="text-4xl text-blue-600" />
                    </div>
                </header>

                {/* Courses list */}
                <div className="h-[75vh] overflow-y-auto">
                    {loading ? (
                        <p className="text-center text-gray-500">Loading...</p>
                    ) : error ? (
                        <p className="text-center text-red-500">{error}</p>
                    ) : courses.length === 0 ? (
                        <p className="text-center text-gray-500">
                            No course posted yet by admin
                        </p>
                    ) : filteredCourses.length === 0 ? (
                        <p className="text-center text-gray-500">
                            No courses match "{search}"
                        </p>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
                            {filteredCourses.map((course) => (
                                <div
                                    key={course._id}
                                    className="flex flex-col rounded-lg border border-gray-200 p-4 shadow-sm"
                                >
                                    <img
                                        src={getImageUrl(course.image)}
                                        alt={course.title || "Course"}
                                        className="mb-4 h-48 w-full rounded object-cover"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "/logo.webp";
                                        }}
                                    />

                                    <h2 className="mb-2 text-lg font-bold">{course.title}</h2>

                                    <p className="mb-4 text-gray-600">
                                        {course.description?.length > 100
                                            ? `${course.description.slice(0, 100)}...`
                                            : course.description}
                                    </p>

                                    <div className="mb-4 mt-auto flex items-center justify-between">
                                        <span className="text-xl font-bold">
                                            ₹{course.price}{" "}
                                            <span className="text-base text-gray-500 line-through">
                                                ₹5999
                                            </span>
                                        </span>
                                        <span className="text-green-600">20% off</span>
                                    </div>

                                    <Link
                                        to={`/buy/${course._id}`}
                                        className="block w-full rounded-lg bg-orange-500 px-4 py-2 text-center text-white duration-300 hover:bg-blue-900"
                                    >
                                        Buy Now
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default Courses;