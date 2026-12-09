import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Calculator = 'mortgage' | 'growth';

const COLORS = {
  ink: '#14243A',
  navy: '#10243D',
  navySoft: '#1C3552',
  green: '#2CCB91',
  greenDark: '#087B59',
  background: '#F4F7FA',
  card: '#FFFFFF',
  text: '#17283D',
  muted: '#7C8998',
  line: '#E8EDF2',
  paleGreen: '#E8F8F1',
  paleBlue: '#EAF1F8',
};

const money = (value: number) =>
  new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
  }).format(Math.max(0, Number.isFinite(value) ? value : 0)) + ' ₽';

const compactMoney = (value: number) => {
  if (value >= 1000000000) return (value / 1000000000).toFixed(1).replace('.', ',') + ' млрд ₽';
  if (value >= 1000000) return (value / 1000000).toFixed(1).replace('.', ',') + ' млн ₽';
  if (value >= 1000) return Math.round(value / 1000) + ' тыс. ₽';
  return Math.round(value) + ' ₽';
};

const numberValue = (value: string) => {
  const parsed = Number(value.replace(',', '.').replace(/\s/g, ''));
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
};

function Field({
  label,
  value,
  onChange,
  suffix,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
  hint?: string;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputShell}>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          style={styles.input}
          selectTextOnFocus
          placeholder="0"
          placeholderTextColor="#AAB4BF"
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function ResultCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail?: string;
  accent?: boolean;
}) {
  return (
    <View style={[styles.resultCard, accent && styles.resultCardAccent]}>
      <Text style={[styles.resultLabel, accent && styles.resultLabelAccent]}>{label}</Text>
      <Text style={[styles.resultValue, accent && styles.resultValueAccent]}>{value}</Text>
      {detail ? <Text style={[styles.resultDetail, accent && styles.resultDetailAccent]}>{detail}</Text> : null}
    </View>
  );
}

function MiniBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const width = max > 0 ? Math.max(2, (value / max) * 100) : 2;
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: width + '%', backgroundColor: color }]} />
      </View>
      <Text style={styles.barValue}>{compactMoney(value)}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const [calculator, setCalculator] = useState<Calculator>('mortgage');

  const [propertyPrice, setPropertyPrice] = useState('8000000');
  const [downPayment, setDownPayment] = useState('2000000');
  const [mortgageRate, setMortgageRate] = useState('8');
  const [mortgageYears, setMortgageYears] = useState('20');

  const [initialCapital, setInitialCapital] = useState('500000');
  const [monthlyAddition, setMonthlyAddition] = useState('20000');
  const [annualReturn, setAnnualReturn] = useState('12');
  const [investmentYears, setInvestmentYears] = useState('10');

  const mortgage = useMemo(() => {
    const price = numberValue(propertyPrice);
    const down = Math.min(numberValue(downPayment), price);
    const principal = Math.max(0, price - down);
    const annualRate = numberValue(mortgageRate) / 100;
    const years = Math.min(50, numberValue(mortgageYears));
    const months = Math.max(0, Math.round(years * 12));
    const monthlyRate = annualRate / 12;
    let payment = 0;
    if (months > 0 && principal > 0) {
      payment = monthlyRate === 0
        ? principal / months
        : principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
    }
    const total = payment * months;
    return {
      principal,
      down,
      payment,
      total,
      overpayment: Math.max(0, total - principal),
      months,
      downPercent: price > 0 ? (down / price) * 100 : 0,
    };
  }, [propertyPrice, downPayment, mortgageRate, mortgageYears]);

  const growth = useMemo(() => {
    const initial = numberValue(initialCapital);
    const monthly = numberValue(monthlyAddition);
    const annual = numberValue(annualReturn) / 100;
    const years = Math.min(80, numberValue(investmentYears));
    const months = Math.round(years * 12);
    const rate = annual / 12;
    let balance = initial;
    const points: number[] = [initial];
    for (let month = 1; month <= months; month += 1) {
      balance = balance * (1 + rate) + monthly;
      if (month % 12 === 0 || month === months) points.push(balance);
    }
    const contributions = initial + monthly * months;
    return {
      total: balance,
      contributions,
      profit: Math.max(0, balance - contributions),
      points,
      months,
      years,
    };
  }, [initialCapital, monthlyAddition, annualReturn, investmentYears]);

  const maxPoint = Math.max(1, ...growth.points);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>F</Text></View>
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandName}>FinancePro</Text>
              <Text style={styles.brandCaption}>ФИНАНСЫ ПОД КОНТРОЛЕМ</Text>
            </View>
            <View style={styles.versionPill}><View style={styles.statusDot} /><Text style={styles.versionText}>BETA</Text></View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.eyebrow}>УМНЫЕ ФИНАНСОВЫЕ РЕШЕНИЯ</Text>
            <Text style={styles.heroTitle}>Считай сегодня.{'\n'}Планируй завтра.</Text>
            <Text style={styles.heroSubtitle}>Понятные расчёты, чтобы увереннее принимать финансовые решения.</Text>
            <View style={styles.heroFoot}>
              <View style={styles.heroIcon}><Text style={styles.heroIconText}>↗</Text></View>
              <Text style={styles.heroFootText}>Твои цифры. Твои решения.</Text>
            </View>
          </View>

          <View style={styles.calculatorSwitch}>
            <Pressable
              onPress={() => setCalculator('mortgage')}
              style={[styles.switchButton, calculator === 'mortgage' && styles.switchButtonActive]}
            >
              <Text style={styles.switchIcon}>⌂</Text>
              <Text style={[styles.switchText, calculator === 'mortgage' && styles.switchTextActive]}>Ипотека</Text>
            </Pressable>
            <Pressable
              onPress={() => setCalculator('growth')}
              style={[styles.switchButton, calculator === 'growth' && styles.switchButtonActive]}
            >
              <Text style={styles.switchIcon}>↗</Text>
              <Text style={[styles.switchText, calculator === 'growth' && styles.switchTextActive]}>Капитал</Text>
            </Pressable>
          </View>

          {calculator === 'mortgage' ? (
            <View>
              <SectionTitle title="Ипотечный калькулятор" subtitle="Рассчитай платёж и стоимость кредита" />
              <View style={styles.panel}>
                <Field label="Стоимость недвижимости" value={propertyPrice} onChange={setPropertyPrice} suffix="₽" />
                <View style={styles.fieldDivider} />
                <Field label="Первоначальный взнос" value={downPayment} onChange={setDownPayment} suffix="₽" hint={mortgage.downPercent.toFixed(1).replace('.', ',') + '% от стоимости'} />
                <View style={styles.twoFields}>
                  <View style={styles.halfField}>
                    <Field label="Процентная ставка" value={mortgageRate} onChange={setMortgageRate} suffix="%" />
                  </View>
                  <View style={styles.halfField}>
                    <Field label="Срок кредита" value={mortgageYears} onChange={setMortgageYears} suffix="лет" />
                  </View>
                </View>
              </View>

              <SectionTitle title="Результат расчёта" subtitle="Аннуитетный платёж, равными суммами каждый месяц" />
              <View style={styles.primaryResult}>
                <Text style={styles.primaryResultLabel}>ЕЖЕМЕСЯЧНЫЙ ПЛАТЁЖ</Text>
                <Text style={styles.primaryResultValue}>{money(mortgage.payment)}</Text>
                <Text style={styles.primaryResultNote}>Предварительный расчёт без учёта страховок и дополнительных комиссий</Text>
              </View>
              <View style={styles.resultGrid}>
                <ResultCard label="Сумма кредита" value={compactMoney(mortgage.principal)} />
                <ResultCard label="Переплата" value={compactMoney(mortgage.overpayment)} />
                <ResultCard label="Всего выплат" value={compactMoney(mortgage.total)} />
                <ResultCard label="Срок" value={mortgage.months ? (mortgage.months / 12).toLocaleString('ru-RU') + ' лет' : '—'} />
              </View>
              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Из чего складывается выплата</Text>
                <MiniBar label="Основной долг" value={mortgage.principal} max={Math.max(1, mortgage.total)} color={COLORS.navySoft} />
                <MiniBar label="Проценты банку" value={mortgage.overpayment} max={Math.max(1, mortgage.total)} color={COLORS.green} />
                <View style={styles.noteBox}>
                  <Text style={styles.noteIcon}>i</Text>
                  <Text style={styles.noteText}>Расчёт использует аннуитетную схему: проценты начисляются на остаток долга. Фактические условия определяет банк.</Text>
                </View>
              </View>
            </View>
          ) : (
            <View>
              <SectionTitle title="Калькулятор капитала" subtitle="Посмотри, как растут накопления со временем" />
              <View style={styles.panel}>
                <Field label="Начальный капитал" value={initialCapital} onChange={setInitialCapital} suffix="₽" />
                <View style={styles.fieldDivider} />
                <Field label="Ежемесячное пополнение" value={monthlyAddition} onChange={setMonthlyAddition} suffix="₽" />
                <View style={styles.twoFields}>
                  <View style={styles.halfField}>
                    <Field label="Доходность в год" value={annualReturn} onChange={setAnnualReturn} suffix="%" />
                  </View>
                  <View style={styles.halfField}>
                    <Field label="Срок инвестиций" value={investmentYears} onChange={setInvestmentYears} suffix="лет" />
                  </View>
                </View>
              </View>

              <SectionTitle title="Твой будущий капитал" subtitle="При условии ежемесячной капитализации дохода" />
              <View style={styles.primaryResult}>
                <Text style={styles.primaryResultLabel}>ИТОГОВАЯ СУММА</Text>
                <Text style={styles.primaryResultValue}>{money(growth.total)}</Text>
                <Text style={styles.primaryResultNote}>Через {growth.years} {growth.years === 1 ? 'год' : growth.years > 1 && growth.years < 5 ? 'года' : 'лет'} при заданных параметрах</Text>
              </View>
              <View style={styles.resultGrid}>
                <ResultCard label="Твои вложения" value={compactMoney(growth.contributions)} />
                <ResultCard label="Доход" value={compactMoney(growth.profit)} accent />
              </View>
              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Рост капитала</Text>
                <View style={styles.chart}>
                  {growth.points.slice(0, 12).map((point, index) => (
                    <View style={styles.chartColumn} key={'point-' + index}>
                      <View style={styles.chartBarTrack}>
                        <View style={[styles.chartBar, { height: Math.max(4, (point / maxPoint) * 100) + '%' }]} />
                      </View>
                      <Text style={styles.chartYear}>{index === 0 ? 'Старт' : String(Math.min(index, growth.years)) + 'г'}</Text>
                    </View>
                  ))}
                </View>
                <View style={styles.chartLegend}>
                  <View style={styles.legendDot} />
                  <Text style={styles.legendText}>Оценка роста капитала по годам</Text>
                </View>
                <View style={styles.noteBox}>
                  <Text style={styles.noteIcon}>i</Text>
                  <Text style={styles.noteText}>Модель предполагает постоянную доходность и пополнение в конце каждого месяца. Реальная доходность может меняться; налоги, комиссии и инфляция не учтены.</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerBrand}>FinancePro</Text>
            <Text style={styles.footerText}>Планируй разумно. Действуй уверенно.</Text>
            <Text style={styles.footerDisclaimer}>Информационный инструмент, не индивидуальная финансовая рекомендация.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  brandMark: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.navy, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  brandTextWrap: { marginLeft: 10, flex: 1 },
  brandName: { color: COLORS.ink, fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  brandCaption: { color: COLORS.muted, fontSize: 8, fontWeight: '700', letterSpacing: 1.3, marginTop: 2 },
  versionPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F8F1', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.green, marginRight: 6 },
  versionText: { color: COLORS.greenDark, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  hero: { backgroundColor: COLORS.navy, borderRadius: 24, padding: 22, overflow: 'hidden', marginBottom: 18 },
  eyebrow: { color: '#8CA6C0', fontSize: 9, fontWeight: '800', letterSpacing: 1.7, marginBottom: 13 },
  heroTitle: { color: '#FFFFFF', fontSize: 29, lineHeight: 34, fontWeight: '800', letterSpacing: -0.8 },
  heroSubtitle: { color: '#C1D0DF', fontSize: 12, lineHeight: 19, marginTop: 11, maxWidth: 280 },
  heroFoot: { flexDirection: 'row', alignItems: 'center', marginTop: 18 },
  heroIcon: { width: 26, height: 26, borderRadius: 9, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center' },
  heroIconText: { color: COLORS.navy, fontSize: 18, fontWeight: '900' },
  heroFootText: { color: '#D5E1EC', fontSize: 11, fontWeight: '600', marginLeft: 9 },
  calculatorSwitch: { flexDirection: 'row', backgroundColor: '#E9EEF3', borderRadius: 16, padding: 4, marginBottom: 23 },
  switchButton: { flex: 1, minHeight: 44, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  switchButtonActive: { backgroundColor: '#FFFFFF', shadowColor: '#1B2F45', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  switchIcon: { color: COLORS.muted, fontSize: 17, marginRight: 7 },
  switchText: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  switchTextActive: { color: COLORS.ink },
  sectionHeading: { marginBottom: 12, marginTop: 2 },
  sectionTitle: { color: COLORS.ink, fontSize: 19, fontWeight: '800', letterSpacing: -0.4 },
  sectionSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  panel: { backgroundColor: COLORS.card, borderRadius: 19, padding: 17, marginBottom: 22, borderWidth: 1, borderColor: '#EDF1F5' },
  fieldWrap: { flex: 1 },
  fieldLabel: { color: '#718093', fontSize: 10, fontWeight: '700', marginBottom: 7 },
  inputShell: { minHeight: 46, borderRadius: 11, borderWidth: 1, borderColor: COLORS.line, backgroundColor: '#FAFBFC', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  input: { flex: 1, color: COLORS.ink, fontSize: 16, fontWeight: '700', paddingVertical: 9 },
  suffix: { color: COLORS.muted, fontSize: 12, fontWeight: '600', marginLeft: 5 },
  fieldHint: { color: COLORS.greenDark, fontSize: 10, marginTop: 5, fontWeight: '600' },
  fieldDivider: { height: 14 },
  twoFields: { flexDirection: 'row', gap: 12, marginTop: 17 },
  halfField: { flex: 1 },
  primaryResult: { backgroundColor: COLORS.navy, borderRadius: 19, padding: 19, marginBottom: 12 },
  primaryResultLabel: { color: '#91A9C0', fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  primaryResultValue: { color: '#FFFFFF', fontSize: 29, fontWeight: '800', letterSpacing: -0.7, marginTop: 8 },
  primaryResultNote: { color: '#B8C8D8', fontSize: 10, lineHeight: 15, marginTop: 8 },
  resultGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  resultCard: { width: '48%', flexGrow: 1, backgroundColor: COLORS.card, borderRadius: 15, padding: 14, borderWidth: 1, borderColor: '#EDF1F5', minHeight: 86 },
  resultCardAccent: { backgroundColor: COLORS.paleGreen, borderColor: '#D6F1E5' },
  resultLabel: { color: COLORS.muted, fontSize: 10, fontWeight: '600' },
  resultLabelAccent: { color: COLORS.greenDark },
  resultValue: { color: COLORS.ink, fontSize: 17, fontWeight: '800', marginTop: 9 },
  resultValueAccent: { color: COLORS.greenDark },
  resultDetail: { color: COLORS.muted, fontSize: 9, marginTop: 3 },
  resultDetailAccent: { color: COLORS.greenDark },
  panelTitle: { color: COLORS.ink, fontSize: 13, fontWeight: '800', marginBottom: 17 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  barLabel: { color: COLORS.muted, fontSize: 10, width: 100 },
  barTrack: { height: 8, flex: 1, backgroundColor: '#EDF1F5', borderRadius: 8, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 8 },
  barValue: { color: COLORS.ink, fontSize: 9, fontWeight: '700', width: 68, textAlign: 'right', marginLeft: 8 },
  noteBox: { flexDirection: 'row', backgroundColor: COLORS.paleBlue, borderRadius: 11, padding: 11, marginTop: 7 },
  noteIcon: { color: '#50708E', fontSize: 12, fontWeight: '800', marginRight: 8 },
  noteText: { color: '#5E748A', fontSize: 10, lineHeight: 15, flex: 1 },
  chart: { height: 130, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: 8 },
  chartColumn: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end', marginHorizontal: 2 },
  chartBarTrack: { width: '72%', height: 105, justifyContent: 'flex-end', backgroundColor: '#F1F5F8', borderRadius: 6, overflow: 'hidden' },
  chartBar: { width: '100%', backgroundColor: COLORS.green, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  chartYear: { color: COLORS.muted, fontSize: 8, marginTop: 6 },
  chartLegend: { flexDirection: 'row', alignItems: 'center', marginTop: 13, marginBottom: 12 },
  legendDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.green, marginRight: 7 },
  legendText: { color: COLORS.muted, fontSize: 9 },
  footer: { alignItems: 'center', paddingTop: 5, paddingBottom: 10 },
  footerBrand: { color: COLORS.ink, fontSize: 13, fontWeight: '800' },
  footerText: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  footerDisclaimer: { color: '#A3ADB8', fontSize: 8, textAlign: 'center', marginTop: 10, lineHeight: 13 },
});
