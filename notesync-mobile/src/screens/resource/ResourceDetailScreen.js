import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RNFS from 'react-native-fs';
import { WebView } from 'react-native-webview';
import { getApiBaseUrl, formatDate } from '../../utils/helpers';
import api from '../../services/api';
import Loader from '../../components/common/Loader';
import ReviewCard from '../../components/resource/ReviewCard';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { colors } from '../../theme/colors';

export default function ResourceDetailScreen({ route, navigation }) {
  const { id } = route.params || {};
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [previewVisible, setPreviewVisible] = useState(false);

  const fetchResource = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await api.getById(id);
      setResource(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error fetching resource');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResource();
  }, [id]);

  const handleSubmitReview = async () => {
    if (userRating < 1 || userRating > 5) {
      setErrorMsg('Please select a rating between 1 and 5');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await api.rate(id, userRating, userComment);
      setSuccessMsg('Review submitted successfully!');
      setUserComment('');
      setUserRating(0);
      const updated = await api.getById(id);
      setResource((prev) => (prev ? { ...prev, ...updated } : updated));
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const fileUrl = useMemo(() => {
    if (!resource?.file_path) return null;
    const base = getApiBaseUrl().replace(/\/+$/, '');
    const cleanPath = resource.file_path.replace(/^\/+/, '');
    return `${base}/${cleanPath}`;
  }, [resource]);

  const fileExtension = useMemo(() => {
    if (!resource?.file_path) return '';
    const parts = resource.file_path.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  }, [resource]);

  const isPdf = fileExtension === 'pdf';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExtension);

  const handleTogglePreview = () => {
    if (!fileUrl || (!isPdf && !isImage)) return;
    setPreviewVisible((prev) => !prev);
  };

  const handleDownload = async () => {
    if (!resource || !fileUrl) return;
    try {
      setDownloading(true);
      setDownloadMessage('');

      // 1) Call POST /resources/:id/download to update backend/download count
      try {
        await api.download(id, false);
      } catch {
        // Even if this fails, we can still attempt file download
      }

      // 2) Download the file via direct URL using react-native-fs
      const fileName =
        resource.file_path?.split('/').pop() || `resource-${id}.${fileExtension || 'bin'}`;

      const baseDir =
        Platform.OS === 'android'
          ? RNFS.DownloadDirectoryPath || RNFS.ExternalDirectoryPath
          : RNFS.DocumentDirectoryPath;

      const destPath = `${baseDir}/${fileName}`;

      const result = await RNFS.downloadFile({
        fromUrl: fileUrl,
        toFile: destPath,
      }).promise;

      if (result.statusCode >= 200 && result.statusCode < 300) {
        setDownloadMessage(`Saved to ${destPath}`);
        // Refresh resource to update download count
        fetchResource();
      } else {
        throw new Error(`Download failed with status ${result.statusCode}`);
      }
    } catch (e) {
      setDownloadMessage(e.message || 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading resource..." />;
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Search')}>
          <Text style={styles.link}>Back to Search</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!resource) return null;

  const reviews = resource.reviews || [];
  const ratingAvg = resource.rating_avg ?? 0;
  const ratingCount = resource.rating_count ?? 0;
  const downloads = resource.downloads ?? 0;
  const tags = resource.tags || '';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.link}>← Back to Search</Text>
          </TouchableOpacity>

          <View style={styles.card}>
            <View style={styles.badgeRow}>
              <View style={styles.leftBadges}>
                {resource.privacy === 'public' ? (
                  <View style={[styles.badge, styles.badgePublic]}>
                    <Text style={styles.badgeText}>Public</Text>
                  </View>
                ) : (
                  <View style={[styles.badge, styles.badgePrivate]}>
                    <Text style={styles.badgeTextPrivate}>Private – {resource.college}</Text>
                  </View>
                )}
                {resource.resource_type ? (
                  <View style={[styles.badge, styles.badgeType]}>
                    <Text style={styles.badgeTextType}>{resource.resource_type}</Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.rightMeta}>
                <Text style={styles.metaChip}>
                  ⭐ {Number(ratingAvg).toFixed(1)} ({ratingCount})
                </Text>
                <Text style={styles.metaChip}>⬇ {downloads}</Text>
              </View>
            </View>

            <Text style={styles.title}>{resource.title}</Text>
            <Text style={styles.meta}>
              {resource.subject} • {resource.branch} • Sem {resource.semester}
            </Text>
            <Text style={styles.metaSmall}>College: {resource.college}</Text>
            {resource.year ? (
              <Text style={styles.metaSmall}>Year: {resource.year}</Text>
            ) : null}
            {tags ? (
              <Text style={styles.tags} numberOfLines={2}>
                Tags: {tags}
              </Text>
            ) : null}
            {resource.created_at ? (
              <Text style={styles.metaSmall}>Uploaded: {formatDate(resource.created_at)}</Text>
            ) : null}

            {resource.description ? (
              <Text style={styles.desc}>{resource.description}</Text>
            ) : null}

            {/* Preview area */}
            {previewVisible && fileUrl && (
              <View style={styles.previewCard}>
                {isPdf ? (
                  <WebView
                    source={{
                      uri:
                        Platform.OS === 'android'
                          ? `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(
                              fileUrl,
                            )}`
                          : fileUrl,
                    }}
                    style={styles.previewWebView}
                  />
                ) : isImage ? (
                  <Image source={{ uri: fileUrl }} style={styles.previewImage} resizeMode="contain" />
                ) : (
                  <Text style={styles.previewText}>
                    Preview is not available for this file type.
                  </Text>
                )}
              </View>
            )}

            {!isPdf && !isImage && (
              <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>Preview not available</Text>
                <Text style={styles.infoText}>
                  This file type cannot be previewed in-app. You can still download it to your device.
                </Text>
              </View>
            )}

            {downloadMessage ? (
              <Text style={styles.downloadMessage}>{downloadMessage}</Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Reviews (Avg: {Number(ratingAvg).toFixed(1)} ★)
            </Text>

            <View style={styles.reviewForm}>
          <Text style={styles.formLabel}>Your Review</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.formLabel}>Rating: </Text>
            {[1, 2, 3, 4, 5].map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => setUserRating(n)}
                style={[styles.starBtn, userRating === n && styles.starBtnActive]}
              >
                <Text style={[styles.starText, userRating === n && styles.starTextActive]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input
            label="Comment"
            value={userComment}
            onChangeText={setUserComment}
            placeholder="Write your comment..."
            multiline
          />
          {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}
          {errorMsg ? <Text style={styles.errorMsg}>{errorMsg}</Text> : null}
          <Button
            title={submitting ? 'Submitting...' : 'Submit Review'}
            onPress={handleSubmitReview}
            disabled={submitting}
          />
        </View>

        {reviews.length === 0 ? (
          <Text style={styles.empty}>No reviews yet. Be the first to review!</Text>
        ) : (
          reviews.map((r, i) => <ReviewCard key={i} review={r} />)
        )}
      </View>
    </ScrollView>

    {/* Sticky bottom action bar */}
    <View style={styles.actionBar}>
      <Button
        title={previewVisible ? 'Hide Preview' : 'Preview'}
        onPress={handleTogglePreview}
        disabled={!fileUrl || (!isPdf && !isImage)}
        variant="secondary"
        style={styles.actionButton}
      />
      <Button
        title={downloading ? 'Downloading...' : 'Download'}
        onPress={handleDownload}
        disabled={downloading || !fileUrl}
        style={styles.actionButtonPrimary}
      />
    </View>
  </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 120 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  back: { marginBottom: 16 },
  link: { color: colors.primary, fontWeight: '600', fontSize: 16 },
  errorText: { color: colors.error, marginBottom: 12, textAlign: 'center' },
  card: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  leftBadges: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rightMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badgeWrap: { flexDirection: 'row', marginBottom: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgePublic: { backgroundColor: '#EEF2FF' },
  badgeText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  badgePrivate: { backgroundColor: '#FEF3C7' },
  badgeTextPrivate: { color: '#92400E', fontSize: 12, fontWeight: '600' },
  badgeType: { backgroundColor: '#E5F6FF' },
  badgeTextType: { color: '#0284C7', fontSize: 12, fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: 8 },
  meta: { fontSize: 14, color: colors.textSecondary, marginBottom: 4 },
  metaChip: {
    fontSize: 12,
    color: colors.textSecondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
  },
  metaSmall: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
  tags: { fontSize: 13, color: colors.textSecondary, marginBottom: 8 },
  desc: { fontSize: 15, color: colors.text, marginBottom: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 12 },
  reviewForm: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formLabel: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  starBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  starBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  starText: { fontSize: 14, fontWeight: '600', color: colors.text },
  starTextActive: { color: colors.white },
  successText: { color: colors.success, fontSize: 14, marginBottom: 8 },
  errorMsg: { color: colors.error, fontSize: 14, marginBottom: 8 },
  empty: { color: colors.textSecondary, fontSize: 15 },
  previewCard: {
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    height: 260,
  },
  previewWebView: {
    flex: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  previewText: {
    padding: 16,
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoCard: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  infoText: { fontSize: 13, color: colors.textSecondary },
  downloadMessage: {
    marginTop: 8,
    fontSize: 13,
    color: colors.textSecondary,
  },
  actionBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginRight: 8,
  },
  actionButtonPrimary: {
    flex: 1,
    marginLeft: 8,
  },
});
