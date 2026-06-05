import { View, Text, KeyboardAvoidingView, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { useState } from "react";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../ctx/auth";
import { api } from "../../lib/api";
import { colors, typography, spacing, radii } from "../../constants/tokens";
import { Button } from "../../components/button";
import { FormInput } from "../../components/text-input";
import { Card } from "../../components/card";

const GRADE_OPTIONS = [
  ...Array.from({ length: 12 }, (_, i) => ({
    label: `${i + 1}. Sınıf`,
    value: i + 1,
  })),
];

const STEPS = [
  { title: "Kişisel Bilgiler", subtitle: "Ad ve soyad bilgileriniz" },
  { title: "Hesap Bilgileri", subtitle: "E-posta ve şifreniz" },
  { title: "İletişim", subtitle: "Telefon ve okul bilgileriniz" },
  { title: "Konum", subtitle: "Şehir ve şube seçiminiz" },
  { title: "Onay", subtitle: "Bilgilerinizi kontrol edin" },
];

export default function RegisterScreen() {
  const { register } = useAuth();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    school: "",
    gradeLevel: null as number | null,
    branchId: null as number | null,
  });
  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { data: citiesData } = useQuery({
    queryKey: ["cities"],
    queryFn: () => api.get<{ data: any[] }>("/cities"),
  });

  const { data: branchesData } = useQuery({
    queryKey: ["branches", selectedCityId],
    queryFn: () => api.get<{ data: any[] }>(`/branches${selectedCityId ? `?cityId=${selectedCityId}` : ""}`),
    enabled: !!selectedCityId,
  });

  const cities = citiesData?.data ?? [];
  const branches = branchesData?.data ?? [];

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const canGoNext = () => {
    switch (step) {
      case 1: return !!form.firstName && !!form.lastName;
      case 2: return !!form.email && form.password.length >= 8;
      case 3: return true;
      case 4: return !!form.branchId;
      case 5: return true;
      default: return false;
    }
  };

  const handleNext = () => {
    setError("");
    if (!canGoNext()) {
      if (step === 1) setError("Ad ve soyad zorunludur.");
      else if (step === 2) setError("E-posta ve en az 8 karakterli şifre zorunludur.");
      else if (step === 4) setError("Lütfen bir şehir ve şube seçiniz.");
      return;
    }
    setStep((s) => Math.min(s + 1, 5));
  };

  const handleBack = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleRegister = async () => {
    setLoading(true);
    setError("");
    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        phoneNumber: form.phoneNumber.trim() || undefined,
        school: form.school.trim() || undefined,
        gradeLevel: form.gradeLevel ?? undefined,
        branchId: form.branchId!,
      });
    } catch (e: any) {
      setError(e.message ?? "Kayıt başarısız oldu.");
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: spacing.xxl }}>
      {STEPS.map((_, i) => {
        const stepNum = i + 1;
        const isActive = stepNum === step;
        const isDone = stepNum < step;
        return (
          <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: isDone ? colors.primary : isActive ? colors.primary : colors.inputBg,
                justifyContent: "center",
                alignItems: "center",
                borderCurve: "continuous",
              }}
            >
              <Text
                style={{
                  ...typography.small,
                  fontFamily: "Inter_700Bold",
                  color: isDone || isActive ? colors.text.inverse : colors.text.tertiary,
                }}
              >
                {stepNum}
              </Text>
            </View>
            {i < STEPS.length - 1 ? (
              <View
                style={{
                  width: 24,
                  height: 2,
                  backgroundColor: isDone ? colors.primary : colors.inputBg,
                }}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Card style={{ gap: spacing.xl }}>
            <Text style={{ ...typography.h2, color: colors.text.primary, textAlign: "center" }}>
              {STEPS[0].title}
            </Text>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center", lineHeight: 20 }}>
              {STEPS[0].subtitle}
            </Text>
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <FormInput label="Ad *" placeholder="Ahmet" value={form.firstName} onChangeText={(v) => update("firstName", v)} />
              </View>
              <View style={{ flex: 1 }}>
                <FormInput label="Soyad *" placeholder="Yılmaz" value={form.lastName} onChangeText={(v) => update("lastName", v)} />
              </View>
            </View>
          </Card>
        );

      case 2:
        return (
          <Card style={{ gap: spacing.xl }}>
            <Text style={{ ...typography.h2, color: colors.text.primary, textAlign: "center" }}>
              {STEPS[1].title}
            </Text>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center", lineHeight: 20 }}>
              {STEPS[1].subtitle}
            </Text>
            <FormInput
              label="E-Posta *"
              placeholder="ornek@edu-ngo.org"
              value={form.email}
              onChangeText={(v) => update("email", v)}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <FormInput
              label="Şifre *"
              placeholder="En az 8 karakter"
              value={form.password}
              onChangeText={(v) => update("password", v)}
              secureTextEntry
            />
          </Card>
        );

      case 3:
        return (
          <Card style={{ gap: spacing.xl }}>
            <Text style={{ ...typography.h2, color: colors.text.primary, textAlign: "center" }}>
              {STEPS[2].title}
            </Text>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center", lineHeight: 20 }}>
              {STEPS[2].subtitle}
            </Text>
            <FormInput
              label="Telefon"
              placeholder="05XX XXX XX XX"
              value={form.phoneNumber}
              onChangeText={(v) => update("phoneNumber", v)}
              keyboardType="phone-pad"
            />
            <FormInput
              label="Okul"
              placeholder="İsteğe bağlı"
              value={form.school}
              onChangeText={(v) => update("school", v)}
            />
            <View style={{ gap: spacing.sm }}>
              <Text style={{ ...typography.label, color: colors.text.secondary, marginLeft: spacing.xs }}>
                Sınıf Seviyesi
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                {GRADE_OPTIONS.map((opt) => (
                  <Pressable
                    key={String(opt.value)}
                    onPress={() => setForm((prev) => ({ ...prev, gradeLevel: prev.gradeLevel === opt.value ? null : opt.value }))}
                    style={{
                      paddingHorizontal: spacing.lg,
                      paddingVertical: spacing.md,
                      borderRadius: radii.sm,
                      backgroundColor: form.gradeLevel === opt.value ? colors.primary : colors.inputBg,
                      borderCurve: "continuous",
                    }}
                  >
                    <Text style={{ ...typography.caption, color: form.gradeLevel === opt.value ? colors.text.inverse : colors.text.secondary }}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </Card>
        );

      case 4:
        return (
          <Card style={{ gap: spacing.xl }}>
            <Text style={{ ...typography.h2, color: colors.text.primary, textAlign: "center" }}>
              {STEPS[3].title}
            </Text>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center", lineHeight: 20 }}>
              {STEPS[3].subtitle}
            </Text>
            <View style={{ gap: spacing.sm }}>
              <Text style={{ ...typography.label, color: colors.text.secondary, marginLeft: spacing.xs }}>Şehir *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                {cities.map((city: any) => (
                  <Pressable
                    key={city.id}
                    onPress={() => { setSelectedCityId(city.id); setForm((prev) => ({ ...prev, branchId: null })); }}
                    style={{
                      paddingHorizontal: spacing.lg,
                      paddingVertical: spacing.md,
                      borderRadius: radii.sm,
                      backgroundColor: selectedCityId === city.id ? colors.primary : colors.inputBg,
                      borderCurve: "continuous",
                    }}
                  >
                    <Text style={{ ...typography.caption, color: selectedCityId === city.id ? colors.text.inverse : colors.text.secondary }}>
                      {city.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            {selectedCityId ? (
              <View style={{ gap: spacing.sm }}>
                <Text style={{ ...typography.label, color: colors.text.secondary, marginLeft: spacing.xs }}>Şube *</Text>
                {!branchesData ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                    {branches.map((branch: any) => (
                      <Pressable
                        key={branch.id}
                        onPress={() => setForm((prev) => ({ ...prev, branchId: branch.id }))}
                        style={{
                          paddingHorizontal: spacing.lg,
                          paddingVertical: spacing.md,
                          borderRadius: radii.sm,
                          backgroundColor: form.branchId === branch.id ? colors.primary : colors.inputBg,
                          borderCurve: "continuous",
                        }}
                      >
                        <Text style={{ ...typography.caption, color: form.branchId === branch.id ? colors.text.inverse : colors.text.secondary }}>
                          {branch.name}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
              </View>
            ) : null}
          </Card>
        );

      case 5:
        return (
          <Card style={{ gap: spacing.xl }}>
            <Text style={{ ...typography.h2, color: colors.text.primary, textAlign: "center" }}>
              {STEPS[4].title}
            </Text>
            <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center", lineHeight: 20 }}>
              {STEPS[4].subtitle}
            </Text>
            <View style={{ gap: spacing.md, backgroundColor: colors.inputBg, padding: spacing.lg, borderRadius: radii.md }}>
              <SummaryRow label="Ad" value={`${form.firstName} ${form.lastName}`} />
              <SummaryRow label="E-Posta" value={form.email} />
              {form.phoneNumber ? <SummaryRow label="Telefon" value={form.phoneNumber} /> : null}
              {form.school ? <SummaryRow label="Okul" value={form.school} /> : null}
              {form.gradeLevel ? <SummaryRow label="Sınıf" value={`${form.gradeLevel}. Sınıf`} /> : null}
              {form.branchId ? (
                <SummaryRow
                  label="Şube"
                  value={branches.find((b: any) => b.id === form.branchId)?.name ?? String(form.branchId)}
                />
              ) : null}
            </View>
            {error ? (
              <View style={{ backgroundColor: colors.status.errorLight, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.status.errorBorder }}>
                <Text selectable style={{ ...typography.bodyMedium, color: colors.status.error, textAlign: "center" }}>{error}</Text>
              </View>
            ) : null}
            <Button title="Kayıt Ol" onPress={handleRegister} loading={loading} />
          </Card>
        );
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: spacing.xxl, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          {renderStepIndicator()}
          {renderStep()}
          {step < 5 ? (
            <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.lg }}>
              {step > 1 ? (
                <View style={{ flex: 1 }}>
                  <Button title="Geri" variant="ghost" onPress={handleBack} />
                </View>
              ) : null}
              <View style={{ flex: step > 1 ? 1 : 1 }}>
                <Button title="İleri" onPress={handleNext} />
              </View>
            </View>
          ) : null}

          <View style={{ marginTop: spacing.lg }}>
            <Link href="/(auth)/login" asChild>
              <Text style={{ ...typography.bodyMedium, color: colors.text.secondary, textAlign: "center" }}>
                Zaten hesabınız var mı?{" "}
                <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>Giriş Yap</Text>
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <Text style={{ ...typography.caption, color: colors.text.secondary }}>{label}</Text>
      <Text style={{ ...typography.bodyMedium, color: colors.text.primary, fontFamily: "Inter_600SemiBold" }}>{value}</Text>
    </View>
  );
}
