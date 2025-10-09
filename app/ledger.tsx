import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomNavbar from '@/components/common/BottomNavbar';
import LedgerEntryModal from '@/components/ledger/LedgerEntryModal';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';
import {
  LedgerEntry,
  loadLedgerEntries,
  saveLedgerEntries,
} from '@/storage/ledgerStorage';

const MONTH_LABELS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];
const TYPE_LABELS: Record<LedgerEntry['type'], string> = {
  income: '수입',
  expense: '지출',
  asset: '자산',
};
const BOTTOM_NAV_HEIGHT = 64;

const numberFormatter = new Intl.NumberFormat('ko-KR');
const sortEntries = (list: LedgerEntry[]) =>
  [...list].sort((a, b) => a.date.localeCompare(b.date));

const LedgerScreen = () => {
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalDate, setModalDate] = useState(new Date());
  const [editingEntry, setEditingEntry] = useState<(LedgerEntry & { index: number }) | undefined>();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadLedgerEntries().then((loaded) => {
      if (loaded.length > 0) {
        setEntries(loaded);
      }
    });
  }, []);

  useEffect(() => {
    void saveLedgerEntries(entries);
  }, [entries]);

  const openCreateModal = (date: Date) => {
    setModalDate(date);
    setEditingEntry(undefined);
    setModalVisible(true);
  };

  const openEditModal = (entry: LedgerEntry, index: number) => {
    const [year, month, day] = entry.date.split('-').map((part) => Number(part));
    setModalDate(new Date(year, month - 1, day));
    setEditingEntry({ ...entry, index });
    setModalVisible(true);
  };

  const closeModal = () => setModalVisible(false);

  const handleSubmitEntry = (entry: LedgerEntry, index?: number) => {
    if (typeof index === 'number') {
      setEntries((prev) => {
        const next = prev.map((item, idx) => (idx === index ? entry : item));
        return sortEntries(next);
      });
    } else {
      setEntries((prev) => sortEntries([...prev, entry]));
    }
    setModalVisible(false);
  };

  const handleDeleteEntry = (index: number) => {
    setEntries((prev) => prev.filter((_, idx) => idx !== index));
    setModalVisible(false);
  };

  const changeMonth = (direction: 1 | -1) => {
    setSelectedDay(1);
    setSelectedMonth((month) => {
      const newMonth = month + direction;
      if (newMonth < 0) {
        setSelectedYear((year) => year - 1);
        return 11;
      }
      if (newMonth > 11) {
        setSelectedYear((year) => year + 1);
        return 0;
      }
      return newMonth;
    });
  };

  const firstDayOfMonth = useMemo(
    () => new Date(selectedYear, selectedMonth, 1).getDay(),
    [selectedYear, selectedMonth],
  );
  const daysInMonth = useMemo(
    () => new Date(selectedYear, selectedMonth + 1, 0).getDate(),
    [selectedYear, selectedMonth],
  );

  const calendarDays = useMemo(() => {
    const totalCells = Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7;
    return Array.from({ length: totalCells }, (_, index) => {
      const day = index - firstDayOfMonth + 1;
      return day > 0 && day <= daysInMonth ? day : null;
    });
  }, [firstDayOfMonth, daysInMonth]);

  const monthlySummary = useMemo(() => {
    const start = new Date(selectedYear, selectedMonth, 1);
    const end = new Date(selectedYear, selectedMonth + 1, 0);
    return entries.reduce(
      (acc, entry) => {
        const [year, month, day] = entry.date.split('-').map((part) => Number(part));
        const entryDate = new Date(year, month - 1, day);
        if (entryDate >= start && entryDate <= end) {
          if (entry.type === 'income') acc.income += entry.amount;
          if (entry.type === 'expense') acc.expense += entry.amount;
          if (entry.type === 'asset') acc.asset += entry.amount;
        }
        return acc;
      },
      { income: 0, expense: 0, asset: 0 },
    );
  }, [entries, selectedMonth, selectedYear]);

  const selectedDateEntries = useMemo(() => {
    const dateString = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    return entries
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) => entry.date === dateString)
      .sort((a, b) => b.entry.amount - a.entry.amount);
  }, [entries, selectedDay, selectedMonth, selectedYear]);

  const dayAggregate = useMemo(() => {
    const map = new Map<number, { income: number; expense: number; asset: number }>();
    entries.forEach((entry) => {
      const [year, month, day] = entry.date.split('-').map((part) => Number(part));
      if (year === selectedYear && month === selectedMonth + 1) {
        const stats = map.get(day) ?? { income: 0, expense: 0, asset: 0 };
        stats[entry.type] += entry.amount;
        map.set(day, stats);
      }
    });
    return map;
  }, [entries, selectedYear, selectedMonth]);

  const fabBottom = insets.bottom + BOTTOM_NAV_HEIGHT + 24;

  return (
    <MobileLayout scrollable={false}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: fabBottom + 120 }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.monthButton} onPress={() => changeMonth(-1)}>
            <Feather name="chevron-left" size={20} color="#475569" />
          </TouchableOpacity>
          <View style={styles.monthLabelWrapper}>
            <Text style={styles.monthLabel}>
              {selectedYear}년 {MONTH_LABELS[selectedMonth]}
            </Text>
          </View>
          <TouchableOpacity style={styles.monthButton} onPress={() => changeMonth(1)}>
            <Feather name="chevron-right" size={20} color="#475569" />
          </TouchableOpacity>
        </View>

        <View style={styles.summaryCard}>
          <SummaryItem label="수입" value={monthlySummary.income} positive />
          <SummaryItem label="지출" value={monthlySummary.expense} />
          <SummaryItem label="자산변동" value={monthlySummary.asset} positive />
        </View>

        <View style={styles.calendarContainer}>
          <View style={styles.calendarHeader}>
            {WEEKDAY_LABELS.map((label, index) => (
              <Text
                key={label}
                style={[
                  styles.calendarHeaderText,
                  index === 0 && styles.sundayText,
                  index === 6 && styles.saturdayText,
                ]}
              >
                {label}
              </Text>
            ))}
          </View>
          <View style={styles.calendarGrid}>
            {calendarDays.map((day, index) => {
              if (!day) return <View key={index} style={styles.calendarCellEmpty} />;
              const aggregate = dayAggregate.get(day);
              const isSelected = day === selectedDay;
              const isToday =
                day === today.getDate() &&
                selectedMonth === today.getMonth() &&
                selectedYear === today.getFullYear();
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.calendarCell,
                    isSelected && styles.calendarCellSelected,
                    isToday && styles.calendarCellToday,
                  ]}
                  onPress={() => setSelectedDay(day)}
                  activeOpacity={0.9}
                >
                  <Text
                    style={[
                      styles.calendarDay,
                      (index % 7 === 0) && styles.sundayText,
                      (index % 7 === 6) && styles.saturdayText,
                      isSelected && styles.calendarDaySelected,
                    ]}
                  >
                    {day}
                  </Text>
                  {aggregate ? (
                    <View style={styles.calendarBadges}>
                      {aggregate.income > 0 && (
                        <Text style={[styles.badge, styles.badgeIncome]}>
                          +{numberFormatter.format(aggregate.income)}
                        </Text>
                      )}
                      {aggregate.expense > 0 && (
                        <Text style={[styles.badge, styles.badgeExpense]}>
                          -{numberFormatter.format(aggregate.expense)}
                        </Text>
                      )}
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {selectedMonth + 1}월 {selectedDay}일 내역
          </Text>
          <TouchableOpacity
            onPress={() => openCreateModal(new Date(selectedYear, selectedMonth, selectedDay))}
          >
            <Feather name="plus-circle" size={22} color="#4B4BFF" />
          </TouchableOpacity>
        </View>

        {selectedDateEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>아직 등록된 내역이 없어요.</Text>
            <Text style={styles.emptySubText}>오른쪽 상단의 + 버튼으로 내역을 추가해 보세요.</Text>
          </View>
        ) : (
          <View style={styles.entryList}>
            {selectedDateEntries.map(({ entry, index }) => (
              <TouchableOpacity
                key={`${entry.date}-${index}`}
                style={styles.entryCard}
                onPress={() => openEditModal(entry, index)}
                activeOpacity={0.8}
              >
                <View style={styles.entryLeft}>
                  <Text style={styles.entryType}>{TYPE_LABELS[entry.type]}</Text>
                  <Text style={styles.entryMemo}>{entry.memo || '메모 없음'}</Text>
                  {entry.category ? (
                    <Text style={styles.entryMeta}>카테고리 · {entry.category}</Text>
                  ) : null}
                  {entry.payment ? (
                    <Text style={styles.entryMeta}>결제수단 · {entry.payment}</Text>
                  ) : null}
                </View>
                <View style={styles.entryRight}>
                  <Text
                    style={[
                      styles.entryAmount,
                      entry.type === 'income' && styles.amountIncome,
                      entry.type === 'expense' && styles.amountExpense,
                    ]}
                  >
                    {entry.type === 'expense' ? '-' : '+'}
                    {numberFormatter.format(entry.amount)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { bottom: fabBottom }]}
        onPress={() => openCreateModal(new Date(selectedYear, selectedMonth, selectedDay))}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={26} color="#fff" />
      </TouchableOpacity>

      <BottomNavbar items={navItems} />

      <LedgerEntryModal
        visible={modalVisible}
        date={modalDate}
        initialEntry={editingEntry}
        onClose={closeModal}
        onSubmit={handleSubmitEntry}
        onDelete={handleDeleteEntry}
      />
    </MobileLayout>
  );
};

const SummaryItem = ({
  label,
  value,
  positive,
}: {
  label: string;
  value: number;
  positive?: boolean;
}) => (
  <View style={styles.summaryItem}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={[styles.summaryValue, positive ? styles.amountIncome : styles.amountExpense]}>
      {positive ? '+' : '-'}
      {numberFormatter.format(value)}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 32,
    gap: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  monthButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  monthLabelWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  monthLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#eef2ff',
    gap: 12,
  },
  summaryItem: {
    flex: 1,
    gap: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  calendarContainer: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 12,
    gap: 10,
    backgroundColor: '#fff',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  calendarHeaderText: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '700',
    color: '#1f2937',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: `${100 / 7}%`,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    marginBottom: 6,
  },
  calendarCellEmpty: {
    width: `${100 / 7}%`,
    paddingVertical: 10,
  },
  calendarCellSelected: {
    backgroundColor: '#e0e7ff',
  },
  calendarCellToday: {
    borderWidth: 1,
    borderColor: '#4B4BFF',
  },
  calendarDay: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
  },
  calendarDaySelected: {
    color: '#312e81',
  },
  sundayText: {
    color: '#ef4444',
  },
  saturdayText: {
    color: '#2563eb',
  },
  calendarBadges: {
    marginTop: 6,
    gap: 4,
    alignItems: 'center',
  },
  badge: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  badgeIncome: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  badgeExpense: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1f2937',
  },
  emptyState: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
  },
  emptySubText: {
    fontSize: 13,
    color: '#94a3b8',
  },
  entryList: {
    gap: 12,
  },
  entryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 14,
    padding: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  entryLeft: {
    flex: 1,
    gap: 4,
  },
  entryType: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B4BFF',
  },
  entryMemo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  entryMeta: {
    fontSize: 12,
    color: '#64748b',
  },
  entryRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  entryAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  amountIncome: {
    color: '#15803d',
  },
  amountExpense: {
    color: '#dc2626',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4B4BFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#312e81',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});

export default LedgerScreen;
