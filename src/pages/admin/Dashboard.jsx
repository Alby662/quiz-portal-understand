import { FaUserGraduate, FaExclamationCircle, FaChartBar } from 'react-icons/fa';
import { AiOutlineFileDone } from 'react-icons/ai';
import { Bar, Line } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
Chart.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement);

export default function Dashboard() {
  return (
    <div className="p-6 space-y-6 w-full">
      {/* Title */}
      <h2 className="text-2xl font-semibold">Teacher Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Tests" value="124" subtitle="↑12% from last month" icon={<AiOutlineFileDone />} />
        <StatCard title="Active Students" value="842" subtitle="↑8% from last month" icon={<FaUserGraduate />} />
        <StatCard title="Tests Today" value="28" subtitle="↓3% from yesterday" icon={<FaChartBar />} />
        <StatCard title="System Alerts" value="5" subtitle="Needs attention" icon={<FaExclamationCircle />} />
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-2">Test Completion Rate</h3>
          <Line
            data={{
              labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
              datasets: [
                {
                  label: 'Completion Rate (%)',
                  data: [76, 80, 83, 85, 88, 92],
                  borderColor: '#4f46e5',
                  tension: 0.4,
                },
              ],
            }}
          />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-2">AI Proctoring Alerts</h3>
          <Bar
            data={{
              labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
              datasets: [
                {
                  label: 'High Risk',
                  backgroundColor: '#f87171',
                  data: [5, 8, 6, 7, 10, 4, 3],
                },
                {
                  label: 'Medium Risk',
                  backgroundColor: '#fbbf24',
                  data: [7, 6, 8, 6, 12, 5, 4],
                },
                {
                  label: 'Low Risk',
                  backgroundColor: '#60a5fa',
                  data: [10, 12, 15, 10, 18, 9, 6],
                },
              ],
            }}
            options={{ responsive: true }}
          />
        </div>
      </div>

      {/* Recent Tests */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-4">Recent Tests</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Test Name</th>
              <th>Candidates</th>
              <th>Date</th>
              <th>Duration</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <TableRow title="Full Stack Developer Assessment" candidates="32/40" date="Aug 2, 2023" duration="90 min" status="Completed" />
            <TableRow title="Python Data Science Quiz" candidates="18/25" date="Aug 1, 2023" duration="60 min" status="In Progress" />
            <TableRow title="Logical Reasoning Assessment" candidates="45/45" date="Jul 30, 2023" duration="45 min" status="Completed" />
            <TableRow title="UI/UX Design Challenge" candidates="12/15" date="Jul 28, 2023" duration="120 min" status="Cancelled" />
          </tbody>
        </table>
      </div>

      {/* AI Alerts */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-2">Recent AI Proctoring Alerts</h3>
        <div className="space-y-3 text-sm">
          <Alert type="high" message="Multiple Faces Detected for Sarah Johnson during Java Assessment" time="2 minutes ago" />
          <Alert type="medium" message="Tab Switching Detected by Michael Chen (3 times) in Python Quiz" time="15 minutes ago" />
        </div>
      </div>
    </div>
  );
}

// ========== Subcomponents ==========

function StatCard({ title, value, subtitle, icon }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow flex items-center space-x-4">
      <div className="text-blue-600 text-2xl">{icon}</div>
      <div>
        <h4 className="font-semibold">{title}</h4>
        <p className="text-xl">{value}</p>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
}

function TableRow({ title, candidates, date, duration, status }) {
  const statusColor = {
    Completed: 'text-green-600',
    'In Progress': 'text-yellow-600',
    Cancelled: 'text-red-600',
  };

  return (
    <tr className="border-b">
      <td className="py-2">{title}</td>
      <td>{candidates}</td>
      <td>{date}</td>
      <td>{duration}</td>
      <td className={`${statusColor[status]}`}>{status}</td>
    </tr>
  );
}

function Alert({ type, message, time }) {
  const color = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-blue-100 text-blue-700',
  };

  return (
    <div className={`p-3 rounded ${color[type]}`}>
      <p className="font-medium">{message}</p>
      <p className="text-xs">{time}</p>
    </div>
  );
}