// TestSubmittedSuccessfully.jsx
import React from 'react';

function TestSubmittedSuccessfully({ onReturnToDashboard }) {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4 font-inter">
      <div className="bg-white shadow-lg rounded-lg p-8 md:p-12 max-w-2xl w-full text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Test Submitted Successfully</h2>
        <p className="text-gray-600 text-lg mb-8 leading-relaxed">
          Your test has been successfully submitted. You will receive an email notification with
          further instructions and details about the next steps in the process. Please check your
          inbox for updates.
        </p>
        <button
          onClick={onReturnToDashboard}
          className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition duration-300 ease-in-out shadow-md"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}

export default TestSubmittedSuccessfully;