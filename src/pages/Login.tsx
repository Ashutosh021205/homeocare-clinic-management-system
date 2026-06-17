import React, { useState } from 'react';
import { api } from '../services/api.js';
import { ShieldCheck, Lock, User, Flame, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.login(username, password);
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Incorrect credentials. Hint: use doctor/password123 or assistant/password123.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative p-4 overflow-hidden">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-teal-200/40 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[0%] right-[-10%] w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl" />

      <div className="w-full max-w-md bg-white border border-slate-100 rounded-3xl shadow-2xl p-8 relative z-10 transition-transform duration-300">
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-teal-500 flex items-center justify-center shadow-xl shadow-teal-500/20 text-white mb-4">
            <Flame size={28} className="text-white fill-white/10" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">HomeoCare™</h1>
          <p className="text-xs text-slate-400 mt-1 uppercase font-semibold tracking-wider">Clinic Management System</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50/70 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5" htmlFor="username">
              Username
            </label>
            <div className="relative flex items-center">
              <User className="absolute left-3.5 text-slate-400" size={16} />
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="doctor or assistant"
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/10 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5" htmlFor="password">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 text-slate-400" size={16} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/10 text-xs font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-slate-450 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-500 text-white py-3 rounded-xl font-bold text-xs tracking-wide hover:bg-teal-600 transition-colors shadow-lg shadow-teal-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:bg-teal-350"
          >
            {loading ? (
              <div className="h-4 w-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck size={16} />
                <span>Verify & Enter Clinic</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center gap-1.5 text-[10px] text-slate-400 font-medium">
          <p>Mock Staff Credentials for assessment:</p>
          <div className="flex gap-4 font-semibold text-slate-500">
            <span>Doctor: doctor / password123</span>
            <span>Assistant: assistant / password123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
