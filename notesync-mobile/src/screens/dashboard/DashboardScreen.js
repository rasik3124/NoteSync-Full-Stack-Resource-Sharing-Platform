import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import ResourceCard from '../../components/resource/ResourceCard';
import Loader from '../../components/common/Loader';
import { colors } from '../../theme/colors';

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const [uploads, setUploads] = useState([]);
  const [stats, setStats] = useState({
    totalUploads: 0,
    totalDownloads: 0,
    avgRating: 0,
    totalReviews: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUploads = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const allResources = await api.getAll({});
      const myUploads = (Array.isArray(allResources) ? allResources : []).filter(
        (r) => r.uploader_id === user.id
      );
      const totalUploads = myUploads.length;
      const totalDownloads = myUploads.reduce((sum, r) => sum + (r.downloads || 0), 0);
      const totalReviews = myUploads.reduce((sum, r) => sum + (r.rating_count || 0), 0);
      const avgRating =
        myUploads.length > 0
          ? myUploads.reduce((sum, r) => sum + (r.rating_avg || 0), 0) / myUploads.length
          : 0;
      setUploads(myUploads);
      setStats({ totalUploads, totalDownloads, avgRating, totalReviews });
    } catch (err) {
      setError('Failed to load uploads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, [user?.id]);

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={styles.greeting}>
          Welcome back{user?.name ? `, ${user.name}` : ''}
        </Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.subtitle}>Manage your uploads and track your NoteSync activity</Text>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Uploads</Text>
          <Text style={styles.statValue}>{stats.totalUploads}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Downloads</Text>
          <Text style={styles.statValue}>{stats.totalDownloads}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Avg Rating</Text>
          <Text style={styles.statValue}>{stats.avgRating.toFixed(1)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Reviews</Text>
          <Text style={styles.statValue}>{stats.totalReviews}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Uploads</Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Upload')}
          >
            <Text style={styles.primaryButtonText}>Upload New</Text>
          </TouchableOpacity>
        </View>

        {uploads.length === 0 ? (
          <Text style={styles.emptyText}>
            You haven't uploaded any resources yet.{' '}
            <Text
              style={styles.link}
              onPress={() => navigation.navigate('Upload')}
            >
              Upload your first resource
            </Text>
          </Text>
        ) : (
          uploads.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              onPress={(res) => navigation.navigate('ResourceDetail', { id: res.id })}
            />
          ))
        )}
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('Search')}
        >
          <Text style={styles.navButtonText}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('Analytics')}
        >
          <Text style={styles.navButtonText}>Analytics</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  logout: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: colors.errorBg,
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 24,
  },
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
  statLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  link: {
    color: colors.primary,
    fontWeight: '600',
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
  },
  navButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  navButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 15,
  },
});
