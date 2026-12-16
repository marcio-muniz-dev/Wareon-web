import api from "./api";
import type { Movement, MovementType } from "@/types/movement";

interface GetMovementsParams {
  startDate: Date;
  endDate: Date;
  type?: MovementType;
}

export async function getMovements({
  startDate,
  endDate,
  type,
}: GetMovementsParams): Promise<Movement[]> {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const response = await api.get<Movement[]>("/movements", {
    params: {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      ...(type ? { type } : {}),
    },
  });

  return response.data;
}