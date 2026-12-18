import React from "react";
import { Link } from "react-router-dom";
import logo from "../../public/logo.webp";

const features = [
    {
        title: "Learn at your pace",
        text: "Access your courses any time and move through the material at a speed that suits you.",
        icon: (
            <path d="M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
        ),
    },
    {
        title: "Quality content",
        text: "Every course is created and managed by our admins, with a focus on clear, practical learning.",
        icon: (
            <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v14H5.5A1.5 1.5 0 0 0 4 19.5v-14zM4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3" />
        ),
    },
    {
        title: "Secure payments",
        text: "Pay safely with Stripe, and find everything you bought in one place under Purchases.",
        icon: (
            <path d="M12 3l8 3v6c0 4.5-3.2 8.2-8 9-4.8-.8-8-4.5-8-9V6l8-3zM9 12l2 2 4-4" />
        ),
    },
];

function AboutUs() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-black via-slate-950 to-blue-950 text-white">
            {/* Decorative glows */}
            <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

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

            <main className="relative z-10 mx-auto max-w-5xl px-5 pb-20">
                {/* Hero */}
                <section className="py-14 text-center sm:py-20">
                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-5 py-2 text-sm text-orange-400">
                        ✨ About us
                    </span>
                    <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
                        Learning made simple at{" "}
                        <span className="text-orange-500">CourseHaven</span>
                    </h1>
                    <p className="mx-auto mt-5 max-w-2xl text-gray-400">
                        CourseHaven is a place to discover courses, buy the ones you like,
                        and keep learning whenever you want. We want good learning to be
                        easy to find and easy to start.
                    </p>
                </section>

                {/* Mission */}
                <section className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl sm:p-10">
                    <h2 className="text-2xl font-bold">
                        Our <span className="text-orange-500">mission</span>
                    </h2>
                    <p className="mt-4 leading-relaxed text-gray-300">
                        We believe anyone should be able to pick up a new skill without a
                        complicated process. That is why CourseHaven keeps things
                        straightforward: browse the courses, pay securely, and find all of
                        your purchases in one place.
                    </p>
                </section>

                {/* Features */}
                <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {features.map((feature) => (
                        <div
                            key={feature.title}
                            className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-500/40"
                        >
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
                                    {feature.icon}
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold">{feature.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-gray-400">
                                {feature.text}
                            </p>
                        </div>
                    ))}
                </section>

                {/* Call to action */}
                <section className="mt-14 text-center">
                    <h2 className="text-2xl font-bold sm:text-3xl">
                        Ready to start learning?
                    </h2>
                    <p className="mt-2 text-gray-400">
                        Explore our courses and pick the one that fits you.
                    </p>
                    <Link
                        to="/courses"
                        className="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
                    >
                        Browse courses
                    </Link>
                </section>
            </main>
        </div>
    );
}

export default AboutUs;