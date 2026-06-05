import { View, Text, Pressable, ActivityIndicator, Alert, KeyboardAvoidingView, ScrollView } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Button } from "../../../components/button";
import { FormInput } from "../../../components/text-input";
import { Card } from "../../../components/card";
import { Icon } from "../../../components/icon";
import { Users, Check } from "lucide-react-native";

export default function AnnouncementCreateScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"general" | "urgent">("general");
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);

  const { data: groupsData } = useQuery({
    queryKey: ["admin-groups"],
    queryFn: () => api.get<{ data: any[] }>("/groups"),
  });

  const groups = groupsData?.data ?? [];

  const toggleGroup = (gid: string) => {
    setSelectedGroupIds((prev) =>
      prev.includes(gid) ? prev.filter((id) => id !== gid) : [...prev, gid],
    );
  };

  const mutation = useMutation({
    mutationFn: () =>
      api.post("/announcements", {
        title: title.trim(),
        body: body.trim(),
        type,
        groupIds: selectedGroupIds.length > 0 ? selectedGroupIds : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      Alert.alert("Başarılı", "Duyuru yayınlandı.", [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleSubmit = () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert("Hata", "Başlık ve içerik zorunludur.");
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
        {/* Type toggle */}
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          {(["general", "urgent"] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={{
                flex: 1,
                paddingVertical: spacing.md,
                borderRadius: radii.md,
                alignItems: "center",
                backgroundColor: type === t ? colors.primary : colors.surface,
                borderCurve: "continuous",
                borderWidth: type === t ? 0 : 1,
                borderColor: colors.border,
              }}
            >
              <Text
                style={{
                  ...typography.label,
                  color: type === t ? colors.text.inverse : colors.text.secondary,
                }}
              >
                {t === "general" ? "Genel" : "Acil"}
              </Text>
            </Pressable>
          ))}
        </View>

        <Card style={{ gap: spacing.xl }}>
          <FormInput label="Başlık" placeholder="Duyuru başlığı" value={title} onChangeText={setTitle} />

          <FormInput
            label="İçerik"
            placeholder="Duyuru içeriği..."
            value={body}
            onChangeText={setBody}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            style={{ minHeight: 120, paddingTop: 14 }}
          />

          {/* Group selector */}
          <View style={{ gap: spacing.sm }}>
            <Text style={{ ...typography.label, color: colors.text.secondary, marginLeft: spacing.xs }}>
              Hedef Gruplar (isteğe bağlı)
            </Text>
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
            {selectedGroupIds.length === 0 ? (
              <Text style={{ ...typography.small, color: colors.text.tertiary }}>
                Boş bırakılırsa tüm kullanıcılara gönderilir.
              </Text>
            ) : null}
          </View>

          <Button title="Yayınla" onPress={handleSubmit} loading={mutation.isPending} />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
