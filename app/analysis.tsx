import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BottomNavbar from '@/components/common/BottomNavbar';
import MobileLayout from '@/components/layout/MobileLayout';
import { navItems } from '@/constants/navigation';
import {
  FinancialData,
  initialFinancialData,
  saveFinancialData,
} from '@/storage/financialData';

type NumberInputProps = {
  label: string;
  name: keyof FinancialData;
  value: string;
  placeholder?: string;
  unit?: string;
  onChange: (name: keyof FinancialData, value: string) => void;
};

const NumberInput = ({ label, name, value, placeholder, unit = '', onChange }: NumberInputProps) => {
  const [focused, setFocused] = useState(false);
  const formatter = useMemo(() => new Intl.NumberFormat('ko-KR'), []);
  const displayValue =
    value.length === 0 ? '' : focused ? value : formatter.format(Number(value));

  const handleChange = (text: string) => {
    const numeric = text.replace(/[^0-9]/g, '');
    onChange(name, numeric);
  };

  return (
    <View style={styles.inputWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputFieldWrapper}>
        <TextInput
          value={displayValue}
          onChangeText={handleChange}
          placeholder={placeholder}
          keyboardType="numeric"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.inputField}
          returnKeyType="done"
        />
        {unit ? <Text style={styles.inputUnit}>{unit}</Text> : null}
      </View>
    </View>
  );
};

const AnalysisScreen = () => {
  const router = useRouter();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FinancialData>(initialFinancialData);

  const setField = (name: keyof FinancialData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const goNext = async () => {
    if (step === 0) {
      setStep(1);
    } else if (step < 4) {
      setStep((prev) => prev + 1);
    } else {
      await saveFinancialData(formData);
      router.push('/dashboard');
    }
  };

  const goPrev = () => {
    if (step === 0) {
      router.back();
    } else if (step === 1) {
      setStep(0);
    } else {
      setStep((prev) => prev - 1);
    }
  };

  const GenderButtons = () => (
    <View style={styles.genderRow}>
      <TouchableOpacity
        style={[styles.genderButton, formData.gender === 'male' && styles.genderButtonActive]}
        onPress={() => setField('gender', 'male')}
      >
        <Text style={[styles.genderText, formData.gender === 'male' && styles.genderTextActive]}>
          남
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.genderButton, formData.gender === 'female' && styles.genderButtonActive]}
        onPress={() => setField('gender', 'female')}
      >
        <Text style={[styles.genderText, formData.gender === 'female' && styles.genderTextActive]}>
          여
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.startContainer}>
            <Text style={styles.startTitle}>재무 상태 분석하기</Text>
            <Text style={styles.startSubtitle}>
              몇 가지 핵심 질문에 답하면 현재 재무 상태를 진단하고 맞춤형 솔루션을 받아볼 수 있어요.
            </Text>
            <TouchableOpacity
              style={[styles.primaryButton, styles.startButton]}
              onPress={goNext}
            >
              <Text style={styles.primaryButtonText}>분석 시작</Text>
            </TouchableOpacity>
          </View>
        );
      case 1:
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1/3. 나의 정보를 입력해 주세요</Text>
            <GenderButtons />
            <NumberInput
              label="나이"
              name="age"
              value={formData.age}
              placeholder="나이를 입력하세요"
              unit="세"
              onChange={setField}
            />
          </View>
        );
      case 2:
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2/3. 자산 현황</Text>
            <NumberInput
              label="부동산 자산"
              name="realEstateValue"
              value={formData.realEstateValue}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="대출 잔액"
              name="loanAmount"
              value={formData.loanAmount}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="예금 / 적금"
              name="depositAmount"
              value={formData.depositAmount}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="기타 투자 자산"
              name="otherInvestments"
              value={formData.otherInvestments}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
          </View>
        );
      case 3:
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3/3. 월 소득</Text>
            <NumberInput
              label="근로소득"
              name="monthlyIncome"
              value={formData.monthlyIncome}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="투자소득"
              name="investmentIncome"
              value={formData.investmentIncome}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="용돈/지원"
              name="allowanceIncome"
              value={formData.allowanceIncome}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="기타소득"
              name="otherIncome"
              value={formData.otherIncome}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
          </View>
        );
      case 4:
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>마지막! 월 지출</Text>
            <NumberInput
              label="식비"
              name="foodExpense"
              value={formData.foodExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="쇼핑 / 의류"
              name="shoppingExpense"
              value={formData.shoppingExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="교통비"
              name="transportExpense"
              value={formData.transportExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="주거 / 관리비"
              name="housingExpense"
              value={formData.housingExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="문화 / 여가"
              name="cultureExpense"
              value={formData.cultureExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="생필품"
              name="dailyGoodsExpense"
              value={formData.dailyGoodsExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
            <NumberInput
              label="기타 지출"
              name="otherExpense"
              value={formData.otherExpense}
              placeholder="금액을 입력하세요"
              unit="원"
              onChange={setField}
            />
          </View>
        );
      default:
        return null;
    }
  };

  const showPrevButton = step > 0;
  const nextLabel = step === 4 ? '분석 결과 보기' : '다음';
  const footerOffset = safeBottom + 12 + 64;

  return (
    <MobileLayout scrollable={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: footerOffset + 80 },
          ]}
        >
          {renderStepContent()}
        </ScrollView>
        <View style={[styles.footer, { marginBottom: footerOffset }]}>
          {showPrevButton ? (
            <TouchableOpacity style={styles.secondaryButton} onPress={goPrev}>
              <Text style={styles.secondaryButtonText}>이전</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.secondaryPlaceholder} />
          )}
          <TouchableOpacity
            style={[styles.primaryButton, styles.footerPrimaryButton]}
            onPress={goNext}
          >
            <Text style={styles.primaryButtonText}>{nextLabel}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
      <BottomNavbar items={navItems} />
    </MobileLayout>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  section: {
    paddingTop: 32,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  startContainer: {
    paddingTop: 60,
    alignItems: 'center',
    gap: 24,
    paddingHorizontal: 16,
  },
  startTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#4B4BFF',
  },
  startSubtitle: {
    fontSize: 16,
    color: '#4b5563',
    textAlign: 'center',
    lineHeight: 24,
  },
  startButton: {
    width: '100%',
    maxWidth: 320,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  genderButtonActive: {
    borderColor: '#4B4BFF',
    backgroundColor: '#4B4BFF',
  },
  genderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  genderTextActive: {
    color: '#fff',
  },
  inputWrapper: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  inputFieldWrapper: {
    position: 'relative',
  },
  inputField: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputUnit: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -8,
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#4B4BFF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#312e81',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  footerPrimaryButton: {
    flex: 1,
  },
  secondaryButton: {
    width: 100,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#94a3b8',
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#475569',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryPlaceholder: {
    width: 100,
  },
});

export default AnalysisScreen;
