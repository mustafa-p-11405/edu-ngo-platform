import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  Alert,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "expo-router";
import {
  Calendar,
  Megaphone,
  ChevronRight,
  ClipboardCheck,
  Trash2,
} from "lucide-react-native";
import { api } from "../../lib/api";
import { useAuth } from "../../ctx/auth";
import { useState, useCallback } from "react";
import {
  colors,
  typography,
  spacing,
  radii,
  shadows,
} from "../../constants/tokens";
import { Icon } from "../../components/icon";
import { Card } from "../../components/card";
import { Badge } from "../../components/badge";
import { EmptyState } from "../../components/empty-state";

export default function HomeScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const announcements = useQuery({
    queryKey: ["announcements"],
    queryFn: () => api.get<{ data: any[] }>("/announcements"),
  });

  const events = useQuery({
    queryKey: ["events"],
    queryFn: () => api.get<{ data: any[] }>("/events"),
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

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([announcements.refetch(), events.refetch()]);
    setRefreshing(false);
  }, []);

  const upcomingEvents = (events.data?.data ?? [])
    .filter((e: any) => new Date(e.scheduledAt) >= new Date())
    .sort(
      (a: any, b: any) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    )
    .slice(0, 5);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.xxl }}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      {/* Upcoming Events */}
      <View style={{ gap: spacing.lg }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <Icon icon={Calendar} size={20} color={colors.primary} />
          <Text style={{ ...typography.h3, color: colors.text.primary }}>
            Yaklaşan Etkinlikler
          </Text>
        </View>

        {events.isLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : upcomingEvents.length === 0 ? (
          <EmptyState message="Yaklaşan etkinlik bulunmuyor." />
        ) : (
          <View style={{ gap: spacing.md }}>
            {upcomingEvents.map((event: any) => (
              <Link
                key={event.id}
                href={{
                  pathname: "/(tabs)/events/[id]",
                  params: { id: event.id, from: "/" },
                }}
                asChild
              >
                <Pressable
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <Card
                    variant="elevated"
                    padding={14}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <View
                      style={{
                        width: 52,
                        alignItems: "center",
                        backgroundColor: colors.primaryLight,
                        paddingVertical: spacing.sm,
                        borderRadius: radii.md,
                        borderCurve: "continuous",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 20,
                          fontFamily: "Inter_800ExtraBold",
                          color: colors.primary,
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {new Date(event.scheduledAt).getDate()}
                      </Text>
                      <Text
                        style={{
                          fontSize: 11,
                          fontFamily: "Inter_700Bold",
                          color: colors.primary,
                          textTransform: "uppercase",
                        }}
                      >
                        {new Date(event.scheduledAt).toLocaleDateString(
                          "tr-TR",
                          { month: "short" },
                        )}
                      </Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={{
                          ...typography.label,
                          color: colors.text.primary,
                        }}
                        numberOfLines={1}
                      >
                        {event.title}
                      </Text>
                      <Text
                        style={{
                          ...typography.caption,
                          color: colors.text.secondary,
                        }}
                      >
                        {new Date(event.scheduledAt).toLocaleTimeString(
                          "tr-TR",
                          { hour: "2-digit", minute: "2-digit" },
                        )}
                      </Text>
                    </View>
                    <Icon icon={ChevronRight} size={18} color={colors.border} />
                  </Card>
                </Pressable>
              </Link>
            ))}
          </View>
        )}
      </View>

      {/* My Attendance — quick action */}
      <Link href="/(tabs)/events/attendance-history" asChild>
        <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Card
            variant="elevated"
            padding={spacing.lg}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: colors.primaryLight,
                justifyContent: "center",
                alignItems: "center",
                borderCurve: "continuous",
              }}
            >
              <Icon icon={ClipboardCheck} size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  ...typography.label,
                  color: colors.text.primary,
                  fontSize: 16,
                }}
              >
                Yoklama Geçmişim
              </Text>
              <Text
                style={{ ...typography.caption, color: colors.text.secondary }}
              >
                Katıldığın etkinliklerin yoklama kayıtları
              </Text>
            </View>
            <Icon icon={ChevronRight} size={18} color={colors.border} />
          </Card>
        </Pressable>
      </Link>

      {/* Announcements */}
      <View style={{ gap: spacing.lg }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <Icon icon={Megaphone} size={20} color={colors.primary} />
          <Text style={{ ...typography.h3, color: colors.text.primary }}>
            Duyurular
          </Text>
        </View>

        {announcements.isLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (announcements.data?.data ?? []).length === 0 ? (
          <EmptyState message="Henüz duyuru bulunmuyor." />
        ) : (
          <View style={{ gap: spacing.md }}>
            {(announcements.data?.data ?? []).map((a: any) => (
              <Card
                key={a.id}
                variant="elevated"
                padding={spacing.xl}
                style={{ gap: spacing.md }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Badge
                    label={
                      a.type === "urgent"
                        ? "Acil"
                        : a.type === "group"
                          ? "Grup"
                          : "Genel"
                    }
                    variant={
                      a.type === "urgent"
                        ? "urgent"
                        : a.type === "group"
                          ? "group"
                          : "general"
                    }
                  />
                  <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                    <Text style={{ ...typography.small, color: colors.text.tertiary }}>
                      {new Date(a.createdAt).toLocaleDateString("tr-TR")}
                    </Text>
                    {canDelete ? (
                      <Pressable
                        onPress={() => handleDelete(a.id, a.title)}
                        hitSlop={8}
                        style={{ padding: spacing.xs }}
                      >
                        <Icon icon={Trash2} size={14} color={colors.status.error} />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
                <Text
                  style={{
                    ...typography.label,
                    color: colors.text.primary,
                    fontSize: 16,
                  }}
                >
                  {a.title}
                </Text>
                <Text
                  style={{
                    ...typography.bodyMedium,
                    color: colors.text.secondary,
                    lineHeight: 21,
                  }}
                  numberOfLines={3}
                >
                  {a.body}
                </Text>
              </Card>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
