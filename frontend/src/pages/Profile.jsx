import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { User, Mail, Calendar, Shield, Sprout, LogOut, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/auth/profile');
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Farmer Profile</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your account information and preferences</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-gray-100">
            <div className="w-20 h-20 bg-primary-100 rounded-3xl flex items-center justify-center text-primary-700 font-black text-3xl shadow-sm">
              {profile?.full_name?.charAt(0) || user?.username?.charAt(0)?.toUpperCase() || 'F'}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-black text-gray-900">{profile?.full_name || user?.username}</h2>
              <p className="text-sm text-gray-500 font-medium">@{profile?.username || user?.username}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 mt-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Farmer Account
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase mb-1">
                <User className="w-4 h-4 text-primary-600" /> Username
              </div>
              <div className="text-base font-bold text-gray-900">{profile?.username || '—'}</div>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase mb-1">
                <Mail className="w-4 h-4 text-primary-600" /> Email Address
              </div>
              <div className="text-base font-bold text-gray-900">{profile?.email || '—'}</div>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase mb-1">
                <Calendar className="w-4 h-4 text-primary-600" /> Member Since
              </div>
              <div className="text-base font-bold text-gray-900">
                {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Active Member'}
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase mb-1">
                <Shield className="w-4 h-4 text-primary-600" /> Data Privacy &amp; Storage
              </div>
              <div className="text-base font-bold text-gray-900">Encrypted Local SQLite Database</div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center">
            <p className="text-xs text-gray-500">
              Your agricultural calculations are private to your authenticated session.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl flex items-center gap-2 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
