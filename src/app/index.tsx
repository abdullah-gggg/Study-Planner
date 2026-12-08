import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_API_KEY ?? 'AIzaSyAGvEtt9lqnQJW3KHb6GXqlFzXs8uXG9q8',
  authDomain: process.env.EXPO_PUBLIC_AUTH_DOMAIN ?? 'mad-project-f3be5.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_PROJECT_ID ?? 'mad-project-f3be5',
  storageBucket: process.env.EXPO_PUBLIC_STORAGE_BUCKET ?? 'mad-project-f3be5.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_SENDER_ID ?? '692973229477',
  appId: process.env.EXPO_PUBLIC_APP_ID ?? '1:692973229477:web:5ff443137897798c3b044c',
  measurementId: process.env.EXPO_PUBLIC_MEASUREMENT_ID ?? 'G-WBZE5R82KK',
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const analytics =
  Platform.OS === 'web'
    ? isSupported().then((supported) => (supported ? getAnalytics(app) : null))
    : null;
void analytics;

type SubmitStatus =
  | { type: 'success'; message: string }
  | { type: 'error'; message: string }
  | null;

export default function HomeScreen() {
  const theme = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>(null);

  const handleSubmit = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();

    if (!cleanName || !cleanEmail || !cleanSubject) {
      setStatus({ type: 'error', message: 'Please fill in all fields before submitting.' });
      return;
    }

    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const docRef = await addDoc(collection(db, 'students'), {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        createdAt: serverTimestamp(),
      });

      setName('');
      setEmail('');
      setSubject('');
      setStatus({
        type: 'success',
        message: `Form submitted! Saved to Firebase (ID: ${docRef.id})`,
      });
      Alert.alert('Submitted', 'Your form has been submitted to Firebase!');
    } catch (err) {
      console.log('Firebase submit error:', err);
      const errorMessage =
        err instanceof Error ? err.message : 'Could not submit form. Please try again.';
      setStatus({
        type: 'error',
        message: `Submission failed: ${errorMessage}`,
      });
      Alert.alert('Error', 'Could not submit form to Firebase.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.background },
  ];

  return (
    <ThemedView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled">
          <ThemedText type="title" style={styles.title}>
            Study Planner
          </ThemedText>

          <ThemedText style={styles.welcome}>Welcome!</ThemedText>

          <ThemedText style={styles.description}>
            Organize your weekly study schedule, assignments,
            and quizzes in one place.
          </ThemedText>

          <ThemedText style={styles.info}>
            Use the Planner tab to view your weekly study plan.
          </ThemedText>

          <ThemedText style={styles.info}>
            Use the Assignments tab to keep track of upcoming work.
          </ThemedText>

          <ThemedText style={styles.info}>
            Use the Notes tab for study tips.
          </ThemedText>

          <ThemedView type="backgroundElement" style={styles.formCard}>
            <ThemedText style={styles.formTitle}>Student Registration Form</ThemedText>

            <TextInput
              style={inputStyle}
              placeholder="Full Name"
              placeholderTextColor="#888888"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (status) setStatus(null);
              }}
              editable={!submitting}
            />

            <TextInput
              style={inputStyle}
              placeholder="Email Address"
              placeholderTextColor="#888888"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (status) setStatus(null);
              }}
              editable={!submitting}
            />

            <TextInput
              style={inputStyle}
              placeholder="Course / Subject (e.g. MAD)"
              placeholderTextColor="#888888"
              value={subject}
              onChangeText={(text) => {
                setSubject(text);
                if (status) setStatus(null);
              }}
              editable={!submitting}
            />

            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                submitting && styles.submitButtonDisabled,
                pressed && !submitting && styles.submitButtonPressed,
              ]}
              onPress={handleSubmit}
              disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <ThemedText style={styles.submitButtonText}>Submit</ThemedText>
              )}
            </Pressable>

            {status && (
              <ThemedView
                style={[
                  styles.statusBanner,
                  status.type === 'success' ? styles.successBanner : styles.errorBanner,
                ]}>
                <ThemedText
                  style={
                    status.type === 'success' ? styles.successText : styles.errorText
                  }>
                  {status.message}
                </ThemedText>
              </ThemedView>
            )}
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 50,
    paddingBottom: BottomTabInset + 30,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  description: {
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 25,
    marginBottom: 16,
  },
  info: {
    fontSize: 15,
    textAlign: 'center',
    marginTop: 6,
  },
  formCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    gap: 10,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#88888866',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#3c87f7',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonPressed: {
    opacity: 0.85,
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  statusBanner: {
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
    borderWidth: 1,
  },
  successBanner: {
    backgroundColor: '#16a34a20',
    borderColor: '#16a34a',
  },
  errorBanner: {
    backgroundColor: '#e5484d20',
    borderColor: '#e5484d',
  },
  successText: {
    color: '#15803d',
    fontWeight: '600',
    textAlign: 'center',
  },
  errorText: {
    color: '#e5484d',
    fontWeight: '600',
    textAlign: 'center',
  },
});