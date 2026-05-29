import React, { useState } from "react";
import { View, StyleSheet, Text } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useDeps } from "../../hooks/AppContext";
import { colors } from "../../../theme/colors";

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "EditClient">;
  route: RouteProp<RootStackParamList, "EditClient">;
};

export default function EditClientScreen({ navigation, route }: Props) {
  const { client } = route.params;
  const [name, setName] = useState(client.name);
  const [email, setEmail] = useState(client.email ?? "");
  const [phone, setPhone] = useState(client.phone ?? "");
  const [address, setAddress] = useState(client.address ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { clientRepository } = useDeps();

  const handleUpdate = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await clientRepository.update(client.id, { name, email, phone, address });
      navigation.goBack();
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || "Failed to update client");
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
      <Button title={loading ? "Saving..." : "Update Client"} onPress={handleUpdate} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bg },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, fontSize: 14 },
});
