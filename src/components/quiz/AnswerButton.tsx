import { memo } from 'react';
import { GestureResponderEvent, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';

type AnswerButtonProps = {
  text: string;
  onPress: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
};

const AnswerButton = ({ text, onPress, style }: AnswerButtonProps) => (
  <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.button, style]}>
    <Text style={styles.text}>{text}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#38bdf8',
    elevation: 1,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
});

export default memo(AnswerButton);
