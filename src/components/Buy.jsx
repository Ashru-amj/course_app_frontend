// import axios from "axios";
// import React, { useEffect, useState } from "react";
// import toast from "react-hot-toast";
// import { Link, useNavigate, useParams } from "react-router-dom";

// const API_BASE = "http://localhost:3000/api/v1";

// // Safely read the saved user (returns null instead of crashing)
// const getStoredUser = () => {
//     try {
//         return JSON.parse(localStorage.getItem("user"));
//     } catch {
//         return null;
//     }
// };

// // Token may be inside "user" or saved on its own as "token"
// const getToken = () =>
//     getStoredUser()?.token || localStorage.getItem("token") || null;

// const getLoginStatus = () =>
//     localStorage.getItem("isLoggedIn") === "true" ||
//     !!localStorage.getItem("user") ||
//     !!localStorage.getItem("token");

// const clearAuth = () => {
//     localStorage.removeItem("isLoggedIn");
//     localStorage.removeItem("user");
//     localStorage.removeItem("token");
// };

// const Buy = () => {
//     const { courseId } = useParams();
//     const navigate = useNavigate();

//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     // Not logged in → go to login (inside useEffect, not during render)
//     useEffect(() => {
//         if (!getLoginStatus()) {
//             toast.error("Please log in to buy a course");
//             navigate("/login");
//         }
//     }, [navigate]);

//     // Buy only when the button is clicked
//     const handlePurchase = async () => {
//         const token = getToken();

//         try {
//             setLoading(true);
//             setError("");

//             const response = await axios.post(
//                 `${API_BASE}/course/buy/${courseId}`,
//                 {},
//                 {
//                     headers: token ? { Authorization: `Bearer ${token}` } : {},
//                     withCredentials: true,
//                 }
//             );

//             console.log(response.data);
//             toast.success(response.data?.message || "Course purchased successfully");
//             navigate("/purchases");
//         } catch (err) {
//             console.error("Error buying course:", err);
//             const status = err.response?.status;

//             if (status === 401 || status === 403) {
//                 clearAuth();
//                 window.dispatchEvent(new Event("authChanged"));
//                 toast.error("Session expired. Please log in again.");
//                 navigate("/login");
//                 return;
//             }

//             if (status === 400) {
//                 toast("You have already purchased this course");
//                 navigate("/purchases");
//                 return;
//             }

//             const message =
//                 err.response?.data?.errors ||
//                 err.response?.data?.message ||
//                 "Purchase failed. Please try again.";

//             setError(message);
//             toast.error(message);
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="flex h-screen flex-col items-center justify-center gap-4 px-5">
//             <button
//                 type="button"
//                 className="rounded-md bg-blue-500 px-6 py-2 text-white duration-300 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
//                 onClick={handlePurchase}
//                 disabled={loading}
//             >
//                 {loading ? "Processing..." : "Buy now"}
//             </button>

//             {error && (
//                 <p className="text-sm font-semibold text-red-500" role="alert">
//                     {error}
//                 </p>
//             )}

//             <Link to="/courses" className="text-sm text-gray-500 hover:underline">
//                 ← Back to courses
//             </Link>
//         </div>
//     );
// };

// export default Buy;



// import axios from "axios";
// import React, { useEffect, useState } from "react";
// import toast from "react-hot-toast";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";

// const API_BASE = "http://localhost:3000/api/v1";

// // ---------- auth helpers ----------
// const getStoredUser = () => {
//     try {
//         return JSON.parse(localStorage.getItem("user"));
//     } catch {
//         return null;
//     }
// };

// const getToken = () =>
//     getStoredUser()?.token || localStorage.getItem("token") || null;

// const getLoginStatus = () =>
//     localStorage.getItem("isLoggedIn") === "true" ||
//     !!localStorage.getItem("user") ||
//     !!localStorage.getItem("token");

// const clearAuth = () => {
//     localStorage.removeItem("isLoggedIn");
//     localStorage.removeItem("user");
//     localStorage.removeItem("token");
// };

// const authConfig = () => {
//     const token = getToken();
//     return {
//         headers: token ? { Authorization: `Bearer ${token}` } : {},
//         withCredentials: true,
//     };
// };

