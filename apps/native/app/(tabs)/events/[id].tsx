import { View, Text, ScrollView, ActivityIndicator, Pressable, Linking, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, MapPin, Clock, CheckCircle, XCircle, FileText, ChevronRight, UserCheck, Plus, Trash2 } from "lucide-react-native";
import { api } from "../../../lib/api";
import { useAuth } from "../../../ctx/auth";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { Button } from "../../../components/button";
import { EmptyState } from "../../../components/empty-state";

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["event", id],
    queryFn: () => api.get<{ data: any }>(`/events/${id}`),
  });

  const event = data?.data;
  const materials = event?.materials ?? [];
  const attendanceRecords = event?.attendanceRecords ?? [];

  const isLeaderOrAdmin = user?.role === "admin" || user?.role === "group_leader";

  const deleteMaterial = useMutation({
    mutationFn: (materialId: string) => api.delete(`/materials/${materialId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event", id] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const deleteEvent = useMutation({
    mutationFn: () => api.delete(`/events/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      Alert.alert("Başarılı", "Etkinlik silindi.", [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleDeleteEvent = () => {
    Alert.alert("Etkinliği Sil", `"${event?.title}" silinecek. Bu işlem geri alınamaz. Devam edilsin mi?`, [
      { text: "İptal", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => deleteEvent.mutate() },
    ]);
  };

  const handleDeleteMaterial = (materialId: string, title: string) => {
    Alert.alert("Materyali Sil", `"${title}" silinecek. Devam edilsin mi?`, [
      { text: "İptal", style: "cancel" },
      { text: "Sil", style: "destructive", onPress: () => deleteMaterial.mutate(materialId) },
    ]);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!event) return null;

  const date = new Date(event.scheduledAt);
  const presentCount = attendanceRecords.filter((r: any) => r.status === "present").length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.xxl }}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Event header */}
      <Card style={{ gap: spacing.lg }}>
        <Text style={{ ...typography.h2, color: colors.text.primary }}>{event.title}</Text>

        {event.description ? (
          <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, lineHeight: 22 }}>
            {event.description}
          </Text>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <MetaRow icon={Calendar} label={date.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} />
          <MetaRow icon={Clock} label={date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} />
          {event.location ? <MetaRow icon={MapPin} label={event.location} selectable /> : null}
        </View>
      </Card>

      {/* Leader/Admin actions */}
      {isLeaderOrAdmin ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: "row", gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button
                title="Yoklama Al"
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/events/attendance",
                    params: { eventId: id, groupId: event.groupId },
                  })
                }
                variant="primary"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                title="Materyal Ekle"
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/events/add-material",
                    params: { eventId: id },
                  })
                }
                variant="secondary"
              />
            </View>
          </View>
          <Button
            title="Etkinliği Sil"
            onPress={handleDeleteEvent}
            variant="danger"
            loading={deleteEvent.isPending}
          />
        </View>
      ) : null}

      {/* Attendance summary */}
      {attendanceRecords.length > 0 ? (
        <View style={{ gap: spacing.lg }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Icon icon={UserCheck} size={20} color={colors.primary} />
            <Text style={{ ...typography.h3, color: colors.text.primary }}>Yoklama</Text>
            <Text
              style={{
                ...typography.caption,
                color: colors.text.tertiary,
                marginLeft: "auto",
                fontVariant: ["tabular-nums"],
              }}
            >
              {presentCount}/{attendanceRecords.length} katılım
            </Text>
          </View>

          <Card padding={0}>
            {attendanceRecords.map((r: any, idx: number) => (
              <View
                key={r.id ?? idx}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 12,
                  paddingHorizontal: spacing.lg,
                  borderBottomWidth: idx < attendanceRecords.length - 1 ? 0.5 : 0,
                  borderBottomColor: colors.inputBg,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ ...typography.bodyMedium, color: colors.text.primary }}>
                    {r.user?.firstName} {r.user?.lastName}
                  </Text>
                </View>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: r.status === "present" ? colors.status.successLight : colors.status.errorLight,
                  }}
                >
                  <Icon
                    icon={r.status === "present" ? CheckCircle : XCircle}
                    size={16}
                    color={r.status === "present" ? colors.status.success : colors.status.error}
                  />
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      {/* Materials */}
      <View style={{ gap: spacing.lg }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Icon icon={FileText} size={20} color={colors.primary} />
          <Text style={{ ...typography.h3, color: colors.text.primary }}>Materyaller</Text>
        </View>

        {materials.length === 0 ? (
          <EmptyState message="Henüz materyal eklenmemiş." />
        ) : (
          <View style={{ gap: spacing.md }}>
            {materials.map((m: any) => (
              <Pressable
                key={m.id}
                onPress={() => {
                  if (m.fileUrl) Linking.openURL(m.fileUrl);
                }}
                onLongPress={
                  isLeaderOrAdmin ? () => handleDeleteMaterial(m.id, m.title) : undefined
                }
                style={({ pressed }) => ({ opacity: pressed && m.fileUrl ? 0.7 : 1 })}
              >
                <Card variant="elevated" padding={spacing.lg} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                  <Icon icon={FileText} size={18} color={colors.text.secondary} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ ...typography.label, color: colors.text.primary }}>{m.title}</Text>
                    {m.content ? (
                      <Text style={{ ...typography.caption, color: colors.text.secondary }} numberOfLines={2}>
                        {m.content}
                      </Text>
                    ) : null}
                  </View>
                  {m.fileUrl ? <Icon icon={ChevronRight} size={16} color={colors.border} /> : null}
                  {isLeaderOrAdmin ? (
                    <Pressable
                      onPress={() => handleDeleteMaterial(m.id, m.title)}
                      hitSlop={8}
                      style={{ padding: 4 }}
                    >
                      <Icon icon={Trash2} size={16} color={colors.status.error} />
                    </Pressable>
                  ) : null}
                </Card>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function MetaRow({ icon, label, selectable }: { icon: any; label: string; selectable?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
      <Icon icon={icon} size={18} color={colors.text.secondary} />
      <Text selectable={selectable} style={{ ...typography.bodyMedium, color: colors.text.secondary }}>
        {label}
      </Text>
    </View>
  );
}
