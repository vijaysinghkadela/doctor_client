"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { format } from "date-fns";
import { APPOINTMENT_STATUSES, APPOINTMENT_TYPES, STATUS_COLORS, TYPE_COLORS } from "@/lib/utils";
import styles from "./appointment.module.css";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
}

interface AppointmentData {
  id?: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  type: string;
  notes?: string;
  patientId: string;
  patient?: { firstName: string; lastName: string; phone?: string };
}

interface Props {
  appointment?: AppointmentData | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function AppointmentModal({ appointment, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(appointment?.title || "");
  const [startTime, setStartTime] = useState(
    appointment?.startTime
      ? format(new Date(appointment.startTime), "yyyy-MM-dd'T'HH:mm")
      : format(new Date(), "yyyy-MM-dd'T'HH:mm")
  );
  const [endTime, setEndTime] = useState(
    appointment?.endTime
      ? format(new Date(appointment.endTime), "yyyy-MM-dd'T'HH:mm")
      : ""
  );
  const [status, setStatus] = useState(appointment?.status || "CONFIRMED");
  const [type, setType] = useState(appointment?.type || "CHECKUP");
  const [notes, setNotes] = useState(appointment?.notes || "");
  const [patientId, setPatientId] = useState(appointment?.patientId || "");
  const [patientSearch, setPatientSearch] = useState(
    appointment?.patient
      ? `${appointment.patient.firstName} ${appointment.patient.lastName}`
      : ""
  );
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const searchPatients = async () => {
      if (patientSearch.length < 1) {
        setPatients([]);
        return;
      }
      try {
        const res = await fetch(`/api/patients?search=${encodeURIComponent(patientSearch)}`);
        if (res.ok) {
          const data = await res.json();
          setPatients(data);
        }
      } catch (err) {
        console.error("Patient search failed:", err);
      }
    };

    const timer = setTimeout(searchPatients, 300);
    return () => clearTimeout(timer);
  }, [patientSearch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !startTime || !endTime || !patientId) {
      setError("Please fill in all required fields and select a patient.");
      return;
    }

    setSaving(true);
    try {
      const body = {
        title,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        status,
        type,
        notes,
        patientId,
      };

      const url = appointment?.id
        ? `/api/appointments/${appointment.id}`
        : "/api/appointments";
      const method = appointment?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        onSaved();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to save appointment");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const selectPatient = (patient: Patient) => {
    setPatientId(patient.id);
    setPatientSearch(`${patient.firstName} ${patient.lastName}`);
    setShowDropdown(false);

    // Auto-fill title if empty
    if (!title) {
      setTitle(`Appointment — ${patient.firstName} ${patient.lastName}`);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{appointment?.id ? "Edit Appointment" : "New Appointment"}</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Patient search */}
            <div className="form-group">
              <label>Patient *</label>
              <div className={styles.patientSearch}>
                <input
                  type="text"
                  placeholder="Search patients by name..."
                  value={patientSearch}
                  onChange={(e) => {
                    setPatientSearch(e.target.value);
                    setPatientId("");
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                />
                {showDropdown && (patientSearch.length > 0) && (
                  <div className={styles.patientDropdown}>
                    {patients.map((p) => (
                      <div
                        key={p.id}
                        className={styles.patientOption}
                        onClick={() => selectPatient(p)}
                      >
                        <span className={styles.patientOptionName}>
                          {p.firstName} {p.lastName}
                        </span>
                        {p.phone && (
                          <span className={styles.patientOptionPhone}>
                            {p.phone}
                          </span>
                        )}
                      </div>
                    ))}
                    {patients.length === 0 && (
                      <div className={styles.patientOption} style={{ color: "var(--text-muted)" }}>
                        No patients found
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Title */}
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                placeholder="e.g., General Checkup"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Date/Time */}
            <div className="form-row">
              <div className="form-group">
                <label>Start Time *</label>
                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>End Time *</label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>

            {/* Type */}
            <div className="form-group">
              <label>Appointment Type</label>
              <div className={styles.statusSelect}>
                {APPOINTMENT_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`${styles.statusChip} ${type === t ? styles.statusChipActive : ""}`}
                    style={
                      type === t
                        ? { background: TYPE_COLORS[t] + "18", color: TYPE_COLORS[t], borderColor: TYPE_COLORS[t] }
                        : {}
                    }
                    onClick={() => setType(t)}
                  >
                    {t.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="form-group">
              <label>Status</label>
              <div className={styles.statusSelect}>
                {APPOINTMENT_STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`${styles.statusChip} ${status === s ? styles.statusChipActive : ""}`}
                    style={
                      status === s
                        ? { background: STATUS_COLORS[s] + "18", color: STATUS_COLORS[s], borderColor: STATUS_COLORS[s] }
                        : {}
                    }
                    onClick={() => setStatus(s)}
                  >
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label>Notes</label>
              <textarea
                rows={3}
                placeholder="Additional notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {error && <p className={styles.error}>{error}</p>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : appointment?.id ? "Update" : "Create Appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
