// Settings.jsx
import React, { useState } from 'react';

// This component provides a fully responsive settings page for user profile,
// notifications, security, and preferences.
function Settings() {
  // State variables to manage form inputs and toggle switches
  const [fullName, setFullName] = useState('John Doe');
  const [email, setEmail] = useState('john.doe@example.com');
  const [phoneNumber, setPhoneNumber] = useState('123-456-7890');
  const [timeZone, setTimeZone] = useState('GMT+5:30 (India Standard Time)');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [language, setLanguage] = useState('English');
  const [theme, setTheme] = useState('Light');

  // Handle input changes
  const handleInputChange = (e, setter) => {
    setter(e.target.value);
  };

  // Handle toggle changes
  const handleToggleChange = (setter) => {
    setter(prev => !prev);
  };

  // Handle Update Profile button click
  const handleUpdateProfile = () => {
    console.log('Profile Updated:', { fullName, email, phoneNumber, timeZone });
    // In a real application, you would send this data to a backend API
    alert('Profile updated successfully!'); // Using alert for demo, use a custom modal in production
  };

  // Handle Save Changes button click
  const handleSaveChanges = () => {
    console.log('Settings Saved:', {
      emailNotifications,
      pushNotifications,
      twoFactorAuth,
      language,
      theme,
    });
    // In a real application, you would send this data to a backend API
    alert('Changes saved successfully!'); // Using alert for demo, use a custom modal in production
  };

  return (
    <div className="flex-1 p-4 md:p-8 bg-gray-100 min-h-screen font-inter">
      {/* Settings Header */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Settings</h2>
      </div>

      {/* Profile Section */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Profile</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              id="fullName"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={fullName}
              onChange={(e) => handleInputChange(e, setFullName)}
            />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={email}
              onChange={(e) => handleInputChange(e, setEmail)}
            />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              id="phoneNumber"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={phoneNumber}
              onChange={(e) => handleInputChange(e, setPhoneNumber)}
            />
          </div>
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="timeZone" className="block text-sm font-medium text-gray-700 mb-1">Time Zone</label>
            <input
              type="text"
              id="timeZone"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={timeZone}
              onChange={(e) => handleInputChange(e, setTimeZone)}
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleUpdateProfile}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition duration-300 ease-in-out shadow-md"
          >
            Update Profile
          </button>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Notifications</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-900">Email Notifications</p>
              <p className="text-sm text-gray-500">Receive email notifications for new assessments, updates, and important announcements.</p>
            </div>
            {/* Toggle Switch */}
            <label htmlFor="emailNotificationsToggle" className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                id="emailNotificationsToggle"
                className="sr-only peer"
                checked={emailNotifications}
                onChange={() => handleToggleChange(setEmailNotifications)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-900">Push Notifications</p>
              <p className="text-sm text-gray-500">Receive push notifications on your mobile device for assessment reminders and urgent alerts.</p>
            </div>
            {/* Toggle Switch */}
            <label htmlFor="pushNotificationsToggle" className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                id="pushNotificationsToggle"
                className="sr-only peer"
                checked={pushNotifications}
                onChange={() => handleToggleChange(setPushNotifications)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Security</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-lg font-medium text-gray-900">Change Password</p>
            <button className="text-blue-600 hover:text-blue-800 font-medium py-1 px-3 rounded-md border border-blue-600 hover:border-blue-800 transition duration-300">
              Change
            </button>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-lg font-medium text-gray-900">Two-Factor Authentication</p>
            {/* Toggle Switch */}
            <label htmlFor="twoFactorAuthToggle" className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                id="twoFactorAuthToggle"
                className="sr-only peer"
                checked={twoFactorAuth}
                onChange={() => handleToggleChange(setTwoFactorAuth)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-lg font-medium text-gray-900">Language</p>
            <span className="text-gray-600">English</span> {/* This would ideally be a dropdown */}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-lg font-medium text-gray-900">Theme</p>
            <span className="text-gray-600">Light</span> {/* This would ideally be a toggle/dropdown */}
          </div>
        </div>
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

export default Settings;