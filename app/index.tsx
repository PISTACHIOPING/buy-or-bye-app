import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';

import MobileLayout from '@/components/layout/MobileLayout';

const HomeScreen = () => {
  const router = useRouter();

  return (
    <MobileLayout>
      <View style={styles.container}>
        <View style={styles.imageWrapper}>
          <Image source={require('../assets/images/buy_or_bye.png')} style={styles.image} resizeMode="contain" />
        </View>

        <Text style={styles.title}>소비 성향 MBTI 테스트</Text>
        <Text style={styles.subtitle}>내 돈 관리 유형은? 머니톡과 함께! 💸</Text>

        <TouchableOpacity style={styles.button} activeOpacity={0.85} onPress={() => router.push('/quiz')}>
          <Text style={styles.buttonText}>돈BTI 시작하기</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>made with Flex AI</Text>
      </View>
    </MobileLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 24,
    paddingVertical: 32,
  },
  imageWrapper: {
    marginTop: 48,
    marginBottom: 24,
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#3730a3',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4b5563',
    textAlign: 'center',
  },
  button: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#38bdf8',
    borderRadius: 18,
    paddingVertical: 16,
    shadowColor: '#0f172a',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
  },
  buttonText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    marginTop: 16,
    fontSize: 12,
    color: '#9ca3af',
  },
});

export default HomeScreen;
