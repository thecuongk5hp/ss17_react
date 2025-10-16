import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { getDetailPosition } from "../../../apis/position.api";

export default function PositionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const positionId = Number(id);
  
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['positionDetail', positionId],
    queryFn: () => getDetailPosition(positionId),
    enabled: !!positionId, // Chỉ chạy query khi có positionId
  });

  // Debug: Log API response để xem format
  React.useEffect(() => {
    if (data) {
      console.log('Position Detail API Response:', JSON.stringify(data, null, 2));
    }
  }, [data]);

  if (isLoading) return <ActivityIndicator size="large" />;
  
  if (isError) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          Lỗi khi tải dữ liệu: {error?.message || "Không thể tải thông tin vị trí"}
        </Text>
      </View>
    );
  }
  
  if (!data) {
    return <Text style={styles.errorText}>Không tìm thấy vị trí.</Text>;
  }

  // Xử lý response data - có thể là data.data hoặc data trực tiếp
  const positionData = data?.data || data;
  const isActive = positionData?.positionStatus === "ACTIVE";

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Tên vị trí</Text>
        <Text style={styles.valueName}>{positionData?.positionName}</Text>

        <Text style={styles.label}>Mô tả</Text>
        <Text style={styles.valueDescription}>{positionData?.description}</Text>

        <Text style={styles.label}>Trạng thái</Text>
        <Text
          style={[
            styles.valueStatus,
            { color: isActive ? "#2F855A" : "#C53030" },
          ]}
        >
          {isActive ? "Đang hoạt động" : "Không hoạt động"}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", padding: 20 },
  card: {
    backgroundColor: "white",
    padding: 25,
    borderRadius: 15,
    elevation: 3,
  },
  label: { fontSize: 16, color: "gray", marginTop: 20 },
  valueName: { fontSize: 28, fontWeight: "bold", color: "#2D3748" },
  valueDescription: { fontSize: 16, color: "#4A5568", lineHeight: 24 },
  valueStatus: { fontSize: 20, fontWeight: "bold" },
  valueDate: { fontSize: 16, fontStyle: "italic", color: "#718096" },
  errorText: { textAlign: "center", marginTop: 50, fontSize: 18, color: "red" },
});
