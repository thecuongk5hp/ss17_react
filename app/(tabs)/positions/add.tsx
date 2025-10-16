import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { createPosition } from "../../../apis/position.api";
import PositionForm from "../../../components/PositionForm";
import { Position } from "../../../types";

export default function AddPositionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const createPositionMutation = useMutation({
    mutationFn: createPosition,
    onSuccess: (data) => {
      console.log("Create position success:", data);
      // Invalidate và refetch danh sách positions
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      Alert.alert("Thành công", "Vị trí đã được thêm thành công!");
      if (router.canGoBack()) {
        router.back();
      }
    },
    onError: (error: any) => {
      console.error("Lỗi khi tạo vị trí:", error);
      Alert.alert("Lỗi", `Không thể thêm vị trí: ${error?.message || "Vui lòng thử lại."}`);
    },
  });

  const handleAddPosition = async (
    data: Omit<Position, "id" | "createdAt">
  ) => {
    createPositionMutation.mutate(data);
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <PositionForm
        onSubmit={handleAddPosition}
        submitButtonText={createPositionMutation.isPending ? "Đang thêm..." : "Thêm vị trí"}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
});
