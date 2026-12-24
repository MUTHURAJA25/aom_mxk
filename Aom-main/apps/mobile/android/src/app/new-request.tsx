import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { FieldError, TextField } from '@/components/text-field';
import { Colors, Radius } from '@/constants/theme';
import { addRequest, ENTITY_TYPES, formatRequestDate } from '@/lib/requests-store';
import { ApiError } from '@/services/api-client';
import { createRequest } from '@/services/requests';

type Step = 0 | 1 | 2;

type Form = {
  entity: string;
  type: string;
  tsp: string;
  services: string;
  bank: string;
  branch: string;
  assignedBy: string;
  date: Date | null;
};

const EMPTY: Form = {
  entity: '',
  type: '',
  tsp: '',
  services: '',
  bank: '',
  branch: '',
  assignedBy: '',
  date: null,
};

const REQUIRED: Record<0 | 1, (keyof Form)[]> = {
  0: ['entity', 'type', 'services'],
  1: ['bank', 'branch', 'assignedBy', 'date'],
};

const STEP_LABELS = ['STEP 1 OF 2  ·  ENTITY', 'STEP 2 OF 2  ·  BANK & ASSIGNMENT'];

/** Three-step flow for adding a request: entity, bank & assignment, then confirmation. */
export default function NewRequestScreen() {
  const [step, setStep] = useState<Step>(0);
  const [form, setForm] = useState<Form>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [pickingDate, setPickingDate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  // Shown instead of the form once a request was submitted (or rejected as a duplicate).
  const [result, setResult] = useState<'created' | 'duplicate' | null>(null);

  const set =
    <K extends keyof Form>(key: K) =>
    (value: Form[K]) =>
      setForm((prev) => ({ ...prev, [key]: value }));

  const isEmpty = (key: keyof Form) => {
    const value = form[key];
    return value === null || (typeof value === 'string' && !value.trim());
  };
  const missing = (key: keyof Form) => submitted && isEmpty(key);
  const stepIncomplete = step !== 2 && REQUIRED[step].some(isEmpty);

  const goBack = () => {
    setSubmitted(false);
    setTypeOpen(false);
    if (step === 0) router.back();
    else setStep((step - 1) as Step);
  };

  // Android's back button should move between steps too.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (result === 'duplicate') {
        setResult(null);
        return true;
      }
      if (result === 'created' || step === 0) return false;
      setStep((step - 1) as Step);
      return true;
    });
    return () => subscription.remove();
  }, [step, result]);

  const next = () => {
    if (stepIncomplete) {
      setSubmitted(true);
      return;
    }
    setSubmitted(false);
    setTypeOpen(false);
    setStep((step + 1) as Step);
  };

  const submit = async () => {
    if (!form.date) return;
    setSaving(true);
    setSubmissionError(null);
    try {
      const created = await createRequest({
        entityName: form.entity.trim(),
        entityType: form.type,
        services: form.services.trim(),
        tsp: form.tsp.trim(),
        bankName: form.bank.trim(),
        branchName: form.branch.trim(),
        assignedByName: form.assignedBy.trim(),
      });
      addRequest({
        entity: form.entity.trim(),
        type: form.type,
        tsp: form.tsp.trim(),
        services: form.services.trim(),
        bank: form.bank.trim(),
        branch: form.branch.trim(),
        stakeholder: 'Stakeholder A',
        assignedBy: form.assignedBy.trim(),
        date: formatRequestDate(form.date),
      }, created.data.id);
      setResult('created');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setResult('duplicate');
        return;
      }
      setSubmissionError(error instanceof Error ? error.message : 'Could not create the request. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const addAnother = () => {
    setForm(EMPTY);
    setSubmitted(false);
    setStep(0);
    setResult(null);
  };

  const footer =
    step === 0 ? (
      <>
        <PrimaryButton title="Continue" onPress={next} />
        <PrimaryButton title="Cancel" variant="outline" onPress={() => router.back()} />
      </>
    ) : step === 1 ? (
      <>
        <PrimaryButton title="Review Request" onPress={next} />
        <PrimaryButton title="Back to Entity" variant="outline" onPress={goBack} />
      </>
    ) : (
      <>
        <PrimaryButton title={saving ? 'Submitting…' : 'Submit Request'} onPress={() => void submit()} disabled={saving} />
        <PrimaryButton title="Back to Review" variant="outline" onPress={goBack} />
      </>
    );

  if (result === 'created') {
    return (
      <Screen
        header={<AppHeader title="Request created" />}
        footer={
          <View style={styles.actions}>
            <PrimaryButton title="View All Requests" onPress={() => router.back()} />
            <PrimaryButton title="Add Another Request" variant="outline" onPress={addAnother} />
          </View>
        }
      >
        <View style={styles.resultWrap}>
          <ResultCard
            tone="success"
            title={'New Request Created\nSuccessfully'}
            message={`${form.entity.trim()} · ${form.bank.trim()}`}
          />
          <Text style={styles.resultHint}>You can find this request in All Requests.</Text>
        </View>
      </Screen>
    );
  }

  if (result === 'duplicate') {
    return (
      <Screen
        header={<AppHeader title="Duplicate request" onBack={() => setResult(null)} />}
        footer={<PrimaryButton title="Close" onPress={() => setResult(null)} />}
      >
        <View style={styles.resultWrap}>
          <ResultCard
            tone="warning"
            title="Duplicate Request Found"
            message={`${form.entity.trim()} from ${form.type} has already been requested for ${form.bank.trim()}. Duplicate requests are not allowed.`}
          />
          <View style={styles.banner}>
            <Ionicons name="document-text-outline" size={18} color={Colors.warningText} />
            <Text style={styles.bannerText}>Your request was not submitted</Text>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <>
      <Screen
        header={
          <AppHeader title={step === 2 ? 'Confirm request' : 'New request'} onBack={goBack} />
        }
        footer={<View style={styles.actions}>{footer}</View>}
      >
        <View style={styles.page}>
          {step < 2 ? <Text style={styles.step}>{STEP_LABELS[step]}</Text> : null}
          <View style={styles.intro}>
            <Text style={styles.heading}>
              {step === 0
                ? 'Entity Information'
                : step === 1
                  ? 'Bank & Assignment'
                  : 'Confirm Request'}
            </Text>
            <Text style={styles.subheading}>
              {step === 0
                ? 'Fields marked * are required.'
                : step === 1
                  ? 'Complete the remaining details.'
                  : 'Before submitting your request, ensure all information is accurate and complete.'}
            </Text>
          </View>

          {step === 0 ? (
            <View style={styles.fields}>
              <TextField
                label="Entity Name *"
                value={form.entity}
                onChangeText={set('entity')}
                placeholder="Enter entity name"
                invalid={missing('entity')}
              />
              <View>
                <Text style={styles.label}>Entity Type *</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: typeOpen }}
                  onPress={() => setTypeOpen((open) => !open)}
                  style={[
                    styles.select,
                    typeOpen && styles.selectOpen,
                    missing('type') && styles.selectError,
                  ]}
                >
                  <Text style={[styles.selectText, !form.type && styles.placeholder]}>
                    {form.type || 'Select entity type'}
                  </Text>
                  <Ionicons
                    name={typeOpen ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={Colors.navy}
                  />
                </Pressable>
                {typeOpen ? (
                  <View style={styles.options}>
                    {ENTITY_TYPES.map((type) => {
                      const selected = form.type === type;
                      return (
                        <Pressable
                          key={type}
                          accessibilityRole="radio"
                          accessibilityState={{ selected }}
                          onPress={() => {
                            set('type')(type);
                            setTypeOpen(false);
                          }}
                          style={[styles.option, selected && styles.optionSelected]}
                        >
                          <Text style={styles.optionText}>{type}</Text>
                          <View style={[styles.radio, selected && styles.radioSelected]}>
                            {selected ? <View style={styles.radioDot} /> : null}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </View>
              <TextField
                label="TSP"
                value={form.tsp}
                onChangeText={set('tsp')}
                placeholder="Enter TSP"
              />
              <TextField
                label="Services *"
                value={form.services}
                onChangeText={set('services')}
                placeholder="Enter services"
                invalid={missing('services')}
              />
              {submitted && stepIncomplete ? (
                <FieldError message="Please fill in all required fields." />
              ) : null}
            </View>
          ) : null}

          {step === 1 ? (
            <View style={styles.fields}>
              <TextField
                label="Bank Name *"
                value={form.bank}
                onChangeText={set('bank')}
                placeholder="Enter bank name"
                invalid={missing('bank')}
              />
              <TextField
                label="Branch Name *"
                value={form.branch}
                onChangeText={set('branch')}
                placeholder="Enter branch name"
              />
              <TextField
                label="Task Assigned By *"
                value={form.assignedBy}
                onChangeText={set('assignedBy')}
                placeholder="Enter your name"
                invalid={missing('assignedBy')}
              />
              <View>
                <Text style={styles.label}>Date *</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setPickingDate(true)}
                  style={[styles.select, missing('date') && styles.selectError]}
                >
                  <Text style={[styles.selectText, !form.date && styles.placeholder]}>
                    {form.date ? formatRequestDate(form.date) : 'Select Date'}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color={Colors.navy} />
                </Pressable>
                {pickingDate ? (
                  <DateTimePicker
                    value={form.date ?? new Date()}
                    mode="date"
                    onChange={(event, date) => {
                      setPickingDate(false);
                      if (event.type === 'set' && date) set('date')(date);
                    }}
                  />
                ) : null}
              </View>
              {submitted && stepIncomplete ? (
                <FieldError message="Please fill in all required fields." />
              ) : null}
            </View>
          ) : null}

          {step === 2 ? (
            <View style={styles.fields}>
              {submissionError ? <FieldError message={submissionError} /> : null}
              <SummaryCard
                title="Entity Information"
                rows={[
                  ['Entity Name', form.entity],
                  ['Entity Type', form.type],
                  ['TSP', form.tsp],
                  ['Services', form.services],
                ]}
              />
              <SummaryCard
                title="Bank Information"
                rows={[
                  ['Bank Name', form.bank],
                  ['Branch Name', form.branch],
                ]}
              />
              <SummaryCard
                title="Assignment Information"
                rows={[
                  ['Task Assigned By', form.assignedBy],
                  ['Date', form.date ? formatRequestDate(form.date) : ''],
                ]}
              />
            </View>
          ) : null}
        </View>
      </Screen>
    </>
  );
}

function ResultCard({
  tone,
  title,
  message,
}: {
  tone: 'success' | 'warning';
  title: string;
  message: string;
}) {
  const success = tone === 'success';
  return (
    <View style={styles.resultCard}>
      <View
        style={[styles.resultIcon, success ? styles.resultIconSuccess : styles.resultIconWarning]}
      >
        <Ionicons
          name={success ? 'checkmark-circle-outline' : 'warning-outline'}
          size={30}
          color={success ? Colors.teal : Colors.warningText}
        />
      </View>
      <Text style={styles.resultTitle}>{title}</Text>
      <Text style={styles.resultMessage}>{message}</Text>
    </View>
  );
}

function SummaryCard({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>{label}</Text>
          <Text style={styles.summaryValue}>{value.trim() || '-'}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 16,
  },
  step: {
    color: Colors.teal,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
  intro: {
    gap: 8,
  },
  heading: {
    color: Colors.navy,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 34,
  },
  subheading: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  fields: {
    gap: 16,
  },
  actions: {
    gap: 12,
  },
  label: {
    marginBottom: 7,
    color: Colors.navy,
    fontSize: 13.5,
  },
  select: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: Radius.medium,
    backgroundColor: Colors.inputBackground,
  },
  selectOpen: {
    borderWidth: 1.6,
    borderColor: Colors.teal,
    backgroundColor: Colors.surface,
  },
  selectError: {
    borderWidth: 1.6,
    borderColor: Colors.error,
  },
  selectText: {
    color: Colors.navy,
    fontSize: 15,
    fontWeight: '500',
  },
  placeholder: {
    color: Colors.placeholder,
    fontWeight: '400',
  },
  options: {
    marginTop: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: Radius.medium,
    backgroundColor: Colors.surface,
  },
  option: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  optionSelected: {
    backgroundColor: Colors.infoSoft,
  },
  optionText: {
    color: Colors.navy,
    fontSize: 14,
  },
  radio: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.placeholder,
    borderRadius: 10,
  },
  radioSelected: {
    borderColor: Colors.teal,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.teal,
  },
  card: {
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 16,
    backgroundColor: Colors.surface,
  },
  cardTitle: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  summaryRow: {
    gap: 4,
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    lineHeight: 15,
  },
  summaryValue: {
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  resultWrap: {
    gap: 16,
  },
  resultCard: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  resultIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
  },
  resultIconSuccess: {
    backgroundColor: Colors.tealSoft,
  },
  resultIconWarning: {
    backgroundColor: '#F6EBDD',
  },
  resultTitle: {
    color: Colors.navy,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    textAlign: 'center',
  },
  resultMessage: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  resultHint: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#F3E1B8',
    borderRadius: 12,
    backgroundColor: Colors.warningSoft,
  },
  bannerText: {
    color: Colors.warningText,
    fontSize: 13,
    fontWeight: '600',
  },
});
