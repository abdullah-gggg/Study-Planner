import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

type Post = {
  id: number;
  title: string;
  body: string;
};

const API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=10';

export default function Notes() {
  const theme = useTheme();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get<Post[]>(API_URL);
      setPosts(response.data);
    } catch (err) {
      console.log('API error', err);
      setError('Could not load notes. Check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Study Notes & Tips</ThemedText>

      {loading && (
        <ThemedView style={styles.center}>
          <ActivityIndicator size="large" color={theme.text} />
          <ThemedText style={styles.message}>Loading notes...</ThemedText>
        </ThemedView>
      )}

      {!loading && error !== '' && (
        <ThemedView style={styles.center}>
          <ThemedText style={styles.message}>{error}</ThemedText>
          <Pressable style={styles.retryButton} onPress={loadPosts}>
            <ThemedText style={styles.retryText}>Retry</ThemedText>
          </Pressable>
        </ThemedView>
      )}

      {!loading && error === '' && (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText style={styles.itemTitle}>{item.title}</ThemedText>
              <ThemedText style={styles.itemBody}>{item.body}</ThemedText>
            </ThemedView>
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  center: {
    alignItems: 'center',
    marginTop: 40,
  },
  message: {
    textAlign: 'center',
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: '#3c87f7',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 16,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemBody: {
    fontSize: 14,
    marginTop: 4,
  },
});