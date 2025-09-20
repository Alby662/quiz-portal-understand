// Profile.jsx
import React, { useState } from 'react';

// This component displays and allows editing of a candidate's personal
// and other information on a dedicated Profile page.
function Profile() {
  // State variables for personal information
  const [fullName, setFullName] = useState('Sophia Clark');
  const [email, setEmail] = useState('sophia.clark@email.com');
  const [phoneNumber, setPhoneNumber] = useState('123-456-7890');
  const [address, setAddress] = useState('123 Main St');
  const [city, setCity] = useState('Anytown');
  const [state, setState] = useState('CA');
  const [zipCode, setZipCode] = useState('90210');

  // State variables for other information
  const [highestEducation, setHighestEducation] = useState('Master of Science');
  const [fieldOfStudy, setFieldOfStudy] = useState('Computer Science');
  const [yearsOfExperience, setYearsOfExperience] = useState('5');

  // Handle input changes for all fields
  const handleInputChange = (e, setter) => {
    setter(e.target.value);
  };

  // Handle saving all changes made on the profile page
  const handleSaveChanges = () => {
    console.log('Profile Changes Saved:', {
      fullName, email, phoneNumber, address, city, state, zipCode,
      highestEducation, fieldOfStudy, yearsOfExperience
    });
    // In a real application, you would send this data to a backend API
    alert('Profile changes saved successfully!'); // Using alert for demo, use a custom modal in production
  };

  return (
    <div className="flex-1 p-4 md:p-8 bg-gray-100 min-h-screen font-inter">
      {/* Page Header */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Profile</h2>
      </div>

      {/* Main Profile Content Card */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        {/* Profile Header (Photo and Name/Email) */}
        <div className="flex items-center mb-6">
          <img
            src="https://placehold.co/80x80/E0E7FF/4F46E5?text=SC" // Placeholder image for Sophia Clark
            alt="Profile"
            className="w-20 h-20 rounded-full mr-4 object-cover border-2 border-blue-200"
          />
          <div>
            <p className="text-xl font-semibold text-gray-800">Sophia Clark</p>
            <p className="text-gray-600">sophia.clark@email.com</p>
          </div>
        </div>

        {/* Personal Information Section */}
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              id="fullName"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={fullName}
              onChange={(e) => handleInputChange(e, setFullName)}
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={email}
              onChange={(e) => handleInputChange(e, setEmail)}
            />
          </div>
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              id="phoneNumber"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={phoneNumber}
              onChange={(e) => handleInputChange(e, setPhoneNumber)}
            />
          </div>
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              id="address"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={address}
              onChange={(e) => handleInputChange(e, setAddress)}
            />
          </div>
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input
              type="text"
              id="city"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={city}
              onChange={(e) => handleInputChange(e, setCity)}
            />
          </div>
          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input
              type="text"
              id="state"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={state}
              onChange={(e) => handleInputChange(e, setState)}
            />
          </div>
          <div>
            <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
            <input
              type="text"
              id="zipCode"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={zipCode}
              onChange={(e) => handleInputChange(e, setZipCode)}
            />
          </div>
        </div>

        {/* Other Information Section */}
        <h3 className="text-xl font-semibold text-gray-800 mb-4 mt-8">Other Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="highestEducation" className="block text-sm font-medium text-gray-700 mb-1">Highest Education</label>
            <input
              type="text"
              id="highestEducation"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={highestEducation}
              onChange={(e) => handleInputChange(e, setHighestEducation)}
            />
          </div>
          <div>
            <label htmlFor="fieldOfStudy" className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
            <input
              type="text"
              id="fieldOfStudy"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={fieldOfStudy}
              onChange={(e) => handleInputChange(e, setFieldOfStudy)}
            />
          </div>
          <div>
            <label htmlFor="yearsOfExperience" className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
            <input
              type="text"
              id="yearsOfExperience"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={yearsOfExperience}
              onChange={(e) => handleInputChange(e, setYearsOfExperience)}
            />
          </div>
        </div>

        {/* Save Changes Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSaveChanges}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition duration-300 ease-in-out shadow-md"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;