import React from "react";
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/AppNavigator";
import Card from "../../components/Card";
import Button from "../../components/Button";
import LoadingSpinner from "../../components/LoadingSpinner";
import RevenueLineChart from "../../components/charts/RevenueLineChart";
import TopProductsBarChart from "../../components/charts/TopProductsBarChart";
import { useAuth } from "../../hooks/useAuth";
import { useDashboard } from "../../hooks/useDashboard";
import { colors } from "../../../theme/colors";
import { typography } from "../../../theme/typography";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "Dashboard"> };

const PERIODS: { key: string; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
];

export default function DashboardScreen({ navigation }: Props) {
  const { logout } = useAuth();
  const { summary, topProducts, revenue, loading, errors, period, setPeriod, refresh } = useDashboard();
  const [logoutLoading, setLogoutLoading] = React.useState(false);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await logout();
    } catch {
      // proceed to Login even if SecureStore fails
    } finally {
      setLogoutLoading(false);
      navigation.replace("Login");
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  const fmtRevenue = (v: number | undefined) =>
    v != null ? `$${v.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` : "$0";

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
    >
      {/* Period Selector */}
      <View style={styles.periodRow}>
        {PERIODS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodBtn, period === p.key && styles.periodBtnActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[styles.periodText, period === p.key && styles.periodTextActive]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary Cards */}
      <View style={styles.section}>
        <View style={styles.grid}>
          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>Revenue</Text>
            <Text style={[styles.cardValue, { color: "#059669" }]}>{fmtRevenue(summary?.total_revenue)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>Invoices</Text>
            <Text style={[styles.cardValue, { color: "#2563eb" }]}>{summary?.total_invoices ?? 0}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>Pending</Text>
            <Text style={[styles.cardValue, { color: "#d97706" }]}>{summary?.pending_invoices ?? 0}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>Clients</Text>
            <Text style={[styles.cardValue, { color: "#7c3aed" }]}>{summary?.total_clients ?? 0}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>Products</Text>
            <Text style={[styles.cardValue, { color: "#059669" }]}>{summary?.total_products ?? 0}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.cardLabel}>Period</Text>
            <Text style={[styles.cardValue, { color: "#6b7280", fontSize: 13 }]}>
              {summary?.period?.start?.slice(0, 10) ?? "—"} →{"\n"}{summary?.period?.end?.slice(0, 10) ?? "—"}
            </Text>
          </View>
        </View>
        {errors.summary ? <Text style={styles.sectionError}>{errors.summary}</Text> : null}
      </View>

      {/* Top Products Chart */}
      <View style={styles.section}>
        <Card title="Top Products">
          <TopProductsBarChart data={topProducts} />
        </Card>
        {errors.topProducts ? <Text style={styles.sectionError}>{errors.topProducts}</Text> : null}
      </View>

      {/* Revenue Over Time Chart */}
      <View style={styles.section}>
        <Card title="Revenue Over Time">
          <RevenueLineChart data={revenue} />
        </Card>
        {errors.revenue ? <Text style={styles.sectionError}>{errors.revenue}</Text> : null}
      </View>

      {/* Navigation */}
      <View style={styles.navSection}>
        <Button title="Clients" onPress={() => navigation.navigate("ClientList")} />
        <Button title="Products" onPress={() => navigation.navigate("ProductList")} />
        <Button title="Invoices" onPress={() => navigation.navigate("InvoiceList")} />
      </View>

      {/* Logout */}
      <View style={styles.logoutSection}>
        <Button
          title={logoutLoading ? "Signing out..." : "Logout"}
          onPress={handleLogout}
          variant="danger"
          disabled={logoutLoading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  section: { marginHorizontal: 16, marginTop: 12 },
  navSection: { marginHorizontal: 16, marginTop: 20 },
  logoutSection: { marginHorizontal: 16, marginTop: 8, marginBottom: 32 },

  periodRow: {
    flexDirection: "row", justifyContent: "space-evenly", marginTop: 12,
    marginHorizontal: 16, backgroundColor: colors.surface, borderRadius: 14, padding: 6,
    borderWidth: 1, borderColor: colors.border,
  },
  periodBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
  periodBtnActive: { backgroundColor: colors.accent },
  periodText: { ...typography.bodySmall, fontWeight: "600", color: colors.textSecondary },
  periodTextActive: { color: colors.textInverse },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  summaryCard: {
    width: "48%", backgroundColor: colors.surface, borderRadius: 14, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: colors.border,
  },
  cardLabel: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
  cardValue: { ...typography.metric },

  sectionError: { color: colors.warning, ...typography.caption, marginTop: 4, marginLeft: 4, textTransform: "none" },
});
