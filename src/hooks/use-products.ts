
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/product-service";

import type {
  Product,
  CreateProductData,
  UpdateProductData,
} from "@/types/product";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async (search?: string) => {
    try {
      setLoading(true);
      setError(null);

      const data = await getProducts(search);

      setProducts(data);
    } catch {
      setError("Não foi possível carregar os produtos.");
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  let isActive = true;

  getProducts()
    .then((data) => {
      if (isActive) {
        setProducts(data);
      }
    })
    .catch(() => {
      if (isActive) {
        setError("Não foi possível carregar os produtos.");
      }
    })
    .finally(() => {
      if (isActive) {
        setLoading(false);
      }
    });

  return () => {
    isActive = false;
  };
}, []);

  const addProduct = async (data: CreateProductData) => {
    try {
      setError(null);

      const product = await createProduct(data);

      await fetchProducts();

      return product;
    } catch {
      setError("Não foi possível cadastrar o produto.");
      throw new Error("Falha ao cadastrar produto.");
    }
  };

  const editProduct = async (
    id: string,
    data: UpdateProductData,
  ) => {
    try {
      setError(null);

      const product = await updateProduct(id, data);

      await fetchProducts();

      return product;
    } catch {
      setError("Não foi possível atualizar o produto.");
      throw new Error("Falha ao atualizar produto.");
    }
  };

  const removeProduct = async (id: string) => {
    try {
      setError(null);

      await deleteProduct(id);

      await fetchProducts();
    } catch {
      setError("Não foi possível excluir o produto.");
      throw new Error("Falha ao excluir produto.");
    }
  };

  const searchProducts = async (search: string) => {
    await fetchProducts(search);
  };

  return {
    products,
    loading,
    error,
    fetchProducts,
    searchProducts,
    addProduct,
    editProduct,
    removeProduct,
  };
}

