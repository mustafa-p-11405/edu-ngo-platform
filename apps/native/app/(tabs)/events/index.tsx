import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Link, useRouter } from "expo-router";
import { Calendar, ChevronRight, Plus } from "lucide-react-native";
import { api } from "../../../lib/api";
import { useAuth } from "../../../ctx/auth";
import { useState, useCallback } from "react";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";
import { Button } from "../../../components/button";

export default function EventsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["events"],
    queryFn: () => api.get<{ data: any[] }>("/events"),
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const eventsList = data?.data ?? [];

  if (isLoading && !refreshing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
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
            Tüm Etkinlikler
          </Text>
          {user?.role === "admin" || user?.role === "group_leader" ? (
            <View style={{ marginLeft: "auto" }}>
              <Button
                title="Oluştur"
                onPress={() => router.push("/(tabs)/events/create")}
                variant="secondary"
                fullWidth={false}
              />
            </View>
          ) : null}
        </View>

        {eventsList.length === 0 ? (
          <EmptyState message="Henüz bir etkinlik bulunmuyor." />
        ) : (
          <View style={{ gap: spacing.md }}>
            {eventsList.map((event: any) => (
              <Link
                key={event.id}
                href={{
                  pathname: "/(tabs)/events/[id]",
                  params: { id: event.id, from: "/(tabs)/events" },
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
                      {event.group?.name ? (
                        <Text
                          style={{
                            ...typography.small,
                            color: colors.primary,
                            marginTop: 2,
                          }}
                          numberOfLines={1}
                        >
                          {event.group.name}
                        </Text>
                      ) : null}
                    </View>
                    <Icon icon={ChevronRight} size={18} color={colors.border} />
                  </Card>
                </Pressable>
              </Link>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