// const cardStyle = {
//     style: {
//         base: {
//             fontSize: "16px",
//             color: "#424770",
//             "::placeholder": { color: "#aab7c4" },
//         },
//         invalid: { color: "#9e2146" },
//     },
// };

// const Buy = () => {
//     const { courseId } = useParams();
//     const navigate = useNavigate();
//     const stripe = useStripe();
//     const elements = useElements();

//     // "start" = only the Buy now button, "payment" = card form
//     const [step, setStep] = useState("start");
//     const [course, setCourse] = useState(null);
//     const [clientSecret, setClientSecret] = useState("");
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");
//     const [cardError, setCardError] = useState("");

//     // Not logged in → login page
//     useEffect(() => {
//         if (!getLoginStatus()) {
//             toast.error("Please log in to buy a course");
//             navigate("/login");
//         }
//     }, [navigate]);

//     const handleAuthError = () => {
//         clearAuth();
//         window.dispatchEvent(new Event("authChanged"));
//         toast.error("Session expired. Please log in again.");
//         navigate("/login");
//     };

//     // STEP 1: "Buy now" → ask backend for course + Stripe clientSecret
//     const handleBuyNow = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const { data } = await axios.post(
//                 `${API_BASE}/course/buy/${courseId}`,
//                 {},
//                 authConfig()
//             );

//             if (!data?.clientSecret) {
//                 throw new Error("Payment could not be started. Please try again.");
//             }

//             setCourse(data.course);
//             setClientSecret(data.clientSecret);
//             setStep("payment"); // show the card details form
//         } catch (err) {
//             console.error("Error starting purchase:", err);
//             const status = err.response?.status;

//             if (status === 401 || status === 403) return handleAuthError();

//             if (status === 400) {
//                 toast("You have already purchased this course");
//                 navigate("/purchases");
//                 return;
//             }

//             const message =
//                 err.response?.data?.errors ||
//                 err.response?.data?.message ||
//                 err.message ||
//                 "Something went wrong. Please try again.";
//             setError(message);
//             toast.error(message);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // STEP 2: "Pay" → confirm card with Stripe, save order, redirect
//     const handlePay = async (event) => {
//         event.preventDefault();
//         if (!stripe || !elements || !clientSecret) return;

//         const card = elements.getElement(CardElement);
//         if (!card) return;

//         setLoading(true);
//         setCardError("");

//         const user = getStoredUser()?.user;

//         try {
//             const { paymentIntent, error: confirmError } =
//                 await stripe.confirmCardPayment(clientSecret, {
//                     payment_method: {
//                         card,
//                         billing_details: {
//                             name: user?.firstName,
//                             email: user?.email,
//                         },
//                     },
//                 });

//             if (confirmError) {
//                 setCardError(confirmError.message);
//                 return;
//             }

//             if (paymentIntent?.status !== "succeeded") {
//                 setCardError(`Payment status: ${paymentIntent?.status}`);
//                 return;
//             }

//             // Payment done → save the order in our DB
//             const paymentInfo = {
//                 email: user?.email,
//                 userId: user?._id,
//                 courseId,
//                 paymentId: paymentIntent.id,
//                 amount: paymentIntent.amount,
//                 status: paymentIntent.status,
//             };

//             try {
//                 await axios.post(`${API_BASE}/order`, paymentInfo, authConfig());
//                 toast.success("Payment successful! Course added to your purchases.");
//             } catch (orderErr) {
//                 // Card was charged but order save failed — keep the payment id
//                 console.error("Order save failed:", orderErr);
//                 toast.error(
//                     `Payment went through (ID: ${paymentIntent.id}) but saving the order failed. Please contact support.`
//                 );
//             }

//             navigate("/purchases", { replace: true });
//         } catch (err) {
//             console.error("Payment error:", err);
//             setCardError("Payment failed. Please try again.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     // ---------- UI ----------
//     if (step === "start") {
//         return (
//             <div className="flex h-screen flex-col items-center justify-center gap-4 px-5">
//                 <button
//                     type="button"
//                     onClick={handleBuyNow}
//                     disabled={loading}
//                     className="rounded-md bg-blue-500 px-6 py-2 text-white duration-300 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                     {loading ? "Please wait..." : "Buy now"}
//                 </button>

