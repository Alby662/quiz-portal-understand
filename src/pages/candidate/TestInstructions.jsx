import React from "react";

export default function TestInstructions() {
  const handleStartTest = () => {
    alert("Test Started!");
    // You can add navigation logic here, e.g., navigate("/test");
  };

  return (
    <div className="font-inter bg-white shadow rounded-lg p-6 max-w-4xl mx-auto mt-6">
      {/* Header */}
      <h1 className="text-2xl font-semibold mb-6">Test Instructions</h1>

      {/* General Guidelines */}
      <section className="mb-6">
        <h2 className="font-bold text-xl mb-2">General Guidelines</h2>
        <p className="text-gray-700 leading-relaxed">
          This test is designed to assess your knowledge in the specified subject
          area. Please read the instructions carefully before proceeding. The test
          duration is <span className="font-medium">60 minutes</span>. Ensure you
          have a stable internet connection and a quiet environment. Any form of
          cheating or plagiarism will result in{" "}
          <span className="font-medium">immediate disqualification</span>. For any
          technical issues, contact support at{" "}
          <a
            href="mailto:support@quizmaster.com"
            className="text-blue-600 underline"
          >
            support@quizmaster.com
          </a>
          .
        </p>
      </section>

      {/* Test Format */}
      <section className="mb-6">
        <h2 className="font-bold text-xl mb-2">Test Format</h2>
        <p className="text-gray-700 leading-relaxed">
          The test consists of{" "}
          <span className="font-medium">50 multiple-choice questions</span>. Each
          question has four options, out of which only one is correct. There is no
          negative marking for incorrect answers. You can navigate between
          questions and review your answers before submitting. Once submitted, you
          cannot make any changes.
        </p>
      </section>

      {/* AI-Enabled Security */}
      <section className="mb-8">
        <h2 className="font-bold text-xl mb-2">AI-Enabled Security</h2>
        <p className="text-gray-700 leading-relaxed">
          This test is monitored using AI-enabled security features to ensure
          fairness and integrity. The system will detect any suspicious activity,
          such as switching tabs, using external devices, or attempting to access
          unauthorized resources. Any violation of the rules will be recorded and
          may lead to disqualification.
        </p>
      </section>

      {/* Start Test Button */}
      <div className="flex justify-center">
        <button
          onClick={handleStartTest}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
        >
          Start Test
        </button>
      </div>
    </div>
  );
}