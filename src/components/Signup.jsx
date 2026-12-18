
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FaEye,
    FaEyeSlash,
    FaCheckCircle,
    FaUser,
    FaEnvelope,
    FaLock,
    FaArrowRight,
} from "react-icons/fa";
import axios from "axios";

// Signup benefits
const perks = [
    "Access quality learning resources",
    "Learn at your own pace",
    "Track your learning progress",
];

// Reusable input component
const Field = ({
    icon: Icon,
    type,
    name,
    value,
    onChange,
    autoComplete,
    placeholder,
    right,
}) => {
    return (
        <div className="relative">
            <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                autoComplete={autoComplete}
                placeholder={placeholder}
                required
                className="w-full rounded-xl border border-white/10 bg-slate-950 py-3 pl-11 pr-12 text-sm text-white placeholder-gray-500 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />

            {right}
        </div>
    );
};

const Signup = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle signup
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const { firstName, lastName, email, password } = form;

        // Validation
        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !email.trim() ||
            !password
        ) {
            setError("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:3000/api/v1/user/signup",
                {
                    firstName: firstName.trim(),
                    lastName: lastName.trim(),
                    email: email.trim(),
                    password,
                }
            );

            if (response.data.success === false) {
                setError(response.data.message || "Signup failed.");
                return;
            }

            // Navigate after successful signup
            navigate("/login");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create account. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-8 text-white">

            {/* Background glow */}
            <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-orange-500/20 blur-[120px]" />

            <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blue-500/10 blur-[120px]" />

            <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl backdrop-blur-xl md:grid-cols-2">

                {/* Left brand panel */}
                <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 p-10 md:flex">

                    <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />

                    <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-black/10" />

                    {/* Logo */}
                    <Link to="/" className="relative flex items-center gap-3">
                        <img
                            src="/logo.webp"
                            alt="CourseHeaven logo"
                            className="h-10 w-10 rounded-xl object-cover ring-2 ring-white/30"
                        />

                        <span className="text-xl font-extrabold">
                            CourseHeaven
                        </span>
                    </Link>

                    {/* Benefits */}
                    <div className="relative">
                        <h2 className="text-3xl font-black leading-tight">
                            Start your
                            <br />
                            learning journey.
                        </h2>

                        <ul className="mt-6 space-y-4">
                            {perks.map((perk) => (
                                <li key={perk} className="flex items-center gap-3 text-sm text-white/90">
                                    <FaCheckCircle className="shrink-0" />
                                    {perk}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Copyright */}
                    <p className="relative text-xs text-white/70">
                        © {new Date().getFullYear()} CourseHeaven
                    </p>
                </div>

                {/* Right signup form */}
                <div className="flex flex-col justify-center p-7 sm:p-10">

                    {/* Mobile logo */}
                    <Link
                        to="/"
                        className="mb-5 flex items-center gap-2 md:hidden"
                    >
                        <img
                            src="/logo.webp"
                            alt="CourseHeaven logo"
                            className="h-9 w-9 rounded-lg object-cover"
                        />

                        <span className="text-lg font-extrabold">
                            Course
                            <span className="text-orange-500">Heaven</span>
                        </span>
                    </Link>

                    <h1 className="text-2xl font-extrabold">
                        Create your account
                    </h1>

                    <p className="mb-6 mt-1 text-sm text-gray-400">
                        Join CourseHeaven and start learning today.
                    </p>

                    {/* Error message */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                        >
                            {error}
                        </div>
                    )}

                    {/* Signup form */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                        noValidate
                    >
                        {/* First name and last name */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <Field
                                icon={FaUser}
                                type="text"
                                name="firstName"
                                value={form.firstName}
                                onChange={handleChange}
                                autoComplete="given-name"
                                placeholder="First name"
                            />

                            <Field
                                icon={FaUser}
                                type="text"
                                name="lastName"
                                value={form.lastName}
                                onChange={handleChange}
                                autoComplete="family-name"
                                placeholder="Last name"
                            />
                        </div>

                        {/* Email */}
                        <Field
                            icon={FaEnvelope}
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            placeholder="Email address"
                        />

                        {/* Password */}
                        <Field
                            icon={FaLock}
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            placeholder="Password (min 6 characters)"
                            right={
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-orange-400"
                                >
                                    {showPassword ? (
                                        <FaEyeSlash />
                                    ) : (
                                        <FaEye />
                                    )}
                                </button>
                            }
                        />

                        {/* Signup button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:shadow-orange-500/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                        >
                            {loading ? (
                                "Creating account..."
                            ) : (
                                <>
                                    Sign Up
                                    <FaArrowRight />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Login link */}
                    <p className="mt-5 text-center text-sm text-gray-400">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-orange-400 transition hover:text-orange-300"
                        >
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
