import BottomNavbar from '@/components/common/BottomNavbar';
import PlaceholderScreen from '@/components/common/PlaceholderScreen';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';

const LedgerScreen = () => (
  <MobileLayout>
    <PlaceholderScreen
      title="가계부 페이지 준비 중"
      description="가계부 기능은 모바일 맞춤 UI로 변환되는 중입니다. 조금만 기다려 주세요!"
    />
    <BottomNavbar items={navItems} />
  </MobileLayout>
);

export default LedgerScreen;
