import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CATEGORY_MAP } from '../constants/wasteCategories';
import { createInitialSeedData } from '../data';
import { evaluateCapacityAlert, evaluateHandoverMismatch } from '../services/alertEngine';
import { ExportPeriod, TargetExternalSystem } from '../services/format6Exporter';
import { processTelemetryIngest } from '../services/ingestEngine';
import {
  BufferedLoRaPacket,
  CitizenIssueType,
  CitizenReportStatus,
  D1OperationalStore,
  D2PersonalStore,
  D3MasterStore,
  DensityFactors,
  RewardRedemption,
  ScheduleStatus,
  ToastNotification,
  UserRole,
  WasteCategory,
} from '../types';
import { formatDecimalId, getJakartaTimestamp } from '../utils/formatters';
import { makeAuditEntry } from './auditHelper';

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

  // Petugas workflow state
  officerShiftActive: boolean;
  handoverPrefill: {
    scheduleId: string;
    tpsId: string;
    truckRfid: string;
    category: WasteCategory;
  } | null;

  // Navigation / Demo controls
  switchRole: (role: UserRole) => void;
  verifyMfa: (role: UserRole, otpCode: string) => boolean;
  toggleCleanScreenshotMode: () => void;
  pushToast: (toast: Omit<ToastNotification, 'id' | 'createdAt'>) => void;
  dismissToast: (id: string) => void;
  resetSeedData: () => void;

  // Sensor Telemetry & Edge Buffer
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

  // Petugas Actions
  toggleOfficerShift: () => void;
  startHandoverFromSchedule: (prefill: {
    scheduleId: string;
    tpsId: string;
    truckRfid: string;
    category: WasteCategory;
  }) => void;
  clearHandoverPrefill: () => void;
  recordRitHandover: (params: {
    tps_id: string;
    truck_rfid: string;
    category: WasteCategory;
    target_category_loaded: WasteCategory;
    expected_weight_kg: number;
    handover_weight_kg: number;
    mismatch_reason?: string;
    schedule_id?: string;
  }) => { status: 'verified' | 'mismatch_flagged'; variancePct: number };
  updateScheduleStatus: (scheduleId: string, status: ScheduleStatus) => void;

  // Alerts
  acknowledgeAlert: (alertId: string, actorLabel?: string) => void;

  // Warga & RW Actions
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
    category: WasteCategory;
    weight_kg: number;
    bank_sampah_unit: string;
  }) => number;
  redeemPoints: (params: {
    rewardId: string;
    rewardTitle: string;
    pointsCost: number;
    voucherPrefix: string;
  }) => RewardRedemption | null;
  updateCitizenProfile: (updates: {
    phone_masked: string;
    rt_code: string;
    address_line: string;
  }) => void;
  deleteCitizenAccount: () => void;

  // Admin & Export Actions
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
      officerShiftActive: true,
      handoverPrefill: null,

      toggleOfficerShift: () => {
        const next = !get().officerShiftActive;
        set({ officerShiftActive: next });
        get().pushToast({
          title: next ? 'Shift Pagi Aktif' : 'Shift Diakhiri',
          message: next
            ? 'Status petugas aktif untuk penugasan 06:00–14:00 WIB.'
            : 'Status petugas kini tidak aktif bertugas.',
          variant: 'info',
          channel: 'System',
        });
      },

      startHandoverFromSchedule: (prefill) => {
        set({ handoverPrefill: prefill });
      },

      clearHandoverPrefill: () => {
        set({ handoverPrefill: null });
      },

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
          `Autentikasi 2 langkah berhasil diverifikasi untuk peran ${role.toUpperCase()}`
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
          createdAt: getJakartaTimestamp(),
        };
        set((s) => ({ toasts: [entry, ...s.toasts].slice(0, 4) }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 5000);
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
          title: 'Data Simulasi Dipulihkan',
          message: 'Seluruh data awal Jakarta Pusat dan akun warga telah dikembalikan.',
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
            ? 'Mode Offline aktif: data timbangan dialihkan ke antrean memori lokal perangkat'
            : 'Jaringan LoRaWAN pulih: siap menyinkronkan antrean lokal'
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
          title: offline ? 'Mode Offline Aktif' : 'Koneksi Jaringan Pulih',
          message: offline
            ? 'Data timbangan disimpan sementara di memori lokal perangkat.'
            : 'Gateway kembali terhubung.',
          variant: offline ? 'warning' : 'success',
          channel: 'LoRaWAN Ingest',
        });
      },

      sendTelemetryPacket: (params) => {
        const state = get();
        const tps = state.d3.master_tps.find((t) => t.tps_id === params.tps_id);
        const node = state.d3.device_nodes.find((n) => n.tps_id === params.tps_id);
        const deviceId = params.customDeviceId || node?.device_id || 'NODE-UNKNOWN';

        const maxBufferedCounter = state.localBuffer
          .filter((b) => b.device_id === deviceId)
          .reduce((max, b) => Math.max(max, b.frame_counter), node?.last_frame_counter || 1000);

        const nextFrameCounter =
          params.forceReplayCounter !== undefined
            ? params.forceReplayCounter
            : maxBufferedCounter + 1;

        const nowIso = getJakartaTimestamp();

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
              status: 'TERSIMPAN DI BUFFER',
              message: `Disimpan ke antrean lokal (${packet.packet_id}, frame #${nextFrameCounter}). Menunggu jaringan pulih.`,
              logId: packet.packet_id,
              volumeM3: 0,
              frameCounter: nextFrameCounter,
              timestamp: nowIso,
            },
          });

          get().pushToast({
            title: `Antrean Lokal (${packet.packet_id})`,
            message: `${formatDecimalId(params.weight_kg)} kg ${CATEGORY_MAP[params.category].label} disimpan sementara.`,
            variant: 'warning',
            channel: 'LoRaWAN Ingest',
          });
          return;
        }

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
            title: `Anomali Sensor Ditolak`,
            message: `${tps?.name || params.tps_id}: ${result.reason}`,
            created_at: nowIso,
            acknowledged: false,
            wa_recipient: 'Admin Infrastruktur',
            wa_preview: `[SIPILAH ANOMALI] Paket ${deviceId} frame #${nextFrameCounter} ditolak (${result.reason}).`,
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
              message: result.reason || 'Paket ditolak oleh validasi sistem',
              logId: result.logEntry.id,
              volumeM3: 0,
              frameCounter: nextFrameCounter,
              timestamp: nowIso,
            },
          });

          get().pushToast({
            title: `Data Ditolak`,
            message: result.reason || 'Anomali telemetri dicatat pada log sistem.',
            variant: 'error',
            channel: 'LoRaWAN Ingest',
          });
          return;
        }

        const prevWeights = state.d1.current_tps_weights[params.tps_id] || {
          organik: 0,
          anorganik: 0,
          b3: 0,
          residu: 0,
        };
        const updatedTpsWeights = {
          ...prevWeights,
          [params.category]: Number(
            (prevWeights[params.category] + result.logEntry.weight_kg).toFixed(1)
          ),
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
            status: 'DITERIMA (VALID)',
            message: `${formatDecimalId(result.logEntry.weight_kg)} kg → ${formatDecimalId(
              result.logEntry.volume_m3,
              3
            )} m³ (${CATEGORY_MAP[params.category].label})`,
            logId: result.logEntry.id,
            volumeM3: result.logEntry.volume_m3,
            frameCounter: nextFrameCounter,
            timestamp: nowIso,
          },
        });

        get().pushToast({
          title: `Data Timbangan Masuk`,
          message: `${formatDecimalId(result.logEntry.weight_kg)} kg ${CATEGORY_MAP[params.category].label} berhasil dicatat.`,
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
        const nowIso = getJakartaTimestamp();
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
          `Sinkronisasi berurutan ${queued.length} paket selesai (${acceptedCount} valid, ${rejectedCount} ditolak)`
        );
        workingD3.audit_logs = [syncAudit, ...workingD3.audit_logs];

        set({
          d1: workingD1,
          d3: workingD3,
          offlineMode: false,
          localBuffer: [],
          lastIngestResult: {
            accepted: true,
            status: 'SINKRONISASI SELESAI',
            message: `${queued.length} rekaman antrean lokal berhasil disinkronkan (${acceptedCount} diterima, ${rejectedCount} ditolak).`,
            logId: queued[queued.length - 1].packet_id,
            volumeM3: 0,
            frameCounter: queued[queued.length - 1].frame_counter,
            timestamp: nowIso,
          },
        });

        get().pushToast({
          title: 'Sinkronisasi Berhasil',
          message: `${queued.length} paket tertunda telah masuk secara berurutan.`,
          variant: 'success',
          channel: 'LoRaWAN Ingest',
        });
      },

      recordRitHandover: (params) => {
        const state = get();
        const nowIso = getJakartaTimestamp();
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
            message: `${ritId} (${tpsMeta?.name || params.tps_id}, Armada ${params.truck_rfid}): ${evalRes.reasonSummary}. Catatan: ${params.mismatch_reason || '-'}`,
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

        const updatedSchedules = params.schedule_id
          ? state.d1.pickup_schedules.map((s) =>
              s.schedule_id === params.schedule_id ? { ...s, status: 'selesai' as ScheduleStatus } : s
            )
          : state.d1.pickup_schedules;

        set({
          d1: {
            ...state.d1,
            rit_handovers: [newRit, ...state.d1.rit_handovers],
            pickup_schedules: updatedSchedules,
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
          handoverPrefill: params.schedule_id ? null : state.handoverPrefill,
        });

        get().pushToast({
          title: evalRes.mixingSuspected
            ? `Anomali Rit Tercatat (${ritId})`
            : `Serah-Terima Terverifikasi (${ritId})`,
          message: evalRes.mixingSuspected
            ? `Peringatan selisih berat diteruskan ke Dashboard Wilayah.`
            : `Muatan ${formatDecimalId(params.handover_weight_kg)} kg ${CATEGORY_MAP[params.category].label} berhasil dicatat.`,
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
          message: `Jadwal ${scheduleId} kini berstatus ${status.replace('_', ' ')}.`,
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
          message: `Peringatan ${alertId} telah ditandai selesai.`,
          variant: 'success',
          channel: 'System',
        });
      },

      submitCitizenReport: (params) => {
        const state = get();
        const nowIso = getJakartaTimestamp();
        const nextNum = 46 + state.d1.citizen_reports_anonymized.length;
        const reportId = `LPR-2026-${String(nextNum).padStart(3, '0')}`;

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
          title: `Laporan Warga ${reportId} (${issueLabels[params.issue_type]})`,
          message: `Lokasi ${params.rw_code} ${params.kelurahan}: "${params.description}"`,
          created_at: nowIso,
          acknowledged: false,
          wa_recipient: `Petugas Lapangan ${params.tps_id}`,
          wa_preview: `[SIPILAH LAPORAN] Tiket ${reportId} (${issueLabels[params.issue_type]}) di ${params.rw_code} ${params.kelurahan}.`,
        };

        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'WARGA-ANONIM',
          'warga',
          'CITIZEN_REPORT_CREATED',
          reportId,
          `Tiket laporan warga diterima (${params.rw_code} - ${params.tps_id}) tanpa eksposur data pribadi`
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
          message: 'Laporan Anda telah diteruskan ke petugas wilayah.',
          variant: 'success',
          channel: 'System',
        });

        return reportId;
      },

      updateCitizenReportStatus: (reportId, status, actorRole) => {
        const state = get();
        const nowIso = getJakartaTimestamp();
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
          title: `Tiket ${reportId} Diperbarui`,
          message: `Status penanganan kini: ${status}.`,
          variant: 'info',
          channel: 'System',
        });
      },

      recordWasteDeposit: (params) => {
        const state = get();
        const nowIso = getJakartaTimestamp();
        const pointsEarned = Math.round(params.weight_kg * CATEGORY_MAP[params.category].pointsPerKg);
        const depId = `DEP-2026-${119 + state.d2.waste_deposits.length}`;

        const newDep = {
          deposit_id: depId,
          citizen_uid: state.d2.citizen_profile.citizen_uid,
          category: params.category,
          weight_kg: Number(params.weight_kg.toFixed(1)),
          points_earned: pointsEarned,
          bank_sampah_unit: params.bank_sampah_unit,
          timestamp: nowIso,
        };

        const updatedRw =
          params.category === 'residu'
            ? state.d1.rw_compliance
            : state.d1.rw_compliance.map((rw) => {
                if (
                  rw.rw_label === state.d2.citizen_profile.rw_code &&
                  rw.kelurahan === state.d2.citizen_profile.kelurahan
                ) {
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
          title:
            pointsEarned > 0
              ? `+${pointsEarned.toLocaleString('id-ID')} Poin Bank Sampah`
              : 'Setoran Residu Tercatat',
          message:
            pointsEarned > 0
              ? `Setoran ${formatDecimalId(params.weight_kg)} kg ${CATEGORY_MAP[params.category].label} berhasil disimpan.`
              : `Setoran ${formatDecimalId(params.weight_kg)} kg Residu tercatat tanpa penambahan poin.`,
          variant: 'success',
          channel: 'System',
        });

        return pointsEarned;
      },

      redeemPoints: ({ rewardId, rewardTitle, pointsCost, voucherPrefix }) => {
        const state = get();
        if (state.d2.citizen_profile.points_balance < pointsCost) {
          get().pushToast({
            title: 'Saldo Poin Belum Cukup',
            message: `Saldo Anda ${state.d2.citizen_profile.points_balance.toLocaleString(
              'id-ID'
            )} poin, dibutuhkan ${pointsCost.toLocaleString('id-ID')} poin.`,
            variant: 'warning',
            channel: 'System',
          });
          return null;
        }

        const nowIso = getJakartaTimestamp();
        const randomDigits = String(1000 + ((Date.now() + state.d2.reward_redemptions.length * 137) % 9000));
        const voucherCode = `${voucherPrefix}-2612-${randomDigits}`;
        const redemption: RewardRedemption = {
          redemption_id: `RDM-2026-${String(state.d2.reward_redemptions.length + 3).padStart(2, '0')}`,
          citizen_uid: state.d2.citizen_profile.citizen_uid,
          reward_id: rewardId,
          reward_title: rewardTitle,
          points_spent: pointsCost,
          voucher_code: voucherCode,
          timestamp: nowIso,
        };

        set({
          d2: {
            ...state.d2,
            citizen_profile: {
              ...state.d2.citizen_profile,
              points_balance: state.d2.citizen_profile.points_balance - pointsCost,
            },
            reward_redemptions: [redemption, ...state.d2.reward_redemptions],
          },
        });

        get().pushToast({
          title: 'Penukaran Poin Berhasil',
          message: `${rewardTitle} • Kode Voucher: ${voucherCode}`,
          variant: 'success',
          channel: 'System',
        });

        return redemption;
      },

      updateCitizenProfile: (updates) => {
        const state = get();
        set({
          d2: {
            ...state.d2,
            citizen_profile: {
              ...state.d2.citizen_profile,
              phone_masked: updates.phone_masked,
              rt_code: updates.rt_code,
              address_line: updates.address_line,
            },
          },
        });

        get().pushToast({
          title: 'Profil Diperbarui',
          message: 'Data kontak dan alamat registrasi berhasil disimpan.',
          variant: 'success',
          channel: 'System',
        });
      },

      deleteCitizenAccount: () => {
        const state = get();
        const audit = makeAuditEntry(
          state.d3.audit_logs.length,
          'WARGA-SELF',
          'warga',
          'CITIZEN_ACCOUNT_DELETED',
          state.d2.citizen_profile.member_id,
          'Data profil pribadi, riwayat setoran individu, dan poin dihapus permanen atas permintaan pemilik akun; data agregat TPS tetap anonim'
        );

        set({
          d2: {
            citizen_profile: {
              citizen_uid: '',
              member_id: '-',
              display_name: 'Akun Dihapus',
              nik_masked: '-',
              rt_code: '-',
              rw_code: 'RW 04',
              kelurahan: 'Cempaka Putih Barat',
              kecamatan: 'Cempaka Putih',
              address_line: '-',
              bank_sampah_unit: '-',
              tps_terdekat: 'TPS-CPB-01',
              phone_masked: '-',
              consent_uu_pdp: false,
              retention_expiry: '-',
              points_balance: 0,
              account_deleted: true,
            },
            waste_deposits: [],
            reward_redemptions: [],
            my_report_links: [],
          },
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: 'Akun Warga Dihapus Permanen',
          message: 'Data pribadi telah dihapus. Klik tombol Reset di bilah atas jika ingin memulihkan akun demo.',
          variant: 'info',
          channel: 'System',
        });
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
          title: 'Pengaturan TPS Disimpan',
          message: `Parameter ${tpsId} berhasil diperbarui.`,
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
          'WASTE_DENSITY',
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
          title: 'Massa Jenis Diperbarui',
          message: 'Konversi berat ke volume berhasil dikalibrasi.',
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
          `Unduh berkas ${format.toUpperCase()} Format 6 (${period}, ${rowCount} RW agregat anonim)`
        );

        set({
          d3: {
            ...state.d3,
            audit_logs: [audit, ...state.d3.audit_logs],
          },
        });

        get().pushToast({
          title: `Berkas Format 6 (.${format.toUpperCase()}) Diunduh`,
          message: `Siap dikirim ke ${targetSystem} (${rowCount} RW agregat anonim).`,
          variant: 'success',
          channel: 'System',
        });
      },
    }),
    {
      name: 'sipilah-jakpus-smart-waste-v4',
      partialize: (state) => ({
        d1: state.d1,
        d2: state.d2,
        d3: state.d3,
        currentRole: state.currentRole,
        mfaVerifiedRoles: state.mfaVerifiedRoles,
        offlineMode: state.offlineMode,
        localBuffer: state.localBuffer,
        bufferSeq: state.bufferSeq,
        officerShiftActive: state.officerShiftActive,
      }),
    }
  )
);
