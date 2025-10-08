import PlaceholderScreen from '@/components/common/PlaceholderScreen';
import MobileLayout from '@/components/layout/MobileLayout';

const SessionExpiredScreen = () => (
  <MobileLayout>
    <PlaceholderScreen
      title="세션 만료 안내"
      description="세션 만료와 자동 로그아웃 안내는 모바일 로그인 구축과 함께 제공될 예정입니다."
    />
  </MobileLayout>
);

export default SessionExpiredScreen;
