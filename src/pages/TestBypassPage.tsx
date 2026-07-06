import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';

const TestBypassPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const mockStudentUser = {
    id: '1',
    registrationNo: '2021-CS-TEST',
    name: 'Test Student',
    email: 'test@paf-iast.edu.pk',
    phoneNumber: '+923001234567',
    semester: '8th',
    role: 'STUDENT' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockAdminUser = {
    id: '2',
    registrationNo: 'ADMIN-TEST',
    name: 'Test Admin',
    email: 'admin@paf-iast.edu.pk',
    phoneNumber: '+923007654321',
    semester: '',
    role: 'ADMIN' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const handleStudentLogin = () => {
    login('mock-student-token', mockStudentUser);
    navigate('/student');
  };

  const handleAdminLogin = () => {
    login('mock-admin-token', mockAdminUser);
    navigate('/admin');
  };

  const handleClearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  useEffect(() => {
    console.log('🧪 Test Bypass Page Loaded');
    console.log('Use this page to bypass authentication for testing');
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">🧪 Testing Bypass</CardTitle>
          <CardDescription>Authentication bypass for testing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-secondary-100/70 text-center mb-4">
            This page allows you to bypass login during testing
          </p>

          <Button
            onClick={handleStudentLogin}
            variant="primary"
            className="w-full"
          >
            Login as Student
          </Button>

          <Button
            onClick={handleAdminLogin}
            variant="secondary"
            className="w-full"
          >
            Login as Admin
          </Button>

          <div className="border-t pt-4">
            <Button
              onClick={handleClearAuth}
              variant="ghost"
              className="w-full"
            >
              Clear Authentication
            </Button>
          </div>

          <div className="bg-primary-100 p-3 rounded-lg text-xs text-secondary-100/80">
            <strong>Testing URLs:</strong>
            <br />
            Direct: /student, /admin
            <br />
            This bypass: /test-bypass
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestBypassPage;
