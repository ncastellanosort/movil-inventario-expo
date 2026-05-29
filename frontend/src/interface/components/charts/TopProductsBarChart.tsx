import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import { TopProduct } from "../../../domain/repositories/IDashboardRepository";
import { colors } from "../../../theme/colors";
import { fontSize } from "../../../theme/typography";

interface Props {
  data: TopProduct[];
}

const screenWidth = Dimensions.get("window").width;

function truncateName(name: string, maxLen: number = 14): string {
  return name.length > maxLen ? name.slice(0, maxLen) + "…" : name;
}

export default function TopProductsBarChart({ data }: Props) {
  if (data.length === 0) {
    return <Text style={styles.empty}>No product sales yet</Text>;
  }

  const maxValue = Math.max(...data.map((p) => p.total_quantity || p.total_revenue), 1);

  const chartData = data.map((p, i) => ({
    value: p.total_quantity || p.total_revenue,
    label: truncateName(p.product_name, 12),
    frontColor: colors.chart[i % colors.chart.length],
    topLabelComponent: () => (
      <Text style={styles.barValue}>
        ${p.total_revenue?.toFixed(0) || "0"}
      </Text>
    ),
  }));

  return (
    <View style={styles.container}>
      <BarChart
        data={chartData}
        barWidth={28}
        spacing={16}
        roundedTop
        roundedBottom
        hideRules
        xAxisColor={colors.border}
        yAxisColor={colors.border}
        yAxisTextStyle={styles.axisLabel}
        xAxisLabelTextStyle={styles.axisLabel}
        height={180}
        width={screenWidth - 80}
        initialSpacing={10}
        noOfSections={4}
        maxValue={maxValue * 1.2}
        yAxisLabelWidth={40}
        isAnimated
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingTop: 8 },
  empty: { textAlign: "center", color: colors.textMuted, paddingVertical: 32 },
  axisLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  barValue: { fontSize: 9, color: colors.textSecondary, marginBottom: 2 },
});
