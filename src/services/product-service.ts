import api from "./api";
import type {
  Product,
  CreateProductData,
  UpdateProductData,
} from "@/types/product";

export async function getProducts(search?: string): Promise<Product[]> {
  const response = await api.get<Product[]>("/products", {
    params: search?.trim() ? { search: search.trim() } : {},
  });

  return response.data;
}

export async function getProductById(id: string): Promise<Product> {
  const response = await api.get<Product>(`/products/${id}`);

  return response.data;
}

export async function createProduct(
  data: CreateProductData,
): Promise<Product> {
  const response = await api.post<Product>("/products", data);

  return response.data;
}

export async function updateProduct(
  id: string,
  data: UpdateProductData,
): Promise<Product> {
  const response = await api.put<Product>(`/products/${id}`, data);

  return response.data;
}

export async function deleteProduct(
  id: string,
): Promise<{ message: string }> {
  const response = await api.delete<{ message: string }>(
    `/products/${id}`,
  );

  return response.data;
}
