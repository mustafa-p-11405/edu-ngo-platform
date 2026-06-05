import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Button } from "../../../components/button";
import { FormInput } from "../../../components/text-input";
import { Card } from "../../../components/card";

export default function GroupCreateScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [selectedLeaderId, setSelectedLeaderId] = useState<string | null>(null);

  // Cities for picker
  const { data: citiesData } = useQuery({
    queryKey: ["cities"],
    queryFn: () => api.get<{ data: any[] }>("/cities"),
  });

  // Branches for picker (filtered by selected city)
  const { data: branchesData } = useQuery({
    queryKey: ["branches", selectedCityId],
    queryFn: () =>
      api.get<{ data: any[] }>(
        `/branches${selectedCityId ? `?cityId=${selectedCityId}` : ""}`,
      ),
    enabled: !!selectedCityId,
  });

  // Users for leader picker (group_leader or admin)
  const { data: usersData } = useQuery({
    queryKey: ["admin-users", "active"],
    queryFn: () => api.get<{ data: any[] }>("/users?status=active"),
  });

  const cities = citiesData?.data ?? [];
  const branches = branchesData?.data ?? [];
  const leaders = (usersData?.data ?? []).filter(
    (u: any) => u.role === "group_leader" || u.role === "admin",
  );

  const mutation = useMutation({
    mutationFn: () =>
      api.post("/groups", {
        name: name.trim(),
        description: description.trim() || null,
        branchId: selectedBranchId,
        leaderId: selectedLeaderId,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-groups"] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      Alert.alert("Başarılı", "Grup oluşturuldu.", [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert("Hata", "Grup adı zorunludur.");
      return;
    }
    if (!selectedBranchId) {
      Alert.alert("Hata", "Şube seçimi zorunludur.");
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
            label="Grup Adı *"
            placeholder="Örn: Lise 3 Grubu"
            value={name}
            onChangeText={setName}
          />

          <FormInput
            label="Açıklama"
            placeholder="Grup hakkında kısa bilgi..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            style={{ minHeight: 80, paddingTop: 14 }}
          />

          {/* City picker */}
          <View style={{ gap: spacing.sm }}>
            <Text
              style={{
                ...typography.label,
                color: colors.text.secondary,
                marginLeft: spacing.xs,
              }}
            >
              Şehir *
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.sm }}
            >
              {cities.map((city: any) => (
                <Pressable
                  key={city.id}
                  onPress={() => {
                    setSelectedCityId(city.id);
                    setSelectedBranchId(null);
                  }}
                  style={{
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.md,
                    borderRadius: radii.sm,
                    backgroundColor:
                      selectedCityId === city.id
                        ? colors.primary
                        : colors.inputBg,
                    borderCurve: "continuous",
                  }}
                >
                  <Text
                    style={{
                      ...typography.caption,
                      color:
                        selectedCityId === city.id
                          ? colors.text.inverse
                          : colors.text.secondary,
                    }}
                  >
                    {city.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Branch picker (filtered by city) */}
          {selectedCityId ? (
            <View style={{ gap: spacing.sm }}>
              <Text
                style={{
                  ...typography.label,
                  color: colors.text.secondary,
                  marginLeft: spacing.xs,
                }}
              >
                Şube *
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: spacing.sm }}
              >
                {branches.map((b: any) => (
                  <Pressable
                    key={b.id}
                    onPress={() => setSelectedBranchId(b.id)}
                    style={{
                      paddingHorizontal: spacing.lg,
                      paddingVertical: spacing.md,
                      borderRadius: radii.sm,
                      backgroundColor:
                        selectedBranchId === b.id
                          ? colors.primary
                          : colors.inputBg,
                      borderCurve: "continuous",
                    }}
                  >
                    <Text
                      style={{
                        ...typography.caption,
                        color:
                          selectedBranchId === b.id
                            ? colors.text.inverse
                            : colors.text.secondary,
                      }}
                    >
                      {b.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Leader picker */}
          <View style={{ gap: spacing.sm }}>
            <Text
              style={{
                ...typography.label,
                color: colors.text.secondary,
                marginLeft: spacing.xs,
              }}
            >
              Grup Lideri
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.sm }}
            >
              <Pressable
                onPress={() => setSelectedLeaderId(null)}
                style={{
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.md,
                  borderRadius: radii.sm,
                  backgroundColor:
                    selectedLeaderId === null ? colors.primary : colors.inputBg,
                  borderCurve: "continuous",
                }}
              >
                <Text
                  style={{
                    ...typography.caption,
                    color:
                      selectedLeaderId === null
                        ? colors.text.inverse
                        : colors.text.secondary,
                  }}
                >
                  Atanmamış
                </Text>
              </Pressable>
              {leaders.map((u: any) => (
                <Pressable
                  key={u.id}
                  onPress={() => setSelectedLeaderId(u.id)}
                  style={{
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.md,
                    borderRadius: radii.sm,
                    backgroundColor:
                      selectedLeaderId === u.id
                        ? colors.primary
                        : colors.inputBg,
                    borderCurve: "continuous",
                  }}
                >
                  <Text
                    style={{
                      ...typography.caption,
                      color:
                        selectedLeaderId === u.id
                          ? colors.text.inverse
                          : colors.text.secondary,
                    }}
                  >
                    {u.firstName} {u.lastName}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <Button
            title="Grup Oluştur"
            onPress={handleSubmit}
            loading={mutation.isPending}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
