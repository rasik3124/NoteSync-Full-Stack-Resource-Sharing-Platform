import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export default function ResourceCard({ resource, onPress }) {
  const ratingAvg = resource.rating_avg ?? 0;
  const ratingCount = resource.rating_count ?? 0;
  const downloads = resource.downloads ?? 0;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress && onPress(resource)} activeOpacity={0.8}>
      <Text style={styles.title} numberOfLines={2}>{resource.title}</Text>
      <Text style={styles.meta}>
        {resource.subject} | {resource.semester} | {resource.branch}
      </Text>
      <Text style={styles.meta2}>
        {resource.resource_type} | {resource.year}
      </Text>
      <Text style={styles.stats}>
        Downloads: {downloads} · Rating: {Number(ratingAvg).toFixed(1)} ({ratingCount})
      </Text>
      <View style={styles.badgeWrap}>
        {resource.privacy === 'public' ? (
          <View style={[styles.badge, styles.badgePublic]}>
            <Text style={styles.badgeText}>Public</Text>
          </View>
        ) : (
          <View style={[styles.badge, styles.badgePrivate]}>
            <Text style={styles.badgeTextPrivate}>Private – {resource.college}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  meta: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  meta2: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 6,
  },
  stats: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  badgeWrap: {
    flexDirection: 'row',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgePublic: {
    backgroundColor: '#EEF2FF',
  },
  badgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  badgePrivate: {
    backgroundColor: '#FEF3C7',
  },
  badgeTextPrivate: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '600',
  },
});
