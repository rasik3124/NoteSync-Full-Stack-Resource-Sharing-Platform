import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

/**
 * Standalone Review screen - used when navigating to "Review" (e.g. from admin flow).
 * Main review UI is embedded in ResourceDetailScreen.
 */
export default function ReviewScreen({ route }) {
  const { resourceId } = route.params || {};
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {resourceId ? `Review for resource #${resourceId}` : 'Review'}
      </Text>
      <Text style={styles.hint}>Submit reviews from the resource detail screen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  text: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
