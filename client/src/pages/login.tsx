import React from 'react';
import { Link, useLocation } from 'wouter';
import { FcGoogle } from 'react-icons/fc';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Login: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  const handleDevLogin = () => {
    window.location.href = '/api/auth/dev-login';
  };

  const handleGoToDashboard = () => {
    setLocation('/dashboard');
  };

  // If user is already authenticated, show a different view
  if (isAuthenticated && user) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Header */}
        <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2">
                  <GraduationCap className="h-8 w-8 text-blue-600" />
                  <h1 className="text-2xl font-bold text-blue-600">GateGuru</h1>
              </Link>
            </div>
          </div>
        </header>

        {/* Already Logged In Card */}
        <div className="flex-grow flex items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              <CardTitle className="text-2xl font-bold">Already Logged In</CardTitle>
              <CardDescription>
                Welcome back, {user.firstName || user.email}!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  You are already signed in to GateGuru.
                </p>
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700" 
                  onClick={handleGoToDashboard}
                >
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button 
                variant="ghost" 
                onClick={() => window.location.href = '/api/logout'}
                className="text-gray-500 hover:text-gray-700"
              >
                Sign Out
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
                <GraduationCap className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold text-blue-600">GateGuru</h1>
            </Link>
          </div>
        </div>
      </header>

      {/* Login Card */}
      <div className="flex-grow flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold">Welcome to GateGuru</CardTitle>
            <CardDescription>
              Sign in to access your personalized GATE exam preparation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full flex items-center justify-center gap-2 py-6" 
                onClick={handleGoogleLogin}
              >
                <FcGoogle className="h-5 w-5" />
                <span>Sign in with Google</span>
              </Button>
            </div>
            
            {process.env.NODE_ENV === 'development' && (
              <div className="pt-4 text-center text-sm text-gray-500 dark:text-gray-400">
                <p>Development Mode</p>
                <Button 
                  variant="link" 
                  onClick={handleDevLogin}
                  className="underline hover:text-primary p-0 h-auto"
                >
                  Use Dev Login
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-2 text-center text-sm text-gray-600 dark:text-gray-400">
            <p>
              By signing in, you agree to our{' '}
              <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link>{' '}
              and{' '}
              <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Login;