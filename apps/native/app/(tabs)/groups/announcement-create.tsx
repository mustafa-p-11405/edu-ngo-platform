import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
} from "react-native";
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/api";
import { colors, typography, spacing } from "../../../constants/tokens";
import { Button } from "../../../components/button";
import { FormInput } from "../../../components/text-input";
import { Card } from "../../../components/card";

export default function GroupAnnouncementCreateScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      api.post("/announcements", {
        title: title.trim(),
        body: body.trim(),
        type: "group",
        groupId,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      Alert.alert("Başarılı", "Grup duyurusu yayınlandı.", [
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
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior="padding"
    >
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <Card style={{ gap: spacing.xl }}>
          <FormInput
            label="Duyuru Başlığı"
            placeholder="Grup duyuru başlığı"
            value={title}
            onChangeText={setTitle}
          />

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

          <Button
            title="Duyuruyu Yayınla"
            onPress={handleSubmit}
            loading={mutation.isPending}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
