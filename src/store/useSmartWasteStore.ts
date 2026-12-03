import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createInitialSeedData } from '../data/seedData';
import { CATEGORY_MAP } from '../data/wasteMapping';
import { evaluateCapacityAlert, evaluateHandoverMismatch } from '../services/alertEngine';
import { ExportPeriod, TargetExternalSystem } from '../services/format6Exporter';
import { processTelemetryIngest } from '../services/ingestEngine';
import {
  AuditLogEntry,
  BufferedLoRaPacket,
  CitizenIssueType,
  CitizenReportStatus,
  D1OperationalStore,
  D2PersonalStore,
  D3MasterStore,
  DensityFactors,
  ScheduleStatus,
  ToastNotification,
  UserRole,
  WasteCategory,
} from '../types/smartWaste';

export interface LastIngestSummary {
  accepted: boolean;
  status: string;
  message: string;
  logId: string;
  volumeM3: number;
  frameCounter: number;
  timestamp: string;
}

interface SmartWasteState {
  d1: D1OperationalStore;
  d2: D2PersonalStore;
  d3: D3MasterStore;

  currentRole: UserRole;
  mfaVerifiedRoles: Record<UserRole, boolean>;
  cleanScreenshotMode: boolean;

  offlineMode: boolean;
  localBuffer: BufferedLoRaPacket[];
  bufferSeq: number;
  lastIngestResult: LastIngestSummary | null;
  toasts: ToastNotification[];

  // Navigation / Demo controls
  switchRole: (role: UserRole) => void;
  verifyMfa: (role: UserRole, otpCode: string) => boolean;
  toggleCleanScreenshotMode: () => void;
  pushToast: (toast: Omit<ToastNotification, 'id' | 'createdAt'>) => void;
  dismissToast: (id: string) => void;
  resetSeedData: () => void;

  // Proses 1.0 & Edge Buffer
  setOfflineMode: (offline: boolean) => void;
  sendTelemetryPacket: (params: {
    tps_id: string;
    vehicle_rfid: string;
    category: WasteCategory;
    weight_kg: number;
    forceReplayCounter?: number;
    simulateSpike?: boolean;
    customDeviceId?: string;
  }) => void;
  syncOfflineBuffer: () => void;

  // Proses 2.0 (PWA Petugas)
  recordRitHandover: (params: {
    tps_id: string;
    truck_rfid: string;
    category: WasteCategory;
    target_category_loaded: WasteCategory;
    expected_weight_kg: number;
    handover_weight_kg: number;
    mismatch_reason?: string;
  }) => { status: 'verified' | 'mismatch_flagged'; variancePct: number };
  updateScheduleStatus: (scheduleId: string, status: ScheduleStatus) => void;

  // Proses 3.0 (Alerts)
  acknowledgeAlert: (alertId: string, actorLabel?: string) => void;

  // Proses 4.0 (PWA Warga & RW — D1 Anonim + D2 Pribadi)
  submitCitizenReport: (params: {
    tps_id: string;
    rw_code: string;
    kelurahan: string;
    kecamatan: string;
    issue_type: CitizenIssueType;
    description: string;
    photo_name?: string;
  }) => string;
  updateCitizenReportStatus: (
    reportId: string,
    status: CitizenReportStatus,
    actorRole: UserRole
  ) => void;
  recordWasteDeposit: (params: {
    category: Exclude<WasteCategory, 'residu'>;
    weight_kg: number;
    bank_sampah_unit: string;
  }) => number;
  redeemPoints: (rewardTitle: string, pointsCost: number) => boolean;

  // Proses 5.0 & Admin D3 (Segregation of Duties: NO D1 edit!)
  updateTpsMasterConfig: (
    tpsId: string,
    updates: {
      warning_threshold_pct: number;
      critical_threshold_pct: number;
      pickup_sla_minutes: number;
      max_capacity_kg: number;
    }
  ) => void;
  updateDensityFactors: (factors: DensityFactors) => void;
  toggleRbacAccountActive: (accountId: string) => void;
  logFormat6Export: (
    format: 'csv' | 'json',
    period: ExportPeriod,
    targetSystem: TargetExternalSystem,
    rowCount: number
  ) => void;
}

