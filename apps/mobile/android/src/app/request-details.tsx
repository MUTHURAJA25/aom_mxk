import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { StatusDialog } from '@/components/status-dialog';
import { Colors } from '@/constants/theme';
import { deleteRequest as removeLocalRequest, useRequest } from '@/lib/requests-store';
import { deleteRequest as deleteBackendRequest } from '@/services/requests';

export default function RequestDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useRequest(id);
  const [confirming, setConfirming] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!request) {
    return (
      <Screen header={<AppHeader title="Request details" />}>
        <Text style={styles.subheading}>This request could not be found.</Text>
      </Screen>
    );
  }

  const sections = [
    {
      title: 'Entity Information',
      rows: [
        ['Entity Name', request.entity],
        ['Entity Type', request.type],
        ['TSP', request.tsp],
        ['Services', request.services],
      ],
    },
    {
      title: 'Bank Information',
      rows: [
        ['Bank', request.bank],
        ['Branch', request.branch],
      ],
    },
    {
      title: 'Assignment Information',
      rows: [
        ['Task Assigned By', request.assignedBy],
        ['Date', request.date],
      ],
    },
  ];

  // The request is only removed once the success dialog is closed, so this page
  // keeps showing it behind the dialog.
  const close = () => {
    router.back();
  };

  const confirmDelete = async () => {
    if (!request.backendId) {
      setDeleteError('This sample request is not stored in the backend and cannot be deleted there.');
      return;
    }

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteBackendRequest(request.backendId);
      removeLocalRequest(request.id);
      setConfirming(false);
      setDeleted(true);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete the request. Try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Screen
      header={<AppHeader title="Request details" />}
      footer={
        <View style={styles.actions}>
          <PrimaryButton
            title="Edit Request"
            icon="create-outline"
            onPress={() =>
              router.push({
                pathname: '/edit-request',
                params: { id: request.id },
              })
            }
          />
          <PrimaryButton
            title="Delete Request"
            icon="trash-outline"
            variant="outline"
            onPress={() => {
              setDeleteError(null);
              setConfirming(true);
            }}
          />
        </View>
      }
    >
      <View style={styles.page}>
        <View style={styles.intro}>
          <Text style={styles.heading}>{request.entity}</Text>
          <Text style={styles.subheading}>Request details</Text>
        </View>

        {sections.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.cardTitle}>{section.title}</Text>
            <View style={styles.rows}>
              {section.rows.map(([label, value]) => (
                <View key={label} style={styles.row}>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.value}>{value}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      <Modal
        transparent
        animationType="fade"
        visible={confirming}
        onRequestClose={() => setConfirming(false)}
      >
        <StatusDialog
          variant="custom"
          icon={
            <View style={[styles.dialogIcon, styles.dialogIconDanger]}>
              <Ionicons name="trash-outline" size={30} color={Colors.errorStrong} />
            </View>
          }
          title="Delete this request?"
          message={deleteError ?? `${request.entity} for ${request.bank} will be removed.\nThis action cannot be undone.`}
          action={
            <>
              <PrimaryButton
                title={deleting ? 'Deleting…' : 'Delete Request'}
                icon="trash-outline"
                variant="danger"
                onPress={() => void confirmDelete()}
                disabled={deleting}
              />
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setConfirming(false)}
              />
            </>
          }
        />
      </Modal>

      <Modal transparent animationType="fade" visible={deleted} onRequestClose={close}>
        <StatusDialog
          variant="custom"
          icon={
            <View style={styles.dialogIcon}>
              <Ionicons name="trash-outline" size={30} color={Colors.teal} />
            </View>
          }
          title={'Request Deleted\nSuccessfully'}
          message="The request has been removed."
          action={<PrimaryButton title="Close" onPress={close} />}
        />
      </Modal>
    </Screen>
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
  card: {
    gap: 16,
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
  rows: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  value: {
    flexShrink: 1,
    color: Colors.navy,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    textAlign: 'right',
  },
  actions: {
    gap: 12,
  },
  dialogIcon: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 38,
    backgroundColor: Colors.tealSoft,
  },
  dialogIconDanger: {
    backgroundColor: '#FCE8EA',
  },
});
