import React, { useState, useEffect } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { useProjectStore } from '../../store/project.store.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { EmptyState } from '../../components/ui/EmptyState.tsx';
import { LoadingState } from '../../components/ui/LoadingState.tsx';
import { Plus, Briefcase, ChevronRight, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

export const ProjectsPage: React.FC = () => {
  const {
    projects,
    selectedProject,
    isLoading,
    fetchProjects,
    createProject,
    selectProject,
  } = useProjectStore();

  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [teamName, setTeamName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !teamName) {
      toast.error('Project Name and Team Name are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createProject({
        name,
        description,
        teamName,
      });
      selectProject(created);
      toast.success('Project created successfully!');
      setIsOpenCreateModal(false);
      setName('');
      setDescription('');
      setTeamName('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageWrapper>
      {/* Header with Title and Create Action */}
      <div className="flex justify-between items-center pb-2">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Workspace Projects
          </h2>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            Select or spawn a project to initialize estimation solver models
          </span>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setIsOpenCreateModal(true)}
        >
          Create Project
        </Button>
      </div>

      {isLoading && projects.length === 0 ? (
        <LoadingState label="Fetching your workspace projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No Projects Found"
          description="Initialize your workspace by creating your first agile project."
          actionLabel="Create First Project"
          onAction={() => setIsOpenCreateModal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => {
            const isSelected = selectedProject?.id === proj.id;
            return (
              <Card
                key={proj.id}
                hover
                className={`flex flex-col justify-between border transition-all duration-300 relative overflow-hidden ${
                  isSelected
                    ? 'border-primary-500/50 bg-primary-50/10 dark:bg-primary-950/10'
                    : 'border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30'
                }`}
              >
                {isSelected && (
                  <div className="absolute right-0 top-0 w-24 h-24 bg-primary-500/10 rounded-full blur-xl" />
                )}

                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center justify-center p-2 rounded-xl bg-primary-50 dark:bg-primary-950/20 text-primary-500 shadow-sm">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <Badge variant={proj.status === 'ACTIVE' ? 'success' : 'secondary'}>
                      {proj.status.replace('_', ' ')}
                    </Badge>
                  </div>

                  <div className="flex flex-col">
                    <span className="font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                      {proj.name}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                      {proj.description || 'No description provided.'}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-gray-100 dark:border-surface-800/80 pt-4 mt-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      Agile Team
                    </span>
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      {proj.team?.name || 'Main Team'}
                    </span>
                  </div>
                  <Button
                    variant={isSelected ? 'secondary' : 'primary'}
                    size="sm"
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                    onClick={() => {
                      selectProject(proj);
                      toast.success(`Switched active project to ${proj.name}`);
                    }}
                  >
                    {isSelected ? 'Active' : 'Select'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={isOpenCreateModal}
        onClose={() => setIsOpenCreateModal(false)}
        title="Create New Project"
        footerActions={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsOpenCreateModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateProject}
              isLoading={isSubmitting}
            >
              Spawn Project
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateProject} className="flex flex-col gap-4">
          <Input
            label="Project Name"
            placeholder="e.g. Next-Gen Mobile App"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            required
          />
          <Input
            label="Description"
            placeholder="Describe the scope, objectives and milestones..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
          />
          <Input
            label="Agile Team Name"
            placeholder="e.g. Apollo Squad"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            disabled={isSubmitting}
            required
          />
        </form>
      </Modal>
    </PageWrapper>
  );
};
