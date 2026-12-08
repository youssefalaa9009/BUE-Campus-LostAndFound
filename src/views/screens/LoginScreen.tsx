import { View, Text, Pressable, ActivityIndicator, KeyboardAvoidingView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import FieldLabel from "@/views/components/FieldLabel";
import FormInput from "@/views/components/FormInput";
import { useLoginViewModel } from "@/viewmodels/useLoginViewModel";

export default function LoginScreen() {
    const vm = useLoginViewModel();

    return (
        <SafeAreaView className="flex-1 bg-surface">
            <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <View className="flex-1 px-5 justify-center gap-6">

                {/* title - youssef241784 */}
                <View className="gap-2">
                    <Text className="text-3xl font-bold text-ink">Welcome back</Text>
                    <Text className="text-muted">Log in with your BUE email to find or report items.</Text>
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
                        placeholder="Your password"
                        secureTextEntry
                    />
                    {vm.errors.password && <Text className="text-sm text-red-600">{vm.errors.password}</Text>}
                </View>

                {vm.message !== "" && <Text className="text-sm text-red-600 text-center">{vm.message}</Text>}

                <Pressable onPress={vm.login} disabled={vm.loading} className="bg-primary rounded-3xl h-14 items-center justify-center">
                    {vm.loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-semibold text-lg">Log in</Text>}
                </Pressable>

                <Pressable onPress={vm.goToRegister} className="items-center">
                    <Text className="text-muted">Don't have an account? <Text className="text-primary font-semibold">Register</Text></Text>
                </Pressable>

            </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
