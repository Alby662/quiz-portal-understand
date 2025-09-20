// src/layouts/AdminLayout.jsx
import { Outlet } from "react-router-dom";

import CandidateSidebar from '../../components/CandidateSidebar'; 
import Topbar from '../../components/common/Topbar';   


export default function CandidateHome() {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
        {/* Topbar */}
        <header className="w-full h-16 fixed top-0  bg-white shadow z-30 px-6 ">
          <Topbar />
        </header>
      {/* Sidebar */}


      {/* Main Content Area */}
      <div className="flex flex-col flex-1 ml-64">

      <aside className="flex-1w-64 fixed left-0 top-16 bottom-0 bg-white shadow-md z-10">
        <CandidateSidebar />
      </aside>
        {/* Page Content */}
        <main className="mt-16 p-6 overflow-y-auto h-[calc(100vh-4rem)]">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}