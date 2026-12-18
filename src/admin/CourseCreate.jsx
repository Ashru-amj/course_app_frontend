import axios from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
const BACKEND_URL = "http://localhost:3000/api/v1";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-gray-900/70 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30";
const labelClass = "mb-2 block text-sm font-medium text-gray-300";

// Safely read the saved admin from localStorage
const getAdmin = () => {
  try {
    return JSON.parse(localStorage.getItem("admin"));
  } catch {
    return null;
  }
};

function CourseCreate() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const changePhotoHandler = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
      setImage(file);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();

    const token = getAdmin()?.token;
    if (!token) {
      toast.error("Please login to admin");
      navigate("/admin/login");
      return;
    }

    if (!image) {
      toast.error("Please select a course image");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("price", price);
    formData.append("image", image);

    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/course/create`, formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      toast.success(response.data.message || "Course created successfully");
      navigate("/admin/our-courses");
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.errors || "Error creating course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-slate-950 to-blue-950 px-4 py-10 text-white">
      {/* Decorative glows */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-3xl">
        {/* Page header */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Create <span className="text-orange-500">Course</span>
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Fill in the details to publish a new course.
            </p>
          </div>
          <Link
            to="/admin/dashboard"
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-white/40 hover:bg-white/10"
          >
            Dashboard
          </Link>
        </div>

        {/* Form card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-10">
          <form onSubmit={handleCreateCourse} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className={labelClass}>
                Title
              </label>
              <input
                id="title"
                type="text"
                placeholder="Enter your course title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className={labelClass}>
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                placeholder="Enter your course description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className={`${inputClass} resize-y`}
              />
            </div>

            {/* Price */}
            <div>
              <label htmlFor="price" className={labelClass}>
                Price
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                  ₹
                </span>
                <input
                  id="price"
                  type="number"
                  min="0"
                  placeholder="Enter your course price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            {/* Image upload */}
            <div>
              <span className={labelClass}>Course Image</span>
              <label
                htmlFor="image"
                className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-white/20 bg-gray-900/40 transition hover:border-orange-500/60 hover:bg-gray-900/60"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Course preview"
                    className="max-h-72 w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center px-4 py-12 text-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-10 w-10 text-orange-500"
                    >
                      <path d="M12 16V4M7 9l5-5 5 5" />
                      <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                    </svg>
                    <p className="mt-3 text-sm text-gray-300">
                      Click to upload an image
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      PNG, JPG or WEBP
                    </p>
                  </div>
                )}
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={changePhotoHandler}
                  className="hidden"
                />
              </label>
              {imagePreview && (
                <p className="mt-2 text-xs text-gray-500">
                  Click the image to change it.
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {loading ? "Creating..." : "Create Course"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CourseCreate;