import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import api from '../../services/api';
import Loader from '../../components/common/Loader';
import { colors } from '../../theme/colors';

export default function AnalyticsScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.getUserAnalytics();
        setData(response);
      } catch (err) {
        setError('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <Loader message="Loading analytics..." />;
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  const stats = [
    { label: 'Total Uploads', value: data?.total_uploads ?? 0 },
    { label: 'Total Downloads', value: data?.total_downloads ?? 0 },
    { label: 'Points', value: data?.points ?? 0 },
    { label: 'Average Rating', value: data?.average_rating ?? 0 },
  ];

  const report = Array.isArray(data?.downloads_report) ? data.downloads_report : [];
  const recentUploads = Array.isArray(data?.recent_uploads) ? data.recent_uploads : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Contributor Dashboard</Text>
      <Text style={styles.subtitle}>Track your uploads, downloads, and engagement</Text>

      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={styles.statLabel}>{s.label}</Text>
            <Text style={styles.statValue}>{s.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Uploads</Text>
        {recentUploads.length === 0 ? (
          <Text style={styles.empty}>No data yet.</Text>
        ) : (
          recentUploads.map((r) => (
            <View key={r.id} style={styles.row}>
              <Text style={styles.rowTitle} numberOfLines={1}>{r.title}</Text>
              <Text style={styles.rowMeta}>Downloads: {r.downloads ?? 0} · Rating: {Number(r.rating_avg ?? 0).toFixed(1)}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Downloads Report</Text>
        {report.length === 0 ? (
          <Text style={styles.empty}>No data yet.</Text>
        ) : (
          report.map((r) => (
            <View key={r.id} style={styles.row}>
              <Text style={styles.rowTitle} numberOfLines={1}>{r.title}</Text>
              <Text style={styles.rowMeta}>Downloads: {r.downloads} · Rating: {Number(r.rating_avg ?? 0).toFixed(1)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorCard: { backgroundColor: colors.surface, padding: 24, borderRadius: 12 },
  errorText: { color: colors.error, fontSize: 16 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginBottom: 20 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: 24 },
  statCard: {
    width: '48%',
    marginHorizontal: '1%',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: { fontSize: 13, color: colors.textSecondary, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '700', color: colors.primary },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 12 },
  row: {
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowMeta: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  empty: { color: colors.textMuted, fontSize: 15 },
});
