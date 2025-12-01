import React, { useMemo } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Button, Text, Chip, useTheme, Divider } from "react-native-paper";
import { useTasks } from "../../hooks/useTasks";

export default function TaskDetailModal() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const { tasks, toggleTask, deleteTask } = useTasks();

  const taskId = Array.isArray(id) ? id[0] : id;
  const task = useMemo(() => tasks.find((t) => t.id === taskId), [taskId, tasks]);

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.onBackground }}>Tugas tidak ditemukan.</Text>
        <Button onPress={() => router.back()} style={{ marginTop: 12 }}>
          Kembali
        </Button>
      </View>
    );
  }

  const deadline = new Date(task.deadline);
  const completedAt = task.completedAt ? new Date(task.completedAt) : null;

  const onDelete = async () => {
    await deleteTask(task.id);
    router.back();
  };

  const onToggle = async () => {
    await toggleTask(task.id);
  };

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>{task.name}</Text>

      <Chip icon="calendar" style={styles.chip}>
        Deadline: {deadline.toLocaleString("id-ID", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Chip>

      <Chip icon={task.completed ? "check" : "progress-clock"} style={styles.chip}>
        Status: {task.completed ? "Selesai" : "Belum selesai"}
      </Chip>

      {completedAt && (
        <Chip icon="clock-check" style={styles.chip}>
          Diselesaikan: {completedAt.toLocaleString("id-ID")}
        </Chip>
      )}

      <Divider style={{ marginVertical: 16 }} />

      <Button mode="contained" onPress={onToggle} style={{ marginBottom: 12 }}>
        {task.completed ? "Tandai belum selesai" : "Tandai selesai"}
      </Button>

      <Button mode="outlined" textColor={theme.colors.error} onPress={onDelete}>
        Hapus Tugas
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 12,
  },
  chip: {
    marginBottom: 8,
  },
});
