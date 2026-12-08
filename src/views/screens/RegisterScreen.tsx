import { View, Text, Pressable, ActivityIndicator, ScrollView, KeyboardAvoidingView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FieldLabel from "@/views/components/FieldLabel";
import FormInput from "@/views/components/FormInput";
import { useRegisterViewModel } from "@/viewmodels/useRegisterViewModel";

export default function RegisterScreen() {
    const vm = useRegisterViewModel();

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="flex-grow px-5 justify-center gap-6">

                {/* title - youssef241784 */}
                <View className="gap-2">
                    <Text className="text-3xl font-bold text-ink">Create account</Text>
                    <Text className="text-muted">Only BUE students and staff can join.</Text>
                </View>

                <View className="gap-3">
                    <FieldLabel>Name</FieldLabel>
                    <FormInput value={vm.name} onChangeText={vm.setName} placeholder="Your full name" />
                    {vm.errors.name && <Text className="text-sm text-red-600">{vm.errors.name}</Text>}
                </View>

                <View className="gap-3">
                    <FieldLabel>BUE Email</FieldLabel>
                    <FormInput
                        value={vm.email}
                        onChangeText={vm.setEmail}
                        placeholder="name@bue.edu.eg"
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                    {vm.errors.email && <Text className="text-sm text-red-600">{vm.errors.email}</Text>}
                </View>

                <View className="gap-3">
                    <FieldLabel>Password</FieldLabel>
                    <FormInput
                        value={vm.password}
                        onChangeText={vm.setPassword}
                        placeholder="At least 6 characters"
                        secureTextEntry
                    />
                    {vm.errors.password && <Text className="text-sm text-red-600">{vm.errors.password}</Text>}
                </View>

                {vm.message !== "" && <Text className="text-sm text-red-600 text-center">{vm.message}</Text>}

                <Pressable onPress={vm.register} disabled={vm.loading} className="bg-primary rounded-3xl h-14 items-center justify-center">
                    {vm.loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-semibold text-lg">Create account</Text>}
                </Pressable>

                <Pressable onPress={vm.goToLogin} className="items-center">
                    <Text className="text-muted">Already have an account? <Text className="text-primary font-semibold">Log in</Text></Text>
                </Pressable>

            </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
