import Stack from "expo-router/stack";
import { colors } from "../../../constants/tokens";
import { AppHeader } from "../../../components/app-header";
import { BackHeader } from "../../../components/back-header";

export default function GroupsLayout() {
  return (
    <Stack
      screenOptions={{
        header: () => <BackHeader />,
      }}
    >
      <Stack.Screen
        name="index"
        options={{ header: () => <AppHeader title="Gruplar" /> }}
      />
      <Stack.Screen name="[id]" options={{ title: "Grup Detay" }} />
      <Stack.Screen name="manage-members" options={{ title: "Üye Yönetimi" }} />
      <Stack.Screen
        name="announcement-create"
        options={{ title: "Grup Duyurusu" }}
      />
    </Stack>
  );
}
