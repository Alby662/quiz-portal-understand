// AvailableTests.jsx
import React from 'react';

// This component displays a list of available tests with their status and actions.
// It is designed to be fully responsive.
function AvailableTests() {
  // Dummy data for available tests. In a real application, this would come from an API.
  const tests = [
    {
      id: 1,
      name: 'Mathematics Challenge',
      deadline: '2024-08-15',
      status: 'Open',
      action: 'Start Test',
    },
    {
      id: 2,
      name: 'History Quiz',
      deadline: '2024-08-20',
      status: 'Open',
      action: 'Start Test',
    },
    {
      id: 3,
      name: 'Science Assessment',
      deadline: '2024-08-25',
      status: 'Closed',
      action: 'View Results',
    },
    {
      id: 4,
      name: 'Literature Exam',
      deadline: '2024-09-01',
      status: 'Open',
      action: 'Start Test',
    },
    {
      id: 5,
      name: 'Geography Test',
      deadline: '2024-09-05',
      status: 'Open',
      action: 'Start Test',
    },
  ];

  // Function to determine the badge style based on test status
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-green-100 text-green-800';
      case 'Closed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle action button click (e.g., Start Test or View Results)
  const handleActionClick = (testId, action) => {
    console.log(`Action "${action}" clicked for Test ID: ${testId}`);
    // In a real application, this would trigger navigation to the test interface
    // or results page, possibly passing the testId as a parameter.
    alert(`"${action}" for Test ID: ${testId} would navigate you to the next step.`); // Using alert for demo
  };

  return (
    <div className="flex-1 p-4 md:p-8 bg-gray-100 min-h-screen font-inter">
      {/* Page Header */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Available Tests</h2>
        <p className="text-gray-600 text-sm">Select a test to begin. Ensure you meet the deadline and have a stable internet connection.</p>
      </div>

      {/* Tests Table */}
      <div className="bg-white shadow-lg rounded-lg p-6 mb-6 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Test Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Deadline
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tests.map((test) => (
              <tr key={test.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {test.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {test.deadline}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(test.status)}`}
                  >
                    {test.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                  <button
                    onClick={() => handleActionClick(test.id, test.action)}
                    className="font-medium text-blue-600 hover:text-blue-900"
                  >
                    {test.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AvailableTests;