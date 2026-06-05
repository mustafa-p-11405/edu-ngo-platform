import { View, Text, Image, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../ctx/auth";
import { colors, spacing } from "../constants/tokens";

export function AppHeader({ title }: { title?: string }) {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) return null;

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ backgroundColor: colors.background }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: spacing.md,
          backgroundColor: colors.background,
        }}
      >
        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.primaryLight,
              justifyContent: "center",
              alignItems: "center",
              overflow: "hidden",
            }}
          >
            {user.image ? (
              <Image
                source={{ uri: user.image }}
                style={{ width: "100%", height: "100%" }}
              />
            ) : (
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 18,
                  fontFamily: "Inter_700Bold",
                }}
              >
                {user.firstName[0]}
              </Text>
            )}
          </View>
        </Pressable>

        {title && (
          <Text
            style={{
              marginLeft: 8,
              fontSize: 24,
              lineHeight: 32,
              fontFamily: "Inter_700Bold",
              color: colors.text.primary,
            }}
          >
            {title}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}
