import { AuditLogEntry, UserRole } from '../types';

export function makeAuditEntry(
  seq: number,
  actor_id: string,
  actor_role: UserRole | 'system_ingest',
  action: string,
  target: string,
  detail: string
): AuditLogEntry {
  return {
    log_id: `AUD-${9006 + seq}`,
    actor_id,
    actor_role,
    action,
    target,
    detail,
    timestamp: new Date().toISOString(),
  };
}
