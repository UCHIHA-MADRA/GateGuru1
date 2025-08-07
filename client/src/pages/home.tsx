import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/ThemeProvider";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect } from "react";
import { useLocation } from "wouter";
import {
  GraduationCap,
  TrendingUp,
  Target,
  Clock,
  Moon,
  Sun,
  Play,
  BarChart3,
  Calendar,
  Trophy,
  Flame,
  BookOpen,
  Calculator,
  Code,
  Database,
  Brain,
  Search,
  ChartBar,
} from "lucide-react";
import type { Subject, UserProgress, User } from "@shared/schema";

export default function Home() {
  const { user, isLoading: authLoading } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();

  const { data: subjects, isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
    retry: false,
  });

  const { data: userProgress, isLoading: progressLoading } = useQuery<
    UserProgress[]
  >({
    queryKey: ["/api/user-progress"],
    retry: false,
  });

  // Initialize subjects if none exist
  const initSubjectsMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/init-subjects");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to initialize subjects",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (subjects && subjects.length === 0) {
      initSubjectsMutation.mutate();
    }
  }, [subjects]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/login");
    }
  }, [authLoading, user, setLocation]);

  // Don't render if still loading or no user
  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const getSubjectIcon = (slug: string) => {
    const iconMap = {
      "probability-statistics": ChartBar,
      "linear-algebra": Calculator,
      "calculus-optimization": BookOpen,
      "programming-dsa": Code,
      "database-management": Database,
      "machine-learning": Brain,
      "ai-search-logic": Search,
    };
    return iconMap[slug as keyof typeof iconMap] || BookOpen;
  };

  const getProgressForSubject = (subjectId: string) => {
    if (!userProgress) return null;
    return userProgress.find((p: UserProgress) => p.subjectId === subjectId);
  };

  const getTotalStats = () => {
    if (!userProgress) return { attempted: 0, correct: 0, accuracy: 0 };

    const totals = userProgress.reduce(
      (acc: any, progress: UserProgress) => ({
        attempted: acc.attempted + (progress.questionsAttempted || 0),
        correct: acc.correct + (progress.questionsCorrect || 0),
      }),
      { attempted: 0, correct: 0 }
    );

    const accuracy =
      totals.attempted > 0 ? (totals.correct / totals.attempted) * 100 : 0;
    return { ...totals, accuracy };
  };

  const totalStats = getTotalStats();
  const maxStreak = userProgress
    ? Math.max(...userProgress.map((p: UserProgress) => p.streak || 0))
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold text-blue-600">GateGuru</h1>
              </div>
              <Badge variant="secondary" className="hidden md:flex">
                70,000+ GATE Questions
              </Badge>
            </div>

            <nav className="hidden md:flex items-center space-x-6">
              <a
                href="/dashboard"
                className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition-colors"
              >
                Dashboard
              </a>
              <a
                href="#"
                className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition-colors"
              >
                Practice
              </a>
              <a
                href="#"
                className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition-colors"
              >
                Analytics
              </a>
              <a
                href="#"
                className="text-gray-700 dark:text-gray-300 hover:text-blue-600 transition-colors"
              >
                Mock Tests
              </a>
            </nav>

            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>

              <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-2">
                {user?.profileImageUrl && (
                  <img
                    src={user.profileImageUrl}
                    alt="User avatar"
                    className="w-8 h-8 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {user?.firstName || user?.email || "User"}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => (window.location.href = "/api/logout")}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h2 className="text-3xl font-bold mb-2">
                Welcome back, {user?.firstName || "Student"}!
              </h2>
              <p className="text-blue-100 mb-4">
                Continue your GATE preparation journey
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-4 w-4" />
                  <span>
                    {totalStats.attempted.toLocaleString()} questions solved
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4" />
                  <span>{totalStats.accuracy.toFixed(1)}% accuracy</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Flame className="h-4 w-4" />
                  <span>{maxStreak}-day streak</span>
                </div>
              </div>
            </div>
            <div className="mt-4 md:mt-0">
              <Button
                className="bg-white text-blue-600 hover:bg-gray-50"
                onClick={() => setLocation("/practice")}
              >
                <Play className="h-4 w-4 mr-2" />
                Start Practice
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>GATE Subjects</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {subjectsLoading
                  ? Array.from({ length: 7 }).map((_, i) => (
                      <div key={i} className="p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Skeleton className="h-6 w-6" />
                          <div className="flex-1">
                            <Skeleton className="h-4 w-24 mb-1" />
                            <Skeleton className="h-3 w-16" />
                          </div>
                        </div>
                      </div>
                    ))
                  : subjects?.map((subject: Subject) => {
                      const IconComponent = getSubjectIcon(subject.slug);
                      const progress = getProgressForSubject(subject.id);
                      const progressPercentage = progress
                        ? ((progress.questionsAttempted || 0) / 10000) * 100
                        : 0;

                      return (
                        <div
                          key={subject.id}
                          className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                            progressPercentage > 0
                              ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                              : ""
                          }`}
                          onClick={() =>
                            setLocation(`/practice?subject=${subject.id}`)
                          }
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <IconComponent
                                className={`h-5 w-5 ${
                                  progressPercentage > 0
                                    ? "text-blue-600"
                                    : "text-gray-400"
                                }`}
                              />
                              <div>
                                <div className="font-medium text-gray-900 dark:text-white text-sm">
                                  {subject.name}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {progress?.questionsAttempted || 0}/{subject.totalQuestions.toLocaleString()}
                                  solved
                                </div>
                              </div>
                            </div>
                            <Badge
                              variant={
                                progressPercentage > 0 ? "default" : "secondary"
                              }
                              className="text-xs"
                            >
                              {progressPercentage.toFixed(1)}%
                            </Badge>
                          </div>
                        </div>
                      );
                    })}

                <div className="pt-4 border-t">
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => setLocation("/practice")}
                  >
                    <Target className="h-4 w-4 mr-2" />
                    Random Practice
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-emerald-600">
                        {totalStats.correct.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Correct Answers
                      </div>
                    </div>
                    <Trophy className="h-8 w-8 text-emerald-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {totalStats.accuracy.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Accuracy
                      </div>
                    </div>
                    <Target className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-orange-600">
                        {maxStreak.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Day Streak
                      </div>
                    </div>
                    <Flame className="h-8 w-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Progress */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Recent Progress</CardTitle>
                <CardDescription>
                  Your performance across different subjects
                </CardDescription>
              </CardHeader>
              <CardContent>
                {progressLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-2 w-full" />
                      </div>
                    ))}
                  </div>
                ) : userProgress && userProgress.length > 0 ? (
                  <div className="space-y-4">
                    {userProgress.slice(0, 5).map((progress: UserProgress) => {
                      const subject = subjects?.find(
                        (s: Subject) => s.id === progress.subjectId
                      );
                      if (!subject) return null;

                      const percentage =
                        ((progress.questionsAttempted || 0) / 10000) * 100;
                      const accuracy = progress.questionsAttempted
                        ? ((progress.questionsCorrect || 0) /
                            progress.questionsAttempted) *
                          100
                        : 0;

                      return (
                        <div key={progress.id} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">
                              {subject.name}
                            </span>
                            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                              <span>
                                {progress.questionsAttempted || 0} questions
                              </span>
                              <span>•</span>
                              <span>{accuracy.toFixed(1)}% accuracy</span>
                            </div>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Start practicing to see your progress here</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Achievement Section */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Achievements</CardTitle>
                <CardDescription>Celebrate your milestones</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {maxStreak >= 5 && (
                    <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                      <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                        <Flame className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {maxStreak} Day Streak
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Keep it up!
                        </div>
                      </div>
                    </div>
                  )}

                  {totalStats.attempted >= 1000 && (
                    <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                        <Trophy className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          Problem Solver
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {totalStats.attempted.toLocaleString()}+ questions
                        </div>
                      </div>
                    </div>
                  )}

                  {totalStats.attempted === 0 && (
                    <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
                      <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Start solving questions to unlock achievements</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
