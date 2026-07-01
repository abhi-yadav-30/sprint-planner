import React, { useState, useEffect } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper.tsx';
import { useAuthStore } from '../../store/auth.store.ts';
import { useProjectStore } from '../../store/project.store.ts';
import { Card } from '../../components/ui/Card.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Avatar } from '../../components/ui/Avatar.tsx';
import { Badge } from '../../components/ui/Badge.tsx';
import { Settings, User, Sliders, Users, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const { user } = useAuthStore();
  const { selectedProject, updateProject, addTeamMember } = useProjectStore();

  const [activeSubTab, setActiveSubTab] = useState('profile');

  // WSJF Config states
  const [importanceWeight, setImportanceWeight] = useState(0.35);
  const [urgencyWeight, setUrgencyWeight] = useState(0.30);
  const [timeCriticalityWeight, setTimeCriticalityWeight] = useState(0.20);
  const [effortWeight, setEffortWeight] = useState(0.15);
  const [isSubmittingWeights, setIsSubmittingWeights] = useState(false);

  // Team invite states
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('DEVELOPER');
  const [isAddingMember, setIsAddingMember] = useState(false);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    if (!memberEmail) {
      toast.error('Please enter a team member email address');
      return;
    }

    setIsAddingMember(true);
    try {
      await addTeamMember(selectedProject.id, memberEmail, memberRole);
      toast.success('Team member added successfully!');
      setMemberEmail('');
      setMemberRole('DEVELOPER');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'User with this email not found or already on the team');
    } finally {
      setIsAddingMember(false);
    }
  };

  // Sync weights on project select
  useEffect(() => {
    if (selectedProject) {
      setImportanceWeight(selectedProject.weightImportance ?? 0.35);
      setUrgencyWeight(selectedProject.weightUrgency ?? 0.30);
      setTimeCriticalityWeight(selectedProject.weightTimeCriticality ?? 0.20);
      setEffortWeight(selectedProject.weightEffort ?? 0.15);
    }
  }, [selectedProject]);

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    // Verify weights sum to 1.0 approximately
    const sum = importanceWeight + urgencyWeight + timeCriticalityWeight + effortWeight;
    if (Math.abs(sum - 1.0) > 0.01) {
      toast.error('The sum of all WSJF weights must equal 1.00!');
      return;
    }

    setIsSubmittingWeights(true);
    try {
      await updateProject(selectedProject.id, {
        weightImportance: importanceWeight,
        weightUrgency: urgencyWeight,
        weightTimeCriticality: timeCriticalityWeight,
        weightEffort: effortWeight,
      });
      toast.success('Prioritization model weights recalibrated successfully!');
    } catch (err) {
      toast.error('Failed to update WSJF configuration parameters');
    } finally {
      setIsSubmittingWeights(false);
    }
  };

  const menuItems = [
    { id: 'profile', label: 'User Profile', icon: <User className="w-4 h-4" /> },
    { id: 'prioritization', label: 'Prioritization Weights', icon: <Sliders className="w-4 h-4" /> },
    { id: 'team', label: 'Team Members', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <PageWrapper>
      {/* Title Header */}
      <div className="flex flex-col">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
          System Settings
        </h2>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Configure prioritization solver criteria, user credentials and team access controls
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Left Side Menu */}
        <div className="md:col-span-1 flex flex-col gap-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
                activeSubTab === item.id
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10'
                  : 'text-gray-500 hover:bg-gray-100/50 dark:hover:bg-surface-800/50 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>

        {/* Right Side Settings Form panels */}
        <div className="md:col-span-3">
          {activeSubTab === 'profile' && user && (
            <Card className="flex flex-col gap-6 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 border-b pb-3">
                User Credentials
              </h3>

              <div className="flex items-center gap-4">
                <Avatar name={user.name} size="lg" />
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {user.name}
                  </span>
                  <span className="text-xs text-gray-400">
                    Registered role: {user.role}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Email address" value={user.email} disabled />
                <Input label="Workspace Name" value="Primary Team Hub" disabled />
              </div>
            </Card>
          )}

          {activeSubTab === 'prioritization' && (
            <Card className="flex flex-col gap-6 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                  WSJF Optimization Weights
                </h3>
                <Badge variant="primary">ML Enhanced</Badge>
              </div>

              <span className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed max-w-xl">
                Scale weights to customize the backlog prioritization algorithm formula. **Note: The total sum of all weights must equal exactly 1.00.**
              </span>

              {selectedProject ? (
                <form onSubmit={handleSaveWeights} className="flex flex-col gap-6">
                  {/* Slider Importance */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
                      <span>Importance Weight</span>
                      <span className="font-mono text-primary-500">{(importanceWeight * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={importanceWeight}
                      onChange={(e) => setImportanceWeight(parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-200 dark:bg-surface-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>

                  {/* Slider Urgency */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
                      <span>Urgency Weight</span>
                      <span className="font-mono text-primary-500">{(urgencyWeight * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={urgencyWeight}
                      onChange={(e) => setUrgencyWeight(parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-200 dark:bg-surface-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>

                  {/* Slider Time Criticality */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
                      <span>Time Criticality Weight</span>
                      <span className="font-mono text-primary-500">{(timeCriticalityWeight * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={timeCriticalityWeight}
                      onChange={(e) => setTimeCriticalityWeight(parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-200 dark:bg-surface-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>

                  {/* Slider Effort */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
                      <span>Effort Penalty Weight</span>
                      <span className="font-mono text-primary-500">{(effortWeight * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={effortWeight}
                      onChange={(e) => setEffortWeight(parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-200 dark:bg-surface-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>

                  <div className="flex justify-between items-center bg-primary-500/5 p-4 rounded-xl border border-primary-500/10">
                    <div className="flex gap-2 items-center">
                      <Sparkles className="w-4 h-4 text-primary-500" />
                      <span className="text-xs text-gray-500 font-medium">Accumulated weight calibration:</span>
                    </div>
                    <span
                      className={`text-sm font-bold font-mono ${
                        Math.abs(importanceWeight + urgencyWeight + timeCriticalityWeight + effortWeight - 1.0) < 0.01
                          ? 'text-emerald-500'
                          : 'text-rose-500'
                      }`}
                    >
                      {(importanceWeight + urgencyWeight + timeCriticalityWeight + effortWeight).toFixed(2)} / 1.00
                    </span>
                  </div>

                  <Button
                    type="submit"
                    className="w-fit self-end font-semibold text-white px-6"
                    isLoading={isSubmittingWeights}
                    disabled={Math.abs(importanceWeight + urgencyWeight + timeCriticalityWeight + effortWeight - 1.0) > 0.01}
                  >
                    Calibrate Engine
                  </Button>
                </form>
              ) : (
                <span className="text-xs text-gray-400">Select a project first to adjust weights</span>
              )}
            </Card>
          )}

          {activeSubTab === 'team' && selectedProject && (
            <Card className="flex flex-col gap-6 border border-white/20 dark:border-surface-700/50 bg-white/60 dark:bg-surface-900/30">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 border-b pb-3">
                Agile Team Roster
              </h3>

              {/* Invite Form */}
              <form onSubmit={handleAddMember} className="flex flex-col sm:flex-row gap-4 items-end border-b pb-6">
                <div className="flex-1 w-full">
                  <Input
                    label="Email Address"
                    placeholder="colleague@company.com"
                    type="email"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                    className="bg-white/40 dark:bg-surface-900/40 text-sm"
                  />
                </div>
                <div className="w-full sm:w-48">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                    Project Role
                  </label>
                  <select
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                    className="w-full h-[40px] px-4 rounded-xl bg-white/40 dark:bg-surface-900/40 border border-gray-200 dark:border-surface-700/50 text-sm focus:border-primary-500 outline-none text-gray-800 dark:text-gray-200"
                  >
                    <option value="DEVELOPER" className="bg-white dark:bg-surface-900">Developer</option>
                    <option value="SCRUM_MASTER" className="bg-white dark:bg-surface-900">Scrum Master</option>
                    <option value="PRODUCT_OWNER" className="bg-white dark:bg-surface-900">Product Owner</option>
                  </select>
                </div>
                <Button
                  type="submit"
                  className="w-full sm:w-auto font-semibold text-white px-6 h-[40px] flex items-center justify-center"
                  isLoading={isAddingMember}
                >
                  Add Member
                </Button>
              </form>

              <div className="flex flex-col gap-4">
                {selectedProject.team?.members && selectedProject.team.members.length > 0 ? (
                  selectedProject.team.members.map((m: any) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-white/20 dark:border-surface-700/50 bg-white/40 dark:bg-surface-900/40"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={m.user.name} size="sm" />
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                            {m.user.name}
                          </span>
                          <span className="text-xs text-gray-400">
                            {m.user.email}
                          </span>
                        </div>
                      </div>
                      <Badge variant="primary">{m.role}</Badge>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-gray-400">No active team members linked.</span>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
