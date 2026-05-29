import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Card from "../../components/Card";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { useDeps } from "../../hooks/AppContext";
import { Invoice } from "../../../domain/entities/Invoice";
import { colors } from "../../../theme/colors";
import { typography } from "../../../theme/typography";

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "InvoiceDetail">;
  route: RouteProp<RootStackParamList, "InvoiceDetail">;
};

const STATUS_COLORS: Record<string, string> = {
  paid: colors.statusPaid,
  cancelled: colors.statusCancelled,
  pending: colors.statusPending,
};

export default function InvoiceDetailScreen({ route }: Props) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { invoiceRepository } = useDeps();

  useEffect(() => {
    invoiceRepository
      .getById(route.params.invoiceId)
      .then(setInvoice)
      .catch((e) => setError(e.message || "Failed to load invoice"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <EmptyState message={error} />;
  if (!invoice) return <EmptyState message="Invoice not found" />;

  const clientName = invoice.client?.name || invoice.client_name;

  return (
    <ScrollView style={styles.container}>
      <Card title="Client">
        <Text style={styles.name}>{clientName}</Text>
        {invoice.client?.email ? <Text style={styles.detail}>{invoice.client.email}</Text> : null}
      </Card>

      <Card title="Summary">
        <Text style={styles.total}>${invoice.total?.toFixed(2)}</Text>
        <Text style={[styles.status, { color: STATUS_COLORS[invoice.status] || "#6b7280" }]}>
          {invoice.status.toUpperCase()}
        </Text>
        <Text style={styles.detail}>{new Date(invoice.created_at).toLocaleString()}</Text>
      </Card>

      <Card title="Items">
        {invoice.items.map((item, i) => (
          <View key={i} style={styles.item}>
            <Text style={styles.itemName}>{item.product_name}</Text>
            <Text style={styles.detail}>
              Qty: {item.quantity} x ${item.unit_price?.toFixed(2)}
            </Text>
            <Text style={styles.subtotal}>${item.subtotal?.toFixed(2)}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  name: { ...typography.sectionTitle, color: colors.textPrimary },
  detail: { ...typography.bodySmall, color: colors.textSecondary },
  total: { ...typography.title, color: colors.info },
  status: { fontWeight: "600", marginTop: 4 },
  item: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 10 },
  itemName: { ...typography.subtitle, color: colors.textPrimary },
  subtotal: { fontWeight: "600", color: colors.success, marginTop: 2 },
});
