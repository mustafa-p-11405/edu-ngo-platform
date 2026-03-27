import { Tabs } from "expo-router";
import { Home, Users, User, ShieldCheck } from "lucide-react-native";
import { useAuth } from "../../ctx/auth";
export default function TabsLayout() {
    const { user } = useAuth();
    const isStudent = user?.role === "student";
    const isLeader = user?.role === "group_leader";
    const isAdmin = user?.role === "admin";
    return (<Tabs screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: "#2563EB",
            tabBarInactiveTintColor: "#6B7280",
            tabBarStyle: {
                borderTopWidth: 1,
                borderTopColor: "#E5E7EB",
                backgroundColor: "#FFFFFF",
            },
        }}>
      <Tabs.Screen name="index" options={{
            title: "Ana Sayfa",
            tabBarIcon: ({ color, size }) => <Home size={size} color={color}/>,
        }}/>
      
      <Tabs.Screen name="groups/index" options={{
            title: "Gruplar",
            href: (isStudent || isLeader) ? "/groups" : null,
            tabBarIcon: ({ color, size }) => <Users size={size} color={color}/>,
        }}/>

      <Tabs.Screen name="admin/index" options={{
            title: "Yönetim",
            href: isAdmin ? "/admin" : null,
            tabBarIcon: ({ color, size }) => <ShieldCheck size={size} color={color}/>,
        }}/>

      <Tabs.Screen name="profile" options={{
            title: "Profil",
            tabBarIcon: ({ color, size }) => <User size={size} color={color}/>,
        }}/>

      
      <Tabs.Screen name="groups/[id]" options={{ href: null }}/>
      <Tabs.Screen name="events/[id]" options={{ href: null }}/>
    </Tabs>);
}