//                 {error && (
//                     <p className="text-sm font-semibold text-red-500" role="alert">
//                         {error}
//                     </p>
//                 )}

//                 <Link to="/courses" className="text-sm text-gray-500 hover:underline">
//                     ← Back to courses
//                 </Link>
//             </div>
//         );
//     }

//     return (
//         <div className="container mx-auto my-20 flex flex-col gap-10 px-5 sm:flex-row">
//             {/* Order details */}
//             <div className="w-full md:w-1/2">
//                 <h1 className="text-xl font-semibold underline">Order Details</h1>
//                 <div className="mt-4 flex items-center space-x-2">
//                     <h2 className="text-sm text-gray-600">Course name</h2>
//                     <p className="font-bold text-red-500">{course?.title}</p>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                     <h2 className="text-sm text-gray-600">Total Price</h2>
//                     <p className="font-bold text-red-500">${course?.price}</p>
//                 </div>
//             </div>

//             {/* Card form */}
//             <div className="flex w-full items-center justify-center md:w-1/2">
//                 <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-md">
//                     <h2 className="mb-4 text-lg font-semibold">Process your Payment!</h2>

//                     <form onSubmit={handlePay}>
//                         <label className="mb-2 block text-sm text-gray-700">
//                             Credit/Debit Card
//                         </label>
//                         <div className="rounded-md border p-3">
//                             <CardElement options={cardStyle} />
//                         </div>

//                         {cardError && (
//                             <p className="mt-2 text-xs font-semibold text-red-500" role="alert">
//                                 {cardError}
//                             </p>
//                         )}

//                         <button
//                             type="submit"
//                             disabled={!stripe || loading}
//                             className="mt-6 w-full rounded-md bg-indigo-500 py-2 text-white transition duration-200 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {loading ? "Processing..." : `Pay $${course?.price ?? ""}`}
//                         </button>
//                     </form>

//                     <button
//                         type="button"
//                         disabled={loading}
//                         onClick={() => {
//                             setStep("start");
//                             setCardError("");
//                         }}
//                         className="mt-3 w-full rounded-md border border-gray-300 py-2 text-gray-600 transition duration-200 hover:bg-gray-100"
//                     >
//                         Cancel
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default Buy;


import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import {
    Elements,
    PaymentElement,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js";

const API_BASE = "http://localhost:3000/api/v1";

// --------------------------------------------------
// Stripe configuration
// --------------------------------------------------

const STRIPE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

const stripePromise = STRIPE_KEY
    ? loadStripe(STRIPE_KEY)
    : null;

// --------------------------------------------------
// Authentication helpers
// --------------------------------------------------

const getStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem("user"));
    } catch {
        return null;
    }
};

const getUserProfile = () => {
    const storedUser = getStoredUser();

    // Supports both:
    // { user: {...}, token: "..." }
    // and directly stored user objects
    return storedUser?.user || storedUser;
};

const getToken = () => {
    const storedUser = getStoredUser();

    return (
        storedUser?.token ||
        localStorage.getItem("token") ||
        null
    );
};

const clearAuth = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
};

const authConfig = () => {
    const token = getToken();

    return {
        headers: token
            ? {
                Authorization: `Bearer ${token}`,
            }
            : {},
        withCredentials: true,
    };
};

// --------------------------------------------------
// Stripe appearance
// --------------------------------------------------

const appearance = {
    theme: "stripe",
    variables: {
        colorPrimary: "#635bff",
        colorBackground: "#ffffff",
        colorText: "#30313d",
        colorDanger: "#df1b41",
        fontFamily: "Inter, system-ui, sans-serif",
        borderRadius: "8px",
        spacingUnit: "4px",
    },
};

// --------------------------------------------------
// Price formatter
// --------------------------------------------------

const formatPrice = (price) => {
    if (price === undefined || price === null) {
        return "$0.00";
    }

    return `$${Number(price).toFixed(2)}`;
};

// --------------------------------------------------
// Error message helper
// --------------------------------------------------

const getErrorMessage = (error) => {
    const responseData = error?.response?.data;

    if (typeof responseData?.message === "string") {
        return responseData.message;
    }

    if (typeof responseData?.errors === "string") {
        return responseData.errors;
    }

    return error?.message || "Something went wrong.";
};

