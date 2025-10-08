import { useMemo, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import BottomNavbar from "@/components/common/BottomNavbar";
import MobileLayout from "@/components/layout/MobileLayout";
import ScoreBar from "@/components/ScoreBar";
import { navItems } from "@/constants/navigation";
import { WEB_BASE_URL } from "@/constants/urls";
import { mbtiResultData } from "@/data/resultData";
import WebShareModal from "@/components/share/WebShareModal";

const ResultScreen = () => {
  const router = useRouter();
  const { mbti } = useLocalSearchParams<{ mbti?: string }>();
  const [webShareVisible, setWebShareVisible] = useState(false);

  const resultData = useMemo(() => {
    if (!mbti) return null;
    return mbtiResultData[mbti];
  }, [mbti]);

  if (!mbti || !resultData) {
    return (
      <MobileLayout>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>테스트 결과 오류</Text>
          <Text style={styles.errorMessage}>유효하지 않은 결과입니다. 테스트를 다시 시작해주세요.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => router.replace("/")} activeOpacity={0.85}>
            <Text style={styles.primaryButtonText}>테스트 다시 시작</Text>
          </TouchableOpacity>
        </View>
      </MobileLayout>
    );
  }

  const titleLines = resultData.title.split("\n");
  const resultUrl = `${WEB_BASE_URL}/result?mbti=${mbti}`;

  const handleShare = async () => {
    setWebShareVisible(true);
  };

  return (
    <MobileLayout>
      <View style={styles.container}>
        <Text style={styles.heading}>나의 소비 성향 MBTI는?</Text>
        <Text style={styles.subheading}>당신의 성향을 분석한 결과입니다.</Text>

        <View style={styles.heroSection}>
          <View style={styles.heroLeft}>
            {resultData.image && (
              <Image source={{ uri: resultData.image }} style={styles.heroImage} resizeMode="cover" />
            )}
            <View style={styles.mbtiBadge}>
              <Text style={styles.mbtiBadgeText}>{mbti}</Text>
            </View>
          </View>

          <View style={styles.heroRight}>
            <View>
              <Text style={styles.heroTitle}>{titleLines[0]}</Text>
              {titleLines[1] && <Text style={styles.heroSubtitle}>{titleLines[1]}</Text>}
            </View>
            <View style={styles.descriptionBox}>
              <Text style={styles.descriptionText}>{resultData.description}</Text>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.primaryButton, styles.actionButton]}
                onPress={() => router.replace("/")}
                activeOpacity={0.85}
              >
                <Feather name="rotate-cw" size={20} color="#fff" />
                <Text style={styles.primaryButtonText}>테스트 다시 하기</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.secondaryButton, styles.actionButton]}
                onPress={() => router.push("/analysis")}
                activeOpacity={0.85}
              >
                <Feather name="bar-chart-2" size={20} color="#2563eb" />
                <Text style={styles.secondaryButtonText}>재무 분석 이어 하기</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.kakaoButton, styles.actionButton]}
                onPress={handleShare}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="chat" size={20} color="#000" />
                <Text style={styles.kakaoButtonText}>카카오톡으로 공유하기</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.analysisSection}>
          <Text style={styles.analysisTitle}>분석 상세</Text>
          <ScoreBar
            leftLabel="모임 E"
            rightLabel="자기만족 I"
            leftDesc="Event"
            rightDesc="Indulgence"
            score={100 - resultData.E_score}
            color="#4CAF50"
          />
          <ScoreBar
            leftLabel="저평가 될 때 S"
            rightLabel="가치가 높을 때 N"
            leftDesc="Saver"
            rightDesc="Novelty"
            score={resultData.N_score}
            color="#2196F3"
          />
          <ScoreBar
            leftLabel="스펙 중심 T"
            rightLabel="감성 중심 F"
            leftDesc="Tech"
            rightDesc="Feel"
            score={resultData.F_score}
            color="#FFC107"
          />
          <ScoreBar
            leftLabel="계획적 소비 J"
            rightLabel="즉흥적 소비 P"
            leftDesc="Judge"
            rightDesc="Play"
            score={resultData.P_score}
            color="#9C27B0"
          />
        </View>
      </View>

      <BottomNavbar items={navItems} />
      <WebShareModal
        visible={webShareVisible}
        onClose={() => setWebShareVisible(false)}
        uri={resultUrl}
        title="카카오톡 공유"
      />
    </MobileLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 120,
    gap: 32,
  },
  heading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1f2937",
    textAlign: "center",
  },
  subheading: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  heroSection: {
    gap: 32,
  },
  heroLeft: {
    alignItems: "center",
    gap: 24,
  },
  heroImage: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#f3f4f6",
  },
  mbtiBadge: {
    width: 200,
    paddingVertical: 24,
    borderRadius: 24,
    backgroundColor: "#4B4BFF",
    shadowColor: "#312e81",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    alignItems: "center",
  },
  mbtiBadgeText: {
    fontSize: 44,
    fontWeight: "800",
    color: "#fff",
  },
  heroRight: {
    gap: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1f2937",
  },
  heroSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6366f1",
  },
  descriptionBox: {
    backgroundColor: "#F6F8FF",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#1e3a8a",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: "#1f2937",
  },
  actionButtons: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: "#4B4BFF",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    borderWidth: 2,
    borderColor: "#2563eb",
  },
  secondaryButtonText: {
    color: "#2563eb",
    fontSize: 16,
    fontWeight: "700",
  },
  kakaoButton: {
    backgroundColor: "#FEE500",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  kakaoButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "700",
  },
  analysisSection: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  analysisTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4B4BFF",
    textAlign: "center",
    marginBottom: 24,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1f2937",
  },
  errorMessage: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  actionButton: {
    minHeight: 52,
  },
});

export default ResultScreen;
