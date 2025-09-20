import React from "react";
import Navbar from '../layouts/Navbar'

import HeroImage from "../assets/hero.svg"; // AI-powered quiz portal illustration

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col">
  <Navbar/>

  <div className="flex-1 flex items-center justify-between px-8 md:px-16 bg-gradient-to-b from-white to-blue-100 overflow-hidden">
    {/* Left Text Section */}
    <div className="w-full md:w-1/2 space-y-6">
      <h1 className="text-4xl md:text-5xl font-bold leading-tight">
        Find Your <span className="text-blue-600">Dream Job</span><br />
        With Your Interest<br />
        And Skills
      </h1>

      <p className="text-gray-600">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam
        quis nostrud exercitation.
      </p>

      <button className="bg-blue-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-blue-700 transition">
        Get Started
      </button>
    </div>

    {/* Right Image with Rings */}
    <div className="relative hidden md:flex items-center justify-center w-1/2">
      <div className="absolute rounded-full border-2 border-blue-200 w-[400px] h-[400px] animate-pulse"></div>
      <div className="absolute rounded-full border-2 border-blue-100 w-[500px] h-[500px]"></div>
      <div className="absolute rounded-full border-2 border-blue-50 w-[600px] h-[600px]"></div>

      <img
        src={HeroImage}
        alt="Working on computer"
        className="relative z-10 h-[400px] w-[90%] max-w-[400px]"
      />
    </div>
  </div>
</div>

  );
};

export default Home;