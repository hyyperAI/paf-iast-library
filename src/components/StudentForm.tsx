import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useStudent } from '../contexts/StudentContext';
import Button from './ui/Button';
import Input from './ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

const studentFormSchema = z.object({
  registrationNo: z.string()
    .min(1, 'Registration number is required')
    .regex(/^[0-9]{4}-[A-Z]{2,3}-[0-9]{3,4}$/, 'Invalid format (e.g., 2021-CS-123)'),
  name: z.string()
    .min(1, 'Name is required')
    .min(2, 'Name must have at least 2 words')
    .regex(/^[a-zA-Z\s]+$/, 'Name must contain only letters and spaces'),
  phoneNumber: z.string()
    .min(1, 'Phone number is required')
    .regex(/^\+92[0-9]{10}$/, 'Invalid format (use +92XXXXXXXXXX)'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  semester: z.string()
    .min(1, 'Semester is required'),
});

type StudentFormData = z.infer<typeof studentFormSchema>;

interface StudentFormProps {
  onComplete?: () => void;
}

const StudentForm = ({ onComplete }: StudentFormProps) => {
  const { setStudentData } = useStudent();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentFormSchema),
  });

  const onSubmit = async (data: StudentFormData) => {
    setStudentData(data);
    onComplete?.();
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Student Information</CardTitle>
        <CardDescription>
          Please provide your details to book a study room
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Registration Number"
            placeholder="2021-CS-123"
            {...register('registrationNo')}
            error={errors.registrationNo?.message}
          />

          <Input
            label="Full Name"
            placeholder="John Doe"
            {...register('name')}
            error={errors.name?.message}
          />

          <Input
            label="Phone Number"
            placeholder="+923001234567"
            {...register('phoneNumber')}
            error={errors.phoneNumber?.message}
          />

          <Input
            label="Email Address"
            placeholder="student@paf-iast.edu.pk"
            type="email"
            {...register('email')}
            error={errors.email?.message}
          />

          <div>
            <label className="block text-sm font-medium text-secondary-100 mb-1">
              Current Semester
            </label>
            <select
              {...register('semester')}
              className="flex h-10 w-full rounded-md border border-secondary-100/20 bg-primary-100 px-3 py-2 text-sm text-secondary-100 placeholder:text-secondary-100/50 focus:outline-none focus:ring-2 focus:ring-secondary-100 focus:ring-offset-2"
            >
              <option value="">Select semester</option>
              <option value="1st">1st Semester</option>
              <option value="2nd">2nd Semester</option>
              <option value="3rd">3rd Semester</option>
              <option value="4th">4th Semester</option>
              <option value="5th">5th Semester</option>
              <option value="6th">6th Semester</option>
              <option value="7th">7th Semester</option>
              <option value="8th">8th Semester</option>
            </select>
            {errors.semester && (
              <p className="mt-1 text-sm text-red-600">{errors.semester.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Continue to Booking
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default StudentForm;
