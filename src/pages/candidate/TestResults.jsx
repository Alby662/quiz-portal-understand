// TestResults.jsx
import React from 'react';

// This component displays the overall test results, including performance summary, metrics, and feedback.
function TestResults() {
  // Dummy data for the test results. In a real application, this data would come from props or an API call.
  const testData = {
    testName: "Advanced Math",
    score: 85,
    timeTaken: "45 min",
    accuracy: 92,
    scoreDistribution: {
      q1: 85,
      q2: 70,
      q3: 90,
      q4: 80,
      lastTestImprovement: 5
    },
    progressOverTime: {
      test1: 75,
      test2: 80,
      test3: 78,
      test4: 85,
      lastTestImprovement: 10
    },
    feedback: "Overall, you performed exceptionally well in the 'Advanced Math' test. Your accuracy was high, and you managed your time effectively. Focus on improving your performance in the areas of calculus and differential equations. Consider reviewing the relevant chapters and practicing more problems in these areas. Keep up the great work!"
  };

  /**
   * Calculates and returns statistics for a given set of data.
   * This is a placeholder function to demonstrate a 'stats function block'.
   * In a real application, this might involve more complex calculations
   * like average, standard deviation, percentiles, etc.
   *
   * @param {object} data - The data object to calculate statistics from.
   * @returns {object} An object containing calculated statistics.
   */
  const calculateTestStats = (data) => {
    // Example: Calculate average score if multiple scores were provided
    // For simplicity, we are just returning some dummy stats based on the input data structure.
    const averageScore = data.score || 0;
    const maxAccuracy = data.accuracy || 0;

    return {
      averageScore,
      maxAccuracy,
      totalQuestionsAnswered: 4 // This would be dynamic based on actual questions
    };
  };

  // Calling the stats function with our dummy test data.
  const stats = calculateTestStats(testData);
  console.log("Calculated Test Stats:", stats); // Log to console for demonstration

  // Helper function to render line chart points (simplified for demonstration)
  // This would typically be handled by a charting library.
  const getLineChartPoints = (data) => {
    // Normalize data points to fit a 100x50 SVG viewbox
    const points = Object.values(data).map((value, index) => {
      const x = (index / (Object.keys(data).length - 1)) * 100; // Scale x to 0-100
      const y = 50 - (value / 100) * 50; // Scale y to 0-50 (inverted for SVG coords)
      return `${x},${y}`;
    }).join(' ');
    return points;
  };

  return (
    <div className="flex-1 p-4 md:p-8 bg-gray-100 min-h-screen font-inter">
      {/* Test Results Header */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Test Results</h2>
        <p className="text-gray-600 text-sm">Your performance summary for the '{testData.testName}' test.</p>
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Score Card */}
        <div className="bg-white shadow-lg rounded-lg p-6 flex flex-col items-start">
          <span className="text-gray-500 text-sm mb-1">Score</span>
          <span className="text-4xl font-bold text-gray-800">{testData.score}/100</span>
        </div>

        {/* Time Taken Card */}
        <div className="bg-white shadow-lg rounded-lg p-6 flex flex-col items-start">
          <span className="text-gray-500 text-sm mb-1">Time Taken</span>
          <span className="text-4xl font-bold text-gray-800">{testData.timeTaken}</span>
        </div>

        {/* Accuracy Card */}
        <div className="bg-white shadow-lg rounded-lg p-6 flex flex-col items-start">
          <span className="text-gray-500 text-sm mb-1">Accuracy</span>
          <span className="text-4xl font-bold text-gray-800">{testData.accuracy}%</span>
        </div>
      </div>

      {/* Performance Metrics Section */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Score Distribution */}
          <div className="flex flex-col">
            <h4 className="text-lg font-medium text-gray-700 mb-2">Score Distribution</h4>
            <p className="text-gray-500 text-sm mb-4">Last Test <span className="text-green-600 font-semibold">+{testData.scoreDistribution.lastTestImprovement}%</span></p>
            {/* Simple Bar Chart Placeholder */}
            <div className="flex items-end justify-around h-32 bg-gray-50 rounded-lg p-2">
              <div className="flex flex-col items-center">
                <div className="w-6 bg-blue-500 rounded-t-sm" style={{ height: `${testData.scoreDistribution.q1 / 100 * 80 + 20}%` }}></div> {/* Scale height */}
                <span className="text-xs text-gray-600 mt-1">Q1</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 bg-blue-500 rounded-t-sm" style={{ height: `${testData.scoreDistribution.q2 / 100 * 80 + 20}%` }}></div>
                <span className="text-xs text-gray-600 mt-1">Q2</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 bg-blue-500 rounded-t-sm" style={{ height: `${testData.scoreDistribution.q3 / 100 * 80 + 20}%` }}></div>
                <span className="text-xs text-gray-600 mt-1">Q3</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-6 bg-blue-500 rounded-t-sm" style={{ height: `${testData.scoreDistribution.q4 / 100 * 80 + 20}%` }}></div>
                <span className="text-xs text-gray-600 mt-1">Q4</span>
              </div>
            </div>
          </div>

          {/* Progress Over Time */}
          <div className="flex flex-col">
            <h4 className="text-lg font-medium text-gray-700 mb-2">Progress Over Time</h4>
            <p className="text-gray-500 text-sm mb-4">Last Test <span className="text-green-600 font-semibold">+{testData.progressOverTime.lastTestImprovement}%</span></p>
            {/* Simple Line Chart Placeholder using SVG */}
            <div className="relative h-32 w-full bg-gray-50 rounded-lg p-2">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke="#3B82F6" // Tailwind blue-500
                  strokeWidth="1"
                  points={getLineChartPoints(testData.progressOverTime)}
                />
                {/* Optional: Add dots for each point */}
                {Object.values(testData.progressOverTime).map((value, index, arr) => {
                  const x = (index / (arr.length - 1)) * 100;
                  const y = 50 - (value / 100) * 50;
                  return <circle key={index} cx={x} cy={y} r="1" fill="#3B82F6" />;
                })}
              </svg>
              <div className="absolute bottom-1 left-0 right-0 flex justify-around text-xs text-gray-600">
                <span>Test 1</span>
                <span>Test 2</span>
                <span>Test 3</span>
                <span>Test 4</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Feedback</h3>
        <p className="text-gray-600 mb-6 leading-relaxed">
          {testData.feedback}
        </p>
        <button className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition duration-300 ease-in-out shadow-md">
          View Detailed Report
        </button>
      </div>
    </div>
  );
}

export default TestResults;