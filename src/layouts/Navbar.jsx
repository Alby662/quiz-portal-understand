import { Link } from 'react-router-dom'

function Navbar() {
  return (


    <nav className="flex justify-between items-center py-4 px-8 bg-white shadow-md z-50 relative">
      <div className="text-xl font-bold text-blue-600">Quiz Portal</div>
      <ul className="flex gap-6 text-sm ">
        <li className=" font-semibold hover:font-bold transition duration-900"><Link to="/">Home</Link></li>
        <li className=" font-semibold hover:font-bold transition duration-200" ><Link to="/">About Us</Link></li>
        <li className=" font-semibold hover:font-bold transition duration-200" ><Link to="/">Contact Us</Link></li>
      </ul>
      <div className="flex gap-4">
        <Link to="/login" className="text-sm px-4 py-2 rounded-full border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition duration-300">Sign In</Link>
        <Link to="/signup" className="text-sm px-4 py-2 rounded-full border hover:border-blue-600 hover:bg-white hover:text-blue-600 bg-blue-600 text-white transition duration-300">Sign Up</Link>
      </div>
    </nav>
  )
}

export default Navbar