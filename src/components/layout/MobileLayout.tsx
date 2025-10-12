import { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type MobileLayoutProps = {
  children: ReactNode;
  scrollable?: boolean;
};

const MobileLayout = ({ children, scrollable = true }: MobileLayoutProps) => {
  const content = scrollable ? (
    <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
  ) : (
    children
  );

  return <SafeAreaView style={styles.container}>{content}</SafeAreaView>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
    maxWidth: 768,
    alignSelf: 'center',
    width: '100%',
  },
});

export default MobileLayout;
