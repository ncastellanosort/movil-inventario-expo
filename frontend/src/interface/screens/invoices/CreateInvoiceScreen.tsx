import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useDeps } from "../../hooks/AppContext";
import { Client } from "../../../domain/entities/Client";
import { Product } from "../../../domain/entities/Product";
import { colors } from "../../../theme/colors";
import { typography } from "../../../theme/typography";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "CreateInvoice"> };

export default function CreateInvoiceScreen({ navigation }: Props) {
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [items, setItems] = useState<{ product_id: string; quantity: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { clientRepository, productRepository, invoiceRepository } = useDeps();

  useEffect(() => {
    Promise.all([clientRepository.list(), productRepository.list()])
      .then(([c, p]) => {
        setClients(c);
        setProducts(p);
      })
      .catch((e) => setError(e.message || "Failed to load data"))
      .finally(() => setLoading(false));
  }, []);

  const toggleProduct = (productId: string) => {
    const existing = items.find((i) => i.product_id === productId);
    if (existing) {
      setItems(items.filter((i) => i.product_id !== productId));
    } else {
      setItems([...items, { product_id: productId, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, qty: number) => {
    setItems(items.map((i) => (i.product_id === productId ? { ...i, quantity: Math.max(1, qty) } : i)));
  };

  const handleCreate = async () => {
    if (!selectedClient) {
      setError("Please select a client");
      return;
    }
    if (items.length === 0) {
      setError("Add at least one product");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await invoiceRepository.create(selectedClient, items);
      navigation.goBack();
    } catch (e: any) {
      setError(e.response?.data?.detail || e.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <ScrollView style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.section}>Select Client</Text>
      {clients.map((c) => (
        <Button
          key={c.id}
          title={c.name}
          onPress={() => setSelectedClient(c.id)}
          variant={selectedClient === c.id ? "primary" : "secondary"}
        />
      ))}

      <Text style={styles.section}>Select Products</Text>
      {products.map((p) => {
        const item = items.find((i) => i.product_id === p.id);
        return (
          <View key={p.id} style={styles.productRow}>
            <Button
              title={`${p.name} - $${p.price}${item ? " ✓" : ""}`}
              onPress={() => toggleProduct(p.id)}
              variant={item ? "primary" : "secondary"}
            />
            {item && (
              <View style={styles.qtyRow}>
                <Button title="-" onPress={() => updateQuantity(p.id, item.quantity - 1)} variant="secondary" />
                <Text style={styles.qty}>{item.quantity}</Text>
                <Button title="+" onPress={() => updateQuantity(p.id, item.quantity + 1)} variant="secondary" />
              </View>
            )}
          </View>
        );
      })}

      <Button title={saving ? "Saving..." : "Create Invoice"} onPress={handleCreate} disabled={saving} />
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  section: { ...typography.sectionTitle, color: colors.textPrimary, marginTop: 16, marginBottom: 8 },
  productRow: { marginBottom: 8 },
  qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  qty: { ...typography.subtitle, color: colors.textPrimary, marginHorizontal: 14 },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, ...typography.bodySmall },
});
