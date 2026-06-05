import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, XCircle, Shield } from "lucide-react-native";
import { api } from "../../../lib/api";
import { useState } from "react";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";

type FilterTab = "pending" | "active" | "suspended" | "all";

const TABS: { key: FilterTab; label: string }[] = [
  { key: "pending", label: "Bekleyen" },
  { key: "active", label: "Aktif" },
  { key: "suspended", label: "Askıda" },
  { key: "all", label: "Tümü" },
];

const STATUS_LABELS: Record<string, string> = {
  active: "Aktif",
  suspended: "Askıda",
  pending: "Beklemede",
};

const STATUS_COLORS: Record<string, string> = {
  active: colors.status.success,
  suspended: colors.status.error,
  pending: colors.status.warning,
};

const ROLE_LABELS: Record<string, string> = {
  student: "Öğrenci",
  group_leader: "Lider",
  admin: "Admin",
};

export default function AdminUsersScreen() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterTab>("pending");
  const [rolePickerUser, setRolePickerUser] = useState<string | null>(null);

  const queryParam = filter === "all" ? "" : `?status=${filter}`;
  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", filter],
    queryFn: () => api.get<{ data: any[] }>(`/users${queryParam}`),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      api.patch(`/users/${id}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setRolePickerUser(null);
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const mutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "active" | "suspended";
    }) => api.patch(`/users/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleAction = (id: string, action: "active" | "suspended") => {
    if (action === "suspended") {
      Alert.alert(
        "Kullanıcıyı Askıya Al",
        "Bu kullanıcının hesabını askıya almak istediğinize emin misiniz?",
        [
          { text: "İptal", style: "cancel" },
          {
            text: "Askıya Al",
            style: "destructive",
            onPress: () => mutation.mutate({ id, status: "suspended" }),
          },
        ],
      );
    } else {
      mutation.mutate({ id, status: "active" });
    }
  };

  const users = data?.data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Filter tabs */}
      <View
        style={{
          flexDirection: "row",
          paddingHorizontal: 14,
          paddingVertical: spacing.md,
          gap: spacing.sm,
        }}
      >
        {TABS.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setFilter(tab.key)}
            style={{
              flex: 1,
              paddingVertical: spacing.sm,
              borderRadius: radii.sm,
              alignItems: "center",
              backgroundColor:
                filter === tab.key ? colors.primary : colors.surface,
              borderCurve: "continuous",
            }}
          >
            <Text
              style={{
                ...typography.caption,
                color:
                  filter === tab.key
                    ? colors.text.inverse
                    : colors.text.secondary,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
          contentInsetAdjustmentBehavior="automatic"
          ListEmptyComponent={
            <Text
              style={{
                textAlign: "center",
                ...typography.bodyMedium,
                color: colors.text.tertiary,
                marginTop: 40,
              }}
            >
              Kullanıcı bulunamadı.
            </Text>
          }
          renderItem={({ item }) => {
            const isRolePickerOpen = rolePickerUser === item.id;

            return (
              <Card
                variant="elevated"
                padding={spacing.lg}
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <View style={{ flex: 1, gap: 3 }}>
                  <Text
                    style={{
                      ...typography.label,
                      color: colors.text.primary,
                      fontSize: 16,
                    }}
                  >
                    {item.firstName} {item.lastName}
                  </Text>
                  <Text
                    selectable
                    style={{
                      ...typography.caption,
                      color: colors.text.secondary,
                    }}
                  >
                    {item.email}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      marginTop: spacing.xs,
                    }}
                  >
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor:
                          STATUS_COLORS[item.status] ?? colors.text.tertiary,
                      }}
                    />
                    <Text
                      style={{
                        ...typography.small,
                        color: colors.text.secondary,
                      }}
                    >
                      {STATUS_LABELS[item.status] ?? item.status}
                    </Text>
                  </View>
                </View>

                {/* Role badge (tappable) */}
                <Pressable
                  onPress={() =>
                    setRolePickerUser(isRolePickerOpen ? null : item.id)
                  }
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: radii.sm,
                    backgroundColor: colors.primaryLight,
                    marginRight: spacing.sm,
                    borderCurve: "continuous",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Icon icon={Shield} size={12} color={colors.primary} />
                    <Text
                      style={{
                        ...typography.small,
                        color: colors.primary,
                        fontFamily: "Inter_700Bold",
                      }}
                    >
                      {ROLE_LABELS[item.role] ?? item.role}
                    </Text>
                  </View>
                </Pressable>

                {/* Role picker dropdown */}
                {isRolePickerOpen ? (
                  <View
                    style={{
                      position: "absolute",
                      top: 50,
                      right: spacing.lg,
                      backgroundColor: colors.surface,
                      borderRadius: radii.md,
                      borderWidth: 1,
                      borderColor: colors.border,
                      zIndex: 100,
                      elevation: 10,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.15,
                      shadowRadius: 6,
                    }}
                  >
                    {["student", "group_leader", "admin"].map((role) => (
                      <Pressable
                        key={role}
                        onPress={() => {
                          if (role !== item.role)
                            roleMutation.mutate({ id: item.id, role });
                          else setRolePickerUser(null);
                        }}
                        style={({ pressed }) => ({
                          paddingHorizontal: spacing.lg,
                          paddingVertical: 10,
                          opacity: role === item.role ? 0.5 : pressed ? 0.7 : 1,
                          borderBottomWidth: role !== "admin" ? 0.5 : 0,
                          borderBottomColor: colors.border,
                        })}
                      >
                        <Text
                          style={{
                            ...typography.bodyMedium,
                            color: colors.text.primary,
                            minWidth: 100,
                          }}
                        >
                          {ROLE_LABELS[role] ?? role}
                          {role === item.role ? " ✓" : ""}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                <View style={{ flexDirection: "row", gap: spacing.sm }}>
                  {item.status !== "active" ? (
                    <Pressable
                      onPress={() => handleAction(item.id, "active")}
                      disabled={mutation.isPending}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: colors.status.successLight,
                        borderWidth: 1,
                        borderColor: colors.status.successBorder,
                      }}
                    >
                      <Icon
                        icon={Check}
                        size={18}
                        color={colors.status.success}
                      />
                    </Pressable>
                  ) : null}
                  {item.status !== "suspended" && item.role !== "admin" ? (
                    <Pressable
                      onPress={() => handleAction(item.id, "suspended")}
                      disabled={mutation.isPending}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: colors.status.errorLight,
                        borderWidth: 1,
                        borderColor: colors.status.errorBorder,
                      }}
                    >
                      <Icon
                        icon={XCircle}
                        size={18}
                        color={colors.status.error}
                      />
                    </Pressable>
                  ) : null}
                </View>
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}