// ==================================================
// Stripe Checkout Form
// ==================================================

function CheckoutForm({ course, courseId }) {
    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [ready, setReady] = useState(false);
    const [cardError, setCardError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!stripe || !elements) {
            setCardError("Stripe is not ready. Please try again.");
            return;
        }

        if (loading) {
            return;
        }

        setLoading(true);
        setCardError("");

        const user = getUserProfile();

        try {
            // Validate payment form
            const { error: submitError } =
                await elements.submit();

            if (submitError) {
                setCardError(submitError.message);
                return;
            }

            // Confirm Stripe PaymentIntent
            const { error, paymentIntent } =
                await stripe.confirmPayment({
                    elements,
                    confirmParams: {
                        return_url: `${window.location.origin}/purchases`,

                        payment_method_data: {
                            billing_details: {
                                name: [
                                    user?.firstName,
                                    user?.lastName,
                                ]
                                    .filter(Boolean)
                                    .join(" "),
                                email: user?.email,
                            },
                        },
                    },
                    redirect: "if_required",
                });

            if (error) {
                setCardError(
                    error.message ||
                    "Payment failed. Please try again."
                );
                return;
            }

            // Payment must be successful
            if (paymentIntent?.status !== "succeeded") {
                setCardError(
                    `Payment status: ${paymentIntent?.status || "unknown"
                    }`
                );
                return;
            }

            // Save order in backend
            // IMPORTANT: Backend must verify this PaymentIntent
            // using Stripe's server-side API.
            const paymentInfo = {
                courseId,
                paymentIntentId: paymentIntent.id,
            };

            try {
                await axios.post(
                    `${API_BASE}/order`,
                    paymentInfo,
                    authConfig()
                );

                toast.success("Payment successful!");
                navigate("/purchases", {
                    replace: true,
                });
            } catch (orderError) {
                console.error(
                    "Order saving error:",
                    orderError
                );

                toast.error(
                    "Payment succeeded, but order confirmation failed. Please contact support."
                );

                setCardError(
                    "Your payment was successful, but your order could not be saved. Please contact support."
                );
            }
        } catch (error) {
            console.error("Stripe payment error:", error);

            setCardError(
                getErrorMessage(error) ||
                "Payment failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            <PaymentElement
                onReady={() => setReady(true)}
                options={{
                    layout: "tabs",
                }}
            />

            {cardError && (
                <div
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                    role="alert"
                >
                    {cardError}
                </div>
            )}

            <button
                type="submit"
                disabled={!stripe || !elements || !ready || loading}
                className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading
                    ? "Processing payment..."
                    : `Pay ${formatPrice(course.price)}`}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                <svg
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                        clipRule="evenodd"
                    />
                </svg>

                Secure payment powered by Stripe
            </div>
        </form>
    );
}

// ==================================================
// Buy Course Page
// ==================================================

