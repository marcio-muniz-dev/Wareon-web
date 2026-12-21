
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
  const [searchResults, setSearchResults] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const loadProducts = useCallback(() => {
    return getProducts();
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await loadProducts();

      setProducts(data);
    } catch {
      setError("Não foi possível carregar os produtos.");
    } finally {
      setLoading(false);
    }
  }, [loadProducts]);

  useEffect(() => {
    let isActive = true;

    loadProducts()
      .then((data) => {
        if (isActive) {
          setProducts(data);
          setError(null);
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
  }, [loadProducts]);

  const searchProducts = async (search: string) => {
    try {
      setSearchLoading(true);
      setSearchError(null);

      const data = await getProducts(search);

      setSearchResults(data);

      return data;
    } catch {
      setSearchResults([]);
      setSearchError("Não foi possível realizar a pesquisa.");

      return [];
    } finally {
      setSearchLoading(false);
    }
  };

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

  return {
    products,
    searchResults,
    loading,
    searchLoading,
    error,
    searchError,
    fetchProducts,
    searchProducts,
    addProduct,
    editProduct,
    removeProduct,
  };
}
