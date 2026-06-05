import { View, Text, FlatList, ActivityIndicator } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, XCircle, Calendar } from "lucide-react-native";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";

export default function AttendanceHistoryScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ["attendance", "me"],
    queryFn: () => api.get<{ data: any[] }>("/attendance/me"),
  });

  const records = data?.data ?? [];

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={records}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      contentInsetAdjustmentBehavior="automatic"
      ListEmptyComponent={
        <EmptyState message="Henüz yoklama kaydınız bulunmuyor." />
      }
      renderItem={({ item }) => {
        const date = new Date(item.event?.scheduledAt);
        const isPresent = item.status === "present";

        return (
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
                backgroundColor: isPresent
                  ? colors.status.successLight
                  : colors.status.errorLight,
                justifyContent: "center",
                alignItems: "center",
                borderCurve: "continuous",
              }}
            >
              <Icon
                icon={isPresent ? CheckCircle : XCircle}
                size={22}
                color={isPresent ? colors.status.success : colors.status.error}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                style={{ ...typography.label, color: colors.text.primary }}
                numberOfLines={1}
              >
                {item.event?.title ?? "Etkinlik"}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.xs,
                }}
              >
                <Icon icon={Calendar} size={12} color={colors.text.tertiary} />
                <Text
                  style={{ ...typography.small, color: colors.text.tertiary }}
                >
                  {date.toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
              {item.event?.group?.name ? (
                <Text
                  style={{ ...typography.small, color: colors.primary }}
                  numberOfLines={1}
                >
                  {item.event.group.name}
                </Text>
              ) : null}
            </View>
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: radii.sm,
                backgroundColor: isPresent
                  ? colors.status.successLight
                  : colors.status.errorLight,
                borderCurve: "continuous",
              }}
            >
              <Text
                style={{
                  ...typography.small,
                  fontFamily: "Inter_700Bold",
                  color: isPresent
                    ? colors.status.success
                    : colors.status.error,
                }}
              >
                {isPresent ? "Katıldı" : "Katılmadı"}
              </Text>
            </View>
          </Card>
        );
      }}
    />
  );
}
