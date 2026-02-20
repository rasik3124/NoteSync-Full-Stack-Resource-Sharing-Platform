import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/helpers';

export default function ReviewCard({ review }) {
  return (
    <View style={styles.card}>
      <Text style={styles.header}>
        {review.user_name || 'Anonymous'} · {review.rating} ★
      </Text>
      <Text style={styles.comment}>{review.comment}</Text>
      {review.created_at ? (
        <Text style={styles.date}>{formatDate(review.created_at)}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  comment: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
