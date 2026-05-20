import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { forgotPasswordSchema } from '../../validations/auth';
import api from '../../api/axios';

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: data.email });
      setSent(true);
      toast.success('Reset link sent if email exists');
    } catch {
      // handled by interceptor
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="card text-center">
        <h2 className="text-xl font-semibold mb-2">Check Your Email</h2>
        <p className="text-gray-500 mb-4">If an account exists, a password reset link has been sent.</p>
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="text-xl font-semibold mb-2 text-center">Forgot Password</h2>
      <p className="text-sm text-gray-500 text-center mb-6">Enter your email and we'll send you a reset link.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" {...register('email')} className="input-field" placeholder="you@example.com" />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Send Reset Link'}
        </button>
      </form>
      <Link to="/login" className="flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-gray-700 mt-4">
        <ArrowLeft className="w-4 h-4" /> Back to Login
      </Link>
    </div>
  );
};

export default ForgotPassword;
