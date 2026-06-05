import { View, Text, ScrollView, Alert } from "react-native";
import { useState } from "react";
import { useAuth } from "../../ctx/auth";
import { useMutation } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { colors, typography, spacing, radii } from "../../constants/tokens";
import { Button } from "../../components/button";
import { Card } from "../../components/card";
import { FormInput } from "../../components/text-input";
import { Icon } from "../../components/icon";
import {
  User,
  Mail,
  Smartphone,
  GraduationCap,
  Pencil,
} from "lucide-react-native";

const ROLE_LABELS: Record<string, string> = {
  student: "Öğrenci",
  group_leader: "Grup Lideri",
  admin: "Yönetici",
};

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phoneNumber ?? "");
  const [school, setSchool] = useState(user?.school ?? "");

  const updateProfile = useMutation({
    mutationFn: () =>
      api.patch<{ data: any }>("/users/me", {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phone.trim() || null,
        school: school.trim() || null,
      }),
    onSuccess: () => {
      // Sync auth context with new values so UI updates immediately
      updateUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phone.trim() || null,
        school: school.trim() || null,
      });
      setIsEditing(false);
      Alert.alert("Başarılı", "Profil güncellendi.");
    },
    onError: (err: any) => Alert.alert("Hata", err.message),
  });

  const handleCancel = () => {
    setFirstName(user?.firstName ?? "");
    setLastName(user?.lastName ?? "");
    setPhone(user?.phoneNumber ?? "");
    setSchool(user?.school ?? "");
    setIsEditing(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Avatar + Name */}
      <Card
        style={{ alignItems: "center", gap: spacing.md, padding: spacing.xxl }}
      >
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            borderWidth: 3,
            borderColor: colors.border,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              backgroundColor: colors.inputBg,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon icon={User} size={32} color={colors.text.secondary} />
          </View>
        </View>

        <Text style={{ ...typography.h2, color: colors.text.primary }}>
          {user?.firstName} {user?.lastName}
        </Text>

        <View
          style={{
            backgroundColor: colors.primaryLight,
            paddingHorizontal: 14,
            paddingVertical: 5,
            borderRadius: radii.full,
            borderCurve: "continuous",
          }}
        >
          <Text
            style={{
              ...typography.caption,
              color: colors.primary,
              fontFamily: "Inter_700Bold",
            }}
          >
            {ROLE_LABELS[user?.role ?? ""] ?? user?.role}
          </Text>
        </View>
      </Card>

      {/* View mode */}
      {!isEditing ? (
        <>
          <Card padding={4}>
            <InfoRow icon={Mail} value={user?.email ?? ""} />
            {user?.phoneNumber ? (
              <InfoRow icon={Smartphone} value={user.phoneNumber} />
            ) : null}
            {user?.school ? (
              <InfoRow icon={GraduationCap} value={user.school} />
            ) : null}
          </Card>

          <Button
            title="Profili Düzenle"
            onPress={() => setIsEditing(true)}
            variant="secondary"
          />
        </>
      ) : (
        // Edit mode
        <Card style={{ gap: spacing.lg }}>
          <FormInput label="Ad" value={firstName} onChangeText={setFirstName} />
          <FormInput
            label="Soyad"
            value={lastName}
            onChangeText={setLastName}
          />
          <FormInput
            label="Telefon"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <FormInput label="Okul" value={school} onChangeText={setSchool} />

          <View style={{ gap: spacing.md }}>
            <Button
              title="Kaydet"
              onPress={() => updateProfile.mutate()}
              loading={updateProfile.isPending}
            />
            <Button title="İptal" onPress={handleCancel} variant="ghost" />
          </View>
        </Card>
      )}

      {/* Logout */}
      <Button title="Çıkış Yap" onPress={logout} variant="danger" />
    </ScrollView>
  );
}

function InfoRow({ icon, value }: { icon: any; value: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: 14,
        paddingHorizontal: spacing.lg,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.inputBg,
      }}
    >
      <Icon icon={icon} size={18} color={colors.text.secondary} />
      <Text
        selectable
        style={{
          ...typography.bodyMedium,
          color: colors.text.secondary,
          flex: 1,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
