import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import api from '../../services/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { colors } from '../../theme/colors';

const initialForm = {
  title: '',
  subject: '',
  semester: '',
  branch: '',
  year: '',
  resource_type: '',
  description: '',
  tags: '',
  privacy: 'public',
};

export default function UploadScreen({ navigation }) {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successPoints, setSuccessPoints] = useState(null);
  const [duplicateData, setDuplicateData] = useState(null);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const pickFile = async () => {
    try {
      const DocumentPicker = require('react-native-document-picker').default;
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf],
        copyTo: 'cachesDirectory',
      });
      const picked = Array.isArray(res) ? res[0] : res;
      setFile(picked);
    } catch (e) {
      if (e?.code === 'DOCUMENT_PICKER_CANCELED') return;
      setError('Failed to pick file. Install react-native-document-picker.');
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }
    setError(null);
    setDuplicateData(null);
    setSuccessPoints(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('subject', form.subject);
      formData.append('semester', form.semester);
      formData.append('branch', form.branch);
      formData.append('year', form.year);
      formData.append('resource_type', form.resource_type);
      formData.append('description', form.description);
      formData.append('tags', form.tags || '');
      formData.append('privacy', form.privacy);
      formData.append('file', {
        uri: file.uri,
        name: file.name || 'document.pdf',
        type: file.type || 'application/pdf',
      });

      const response = await api.uploadResource(formData);

      if (response.status === 'duplicate') {
        setDuplicateData(response);
      } else {
        setSuccessPoints(response.points_awarded ?? 10);
        setForm(initialForm);
        setFile(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Upload Resource</Text>
      <Text style={styles.subtitle}>Share your notes and study materials with the NoteSync community</Text>

      <Input label="Title *" value={form.title} onChangeText={(v) => update('title', v)} placeholder="Resource title" />
      <Input label="Subject *" value={form.subject} onChangeText={(v) => update('subject', v)} placeholder="e.g. Mathematics" />
      <Input label="Semester *" value={form.semester} onChangeText={(v) => update('semester', v)} placeholder="e.g. 3" />
      <Input label="Branch *" value={form.branch} onChangeText={(v) => update('branch', v)} placeholder="e.g. Computer Science" />
      <Input label="Year *" value={form.year} onChangeText={(v) => update('year', v)} placeholder="e.g. 2024" />
      <Input label="Document Type *" value={form.resource_type} onChangeText={(v) => update('resource_type', v)} placeholder="e.g. Notes" />
      <Input
        label="Description"
        value={form.description}
        onChangeText={(v) => update('description', v)}
        placeholder="Brief description"
        multiline
      />
      <Input label="Tags (comma-separated)" value={form.tags} onChangeText={(v) => update('tags', v)} placeholder="e.g. algorithms" />

      <View style={styles.field}>
        <Text style={styles.label}>Privacy</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.option, form.privacy === 'public' && styles.optionActive]}
            onPress={() => update('privacy', 'public')}
          >
            <Text style={form.privacy === 'public' ? styles.optionTextActive : styles.optionText}>Public</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, form.privacy === 'private' && styles.optionActive]}
            onPress={() => update('privacy', 'private')}
          >
            <Text style={form.privacy === 'private' ? styles.optionTextActive : styles.optionText}>Private</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>File *</Text>
        <TouchableOpacity style={styles.fileButton} onPress={pickFile}>
          <Text style={styles.fileButtonText}>{file ? file.name : 'Pick PDF file'}</Text>
        </TouchableOpacity>
      </View>

      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
      {duplicateData ? (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>Duplicate detected. Existing: {duplicateData.existing_title}</Text>
        </View>
      ) : null}
      {successPoints != null ? (
        <View style={styles.successBox}>
          <Text style={styles.successText}>Upload successful! +{successPoints} points</Text>
        </View>
      ) : null}

      <Button title={loading ? 'Uploading...' : 'Upload Resource'} onPress={handleSubmit} loading={loading} disabled={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginBottom: 20 },
  field: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: 6 },
  row: { flexDirection: 'row', gap: 12 },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { color: colors.text },
  optionTextActive: { color: colors.white, fontWeight: '600' },
  fileButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fileButtonText: { color: colors.primary, fontWeight: '500' },
  errorBox: { backgroundColor: colors.errorBg, padding: 12, borderRadius: 10, marginBottom: 16 },
  errorText: { color: colors.error, fontSize: 14 },
  warnBox: { backgroundColor: '#FEF3C7', padding: 12, borderRadius: 10, marginBottom: 16 },
  warnText: { color: '#92400E', fontSize: 14 },
  successBox: { backgroundColor: colors.successBg, padding: 12, borderRadius: 10, marginBottom: 16 },
  successText: { color: colors.success, fontSize: 14, fontWeight: '600' },
});
