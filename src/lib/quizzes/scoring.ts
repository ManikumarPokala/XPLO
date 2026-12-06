import type { QuizAttemptAnswer, QuizDefinition } from "@/types/xplo";

export interface SubmittedAnswerInput {
  questionId: string;
  selectedIndex: number;
}

export interface GradedQuizResult {
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: QuizAttemptAnswer[];
}

export function gradeQuizSubmission(
  quiz: QuizDefinition,
  submitted: SubmittedAnswerInput[]
): GradedQuizResult {
  const answerMap = new Map(submitted.map((a) => [a.questionId, a.selectedIndex]));

  const gradedAnswers: QuizAttemptAnswer[] = quiz.questions.map((question) => {
    const selectedIndex = answerMap.get(question.id);
    if (selectedIndex === undefined || selectedIndex < 0 || selectedIndex > 3) {
      throw new Error(`Missing or invalid answer for question ${question.id}.`);
    }

    const isCorrect = selectedIndex === question.correctIndex;
    return {
      questionId: question.id,
      prompt: question.prompt,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const score = gradedAnswers.filter((a) => a.isCorrect).length;
  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / Math.max(1, totalQuestions)) * 100);

  return {
    score,
    totalQuestions,
    percentage,
    answers: gradedAnswers,
  };
}
