"use client";

import { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowLeft,
  Save,
  CheckCircle,
  Phone,
  Mail,
  MapPin,
  FileText,
  Stethoscope,
  ClipboardList,
  Pill,
  Heart,
  Activity,
  Thermometer,
  CalendarPlus,
  Clock,
} from "lucide-react";
import styles from "../consultation.module.css";

interface ConsultationData {
  id: string;
  chiefComplaint: string;
  examination: string;
  diagnosis: string;
  treatmentPlan: string;
  prescriptions: string;
  additionalNotes: string;
  startedAt: string;
  completedAt: string | null;
}

interface PatientData {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  gender?: string;
  address?: string;
  notes?: string;
}

interface RecentAppointment {
  id: string;
  title: string;
  startTime: string;
  status: string;
  consultation?: { diagnosis: string; treatmentPlan: string } | null;
}

interface VitalRecord {
  id: string;
  bloodPressure?: string;
  temperature?: number;
  pulse?: number;
  weight?: number;
  spO2?: number;
  recordedAt: string;
}

interface FollowUpSuggestion {
  suggested: boolean;
  reason: string;
  daysAfter: number;
  suggestedDate: string;
  suggestedType: string;
}

export default function ConsultationPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = use(params);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [completed, setCompleted] = useState(false);
  const [followUp, setFollowUp] = useState<FollowUpSuggestion | null>(null);

  const [consultation, setConsultation] = useState<ConsultationData | null>(null);
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<RecentAppointment[]>([]);
  const [previousVitals, setPreviousVitals] = useState<VitalRecord[]>([]);
  const [appointmentInfo, setAppointmentInfo] = useState<{ title: string; type: string; startTime: string } | null>(null);

  const [vitals, setVitals] = useState({
    bloodPressure: "",
    temperature: "",
    pulse: "",
    weight: "",
    spO2: "",
  });

  const autoSaveRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const notesRef = useRef(consultation);
  notesRef.current = consultation;

  // Start consultation
  useEffect(() => {
    const startConsultation = async () => {
      try {
        const res = await fetch("/api/consultation/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ appointmentId }),
        });
        if (res.ok) {
          const data = await res.json();
          setConsultation({
            ...data.consultation,
            chiefComplaint: data.consultation.chiefComplaint || "",
            examination: data.consultation.examination || "",
            diagnosis: data.consultation.diagnosis || "",
            treatmentPlan: data.consultation.treatmentPlan || "",
            prescriptions: data.consultation.prescriptions || "",
            additionalNotes: data.consultation.additionalNotes || "",
          });
          setPatient(data.patient);
          setRecentAppointments(data.recentAppointments || []);
          setPreviousVitals(data.previousVitals || []);
          setAppointmentInfo(data.appointment);
          if (data.consultation.completedAt) setCompleted(true);
        }
      } catch (error) {
        console.error("Failed to start consultation:", error);
      } finally {
        setLoading(false);
      }
    };
    startConsultation();
  }, [appointmentId]);

  // Auto-save every 30s
  useEffect(() => {
    if (!consultation?.id || completed) return;
    autoSaveRef.current = setInterval(() => {
      handleSave(true);
    }, 30000);
    return () => clearInterval(autoSaveRef.current);
  }, [consultation?.id, completed]);

  const handleSave = async (silent = false) => {
    if (!notesRef.current?.id) return;
    if (!silent) setSaving(true);
    try {
      await fetch(`/api/consultation/${notesRef.current.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chiefComplaint: notesRef.current.chiefComplaint,
          examination: notesRef.current.examination,
          diagnosis: notesRef.current.diagnosis,
          treatmentPlan: notesRef.current.treatmentPlan,
          prescriptions: notesRef.current.prescriptions,
          additionalNotes: notesRef.current.additionalNotes,
        }),
      });
      setLastSaved(new Date());
    } catch (error) {
      console.error("Auto-save failed:", error);
    } finally {
      if (!silent) setSaving(false);
    }
  };

  const handleComplete = async () => {
    if (!consultation?.id) return;
    if (!confirm("Complete this consultation? The appointment will be marked as completed.")) return;

    // Save first
    await handleSave(false);

    try {
      const res = await fetch(`/api/consultation/${consultation.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vitals }),
      });
      if (res.ok) {
        const data = await res.json();
        setCompleted(true);
        clearInterval(autoSaveRef.current);
        if (data.followUpSuggestion?.suggested) {
          setFollowUp(data.followUpSuggestion);
        }
      }
    } catch (error) {
      console.error("Failed to complete consultation:", error);
    }
  };

  const updateNote = (field: keyof ConsultationData, value: string) => {
    if (!consultation) return;
    setConsultation({ ...consultation, [field]: value });
  };

  if (loading) {
    return <div className={styles.loading}><Clock size={20} /> Loading consultation...</div>;
  }

  if (!consultation || !patient) {
    return (
      <div className={styles.loading}>
        <p>Consultation not found.</p>
        <Link href="/dashboard" className="btn btn-secondary" style={{ marginTop: 16 }}>Back to Schedule</Link>
      </div>
    );
  }

  const initials = `${patient.firstName[0]}${patient.lastName[0]}`;

  return (
    <div className={styles.consultationPage}>
      {/* ── Patient sidebar ──────────────────────── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Link href="/dashboard" className={styles.backLink}>
            <ArrowLeft size={14} /> Back to Schedule
          </Link>
          <div className={styles.patientCard}>
            <div className={styles.patientAvatar}>{initials}</div>
            <div>
              <div className={styles.patientName}>{patient.firstName} {patient.lastName}</div>
              <div className={styles.patientMeta}>{patient.gender || "Patient"}</div>
            </div>
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <div className={styles.sidebarSectionTitle}>Contact</div>
          {patient.phone && <div className={styles.contactRow}><Phone size={13} /> {patient.phone}</div>}
          {patient.email && <div className={styles.contactRow}><Mail size={13} /> {patient.email}</div>}
          {patient.address && <div className={styles.contactRow}><MapPin size={13} /> {patient.address}</div>}
          {patient.notes && (
            <div style={{ marginTop: 8, fontSize: "0.8125rem", color: "var(--text-secondary)", background: "var(--gray-50)", padding: "0.5rem", borderRadius: 8 }}>
              {patient.notes}
            </div>
          )}
        </div>

        {previousVitals.length > 0 && (
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarSectionTitle}>Previous Vitals</div>
            {previousVitals.slice(0, 3).map((v) => (
              <div key={v.id} className={styles.historyItem}>
                <div className={styles.historyDate}>{format(new Date(v.recordedAt), "MMM d, yyyy")}</div>
                <div className={styles.historyDiag}>
                  {v.bloodPressure && `BP: ${v.bloodPressure}`}
                  {v.pulse && ` · P: ${v.pulse}`}
                  {v.weight && ` · W: ${v.weight}kg`}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className={styles.sidebarSection}>
          <div className={styles.sidebarSectionTitle}>Recent Visits ({recentAppointments.length})</div>
          {recentAppointments.length === 0 ? (
            <div style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>No previous visits</div>
          ) : (
            recentAppointments.map((apt) => (
              <div key={apt.id} className={styles.historyItem}>
                <div className={styles.historyDate}>{format(new Date(apt.startTime), "MMM d, yyyy")}</div>
                <div className={styles.historyDiag}>
                  {apt.consultation?.diagnosis || apt.title}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* ── Main content ─────────────────────────── */}
      <div className={styles.mainContent}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <h2 className={styles.consultTitle}>{appointmentInfo?.title || "Consultation"}</h2>
            {!completed ? (
              <span className={`${styles.statusChip} ${styles.statusActive}`}>In Progress</span>
            ) : (
              <span className={`${styles.statusChip}`} style={{ background: "var(--gray-100)", color: "var(--text-secondary)" }}>Completed</span>
            )}
            {lastSaved && !completed && (
              <span className={styles.savedIndicator}>Saved {format(lastSaved, "h:mm a")}</span>
            )}
          </div>
          <div className={styles.topBarActions}>
            {!completed && (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => handleSave(false)} disabled={saving}>
                  <Save size={15} /> {saving ? "Saving..." : "Save"}
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleComplete}>
                  <CheckCircle size={15} /> Complete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Follow-up suggestion banner */}
        {followUp && followUp.suggested && (
          <div className={styles.followUpBanner}>
            <div className={styles.followUpIcon}><CalendarPlus size={20} /></div>
            <div className={styles.followUpText}>
              <div className={styles.followUpTitle}>Follow-up Recommended — {followUp.suggestedDate}</div>
              <div className={styles.followUpDesc}>{followUp.reason} ({followUp.daysAfter} days)</div>
            </div>
            <button className="btn btn-primary btn-sm">Book Follow-up</button>
          </div>
        )}

        <div className={styles.editorArea}>
          {/* ── Note sections ─────────────────── */}
          <div className={styles.noteSections}>
            <div className={styles.noteSection}>
              <div className={styles.noteSectionHeader}><ClipboardList size={16} /> Chief Complaint</div>
              <textarea
                className={styles.noteTextarea}
                value={consultation.chiefComplaint}
                onChange={(e) => updateNote("chiefComplaint", e.target.value)}
                placeholder="Patient's main complaint..."
                disabled={completed}
              />
            </div>
            <div className={styles.noteSection}>
              <div className={styles.noteSectionHeader}><Stethoscope size={16} /> Examination</div>
              <textarea
                className={styles.noteTextarea}
                value={consultation.examination}
                onChange={(e) => updateNote("examination", e.target.value)}
                placeholder="Physical examination findings..."
                disabled={completed}
                style={{ minHeight: 100 }}
              />
            </div>
            <div className={styles.noteSection}>
              <div className={styles.noteSectionHeader}><FileText size={16} /> Diagnosis</div>
              <textarea
                className={styles.noteTextarea}
                value={consultation.diagnosis}
                onChange={(e) => updateNote("diagnosis", e.target.value)}
                placeholder="Diagnosis..."
                disabled={completed}
              />
            </div>
            <div className={styles.noteSection}>
              <div className={styles.noteSectionHeader}><Pill size={16} /> Treatment Plan & Prescriptions</div>
              <textarea
                className={styles.noteTextarea}
                value={consultation.treatmentPlan}
                onChange={(e) => updateNote("treatmentPlan", e.target.value)}
                placeholder="Treatment plan, medications, dosages..."
                disabled={completed}
                style={{ minHeight: 100 }}
              />
            </div>
          </div>

          {/* ── Vitals panel ──────────────────── */}
          <div className={styles.vitalsPanel}>
            <div className={styles.vitalsPanelInner}>
              <div className={styles.vitalsPanelTitle}><Activity size={16} /> Vitals</div>

              <div className={styles.vitalInput}>
                <div className={styles.vitalLabel}><Heart size={12} /> Blood Pressure</div>
                <input className={styles.vitalField} placeholder="120/80" value={vitals.bloodPressure}
                  onChange={(e) => setVitals({ ...vitals, bloodPressure: e.target.value })} disabled={completed} />
              </div>
              <div className={styles.vitalInput}>
                <div className={styles.vitalLabel}><Activity size={12} /> Pulse (BPM)</div>
                <input className={styles.vitalField} type="number" placeholder="72" value={vitals.pulse}
                  onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })} disabled={completed} />
              </div>
              <div className={styles.vitalInput}>
                <div className={styles.vitalLabel}><Thermometer size={12} /> Temperature (°C)</div>
                <input className={styles.vitalField} type="number" step="0.1" placeholder="36.6" value={vitals.temperature}
                  onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })} disabled={completed} />
              </div>
              <div className={styles.vitalInput}>
                <div className={styles.vitalLabel}>⚖️ Weight (kg)</div>
                <input className={styles.vitalField} type="number" step="0.1" placeholder="70" value={vitals.weight}
                  onChange={(e) => setVitals({ ...vitals, weight: e.target.value })} disabled={completed} />
              </div>
              <div className={styles.vitalInput}>
                <div className={styles.vitalLabel}>🫁 SpO2 (%)</div>
                <input className={styles.vitalField} type="number" placeholder="98" value={vitals.spO2}
                  onChange={(e) => setVitals({ ...vitals, spO2: e.target.value })} disabled={completed} />
              </div>

              {previousVitals.length > 0 && (
                <div className={styles.previousVitals}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>Last Reading</div>
                  {previousVitals[0].bloodPressure && (
                    <div className={styles.prevVitalRow}><span>BP</span><span>{previousVitals[0].bloodPressure}</span></div>
                  )}
                  {previousVitals[0].pulse && (
                    <div className={styles.prevVitalRow}><span>Pulse</span><span>{previousVitals[0].pulse} bpm</span></div>
                  )}
                  {previousVitals[0].weight && (
                    <div className={styles.prevVitalRow}><span>Weight</span><span>{previousVitals[0].weight} kg</span></div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
