import { Tabs, useRouter, usePathname } from "expo-router";
import {
  Compass,
  Users,
  Shield,
  Bell,
  Heart,
  Calendar,
} from "lucide-react-native";
import { AppHeader } from "../../components/app-header";
import { BackHeader } from "../../components/back-header";
import { useAuth } from "../../ctx/auth";

const TAB_ICON_SIZE = 28;
const TAB_STROKE_WIDTH = 2.5;

export default function TabsLayout() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isNested =
    pathname.match(/^\/(events|groups|admin)\/.+/) !== null ||
    pathname === "/profile";

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: "#030003",
        tabBarInactiveTintColor: "#BDBFC1",
        tabBarShowLabel: false,
        tabBarStyle: isNested
          ? { display: "none" }
          : {
              backgroundColor: "#FFFFFF",
              borderTopColor: "#F5F5F5",
              borderTopWidth: 1,
              height: 86,
              paddingTop: 12,
              paddingBottom: 34,
            },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          header: () => <AppHeader title="Keşfet" />,
          title: "Keşfet",
          tabBarIcon: ({ color }) => (
            <Compass
              size={TAB_ICON_SIZE}
              color={color}
              strokeWidth={TAB_STROKE_WIDTH}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="groups"
        options={{
          href: "/(tabs)/groups",
          title: "Gruplar",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Heart
              size={TAB_ICON_SIZE}
              color={color}
              strokeWidth={TAB_STROKE_WIDTH}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="events"
        options={{
          href: "/(tabs)/events",
          title: "Etkinlikler",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <Calendar
              size={TAB_ICON_SIZE}
              color={color}
              strokeWidth={TAB_STROKE_WIDTH}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="notifications"
        options={{
          header: () => <AppHeader title="Duyurular" />,
          title: "Bildirimler",
          tabBarIcon: ({ color }) => (
            <Bell
              size={TAB_ICON_SIZE}
              color={color}
              strokeWidth={TAB_STROKE_WIDTH}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="admin"
        options={{
          title: "Yönetim",
          headerShown: false,
          href: user?.role === "admin" ? "/(tabs)/admin" : null,
          tabBarIcon: ({ color }) => (
            <Shield
              size={TAB_ICON_SIZE}
              color={color}
              strokeWidth={TAB_STROKE_WIDTH}
            />
          ),
        }}
      />

      {/* Hidden from tab bar */}
      <Tabs.Screen
        name="profile"
        options={{
          href: null,
          header: () => <BackHeader />,
        }}
      />
    </Tabs>
  );
}
