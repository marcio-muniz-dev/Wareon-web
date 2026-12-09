export interface Product {
  _id: string;
  sku: string;
  address: string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export type CreateProductData = Pick<
  Product,
  "sku" | "address" | "quantity"
>;

export type UpdateProductData = Partial<CreateProductData>;
