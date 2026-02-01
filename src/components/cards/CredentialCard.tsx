import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { ShieldCheck, Cpu } from 'lucide-react-native';
import { formatUnixTimestamp } from '../../utils/dateFormatter';

interface CredentialCardProps {
  type: string;
  identityHash: string;
  issuedAt: number | string;
  credentialId: string;
  status?: 'VALID' | 'REVOKED' | string;
}

export const CredentialCard = ({
  type,
  issuedAt,
  credentialId,
  status = 'VALID',
}: CredentialCardProps) => {
  const isRevoked = status === 'REVOKED';

  // Format type: UNIVERSITY_DIPLOMA -> University Diploma
  const formattedType = type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  return (
    <View style={[styles.card, isRevoked && styles.cardRevoked]}>
      <View style={styles.topRow}>
        <Cpu color="rgba(255,255,255,0.7)" size={24} />

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusBadge,
              isRevoked ? styles.badgeRevoked : styles.badgeValid,
            ]}>
            <Text style={styles.statusText}>{status.toUpperCase()}</Text>
          </View>
          <ShieldCheck
            color={isRevoked ? 'rgba(255,255,255,0.4)' : '#ffffff'}
            size={24}
          />
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.type}>{formattedType}</Text>

        <View style={styles.metaSection}>
          <Text style={styles.label}>Credential ID</Text>
          <Text style={styles.hash} numberOfLines={1} ellipsizeMode="middle">
            {credentialId}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>LEXERA SECURE CORE</Text>
        <Text style={styles.footerText}>
          {issuedAt ? formatUnixTimestamp(issuedAt) : 'N/A'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#4f46e5',
    borderRadius: 20,
    elevation: 8,
    padding: 24,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  cardRevoked: {
    backgroundColor: '#475569', // Slate-600 for a more "deactivated" feel
    shadowOpacity: 0.1,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  statusBadge: {
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeValid: {
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
    borderColor: '#34d399',
  },
  badgeRevoked: {
    backgroundColor: 'rgba(248, 113, 113, 0.2)',
    borderColor: '#f87171',
  },
  statusText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  content: {
    marginBottom: 24,
  },
  type: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  metaSection: {
    marginTop: 16,
  },
  label: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  hash: {
    color: '#ffffff',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    marginTop: 4,
    opacity: 0.9,
  },
  footer: {
    borderTopColor: 'rgba(255,255,255,0.15)',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 14,
  },
  footerText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
