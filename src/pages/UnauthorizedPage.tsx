import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';

const UnauthorizedPage = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m0 0v2m0-2h2m-2 0H9m3-6a3 3 0 01-3-3V9a3 3 0 013-3h6a3 3 0 013 3v6a3 3 0 01-3 3H9z"
              />
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold text-secondary-100 mb-2">
            Access Denied
          </CardTitle>
          <CardDescription>
            You don't have permission to access this page
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-primary-100 p-4 rounded-lg">
            <h3 className="font-semibold text-secondary-100 mb-2">What happened?</h3>
            <p className="text-sm text-secondary-100/70">
              The page you're trying to access requires specific permissions.
              This could be because:
            </p>
            <ul className="mt-2 text-sm text-secondary-100/70 list-disc list-inside space-y-1">
              <li>You're not logged in</li>
              <li>Your account doesn't have the required role</li>
              <li>The page is restricted to administrators only</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={handleGoBack}
              className="flex-1"
            >
              Go Back
            </Button>
            <Button
              variant="primary"
              onClick={handleGoHome}
              className="flex-1"
            >
              Go to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UnauthorizedPage;
