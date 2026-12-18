import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import { FaDiscourse, FaDownload } from "react-icons/fa";
import { IoMdSettings } from "react-icons/io";
import { IoLogIn, IoLogOut } from "react-icons/io5";
import { RiHome2Fill } from "react-icons/ri";
import { HiMenu, HiX } from "react-icons/hi";

// Remove trailing slashes to prevent URLs such as /api/v1//user/purchases
const API_BASE = (
    import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1"
).replace(/\/+$/, "");

const getStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem("user"));
    } catch {
        return null;
    }
};

const getToken = () =>
    getStoredUser()?.token || localStorage.getItem("token") || null;

const getLoginStatus = () =>
    localStorage.getItem("isLoggedIn") === "true" ||
    !!localStorage.getItem("user") ||
    !!localStorage.getItem("token");

const clearAuth = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("authChanged"));
};

const getImageUrl = (image) => {
    if (typeof image === "string") return image;
    return image?.url || "/logo.webp";
};

const formatPrice = (price) => {
    const value = Number(price);
    return Number.isFinite(value)
        ? `₹${value.toLocaleString("en-IN")}`
        : "Free";
};

// Build one item per purchase record, matched with its course (course is null if it no longer exists)
const buildItems = (data) => {
    const purchased = Array.isArray(data?.purchased) ? data.purchased : [];
    const courseData = Array.isArray(data?.courseData) ? data.courseData : [];

    const courseMap = new Map(courseData.map((c) => [String(c._id), c]));

    // Fallback: backend returned only courses
    if (purchased.length === 0) {
        return courseData.map((c) => ({
            key: c._id,
            courseId: c._id,
            course: c,
        }));
    }

    return purchased.map((p) => {
        const populated =
            p.courseId && typeof p.courseId === "object" ? p.courseId : null;
        const courseId = populated?._id || p.courseId;

        return {
            key: p._id,
            courseId,
            course: populated || courseMap.get(String(courseId)) || null,
        };
    });
};

