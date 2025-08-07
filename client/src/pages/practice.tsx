import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  GraduationCap,
  Clock,
  BookOpen,
  Flag,
  ChevronLeft,
  ChevronRight,
  Check,
  ExternalLink,
  Tag,
  Pause,
  Play,
  Download,
} from "lucide-react";
import type { Question, Subject, User } from "@shared/schema";

export default function Practice() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [timeRemaining, setTimeRemaining] = useState(30 * 60); // 30 minutes
  const [isPaused, setIsPaused] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    skipped: 0,
  });
  const [questionOffset, setQuestionOffset] = useState(0);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);

  const { data: subjects } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
    retry: false,
  });

  // Get subject from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const subjectId = urlParams.get("subject");

  const { data: questionsData, isLoading: questionsLoading } = useQuery<Question[]>({
    queryKey: ["/api/questions/random", subjectId],
    queryFn: () => {
      const url = subjectId
        ? `/api/questions/random?limit=20&subjectId=${subjectId}`
        : "/api/questions/random?limit=20";
      return apiRequest("GET", url).then((res) => res.json());
    },
    retry: false,
  });

  const questions = questionsData || [];

  // Update all questions when new questions are loaded
  useEffect(() => {
    if (questionsData) {
      setAllQuestions((prev) => {
        const newQuestions = [...prev];
        questionsData.forEach((q) => {
          if (!newQuestions.find((existing) => existing.id === q.id)) {
            newQuestions.push(q);
          }
        });
        return newQuestions;
      });
    }
  }, [questionsData]);

  // Timer effect
  useEffect(() => {
    if (isPaused || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, timeRemaining]);

  const submitAnswerMutation = useMutation({
    mutationFn: async ({
      questionId,
      answer,
    }: {
      questionId: string;
      answer: string;
    }) => {
      const response = await apiRequest("POST", "/api/user-answers", {
        questionId,
        selectedAnswer: answer,
        isCorrect: answer === currentQuestion?.correctAnswer,
        timeSpent: 90, // Mock time spent
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.isCorrect) {
        setSessionStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
        toast({
          title: "Correct!",
          description: "Well done, moving to next question.",
          variant: "default",
        });
      } else {
        setSessionStats((prev) => ({ ...prev, incorrect: prev.incorrect + 1 }));
        toast({
          title: "Incorrect",
          description: `The correct answer was: ${currentQuestion?.correctAnswer}`,
          variant: "destructive",
        });
      }
      nextQuestion();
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
        description: "Failed to submit answer",
        variant: "destructive",
      });
    },
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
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
  }, [user, authLoading, toast]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Skeleton className="h-8 w-8 rounded-full mx-auto mb-4" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  const currentQuestion = allQuestions[currentQuestionIndex];
  const currentSubject = subjects?.find(
    (s: Subject) => s.id === currentQuestion?.subjectId
  );
  const progressPercentage =
    allQuestions.length > 0
      ? ((currentQuestionIndex + 1) / allQuestions.length) * 100
      : 0;

  const loadMoreQuestions = async () => {
    try {
      const newOffset = questionOffset + 20;
      const url = subjectId
        ? `/api/questions/random?limit=20&subjectId=${subjectId}&offset=${newOffset}`
        : `/api/questions/random?limit=20&offset=${newOffset}`;

      const response = await apiRequest("GET", url);
      const newQuestionsData = await response.json();

      setAllQuestions((prev) => [...prev, ...newQuestionsData]);
      setQuestionOffset(newOffset);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load more questions",
        variant: "destructive",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const nextQuestion = () => {
    setSelectedAnswer("");
    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Load more questions if available
      if (allQuestions.length < 100) { // Simple limit for now
        loadMoreQuestions();
      } else {
        toast({
          title: "Practice Complete!",
          description: `Final Score: ${sessionStats.correct}/${allQuestions.length}`,
        });
      }
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      setSelectedAnswer("");
    }
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      toast({
        title: "No answer selected",
        description: "Please select an answer before submitting.",
        variant: "destructive",
      });
      return;
    }

    if (currentQuestion) {
      submitAnswerMutation.mutate({
        questionId: currentQuestion.id,
        answer: selectedAnswer,
      });
    }
  };

  const skipQuestion = () => {
    setSessionStats((prev) => ({ ...prev, skipped: prev.skipped + 1 }));
    nextQuestion();
  };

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
              <Badge variant="secondary">Practice Session</Badge>
            </div>

            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/")}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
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
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Practice Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {subjectId && subjects
                    ? subjects.find((s) => s.id === subjectId)?.name
                    : currentSubject?.name || "Random"}{" "}
                  Practice
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatTime(timeRemaining)} remaining</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <BookOpen className="h-4 w-4" />
                    <span>
                      Question {currentQuestionIndex + 1} of{" "}
                      {allQuestions.length}
                      {allQuestions.length < 100 && " (more available)"}
                    </span>
                  </span>
                  {currentQuestion && (
                    <Badge variant="outline">
                      {currentQuestion.difficulty}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3 mt-4 md:mt-0">
                <Button variant="ghost" size="sm" title="Bookmark question">
                  <BookOpen className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" title="Flag for review">
                  <Flag className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPaused(!isPaused)}
                >
                  {isPaused ? (
                    <Play className="h-4 w-4 mr-2" />
                  ) : (
                    <Pause className="h-4 w-4 mr-2" />
                  )}
                  {isPaused ? "Resume" : "Pause"}
                </Button>
              </div>
            </div>

            <Progress value={progressPercentage} className="h-2" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Question Area */}
          <div className="lg:col-span-3">
            {questionsLoading ? (
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-24 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4 mb-6" />
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : currentQuestion ? (
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle>Question {currentQuestionIndex + 1}</CardTitle>
                    <Badge variant="secondary">
                      GATE {currentQuestion.year}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none text-gray-800 dark:text-gray-200 mb-6">
                    {currentQuestion.title && (
                      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
                        {currentQuestion.title}
                      </h3>
                    )}
                    <p className="mb-4 leading-relaxed">
                      {currentQuestion.content}
                    </p>

                    {currentQuestion.topic && (
                      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Topic:
                        </p>
                        <p className="text-sm">{currentQuestion.topic}</p>
                      </div>
                    )}
                  </div>

                  <RadioGroup
                    value={selectedAnswer}
                    onValueChange={setSelectedAnswer}
                  >
                    <div className="space-y-3">
                      {Array.isArray(currentQuestion.options) &&
                        currentQuestion.options.map(
                          (option: string, index: number) => {
                            const optionLabel = String.fromCharCode(65 + index); // A, B, C, D
                            return (
                              <div
                                key={index}
                                className="flex items-start space-x-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                              >
                                <RadioGroupItem
                                  value={option}
                                  id={`option-${index}`}
                                  className="mt-1"
                                />
                                <Label
                                  htmlFor={`option-${index}`}
                                  className="flex-1 cursor-pointer"
                                >
                                  <div className="font-medium text-gray-900 dark:text-white">
                                    {optionLabel})
                                  </div>
                                  <div className="text-gray-700 dark:text-gray-300 mt-1">
                                    {option}
                                  </div>
                                </Label>
                              </div>
                            );
                          }
                        )}
                    </div>
                  </RadioGroup>

                  <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center space-x-2">
                        <ExternalLink className="h-4 w-4" />
                        <span>Source:</span>
                        {currentQuestion.sourceUrl ? (
                          <a
                            href={currentQuestion.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            GATE Overflow - {currentQuestion.topic}
                          </a>
                        ) : (
                          <span className="text-gray-500">Not available</span>
                        )}
                      </div>
                      {Array.isArray(currentQuestion.tags) &&
                        currentQuestion.tags.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <Tag className="h-4 w-4" />
                            <div className="flex space-x-1">
                              {currentQuestion.tags
                                .slice(0, 2)
                                .map((tag: string, index: number) => (
                                  <Badge
                                    key={index}
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    {tag}
                                  </Badge>
                                ))}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={previousQuestion}
                      disabled={currentQuestionIndex === 0}
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>
                    <Button
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      onClick={handleSubmitAnswer}
                      disabled={
                        !selectedAnswer || submitAnswerMutation.isPending
                      }
                    >
                      <Check className="h-4 w-4 mr-2" />
                      {submitAnswerMutation.isPending
                        ? "Submitting..."
                        : "Submit Answer"}
                    </Button>
                    <Button
                      variant="ghost"
                      className="flex-1"
                      onClick={skipQuestion}
                    >
                      Skip
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={nextQuestion}
                      disabled={currentQuestionIndex >= allQuestions.length - 1}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>

                  {/* Load More Questions Button */}
                  {allQuestions.length < 100 && (
                    <div className="pt-4">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={loadMoreQuestions}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Load More Questions
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No questions available
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Session Stats Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Session Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-emerald-600">
                        {sessionStats.correct}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Correct
                      </div>
                    </div>
                    <Check className="h-8 w-8 text-emerald-500" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        {sessionStats.incorrect}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Incorrect
                      </div>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-red-500 flex items-center justify-center">
                      <span className="text-white font-bold">×</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold text-yellow-600">
                        {sessionStats.skipped}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Skipped
                      </div>
                    </div>
                    <Clock className="h-8 w-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {Math.round(progressPercentage)}%
                    </div>
                    <Progress value={progressPercentage} className="mb-2" />
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {currentQuestionIndex + 1} of {allQuestions.length}{" "}
                      questions
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
