import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
const BACKEND_URL = "http://localhost:3000/api/v1";

// Safely read the saved admin from localStorage
const getAdmin = () => {
    try {
        return JSON.parse(localStorage.getItem("admin"));
    } catch {
        return null;
    }
};

function OurCourses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const navigate = useNavigate();

    const token = getAdmin()?.token;

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!token) {
            toast.error("Please login to admin");
            navigate("/admin/login");
        }
    }, [token, navigate]);

    // Fetch courses
    useEffect(() => {
        if (!token) return;

        const fetchCourses = async () => {
            try {
                const response = await axios.get(`${BACKEND_URL}/course/courses`, {
                    withCredentials: true,
                });
                setCourses(response.data.courses || []);
            } catch (err) {
                console.log("error in fetchCourses ", err);
                setError("Could not load courses. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, [token]);

    // Delete a course
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this course?")) return;

        setDeletingId(id);
        try {
            const response = await axios.delete(`${BACKEND_URL}/course/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });
            toast.success(response.data.message);
            setCourses((prev) => prev.filter((course) => course._id !== id));
        } catch (err) {
            console.log("Error in deleting course ", err);
            toast.error(err.response?.data?.errors || "Error in deleting course");
        } finally {
            setDeletingId(null);
        }
    };

    if (!token) return null;

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-slate-950 to-blue-950 text-white">
            {/* Decorative glows */}
            <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

            <div className="relative z-10 mx-auto max-w-7xl px-5 py-8">
                {/* Page header */}
                <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Our <span className="text-orange-500">Courses</span>
                        </h1>
                        <p className="mt-1 text-sm text-gray-400">
                            {loading ? "Loading..." : `${courses.length} course${courses.length === 1 ? "" : "s"} published`}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            to="/admin/dashboard"
                            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-white/40 hover:bg-white/10"
                        >
                            Dashboard
                        </Link>
                        <Link
                            to="/admin/create-course"
                            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
                        >
                            + Create Course
                        </Link>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex justify-center py-24">
                        <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-orange-500" />
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div
                        role="alert"
                        className="mx-auto max-w-md rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-sm text-red-400"
                    >
                        {error}
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && courses.length === 0 && (
                    <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-xl">
                        <h2 className="text-xl font-semibold">No courses yet</h2>
                        <p className="mt-2 text-sm text-gray-400">
                            Create your first course to see it listed here.
                        </p>
                        <Link
                            to="/admin/create-course"
                            className="mt-6 inline-block rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                            Create Course
                        </Link>
                    </div>
                )}

                {/* Course grid */}
                {!loading && courses.length > 0 && (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {courses.map((course) => {
                            const description = course.description || "";
                            return (
                                <div
                                    key={course._id}
                                    className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-500/40"
                                >
                                    {/* Image */}
                                    <img
                                        src={course?.image?.url}
                                        alt={course.title}
                                        className="h-48 w-full bg-gray-800 object-cover"
                                    />

                                    <div className="flex flex-1 flex-col p-5">
                                        <h2 className="text-xl font-semibold text-white">
                                            {course.title}
                                        </h2>
                                        <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-400">
                                            {description.length > 150
                                                ? `${description.slice(0, 150)}...`
                                                : description}
                                        </p>

                                        {/* Price */}
                                        <div className="mt-4 text-lg font-bold text-orange-500">
                                            ₹{course.price}
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-5 flex gap-3">
                                            <Link
                                                to={`/admin/update-course/${course._id}`}
                                                className="flex-1 rounded-lg bg-orange-500 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
                                            >
                                                Update
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(course._id)}
                                                disabled={deletingId === course._id}
                                                className="flex-1 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {deletingId === course._id ? "Deleting..." : "Delete"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default OurCourses;