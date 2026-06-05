import { View, Text, ScrollView, ActivityIndicator, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { CheckCircle, XCircle } from "lucide-react-native";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { Button } from "../../../components/button";
import { EmptyState } from "../../../components/empty-state";

type AttendanceStatus = "present" | "absent";

export default function AttendanceScreen() {
  const { eventId, groupId } = useLocalSearchParams<{ eventId: string; groupId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Event data — contains existing attendance records
  const { data: eventData } = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => api.get<{ data: any }>(`/events/${eventId}`),
    enabled: !!eventId,
  });

  // Group data — members list
  const { data: groupData, isLoading } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => api.get<{ data: any }>(`/groups/${groupId}`),
    enabled: !!groupId,
  });

  const members = groupData?.data?.members ?? [];
  const existingRecords = eventData?.data?.attendanceRecords ?? [];

  // Build initial map from existing records
  const initialMap = useMemo(() => {
    const map: Record<string, AttendanceStatus> = {};
    for (const r of existingRecords) {
      map[r.userId] = r.status;
    }
    return map;
  }, [existingRecords]);

  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});

  // Merge initial + local changes
  const merged = useMemo(() => {
    return { ...initialMap, ...statusMap };
  }, [initialMap, statusMap]);

  const toggleStatus = (userId: string) => {
    setStatusMap((prev) => ({
      ...prev,
      [userId]: prev[userId] === "present" || (!prev[userId] && initialMap[userId] === "present")
        ? "absent"
        : "present",
    }));
  };

  const mutation = useMutation({
    mutationFn: () => {
      const records = members.map((m: any) => ({
        userId: m.user?.id ?? m.userId,
        status: merged[m.user?.id ?? m.userId] ?? "absent",
      }));
      return api.post("/attendance", { eventId, records });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      Alert.alert("Başarılı", "Yoklama kaydedildi.", [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const presentCount = members.filter(
    (m: any) => merged[m.user?.id ?? m.userId] === "present"
  ).length;

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Summary */}
        <Card variant="flat" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ ...typography.bodyMedium, color: colors.text.secondary }}>
            Toplam: {members.length} öğrenci
          </Text>
          <Text
            style={{
              ...typography.label,
              color: colors.primary,
              fontVariant: ["tabular-nums"],
            }}
          >
            {presentCount} / {members.length} katılım
          </Text>
        </Card>

        {members.length === 0 ? (
          <EmptyState message="Bu grubun henüz üyesi bulunmuyor." />
        ) : (
          <Card padding={0}>
            {members.map((m: any, idx: number) => {
              const userId = m.user?.id ?? m.userId;
              const firstName = m.user?.firstName ?? m.firstName ?? "";
              const lastName = m.user?.lastName ?? m.lastName ?? "";
              const isPresent = merged[userId] === "present";

              return (
                <Pressable
                  key={userId ?? idx}
                  onPress={() => toggleStatus(userId)}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 14,
                    paddingHorizontal: spacing.lg,
                    borderBottomWidth: idx < members.length - 1 ? 0.5 : 0,
                    borderBottomColor: colors.inputBg,
                    backgroundColor: pressed ? colors.inputBg : "transparent",
                  })}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ ...typography.bodyMedium, color: colors.text.primary }}>
                      {firstName} {lastName}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: isPresent ? colors.status.successLight : colors.status.errorLight,
                      borderWidth: 1,
                      borderColor: isPresent ? colors.status.successBorder : colors.status.errorBorder,
                    }}
                  >
                    <Icon
                      icon={isPresent ? CheckCircle : XCircle}
                      size={20}
                      color={isPresent ? colors.status.success : colors.status.error}
                    />
                  </View>
                </Pressable>
              );
            })}
          </Card>
        )}
      </ScrollView>

      {/* Submit button — fixed at bottom */}
      {members.length > 0 ? (
        <View
          style={{
            padding: spacing.lg,
            paddingBottom: spacing.xxxl,
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <Button
            title="Yoklamayı Kaydet"
            onPress={() => mutation.mutate()}
            loading={mutation.isPending}
          />
        </View>
      ) : null}
    </View>
  );
}
