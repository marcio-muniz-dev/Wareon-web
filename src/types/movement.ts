export type MovementType = "ENTRY" | "EXIT" | "ADDRESS_CHANGE";

export interface Movement {
  _id: string;
  productId: string;
  sku: string;
  type: MovementType;

  quantity?: number;
  previousQuantity?: number;
  newQuantity?: number;

  address?: string;
  previousAddress?: string;
  newAddress?: string;

  createdAt: string;
  updatedAt: string;
}