function Buy() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [clientSecret, setClientSecret] = useState("");
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState("");

    // --------------------------------------------------
    // Authentication error
    // --------------------------------------------------

    const handleAuthError = () => {
        clearAuth();

        window.dispatchEvent(
            new Event("authChanged")
        );

        toast.error("Please log in again.");

        navigate("/login", {
            replace: true,
        });
    };

    // --------------------------------------------------
    // Fetch course and PaymentIntent
    // --------------------------------------------------

    useEffect(() => {
        let cancelled = false;

        const fetchBuyCourseData = async () => {
            if (!getToken()) {
                toast.error(
                    "Please log in to buy this course."
                );

                navigate("/login", {
                    replace: true,
                });

                return;
            }

            if (!STRIPE_KEY) {
                setError(
                    "Stripe publishable key is missing. Please configure your frontend .env file."
                );
                setPageLoading(false);
                return;
            }

            try {
                setPageLoading(true);
                setError("");

                const response = await axios.post(
                    `${API_BASE}/course/buy/${courseId}`,
                    {},
                    authConfig()
                );

                if (cancelled) {
                    return;
                }

                const data = response.data;

                if (!data?.clientSecret) {
                    setError(
                        "Payment could not be initialized. Please try again."
                    );
                    return;
                }

                setCourse(data.course || {});
                setClientSecret(data.clientSecret);
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Course purchase error:",
                    error
                );

                const status = error.response?.status;

                if (status === 401 || status === 403) {
                    handleAuthError();
                    return;
                }

                if (status === 400) {
                    setError(
                        error.response?.data?.message ||
                        "You may have already purchased this course."
                    );
                    return;
                }

                setError(getErrorMessage(error));
            } finally {
                if (!cancelled) {
                    setPageLoading(false);
                }
            }
        };

        fetchBuyCourseData();

        return () => {
            cancelled = true;
        };
    }, [courseId, navigate]);

    // --------------------------------------------------
    // Loading screen
    // --------------------------------------------------

    if (pageLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100">
                <div className="flex items-center gap-3 text-gray-500">
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600" />

                    <span>
                        Loading course and payment details...
                    </span>
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // Error screen
    // --------------------------------------------------

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl text-red-600">
                        !
                    </div>

                    <h2 className="text-xl font-bold text-gray-900">
                        Payment unavailable
                    </h2>

                    <p className="mt-3 text-sm text-red-600">
                        {error}
                    </p>

                    <Link
                        to="/courses"
                        className="mt-6 block rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700"
                    >
                        Back to Courses
                    </Link>

                    <Link
                        to="/purchases"
                        className="mt-3 block text-sm text-gray-500 hover:text-indigo-600"
                    >
                        View My Purchases
                    </Link>
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // Missing Stripe configuration
    // --------------------------------------------------

    if (!stripePromise || !clientSecret) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-100 px-5">
                <div className="rounded-xl bg-white p-8 text-center shadow-md">
                    <h2 className="text-lg font-semibold text-red-600">
                        Stripe configuration error
                    </h2>

                    <p className="mt-3 text-sm text-gray-500">
                        Please check your Stripe environment variables.
                    </p>
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // Checkout page
    // --------------------------------------------------

    return (
        <div className="min-h-screen bg-slate-100 px-4 py-12 sm:py-20">
            <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-5">

                {/* Order Summary */}

                <div className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2">
                    <Link
                        to="/courses"
                        className="text-sm text-gray-500 transition hover:text-indigo-600"
                    >
                        ← Back to Courses
                    </Link>

                    <h1 className="mt-5 text-xl font-bold text-gray-900">
                        Order Summary
                    </h1>

                    {course?.image?.url && (
                        <img
                            src={course.image.url}
                            alt={course.title || "Course"}
                            className="mt-5 h-44 w-full rounded-xl object-cover"
                        />
                    )}

                    <div className="mt-5">
                        <h2 className="text-base font-semibold text-gray-800">
                            {course?.title || "Course"}
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            {course?.description}
                        </p>
                    </div>

                    <div className="mt-6 border-t border-gray-200 pt-5">
                        <div className="flex justify-between text-sm text-gray-500">
                            <span>Subtotal</span>

                            <span>
                                {formatPrice(course?.price)}
                            </span>
                        </div>

                        <div className="mt-3 flex justify-between text-sm text-gray-500">
                            <span>Tax</span>

                            <span>Included</span>
                        </div>

                        <div className="mt-4 flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
                            <span>Total</span>

                            <span>
                                {formatPrice(course?.price)}
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 rounded-lg bg-indigo-50 p-4">
                        <p className="text-sm font-medium text-indigo-700">
                            What you get
                        </p>

                        <ul className="mt-2 space-y-2 text-sm text-indigo-600">
                            <li>✓ Lifetime course access</li>
                            <li>✓ Learn at your own pace</li>
                            <li>✓ Secure online payment</li>
                        </ul>
                    </div>
                </div>

                {/* Payment Details */}

                <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8 md:col-span-3">
                    <h2 className="mb-2 text-xl font-bold text-gray-900">
                        Payment Details
                    </h2>

                    <p className="mb-6 text-sm text-gray-500">
                        Enter your payment information below.
                    </p>

                    <Elements
                        stripe={stripePromise}
                        options={{
                            clientSecret,
                            appearance,
                        }}
                    >
                        <CheckoutForm
                            course={course || {}}
                            courseId={courseId}
                        />
                    </Elements>
                </div>
            </div>
        </div>
    );
}

export default Buy;



