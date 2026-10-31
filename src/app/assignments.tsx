import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

type Assignment = {
  id: string;
  title: string;
  due: string;
};

const STORAGE_KEY = 'assignments';

const DEFAULT_ITEMS: Assignment[] = [
  { id: '1', title: 'MAD Assignment', due: '5 October' },
  { id: '2', title: 'Web Technologies Assignment', due: '8 October' },
  { id: '3', title: 'Database Quiz', due: '10 October' },
  { id: '4', title: 'Programming Assignment', due: '12 October' },
];

export default function Assignments() {
  const theme = useTheme();

  const [items, setItems] = useState<Assignment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Load saved data when the screen opens
  useEffect(() => {
    const load = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          setItems(JSON.parse(saved));
        } else {
          setItems(DEFAULT_ITEMS);
        }
      } catch (error) {
        console.log('Load error', error);
        setItems(DEFAULT_ITEMS);
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, []);

  // Save every time the list changes
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch((error) =>
      console.log('Save error', error)
    );
  }, [items, loaded]);

  const resetForm = () => {
    setTitle('');
    setDue('');
    setEditingId(null);
  };

  // Create and Update
  const handleSave = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const cleanDue = due.trim() || 'No date';

    if (editingId) {
      setItems(
        items.map((item) =>
          item.id === editingId ? { ...item, title: cleanTitle, due: cleanDue } : item
        )
      );
    } else {
      setItems([{ id: Date.now().toString(), title: cleanTitle, due: cleanDue }, ...items]);
    }
    resetForm();
  };

  const startEdit = (item: Assignment) => {
    setTitle(item.title);
    setDue(item.due);
    setEditingId(item.id);
  };

  // Delete
  const deleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  // Search / filter
  const query = search.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      item.title.toLowerCase().includes(query) || item.due.toLowerCase().includes(query)
  );

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ];

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Assignments & Quizzes</ThemedText>

      <TextInput
        style={inputStyle}
        placeholder="Title (e.g. Math Quiz)"
        placeholderTextColor="#888888"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={inputStyle}
        placeholder="Due date (e.g. 20 October)"
        placeholderTextColor="#888888"
        value={due}
        onChangeText={setDue}
      />

      <ThemedView style={styles.buttonRow}>
        <Pressable style={[styles.button, styles.saveButton]} onPress={handleSave}>
          <ThemedText style={styles.buttonText}>
            {editingId ? 'Update' : 'Add'}
          </ThemedText>
        </Pressable>
        {editingId && (
          <Pressable style={[styles.button, styles.cancelButton]} onPress={resetForm}>
            <ThemedText style={styles.buttonText}>Cancel</ThemedText>
          </Pressable>
        )}
      </ThemedView>

      <TextInput
        style={[inputStyle, styles.searchInput]}
        placeholder="Search assignments..."
        placeholderTextColor="#888888"
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <ThemedText style={styles.empty}>No assignments found.</ThemedText>
        }
        renderItem={({ item }) => (
          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedView type="backgroundElement" style={styles.info}>
              <ThemedText style={styles.itemTitle}>{item.title}</ThemedText>
              <ThemedText style={styles.itemDue}>Due: {item.due}</ThemedText>
            </ThemedView>
            <ThemedView type="backgroundElement" style={styles.actions}>
              <Pressable onPress={() => startEdit(item)}>
                <ThemedText style={styles.editText}>Edit</ThemedText>
              </Pressable>
              <Pressable onPress={() => deleteItem(item.id)}>
                <ThemedText style={styles.deleteText}>Delete</ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
        )}
      />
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
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#88888866',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginTop: 8,
  },
  searchInput: {
    marginTop: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#3c87f7',
  },
  cancelButton: {
    backgroundColor: '#888888',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  info: {
    flex: 1,
    paddingRight: 10,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  itemDue: {
    fontSize: 14,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
  },
  editText: {
    color: '#3c87f7',
    fontWeight: 'bold',
  },
  deleteText: {
    color: '#e5484d',
    fontWeight: 'bold',
  },
  empty: {
    textAlign: 'center',
    marginTop: 30,
  },
});