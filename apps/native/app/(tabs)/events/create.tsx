import { View, Text, KeyboardAvoidingView, ScrollView, Alert, Pressable, ActivityIndicator } from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../ctx/auth";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Button } from "../../../components/button";
import { FormInput } from "../../../components/text-input";
import { Card } from "../../../components/card";
import { Icon } from "../../../components/icon";
import { Users, Check } from "lucide-react-native";

export default function CreateEventScreen() {
  const { groupId: paramGroupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  // Fetch groups the user can create events for
  const { data: groupsData } = useQuery({
    queryKey: ["groups"],
    queryFn: () => api.get<{ data: any[] }>("/groups"),
    enabled: !paramGroupId, // only fetch if not coming from group detail
  });

  const groups = groupsData?.data ?? [];

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>(
    paramGroupId ? [paramGroupId] : [],
  );

  const toggleGroup = (gid: string) => {
    setSelectedGroupIds((prev) =>
      prev.includes(gid) ? prev.filter((id) => id !== gid) : [...prev, gid],
    );
  };

  const mutation = useMutation({
    mutationFn: () => {
      const scheduledAt = new Date(`${date}T${time || "00:00"}`).toISOString();

      return api.post("/events", {
        groupIds: selectedGroupIds.length > 0 ? selectedGroupIds : undefined,
        title: title.trim(),
        description: description.trim() || null,
        scheduledAt,
        location: location.trim() || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      if (paramGroupId) queryClient.invalidateQueries({ queryKey: ["events", "group", paramGroupId] });
      Alert.alert("Başarılı", "Etkinlik oluşturuldu.", [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert("Hata", "Başlık zorunludur.");
      return;
    }
    if (!date) {
      Alert.alert("Hata", "Tarih zorunludur. Örn: 2026-04-15");
      return;
    }
    mutation.mutate();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <Card style={{ gap: spacing.xl }}>
          <FormInput
            label="Başlık *"
            placeholder="Etkinlik adı"
            value={title}
            onChangeText={setTitle}
          />

          <FormInput
            label="Açıklama"
            placeholder="Etkinlik hakkında bilgi..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            style={{ minHeight: 80, paddingTop: 14 }}
          />

          <FormInput
            label="Tarih *"
            placeholder="YYYY-AA-GG (Örn: 2026-04-15)"
            value={date}
            onChangeText={setDate}
            keyboardType="numbers-and-punctuation"
          />

          <FormInput
            label="Saat"
            placeholder="SS:DD (Örn: 14:30)"
            value={time}
            onChangeText={setTime}
            keyboardType="numbers-and-punctuation"
          />

          <FormInput
            label="Konum"
            placeholder="Toplantı yeri"
            value={location}
            onChangeText={setLocation}
          />

          {/* Group selector */}
          {!paramGroupId ? (
            <View style={{ gap: spacing.sm }}>
              <Text style={{ ...typography.label, color: colors.text.secondary, marginLeft: spacing.xs }}>
                Hedef Gruplar {isAdmin ? "" : "(yalnızca kendi grupların)"}
              </Text>
              {!groupsData ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : groups.length === 0 ? (
                <Text style={{ ...typography.caption, color: colors.text.tertiary, textAlign: "center", paddingVertical: spacing.md }}>
                  Henüz bir grubun bulunmuyor.
                </Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                  {groups.map((g: any) => {
                    const selected = selectedGroupIds.includes(g.id);
                    return (
                      <Pressable
                        key={g.id}
                        onPress={() => toggleGroup(g.id)}
                        style={{
                          paddingHorizontal: spacing.lg,
                          paddingVertical: spacing.md,
                          borderRadius: radii.sm,
                          backgroundColor: selected ? colors.primary : colors.inputBg,
                          borderCurve: "continuous",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: spacing.xs,
                        }}
                      >
                        <Icon icon={selected ? Check : Users} size={14} color={selected ? colors.text.inverse : colors.text.secondary} />
                        <Text
                          style={{
                            ...typography.caption,
                            color: selected ? colors.text.inverse : colors.text.secondary,
                          }}
                        >
                          {g.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
              {selectedGroupIds.length === 0 ? (
                <Text style={{ ...typography.small, color: colors.status.warning }}>
                  Boş bırakılırsa herkese açık etkinlik olur.
                </Text>
              ) : null}
            </View>
          ) : null}

          <Button
            title="Etkinlik Oluştur"
            onPress={handleSubmit}
            loading={mutation.isPending}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
