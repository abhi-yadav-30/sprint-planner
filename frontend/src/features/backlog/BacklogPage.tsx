import React, { useEffect, useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { useProjectStore } from '../../store/project.store.ts';
import { useTaskStore } from '../../store/task.store.ts';
import { useSprintStore } from '../../store/sprint.store.ts';
import { Priority, Complexity, TaskStatus } from '../../types';
import { Button } from '../../components/ui/Button.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Modal } from '../../components/ui/Modal.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { Select } from '../../components/ui/Select.tsx';
import { SearchInput } from '../../components/ui/SearchInput.tsx';
import { LoadingState } from '../../components/ui/LoadingState.tsx';
import { EmptyState } from '../../components/ui/EmptyState.tsx';
import { estimationApi } from '../../api/estimation.api.ts';
import { backlogApi } from '../../api/backlog.api.ts';
import { tasksApi } from '../../api/tasks.api.ts';
import {
  DragDropContext,
  Droppable,
  Draggable,
} from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import {
  Layers,
  Plus,
  Sparkles,
  Clock,
  ArrowUpDown,
  Trash2,
  Edit2,
  CheckSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const BacklogPage: React.FC = () => {
  const { selectedProject } = useProjectStore();
  const { fetchSprints } = useSprintStore();
  const {
    tasks,
    isLoading,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
  } = useTaskStore();

  const [search, setSearch] = useState('');
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false);

  // Edit / Details Modal State
  const [isOpenEditModal, setIsOpenEditModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [storyPoints, setStoryPoints] = useState(3);
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [complexity, setComplexity] = useState<Complexity>(Complexity.M);
  const [assigneeId, setAssigneeId] = useState('');

  // ML/WSJF states
  const [isPrioritizing, setIsPrioritizing] = useState(false);

  useEffect(() => {
    if (selectedProject) {
      fetchTasks(selectedProject.id);
      fetchSprints(selectedProject.id);
    }
  }, [selectedProject, fetchTasks, fetchSprints]);

  if (!selectedProject) {
    return (
      <PageWrapper>
        <EmptyState
          title="No Project Selected"
          description="Create or select a project to display and manage the product backlog."
          icon={<Layers className="w-8 h-8" />}
        />
      </PageWrapper>
    );
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error('Task Title is required');
      return;
    }

    setIsSubmittingTask(true);
    try {
      await createTask({
        projectId: selectedProject.id,
        title,
        description,
        storyPoints: Number(storyPoints),
        priority,
        complexity,
        assigneeId: assigneeId || undefined,
      });
      toast.success('Task created successfully!');
      setIsOpenCreateModal(false);
      setTitle('');
      setDescription('');
      setStoryPoints(3);
      setPriority(Priority.MEDIUM);
      setComplexity(Complexity.M);
      setAssigneeId('');
    } catch (err) {
      toast.error('Failed to create task');
    } finally {
      setIsSubmittingTask(false);
    }
  };

  const handleEditTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !title) return;

    setIsSubmittingTask(true);
    try {
      await updateTask(selectedProject.id, selectedTask.id, {
        title,
        description,
        storyPoints: Number(storyPoints),
        priority,
        complexity,
        assigneeId: assigneeId || undefined,
      });
      toast.success('Task updated successfully!');
      setIsOpenEditModal(false);
      setSelectedTask(null);
    } catch (err) {
      toast.error('Failed to update task');
    } finally {
      setIsSubmittingTask(false);
    }
  };

  const handleOpenEdit = (task: any) => {
    setSelectedTask(task);
    setTitle(task.title || '');
    setDescription(task.description || '');
    setStoryPoints(task.storyPoints || 3);
    setPriority(task.priority || Priority.MEDIUM);
    setComplexity(task.complexity || Complexity.M);
    setAssigneeId(task.assigneeId || '');
    setIsOpenEditModal(true);
  };

  const handleDelete = async (taskId: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteTask(selectedProject.id, taskId);
      toast.success('Task deleted successfully');
      if (isOpenEditModal) setIsOpenEditModal(false);
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const handlePrioritizeBacklog = async () => {
    setIsPrioritizing(true);
    try {
      await backlogApi.prioritize(selectedProject.id);
      toast.success('Backlog rank optimized via dynamic WSJF weights!');
      fetchTasks(selectedProject.id);
    } catch (err) {
      toast.error('Failed to rank backlog');
    } finally {
      setIsPrioritizing(false);
    }
  };

  const handleRunAIEstimate = async (task: any) => {
    const idStr = toast.loading('Running Neural Network estimation model...');
    try {
      const estimation = await estimationApi.estimate(selectedProject.id, task.id);
      toast.success(
        `AI Estimate: ${estimation.estimatedHours} Hours (Risk: ${estimation.riskLevel})`,
        { id: idStr }
      );
      fetchTasks(selectedProject.id);
    } catch (err) {
      toast.error('AI estimation solver failed to execute', { id: idStr });
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source } = result;
    if (!destination) return;
    if (destination.index === source.index && destination.droppableId === source.droppableId) return;

    // Local state reorder
    const updatedTasks = Array.from(tasks);
    const [removed] = updatedTasks.splice(source.index, 1);
    updatedTasks.splice(destination.index, 0, removed);

    try {
      await reorderTasks(selectedProject.id, updatedTasks.map(t => t.id));
      toast.success('Backlog ranking updated');
      fetchTasks(selectedProject.id);
    } catch (err) {
      toast.error('Failed to save drag-drop backlog order');
    }
  };

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  const priorityOptions = [
    { value: Priority.CRITICAL, label: 'Critical' },
    { value: Priority.HIGH, label: 'High' },
    { value: Priority.MEDIUM, label: 'Medium' },
    { value: Priority.LOW, label: 'Low' },
  ];

  const complexityOptions = [
    { value: Complexity.XS, label: 'XS - Extra Small' },
    { value: Complexity.S, label: 'S - Small' },
    { value: Complexity.M, label: 'M - Medium' },
    { value: Complexity.L, label: 'L - Large' },
    { value: Complexity.XL, label: 'XL - Extra Large' },
  ];

  // Build assignee list
  const activeTeamMembers = selectedProject.team?.members || [];
  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...activeTeamMembers.map((m: any) => ({
      value: m.user.id,
      label: m.user.name,
    })),
  ];

  return (
    <PageWrapper>
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            Product Backlog
          </h2>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            Rank issues, trigger neural estimations, and sort according to WSJF scores
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<ArrowUpDown className="w-4 h-4" />}
            onClick={handlePrioritizeBacklog}
            isLoading={isPrioritizing}
          >
            AI Prioritize WSJF
          </Button>

          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsOpenCreateModal(true)}
          >
            Create Task
          </Button>
        </div>
      </div>

      {/* Search Input */}
      <div className="max-w-md">
        <SearchInput value={search} onChange={setSearch} />
      </div>

      {isLoading && tasks.length === 0 ? (
        <LoadingState label="Constructing neural estimate models..." />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="Backlog is Empty"
          description="Create your first task to start configuring points, complexity, and dependencies."
          actionLabel="Create Task"
          onAction={() => setIsOpenCreateModal(true)}
        />
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="backlog">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="flex flex-col gap-3 min-h-[400px]"
              >
                {filteredTasks.map((task, index) => {
                  const savedEstimate = task.estimations?.[0]?.estimatedHours;
                  const scoreTotal = task.priorityScores?.[0]?.totalScore;

                  return (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
                            snapshot.isDragging
                              ? 'border-primary-500/50 bg-primary-50/10 dark:bg-primary-950/20 shadow-2xl scale-[1.01]'
                              : 'border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30 hover:border-primary-300/30'
                          }`}
                        >
                          {/* Task details */}
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <CheckSquare className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                            <div className="flex flex-col min-w-0 gap-1">
                              <span
                                className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate cursor-pointer hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
                                onClick={() => handleOpenEdit(task)}
                              >
                                {task.title}
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge size="sm" variant={task.priority === Priority.CRITICAL ? 'danger' : 'primary'}>
                                  {task.priority}
                                </Badge>
                                <Badge size="sm" variant="success">
                                  {task.storyPoints} SP
                                </Badge>
                                <Badge size="sm" variant="info">
                                  Comp: {task.complexity}
                                </Badge>
                                {scoreTotal !== undefined && (
                                  <Badge size="sm" variant="warning">
                                    WSJF: {Math.round(scoreTotal)}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Action Items */}
                          <div className="flex items-center gap-4 mt-3 md:mt-0 flex-shrink-0">
                            {savedEstimate !== undefined ? (
                              <div className="flex items-center gap-1 text-xs text-gray-500 font-semibold bg-gray-100 dark:bg-surface-800/80 px-2 py-1 rounded-lg">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{savedEstimate} hrs</span>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/20 rounded-lg px-2"
                                leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                                onClick={() => handleRunAIEstimate(task)}
                              >
                                Run Estimate
                              </Button>
                            )}

                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                onClick={() => handleOpenEdit(task)}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                                onClick={() => handleDelete(task.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  );
                })}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={isOpenCreateModal}
        onClose={() => setIsOpenCreateModal(false)}
        title="Create Product Task"
        footerActions={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsOpenCreateModal(false)}
              disabled={isSubmittingTask}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateTask}
              isLoading={isSubmittingTask}
            >
              Create Issue
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
          <Input
            label="Issue Title"
            placeholder="e.g. Implement user login integration"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmittingTask}
            required
          />
          <Input
            label="Description / Scope"
            placeholder="Outline criteria, specs, and requirements..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmittingTask}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              label="Story Points (Fibonacci)"
              placeholder="3"
              value={storyPoints}
              onChange={(e) => setStoryPoints(Number(e.target.value))}
              disabled={isSubmittingTask}
            />
            <Select
              label="Task Priority"
              options={priorityOptions}
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              disabled={isSubmittingTask}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Complexity level"
              options={complexityOptions}
              value={complexity}
              onChange={(e) => setComplexity(e.target.value as Complexity)}
              disabled={isSubmittingTask}
            />
            <Select
              label="Assignee"
              options={assigneeOptions}
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              disabled={isSubmittingTask}
            />
          </div>
        </form>
      </Modal>

      {/* Edit Task Modal */}
      <Modal
        isOpen={isOpenEditModal}
        onClose={() => setIsOpenEditModal(false)}
        title="Edit Backlog Task"
        footerActions={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsOpenEditModal(false)}
              disabled={isSubmittingTask}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleEditTask}
              isLoading={isSubmittingTask}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <form onSubmit={handleEditTask} className="flex flex-col gap-4">
          <Input
            label="Issue Title"
            placeholder="e.g. Implement user login integration"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmittingTask}
            required
          />
          <Input
            label="Description / Scope"
            placeholder="Outline criteria, specs, and requirements..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmittingTask}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              label="Story Points (Fibonacci)"
              value={storyPoints}
              onChange={(e) => setStoryPoints(Number(e.target.value))}
              disabled={isSubmittingTask}
            />
            <Select
              label="Task Priority"
              options={priorityOptions}
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              disabled={isSubmittingTask}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Complexity level"
              options={complexityOptions}
              value={complexity}
              onChange={(e) => setComplexity(e.target.value as Complexity)}
              disabled={isSubmittingTask}
            />
            <Select
              label="Assignee"
              options={assigneeOptions}
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              disabled={isSubmittingTask}
            />
          </div>
        </form>
      </Modal>
    </PageWrapper>
  );
};
