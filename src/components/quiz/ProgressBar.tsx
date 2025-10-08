import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type ProgressBarProps = {
  current: number;
  total: number;
};

const ProgressBar = ({ current, total }: ProgressBarProps) => {
  const ratio = Math.min(Math.max(current / total, 0), 1);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.text}>
          {current} / {total}
        </Text>
        <Text style={styles.label}>진행률</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  label: {
    fontSize: 14,
    color: '#6b7280',
  },
  track: {
    height: 12,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#38bdf8',
  },
});

export default memo(ProgressBar);
