import axiosInstance from "../utils/axiosInstance";

export const getAllPosition = async () => {
  try {
    const response = await axiosInstance.get("positions");
    return response.data;
  } catch (error) {
    console.error("Error fetching positions:", error);
    throw error;
  }
};
export const getDetailPosition = async (id: number) => {
  try {
    const response = await axiosInstance.get(`positions/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching positions:", error);
    throw error;
  }
}
export const createPosition = async (data: any) => {
  try {
    console.log("Creating position with data:", data);
    const response = await axiosInstance.post("positions", data);
    console.log("Create position response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error creating position:", error);
    throw error;
  }
};

export const editPosition = async (id: string | number, data: any) => {
  try {
    console.log("Editing position with id:", id, "data:", data);
    const response = await axiosInstance.put(`positions/${id}`, data);
    console.log("Edit position response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error editing position:", error);
    throw error;
  }
};

export const deletePosition = async (id: string | number) => {
  try {
    console.log("Deleting position with id:", id);
    const response = await axiosInstance.delete(`positions/${id}`);
    console.log("Delete position response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error deleting position:", error);
    throw error;
  }
};
