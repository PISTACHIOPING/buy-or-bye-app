import BottomNavbar from '@/components/common/BottomNavbar';
import PlaceholderScreen from '@/components/common/PlaceholderScreen';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';

const MyPageScreen = () => (
  <MobileLayout>
    <PlaceholderScreen
      title="마이 페이지 준비 중"
      description="로그인, 계정 관리, 목표 설정 기능을 모바일에서도 곧 만나보실 수 있어요."
    />
    <BottomNavbar items={navItems} />
  </MobileLayout>
);

export default MyPageScreen;
