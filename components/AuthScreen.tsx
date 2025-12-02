import React, { useState } from 'react';
import { Wallet, LogIn, UserPlus, AlertCircle, Mail, Lock, User as UserIcon, ArrowLeft, CheckCircle } from 'lucide-react';
import { User } from '../types';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setIsForgotPassword(false);
    setError(null);
    setSuccess(null);
    setName('');
    setEmail('');
    setPassword('');
  };

  const toggleForgotPassword = () => {
    setIsForgotPassword(!isForgotPassword);
    setError(null);
    setSuccess(null);
    setPassword(''); 
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    // Simulate network delay
    setTimeout(() => {
      try {
        const usersJSON = localStorage.getItem('cashier_users');
        const users: any[] = usersJSON ? JSON.parse(usersJSON) : [];

        if (isForgotPassword) {
          // Reset Password Logic
          const userIndex = users.findIndex((u) => u.email === email);
          if (userIndex === -1) {
            throw new Error('No account found with this email.');
          }
          if (password.length < 6) {
            throw new Error('Password must be at least 6 characters.');
          }
          
          users[userIndex].password = password;
          localStorage.setItem('cashier_users', JSON.stringify(users));
          
          setSuccess('Password updated successfully. Please sign in.');
          setIsForgotPassword(false);
          setPassword('');
        } else if (isSignUp) {
          // Sign Up Logic
          if (users.find((u) => u.email === email)) {
            throw new Error('An account with this email already exists.');
          }
          if (password.length < 6) {
            throw new Error('Password must be at least 6 characters.');
          }
          const newUser = { name, email, password }; 
          users.push(newUser);
          localStorage.setItem('cashier_users', JSON.stringify(users));
          
          const userProfile: User = { name, email };
          localStorage.setItem('cashier_session', JSON.stringify(userProfile));
          onLogin(userProfile);
        } else {
          // Sign In Logic
          const user = users.find((u) => u.email === email && u.password === password);
          if (!user) {
            throw new Error('Invalid email or password.');
          }
          
          const userProfile: User = { name: user.name, email: user.email };
          localStorage.setItem('cashier_session', JSON.stringify(userProfile));
          onLogin(userProfile);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative border border-gray-100">
        
        {/* Header Section */}
        <div className="bg-gradient-to-br from-emerald-500 to-blue-600 p-8 text-center text-white pt-12 pb-10">
          <div className="bg-white/20 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-inner">
            <Wallet size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2 tracking-tight">Cashier</h1>
          <p className="text-blue-100 font-medium opacity-90">Smart Financial Management</p>
        </div>

        <div className="p-8 pt-6">
          <div className="flex items-center justify-center relative mb-6">
             {isForgotPassword && (
                <button 
                  onClick={toggleForgotPassword}
                  className="absolute left-0 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <ArrowLeft size={20} />
                </button>
             )}
             <h2 className="text-xl font-bold text-gray-800 text-center">
              {isForgotPassword ? 'Reset Password' : (isSignUp ? 'Create Account' : 'Welcome Back')}
            </h2>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-5 text-sm flex items-start gap-2 animate-in fade-in slide-in-from-top-2 border border-red-100">
              <AlertCircle size={18} className="min-w-[18px] mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl mb-5 text-sm flex items-start gap-2 animate-in fade-in slide-in-from-top-2 border border-emerald-100">
              <CheckCircle size={18} className="min-w-[18px] mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && !isForgotPassword && (
              <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-300">
                <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
                <div className="relative group">
                  <UserIcon className="absolute left-3 top-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    placeholder="Ubaidi Hasan"
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center ml-1">
                 <label className="text-sm font-medium text-gray-700">
                   {isForgotPassword ? 'New Password' : 'Password'}
                 </label>
                 {!isSignUp && !isForgotPassword && (
                   <button
                     type="button"
                     onClick={toggleForgotPassword}
                     className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                   >
                     Forgot Password?
                   </button>
                 )}
              </div>
              <div className="relative group">
                <Lock className="absolute left-3 top-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-medium py-3 rounded-xl transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                  Please wait...
                </span>
              ) : (
                <>
                  {isForgotPassword ? (
                    'Reset Password'
                  ) : isSignUp ? (
                    <>
                      <UserPlus size={18} /> Sign Up
                    </>
                  ) : (
                    <>
                      <LogIn size={18} /> Sign In
                    </>
                  )}
                </>
              )}
            </button>
          </form>

          {!isForgotPassword && (
            <div className="mt-8 text-center text-sm text-gray-500">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={toggleMode}
                className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all"
              >
                {isSignUp ? 'Log In' : 'Sign Up'}
              </button>
            </div>
          )}
          
          {isForgotPassword && (
             <div className="mt-8 text-center text-sm text-gray-500">
               Remember your password?{' '}
               <button
                 onClick={toggleForgotPassword}
                 className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all"
               >
                 Log In
               </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};