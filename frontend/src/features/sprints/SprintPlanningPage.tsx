import React, { useEffect, useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { useProjectStore } from '../../store/project.store.ts';
import { useSprintStore } from '../../store/sprint.store.ts';
import { useTaskStore } from '../../store/task.store.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { EmptyState } from '../../components/ui/EmptyState.tsx';
import { LoadingState } from '../../components/ui/LoadingState.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { ProgressBar } from '../../components/ui/ProgressBar.tsx';
import { plannerApi } from '../../api/planner.api.ts';
import { tasksApi } from '../../api/tasks.api.ts';
import {
  CalendarDays,
  Sparkles,
  Plus,
  Play,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Clock,
  Code,
  GitBranch,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const SprintPlanningPage: React.FC = () => {
  const { selectedProject } = useProjectStore();
  const {
    sprints,
    selectedSprint,
    isLoading: sprintLoading,
    fetchSprints,
    createSprint,
    selectSprint,
    startSprint,
    completeSprint,
  } = useSprintStore();

  const { tasks, fetchTasks, moveTask } = useTaskStore();

  // Modal forms
  const [isOpenCreateSprint, setIsOpenCreateSprint] = useState(false);
  const [sprintName, setSprintName] = useState('');
  const [sprintGoal, setSprintGoal] = useState('');
  const [capacityHours, setCapacityHours] = useState(120);
  const [isSubmittingSprint, setIsSubmittingSprint] = useState(false);

  // AI Plan states
  const [aiPlan, setAiPlan] = useState<any>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [compareReport, setCompareReport] = useState<any>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [isCommitingPlan, setIsCommitingPlan] = useState(false);

  useEffect(() => {
    if (selectedProject) {
      fetchSprints(selectedProject.id);
      fetchTasks(selectedProject.id);
    }
  }, [selectedProject, fetchSprints, fetchTasks]);

  // Default select planning sprint or first sprint
  useEffect(() => {
    if (sprints.length > 0 && !selectedSprint) {
      const activeOrPlan =
        sprints.find((s) => s.status === 'ACTIVE') ||
        sprints.find((s) => s.status === 'PLANNING') ||
        sprints[0];
      selectSprint(activeOrPlan);
    }
  }, [sprints, selectedSprint, selectSprint]);

  if (!selectedProject) {
    return (
      <PageWrapper>
        <EmptyState
          title="No Project Selected"
          description="Please select a project from the top navigation dropdown to initialize the Sprint cycles."
          icon={<CalendarDays className="w-8 h-8" />}
        />
      </PageWrapper>
    );
  }

  const handleCreateSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprintName) {
      toast.error('Sprint Name is required');
      return;
    }

    setIsSubmittingSprint(true);
    try {
      const created = await createSprint({
        projectId: selectedProject.id,
        name: sprintName,
        goal: sprintGoal,
        capacityHours: Number(capacityHours),
      });
      selectSprint(created);
      toast.success('Sprint cycle created successfully!');
      setIsOpenCreateSprint(false);
      setSprintName('');
      setSprintGoal('');
      setCapacityHours(120);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create sprint');
    } finally {
      setIsSubmittingSprint(false);
    }
  };

  const handleGenerateAIPlan = async () => {
    if (!selectedSprint) return;
    setIsGeneratingPlan(true);
    setCompareReport(null);
    try {
      const plan = await plannerApi.generate(selectedProject.id, {
        sprintId: selectedSprint.id,
        excludeTaskIds: [],
      });
      setAiPlan(plan);
      toast.success('AI optimized plan generated successfully!');
      
      // Perform automated comparison report against manual plan (current tasks assigned to sprint)
      const currentAssignedTaskIds = tasks.filter((t) => t.sprintId === selectedSprint.id).map((t) => t.id);
      const aiTaskIds = plan.recommendedTasks.map((t: any) => t.id);
      
      setIsComparing(true);
      const comparison = await plannerApi.compare(selectedProject.id, {
        sprintId: selectedSprint.id,
        aiTaskIds,
        manualTaskIds: currentAssignedTaskIds,
      });
      setCompareReport(comparison);
      setIsComparing(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to trigger AI plan solver');
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleCommitAIPlan = async () => {
    if (!selectedSprint || !aiPlan) return;
    setIsCommitingPlan(true);
    try {
      const targetTaskIds = aiPlan.recommendedTasks.map((t: any) => t.id);
      // Bulk update task sprint assignment
      await Promise.all(
        targetTaskIds.map((taskId: string) =>
          moveTask(selectedProject.id, taskId, selectedSprint.id)
        )
      );
      // Refresh tasks
      await fetchTasks(selectedProject.id);
      toast.success('AI suggested tasks committed to sprint!');
      setAiPlan(null);
      setCompareReport(null);
    } catch (err) {
      toast.error('Failed to commit AI plan suggestions');
    } finally {
      setIsCommitingPlan(false);
    }
  };

  const handleStartSprint = async () => {
    if (!selectedSprint) return;
    try {
      await startSprint(selectedProject.id, selectedSprint.id);
      toast.success('Sprint started successfully! Burndown tracking is active.');
    } catch (err) {
      toast.error('Could not start sprint cycle');
    }
  };

  const handleCompleteSprint = async () => {
    if (!selectedSprint) return;
    try {
      await completeSprint(selectedProject.id, selectedSprint.id);
      toast.success('Sprint completed! Velocity model weights re-trained.');
    } catch (err) {
      toast.error('Could not complete sprint cycle');
    }
  };

  return (
    <PageWrapper>
      {/* Top Banner Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center p-2 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-xl shadow-sm">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              Sprint Planning Cycle
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-400 dark:text-gray-500">
                Active Project Sprints:
              </span>
              <select
                value={selectedSprint?.id || ''}
                onChange={(e) => {
                  const s = sprints.find((sp) => sp.id === e.target.value);
                  if (s) {
                    selectSprint(s);
                    setAiPlan(null);
                    setCompareReport(null);
                  }
                }}
                className="bg-transparent text-xs font-semibold text-primary-500 outline-none border-none cursor-pointer"
              >
                {sprints.map((s) => (
                  <option key={s.id} value={s.id} className="bg-white dark:bg-surface-900">
                    {s.name} ({s.status})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsOpenCreateSprint(true)}
          >
            New Sprint
          </Button>

          {selectedSprint && selectedSprint.status === 'PLANNING' && (
            <Button
              variant="primary"
              className="bg-gradient-to-r from-amber-500 to-amber-600 border-none"
              leftIcon={<Sparkles className="w-4 h-4" />}
              onClick={handleGenerateAIPlan}
              isLoading={isGeneratingPlan}
            >
              Generate AI Plan
            </Button>
          )}

          {selectedSprint && selectedSprint.status === 'PLANNING' && (
            <Button
              variant="primary"
              leftIcon={<Play className="w-4 h-4" />}
              onClick={handleStartSprint}
              disabled={tasks.filter((t) => t.sprintId === selectedSprint.id).length === 0}
            >
              Start Sprint
            </Button>
          )}

          {selectedSprint && selectedSprint.status === 'ACTIVE' && (
            <Button
              variant="primary"
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 border-none"
              leftIcon={<CheckCircle className="w-4 h-4" />}
              onClick={handleCompleteSprint}
            >
              Complete Sprint
            </Button>
          )}
        </div>
      </div>

      {sprintLoading && sprints.length === 0 ? (
        <LoadingState label="Analyzing sprint configurations..." />
      ) : !selectedSprint ? (
        <EmptyState
          title="No Sprints Found"
          description="Create your first sprint cycle inside this project to configure AI capacities and estimations."
          actionLabel="Create Sprint"
          onAction={() => setIsOpenCreateSprint(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Sprint Overview & Committed Tasks */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            <Card className="flex flex-col gap-5 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
              <div className="flex justify-between items-center border-b border-gray-100 dark:border-surface-800 pb-3">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {selectedSprint.name}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    Goal: {selectedSprint.goal || 'Define clear objectives inside settings.'}
                  </span>
                </div>
                <Badge
                  variant={
                    selectedSprint.status === 'ACTIVE'
                      ? 'success'
                      : selectedSprint.status === 'PLANNING'
                      ? 'warning'
                      : 'secondary'
                  }
                >
                  {selectedSprint.status}
                </Badge>
              </div>

              {/* Progress bars */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/30 dark:bg-surface-950/20 p-4 rounded-2xl border border-white/10">
                <ProgressBar
                  value={
                    (tasks.filter((t) => t.sprintId === selectedSprint.id).reduce((sum, t) => sum + (t.storyPoints || 0), 0) /
                      (selectedSprint.capacityHours / 4 || 25)) *
                    100
                  }
                  showLabel
                  label="Committed Points Load"
                  variant="primary"
                />
                <div className="flex flex-col justify-center">
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    Sprint Capacity Budget:
                  </span>
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-1">
                    {selectedSprint.capacityHours} Hours ({selectedSprint.capacityHours / 4} story points)
                  </span>
                </div>
              </div>

              {/* List of Committed Tasks */}
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                  Committed Backlog Tasks ({tasks.filter((t) => t.sprintId === selectedSprint.id).length})
                </h3>

                <div className="flex flex-col gap-3">
                  {tasks.filter((t) => t.sprintId === selectedSprint.id).length > 0 ? (
                    tasks
                      .filter((t) => t.sprintId === selectedSprint.id)
                      .map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between p-3.5 rounded-xl border border-white/20 dark:border-surface-700/50 bg-white/40 dark:bg-surface-900/40 hover:bg-white/60 dark:hover:bg-surface-900/60 transition-colors"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">
                              {task.title}
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge size="sm">{task.priority}</Badge>
                              <Badge size="sm" variant="success">
                                {task.storyPoints} SP
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 flex-shrink-0">
                            <span className="text-xs font-semibold text-gray-500">
                              {task.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      ))
                  ) : (
                    <span className="text-xs text-gray-400 dark:text-gray-500 py-6 text-center">
                      No tasks assigned yet. Drag tasks from backlog or run the AI plan generator!
                    </span>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Right 1 Col: AI Solver Suggestions & Comparison Report */}
          <div className="flex flex-col gap-8">
            {aiPlan && (
              <Card className="flex flex-col gap-5 border border-amber-500/30 bg-amber-50/5 dark:bg-amber-950/5 animate-fade-in">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-surface-850 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                      AI Plan Suggestions
                    </h3>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold"
                    onClick={handleCommitAIPlan}
                    isLoading={isCommitingPlan}
                  >
                    Commit Plan
                  </Button>
                </div>

                <div className="flex flex-col gap-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300 bg-white/40 dark:bg-surface-900/40 p-4 rounded-xl border border-white/20">
                  <div className="flex justify-between">
                    <span>Suggested Tasks:</span>
                    <span className="font-bold text-gray-900 dark:text-gray-150">
                      {aiPlan.recommendedTasks?.length || 0} Tasks
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Effort hours:</span>
                    <span className="font-bold text-gray-900 dark:text-gray-150 font-mono">
                      {aiPlan.totalEstimatedHours || 0} Hours
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Suggested points:</span>
                    <span className="font-bold text-emerald-500 font-mono">
                      {aiPlan.totalPoints || 0} SP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Capacity Load:</span>
                    <span className="font-bold text-amber-500">
                      {Math.round(aiPlan.capacityUsedPercentage || 0)}%
                    </span>
                  </div>
                </div>

                {/* AI warnings */}
                {aiPlan.warnings && aiPlan.warnings.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      Solver Alerts & Risks
                    </span>
                    <div className="flex flex-col gap-2">
                      {aiPlan.warnings.map((w: string, idx: number) => (
                        <div key={idx} className="flex gap-2 items-start text-xs text-rose-500">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI risk narrative */}
                {aiPlan.riskNarrative && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      AI Plan Analysis
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed italic bg-white/20 p-3 rounded-lg border">
                      {aiPlan.riskNarrative}
                    </p>
                  </div>
                )}
              </Card>
            )}

            {/* Plan Comparison Report */}
            {compareReport && (
              <Card className="flex flex-col gap-4 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 border-b border-gray-100 dark:border-surface-800 pb-3">
                  AI vs Manual Plan Comparison
                </h3>

                <div className="grid grid-cols-3 gap-2 border-b border-gray-100 dark:border-surface-850 pb-3 text-center text-xs font-semibold text-gray-400">
                  <span>Metric</span>
                  <span className="text-amber-500">AI Plan</span>
                  <span className="text-primary-500">Manual Plan</span>
                </div>

                <div className="flex flex-col gap-3 text-xs">
                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <span className="text-left font-medium text-gray-500">Deliverability</span>
                    <span className="font-bold text-emerald-500">{Math.round(compareReport.aiPlan.completionProbability * 100)}%</span>
                    <span className="font-bold text-gray-500">{Math.round(compareReport.manualPlan.completionProbability * 100)}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <span className="text-left font-medium text-gray-500">Capacity Fit</span>
                    <span className="font-bold">{Math.round(compareReport.aiPlan.capacityFit * 100)}%</span>
                    <span className="font-bold">{Math.round(compareReport.manualPlan.capacityFit * 100)}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <span className="text-left font-medium text-gray-500">Overload Risk</span>
                    <span className="font-bold text-emerald-500">{Math.round(compareReport.aiPlan.overloadRisk * 100)}%</span>
                    <span className="font-bold text-rose-500">{Math.round(compareReport.manualPlan.overloadRisk * 100)}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <span className="text-left font-medium text-gray-500">Dependency Risk</span>
                    <span className="font-bold text-emerald-500">{Math.round(compareReport.aiPlan.dependencyRisk * 100)}%</span>
                    <span className="font-bold text-rose-500">{Math.round(compareReport.manualPlan.dependencyRisk * 100)}%</span>
                  </div>
                </div>

                {compareReport.recommendation && (
                  <div className="mt-4 p-3 bg-primary-500/5 dark:bg-primary-950/5 border border-primary-500/10 rounded-xl flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold text-primary-500 uppercase tracking-widest">
                      AI Recommendation
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-normal">
                      {compareReport.recommendation}
                    </p>
                  </div>
                )}
              </Card>
            )}

            {/* Mini Tips */}
            <Card className="flex flex-col gap-3.5 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
              <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200">
                Planning Tips
              </h3>
              <div className="flex flex-col gap-3 text-xs leading-relaxed text-gray-500">
                <div className="flex gap-2">
                  <Clock className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  <span>AI capacities are scaled to standard 40 hrs/week per developer.</span>
                </div>
                <div className="flex gap-2">
                  <Code className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  <span>The neural network adjusts effort predictions according to story points, complexity, and dependencies.</span>
                </div>
                <div className="flex gap-2">
                  <GitBranch className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  <span>Task dependencies are strictly respected by the genetic solver.</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Create Sprint Modal */}
      <Modal
        isOpen={isOpenCreateSprint}
        onClose={() => setIsOpenCreateSprint(false)}
        title="Initialize New Sprint Cycle"
        footerActions={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsOpenCreateSprint(false)}
              disabled={isSubmittingSprint}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateSprint}
              isLoading={isSubmittingSprint}
            >
              Initialize Sprint
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateSprint} className="flex flex-col gap-4">
          <Input
            label="Sprint Cycle Name"
            placeholder="e.g. Sprint 12: Core Auth Engine"
            value={sprintName}
            onChange={(e) => setSprintName(e.target.value)}
            disabled={isSubmittingSprint}
            required
          />
          <Input
            label="Sprint Goal / Objective"
            placeholder="Deliver responsive dashboard modules and integrate OpenAI endpoints..."
            value={sprintGoal}
            onChange={(e) => setSprintGoal(e.target.value)}
            disabled={isSubmittingSprint}
          />
          <Input
            type="number"
            label="Total Available Capacities (Hours)"
            placeholder="120"
            value={capacityHours}
            onChange={(e) => setCapacityHours(Number(e.target.value))}
            disabled={isSubmittingSprint}
            required
          />
        </form>
      </Modal>
    </PageWrapper>
  );
};
