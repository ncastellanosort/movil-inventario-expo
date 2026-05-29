import React, { useState } from "react";
import { View, StyleSheet, Text } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useDeps } from "../../hooks/AppContext";
import { colors } from "../../../theme/colors";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "CreateProduct"> };

export default function CreateProductScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { productRepository } = useDeps();

  const handleCreate = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await productRepository.create({
        name,
        description,
        price: parseFloat(price) || 0,
        stock: parseInt(stock) || 0,
      });
      navigation.goBack();
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Input label="Name" value={name} onChangeText={setName} placeholder="Product name" />
      <Input label="Description" value={description} onChangeText={setDescription} placeholder="Description" multiline />
      <Input label="Price" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="0.00" />
      <Input label="Stock" value={stock} onChangeText={setStock} keyboardType="numeric" placeholder="0" />
      <Button title={loading ? "Saving..." : "Save Product"} onPress={handleCreate} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bg },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, fontSize: 14 },
});
