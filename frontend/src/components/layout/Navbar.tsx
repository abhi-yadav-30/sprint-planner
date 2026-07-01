import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useThemeStore } from '../../store/theme.store.ts';
import { useProjectStore } from '../../store/project.store.ts';
import { Sun, Moon, Sparkles, FolderOpen } from 'lucide-react';
import { Button } from '../ui/Button.tsx';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();
  const { projects, selectedProject, selectProject, fetchProjects } = useProjectStore();
  const location = useLocation();

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Sync selected project from localStorage on init
  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      const storedId = localStorage.getItem('selected_project_id');
      const found = projects.find((p) => p.id === storedId) || projects[0];
      if (found) selectProject(found);
    }
  }, [projects, selectedProject, selectProject]);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) return 'Dashboard';
    if (path.startsWith('/projects')) return 'Projects';
    if (path.startsWith('/sprints')) return 'Sprint Planning';
    if (path.startsWith('/backlog')) return 'Product Backlog';
    if (path.startsWith('/analytics')) return 'Analytics Dashboard';
    if (path.startsWith('/settings')) return 'Settings';
    return 'Sprint Planner';
  };

  return (
    <header className="h-20 border-b border-gray-100 dark:border-surface-800/80 bg-white/40 dark:bg-surface-900/30 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Project Selector */}
        {projects.length > 0 && (
          <div className="flex items-center gap-2 bg-gray-100/50 dark:bg-surface-800/50 border border-gray-200/50 dark:border-surface-700/50 rounded-xl px-3 py-1.5 shadow-sm">
            <FolderOpen className="w-4 h-4 text-primary-500" />
            <select
              value={selectedProject?.id || ''}
              onChange={(e) => {
                const proj = projects.find((p) => p.id === e.target.value);
                if (proj) selectProject(proj);
              }}
              className="bg-transparent text-xs font-semibold text-gray-700 dark:text-gray-200 outline-none border-none cursor-pointer pr-1"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-white dark:bg-surface-900">
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* AI Pulse Badge Indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 border border-primary-100 dark:bg-primary-950/20 dark:border-primary-800/30 text-primary-600 dark:text-primary-400 select-none">
          <Sparkles className="w-3.5 h-3.5 animate-pulse-slow" />
          <span>AI Engine Active</span>
        </div>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="p-2.5 rounded-xl border border-gray-200/50 dark:border-surface-700/50 hover:bg-gray-100 dark:hover:bg-surface-800"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-gray-600" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </Button>
      </div>
    </header>
  );
};
