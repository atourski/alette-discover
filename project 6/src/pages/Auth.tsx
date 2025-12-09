import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export function Auth() {
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = isSignUp
        ? await signUp(email, password)
        : await signIn(email, password);

      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-dvh bg-[#FAF9F7] flex items-center justify-center p-6"
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))'
      }}
    >
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <svg width="48" height="48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 100V35C8 15.67 23.67 0 43 0V100H8Z" fill="#C4745A"/>
              <path d="M57 100V0C76.33 0 92 15.67 92 35V100H57Z" fill="#C4745A"/>
            </svg>
          </div>

          <h1
            className="text-2xl text-[#C4745A] tracking-wide mb-1"
            style={{ fontFamily: 'Marcellus, serif' }}
          >
            Alette
          </h1>

          <p className="text-sm font-medium text-[#4A6156] mb-4">
            Discover
          </p>

          <p className="text-sm text-[#A8A29E]">
            Find your next<br />
            renovation opportunity
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E2DE] p-6">
          <h2 className="text-xl font-medium text-[#1C1917] mb-6">
            {isSignUp ? 'Create account' : 'Welcome back'}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-[#C97564]/10 text-[#C97564] text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1C1917] mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DE] text-sm text-[#1C1917] placeholder:text-[#C1B8AE] focus:outline-none focus:border-[#C1B8AE] transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1C1917] mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DE] text-sm text-[#1C1917] placeholder:text-[#C1B8AE] focus:outline-none focus:border-[#C1B8AE] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#C4745A] text-white font-medium hover:bg-[#B5654B] transition-colors disabled:opacity-50"
            >
              {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-[#A8A29E] mt-6">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-[#C4745A] font-medium"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
