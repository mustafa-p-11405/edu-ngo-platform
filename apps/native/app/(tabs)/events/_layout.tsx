import Stack from "expo-router/stack";
import { colors } from "../../../constants/tokens";
import { AppHeader } from "../../../components/app-header";
import { BackHeader } from "../../../components/back-header";

export default function EventsLayout() {
  return (
    <Stack
      screenOptions={{
        header: () => <BackHeader />,
      }}
    >
      <Stack.Screen
        name="index"
        options={{ header: () => <AppHeader title="Etkinlikler" /> }}
      />
      <Stack.Screen name="[id]" options={{ title: "Etkinlik Detay" }} />
      <Stack.Screen name="attendance" options={{ title: "Yoklama Al" }} />
      <Stack.Screen name="add-material" options={{ title: "Materyal Ekle" }} />
      <Stack.Screen name="create" options={{ title: "Etkinlik Oluştur" }} />
      <Stack.Screen
        name="attendance-history"
        options={{ title: "Yoklama Geçmişim" }}
      />
    </Stack>
  );
}
