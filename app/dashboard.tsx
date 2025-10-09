import { useCallback, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomNavbar from '@/components/common/BottomNavbar';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';
import {
  FinancialData,
  initialFinancialData,
  loadFinancialData,
} from '@/storage/financialData';
import {
  LedgerEntry,
  loadLedgerEntries,
} from '@/storage/ledgerStorage';

const BOTTOM_NAV_HEIGHT = 64;
const numberFormatter = new Intl.NumberFormat('ko-KR');

const parseAmount = (value?: string) => {
  if (!value) return 0;
  const numeric = Number(value.replace(/[^0-9.-]/g, ''));
  return Number.isNaN(numeric) ? 0 : numeric;
};

const DashboardScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const load = async () => {
        const [storedFinancial, storedLedger] = await Promise.all([
          loadFinancialData(),
          loadLedgerEntries(),
        ]);
        if (!cancelled) {
          setFinancialData(storedFinancial ?? initialFinancialData);
          setLedgerEntries(storedLedger);
        }
      };
      load();
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const analysisSummary = useMemo(() => {
    if (!financialData) {
      return {
        asset: 0,
        monthlyIncome: 0,
        monthlyExpense: 0,
      };
    }
    const asset =
      parseAmount(financialData.realEstateValue) +
      parseAmount(financialData.depositAmount) +
      parseAmount(financialData.otherInvestments) -
      parseAmount(financialData.loanAmount);
    const monthlyIncome =
      parseAmount(financialData.monthlyIncome) +
      parseAmount(financialData.investmentIncome) +
      parseAmount(financialData.allowanceIncome) +
      parseAmount(financialData.otherIncome);
    const monthlyExpense =
      parseAmount(financialData.foodExpense) +
      parseAmount(financialData.shoppingExpense) +
      parseAmount(financialData.transportExpense) +
      parseAmount(financialData.housingExpense) +
      parseAmount(financialData.cultureExpense) +
      parseAmount(financialData.dailyGoodsExpense) +
      parseAmount(financialData.otherExpense);
    return {
      asset,
      monthlyIncome,
      monthlyExpense,
    };
  }, [financialData]);

  const today = new Date();
  const monthEntries = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    return ledgerEntries.filter((entry) => {
      const [entryYear, entryMonth] = entry.date.split('-').map((part) => Number(part));
      return entryYear === year && entryMonth === month + 1;
    });
  }, [ledgerEntries, today]);

  const ledgerSummary = useMemo(() => {
    return monthEntries.reduce(
      (acc, entry) => {
        if (entry.type === 'income') acc.income += entry.amount;
        if (entry.type === 'expense') acc.expense += entry.amount;
        if (entry.type === 'asset') acc.asset += entry.amount;
        return acc;
      },
      { income: 0, expense: 0, asset: 0 },
    );
  }, [monthEntries]);

  const netFlow = ledgerSummary.income - ledgerSummary.expense;

  const recentEntries = useMemo(() => {
    return [...ledgerEntries]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [ledgerEntries]);

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>();
    monthEntries.forEach((entry) => {
      if (entry.type !== 'expense') return;
      const key = entry.category ?? '기타';
      map.set(key, (map.get(key) ?? 0) + entry.amount);
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [monthEntries]);

  const footerPadding = insets.bottom + BOTTOM_NAV_HEIGHT + 24;

  const incomeRatio = analysisSummary.monthlyIncome
    ? Math.min(1, analysisSummary.monthlyExpense / analysisSummary.monthlyIncome)
    : 0;

  const ledgerRatio = ledgerSummary.income
    ? Math.min(1, ledgerSummary.expense / ledgerSummary.income)
    : 0;

  return (
    <MobileLayout scrollable={false}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: footerPadding }]}
      >
        <Text style={styles.greeting}>
          {today.getMonth() + 1}월 재무 리포트
        </Text>
        <Text style={styles.description}>
          분석 결과와 가계부 내역을 기반으로 이번 달 현황을 요약했어요.
        </Text>

        <View style={styles.summaryGrid}>
          <SummaryCard
            label="순자산"
            amount={analysisSummary.asset}
            description="총 자산 - 대출 기준"
          />
          <SummaryCard
            label="월 예상 소득"
            amount={analysisSummary.monthlyIncome}
            description="분석에 입력한 월간 소득"
          />
          <SummaryCard
            label="월 예상 지출"
            amount={analysisSummary.monthlyExpense}
            description="분석에 입력한 월간 지출"
          />
        </View>

        <View style={styles.section}>
          <SectionHeader
            title="가계부 현황"
            actionLabel="가계부 열기"
            onPress={() => router.push('/ledger')}
          />
          {monthEntries.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                이번 달 등록된 가계부 내역이 없어요.
              </Text>
              <Text style={styles.emptySubText}>
                하단 가계부 메뉴에서 첫 내역을 추가해 보세요.
              </Text>
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <DashboardPill label="수입" amount={ledgerSummary.income} positive />
                <DashboardPill label="지출" amount={ledgerSummary.expense} />
                <DashboardPill label="자산변동" amount={ledgerSummary.asset} positive />
              </View>
              <View style={styles.progressSection}>
                <Text style={styles.progressLabel}>수입 대비 지출 비율</Text>
                <ProgressBar value={ledgerRatio} />
              </View>
              <View style={styles.progressSection}>
                <Text style={styles.progressLabel}>예상 소득 대비 지출</Text>
                <ProgressBar value={incomeRatio} />
              </View>
              <View style={styles.netFlowBox}>
                <Text style={styles.netFlowLabel}>이번 달 잔여 금액</Text>
                <Text
                  style={[
                    styles.netFlowAmount,
                    netFlow >= 0 ? styles.amountPositive : styles.amountNegative,
                  ]}
                >
                  {netFlow >= 0 ? '+' : '-'}
                  {numberFormatter.format(Math.abs(netFlow))}원
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader title="상위 지출 카테고리" />
          {expenseByCategory.length === 0 ? (
            <Text style={styles.emptySubText}>지출 내역이 아직 없습니다.</Text>
          ) : (
            <View style={styles.card}>
              {expenseByCategory.map(([category, amount]) => (
                <View key={category} style={styles.categoryRow}>
                  <Text style={styles.categoryName}>{category}</Text>
                  <Text style={styles.categoryAmount}>
                    {numberFormatter.format(amount)}원
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader title="최근 가계부 내역" />
          {recentEntries.length === 0 ? (
            <Text style={styles.emptySubText}>최근 내역이 없습니다.</Text>
          ) : (
            <View style={styles.card}>
              {recentEntries.map((entry, index) => (
                <View key={`${entry.date}-${index}`} style={styles.recentRow}>
                  <View>
                    <Text style={styles.recentMemo}>{entry.memo || '내역'}</Text>
                    <Text style={styles.recentMeta}>
                      {entry.date} · {entry.category ?? '기타'}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.recentAmount,
                      entry.type === 'income' ? styles.amountPositive : styles.amountNegative,
                    ]}
                  >
                    {entry.type === 'income' ? '+' : '-'}
                    {numberFormatter.format(entry.amount)}원
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      <BottomNavbar items={navItems} />
    </MobileLayout>
  );
};

const SummaryCard = ({
  label,
  amount,
  description,
}: {
  label: string;
  amount: number;
  description: string;
}) => (
  <View style={styles.summaryCard}>
    <Text style={styles.summaryCardLabel}>{label}</Text>
    <Text style={styles.summaryCardAmount}>{numberFormatter.format(amount)}원</Text>
    <Text style={styles.summaryCardDescription}>{description}</Text>
  </View>
);

const SectionHeader = ({
  title,
  actionLabel,
  onPress,
}: {
  title: string;
  actionLabel?: string;
  onPress?: () => void;
}) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {actionLabel && onPress ? (
      <TouchableOpacity onPress={onPress}>
        <Text style={styles.sectionAction}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

const DashboardPill = ({
  label,
  amount,
  positive,
}: {
  label: string;
  amount: number;
  positive?: boolean;
}) => (
  <View style={styles.pill}>
    <Text style={styles.pillLabel}>{label}</Text>
    <Text style={[styles.pillAmount, positive ? styles.amountPositive : styles.amountNegative]}>
      {positive ? '+' : '-'}
      {numberFormatter.format(amount)}
    </Text>
  </View>
);

const ProgressBar = ({ value }: { value: number }) => (
  <View style={styles.progressTrack}>
    <View style={[styles.progressFill, { width: `${Math.min(1, Math.max(0, value)) * 100}%` }]} />
  </View>
);

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 32,
    gap: 24,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryCard: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: '#eef2ff',
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  summaryCardLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B4BFF',
  },
  summaryCardAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  summaryCardDescription: {
    fontSize: 12,
    color: '#6b7280',
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B4BFF',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
    padding: 16,
    gap: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pill: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    gap: 4,
  },
  pillLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  pillAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressSection: {
    gap: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: '#475569',
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#4B4BFF',
  },
  netFlowBox: {
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    padding: 14,
    gap: 6,
  },
  netFlowLabel: {
    fontSize: 13,
    color: '#475569',
  },
  netFlowAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#dc2626',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  recentMemo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  recentMeta: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  recentAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  amountPositive: {
    color: '#16a34a',
  },
  amountNegative: {
    color: '#dc2626',
  },
  emptyState: {
    borderRadius: 16,
    backgroundColor: '#f8fafc',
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
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 18,
  },
});

export default DashboardScreen;
