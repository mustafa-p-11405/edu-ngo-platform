import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  MapPin,
} from "lucide-react-native";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { Button } from "../../../components/button";

export default function AdminCitiesScreen() {
  const queryClient = useQueryClient();
  const [expandedCityId, setExpandedCityId] = useState<number | null>(null);
  const [newCityName, setNewCityName] = useState("");
  const [newBranchName, setNewBranchName] = useState("");

  const { data: citiesData, isLoading } = useQuery({
    queryKey: ["admin-cities"],
    queryFn: () => api.get<{ data: any[] }>("/cities"),
  });

  const { data: branchesData } = useQuery({
    queryKey: ["admin-branches", expandedCityId],
    queryFn: () =>
      api.get<{ data: any[] }>(`/branches?cityId=${expandedCityId}`),
    enabled: !!expandedCityId,
  });

  const cities = citiesData?.data ?? [];
  const branches = branchesData?.data ?? [];

  const addCity = useMutation({
    mutationFn: (name: string) => api.post("/cities", { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-cities"] });
      queryClient.invalidateQueries({ queryKey: ["cities"] });
      setNewCityName("");
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const deleteCity = useMutation({
    mutationFn: (id: number) => api.delete(`/cities/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-cities"] });
      queryClient.invalidateQueries({ queryKey: ["cities"] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const addBranch = useMutation({
    mutationFn: ({ name, cityId }: { name: string; cityId: number }) =>
      api.post("/branches", { name, cityId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-branches", expandedCityId],
      });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      setNewBranchName("");
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const deleteBranch = useMutation({
    mutationFn: (id: number) => api.delete(`/branches/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-branches", expandedCityId],
      });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleDeleteCity = (id: number, name: string) => {
    Alert.alert(
      "Şehri Sil",
      `"${name}" ve tüm şubeleri silinecek. Devam edilsin mi?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: () => deleteCity.mutate(id),
        },
      ],
    );
  };

  const handleDeleteBranch = (id: number, name: string) => {
    Alert.alert("Şubeyi Sil", `"${name}" silinecek. Devam edilsin mi?`, [
      { text: "İptal", style: "cancel" },
      {
        text: "Sil",
        style: "destructive",
        onPress: () => deleteBranch.mutate(id),
      },
    ]);
  };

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
      data={cities}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={
        <Card style={{ gap: spacing.md, marginBottom: spacing.md }}>
          <Text style={{ ...typography.label, color: colors.text.secondary }}>
            Yeni Şehir Ekle
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <TextInput
              placeholder="Şehir adı"
              placeholderTextColor={colors.text.tertiary}
              value={newCityName}
              onChangeText={setNewCityName}
              style={{
                flex: 1,
                backgroundColor: colors.inputBg,
                paddingHorizontal: spacing.lg,
                paddingVertical: 12,
                borderRadius: radii.sm,
                fontSize: 15,
                color: colors.text.primary,
                fontFamily: "Inter_400Regular",
                borderCurve: "continuous",
              }}
            />
            <Button
              title="Ekle"
              onPress={() => {
                if (!newCityName.trim()) return;
                addCity.mutate(newCityName.trim());
              }}
              loading={addCity.isPending}
              fullWidth={false}
            />
          </View>
        </Card>
      }
      ListEmptyComponent={
        <Text
          style={{
            textAlign: "center",
            ...typography.bodyMedium,
            color: colors.text.tertiary,
            marginTop: 40,
          }}
        >
          Henüz şehir eklenmemiş.
        </Text>
      }
      renderItem={({ item: city }) => {
        const isExpanded = expandedCityId === city.id;

        return (
          <Card
            variant="elevated"
            padding={spacing.lg}
            style={{ gap: spacing.md }}
          >
            <Pressable
              onPress={() => setExpandedCityId(isExpanded ? null : city.id)}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.primaryLight,
                  justifyContent: "center",
                  alignItems: "center",
                  marginRight: spacing.md,
                }}
              >
                <Icon icon={MapPin} size={18} color={colors.primary} />
              </View>
              <Text
                style={{
                  ...typography.label,
                  color: colors.text.primary,
                  fontSize: 16,
                  flex: 1,
                }}
              >
                {city.name}
              </Text>
              <Pressable
                onPress={() => handleDeleteCity(city.id, city.name)}
                hitSlop={8}
                style={{ padding: spacing.xs, marginRight: spacing.sm }}
              >
                <Icon icon={Trash2} size={16} color={colors.status.error} />
              </Pressable>
              <Icon
                icon={isExpanded ? ChevronDown : ChevronRight}
                size={18}
                color={colors.border}
              />
            </Pressable>

            {isExpanded ? (
              <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
                {/* Add branch form */}
                <View style={{ flexDirection: "row", gap: spacing.sm }}>
                  <TextInput
                    placeholder="Yeni şube adı"
                    placeholderTextColor={colors.text.tertiary}
                    value={newBranchName}
                    onChangeText={setNewBranchName}
                    style={{
                      flex: 1,
                      backgroundColor: colors.inputBg,
                      paddingHorizontal: spacing.lg,
                      paddingVertical: 10,
                      borderRadius: radii.sm,
                      fontSize: 14,
                      color: colors.text.primary,
                      fontFamily: "Inter_400Regular",
                      borderCurve: "continuous",
                    }}
                  />
                  <Button
                    title="Ekle"
                    onPress={() => {
                      if (!newBranchName.trim()) return;
                      addBranch.mutate({
                        name: newBranchName.trim(),
                        cityId: city.id,
                      });
                    }}
                    loading={addBranch.isPending}
                    fullWidth={false}
                  />
                </View>

                {/* Branch list */}
                {branches.length === 0 ? (
                  <Text
                    style={{
                      ...typography.caption,
                      color: colors.text.tertiary,
                      textAlign: "center",
                      paddingVertical: spacing.md,
                    }}
                  >
                    Bu şehirde henüz şube bulunmuyor.
                  </Text>
                ) : (
                  <View style={{ gap: spacing.sm }}>
                    {branches.map((branch: any) => (
                      <View
                        key={branch.id}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingVertical: 10,
                          paddingHorizontal: spacing.md,
                          backgroundColor: colors.inputBg,
                          borderRadius: radii.sm,
                        }}
                      >
                        <Text
                          style={{
                            ...typography.bodyMedium,
                            color: colors.text.primary,
                            flex: 1,
                          }}
                        >
                          {branch.name}
                        </Text>
                        <Pressable
                          onPress={() =>
                            handleDeleteBranch(branch.id, branch.name)
                          }
                          hitSlop={8}
                          style={{ padding: spacing.xs }}
                        >
                          <Icon
                            icon={Trash2}
                            size={14}
                            color={colors.status.error}
                          />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ) : null}
          </Card>
        );
      }}
    />
  );
}
