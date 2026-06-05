import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { User, Plus, Trash2 } from "lucide-react-native";
import { api } from "../../../lib/api";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";

export default function GroupMembersScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showAddPanel, setShowAddPanel] = useState(false);

  // Group data with members
  const { data: groupData, isLoading } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => api.get<{ data: any }>(`/groups/${groupId}`),
    enabled: !!groupId,
  });

  // Eligible users for adding (server-side filtered by branch + not already member)
  const { data: eligibleUsersData } = useQuery({
    queryKey: ["group-eligible-users", groupId],
    queryFn: () =>
      api.get<{ data: any[] }>(`/groups/${groupId}/eligible-users`),
    enabled: showAddPanel && !!groupId,
  });

  const group = groupData?.data;
  const members = group?.members ?? [];

  const availableUsers = useMemo(() => {
    const all = eligibleUsersData?.data ?? [];
    if (!search.trim()) return all;
    const q = search.toLowerCase();
    return all.filter(
      (u: any) =>
        u.firstName?.toLowerCase().includes(q) ||
        u.lastName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q),
    );
  }, [eligibleUsersData?.data, search]);

  const addMember = useMutation({
    mutationFn: (userId: string) =>
      api.post(`/groups/${groupId}/members`, { userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group", groupId] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const removeMember = useMutation({
    mutationFn: (userId: string) =>
      api.delete(`/groups/${groupId}/members/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group", groupId] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleRemove = (userId: string, name: string) => {
    Alert.alert(
      "Üyeyi Çıkar",
      `"${name}" gruptan çıkarılacak. Devam edilsin mi?`,
      [
        { text: "İptal", style: "cancel" },
        {
          text: "Çıkar",
          style: "destructive",
          onPress: () => removeMember.mutate(userId),
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={members}
        keyExtractor={(item, idx) =>
          item.user?.id ?? item.userId ?? String(idx)
        }
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={
          <>
            {/* Group name */}
            <Text
              style={{
                ...typography.h3,
                color: colors.text.primary,
                marginBottom: spacing.sm,
              }}
            >
              {group?.name}
            </Text>

            {/* Add member toggle */}
            <Pressable
              onPress={() => setShowAddPanel(!showAddPanel)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                paddingVertical: spacing.md,
                paddingHorizontal: spacing.lg,
                borderRadius: radii.md,
                backgroundColor: colors.primaryLight,
                borderCurve: "continuous",
                marginBottom: spacing.md,
              }}
            >
              <Icon icon={Plus} size={18} color={colors.primary} />
              <Text style={{ ...typography.label, color: colors.primary }}>
                {showAddPanel ? "Paneli Kapat" : "Üye Ekle"}
              </Text>
            </Pressable>

            {/* Add member panel */}
            {showAddPanel ? (
              <Card style={{ gap: spacing.md, marginBottom: spacing.md }}>
                <TextInput
                  placeholder="İsim veya e-posta ara..."
                  placeholderTextColor={colors.text.tertiary}
                  value={search}
                  onChangeText={setSearch}
                  style={{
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
                {availableUsers.length === 0 ? (
                  <Text
                    style={{
                      ...typography.caption,
                      color: colors.text.tertiary,
                      textAlign: "center",
                      paddingVertical: spacing.md,
                    }}
                  >
                    Eklenecek kullanıcı bulunamadı.
                  </Text>
                ) : (
                  <View>
                    {availableUsers.slice(0, 10).map((u: any) => (
                      <Pressable
                        key={u.id}
                        onPress={() => addMember.mutate(u.id)}
                        disabled={addMember.isPending}
                        style={({ pressed }) => ({
                          flexDirection: "row",
                          alignItems: "center",
                          gap: spacing.md,
                          paddingVertical: 10,
                          paddingHorizontal: spacing.sm,
                          borderRadius: radii.sm,
                          backgroundColor: pressed
                            ? colors.inputBg
                            : "transparent",
                        })}
                      >
                        <View
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 16,
                            backgroundColor: colors.inputBg,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Icon
                            icon={User}
                            size={14}
                            color={colors.text.secondary}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              ...typography.bodyMedium,
                              color: colors.text.primary,
                            }}
                          >
                            {u.firstName} {u.lastName}
                          </Text>
                          <Text
                            style={{
                              ...typography.small,
                              color: colors.text.tertiary,
                            }}
                          >
                            {u.email}
                          </Text>
                        </View>
                        <Icon icon={Plus} size={18} color={colors.primary} />
                      </Pressable>
                    ))}
                  </View>
                )}
              </Card>
            ) : null}

            {/* Current members header */}
            <Text
              style={{
                ...typography.label,
                color: colors.text.secondary,
                marginBottom: spacing.xs,
              }}
            >
              Mevcut Üyeler ({members.length})
            </Text>
          </>
        }
        ListEmptyComponent={<EmptyState message="Henüz üye bulunmuyor." />}
        renderItem={({ item, index }) => {
          const userId = item.user?.id ?? item.userId;
          const firstName = item.user?.firstName ?? "";
          const lastName = item.user?.lastName ?? "";
          const fullName = `${firstName} ${lastName}`.trim();

          return (
            <Card
              variant="flat"
              padding={spacing.lg}
              style={{ flexDirection: "row", alignItems: "center" }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.inputBg,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Icon icon={User} size={16} color={colors.text.secondary} />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text
                  style={{
                    ...typography.bodyMedium,
                    color: colors.text.primary,
                  }}
                >
                  {fullName || "İsimsiz"}
                </Text>
                <Text
                  style={{ ...typography.small, color: colors.text.tertiary }}
                >
                  {item.user?.email ?? ""}
                </Text>
              </View>
              <Pressable
                onPress={() => handleRemove(userId, fullName)}
                hitSlop={8}
                style={{ padding: spacing.xs }}
              >
                <Icon icon={Trash2} size={18} color={colors.status.error} />
              </Pressable>
            </Card>
          );
        }}
      />
    </View>
  );
}
