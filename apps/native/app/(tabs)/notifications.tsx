import { View, Text, FlatList, ActivityIndicator, Pressable, Alert } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../ctx/auth";
import { Bell, Megaphone, AlertTriangle, Users, Trash2 } from "lucide-react-native";
import { api } from "../../lib/api";
import { colors, typography, spacing, radii } from "../../constants/tokens";
import { Icon } from "../../components/icon";
import { Card } from "../../components/card";
import { Badge } from "../../components/badge";
import { EmptyState } from "../../components/empty-state";

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  urgent: {
    icon: AlertTriangle,
    color: colors.status.error,
    bg: colors.status.errorLight,
  },
  general: { icon: Megaphone, color: colors.primary, bg: colors.primaryLight },
  group: { icon: Users, color: colors.text.secondary, bg: colors.inputBg },
};

export default function NotificationsScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: () => api.get<{ data: any[] }>("/announcements"),
  });

  const deleteAnnouncement = useMutation({
    mutationFn: (id: string) => api.delete(`/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleDelete = (id: string, title: string) => {
    Alert.alert("Duyuruyu Sil", `"${title}" silinecek. Devam edilsin mi?`, [
      { text: "İptal", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => deleteAnnouncement.mutate(id) },
    ]);
  };

  const canDelete = user?.role === "admin";

  const announcements = data?.data ?? [];

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={announcements}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      contentInsetAdjustmentBehavior="automatic"
      ListEmptyComponent={<EmptyState message="Henüz bildirim bulunmuyor." />}
      renderItem={({ item }) => {
        const config = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.general;
        const date = new Date(item.createdAt);

        return (
          <Card
            variant="elevated"
            padding={spacing.lg}
            style={{ gap: spacing.md }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: config.bg,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Icon icon={config.icon} size={20} color={config.color} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={{ ...typography.label, color: colors.text.primary }}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text
                  style={{
                    ...typography.small,
                    color: colors.text.tertiary,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {date.toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "short",
                  })}
                  {" · "}
                  {date.toLocaleTimeString("tr-TR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
              <Badge
                variant={
                  item.type === "urgent"
                    ? "urgent"
                    : item.type === "group"
                      ? "group"
                      : "general"
                }
                label={
                  item.type === "urgent"
                    ? "Acil"
                    : item.type === "group"
                      ? "Grup"
                      : "Genel"
                }
              />
            </View>

            <Text
              style={{
                ...typography.bodyMedium,
                color: colors.text.secondary,
                lineHeight: 22,
              }}
            >
              {item.body}
            </Text>

            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              {item.creator ? (
                <Text style={{ ...typography.small, color: colors.text.tertiary, flex: 1 }}>
                  — {item.creator.firstName} {item.creator.lastName}
                </Text>
              ) : <View style={{ flex: 1 }} />}
              {canDelete ? (
                <Pressable
                  onPress={() => handleDelete(item.id, item.title)}
                  hitSlop={8}
                  style={{ padding: spacing.xs }}
                >
                  <Icon icon={Trash2} size={16} color={colors.status.error} />
                </Pressable>
              ) : null}
            </View>
          </Card>
        );
      }}
    />
  );
}
