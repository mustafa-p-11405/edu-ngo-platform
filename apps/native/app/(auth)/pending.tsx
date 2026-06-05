import { View, Text } from "react-native";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../../ctx/auth";
import { colors, typography, spacing, shadows } from "../../constants/tokens";
import { Button } from "../../components/button";
import { Card } from "../../components/card";
import { Icon } from "../../components/icon";
import { Clock } from "lucide-react-native";

export default function PendingScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.replace("/(auth)/login");
  }, [user]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", padding: spacing.xxl }}>
      <Card style={{ alignItems: "center", gap: spacing.lg, padding: spacing.xxxl }}>
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: colors.status.warningLight,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Icon icon={Clock} size={36} color={colors.status.warning} />
        </View>

        <Text style={{ ...typography.h2, color: colors.text.primary }}>
          Onay Bekleniyor
        </Text>

        <Text
          style={{
            ...typography.bodyMedium,
            color: colors.text.secondary,
            textAlign: "center",
            lineHeight: 23,
          }}
        >
          Hesabınız başarıyla oluşturuldu ancak henüz bir yönetici tarafından
          onaylanmadı. Onaylandıktan sonra uygulamaya tam erişim
          sağlayabileceksiniz.
        </Text>

        <Button title="Çıkış Yap" onPress={logout} variant="ghost" />
      </Card>
    </View>
  );
}
