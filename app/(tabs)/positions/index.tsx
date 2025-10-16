// import { Ionicons } from "@expo/vector-icons";
// import { Stack, useFocusEffect, useRouter } from "expo-router";
// import React from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   FlatList,
//   StyleSheet,
//   Switch,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { usePositions } from "../../../hooks/usePositions";
// import { Position } from "../../../types";

// export default function PositionListScreen() {
//   const router = useRouter();
//   const {
//     positions,
//     loading,
//     deletePosition,
//     refreshPositions,
//     togglePositionStatus,
//   } = usePositions();

//   useFocusEffect(
//     React.useCallback(() => {
//       refreshPositions();
//     }, [])
//   );

//   const handleDeletePress = (id: number) => {
//     Alert.alert("Xóa vị trí", "Bạn có chắc chắn muốn xóa vị trí này?", [
//       { text: "Hủy", style: "cancel" },
//       { text: "Xóa", onPress: () => deletePosition(id), style: "destructive" },
//     ]);
//   };

//   const renderItem = ({ item }: { item: Position }) => {
//     const isActive = item.positionStatus === "ACTIVE";
//     return (
//       <TouchableOpacity
//         style={styles.itemContainer}
//         // onPress={() => router.push(`/positions/${item.id}`)}
//         onPress={() =>
//           router.push({
//             pathname: "/positions/[id]",
//             params: { id: item.id.toString() },
//           })
//         }
//       >
//         <View style={styles.itemInfo}>
//           <Text style={styles.itemName}>{item.positionName}</Text>
//           <Text
//             style={{
//               color: isActive ? "#2F855A" : "#C53030",
//               fontWeight: "bold",
//             }}
//           >
//             {isActive ? "Đang hoạt động" : "Không hoạt động"}
//           </Text>
//         </View>
//         <View style={styles.actions}>
//           <Switch
//             trackColor={{ false: "#767577", true: "#63B3ED" }}
//             thumbColor={isActive ? "#3182CE" : "#f4f3f4"}
//             onValueChange={() => togglePositionStatus(item.id)}
//             value={isActive}
//           />
//           <TouchableOpacity
//             style={{ marginLeft: 15 }}
//             onPress={() => handleDeletePress(item.id)}
//           >
//             <Ionicons name="trash-outline" size={24} color="#E53E3E" />
//           </TouchableOpacity>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   if (loading) {
//     return <ActivityIndicator size="large" style={{ flex: 1 }} />;
//   }

//   return (
//     <View style={styles.container}>
//       <Stack.Screen
//         options={{
//           headerRight: () => (
//             <TouchableOpacity onPress={() => router.push("/positions/add")}>
//               <Ionicons name="add-circle" size={32} color="#38A169" />
//             </TouchableOpacity>
//           ),
//         }}
//       />
//       <FlatList
//         data={positions}
//         renderItem={renderItem}
//         keyExtractor={(item) => item.id.toString()}
//         ListEmptyComponent={
//           <Text style={styles.emptyText}>Chưa có vị trí nào.</Text>
//         }
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f5f5f5" },
//   itemContainer: {
//     backgroundColor: "white",
//     padding: 15,
//     marginVertical: 8,
//     marginHorizontal: 16,
//     borderRadius: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     elevation: 2,
//   },
//   itemInfo: { flex: 1, marginRight: 10 },
//   itemName: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
//   actions: { flexDirection: "row", alignItems: "center" },
//   emptyText: { textAlign: "center", marginTop: 50, fontSize: 16 },
// });

import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { deletePosition as deletePositionAPI, editPosition, getAllPosition } from "../../../apis/position.api";
import { Position } from "../../../types";

export default function PositionListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Query để lấy danh sách positions
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['positions'],
    queryFn: getAllPosition,
  });

  // Debug: Log API response để xem format
  React.useEffect(() => {
    if (data) {
      console.log('API Response:', JSON.stringify(data, null, 2));
    }
  }, [data]);

  // Xử lý response data - có thể là data.data hoặc data trực tiếp
  const positions = data?.data || data || [];

  // Mutation để xóa position
  const deletePositionMutation = useMutation({
    mutationFn: deletePositionAPI,
    onSuccess: (data) => {
      console.log("Delete position success:", data);
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      Alert.alert("Thành công", "Vị trí đã được xóa!");
    },
    onError: (error: any) => {
      console.error("Lỗi khi xóa vị trí:", error);
      Alert.alert("Lỗi", `Không thể xóa vị trí: ${error?.message || "Vui lòng thử lại."}`);
    },
  });

  // Mutation để toggle status
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => editPosition(id, data),
    onSuccess: (data) => {
      console.log("Toggle status success:", data);
      queryClient.invalidateQueries({ queryKey: ['positions'] });
    },
    onError: (error: any) => {
      console.error("Lỗi khi thay đổi trạng thái:", error);
      Alert.alert("Lỗi", `Không thể thay đổi trạng thái: ${error?.message || "Vui lòng thử lại."}`);
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleDeletePress = (id: number) => {
    Alert.alert("Xóa vị trí", "Bạn có chắc chắn muốn xóa vị trí này?", [
      { text: "Hủy", style: "cancel" },
      { text: "Xóa", onPress: () => deletePositionMutation.mutate(id), style: "destructive" },
    ]);
  };

  const handleToggleStatus = (item: Position) => {
    const newStatus = item.positionStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    toggleStatusMutation.mutate({
      id: item.id,
      data: { ...item, positionStatus: newStatus }
    });
  };

  const renderItem = ({ item }: { item: Position }) => {
    const isActive = item.positionStatus === "ACTIVE";
    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => router.push(`/positions/${item.id}`)}
      >
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.positionName}</Text>
          <Text
            style={{
              color: isActive ? "#2F855A" : "#C53030",
              fontWeight: "bold",
            }}
          >
            {isActive ? "Đang hoạt động" : "Không hoạt động"}
          </Text>
        </View>
        <View style={styles.actions}>
          <Switch
            trackColor={{ false: "#767577", true: "#63B3ED" }}
            thumbColor={isActive ? "#3182CE" : "#f4f3f4"}
            onValueChange={() => handleToggleStatus(item)}
            value={isActive}
            disabled={toggleStatusMutation.isPending}
          />
          {/* --- NÚT CHỈNH SỬA ĐÃ ĐƯỢC THÊM VÀO ĐÂY --- */}
          <TouchableOpacity
            style={{ marginLeft: 15 }}
            onPress={() =>
              router.push({
                pathname: "/positions/edit",
                params: { id: item.id },
              })
            }
          >
            <Ionicons name="pencil-outline" size={24} color="#007AFF" />
          </TouchableOpacity>
          {/* ------------------------------------------- */}
          <TouchableOpacity
            style={{ marginLeft: 15 }}
            onPress={() => handleDeletePress(item.id)}
            disabled={deletePositionMutation.isPending}
          >
            <Ionicons 
              name="trash-outline" 
              size={24} 
              color={deletePositionMutation.isPending ? "#ccc" : "#E53E3E"} 
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <TouchableOpacity onPress={() => router.push("/positions/add")}>
              <Ionicons name="add-circle" size={32} color="#38A169" />
            </TouchableOpacity>
          ),
        }}
      />
      <FlatList
        data={positions}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Chưa có vị trí nào.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  itemContainer: {
    backgroundColor: "white",
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  itemInfo: { flex: 1, marginRight: 10 },
  itemName: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  actions: { flexDirection: "row", alignItems: "center" },
  emptyText: { textAlign: "center", marginTop: 50, fontSize: 16 },
});
