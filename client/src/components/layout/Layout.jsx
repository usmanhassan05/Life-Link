import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingThemePill from '../common/FloatingThemePill';
import FloatingAIChat from '../common/FloatingAIChat';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 relative">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer />
      {/* Floating AI Assistant & Theme Pill on all screens */}
      <FloatingAIChat />
      <FloatingThemePill />
    </div>
  );
};

export default Layout;
