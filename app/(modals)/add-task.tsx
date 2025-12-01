import React, { useMemo, useState } from "react";
import { View, StyleSheet } from "react-native";
import { DatePickerModal, TimePickerModal } from "react-native-paper-dates";
import { router } from "expo-router";
import { TextInput, Button, Text, useTheme, Switch } from "react-native-paper";
import { useTasks } from "../../hooks/useTasks";

export default function AddTaskModal() {
  const theme = useTheme();
  const { addTask } = useTasks();

  const [taskName, setTaskName] = useState("");
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [openTimePicker, setOpenTimePicker] = useState(false);
  const [withNotification, setWithNotification] = useState(true);

  const formattedDeadline = useMemo(
    () =>
      deadline?.toLocaleString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }) ?? "",
    [deadline]
  );

  const saveTask = async () => {
    if (!taskName || !deadline) return;

    const finalDeadline = new Date(deadline);
    finalDeadline.setSeconds(0, 0);

    await addTask({
      name: taskName,
      deadline: finalDeadline.toISOString(),
      completed: false,
      completedAt: null,
      notificationId: withNotification ? undefined : null,
    });

    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>Tambah Tugas</Text>

      <TextInput
        label="Nama Tugas"
        placeholder="Masukkan judul tugas"
        value={taskName}
        onChangeText={setTaskName}
        mode="outlined"
        style={styles.input}
      />

      <Button
        mode="outlined"
        onPress={() => setOpenDatePicker(true)}
        style={{ borderColor: theme.colors.primary }}
        textColor={theme.colors.primary}
      >
        {deadline ? formattedDeadline : "Pilih tanggal & waktu"}
      </Button>

      <View style={styles.rowBetween}>
        <Text style={{ color: theme.colors.onSurfaceVariant }}>Kirim notifikasi</Text>
        <Switch value={withNotification} onValueChange={setWithNotification} />
      </View>

      {/* Date Picker */}
      <DatePickerModal
        locale="id"
        mode="single"
        visible={openDatePicker}
        onDismiss={() => setOpenDatePicker(false)}
        date={deadline || new Date()}
        validRange={{ startDate: new Date() }}
        onConfirm={(params) => {
          setOpenDatePicker(false);
          if (params.date) {
            const base = new Date(params.date);
            if (deadline) {
              base.setHours(deadline.getHours());
              base.setMinutes(deadline.getMinutes());
            }
            setDeadline(base);
            setOpenTimePicker(true);
          }
        }}
      />

      {/* Time Picker */}
      <TimePickerModal
        visible={openTimePicker}
        onDismiss={() => setOpenTimePicker(false)}
        hours={deadline?.getHours() ?? 12}
        minutes={deadline?.getMinutes() ?? 0}
        onConfirm={(params) => {
          setOpenTimePicker(false);
          if (params.hours != null && params.minutes != null && deadline) {
            const updated = new Date(deadline);
            updated.setHours(params.hours);
            updated.setMinutes(params.minutes);
            setDeadline(updated);
          }
        }}
      />

      <View style={{ height: 16 }} />

      <Button
        mode="contained"
        onPress={saveTask}
        disabled={!taskName || !deadline}
        style={{ marginBottom: 8 }}
      >
        Simpan
      </Button>

      <Button mode="text" onPress={() => router.back()}>
        Batal
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },
  input: {
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
});
