import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { Calendar, User, ChevronRight, Plus } from "lucide-react-native";
import { api } from "../../../lib/api";
import { useAuth } from "../../../ctx/auth";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";
import { Button } from "../../../components/button";

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const isLeaderOrAdmin =
    user?.role === "admin" || user?.role === "group_leader";

  const { data, isLoading } = useQuery({
    queryKey: ["group", id],
    queryFn: () => api.get<{ data: any }>(`/groups/${id}`),
  });

  const group = data?.data;

  const { data: eventsData } = useQuery({
    queryKey: ["events", "group", id],
    queryFn: () => api.get<{ data: any[] }>(`/events?groupId=${id}`),
    enabled: !!id,
  });

  const groupEvents = eventsData?.data ?? [];
  const members = group?.members ?? [];

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.xxl }}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Group info */}
      <Card style={{ gap: spacing.md }}>
        <Text style={{ ...typography.h2, color: colors.text.primary }}>
          {group?.name}
        </Text>
        {group?.description ? (
          <Text
            style={{
              ...typography.bodyMedium,
              color: colors.text.secondary,
              lineHeight: 22,
            }}
          >
            {group.description}
          </Text>
        ) : null}
      </Card>

      {/* Events */}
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
            Etkinlikler
          </Text>
        </View>

        {isLeaderOrAdmin ? (
          <View style={{ gap: spacing.md }}>
            <Button
              title="Etkinlik Oluştur"
              variant="secondary"
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/events/create",
                  params: { groupId: id },
                })
              }
            />
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Button
                  title="Üye Ekle"
                  variant="ghost"
                  onPress={() =>
                    router.push({
                      pathname: "/(tabs)/groups/manage-members",
                      params: { groupId: id },
                    })
                  }
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  title="Grup Duyurusu"
                  variant="ghost"
                  onPress={() =>
                    router.push({
                      pathname: "/(tabs)/groups/announcement-create",
                      params: { groupId: id },
                    })
                  }
                />
              </View>
            </View>
          </View>
        ) : null}

        {groupEvents.length === 0 ? (
          <EmptyState message="Henüz etkinlik oluşturulmamış." />
        ) : (
          <View style={{ gap: spacing.md }}>
            {groupEvents.map((event: any) => (
              <Link
                key={event.id}
                href={{
                  pathname: "/(tabs)/events/[id]",
                  params: { id: event.id, from: `/(tabs)/groups/${id}` },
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
                        width: 48,
                        alignItems: "center",
                        backgroundColor: colors.primaryLight,
                        paddingVertical: spacing.sm,
                        borderRadius: radii.sm,
                        borderCurve: "continuous",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 18,
                          fontFamily: "Inter_800ExtraBold",
                          color: colors.primary,
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {new Date(event.scheduledAt).getDate()}
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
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

      {/* Members */}
      <View style={{ gap: spacing.lg }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <Icon icon={User} size={20} color={colors.primary} />
          <Text style={{ ...typography.h3, color: colors.text.primary }}>
            Üyeler
          </Text>
        </View>

        {members.length === 0 ? (
          <EmptyState message="Henüz üye bulunmuyor." />
        ) : (
          <Card padding={4}>
            {members.map((m: any, idx: number) => (
              <View
                key={m.id ?? idx}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.md,
                  paddingVertical: 14,
                  paddingHorizontal: spacing.lg,
                  borderBottomWidth: idx < members.length - 1 ? 0.5 : 0,
                  borderBottomColor: colors.inputBg,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: colors.inputBg,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Icon icon={User} size={16} color={colors.text.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      ...typography.bodyMedium,
                      color: colors.text.primary,
                    }}
                  >
                    {m.user?.firstName ?? m.firstName}{" "}
                    {m.user?.lastName ?? m.lastName}
                  </Text>
                  <Text
                    style={{
                      ...typography.caption,
                      color: colors.text.tertiary,
                    }}
                  >
                    {m.role === "leader" ? "Lider" : "Üye"}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        )}
      </View>
    </ScrollView>
  );
}
