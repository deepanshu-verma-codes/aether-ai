'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User as UserIcon, Lock, Camera, LogOut, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        setName(session.user.user_metadata?.full_name || '');
      }
      setLoading(false);
    });
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });

    try {
      const updates: any = {};
      
      if (name !== user?.user_metadata?.full_name) {
        updates.data = { full_name: name };
      }
      if (password) {
        updates.password = password;
      }

      if (Object.keys(updates).length === 0) {
        setMessage({ text: 'No changes to save.', type: 'info' });
        setSaving(false);
        return;
      }

      const { error } = await supabase.auth.updateUser(updates);

      if (error) throw error;
      
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setPassword(''); // Clear password field after update
    } catch (error: any) {
      setMessage({ text: error.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-white">
        <Loader2 className="w-8 h-8 animate-spin text-white/50" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background flex flex-col relative overflow-hidden font-sans">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-500/20 blur-[120px] -z-10 rounded-[100%]" />

      <div className="w-full max-w-3xl mx-auto px-6 py-12 relative z-10 flex-1 flex flex-col">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <Link href="/" className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-2xl font-heading font-bold text-white tracking-tight">Account Settings</h1>
        </header>

        {/* Content */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex-1"
        >
          <form onSubmit={handleUpdateProfile} className="space-y-10">
            
            {/* Avatar Section */}
            <div className="flex flex-col items-center sm:flex-row sm:items-start gap-8 border-b border-white/10 pb-10">
              <div className="relative group cursor-pointer">
                <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  <UserIcon className="w-10 h-10 text-white/50 group-hover:opacity-0 transition-opacity" />
                </div>
                <div className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                  <Camera className="w-6 h-6 text-white mb-1" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white">Upload</span>
                </div>
              </div>
              <div className="text-center sm:text-left flex-1 space-y-2 pt-2">
                <h3 className="text-xl font-bold text-white">Profile Picture</h3>
                <p className="text-sm text-white/40">Upload a new avatar. Recommended size is 256x256px.</p>
                <div className="mt-4 pt-2">
                  <button type="button" className="text-xs font-bold uppercase tracking-widest bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">
                    Choose Image
                  </button>
                </div>
              </div>
            </div>

            {/* Input Sections */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/50 uppercase tracking-[0.1em] ml-2">Full Name</label>
                  <div className="relative group/input">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within/input:text-white transition-colors" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all text-sm text-white placeholder:text-white/30"
                      placeholder="Your Name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/50 uppercase tracking-[0.1em] ml-2">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-4 py-4 bg-white/5 border border-white/5 rounded-2xl text-sm text-white/40 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-[10px] text-white/30 ml-2">Email cannot be changed directly.</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white/50 uppercase tracking-[0.1em] ml-2">New Password</label>
                <div className="relative group/input">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within/input:text-white transition-colors" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all text-sm text-white placeholder:text-white/30"
                    placeholder="Leave blank to keep current password"
                  />
                </div>
              </div>
            </div>

            {message.text && (
              <div className={`p-4 rounded-xl border text-sm font-medium ${
                message.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                'bg-blue-500/10 border-blue-500/20 text-blue-400'
              }`}>
                {message.text}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-white/10 gap-4">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-full text-sm font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Log Out Everywhere
              </button>
              
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-8 py-4 bg-white text-black rounded-full font-bold text-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
