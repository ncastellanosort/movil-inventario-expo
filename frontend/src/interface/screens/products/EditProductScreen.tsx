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
  navigation: NativeStackNavigationProp<RootStackParamList, "EditProduct">;
  route: RouteProp<RootStackParamList, "EditProduct">;
};

export default function EditProductScreen({ navigation, route }: Props) {
  const { product } = route.params;
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description ?? "");
  const [price, setPrice] = useState(String(product.price ?? ""));
  const [stock, setStock] = useState(String(product.stock ?? ""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { productRepository } = useDeps();

  const handleUpdate = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await productRepository.update(product.id, {
        name,
        description,
        price: parseFloat(price) || 0,
        stock: parseInt(stock) || 0,
      });
      navigation.goBack();
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || "Failed to update product");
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
      <Button title={loading ? "Saving..." : "Update Product"} onPress={handleUpdate} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: colors.bg },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, fontSize: 14 },
});
