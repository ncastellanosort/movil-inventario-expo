import React, { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from "react-native";
import { colors } from "../../../theme/colors";
import { typography } from "../../../theme/typography";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { useDeps } from "../../hooks/AppContext";
import { Product } from "../../../domain/entities/Product";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "ProductList"> };

export default function ProductListScreen({ navigation }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { productRepository } = useDeps();

  const load = useCallback(async () => {
    setError("");
    try {
      setProducts(await productRepository.list());
    } catch (e: any) {
      setError(e.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => navigation.navigate("EditProduct", { product: item })}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.detail}>{item.description}</Text>
            <View style={styles.row}>
              <Text style={styles.price}>${item.price?.toFixed(2)}</Text>
              <Text style={styles.stock}>Stock: {item.stock}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<EmptyState message="No products yet" />}
      />
      <Button title="Add Product" onPress={() => navigation.navigate("CreateProduct")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  item: { backgroundColor: colors.surface, padding: 16, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  name: { ...typography.subtitle, color: colors.textPrimary },
  detail: { ...typography.bodySmall, color: colors.textSecondary },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  price: { fontSize: 16, fontWeight: "700", color: colors.success },
  stock: { ...typography.bodySmall, color: colors.textSecondary },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, ...typography.bodySmall },
});
