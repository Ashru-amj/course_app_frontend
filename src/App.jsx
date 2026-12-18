
// import { Route, Routes } from 'react-router-dom'
// import './App.css'
// import Home from './components/Home'
// import Login from './components/Login'
// import Signup from './components/Signup'
// import { Toaster } from 'react-hot-toast';
// import Courses from './components/Courses'
// import Buy from './components/Buy'
// import Purchases from './components/Purchases'
// import Settings from './components/Settings'

// function App() {


//   return (
//     <div>
//       <Routes>
//         <Route path="/" element={<Home />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/signup" element={<Signup />} />

//         {/* Other Routes */}
//         <Route path="/courses" element={<Courses />} />
//         <Route path="/buy/:courseId" element={<Buy />} />
//         <Route path="/purchases" element={<Purchases />} />
//         <Route path="/settings" element={<Settings />} />
//       </Routes>
//       <Toaster />
//     </div>
//   )
// }

// export default App


import { Route, Routes, Navigate } from "react-router-dom";
import "./App.css";
import Home from "./components/Home";
import Login from "./components/Login";
import Signup from "./components/Signup";
import { Toaster } from "react-hot-toast";
import Courses from "./components/Courses";
import Buy from "./components/Buy";
import Purchases from "./components/Purchases";
import Settings from "./components/Settings";

import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import AdminSignUp from "./admin/AdminSignUp";
import Adminlogin from "./admin/Adminlogin";
import CourseCreate from "./admin/CourseCreate";
import UpdateCourse from "./admin/UpdateCourse";
import OurCourses from "./admin/OurCourses";
import Dashboard from "./admin/Dashboard";
import AboutUs from "./components/AboutUs";
import Contact from "./components/Contact";




// Create the Stripe object once, outside the component,
// so it isn't recreated on every render
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function App() {
  const admin = JSON.parse(localStorage.getItem("admin"));
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Other Routes */}
        <Route path="/courses" element={<Courses />} />
        <Route
          path="/buy/:courseId"
          element={
            <Elements stripe={stripePromise}>
              <Buy />
            </Elements>
          }
        />
        <Route path="/purchases" element={<Purchases />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />



        {/* Admin Routes */}
        <Route path="/admin/signup" element={<AdminSignUp />} />
        <Route path="/admin/login" element={<Adminlogin />} />
        <Route
          path="/admin/dashboard"
          element={admin ? <Dashboard /> : <Navigate to={"/admin/login"} />}
        />
        {/* <Route path="/admin/dashboard" element={<Dashboard />} /> */}
        <Route path="/admin/create-course" element={<CourseCreate />} />
        <Route path="/admin/update-course/:id" element={<UpdateCourse />} />
        <Route path="/admin/our-courses" element={<OurCourses />} />

      </Routes>
      <Toaster />
    </div>
  );
}

export default App;