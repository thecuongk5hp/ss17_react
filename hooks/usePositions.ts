import { useCallback, useEffect, useState } from "react";
import {
    createPosition,
    deletePosition as deletePositionAPI,
    editPosition,
    getAllPosition,
    getDetailPosition
} from "../apis/position.api";
import { Position, PositionStatus } from "../types";

export const usePositions = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);

  const getPositions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAllPosition();
      // Giả sử API trả về dữ liệu trong format { data: [...] } hoặc trực tiếp là array
      const positionsData = response?.data || response || [];
      setPositions(positionsData);
    } catch (e) {
      console.error("Lỗi khi tải danh sách vị trí:", e);
      setPositions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getPositions();
  }, [getPositions]);

  const addPosition = async (position: Omit<Position, "id" | "createdAt">) => {
    try {
      const response = await createPosition(position);
      // Sau khi tạo thành công, refresh danh sách
      await getPositions();
      return response;
    } catch (error) {
      console.error("Lỗi khi tạo vị trí:", error);
      throw error;
    }
  };

  const updatePosition = async (updatedPosition: Position) => {
    try {
      const response = await editPosition(updatedPosition.id, updatedPosition);
      // Sau khi cập nhật thành công, refresh danh sách
      await getPositions();
      return response;
    } catch (error) {
      console.error("Lỗi khi cập nhật vị trí:", error);
      throw error;
    }
  };

  const deletePosition = async (id: number) => {
    try {
      const response = await deletePositionAPI(id);
      // Sau khi xóa thành công, refresh danh sách
      await getPositions();
      return response;
    } catch (error) {
      console.error("Lỗi khi xóa vị trí:", error);
      throw error;
    }
  };

  const getPositionById = async (id: number): Promise<Position | undefined> => {
    try {
      const response = await getDetailPosition(id);
      return response?.data || response;
    } catch (error) {
      console.error("Lỗi khi lấy chi tiết vị trí:", error);
      return undefined;
    }
  };

  const togglePositionStatus = async (id: number) => {
    try {
      const positionToUpdate = positions.find((p) => p.id === id);
      if (positionToUpdate) {
        const newStatus: PositionStatus =
          positionToUpdate.positionStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        const updatedPosition = {
          ...positionToUpdate,
          positionStatus: newStatus,
        };
        await updatePosition(updatedPosition);
      }
    } catch (error) {
      console.error("Lỗi khi thay đổi trạng thái vị trí:", error);
      throw error;
    }
  };

  return {
    positions,
    loading,
    addPosition,
    updatePosition,
    deletePosition,
    getPositionById,
    togglePositionStatus,
    refreshPositions: getPositions,
  };
};
