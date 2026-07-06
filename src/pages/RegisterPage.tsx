import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { auth } from '../lib/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';

const registerSchema = z.object({
  registrationNo: z.string().min(1, 'Registration number is required'),
  phoneNumber: z.string().min(1, 'Phone number is required'),
  email: z.string().email('Invalid email address'),
  semester: z.string().min(1, 'Semester is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterPage = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterFormData) => auth.register(data),
    onSuccess: () => {
      toast.success('Registration successful! Please login.');
      navigate('/login');
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Student Registration</CardTitle>
          <CardDescription>Create a new account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Registration Number"
              placeholder="e.g., 2021-CS-001"
              {...register('registrationNo')}
              error={errors.registrationNo?.message}
            />

            <Input
              label="Phone Number"
              placeholder="e.g., +923001234567"
              {...register('phoneNumber')}
              error={errors.phoneNumber?.message}
            />

            <Input
              label="Email"
              type="email"
              placeholder="your.email@paf-iast.edu.pk"
              {...register('email')}
              error={errors.email?.message}
            />

            <Input
              label="Semester"
              placeholder="e.g., 6th"
              {...register('semester')}
              error={errors.semester?.message}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Minimum 6 characters"
              {...register('password')}
              error={errors.password?.message}
            />

            <Button
              type="submit"
              className="w-full"
              isLoading={registerMutation.isPending}
              disabled={registerMutation.isPending}
            >
              Register
            </Button>

            {registerMutation.error && (
              <p className="text-red-600 text-sm text-center">
                {registerMutation.error instanceof Error
                  ? registerMutation.error.message
                  : 'Registration failed. Please try again.'}
              </p>
            )}
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-secondary-100/70">
              Already have an account?{' '}
              <button
                type="button"
                className="text-secondary-100 hover:underline"
                onClick={() => navigate('/login')}
              >
                Login here
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterPage;
