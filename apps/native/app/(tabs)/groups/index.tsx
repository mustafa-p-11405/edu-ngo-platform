import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { Users, ChevronRight } from "lucide-react-native";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";

export default function GroupsListScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ["groups"],
    queryFn: () => api.get<{ data: any[] }>("/groups"),
  });

  const groups = data?.data ?? [];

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
      data={groups}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      contentInsetAdjustmentBehavior="automatic"
      ListEmptyComponent={
        <EmptyState message="Henüz bir gruba dahil değilsiniz." />
      }
      renderItem={({ item }) => (
        <Link href={`/(tabs)/groups/${item.id}`} asChild>
          <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <Card
              variant="elevated"
              padding={spacing.lg}
              style={{ flexDirection: "row", alignItems: "center", gap: 14 }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: radii.md,
                  backgroundColor: colors.primaryLight,
                  justifyContent: "center",
                  alignItems: "center",
                  borderCurve: "continuous",
                }}
              >
                <Icon icon={Users} size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text
                  style={{
                    ...typography.label,
                    color: colors.text.primary,
                    fontSize: 16,
                  }}
                >
                  {item.name}
                </Text>
                <Text
                  style={{
                    ...typography.caption,
                    color: colors.text.secondary,
                  }}
                  numberOfLines={1}
                >
                  {item.description || "Açıklama yok"}
                </Text>
              </View>
              <Icon icon={ChevronRight} size={18} color={colors.border} />
            </Card>
          </Pressable>
        </Link>
      )}
    />
  );
}
