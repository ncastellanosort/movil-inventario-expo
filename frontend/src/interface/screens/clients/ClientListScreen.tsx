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
import { Client } from "../../../domain/entities/Client";

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, "ClientList"> };

export default function ClientListScreen({ navigation }: Props) {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { clientRepository } = useDeps();

  const load = useCallback(async () => {
    setError("");
    try {
      setClients(await clientRepository.list());
    } catch (e: any) {
      setError(e.message || "Failed to load clients");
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
        data={clients}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => navigation.navigate("EditClient", { client: item })}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.detail}>{item.email}</Text>
            <Text style={styles.detail}>{item.phone}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<EmptyState message="No clients yet" />}
      />
      <Button title="Add Client" onPress={() => navigation.navigate("CreateClient")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  item: { backgroundColor: colors.surface, padding: 16, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  name: { ...typography.subtitle, color: colors.textPrimary },
  detail: { ...typography.bodySmall, color: colors.textSecondary },
  error: { color: colors.danger, textAlign: "center", marginBottom: 12, ...typography.bodySmall },
});
