import { z } from "zod";

export const serviceLogSchema = z.object({
  providerId: z.string().min(1, "Required"),
  serviceOrder: z.string().min(1, "Required"),
  carId: z.string().min(1, "Required"),
  odometer: z.coerce.number().nonnegative(),
  engineHours: z.coerce.number().nonnegative(),
  startDate: z.string().min(1), // yyyy-MM-dd
  endDate: z.string().min(1),
  type: z.enum(["planned", "unplanned", "emergency"]),
  serviceDescription: z.string().min(1, "Required"),
});
export type ServiceLogInput = z.infer<typeof serviceLogSchema>;
