import { View, Text, KeyboardAvoidingView, ScrollView, Alert } from "react-native";
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/api";
import { colors, typography, spacing } from "../../../constants/tokens";
import { Button } from "../../../components/button";
import { FormInput } from "../../../components/text-input";
import { Card } from "../../../components/card";

export default function AddMaterialScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [type, setType] = useState<"pdf" | "text">("pdf");
  const [fileUrl, setFileUrl] = useState("");
  const [content, setContent] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      api.post("/materials", {
        eventId,
        title: title.trim(),
        type,
        fileUrl: fileUrl.trim() || null,
        content: type === "text" ? content.trim() || null : null,
        sortOrder: 0,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event", eventId] });
      Alert.alert("Başarılı", "Materyal eklendi.", [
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
    if (type !== "text" && !fileUrl.trim()) {
      Alert.alert("Hata", "URL zorunludur.");
      return;
    }
    if (type === "text" && !content.trim()) {
      Alert.alert("Hata", "İçerik zorunludur.");
      return;
    }
    mutation.mutate();
  };

  const TYPE_OPTIONS = [
    { key: "pdf" as const, label: "Bağlantı / PDF" },
    { key: "text" as const, label: "Metin" },
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Type selector */}
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          {TYPE_OPTIONS.map((opt) => (
            <View key={opt.key} style={{ flex: 1 }}>
              <Button
                title={opt.label}
                variant={type === opt.key ? "primary" : "secondary"}
                onPress={() => setType(opt.key)}
                fullWidth
              />
            </View>
          ))}
        </View>

        <Card style={{ gap: spacing.xl }}>
          <FormInput
            label="Başlık *"
            placeholder="Materyal adı"
            value={title}
            onChangeText={setTitle}
          />

          {type !== "text" ? (
            <FormInput
              label="URL *"
              placeholder={type === "pdf" ? "https://example.com/dosya.pdf" : "https://example.com"}
              value={fileUrl}
              onChangeText={setFileUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
          ) : (
            <FormInput
              label="İçerik *"
              placeholder="Metin içeriğini yazın..."
              value={content}
              onChangeText={setContent}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
              style={{ minHeight: 160, paddingTop: 14 }}
            />
          )}

          <Button
            title="Materyal Ekle"
            onPress={handleSubmit}
            loading={mutation.isPending}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
