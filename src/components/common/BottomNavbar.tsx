import { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

type NavItem = {
  label: string;
  path: string;
  icon: ReactNode;
};

type BottomNavbarProps = {
  items: NavItem[];
};

const BottomNavbar = ({ items }: BottomNavbarProps) => {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View style={styles.container}>
      {items.map(({ label, path, icon }) => {
        const isActive = pathname === path;
        return (
          <TouchableOpacity
            key={path}
            style={[styles.item, isActive && styles.activeItem]}
            onPress={() => router.replace(path)}
            activeOpacity={0.8}
          >
            <View style={styles.icon}>{icon}</View>
            <Text style={[styles.label, isActive && styles.activeLabel]}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#f9fafb',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 6,
  },
  activeItem: {
    backgroundColor: '#e0f2fe',
    borderRadius: 16,
    paddingVertical: 10,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  activeLabel: {
    color: '#0284c7',
  },
});

export default BottomNavbar;
