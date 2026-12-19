import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { db } from '@/config/firebase';
import { useTheme } from '@/hooks/use-theme';

type Assignment = {
  id: string;
  title: string;
  due: string;
};

export default function Assignments() {
  const theme = useTheme();

  const [items, setItems] = useState<Assignment[]>([]);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // READ
  const loadItems = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'assignments'));
      setItems(
        snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Assignment, 'id'>) }))
      );
    } catch (error) {
      console.log('Load error', error);
      Alert.alert('Error', 'Could not load assignments');
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const resetForm = () => {
    setTitle('');
    setDue('');
    setEditingId(null);
  };

  // CREATE and UPDATE
  const handleSave = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const cleanDue = due.trim() || 'No date';

    try {
      if (editingId) {
        await updateDoc(doc(db, 'assignments', editingId), {
          title: cleanTitle,
          due: cleanDue,
        });
        Alert.alert('Updated', 'Assignment updated in Firebase');
      } else {
        const docRef = await addDoc(collection(db, 'assignments'), {
          title: cleanTitle,
          due: cleanDue,
        });
        Alert.alert('Saved', `Assignment stored in Firebase (ID: ${docRef.id})`);
      }
      resetForm();
      loadItems();
    } catch (error) {
      console.log('Save error', error);
      Alert.alert('Error', 'Could not save assignment');
    }
  };

  const startEdit = (item: Assignment) => {
    setTitle(item.title);
    setDue(item.due);
    setEditingId(item.id);
  };

  // DELETE
  const deleteItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'assignments', id));
      if (editingId === id) resetForm();
      loadItems();
    } catch (error) {
      console.log('Delete error', error);
      Alert.alert('Error', 'Could not delete assignment');
    }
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
          <ThemedText style={styles.buttonText}>{editingId ? 'Update' : 'Add'}</ThemedText>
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
        ListEmptyComponent={<ThemedText style={styles.empty}>No assignments found.</ThemedText>}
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