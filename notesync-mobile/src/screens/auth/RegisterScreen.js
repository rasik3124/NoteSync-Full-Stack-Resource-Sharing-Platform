import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { colors } from '../../theme/colors';

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  college: '',
  branch: '',
  semester: '',
};

export default function RegisterScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { confirmPassword, ...userData } = formData;
      const data = await api.register(userData);
      await AsyncStorage.setItem('token', data.token);
      await login(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join NoteSync today</Text>

          <Input
            label="Full Name *"
            value={formData.name}
            onChangeText={(v) => update('name', v)}
            placeholder="Enter your full name"
          />
          <Input
            label="Email Address *"
            value={formData.email}
            onChangeText={(v) => update('email', v)}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password *"
            value={formData.password}
            onChangeText={(v) => update('password', v)}
            placeholder="Create password"
            secureTextEntry
          />
          <Input
            label="Confirm Password *"
            value={formData.confirmPassword}
            onChangeText={(v) => update('confirmPassword', v)}
            placeholder="Confirm password"
            secureTextEntry
          />
          <Input
            label="College/University *"
            value={formData.college}
            onChangeText={(v) => update('college', v)}
            placeholder="Enter your college name"
          />
          <Input
            label="Branch/Department"
            value={formData.branch}
            onChangeText={(v) => update('branch', v)}
            placeholder="e.g. Computer Science"
          />
          <Input
            label="Semester"
            value={formData.semester}
            onChangeText={(v) => update('semester', v)}
            placeholder="e.g. 3"
          />

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title="Create Account"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundDark,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingVertical: 48,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
