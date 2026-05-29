import React, { useState } from "react";
import { View, StyleSheet, Text } from "react-native";
import { colors } from "../../../theme/colors";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useDeps } from "../../hooks/AppContext";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "CreateClient"> };

export default function CreateClientScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { clientRepository } = useDeps();

  const handleCreate = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await clientRepository.create({ name, email, phone, address });
      navigation.goBack();
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || "Failed to create client");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Input label="Name" value={name} onChangeText={setName} placeholder="Client name" />
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="email@example.com" />
      <Input label="Phone" value={phone} onChangeText={setPhone} placeholder="+1234567890" />
      <Input label="Address" value={address} onChangeText={setAddress} placeholder="Address" multiline />
      <Button title={loading ? "Saving..." : "Save Client"} onPress={handleCreate} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bg },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, fontSize: 14 },
});
