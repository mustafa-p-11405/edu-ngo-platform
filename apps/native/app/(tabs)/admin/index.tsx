import { View, Text, Pressable, ScrollView } from "react-native";
import { Link } from "expo-router";
import {
  UserCheck,
  Users,
  Megaphone,
  MapPin,
  ChevronRight,
} from "lucide-react-native";
import { colors, typography, spacing, radii } from "../../../constants/tokens";
import { Icon } from "../../../components/icon";
import { Card } from "../../../components/card";

const cards = [
  {
    href: "/(tabs)/admin/users",
    icon: UserCheck,
    iconBg: colors.status.errorLight,
    iconColor: colors.status.error,
    title: "Kullanıcı Yönetimi",
    desc: "Yeni kayıtları onayla, hesapları yönet.",
  },
  {
    href: "/(tabs)/admin/groups",
    icon: Users,
    iconBg: colors.primaryLight,
    iconColor: colors.primary,
    title: "Grup Yönetimi",
    desc: "Tüm grupları görüntüle ve üyeleri yönet.",
  },
  {
    href: "/(tabs)/admin/announcement-create",
    icon: Megaphone,
    iconBg: colors.status.warningLight,
    iconColor: colors.status.warning,
    title: "Genel Duyuru Oluştur",
    desc: "Tüm kullanıcılara duyuru yayınla.",
  },
  {
    href: "/(tabs)/admin/cities",
    icon: MapPin,
    iconBg: colors.primaryLight,
    iconColor: colors.primary,
    title: "Şehir & Şube Yönetimi",
    desc: "Şehir ve şubeleri ekle, düzenle, sil.",
  },
] as const;

export default function AdminDashboard() {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: 14 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      {cards.map((c) => (
        <Link key={c.href} href={c.href as any} asChild>
          <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <Card
              variant="elevated"
              padding={spacing.xl}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.lg,
              }}
            >
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: radii.md,
                  backgroundColor: c.iconBg,
                  justifyContent: "center",
                  alignItems: "center",
                  borderCurve: "continuous",
                }}
              >
                <Icon icon={c.icon} size={24} color={c.iconColor} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text
                  style={{
                    ...typography.label,
                    color: colors.text.primary,
                    fontSize: 16,
                  }}
                >
                  {c.title}
                </Text>
                <Text
                  style={{
                    ...typography.caption,
                    color: colors.text.secondary,
                    lineHeight: 18,
                  }}
                >
                  {c.desc}
                </Text>
              </View>
              <Icon icon={ChevronRight} size={18} color={colors.border} />
            </Card>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}
