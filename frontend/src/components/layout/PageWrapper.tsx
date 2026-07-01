import React from 'react';
import { Sidebar } from './Sidebar.tsx';
import { Navbar } from './Navbar.tsx';

interface PageWrapperProps {
  children?: React.ReactNode;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 flex">
      {/* Sidebar - fixed width 64 */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col pl-64 min-w-0">
        <Navbar />
        <main className="flex-1 p-8 overflow-y-auto bg-gradient-to-tr from-surface-50 to-primary-50/10 dark:from-surface-950 dark:to-surface-900/50">
          <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
