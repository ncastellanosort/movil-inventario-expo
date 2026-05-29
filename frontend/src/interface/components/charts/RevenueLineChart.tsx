import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { RevenuePoint } from "../../../domain/repositories/IDashboardRepository";
import { colors } from "../../../theme/colors";

interface Props {
  data: RevenuePoint[];
}

const screenWidth = Dimensions.get("window").width;

function formatAmount(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

function formatLabel(date: string): string {
  if (date.length === 10) return date.slice(5);
  if (date.length === 7) return date;
  return date;
}

export default function RevenueLineChart({ data }: Props) {
  if (data.length === 0) {
    return <Text style={styles.empty}>No revenue data yet</Text>;
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const chartData = data.map((point, i) => ({
    value: point.revenue,
    label: data.length <= 15 ? formatLabel(point.date) : (i % Math.ceil(data.length / 8) === 0 ? formatLabel(point.date) : ""),
    dataPointText: data.length <= 10 ? formatAmount(point.revenue) : "",
  }));

  return (
    <View style={styles.container}>
      <LineChart
        data={chartData}
        height={180}
        width={screenWidth - 80}
        color={colors.info}
        thickness={2}
        startFillColor={colors.chartFill}
        endFillColor={colors.chartFillEnd}
        startOpacity={0.9}
        endOpacity={0.2}
        initialSpacing={10}
        spacing={Math.max((screenWidth - 120) / Math.max(data.length - 1, 1), 20)}
        noOfSections={4}
        maxValue={maxRevenue * 1.1}
        yAxisColor={colors.border}
        xAxisColor={colors.border}
        yAxisTextStyle={styles.axisLabel}
        xAxisLabelTextStyle={styles.axisLabel}
        yAxisLabelWidth={50}
        formatYLabel={(v: string) => formatAmount(Number(v))}
        hideDataPoints={data.length > 15}
        scrollToEnd
        isAnimated
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingTop: 8 },
  empty: { textAlign: "center", color: colors.textMuted, paddingVertical: 32 },
  axisLabel: { fontSize: 10, color: colors.textMuted },
});
