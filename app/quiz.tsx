import { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";

import MobileLayout from "@/components/layout/MobileLayout";
import AnswerButton from "@/components/quiz/AnswerButton";
import ProgressBar from "@/components/quiz/ProgressBar";
import QuestionBlock from "@/components/quiz/QuestionBlock";
import { quizQuestions } from "@/data/questions";
import { calculateMbti } from "@/shared/mbti";

const QuizScreen = () => {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);

  const currentQuestion = useMemo(() => quizQuestions[currentQuestionIndex], [currentQuestionIndex]);

  const handleAnswer = (selectedType: string) => {
    const newAnswers = [...answers, selectedType];
    setAnswers(newAnswers);

    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      const mbti = calculateMbti(newAnswers);
      if (mbti === "UNKNOWN") {
        Alert.alert("결과를 생성할 수 없습니다.", "다시 시도해 주세요.");
        return;
      }
      router.push({ pathname: "/result", params: { mbti } });
    }
  };

  if (!currentQuestion) {
    return (
      <MobileLayout>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>잠시만 기다려 주세요. 결과를 분석 중입니다...</Text>
        </View>
      </MobileLayout>
    );
  }

  const handleGoBack = () => {
    if (currentQuestionIndex === 0) {
      router.back();
      return;
    }
    setAnswers((prev) => prev.slice(0, -1));
    setCurrentQuestionIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
    <MobileLayout>
      <ProgressBar current={currentQuestionIndex + 1} total={quizQuestions.length} />
      <QuestionBlock question={currentQuestion.question} />
      <View style={styles.answers}>
        {currentQuestion.options.map((option) => (
          <AnswerButton key={option.type} text={option.text} onPress={() => handleAnswer(option.type)} />
        ))}
      </View>
      <TouchableOpacity onPress={handleGoBack} style={styles.backButton} activeOpacity={0.8}>
        <Text style={styles.backButtonText}>
          {currentQuestionIndex === 0 ? "처음으로 돌아가기" : "이전 질문으로"}
        </Text>
      </TouchableOpacity>
    </MobileLayout>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
  },
  answers: {
    marginTop: 48,
    gap: 16,
  },
  backButton: {
    marginTop: 32,
    alignSelf: "center",
  },
  backButtonText: {
    color: "#2563eb",
    fontWeight: "600",
  },
});

export default QuizScreen;
