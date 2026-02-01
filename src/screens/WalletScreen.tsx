import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { Info, Trash2 } from 'lucide-react-native';
import { LexeraButton } from '../components/atoms/LexeraButton';
import { CredentialCard } from '../components/cards/CredentialCard';
import { CredentialsService } from '../api/credentialsService';
import { getRootHash } from '../utils/secureStore';

interface Credential {
  id: string;
  type: string;
  hash: string;
  date: number;
  status?: 'VALID' | 'REVOKED';
  verifiedAt?: string;
  iss?: string;
  exp?: number;
}

export default function WalletScreen() {
  const [rootHash, setRootHash] = useState('');
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCred, setSelectedCred] = useState<Credential | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const savedHash = await getRootHash();
        if (savedHash) setRootHash(savedHash);
        else Alert.alert('No Identity Found', 'Please onboard first.');
      } catch (e) {
        console.error('Failed to load hash', e);
      }
    })();
  }, []);

  const openDetails = (item: Credential) => {
    setSelectedCred(item);
    setModalVisible(true);
  };

  const issueCredential = async () => {
    setLoading(true);
    try {
      const token = await CredentialsService.issueCredential(
        'UNIVERSITY_DIPLOMA',
        rootHash,
      );

      const newEntry: Credential = {
        id: token.jti,
        type: token.type,
        hash: token.sub,
        date: token.iat,
        status: 'VALID',
      };

      setCredentials(prev => [newEntry, ...prev]);
    } catch (error: any) {
      Alert.alert('Issuance Error', error.message || 'Backend unavailable');
    } finally {
      setLoading(false);
    }
  };

  const refreshStatus = async (id: string) => {
    try {
      const result = await CredentialsService.checkStatus(id);
      updateCredentialState(id, result);
    } catch (error: any) {
      if (error.status === 403 || error.response?.status === 403) {
        updateCredentialState(id, { status: 'REVOKED' });
      } else {
        const msg = error.message || 'Registry unreachable';
        Platform.OS === 'web'
          ? window.alert(msg)
          : Alert.alert('Sync Error', msg);
      }
    }
  };

  const updateCredentialState = (id: string, updates: Partial<Credential>) => {
    setCredentials(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates } : c)),
    );
    setSelectedCred(prev => (prev?.id === id ? { ...prev, ...updates } : prev));
  };

  const handleRevoke = (id: string) => {
    const title = 'Revoke Credential';
    const message =
      'This will permanently invalidate this document. This action cannot be undone.';

    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${message}`)) executeRevocation(id);
    } else {
      Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Revoke',
          style: 'destructive',
          onPress: () => executeRevocation(id),
        },
      ]);
    }
  };

  const executeRevocation = async (id: string) => {
    try {
      await CredentialsService.revokeCredential(id, 'User Requested');
      updateCredentialState(id, { status: 'REVOKED' });

      const successMsg = 'Credential has been revoked.';
      Platform.OS === 'web'
        ? window.alert(successMsg)
        : Alert.alert('Success', successMsg);
    } catch (error: any) {
      const msg = error.message || 'Server Error';
      Platform.OS === 'web'
        ? window.alert(msg)
        : Alert.alert('Revocation Failed', msg);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.idSection}>
        <View style={styles.idBadge}>
          <Text style={styles.idLabel}>Active Identity Anchor</Text>
          <Text style={styles.idHash} numberOfLines={1}>
            {rootHash || 'No Hash Loaded'}
          </Text>
        </View>
      </View>

      <FlatList
        data={credentials}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Your Verified Documents</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <CredentialCard
              type={item.type}
              credentialId={item.id}
              identityHash={item.hash}
              issuedAt={item.date}
              status={item.status || 'VALID'}
            />
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.detailsBtn}
                onPress={() => openDetails(item)}>
                <Info size={16} color="#64748b" />
                <Text style={styles.detailsText}>Details</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleRevoke(item.id)}
                style={styles.revokeBtn}>
                <Trash2 size={16} color="#dc2626" />
                <Text style={styles.revokeText}>Revoke</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Wallet is Empty</Text>
            <Text style={styles.emptySub}>
              Issue your first verifiable credential below.
            </Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <LexeraButton
          title="Issue University Diploma"
          onPress={issueCredential}
          loading={loading}
        />
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Signature Details</Text>
              <View
                style={[
                  styles.miniBadge,
                  {
                    backgroundColor:
                      selectedCred?.status === 'REVOKED'
                        ? '#fee2e2'
                        : '#dcfce7',
                  },
                ]}>
                <Text
                  style={[
                    styles.miniBadgeText,
                    {
                      color:
                        selectedCred?.status === 'REVOKED'
                          ? '#dc2626'
                          : '#166534',
                    },
                  ]}>
                  {selectedCred?.status || 'VALID'}
                </Text>
              </View>
            </View>

            <ScrollView style={styles.detailsBody}>
              <DetailItem
                label="Credential ID (JTI)"
                value={selectedCred?.id}
              />

              <View style={styles.divider} />

              <View style={styles.statusInfoBlock}>
                <DetailItem
                  label="Issuer"
                  value={selectedCred?.iss || 'ro.lexera.status-registry'}
                />
                <DetailItem
                  label="Last Verified"
                  value={
                    selectedCred?.verifiedAt
                      ? new Date(selectedCred.verifiedAt).toLocaleString()
                      : 'Never checked'
                  }
                />
              </View>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => refreshStatus(selectedCred?.id!)}>
                <Text style={styles.actionButtonText}>
                  Verify Current Status
                </Text>
              </TouchableOpacity>

              {selectedCred?.status !== 'REVOKED' && (
                <TouchableOpacity
                  style={[styles.actionButton, styles.revokeButton]}
                  onPress={() => {
                    setModalVisible(false);
                    handleRevoke(selectedCred?.id!);
                  }}>
                  <Text style={styles.revokeButtonText}>
                    Revoke This Credential
                  </Text>
                </TouchableOpacity>
              )}
            </ScrollView>

            <LexeraButton
              title="Dismiss"
              variant="secondary"
              onPress={() => setModalVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const DetailItem = ({
  label,
  value,
  isCode,
}: {
  label: string;
  value?: string;
  isCode?: boolean;
}) => (
  <>
    <Text style={styles.dataLabel}>{label}</Text>
    {isCode ? (
      <View style={styles.codeBlock}>
        <Text style={styles.codeText}>{value}</Text>
      </View>
    ) : (
      <Text style={styles.dataValue}>{value}</Text>
    )}
  </>
);

const styles = StyleSheet.create({
  container: { backgroundColor: '#f8fafc', flex: 1 },
  idSection: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    padding: 20,
  },
  idBadge: { backgroundColor: '#f1f5f9', borderRadius: 10, padding: 12 },
  idLabel: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  idHash: {
    color: '#4f46e5',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    marginTop: 2,
  },
  listContent: { padding: 20 },
  sectionTitle: {
    color: '#1e293b',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  cardContainer: { marginBottom: 25 },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  detailsBtn: { flexDirection: 'row', alignItems: 'center' },
  detailsText: { color: '#64748b', fontSize: 12, marginLeft: 5 },
  revokeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  revokeText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyTitle: { color: '#94a3b8', fontSize: 18, fontWeight: '600' },
  emptySub: {
    color: '#cbd5e1',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    padding: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    maxHeight: '85%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: { color: '#1e293b', fontSize: 20, fontWeight: 'bold' },
  miniBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  miniBadgeText: { fontSize: 12, fontWeight: 'bold' },
  detailsBody: { marginBottom: 20 },
  dataLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 16,
    textTransform: 'uppercase',
  },
  dataValue: { color: '#1e293b', fontSize: 14 },
  codeBlock: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  codeText: {
    color: '#475569',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 20 },
  statusInfoBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 12,
  },
  actionButtonText: { color: '#4f46e5', fontWeight: '600' },
  revokeButton: { backgroundColor: '#fef2f2', borderColor: '#fecaca' },
  revokeButtonText: { color: '#dc2626', fontWeight: '600' },
});
