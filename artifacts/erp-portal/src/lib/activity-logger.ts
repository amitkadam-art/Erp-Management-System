import { addActivityLog } from "./firestore";

interface LogPayload {
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  performedBy: string;
  performedByName?: string;
  role?: string;
}

export async function logActivity(payload: LogPayload): Promise<void> {
  try {
    await addActivityLog({
      ...payload,
      ipAddress: "N/A",
    });
  } catch {
    // Silently fail — don't block UI for logging errors
    console.warn("Activity log failed silently");
  }
}