function makeAuditEntry(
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

const initialSeed = createInitialSeedData();

export const useSmartWasteStore = create<SmartWasteState>()(
  persist(
    (set, get) => ({
      d1: initialSeed.d1,
      d2: initialSeed.d2,
      d3: initialSeed.d3,

      currentRole: 'pimpinan',
      mfaVerifiedRoles: {
        pimpinan: true,
        petugas: true,
        warga: true,
        admin: true,
      },
      cleanScreenshotMode: false,

      offlineMode: false,
      localBuffer: [],
      bufferSeq: 1,
      lastIngestResult: null,
      toasts: [],

      switchRole: (role) => {
        set({ currentRole: role });
      },

      verifyMfa: (role, otpCode) => {
        const cleaned = otpCode.replace(/\D/g, '');
        if (cleaned.length !== 6) return false;

        const state = get();
        const actorId = role === 'admin' ? 'ADM-01' : 'USR-PMP-01';
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          actorId,
          role,
          'MFA_OTP_VERIFIED',
          `PORTAL_${role.toUpperCase()}`,
          `Autentikasi 2 faktor (OTP 6-digit) berhasil diverifikasi untuk peran ${role.toUpperCase()}`
        );

        set({
          currentRole: role,
          mfaVerifiedRoles: { ...state.mfaVerifiedRoles, [role]: true },
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });
        return true;
      },

      toggleCleanScreenshotMode: () => {
        set((s) => ({ cleanScreenshotMode: !s.cleanScreenshotMode }));
      },

      pushToast: (toast) => {
        const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const entry: ToastNotification = {
          ...toast,
          id,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ toasts: [entry, ...s.toasts].slice(0, 4) }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 5500);
      },

      dismissToast: (id) => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      },

      resetSeedData: () => {
        const fresh = createInitialSeedData();
        set({
          d1: fresh.d1,
          d2: fresh.d2,
          d3: fresh.d3,
          offlineMode: false,
          localBuffer: [],
          bufferSeq: 1,
          lastIngestResult: null,
        });
        get().pushToast({
          title: 'Seed Data Direset',
          message: 'Dataset realistis 3 TPS Jakarta Pusat berhasil dikembalikan ke kondisi awal.',
          variant: 'info',
          channel: 'System',
        });
      },

      setOfflineMode: (offline) => {
        const state = get();
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'ADM-01',
          'admin',
          offline ? 'LORAWAN_LINK_DOWN_SIMULATED' : 'LORAWAN_LINK_RESTORED',
          'GW-RAK7289-JP01',
          offline
            ? 'Mode Offline aktif: paket penimbangan dialihkan ke Local Buffer ESP32-S3 (kapasitas >=24 jam)'
            : 'Jaringan LoRaWAN pulih: siap menyinkronkan antrean Local Buffer ke ChirpStack'
        );

        set({
          offlineMode: offline,
          d3: {
            ...state.d3,
            device_nodes: state.d3.device_nodes.map((n) => ({
              ...n,
              status: offline ? 'buffering' : 'online',
            })),
            gateway: {
              ...state.d3.gateway,
              backhaul_primary: offline ? 'Disconnected' : 'Connected (Ethernet/PoE)',
              backhaul_lte: offline ? 'Active Failover (LTE Cat 4)' : 'Standby (LTE Cat 4)',
            },
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: offline ? 'Simulasi Putus Jaringan Aktif' : 'Koneksi LoRaWAN Pulih',
          message: offline
            ? 'Node ESP32-S3 beralih ke mode Local Buffer (>=24 jam). Data timbangan disimpan di memori lokal.'
            : 'Gateway RAK7289V2 kembali Online.',
          variant: offline ? 'warning' : 'success',
          channel: 'LoRaWAN Ingest',
        });
      },

      sendTelemetryPacket: (params) => {
        const state = get();
        const tps = state.d3.master_tps.find((t) => t.tps_id === params.tps_id);
        const node = state.d3.device_nodes.find((n) => n.tps_id === params.tps_id);
        const deviceId = params.customDeviceId || node?.device_id || 'NODE-UNKNOWN';

        // Calculate next frame counter unless replay test is forced
        const maxBufferedCounter = state.localBuffer
          .filter((b) => b.device_id === deviceId)
          .reduce((max, b) => Math.max(max, b.frame_counter), node?.last_frame_counter || 1000);

        const nextFrameCounter =
          params.forceReplayCounter !== undefined
            ? params.forceReplayCounter
            : maxBufferedCounter + 1;

        const nowIso = new Date().toISOString();

        // If offline mode is active, store in ESP32-S3 Local Buffer (>= 24 hours resilience)
        if (state.offlineMode) {
          const packet: BufferedLoRaPacket = {
            packet_id: `BUF-${String(state.bufferSeq).padStart(3, '0')}`,
            tps_id: params.tps_id,
            device_id: deviceId,
            frame_counter: nextFrameCounter,
            vehicle_rfid: params.vehicle_rfid,
            category: params.category,
            weight_kg: Number(params.weight_kg.toFixed(1)),
            timestamp_device: nowIso,
          };

          set({
            localBuffer: [...state.localBuffer, packet],
            bufferSeq: state.bufferSeq + 1,
            lastIngestResult: {
              accepted: true,
              status: 'BUFFERED_LOCAL_24H',
              message: `Disimpan ke Local Buffer ESP32-S3 (${packet.packet_id}, frame #${nextFrameCounter}). Menunggu jaringan pulih.`,
              logId: packet.packet_id,
              volumeM3: 0,
              frameCounter: nextFrameCounter,
              timestamp: nowIso,
            },
          });

          get().pushToast({
            title: `Tersimpan di Local Buffer (${packet.packet_id})`,
            message: `${params.weight_kg.toFixed(1)} kg ${CATEGORY_MAP[params.category].label} masuk antrean flash ESP32-S3.`,
            variant: 'warning',
            channel: 'LoRaWAN Ingest',
          });
          return;
        }

        // Online: run Proses 1.0 Ingest Validation
        const seqIndex = state.d1.tps_weighing_logs.length + 1;
        const result = processTelemetryIngest(
          {
            tps_id: params.tps_id,
            device_id: deviceId,
            frame_counter: nextFrameCounter,
            vehicle_rfid: params.vehicle_rfid,
            category: params.category,
            weight_kg: params.weight_kg,
            timestamp_device: nowIso,
            was_buffered: false,
            simulate_spike: params.simulateSpike,
          },
          state.d3,
          seqIndex
        );

        if (!result.accepted) {
          const audit = makeAuditEntry(
            state.d3.audit_logs.length,
            'SYSTEM-INGEST',
            'system_ingest',
            `INGEST_${result.status.toUpperCase()}`,
            deviceId,
            `Paket frame #${nextFrameCounter} ditolak: ${result.reason}`
          );

          const anomalyAlert = {
            alert_id: `ALT-2026-${String(state.d1.alerts.length + 10).padStart(3, '0')}`,
            tps_id: params.tps_id,
            severity: 'warning' as const,
            type: 'ingest_anomaly' as const,
            title: `Anomali Ingest Sensor Ditolak (${result.status})`,
            message: `${tps?.name || params.tps_id}: ${result.reason}`,
            created_at: nowIso,
            acknowledged: false,
            wa_recipient: 'Admin Infrastruktur IoT (ADM-01)',
            wa_preview: `[SIPILAH SENSOR ANOMALI] Paket ${deviceId} frame #${nextFrameCounter} ditolak (${result.reason}).`,
          };

          set({
            d1: {
              ...state.d1,
              tps_weighing_logs: [result.logEntry, ...state.d1.tps_weighing_logs],
              alerts: [anomalyAlert, ...state.d1.alerts],
            },
            d3: {
              ...state.d3,
              audit_logs: [audit, ...state.d3.audit_logs],
            },
            lastIngestResult: {
              accepted: false,
              status: result.status.toUpperCase(),
              message: result.reason || 'Paket ditolak oleh mesin validasi Ingest 1.0',
              logId: result.logEntry.id,
              volumeM3: 0,
              frameCounter: nextFrameCounter,
              timestamp: nowIso,
            },
          });

          get().pushToast({
            title: `REJECTED: ${result.status.toUpperCase()}`,
            message: result.reason || 'Anomali telemetri terdeteksi & dicatat di Audit Log D3.',
            variant: 'error',
            channel: 'LoRaWAN Ingest',
          });
          return;
        }

        // Accepted! Update D1 weights, today's daily history, D3 node frame_counter, and run Proses 3.0 Alert check
        const prevWeights = state.d1.current_tps_weights[params.tps_id] || {
          organik: 0,
          anorganik: 0,
          b3: 0,
          residu: 0,
        };
        const updatedTpsWeights = {
          ...prevWeights,
          [params.category]: Number((prevWeights[params.category] + result.logEntry.weight_kg).toFixed(1)),
        };

        const allDates = state.d1.daily_history.map((h) => h.date).sort();
        const latestDate = allDates[allDates.length - 1] || '2026-12-03';
        const catField = `${params.category}_kg` as
          | 'organik_kg'
          | 'anorganik_kg'
          | 'b3_kg'
          | 'residu_kg';

        const updatedHistory = state.d1.daily_history.map((h) =>
          h.tps_id === params.tps_id && h.date === latestDate
            ? { ...h, [catField]: Number((h[catField] + result.logEntry.weight_kg).toFixed(1)) }
            : h
        );

        let newAlerts = state.d1.alerts;
        let newAudits = state.d3.audit_logs;

        if (tps) {
          const capAlert = evaluateCapacityAlert(
            tps,
            updatedTpsWeights,
            state.d1.alerts,
            state.d1.alerts.length + 10
          );
          if (capAlert) {
            newAlerts = [capAlert, ...newAlerts];
            newAudits = [
              makeAuditEntry(
                newAudits.length,
                'SYSTEM-INGEST',
                'system_ingest',
                'ALERT_CAPACITY_TRIGGERED',
                tps.tps_id,
                capAlert.message
              ),
              ...newAudits,
            ];
            get().pushToast({
              title: capAlert.title,
              message: capAlert.wa_preview || capAlert.message,
              variant: capAlert.severity === 'critical' ? 'error' : 'warning',
              channel: 'WhatsApp Push',
            });
          }
        }

        set({
          d1: {
            ...state.d1,
            tps_weighing_logs: [result.logEntry, ...state.d1.tps_weighing_logs],
            current_tps_weights: {
              ...state.d1.current_tps_weights,
              [params.tps_id]: updatedTpsWeights,
            },
            daily_history: updatedHistory,
            alerts: newAlerts,
          },
          d3: {
            ...state.d3,
            master_tps: state.d3.master_tps.map((t) =>
              t.tps_id === params.tps_id ? { ...t, last_weighed_at: nowIso } : t
            ),
            device_nodes: state.d3.device_nodes.map((n) =>
              n.device_id === deviceId
                ? { ...n, last_frame_counter: nextFrameCounter, last_heartbeat: nowIso }
                : n
            ),
            audit_logs: newAudits,
          },
          lastIngestResult: {
            accepted: true,
            status: 'ACCEPTED (VALID)',
            message: `Data valid disimpan ke D1: ${result.logEntry.weight_kg} kg → ${result.logEntry.volume_m3} m³ (${CATEGORY_MAP[params.category].label})`,
            logId: result.logEntry.id,
            volumeM3: result.logEntry.volume_m3,
            frameCounter: nextFrameCounter,
            timestamp: nowIso,
          },
        });

        get().pushToast({
          title: `Ingest D1 Berhasil (${result.logEntry.id})`,
          message: `${result.logEntry.weight_kg} kg (${result.logEntry.volume_m3} m³) ${CATEGORY_MAP[params.category].label} diterima dari ${deviceId}.`,
          variant: 'success',
          channel: 'LoRaWAN Ingest',
        });
      },

      syncOfflineBuffer: () => {
        const state = get();
        const queued = [...state.localBuffer];
        if (queued.length === 0) {
          set({
            offlineMode: false,
            d3: {
              ...state.d3,
              device_nodes: state.d3.device_nodes.map((n) => ({ ...n, status: 'online' })),
              gateway: {
                ...state.d3.gateway,
                backhaul_primary: 'Connected (Ethernet/PoE)',
                backhaul_lte: 'Standby (LTE Cat 4)',
              },
            },
          });
          return;
        }

        let workingD1 = { ...state.d1 };
        let workingD3: D3MasterStore = {
          ...state.d3,
          device_nodes: state.d3.device_nodes.map((n) => ({
            ...n,
            status: 'online' as const,
          })),
          gateway: {
            ...state.d3.gateway,
            backhaul_primary: 'Connected (Ethernet/PoE)' as const,
            backhaul_lte: 'Standby (LTE Cat 4)' as const,
          },
        };

        let acceptedCount = 0;
        let rejectedCount = 0;
        const nowIso = new Date().toISOString();
        const allDates = workingD1.daily_history.map((h) => h.date).sort();
        const latestDate = allDates[allDates.length - 1] || '2026-12-03';

        queued.forEach((pkt, i) => {
          const res = processTelemetryIngest(
            {
              tps_id: pkt.tps_id,
              device_id: pkt.device_id,
              frame_counter: pkt.frame_counter,
              vehicle_rfid: pkt.vehicle_rfid,
              category: pkt.category,
              weight_kg: pkt.weight_kg,
              timestamp_device: pkt.timestamp_device,
              was_buffered: true,
            },
            workingD3,
            workingD1.tps_weighing_logs.length + 1 + i
          );

          workingD1.tps_weighing_logs = [res.logEntry, ...workingD1.tps_weighing_logs];

          if (res.accepted) {
            acceptedCount += 1;
            const prevW = workingD1.current_tps_weights[pkt.tps_id] || {
              organik: 0,
              anorganik: 0,
              b3: 0,
              residu: 0,
            };
            const nextW = {
              ...prevW,
              [pkt.category]: Number((prevW[pkt.category] + res.logEntry.weight_kg).toFixed(1)),
            };
            workingD1.current_tps_weights = {
              ...workingD1.current_tps_weights,
              [pkt.tps_id]: nextW,
            };

            const catField = `${pkt.category}_kg` as
              | 'organik_kg'
              | 'anorganik_kg'
              | 'b3_kg'
              | 'residu_kg';
            workingD1.daily_history = workingD1.daily_history.map((h) =>
              h.tps_id === pkt.tps_id && h.date === latestDate
                ? { ...h, [catField]: Number((h[catField] + res.logEntry.weight_kg).toFixed(1)) }
                : h
            );

            workingD3.device_nodes = workingD3.device_nodes.map((n) =>
              n.device_id === pkt.device_id
                ? { ...n, last_frame_counter: pkt.frame_counter, last_heartbeat: nowIso }
                : n
            );
            workingD3.master_tps = workingD3.master_tps.map((t) =>
              t.tps_id === pkt.tps_id ? { ...t, last_weighed_at: nowIso } : t
            );

            const tpsMeta = workingD3.master_tps.find((t) => t.tps_id === pkt.tps_id);
            if (tpsMeta) {
              const capAlert = evaluateCapacityAlert(
                tpsMeta,
                nextW,
                workingD1.alerts,
                workingD1.alerts.length + 15 + i
              );
              if (capAlert) {
                workingD1.alerts = [capAlert, ...workingD1.alerts];
              }
            }
          } else {
            rejectedCount += 1;
          }
        });

        const syncAudit = makeAuditEntry(
          workingD3.audit_logs.length,
          'SYSTEM-INGEST',
          'system_ingest',
          'LOCAL_BUFFER_SYNC_COMPLETED',
          'GW-RAK7289-JP01',
          `Sinkronisasi berurutan ${queued.length} paket dari Local Buffer ESP32-S3 selesai (${acceptedCount} valid, ${rejectedCount} ditolak — Zero Data Loss)`
        );
        workingD3.audit_logs = [syncAudit, ...workingD3.audit_logs];

        set({
          d1: workingD1,
          d3: workingD3,
          offlineMode: false,
          localBuffer: [],
          lastIngestResult: {
            accepted: true,
            status: 'BUFFER_SYNC_COMPLETE',
            message: `${queued.length} rekaman antrean Local Buffer disinkronkan berurutan tanpa kehilangan data (${acceptedCount} diterima, ${rejectedCount} ditolak).`,
            logId: queued[queued.length - 1].packet_id,
            volumeM3: 0,
            frameCounter: queued[queued.length - 1].frame_counter,
            timestamp: nowIso,
          },
        });

        get().pushToast({
          title: 'Sinkronisasi Local Buffer Berhasil',
          message: `${queued.length} paket tertunda telah masuk ke D1 secara berurutan (Zero Data Loss).`,
          variant: 'success',
          channel: 'LoRaWAN Ingest',
        });
      },

      recordRitHandover: (params) => {
        const state = get();
        const nowIso = new Date().toISOString();
        const evalRes = evaluateHandoverMismatch({
          sourceCategory: params.category,
          loadedCategory: params.target_category_loaded,
          expectedWeightKg: params.expected_weight_kg,
          handoverWeightKg: params.handover_weight_kg,
        });

        const ritId = `RIT-${nowIso.slice(0, 10).replace(/-/g, '')}-${String(
          state.d1.rit_handovers.length + 1
        ).padStart(2, '0')}`;

        const handoverStatus = evalRes.mixingSuspected ? 'mismatch_flagged' : 'verified';

        const newRit = {
          id: ritId,
          tps_id: params.tps_id,
          truck_rfid: params.truck_rfid,
          officer_role_id: 'PTG-01',
          category: params.category,
          target_category_loaded: params.target_category_loaded,
          expected_weight_kg: Number(params.expected_weight_kg.toFixed(1)),
          handover_weight_kg: Number(params.handover_weight_kg.toFixed(1)),
          variance_pct: evalRes.variancePct,
          mixing_suspected: evalRes.mixingSuspected,
          mismatch_reason: params.mismatch_reason || evalRes.reasonSummary,
          status: handoverStatus as 'verified' | 'mismatch_flagged',
          timestamp: nowIso,
        };

        // Deduct handed-over load from current TPS floor accumulation
        const prevW = state.d1.current_tps_weights[params.tps_id] || {
          organik: 0,
          anorganik: 0,
          b3: 0,
          residu: 0,
        };
        const updatedTpsWeights = {
          ...prevW,
          [params.category]: Math.max(
            0,
            Number((prevW[params.category] - params.handover_weight_kg).toFixed(1))
          ),
        };

        // Increment verified rits for today if verified
        const allDates = state.d1.daily_history.map((h) => h.date).sort();
        const latestDate = allDates[allDates.length - 1] || '2026-12-03';
        const updatedHistory = state.d1.daily_history.map((h) =>
          h.tps_id === params.tps_id && h.date === latestDate
            ? { ...h, verified_rits: h.verified_rits + (handoverStatus === 'verified' ? 1 : 0) }
            : h
        );

        let updatedAlerts = state.d1.alerts;
        const tpsMeta = state.d3.master_tps.find((t) => t.tps_id === params.tps_id);

        if (evalRes.mixingSuspected) {
          const mixAlert = {
            alert_id: `ALT-2026-${String(state.d1.alerts.length + 20).padStart(3, '0')}`,
            tps_id: params.tps_id,
            severity: 'critical' as const,
            type: 'mixing_suspected' as const,
            title: `Indikasi Pencampuran / Selisih Berat (${evalRes.variancePct > 0 ? '+' : ''}${evalRes.variancePct}%)`,
            message: `${ritId} (${tpsMeta?.name || params.tps_id}, Armada ${params.truck_rfid}): ${evalRes.reasonSummary}. Catatan petugas: ${params.mismatch_reason || '-'}`,
            created_at: nowIso,
            acknowledged: false,
            wa_recipient: `Lurah & Pengawas Sudin LH ${tpsMeta?.kecamatan || 'Jakpus'}`,
            wa_preview: `[SIPILAH ANOMALI SERAH-TERIMA] ${ritId} di ${params.tps_id}: ${evalRes.reasonSummary}.`,
          };
          updatedAlerts = [mixAlert, ...updatedAlerts];
        }

        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'PTG-01',
          'petugas',
          evalRes.mixingSuspected ? 'HANDOVER_MISMATCH_FLAGGED' : 'RIT_HANDOVER_VERIFIED',
          ritId,
          `${params.tps_id} (${params.truck_rfid}): ${params.handover_weight_kg} kg vs ${params.expected_weight_kg} kg (${evalRes.variancePct > 0 ? '+' : ''}${evalRes.variancePct}%)`
        );

        set({
          d1: {
            ...state.d1,
            rit_handovers: [newRit, ...state.d1.rit_handovers],
            current_tps_weights: {
              ...state.d1.current_tps_weights,
              [params.tps_id]: updatedTpsWeights,
            },
            daily_history: updatedHistory,
            alerts: updatedAlerts,
          },
          d3: {
            ...state.d3,
            master_tps: state.d3.master_tps.map((t) =>
              t.tps_id === params.tps_id ? { ...t, last_pickup_at: nowIso } : t
            ),
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: evalRes.mixingSuspected
            ? `Peringatan Tercatat (${ritId})`
            : `Serah-Terima Terverifikasi (${ritId})`,
          message: evalRes.mixingSuspected
            ? `Indikasi pencampuran/selisih berat dikirim ke Dashboard Lurah & Sudin LH.`
            : `Muatan ${params.handover_weight_kg} kg ${CATEGORY_MAP[params.category].label} berhasil diserahterimakan.`,
          variant: evalRes.mixingSuspected ? 'error' : 'success',
          channel: evalRes.mixingSuspected ? 'WhatsApp Push' : 'System',
        });

        return { status: handoverStatus, variancePct: evalRes.variancePct };
      },

      updateScheduleStatus: (scheduleId, status) => {
        const state = get();
        const sch = state.d1.pickup_schedules.find((s) => s.schedule_id === scheduleId);
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'PTG-01',
          'petugas',
          'SCHEDULE_STATUS_UPDATED',
          scheduleId,
          `Status jadwal ${sch?.tps_id || ''} (${sch?.truck_rfid || ''}) diubah menjadi ${status.toUpperCase()}`
        );

        set({
          d1: {
            ...state.d1,
            pickup_schedules: state.d1.pickup_schedules.map((s) =>
              s.schedule_id === scheduleId ? { ...s, status } : s
            ),
          },
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: 'Status Jadwal Diperbarui',
          message: `Jadwal ${scheduleId} kini berstatus ${status.replace('_', ' ').toUpperCase()}.`,
          variant: 'info',
          channel: 'System',
        });
      },

      acknowledgeAlert: (alertId, actorLabel = 'USR-PMP-01') => {
        const state = get();
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          actorLabel,
          state.currentRole,
          'ALERT_ACKNOWLEDGED',
          alertId,
          `Peringatan ${alertId} ditandai telah ditindaklanjuti`
        );

        set({
          d1: {
            ...state.d1,
            alerts: state.d1.alerts.map((a) =>
              a.alert_id === alertId
                ? { ...a, acknowledged: true, acknowledged_by: actorLabel }
                : a
            ),
          },
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: 'Peringatan Ditindaklanjuti',
          message: `Tiket peringatan ${alertId} telah ditandai selesai/diproses.`,
          variant: 'success',
          channel: 'System',
        });
      },

      submitCitizenReport: (params) => {
        const state = get();
        const nowIso = new Date().toISOString();
        const nextNum = 43 + state.d1.citizen_reports_anonymized.length;
        const reportId = `LPR-2026-${String(nextNum).padStart(3, '0')}`;

        // Anonymized ticket into D1 (NO personal identity!)
        const anonTicket = {
          report_id: reportId,
          tps_id: params.tps_id,
          kecamatan: params.kecamatan,
          kelurahan: params.kelurahan,
          rw_code: params.rw_code,
          issue_type: params.issue_type,
          description: params.description,
          photo_name: params.photo_name,
          status: 'terkirim' as CitizenReportStatus,
          created_at: nowIso,
          updated_at: nowIso,
        };

        const issueLabels: Record<CitizenIssueType, string> = {
          tumpukan_sampah: 'Tumpukan Sampah di TPS',
          buang_liar: 'Pembuangan Sampah Liar',
          telat_angkut: 'Keterlambatan Pengangkutan',
        };

        const newAlert = {
          alert_id: `ALT-2026-${String(state.d1.alerts.length + 30).padStart(3, '0')}`,
          tps_id: params.tps_id,
          severity: 'warning' as const,
          type: 'citizen_report' as const,
          title: `Laporan Warga Baru ${reportId} (${issueLabels[params.issue_type]})`,
          message: `Lokasi ${params.rw_code} ${params.kelurahan}: "${params.description}"`,
          created_at: nowIso,
          acknowledged: false,
          wa_recipient: `Petugas Lapangan ${params.tps_id}`,
          wa_preview: `[SIPILAH LAPORAN WARGA] Tiket ${reportId} (${issueLabels[params.issue_type]}) di ${params.rw_code} ${params.kelurahan}.`,
        };

        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'ANON-CITIZEN',
          'warga',
          'CITIZEN_REPORT_CREATED_ANON',
          reportId,
          `Tiket anonim masuk ke D1 (${params.rw_code} - ${params.tps_id}); relasi pelapor disimpan terpisah di D2 (UU PDP)`
        );

        set({
          d1: {
            ...state.d1,
            citizen_reports_anonymized: [anonTicket, ...state.d1.citizen_reports_anonymized],
            alerts: [newAlert, ...state.d1.alerts],
          },
          d2: {
            ...state.d2,
            my_report_links: [
              { report_id: reportId, citizen_uid: state.d2.citizen_profile.citizen_uid },
              ...state.d2.my_report_links,
            ],
          },
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: `Laporan Terkirim (${reportId})`,
          message: 'Tiket operasional disimpan secara anonim di D1 sesuai UU PDP.',
          variant: 'success',
          channel: 'System',
        });

        return reportId;
      },

      updateCitizenReportStatus: (reportId, status, actorRole) => {
        const state = get();
        const nowIso = new Date().toISOString();
        const actorId = actorRole === 'petugas' ? 'PTG-01' : 'USR-PMP-01';

        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          actorId,
          actorRole,
          'CITIZEN_REPORT_STATUS_UPDATED',
          reportId,
          `Status tiket laporan warga ${reportId} diperbarui menjadi ${status.toUpperCase()}`
        );

        set({
          d1: {
            ...state.d1,
            citizen_reports_anonymized: state.d1.citizen_reports_anonymized.map((r) =>
              r.report_id === reportId ? { ...r, status, updated_at: nowIso } : r
            ),
          },
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: `Status Tiket ${reportId} Diperbarui`,
          message: `Progres penanganan kini: ${status.toUpperCase()}. Warga mendapat pembaruan otomatis.`,
          variant: 'info',
          channel: 'System',
        });
      },

      recordWasteDeposit: (params) => {
        const state = get();
        const nowIso = new Date().toISOString();
        const pointsEarned = Math.round(
          params.weight_kg * CATEGORY_MAP[params.category].pointsPerKg
        );
        const depId = `DEP-2026-${113 + state.d2.waste_deposits.length}`;

        const newDep = {
          deposit_id: depId,
          citizen_uid: state.d2.citizen_profile.citizen_uid,
          category: params.category,
          weight_kg: Number(params.weight_kg.toFixed(1)),
          points_earned: pointsEarned,
          bank_sampah_unit: params.bank_sampah_unit,
          timestamp: nowIso,
        };

        // Update anonymous RW 04 aggregate slightly in D1
        const updatedRw = state.d1.rw_compliance.map((rw) => {
          if (rw.rw_label === state.d2.citizen_profile.rw_code && rw.kelurahan === state.d2.citizen_profile.kelurahan) {
            const nextSorting = Math.min(rw.total_rumah_rw, rw.jumlah_rumah_memilah + 1);
            const nextPct = Number(((nextSorting / rw.total_rumah_rw) * 100).toFixed(1));
            const nextTrend = rw.monthly_trend.map((m, i) =>
              i === rw.monthly_trend.length - 1 ? { ...m, pct: nextPct } : m
            );
            return {
              ...rw,
              jumlah_rumah_memilah: nextSorting,
              monthly_trend: nextTrend,
            };
          }
          return rw;
        });

        set({
          d1: {
            ...state.d1,
            rw_compliance: updatedRw,
          },
          d2: {
            ...state.d2,
            citizen_profile: {
              ...state.d2.citizen_profile,
              points_balance: state.d2.citizen_profile.points_balance + pointsEarned,
            },
            waste_deposits: [newDep, ...state.d2.waste_deposits],
          },
        });

        get().pushToast({
          title: `+${pointsEarned} Poin Bank Sampah!`,
          message: `Setoran ${params.weight_kg.toFixed(1)} kg ${CATEGORY_MAP[params.category].label} berhasil dicatat di D2.`,
          variant: 'success',
          channel: 'System',
        });

        return pointsEarned;
      },

      redeemPoints: (rewardTitle, pointsCost) => {
        const state = get();
        if (state.d2.citizen_profile.points_balance < pointsCost) {
          get().pushToast({
            title: 'Poin Belum Mencukupi',
            message: `Saldo Anda ${state.d2.citizen_profile.points_balance} poin, dibutuhkan ${pointsCost} poin.`,
            variant: 'warning',
            channel: 'System',
          });
          return false;
        }

        set({
          d2: {
            ...state.d2,
            citizen_profile: {
              ...state.d2.citizen_profile,
              points_balance: state.d2.citizen_profile.points_balance - pointsCost,
            },
          },
        });

        get().pushToast({
          title: 'Penukaran Poin Berhasil!',
          message: `${rewardTitle} berhasil ditukar (-${pointsCost} poin).`,
          variant: 'success',
          channel: 'System',
        });
        return true;
      },

      updateTpsMasterConfig: (tpsId, updates) => {
        const state = get();
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'ADM-01',
          'admin',
          'UPDATE_TPS_THRESHOLD',
          tpsId,
          `Konfigurasi diubah: Waspada ${updates.warning_threshold_pct}%, Kritis ${updates.critical_threshold_pct}%, SLA ${updates.pickup_sla_minutes} mnt, Kapasitas ${updates.max_capacity_kg} kg`
        );

        set({
          d3: {
            ...state.d3,
            master_tps: state.d3.master_tps.map((t) =>
              t.tps_id === tpsId ? { ...t, ...updates } : t
            ),
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: 'Konfigurasi Master D3 Disimpan',
          message: `Parameter ambang batas ${tpsId} diperbarui & tercatat di Immutable Audit Log.`,
          variant: 'success',
          channel: 'System',
        });
      },

      updateDensityFactors: (factors) => {
        const state = get();
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'ADM-01',
          'admin',
          'UPDATE_DENSITY_FACTORS',
          'D3_WASTE_DENSITY',
          `Kalibrasi massa jenis (kg/m³): Org=${factors.organik}, Ano=${factors.anorganik}, B3=${factors.b3}, Res=${factors.residu}`
        );

        set({
          d3: {
            ...state.d3,
            density_factors: { ...factors },
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: 'Faktor Massa Jenis Diperbarui',
          message: 'Konversi otomatis berat (kg) ke volume (m³) telah dikalibrasi ulang.',
          variant: 'success',
          channel: 'System',
        });
      },

      toggleRbacAccountActive: (accountId) => {
        const state = get();
        const targetAcc = state.d3.rbac_accounts.find((a) => a.account_id === accountId);
        if (!targetAcc) return;

        const nextActive = !targetAcc.active;
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'ADM-01',
          'admin',
          'RBAC_ACCOUNT_STATUS_CHANGED',
          accountId,
          `Status akun ${targetAcc.name} (${targetAcc.role}) diubah menjadi ${nextActive ? 'AKTIF' : 'NONAKTIF'}`
        );

        set({
          d3: {
            ...state.d3,
            rbac_accounts: state.d3.rbac_accounts.map((a) =>
              a.account_id === accountId ? { ...a, active: nextActive } : a
            ),
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });
      },

      logFormat6Export: (format, period, targetSystem, rowCount) => {
        const state = get();
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'USR-PMP-01',
          'pimpinan',
          'EXPORT_FORMAT_6',
          targetSystem,
          `Unduh berkas ${format.toUpperCase()} Format 6 Pergub 77/2020 (${period}, ${rowCount} RW agregat anonim)`
        );

        set({
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: `Berkas Format 6 (.${format.toUpperCase()}) Diunduh`,
          message: `Siap diunggah ke ${targetSystem} (${rowCount} RW agregat anonim sesuai UU PDP).`,
          variant: 'success',
          channel: 'System',
        });
      },
    }),
    {
      name: 'sipilah-jakpus-smart-waste-v1',
      partialize: (state) => ({
        d1: state.d1,
        d2: state.d2,
        d3: state.d3,
        currentRole: state.currentRole,
        mfaVerifiedRoles: state.mfaVerifiedRoles,
        offlineMode: state.offlineMode,
        localBuffer: state.localBuffer,
        bufferSeq: state.bufferSeq,
      }),
    }
  )
);
