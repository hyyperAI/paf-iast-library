import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { auth } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';

const loginSchema = z.object({
  registrationNo: z.string().min(1, 'Registration number is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => {
      return auth.loginAdmin(data.registrationNo, data.password);
    },
    onSuccess: (response) => {
      if (response.success) {
        login(response.data.token, response.data.user);
        navigate('/admin');
      }
    },
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50">
      <Card className="w-full max-w-md" role="main" aria-label="Login form">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl" id="login-title">PAF-IAST Library - Admin Panel</CardTitle>
          <CardDescription id="login-description">Administrator Login</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="login-form" role="form">
            <Input
              label="Registration Number"
              placeholder="Enter registration number"
              {...register('registrationNo')}
              error={errors.registrationNo?.message}
              autoComplete="username"
              aria-required="true"
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              {...register('password')}
              error={errors.password?.message}
              autoComplete="current-password"
              aria-required="true"
            />

            <Button
              type="submit"
              className="w-full"
              isLoading={loginMutation.isPending}
              loadingText="Logging in..."
              disabled={loginMutation.isPending}
              aria-describedby="login-help-text"
            >
              Login as Admin
            </Button>

            <p id="login-help-text" className="text-center text-sm text-secondary-100/70 mt-4">
              Students can book directly at{' '}
              <a href="/book" className="text-secondary-100 hover:underline">
                /book
              </a>
            </p>

            {loginMutation.error && (
              <p className="text-red-600 text-sm text-center" role="alert" aria-live="polite">
                {loginMutation.error instanceof Error
                  ? loginMutation.error.message
                  : 'Login failed. Please check your credentials.'}
              </p>
            )}
          </form>

          {/* {!isAdmin && (
            <div className="mt-4 text-center">
              <p className="text-sm text-secondary-100/70">
                Don't have an account?{' '}
                <button
                  type="button"
                  className="text-secondary-100 hover:underline"
                  onClick={() => navigate('/register')}
                >
                  Register here
                </button>
              </p>
            </div>
          )} Commented out for student registration */}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
