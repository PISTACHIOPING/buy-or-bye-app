import BottomNavbar from '@/components/common/BottomNavbar';
import PlaceholderScreen from '@/components/common/PlaceholderScreen';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';

const AnalysisScreen = () => (
  <MobileLayout>
    <PlaceholderScreen
      title="재무 분석 페이지 준비 중"
      description="웹 버전의 재무 분석 기능을 모바일에서도 곧 제공할 예정입니다."
    />
    <BottomNavbar items={navItems} />
  </MobileLayout>
);

export default AnalysisScreen;
