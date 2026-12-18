import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import logo from "../../public/logo.webp";

// TODO: replace with your real support email
const CONTACT_EMAIL = "support@coursehaven.com";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-gray-900/70 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30";
const labelClass = "mb-2 block text-sm font-medium text-gray-300";

const Contact = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    // There is no backend endpoint for contact messages yet,
    // so submitting opens the visitor's email app with everything filled in.
    const handleSubmit = (e) => {
        e.preventDefault();

        const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
        const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
            subject
        )}&body=${encodeURIComponent(body)}`;

        window.location.href = mailto;
        toast.success("Opening your email app...");
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-slate-950 to-blue-950 text-white">
            {/* Decorative glows */}
            <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

            {/* Header */}
            <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5">
                <Link to="/" className="flex items-center gap-3">
                    <img
                        src={logo}
                        alt="CourseHaven logo"
                        className="h-10 w-10 rounded-full ring-2 ring-orange-500/60"
                    />
                    <span className="text-xl font-bold tracking-tight text-orange-500">
                        CourseHaven
                    </span>
                </Link>
                <div className="flex items-center gap-3">
                    <Link
                        to="/"
                        className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-white/40 hover:bg-white/10"
                    >
                        Home
                    </Link>
                    <Link
                        to="/courses"
                        className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
                    >
                        Browse courses
                    </Link>
                </div>
            </header>

            <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20">
                {/* Hero */}
                <section className="py-12 text-center sm:py-16">
                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-5 py-2 text-sm text-orange-400">
                        ✉️ Contact us
                    </span>
                    <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
                        Get in <span className="text-orange-500">touch</span>
                    </h1>
                    <p className="mx-auto mt-4 max-w-xl text-gray-400">
                        Have a question about a course, a payment or your account? Send us a
                        message and we will get back to you.
                    </p>
                </section>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                    {/* Info cards */}
                    <aside className="space-y-6 lg:col-span-2">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-6 w-6"
                                >
                                    <rect x="3" y="5" width="18" height="14" rx="2" />
                                    <path d="M3 7l9 6 9-6" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold">Email us</h3>
                            <p className="mt-1 text-sm text-gray-400">
                                We usually reply as soon as we can.
                            </p>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="mt-3 inline-block break-all text-sm font-medium text-orange-500 hover:underline"
                            >
                                {CONTACT_EMAIL}
                            </a>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-6 w-6"
                                >
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold">Need help with a purchase?</h3>
                            <p className="mt-1 text-sm text-gray-400">
                                You can see everything you bought on your purchases page.
                            </p>
                            <Link
                                to="/purchases"
                                className="mt-3 inline-block text-sm font-medium text-orange-500 hover:underline"
                            >
                                Go to purchases →
                            </Link>
                        </div>
                    </aside>

                    {/* Form */}
                    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8 lg:col-span-3">
                        <h2 className="text-2xl font-bold">Send a message</h2>

                        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="name" className={labelClass}>
                                        Name
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        autoComplete="name"
                                        placeholder="Your name"
                                        required
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="email" className={labelClass}>
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                        placeholder="name@email.com"
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="subject" className={labelClass}>
                                    Subject
                                </label>
                                <input
                                    id="subject"
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="How can we help?"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="message" className={labelClass}>
                                    Message
                                </label>
                                <textarea
                                    id="message"
                                    rows={6}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Write your message here..."
                                    required
                                    className={`${inputClass} resize-y`}
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                            >
                                Send message
                            </button>
                        </form>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Contact;