import BottomNavbar from '@/components/common/BottomNavbar';
import PlaceholderScreen from '@/components/common/PlaceholderScreen';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';

const DashboardScreen = () => (
  <MobileLayout>
    <PlaceholderScreen
      title="대시보드 페이지 준비 중"
      description="대시보드 통계와 인사이트는 모바일 개선 작업 이후 확인하실 수 있습니다."
    />
    <BottomNavbar items={navItems} />
  </MobileLayout>
);

export default DashboardScreen;
