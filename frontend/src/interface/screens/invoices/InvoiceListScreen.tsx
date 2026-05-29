import React, { useCallback, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Button from "../../components/Button";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { useDeps } from "../../hooks/AppContext";
import { Invoice } from "../../../domain/entities/Invoice";
import { colors } from "../../../theme/colors";
import { typography } from "../../../theme/typography";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "InvoiceList"> };

const STATUS_COLORS: Record<string, string> = {
  paid: colors.statusPaid,
  cancelled: colors.statusCancelled,
  pending: colors.statusPending,
};

export default function InvoiceListScreen({ navigation }: Props) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { invoiceRepository } = useDeps();

  const load = useCallback(async () => {
    setError("");
    try {
      setInvoices(await invoiceRepository.list());
    } catch (e: any) {
      setError(e.message || "Failed to load invoices");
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
        data={invoices}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => navigation.navigate("InvoiceDetail", { invoiceId: item.id })}
          >
            <View style={styles.header}>
              <Text style={styles.client}>{item.client_name}</Text>
              <Text style={[styles.status, { color: STATUS_COLORS[item.status] || "#6b7280" }]}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.total}>${item.total?.toFixed(2)}</Text>
            <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<EmptyState message="No invoices yet" />}
      />
      <Button title="Create Invoice" onPress={() => navigation.navigate("CreateInvoice")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  item: { backgroundColor: colors.surface, padding: 16, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  client: { ...typography.subtitle, color: colors.textPrimary },
  status: { fontWeight: "600", textTransform: "uppercase", fontSize: 12 },
  total: { fontSize: 18, fontWeight: "700", color: colors.info },
  date: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, ...typography.bodySmall },
});
