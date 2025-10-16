import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text } from "react-native";
import { editPosition, getDetailPosition } from "../../../apis/position.api";
import PositionForm from "../../../components/PositionForm";

export default function EditPositionScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const positionId = Number(id);
  const queryClient = useQueryClient();

  // Query để lấy chi tiết position
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['positionDetail', positionId],
    queryFn: () => getDetailPosition(positionId),
    enabled: !!positionId,
  });

  // Xử lý response data - có thể là data.data hoặc data trực tiếp
  const position = data?.data || data;

  // Mutation để cập nhật position
  const updatePositionMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => editPosition(id, data),
    onSuccess: (data) => {
      console.log("Update position success:", data);
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      queryClient.invalidateQueries({ queryKey: ['positionDetail', positionId] });
      Alert.alert("Thành công", "Vị trí đã được cập nhật!");
      if (router.canGoBack()) {
        router.back();
      }
    },
    onError: (error: any) => {
      console.error("Lỗi khi cập nhật vị trí:", error);
      Alert.alert("Lỗi", `Không thể cập nhật vị trí: ${error?.message || "Vui lòng thử lại."}`);
    },
  });

  const handleUpdatePosition = async (data: any) => {
    if (position) {
      // Giữ lại id và createdAt không đổi
      updatePositionMutation.mutate({
        id: positionId,
        data: { ...position, ...data }
      });
    }
  };

  if (isLoading) return <ActivityIndicator size="large" />;
  if (isError) {
    return <Text style={styles.errorText}>Lỗi khi tải dữ liệu: {error?.message}</Text>;
  }
  if (!position) {
    return <Text style={styles.errorText}>Không tìm thấy vị trí.</Text>;
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <PositionForm
        onSubmit={handleUpdatePosition}
        initialValues={{
          positionName: position.positionName,
          description: position.description,
          positionStatus: position.positionStatus,
        }}
        submitButtonText={updatePositionMutation.isPending ? "Đang cập nhật..." : "Cập nhật"}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  errorText: { textAlign: "center", marginTop: 50, fontSize: 18, color: "red" },
});
