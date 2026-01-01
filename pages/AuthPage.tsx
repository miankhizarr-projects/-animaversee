// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabase';

const AuthPage: React.FC = () => {
  // Fix: Used React.useState after changing to namespace import.
  const [isLogin, setIsLogin] = React.useState(true);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const navigate = useNavigate();

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!isLogin) { // Sign Up
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
      if (username.length < 3) {
        setError("Username must be at least 3 characters.");
        setLoading(false);
        return;
      }
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                username: username
            }
        }
      });

      if (signUpError) {
        setError(signUpError.message);
      } else {
        alert('Check your email for the confirmation link!');
        setIsLogin(true); // Switch to login view after successful signup request
      }
    } else { // Login
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
      } else {
        navigate('/'); // Navigate to home on successful login
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <div className="w-full max-w-md p-8 space-y-6 bg-background-secondary rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-center text-accent">
          {isLogin ? 'Welcome Back!' : 'Create Account'}
        </h1>
        
        <form onSubmit={handleAuthAction} className="space-y-4">
          {!isLogin && (
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-text-secondary">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md text-sm shadow-sm placeholder-text-muted
                          focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md text-sm shadow-sm placeholder-text-muted
                        focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-text-secondary">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md text-sm shadow-sm placeholder-text-muted
                        focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>
          {!isLogin && (
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-text-secondary">Confirm Password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md text-sm shadow-sm placeholder-text-muted
                          focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </div>
          )}

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-hover disabled:bg-gray-400"
            >
              {loading ? (isLogin ? 'Logging in...' : 'Signing up...') : (isLogin ? 'Login' : 'Sign Up')}
            </button>
          </div>
        </form>
        
        <p className="text-center text-sm text-text-muted">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => { setIsLogin(!isLogin); setError(null); }} className="font-medium text-accent hover:text-accent-hover ml-1">
            {isLogin ? 'Sign up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
