export type ServiceType = "planned" | "unplanned" | "emergency";

export interface ServiceLog {
  id: string; // UUID
  providerId: string;
  serviceOrder: string;
  carId: string;
  odometer: number; // mi
  engineHours: number; // hours
  startDate: string; // ISO yyyy-MM-dd
  endDate: string; // ISO yyyy-MM-dd
  type: ServiceType;
  serviceDescription: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface Draft
  extends Omit<ServiceLog, "id" | "createdAt" | "updatedAt"> {
  id: string; // draft id (UUID)
  savedAt?: string; // ISO, метка автосохранения
  isSaving?: boolean;
  isSaved?: boolean; // для индикации ✓
}
