import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useAuth } from "../../hooks/useAuth";
import { colors } from "../../../theme/colors";
import { typography } from "../../../theme/typography";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "Login"> };

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      navigation.replace("Dashboard");
    } catch (e: any) {
      setError(e.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invoice Manager</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="user@example.com" />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter password" />
      <Button title={loading ? "Loading..." : "Login"} onPress={handleLogin} disabled={loading} />
      <Button title="Create Account" onPress={() => navigation.navigate("Register")} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colors.bg },
  title: { ...typography.title, textAlign: "center", marginBottom: 32, color: colors.textPrimary },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, ...typography.bodySmall },
});
