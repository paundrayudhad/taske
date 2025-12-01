import React, { useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { FAB, IconButton, Checkbox, Card, ProgressBar, Chip } from "react-native-paper";
import { router } from "expo-router";
import { useTheme } from "react-native-paper";
import { useTasks } from "../../hooks/useTasks";
import { Task } from "../../storage/types";

export default function MainScreen() {
  const theme = useTheme();
  const { tasks, progress, loading, refresh, toggleTask, deleteTask } = useTasks();

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()),
    [tasks]
  );

  const levelProgress = (progress.exp % 100) / 100;

  function goToAdd() {
    router.push("/(modals)/add-task");
  }

  function goToDetail(task: Task) {
    router.push({ pathname: "/(modals)/task-detail", params: { id: task.id } });
  }

  const renderTask = ({ item }: { item: Task }) => {
    const deadline = new Date(item.deadline);
    const isOverdue = !item.completed && deadline.getTime() < Date.now();

    return (
      <Card
        style={{ marginBottom: 12, backgroundColor: theme.colors.surface }}
        mode="elevated"
        onPress={() => goToDetail(item)}
      >
        <Card.Title
          title={item.name}
          subtitle={`Jatuh tempo: ${deadline.toLocaleString("id-ID", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}`}
          right={() => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {isOverdue && <Chip compact style={{ marginRight: 6 }} icon="clock-alert">Terlambat</Chip>}
              {item.completed && <Chip compact style={{ marginRight: 6 }} icon="check">Selesai</Chip>}
              <IconButton
                icon="delete"
                iconColor={theme.colors.error}
                size={22}
                onPress={() => deleteTask(item.id)}
              />
            </View>
          )}
        />
        <Card.Content style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <TouchableOpacity style={{ flexDirection: "row", alignItems: "center" }} onPress={() => toggleTask(item.id)}>
            <Checkbox status={item.completed ? "checked" : "unchecked"} />
            <Text style={{ color: theme.colors.onSurfaceVariant }}>
              {item.completed ? "Tandai belum selesai" : "Tandai selesai"}
            </Text>
          </TouchableOpacity>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>🦸‍♂️ TaskHero</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }}>Produktif setiap hari</Text>
        </View>
        <Chip icon="fire" compact>{progress.streak} hari streak</Chip>
      </View>

      <Card style={{ marginBottom: 16 }} mode="elevated">
        <Card.Content>
          <Text style={{ fontSize: 18, fontWeight: "bold", color: theme.colors.onSurface }}>
            Level {progress.level}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
            EXP: {progress.exp} / {(progress.level) * 100}
          </Text>
          <ProgressBar progress={levelProgress} color={theme.colors.primary} style={{ height: 10, borderRadius: 10 }} />
        </Card.Content>
      </Card>

      {sortedTasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
            Belum ada tugas.{"\n"}Silakan tekan tombol "+" untuk menambah.
          </Text>
        </View>
      ) : (
        <FlatList
          data={sortedTasks}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <FAB
        icon="plus"
        onPress={goToAdd}
        style={{
          position: "absolute",
          bottom: 20,
          right: 20,
          backgroundColor: theme.colors.primary,
        }}
        color="white"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
  },
});
