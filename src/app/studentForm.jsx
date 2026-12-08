import { db } from "@/config/firebase";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import { Alert, Button, StyleSheet, TextInput } from "react-native";

const StudentForm = () => {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password) {
      Alert.alert("Missing fields", "Please enter name, email, and password.");
      return;
    }

    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, "students"), {
        name: cleanName,
        email: cleanEmail,
        password,
      });
      if (docRef.id) {
        Alert.alert("Success", `Student saved. ID: ${docRef.id}`);
        setName("");
        setEmail("");
        setPassword("");
      }
    } catch (error) {
      Alert.alert("Error", "Could not save student");
      console.log(error);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ];

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.heading}>Student Form</ThemedText>
      <TextInput
        style={inputStyle}
        placeholder="Name"
        placeholderTextColor="#888888"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={inputStyle}
        placeholder="Email"
        placeholderTextColor="#888888"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={inputStyle}
        placeholder="Password"
        placeholderTextColor="#888888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Button
        title={submitting ? "Submitting..." : "Submit"}
        onPress={handleSubmit}
        disabled={submitting}
      />
    </ThemedView>
  );
};

export default StudentForm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    margin: 12,
  },
  input: {
    height: 44,
    margin: 12,
    borderWidth: 1,
    borderColor: "#88888866",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
});