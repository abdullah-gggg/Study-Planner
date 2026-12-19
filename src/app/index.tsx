import { Image, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset } from '@/constants/theme';

export default function HomeScreen() {
  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Picture at the top, centered */}
        <Image
          source={require('../../assets/images/my-picture.png')}
          style={styles.image}
          resizeMode="contain"
        />

        <ThemedText type="title" style={styles.title}>
          Study Planner
        </ThemedText>

        <ThemedText style={styles.welcome}>Welcome!</ThemedText>

        <ThemedText style={styles.description}>
          Organize your weekly study schedule, assignments, and quizzes in one place.
        </ThemedText>

        <ThemedText style={styles.info}>
          Use the Planner tab to view your weekly study plan.
        </ThemedText>

        <ThemedText style={styles.info}>
          Use the Assignments tab to keep track of upcoming work.
        </ThemedText>

        <ThemedText style={styles.info}>Use the Notes tab for study tips.</ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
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
  image: {
    width: 160,
    height: 160,
    alignSelf: 'center',
    marginBottom: 20,
    borderRadius: 80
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
});