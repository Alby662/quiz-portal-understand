import { useState } from 'react'
import { Search, Plus } from 'lucide-react'

function QuestionBank() {
  const [search, setSearch] = useState('')

  const questions = [
    { id: 1, question: "What is the capital of France?", subject: "Geography", difficulty: "Easy", topic: "World Capitals" },
    { id: 2, question: "Explain the theory of relativity.", subject: "Physics", difficulty: "Hard", topic: "Modern Physics" },
    { id: 3, question: "Who wrote 'Romeo and Juliet'?", subject: "Literature", difficulty: "Medium", topic: "Shakespearean Plays" },
  ]

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Question Bank</h2>
        <button className="bg-blue-600 text-white px-2 py-2 rounded-sm flex items-center gap-2">
          <Plus size={16} /> Add Question
        </button>
      </div>

        <div className="flex justify-center relative w-full sm:w-64 my-3">

          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search questions..."
            className="border rounded pl-10 pr-3 py-2 w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
      <div className="flex flex-wrap gap-4 mb-4">

        <button className="bg-gray-200 px-2 py-1 rounded">Subject</button>
        <button className="bg-gray-200 px-2 py-1 rounded">Difficulty</button>
        <button className="bg-gray-200 px-2 py-1 rounded">Topic</button>
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="w-full text-left">
          <thead className="border-b-2 border-b-gray-300">
            <tr className='bg-gray-100'>
              <th className="p-3">Question</th>
              <th className="p-3">Subject</th>
              <th className="p-3">Difficulty</th>
              <th className="p-3">Topic</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {questions
              .filter(q => q.question.toLowerCase().includes(search.toLowerCase()))
              .map(q => (
                <tr key={q.id} className="border-t border-t-gray-200">
                  <td className="p-3">{q.question}</td>
                  <td className="p-3 text-blue-500 cursor-pointer hover:underline">{q.subject}</td>
                  <td className="p-3">{q.difficulty}</td>
                  <td className="p-3 text-blue-500 cursor-pointer hover:underline">{q.topic}</td>
                  <td className="p-3 space-x-2">
                    <button className="text-blue-600 hover:underline">Edit</button>
                    <span className="border-l border-gray-400 h-4"></span>

                    <button className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default QuestionBank