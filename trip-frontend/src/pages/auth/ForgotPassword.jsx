import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, KeyRound, AlertCircle, Loader2 } from 'lucide-react';
import { authApi, extractErrorMessage } from '../../services/api';
import { Button } from '../../components/common/UI';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.forgotPassword(email.trim());
      setResult(res);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-24 pb-12 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-3">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Forgot Password</h1>
          <p className="text-sm text-slate-500 mt-1">Enter your registered email to request a reset token.</p>
        </div>

        {result ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900">
              <p className="font-semibold">{result.message}</p>
              {result.resetToken && (
                <div className="mt-3 p-3 bg-white rounded-lg border border-teal-100 text-xs font-mono break-all">
                  Sandbox Token: {result.resetToken}
                </div>
              )}
            </div>
            {result.resetToken && (
              <Link
                to={`/reset-password?token=${encodeURIComponent(result.resetToken)}`}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
              >
                Continue to Reset Password <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link to="/login" className="block text-center text-sm font-semibold text-slate-600 hover:text-slate-900">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-teal-500"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Requesting...</> : 'Request Reset Token'}
            </Button>
            <Link to="/login" className="block text-center text-sm font-semibold text-slate-500 hover:text-slate-800 pt-2">
              Back to Login
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
