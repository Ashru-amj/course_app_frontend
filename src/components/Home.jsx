import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaFacebook,
    FaInstagramSquare,
    FaTwitterSquare,
    FaBookOpen,
    FaGraduationCap,
    FaArrowRight,
} from "react-icons/fa";
import axios from "axios";
import SlickModule from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import toast from "react-hot-toast";

const Slider = SlickModule.default || SlickModule;

const API_BASE =
    import.meta.env.VITE_API_URL || "http://localhost:3000";

const getImageUrl = (image) =>
    typeof image === "string" ? image : image?.url || "/logo.webp";

const formatPrice = (price) => {
    const value = Number(price);
    return Number.isFinite(value)
        ? `₹${value.toLocaleString("en-IN")}`
        : "Free";
};

// Logged in if any of these were saved at login
const getLoginStatus = () =>
    localStorage.getItem("isLoggedIn") === "true" ||
    !!localStorage.getItem("user") ||
    !!localStorage.getItem("token");

const clearAuth = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
};

const Home = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(getLoginStatus);

    // Keep login status in sync (same tab + other tabs)
    useEffect(() => {
        const checkLoginStatus = () => setIsLoggedIn(getLoginStatus());

        checkLoginStatus();

        window.addEventListener("authChanged", checkLoginStatus);
        window.addEventListener("storage", checkLoginStatus);

        return () => {
            window.removeEventListener("authChanged", checkLoginStatus);
            window.removeEventListener("storage", checkLoginStatus);
        };
    }, []);

    // Logout
    const handleLogout = async () => {
        try {
            const response = await axios.get(
                `${API_BASE}/api/v1/user/logout`,
                { withCredentials: true }
            );

            toast.success(response.data?.message || "Logout successful");
        } catch (err) {
            console.error("Error in logout:", err);
            toast.error(err.response?.data?.message || "Logout failed");
        } finally {
            // Always clear local login state, even if the request fails
            clearAuth();
            setIsLoggedIn(false);
            window.dispatchEvent(new Event("authChanged"));
        }
    };

    // Fetch courses
    useEffect(() => {
        const controller = new AbortController();

        const fetchCourses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axios.get(
                    `${API_BASE}/api/v1/course/courses`,
                    { signal: controller.signal }
                );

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
                if (err.name === "CanceledError" || axios.isCancel(err)) {
                    return;
                }

                console.error("Error fetching courses:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load courses. Please try again later."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchCourses();

        return () => controller.abort();
    }, []);

    // React Slick settings
    const count = courses.length;

    const settings = {
        dots: true,
        infinite: count > 4,
        speed: 500,
        slidesToShow: Math.max(1, Math.min(count, 4)),
        slidesToScroll: 1,
        autoplay: count > 4,
        autoplaySpeed: 3000,
        pauseOnHover: true,
        arrows: true,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: Math.max(1, Math.min(count, 3)),
                    slidesToScroll: 1,
                    infinite: count > 3,
                    autoplay: count > 3,
                },
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: Math.max(1, Math.min(count, 2)),
                    slidesToScroll: 1,
                    infinite: count > 2,
                    autoplay: count > 2,
                },
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    infinite: count > 1,
                    autoplay: count > 1,
                },
            },
        ],
    };

    return (
        <div className="min-h-screen overflow-hidden bg-slate-950 text-white">
            <style>{`
                .course-slider .slick-dots li button:before {
                    color: #f97316;
                    opacity: 0.4;
                }
                .course-slider .slick-dots li.slick-active button:before {
                    color: #f97316;
                    opacity: 1;
                }
                .course-slider .slick-prev:before,
                .course-slider .slick-next:before {
                    color: #f97316;
                }
                .course-slider .slick-prev { left: -30px; }
                .course-slider .slick-next { right: -30px; }
                @media (max-width: 768px) {
                    .course-slider .slick-prev { left: -12px; z-index: 10; }
                    .course-slider .slick-next { right: -12px; z-index: 10; }
                }
            `}</style>

            {/* Header */}
            <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
                <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
                    <Link to="/" className="flex items-center gap-3">
                        <img
                            src="/logo.webp"
                            alt="CourseHeaven logo"
                            className="h-11 w-11 rounded-xl object-cover"
                        />
                        <span className="text-xl font-extrabold md:text-2xl">
                            Course
                            <span className="text-orange-500">Heaven</span>
                        </span>
                    </Link>

                    {/* Login / Signup / Logout */}
                    <div className="flex items-center gap-3 sm:gap-5">
                        {isLoggedIn ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-xl bg-gradient-to-r from-red-500 to-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-red-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/70 active:translate-y-0"
                            >
                                Logout
                            </button>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/login"
                                    className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-200 transition duration-300 hover:border-orange-500 hover:bg-orange-500/10 hover:text-orange-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
                                >
                                    Log in
                                </Link>
                                <Link
                                    to="/signup"
                                    className="rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-orange-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70 active:translate-y-0"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </nav>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative flex min-h-[85vh] items-center justify-center px-5 py-20 text-center">
                    <div className="pointer-events-none absolute left-1/2 top-1/4 z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-orange-500/10 blur-[120px]" />

                    <div className="relative z-10 mx-auto max-w-5xl">
                        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
                            {/* Badge 1 */}
                            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-5 py-2 text-sm text-orange-400">
                                ✨ Your journey to knowledge starts here
                            </div>

                            {/* Badge 2 (clickable) */}
                            <Link
                                to="/admin/login"
                                className="group inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-5 py-2 text-sm text-orange-400 transition hover:border-orange-500/60 hover:bg-orange-500/20"
                            >
                                If you are an Admin, click here
                                <span className="font-semibold underline underline-offset-4 group-hover:text-orange-300">
                                    Admin login →
                                </span>
                            </Link>
                        </div>

                        <h1 className="mb-6 text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                            Learn Today.{" "}
                            <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-yellow-400 bg-clip-text text-transparent">
                                Lead Tomorrow.
                            </span>
                        </h1>

                        <p className="mx-auto mb-10 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg">
                            Discover powerful courses, master in-demand
                            skills, and turn your learning into real-world
                            success. Your future starts with one click.
                        </p>

                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <Link
                                to={"/courses"}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-8 py-4 font-bold transition hover:-translate-y-1 hover:bg-orange-600 sm:w-auto"
                            >
                                Explore Courses <FaArrowRight />
                            </Link>
                            <Link
                                to={"https://www.instagram.com/blessed_amj/?hl=en"}
                                className="w-full rounded-xl border border-white/15 bg-white/5 px-8 py-4 font-semibold transition hover:border-orange-500 sm:w-auto"
                            >
                                Courses Videos
                            </Link>
                        </div>

                        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-5 pt-8">
                            <div>
                                <p className="text-2xl font-extrabold text-orange-400 md:text-3xl">
                                    {loading ? "–" : `${courses.length}+`}
                                </p>
                                <p className="mt-2 text-sm text-gray-500">Courses</p>
                            </div>
                            <div>
                                <p className="text-2xl font-extrabold text-orange-400 md:text-3xl">
                                    24/7
                                </p>
                                <p className="mt-2 text-sm text-gray-500">Learning</p>
                            </div>
                            <div>
                                <p className="text-2xl font-extrabold text-orange-400 md:text-3xl">
                                    100%
                                </p>
                                <p className="mt-2 text-sm text-gray-500">Dedication</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Courses Section */}
                <section className="bg-slate-900/70 px-5 py-20 md:px-10">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-12 text-center">
                            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-orange-500">
                                Explore Our Courses
                            </p>
                            <h2 className="text-3xl font-extrabold md:text-5xl">
                                Popular <span className="text-orange-500">Courses</span>
                            </h2>
                            <p className="mx-auto mt-5 max-w-2xl text-gray-400">
                                Learn from quality courses and develop the
                                skills you need to achieve your career goals.
                            </p>
                        </div>

                        {loading && (
                            <div className="py-16 text-center" role="status">
                                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
                                <p className="mt-5 text-gray-400">Loading courses...</p>
                            </div>
                        )}

                        {!loading && error && (
                            <div
                                className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-400"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        {!loading && !error && courses.length === 0 && (
                            <div className="rounded-2xl border border-white/10 bg-slate-950 p-12 text-center">
                                <FaBookOpen className="mx-auto mb-5 text-5xl text-orange-500" />
                                <h3 className="text-2xl font-bold">No Courses Available</h3>
                                <p className="mt-3 text-gray-400">
                                    Please check back later for new courses.
                                </p>
                            </div>
                        )}

                        {!loading && !error && courses.length > 0 && (
                            <div className="course-slider px-4 md:px-8">
                                <Slider {...settings}>
                                    {courses.map((course, index) => (
                                        <div
                                            key={course._id || course.id || index}
                                            className="px-3 pb-8 pt-3"
                                        >
                                            <div className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-950 transition duration-300 hover:-translate-y-2 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-500/10">
                                                <div className="relative h-52 overflow-hidden bg-slate-800">
                                                    <img
                                                        src={getImageUrl(course.image)}
                                                        alt={course.title || "Course"}
                                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = "/logo.webp";
                                                        }}
                                                    />
                                                    <span className="absolute right-3 top-3 rounded-lg bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                                                        Popular
                                                    </span>
                                                </div>

                                                <div className="p-6">
                                                    <div className="mb-3 flex items-center gap-2 text-sm text-orange-400">
                                                        <FaGraduationCap />
                                                        Online Course
                                                    </div>
                                                    <h3 className="mb-3 line-clamp-1 text-xl font-bold transition group-hover:text-orange-400">
                                                        {course.title}
                                                    </h3>
                                                    <p className="mb-5 line-clamp-3 min-h-[72px] text-sm leading-6 text-gray-400">
                                                        {course.description}
                                                    </p>
                                                    <div className="flex items-center justify-between border-t border-white/10 pt-5">
                                                        <p className="text-xl font-extrabold text-orange-400">
                                                            {formatPrice(course.price)}
                                                        </p>
                                                        <Link
                                                            to="/courses"
                                                            className="flex items-center gap-2 rounded-lg bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-400 transition hover:bg-orange-500 hover:text-white"
                                                        >
                                                            View Course <FaArrowRight />
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </Slider>
                            </div>
                        )}

                        <div className="mt-10 text-center">
                            <Link
                                to="/courses"
                                className="inline-flex items-center gap-2 rounded-xl border border-orange-500 px-7 py-3 font-semibold text-orange-400 transition hover:bg-orange-500 hover:text-white"
                            >
                                View All Courses <FaArrowRight />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Call To Action */}
                <section className="px-5 py-20">
                    <div className="mx-auto max-w-5xl rounded-3xl border border-orange-500/20 bg-gradient-to-r from-orange-500/10 to-blue-500/10 px-6 py-14 text-center md:px-12">
                        <h2 className="text-3xl font-extrabold md:text-5xl">
                            Ready to Start Learning?
                        </h2>
                        <p className="mx-auto mt-5 max-w-2xl text-gray-400">
                            Join CourseHeaven and begin building the skills
                            that will shape your future.
                        </p>

                        {isLoggedIn ? (
                            <Link
                                to="/courses"
                                className="mt-8 inline-block rounded-xl bg-orange-500 px-8 py-4 font-bold transition hover:-translate-y-1 hover:bg-orange-600"
                            >
                                Start Learning →
                            </Link>
                        ) : (
                            <Link
                                to="/signup"
                                className="mt-8 inline-block rounded-xl bg-orange-500 px-8 py-4 font-bold transition hover:-translate-y-1 hover:bg-orange-600"
                            >
                                Join CourseHeaven →
                            </Link>
                        )}
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-white/10 bg-black px-5 py-14 md:px-10">
                <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Link to="/" className="flex items-center gap-3">
                            <img
                                src="/logo.webp"
                                alt="CourseHeaven logo"
                                className="h-11 w-11 rounded-xl object-cover"
                            />
                            <span className="text-xl font-extrabold">
                                Course<span className="text-orange-500">Heaven</span>
                            </span>
                        </Link>
                        <p className="mt-5 max-w-xs text-sm leading-7 text-gray-500">
                            Empowering learners with knowledge, skills, and
                            opportunities for a brighter future.
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-5 text-lg font-bold">Quick Links</h3>
                        <ul className="space-y-3 text-sm text-gray-400">
                            <li><Link to="/" className="hover:text-orange-400">Home</Link></li>
                            <li><Link to="/courses" className="hover:text-orange-400">Courses</Link></li>
                            <li><Link to="/about" className="hover:text-orange-400">About Us</Link></li>
                            <li><Link to="/contact" className="hover:text-orange-400">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-5 text-lg font-bold">Connect With Us</h3>
                        <ul className="space-y-3 text-sm text-gray-400">
                            <li>
                                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400">
                                    YouTube
                                </a>
                            </li>
                            <li>
                                <a href="https://telegram.org" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400">
                                    Telegram
                                </a>
                            </li>
                            <li>
                                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400">
                                    GitHub
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-5 text-lg font-bold">Follow Us</h3>
                        <div className="flex gap-4">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl text-gray-400 transition hover:bg-orange-500 hover:text-white"
                            >
                                <FaFacebook />
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl text-gray-400 transition hover:bg-orange-500 hover:text-white"
                            >
                                <FaInstagramSquare />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Twitter"
                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl text-gray-400 transition hover:bg-orange-500 hover:text-white"
                            >
                                <FaTwitterSquare />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6 text-center text-sm text-gray-500">
                    <p>© {new Date().getFullYear()} CourseHeaven. All rights reserved.</p>
                    <div className="mt-3 flex justify-center gap-5">
                        <Link to="/terms" className="hover:text-orange-400">Terms of Service</Link>
                        <Link to="/privacy" className="hover:text-orange-400">Privacy Policy</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;