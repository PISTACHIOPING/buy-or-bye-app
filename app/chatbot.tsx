import BottomNavbar from '@/components/common/BottomNavbar';
import PlaceholderScreen from '@/components/common/PlaceholderScreen';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';

const ChatbotScreen = () => (
  <MobileLayout>
    <PlaceholderScreen
      title="챗봇 페이지 준비 중"
      description="머니톡 챗봇을 모바일에서도 사용할 수 있도록 작업 중입니다."
    />
    <BottomNavbar items={navItems} />
  </MobileLayout>
);

export default ChatbotScreen;
