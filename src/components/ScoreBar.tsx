import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type ScoreBarProps = {
  leftLabel: string;
  rightLabel: string;
  leftDesc: string;
  rightDesc: string;
  score: number;
  color: string;
};

const ScoreBar = ({ leftLabel, rightLabel, leftDesc, rightDesc, score, color }: ScoreBarProps) => (
  <View style={styles.container}>
    <View style={styles.header}>
      <View>
        <Text style={styles.label}>{leftLabel}</Text>
        <Text style={styles.desc}>{leftDesc}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.label}>{rightLabel}</Text>
        <Text style={styles.desc}>{rightDesc}</Text>
      </View>
    </View>
    <View style={styles.bar}>
      <View style={[styles.fill, { width: `${score}%`, backgroundColor: color }]} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  desc: {
    fontSize: 12,
    color: '#6b7280',
  },
  bar: {
    height: 14,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});

export default memo(ScoreBar);
