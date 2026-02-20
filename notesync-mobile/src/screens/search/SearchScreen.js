import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import api from '../../services/api';
import ResourceCard from '../../components/resource/ResourceCard';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { colors } from '../../theme/colors';

export default function SearchScreen({ navigation }) {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: '',
    semester: '',
    branch: '',
    resource_type: '',
    year: '',
    privacy: '',
    search: '',
    sort: 'latest',
  });

  const fetchResources = async () => {
    try {
      setLoading(true);
      const data = await api.getAll(filters);
      setResources(Array.isArray(data) ? data : []);
    } catch (err) {
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [filters.subject, filters.semester, filters.branch, filters.resource_type, filters.year, filters.privacy, filters.sort]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Discover Resources</Text>
      <Text style={styles.subtitle}>Search and browse study materials shared by the community</Text>

      <View style={styles.filterCard}>
        <Input
          label="Search by title or tags"
          value={filters.search}
          onChangeText={(v) => setFilters((f) => ({ ...f, search: v }))}
          placeholder="Search..."
        />
        <View style={styles.row}>
          <Button
            title="Search"
            onPress={fetchResources}
            style={styles.searchBtn}
          />
        </View>
        <Input
          label="Subject"
          value={filters.subject}
          onChangeText={(v) => setFilters((f) => ({ ...f, subject: v }))}
          placeholder="Subject"
        />
        <Input
          label="Semester"
          value={filters.semester}
          onChangeText={(v) => setFilters((f) => ({ ...f, semester: v }))}
          placeholder="Semester"
        />
        <Input
          label="Branch"
          value={filters.branch}
          onChangeText={(v) => setFilters((f) => ({ ...f, branch: v }))}
          placeholder="Branch"
        />
        <Input
          label="Type"
          value={filters.resource_type}
          onChangeText={(v) => setFilters((f) => ({ ...f, resource_type: v }))}
          placeholder="Type"
        />
      </View>

      {loading ? (
        <Loader message="Loading resources..." />
      ) : (
        <>
          {resources.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              onPress={(res) => navigation.navigate('ResourceDetail', { id: res.id })}
            />
          ))}
          {!loading && resources.length === 0 && (
            <Text style={styles.empty}>No resources found. Try adjusting your filters.</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginBottom: 20 },
  filterCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', marginBottom: 16 },
  searchBtn: { flex: 1 },
  empty: { textAlign: 'center', color: colors.textSecondary, paddingVertical: 24 },
});
