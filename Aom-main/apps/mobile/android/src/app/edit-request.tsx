import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { StatusDialog } from '@/components/status-dialog';
import { FieldError, TextField } from '@/components/text-field';
import { Colors, Radius } from '@/constants/theme';
import { ENTITY_TYPES, updateRequest, useRequest, type RequestInput } from '@/lib/requests-store';
import { updateRequest as updateBackendRequest } from '@/services/requests';

type Form = Pick<RequestInput, 'entity' | 'type' | 'tsp' | 'services' | 'bank' | 'branch'>;

const REQUIRED: (keyof Form)[] = ['entity', 'type', 'services', 'bank'];

/** Edits the existing request given by `id`. New requests use the new-request flow. */
export default function EditRequestScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useRequest(id);

  const [form, setForm] = useState<Form>(() =>
    existing
      ? {
          entity: existing.entity,
          type: existing.type,
          tsp: existing.tsp,
          services: existing.services,
          bank: existing.bank,
          branch: existing.branch,
        }
      : { entity: '', type: '', tsp: '', services: '', bank: '', branch: '' },
  );
  const [submitted, setSubmitted] = useState(false);
  const [pickingType, setPickingType] = useState(false);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const set = (key: keyof Form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const missing = (key: keyof Form) => submitted && REQUIRED.includes(key) && !form[key].trim();

  const save = async () => {
    setSubmitted(true);
    if (REQUIRED.some((key) => !form[key].trim())) return;
    if (!existing) return;
    if (!existing.backendId) {
      setSubmissionError('This sample request is not stored in the backend and cannot be edited there.');
      return;
    }

    setSaving(true);
    setSubmissionError(null);
    try {
      await updateBackendRequest({
        entityName: form.entity.trim(),
        entityType: form.type,
        services: form.services.trim(),
        tsp: form.tsp.trim(),
        bankName: form.bank.trim(),
        branchName: form.branch.trim(),
        assignedByName: existing.assignedBy,
      }, existing.backendId);
      updateRequest(existing.id, { ...form, stakeholder: existing.stakeholder });
      setDone(true);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : 'Could not save changes. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Screen
        header={<AppHeader title="Edit request" />}
        footer={
          <View style={styles.actions}>
            <PrimaryButton title={saving ? 'Saving…' : 'Save Changes'} onPress={() => void save()} disabled={saving} />
            <PrimaryButton title="Cancel" variant="outline" onPress={() => router.back()} />
          </View>
        }
      >
        <View style={styles.page}>
          <View style={styles.intro}>
            <Text style={styles.heading}>Edit Request</Text>
            <Text style={styles.subheading}>You can edit the data on this screen.</Text>
          </View>

          <View style={styles.fields}>
            {submissionError ? <FieldError message={submissionError} /> : null}
            <TextField
              label="Entity Name *"
              value={form.entity}
              onChangeText={set('entity')}
              placeholder="Entity name"
              invalid={missing('entity')}
            />
            <View>
              <Text style={styles.label}>Entity Type *</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setPickingType(true)}
                style={[styles.select, missing('type') && styles.selectError]}
              >
                <Text style={[styles.selectText, !form.type && styles.placeholder]}>
                  {form.type || 'Select entity type'}
                </Text>
                <Ionicons name="chevron-forward" size={20} color={Colors.navy} />
              </Pressable>
            </View>
            <TextField label="TSP" value={form.tsp} onChangeText={set('tsp')} placeholder="TSP" />
            <TextField
              label="Services *"
              value={form.services}
              onChangeText={set('services')}
              placeholder="e.g. Payments, API"
              invalid={missing('services')}
            />
            <TextField
              label="Bank Name *"
              value={form.bank}
              onChangeText={set('bank')}
              placeholder="Bank name"
              invalid={missing('bank')}
            />
            <TextField
              label="Branch Name"
              value={form.branch}
              onChangeText={set('branch')}
              placeholder="Branch name"
            />
            {submitted && REQUIRED.some((key) => !form[key].trim()) ? (
              <FieldError message="Please fill in all required fields." />
            ) : null}
          </View>
        </View>
      </Screen>

      <Modal
        transparent
        animationType="fade"
        visible={pickingType}
        onRequestClose={() => setPickingType(false)}
      >
        <Pressable style={styles.scrim} onPress={() => setPickingType(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Entity Type</Text>
            {ENTITY_TYPES.map((type) => (
              <Pressable
                key={type}
                accessibilityRole="button"
                onPress={() => {
                  set('type')(type);
                  setPickingType(false);
                }}
                style={styles.option}
              >
                <Text style={[styles.optionText, form.type === type && styles.optionActive]}>
                  {type}
                </Text>
                {form.type === type ? (
                  <Ionicons name="checkmark" size={20} color={Colors.teal} />
                ) : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal transparent animationType="fade" visible={done} onRequestClose={() => router.back()}>
        <StatusDialog
          variant="custom"
          icon={
            <View style={styles.dialogIcon}>
              <Ionicons name="create-outline" size={30} color={Colors.teal} />
            </View>
          }
          title={'Request Edited\nSuccessfully'}
          message="Your changes have been saved."
          action={<PrimaryButton title="Close" onPress={() => router.back()} />}
        />
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 16,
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
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Colors.scrim,
  },
  sheet: {
    gap: 4,
    padding: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: Colors.surface,
  },
  sheetTitle: {
    marginBottom: 8,
    color: Colors.navy,
    fontSize: 20,
    fontWeight: '700',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  optionText: {
    color: Colors.navy,
    fontSize: 16,
  },
  optionActive: {
    color: Colors.teal,
    fontWeight: '600',
  },
  dialogIcon: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: '#E8F3FB',
  },
});
