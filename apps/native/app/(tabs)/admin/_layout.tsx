import Stack from "expo-router/stack";
import { BackHeader } from "../../../components/back-header";
import { AppHeader } from "../../../components/app-header";

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        header: () => <BackHeader />,
      }}
    >
      <Stack.Screen name="index" options={{ header: () => <AppHeader title="Yönetici Paneli" /> }} />
      <Stack.Screen name="users" options={{ title: "Kullanıcı Yönetimi" }} />
      <Stack.Screen name="groups" options={{ title: "Grup Yönetimi" }} />
      <Stack.Screen
        name="announcement-create"
        options={{ title: "Duyuru Oluştur" }}
      />
      <Stack.Screen name="group-create" options={{ title: "Grup Oluştur" }} />
      <Stack.Screen name="group-members" options={{ title: "Üye Yönetimi" }} />
      <Stack.Screen
        name="cities"
        options={{ title: "Şehir & Şube Yönetimi" }}
      />
    </Stack>
  );
}
