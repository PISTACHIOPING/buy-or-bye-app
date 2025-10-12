import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type QuestionBlockProps = {
  question: string;
};

const QuestionBlock = ({ question }: QuestionBlockProps) => (
  <View style={styles.container}>
    <Text style={styles.caption}>Q.</Text>
    <Text style={styles.question}>{question}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#eef2ff',
    borderRadius: 16,
    shadowColor: '#0f172a',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  caption: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4338ca',
    marginBottom: 8,
  },
  question: {
    fontSize: 20,
    lineHeight: 28,
    color: '#1f2937',
    fontWeight: '700',
  },
});

export default memo(QuestionBlock);
