import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { AuthProvider, useAuth } from "../ctx/auth";
import { StatusBar } from "expo-status-bar";
const queryClient = new QueryClient();
function RootLayoutNav() {
    const { user, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();
    useEffect(() => {
        if (isLoading)
            return;
        const inAuthGroup = segments[0] === "(auth)";
        if (!user && !inAuthGroup) {
            router.replace("/(auth)/login");
        }
        else if (user && inAuthGroup) {
            if (user.status === "pending") {
                router.replace("/(auth)/pending");
            }
            else {
                router.replace("/(tabs)");
            }
        }
        else if (user && user.status === "pending" && segments[1] !== "pending") {
            router.replace("/(auth)/pending");
        }
    }, [user, isLoading, segments]);
    if (isLoading)
        return null;
    return (<>
      <StatusBar style="auto"/>
      <Slot />
    </>);
}
export default function RootLayout() {
    return (<QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </QueryClientProvider>);
}
