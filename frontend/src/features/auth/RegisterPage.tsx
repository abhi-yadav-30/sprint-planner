import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store.ts';
import { UserRole } from '../../types';
import { Card } from '../../components/ui/Card.tsx';
import { Input } from '../../components/ui/Input.tsx';
import { Select } from '../../components/ui/Select.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Sparkles, Mail, Lock, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export const RegisterPage: React.FC = () => {
  const { register, error: authError, clearError } = useAuthStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.DEVELOPER);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('Please fill out all required fields');
      return;
    }

    setIsSubmitting(true);
    clearError();

    try {
      await register({ name, email, password, role });
      toast.success('Account successfully created!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || authError || 'Failed to register account');
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleOptions = [
    { value: UserRole.DEVELOPER, label: 'Software Developer' },
    { value: UserRole.SCRUM_MASTER, label: 'Scrum Master' },
    { value: UserRole.PRODUCT_OWNER, label: 'Product Owner' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-tr from-surface-950 via-slate-900 to-indigo-950/40">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

      <Card className="w-full max-w-md border border-white/10 bg-slate-900/60 dark:bg-slate-900/60 shadow-2xl relative z-10 p-8 flex flex-col gap-6 animate-fade-in backdrop-blur-xl">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl gradient-primary text-white shadow-lg mb-2">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Get Started
          </h2>
          <p className="text-sm text-slate-400">
            Create an account to manage your sprint cycles.
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="text"
            label="Full Name"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            required
            leftIcon={<UserIcon className="w-4 h-4 text-slate-500" />}
            className="bg-slate-800/50 border-slate-700/50 text-white focus:border-primary-500"
          />

          <Input
            type="email"
            label="Email Address"
            placeholder="john@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            required
            leftIcon={<Mail className="w-4 h-4 text-slate-500" />}
            className="bg-slate-800/50 border-slate-700/50 text-white focus:border-primary-500"
          />

          <Input
            type="password"
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isSubmitting}
            required
            leftIcon={<Lock className="w-4 h-4 text-slate-500" />}
            className="bg-slate-800/50 border-slate-700/50 text-white focus:border-primary-500"
          />

          <Select
            label="Workspace Role"
            options={roleOptions}
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            disabled={isSubmitting}
            className="bg-slate-800/50 border-slate-700/50 text-white focus:border-primary-500"
          />

          <Button
            type="submit"
            className="w-full mt-2 bg-gradient-to-r from-primary-500 to-indigo-600 border-none font-semibold text-white py-3"
            isLoading={isSubmitting}
          >
            Create Account
          </Button>
        </form>

        {/* Login Redirect */}
        <div className="text-center text-xs text-slate-400">
          <span>Already have an account? </span>
          <Link
            to="/login"
            className="text-primary-400 hover:text-primary-300 font-semibold underline transition-colors"
          >
            Sign In Instead
          </Link>
        </div>
      </Card>
    </div>
  );
};