function Purchases() {
    const navigate = useNavigate();

    const [purchases, setPurchases] = useState([]);
    const [isLoggedIn, setIsLoggedIn] = useState(getLoginStatus);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Keep login status updated
    useEffect(() => {
        const checkLogin = () => setIsLoggedIn(getLoginStatus());

        window.addEventListener("authChanged", checkLogin);
        window.addEventListener("storage", checkLogin);

        return () => {
            window.removeEventListener("authChanged", checkLogin);
            window.removeEventListener("storage", checkLogin);
        };
    }, []);

    // Fetch purchased courses
    useEffect(() => {
        if (!getLoginStatus()) {
            setLoading(false);
            toast.error("Please log in to view your purchases");
            navigate("/login");
            return;
        }

        const token = getToken();
        const controller = new AbortController();

        const fetchPurchases = async () => {
            try {
                setLoading(true);
                setErrorMessage("");

                const response = await axios.get(`${API_BASE}/user/purchases`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                    withCredentials: true,
                    signal: controller.signal,
                });

                // Helpful while debugging: shows exactly what the backend returned
                console.log("Purchases response:", response.data);

                setPurchases(buildItems(response.data));
            } catch (error) {
                if (error.name === "CanceledError" || axios.isCancel(error)) {
                    return;
                }

                console.error(
                    "Fetch purchases error:",
                    error.response?.status,
                    error.response?.data || error.message
                );

                if (error.response?.status === 401 || error.response?.status === 403) {
                    clearAuth();
                    toast.error("Session expired. Please log in again.");
                    navigate("/login");
                    return;
                }

                const serverError =
                    error.response?.data?.message || error.response?.data?.errors;

                setErrorMessage(
                    typeof serverError === "string"
                        ? serverError
                        : "Unable to load your purchased courses."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchPurchases();

        return () => controller.abort();
    }, [navigate]);

    // Logout
    const handleLogout = async () => {
        try {
            const token = getToken();

            const response = await axios.get(`${API_BASE}/user/logout`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                withCredentials: true,
            });

            toast.success(response.data?.message || "Logout successful");
        } catch (error) {
            console.error("Logout error:", error);
            toast.error(error.response?.data?.message || "Logout failed");
        } finally {
            clearAuth();
            setIsLoggedIn(false);
            navigate("/login");
        }
    };

    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile menu button */}
            <button
                type="button"
                aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
                className="fixed left-4 top-4 z-50 rounded-lg bg-blue-600 p-2 text-white md:hidden"
                onClick={() => setIsSidebarOpen((open) => !open)}
            >
                {isSidebarOpen ? (
                    <HiX className="text-2xl" />
                ) : (
                    <HiMenu className="text-2xl" />
                )}
            </button>

            {/* Mobile overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/40 md:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 bg-white p-5 shadow-lg transition-transform duration-300 md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="mb-10 mt-14 flex items-center gap-3 md:mt-0">
                    <img
                        src="/logo.webp"
                        alt="CourseHaven logo"
                        className="h-12 w-12 rounded-full object-cover"
                    />
                    <h2 className="text-xl font-bold text-blue-600">CourseHaven</h2>
                </div>

                <nav>
                    <ul className="space-y-5">
                        <li>
                            <Link
                                to="/"
                                onClick={closeSidebar}
                                className="flex items-center gap-3 text-gray-700 hover:text-blue-600"
                            >
                                <RiHome2Fill /> Home
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/courses"
                                onClick={closeSidebar}
                                className="flex items-center gap-3 text-gray-700 hover:text-blue-600"
                            >
                                <FaDiscourse /> Courses
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/purchases"
                                onClick={closeSidebar}
                                className="flex items-center gap-3 font-semibold text-blue-600"
                            >
                                <FaDownload /> Purchases
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/settings"
                                onClick={closeSidebar}
                                className="flex items-center gap-3 text-gray-700 hover:text-blue-600"
                            >
                                <IoMdSettings /> Settings
                            </Link>
                        </li>
                        <li>
                            {isLoggedIn ? (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex items-center gap-3 text-red-600 hover:text-red-700"
                                >
                                    <IoLogOut /> Logout
                                </button>
                            ) : (
                                <Link
                                    to="/login"
                                    onClick={closeSidebar}
                                    className="flex items-center gap-3 text-gray-700"
                                >
                                    <IoLogIn /> Login
                                </Link>
                            )}
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* Main content */}
            <main className="min-h-screen p-6 pt-20 md:ml-64 md:p-10">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">My Purchases</h1>
                    <p className="mt-2 text-gray-500">
                        View and continue learning from your purchased courses.
                    </p>
                </div>

                {loading ? (
                    <div className="py-16 text-center">
                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                        <p className="mt-4 text-gray-500">Loading your courses...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="rounded-xl bg-white p-8 text-center shadow">
                        <p className="text-red-600">{errorMessage}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                        >
                            Try Again
                        </button>
                    </div>
                ) : purchases.length === 0 ? (
                    <div className="rounded-xl bg-white px-6 py-16 text-center shadow">
                        <FaDownload className="mx-auto text-5xl text-gray-300" />
                        <h2 className="mt-4 text-xl font-semibold text-gray-700">
                            No purchases yet
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Browse our courses and start learning today.
                        </p>
                        <Link
                            to="/courses"
                            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                        >
                            Browse Courses
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {purchases.map((item) => {
                            // The purchase exists, but its course was deleted or can't be found
                            if (!item.course) {
                                return (
                                    <div
                                        key={item.key}
                                        className="overflow-hidden rounded-xl border border-dashed border-gray-300 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex h-40 items-center justify-center rounded-lg bg-gray-100">
                                            <FaDownload className="text-4xl text-gray-300" />
                                        </div>
                                        <h3 className="mt-4 text-lg font-bold text-gray-800">
                                            Course unavailable
                                        </h3>
                                        <p className="mt-2 text-sm text-gray-500">
                                            You purchased this course, but it is no longer
                                            available or could not be found.
                                        </p>
                                        <p className="mt-3 break-all text-xs text-gray-400">
                                            Course ID: {String(item.courseId)}
                                        </p>
                                    </div>
                                );
                            }

                            const course = item.course;

                            return (
                                <div
                                    key={course._id}
                                    className="overflow-hidden rounded-xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <img
                                        src={getImageUrl(course.image)}
                                        alt={course.title || "Course"}
                                        className="h-48 w-full object-cover"
                                        onError={(event) => {
                                            event.currentTarget.onerror = null;
                                            event.currentTarget.src = "/logo.webp";
                                        }}
                                    />

                                    <div className="p-5">
                                        <h3 className="text-lg font-bold text-gray-800">
                                            {course.title}
                                        </h3>

                                        <p className="mt-2 min-h-12 text-sm text-gray-500">
                                            {course.description?.length > 100
                                                ? `${course.description.slice(0, 100)}...`
                                                : course.description}
                                        </p>

                                        <p className="mt-3 font-semibold text-green-700">
                                            {formatPrice(course.price)}
                                        </p>

                                        <Link
                                            to={`/courses/${course._id}`}
                                            className="mt-4 block rounded-lg bg-blue-600 px-4 py-2 text-center font-semibold text-white hover:bg-blue-700"
                                        >
                                            Start Learning
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}

export default Purchases;