import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import type { LedgerEntry } from '@/storage/ledgerStorage';

type LedgerEntryModalProps = {
  visible: boolean;
  date: Date;
  initialEntry?: LedgerEntry & { index: number };
  onClose: () => void;
  onSubmit: (entry: LedgerEntry, index?: number) => void;
  onDelete?: (index: number) => void;
};

type EntryType = 'income' | 'expense' | 'asset';

const TYPE_LABELS: Record<EntryType, string> = {
  income: '수입',
  expense: '지출',
  asset: '자산',
};

const LedgerEntryModal = ({
  visible,
  date,
  initialEntry,
  onClose,
  onSubmit,
  onDelete,
}: LedgerEntryModalProps) => {
  const [type, setType] = useState<EntryType>('expense');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [category, setCategory] = useState('');
  const [payment, setPayment] = useState('');

  useEffect(() => {
    if (initialEntry) {
      setType(initialEntry.type);
      setAmount(String(initialEntry.amount));
      setMemo(initialEntry.memo);
      setCategory(initialEntry.category ?? '');
      setPayment(initialEntry.payment ?? '');
    } else {
      setType('expense');
      setAmount('');
      setMemo('');
      setCategory('');
      setPayment('');
    }
  }, [initialEntry, visible]);

  const formattedDate = useMemo(() => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }, [date]);

  const handleSubmit = () => {
    const numericAmount = Number(amount.replace(/[^0-9.]/g, ''));
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }
    const entry: LedgerEntry = {
      date: formattedDate,
      type,
      amount: Math.abs(numericAmount),
      memo,
      category: category.trim() || undefined,
      payment: payment.trim() || undefined,
    };
    onSubmit(entry, initialEntry?.index);
  };

  const handleDelete = () => {
    if (initialEntry && onDelete) {
      onDelete(initialEntry.index);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <Text style={styles.headerAction}>취소</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>가계부 입력</Text>
          <TouchableOpacity onPress={handleSubmit} hitSlop={12}>
            <Text style={[styles.headerAction, styles.headerActionPrimary]}>저장</Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>날짜</Text>
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>유형</Text>
            <View style={styles.typeRow}>
              {(Object.keys(TYPE_LABELS) as EntryType[]).map((key) => {
                const active = type === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.typeButton, active && styles.typeButtonActive]}
                    onPress={() => setType(key)}
                  >
                    <Text style={[styles.typeButtonText, active && styles.typeButtonTextActive]}>
                      {TYPE_LABELS[key]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>금액</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="금액을 입력하세요"
              keyboardType="numeric"
              style={styles.input}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>항목</Text>
            <TextInput
              value={category}
              onChangeText={setCategory}
              placeholder="카테고리 (예: 식비, 월급)"
              style={styles.input}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>결제 수단</Text>
            <TextInput
              value={payment}
              onChangeText={setPayment}
              placeholder="현금, 카드 등"
              style={styles.input}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>메모</Text>
            <TextInput
              value={memo}
              onChangeText={setMemo}
              placeholder="간단한 메모를 남겨주세요"
              style={[styles.input, styles.memoInput]}
              multiline
            />
          </View>

          {initialEntry && onDelete ? (
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>삭제하기</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  headerAction: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  headerActionPrimary: {
    color: '#4B4BFF',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 20,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4B4BFF',
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5f5',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#4B4BFF',
    borderColor: '#4B4BFF',
  },
  typeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4B4BFF',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  memoInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  deleteButton: {
    marginTop: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ef4444',
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ef4444',
    fontWeight: '700',
    fontSize: 15,
  },
});

export default LedgerEntryModal;
