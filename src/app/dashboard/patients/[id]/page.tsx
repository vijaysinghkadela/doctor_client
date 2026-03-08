"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Save,
  X,
} from "lucide-react";
import { format } from "date-fns";
import styles from "../patients.module.css";

interface Appointment {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  type: string;
  user?: { name: string };
}

interface PatientDetail {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  appointments: Appointment[];
}

export default function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<PatientDetail>>({});

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const res = await fetch(`/api/patients/${id}`);
        if (res.ok) {
          const data = await res.json();
          setPatient(data);
          setFormData(data);
        }
      } catch (error) {
        console.error("Failed to fetch patient:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [id]);

  const handleSave = async () => {
    try {
      const res = await fetch(`/api/patients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          gender: formData.gender,
          address: formData.address,
          notes: formData.notes,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        setPatient({ ...patient!, ...updated });
        setEditing(false);
      }
    } catch (error) {
      console.error("Failed to update patient:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure? This will also delete all appointment records for this patient.")) return;
    try {
      const res = await fetch(`/api/patients/${id}`, { method: "DELETE" });
      if (res.ok) {
        window.location.href = "/dashboard/patients";
      }
    } catch (error) {
      console.error("Failed to delete patient:", error);
    }
  };

  if (loading) {
    return (
      <div className={styles.patientDetail}>
        <div className="skeleton" style={{ height: 20, width: 120 }} />
        <div className="skeleton" style={{ height: 100 }} />
        <div className="skeleton" style={{ height: 300 }} />
      </div>
    );
  }

  if (!patient) {
    return (
      <div style={{ textAlign: "center", padding: "4rem 2rem" }}>
        <h3>Patient not found</h3>
        <Link href="/dashboard/patients" className="btn btn-secondary" style={{ marginTop: 16 }}>
          Back to Patients
        </Link>
      </div>
    );
  }

  const initials = `${patient.firstName[0]}${patient.lastName[0]}`;

  return (
    <div className={styles.patientDetail}>
      <Link href="/dashboard/patients" className={styles.backLink}>
        <ArrowLeft size={16} /> Back to Patients
      </Link>

      {/* Header */}
      <div className={styles.detailHeader}>
        <div className={styles.detailHeaderLeft}>
          <div className={styles.detailAvatar}>{initials}</div>
          <div>
            {editing ? (
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  value={formData.firstName || ""}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  style={{ width: 140, fontSize: "1.125rem", fontWeight: 600 }}
                />
                <input
                  type="text"
                  value={formData.lastName || ""}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  style={{ width: 140, fontSize: "1.125rem", fontWeight: 600 }}
                />
              </div>
            ) : (
              <h2 className={styles.detailName}>
                {patient.firstName} {patient.lastName}
              </h2>
            )}
            <p className={styles.detailMeta}>
              Patient since {format(new Date(patient.createdAt), "MMMM yyyy")}
              {patient.gender && ` · ${patient.gender}`}
            </p>
          </div>
        </div>
        <div className={styles.detailActions}>
          {editing ? (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => { setEditing(false); setFormData(patient); }}>
                <X size={16} /> Cancel
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSave}>
                <Save size={16} /> Save
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                <Edit2 size={16} /> Edit
              </button>
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                <Trash2 size={16} /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Detail grid */}
      <div className={styles.detailGrid}>
        {/* Contact info */}
        <div className={styles.infoCard}>
          <h3 className={styles.infoCardTitle}>Contact Information</h3>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}><Phone size={14} style={{ marginRight: 4 }} /> Phone</span>
            {editing ? (
              <input
                type="tel"
                value={formData.phone || ""}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                style={{ flex: 1, fontSize: "0.875rem" }}
              />
            ) : (
              <span className={styles.infoValue}>{patient.phone || "—"}</span>
            )}
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}><Mail size={14} style={{ marginRight: 4 }} /> Email</span>
            {editing ? (
              <input
                type="email"
                value={formData.email || ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ flex: 1, fontSize: "0.875rem" }}
              />
            ) : (
              <span className={styles.infoValue}>{patient.email || "—"}</span>
            )}
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}><MapPin size={14} style={{ marginRight: 4 }} /> Address</span>
            {editing ? (
              <input
                type="text"
                value={formData.address || ""}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                style={{ flex: 1, fontSize: "0.875rem" }}
              />
            ) : (
              <span className={styles.infoValue}>{patient.address || "—"}</span>
            )}
          </div>

          {/* Notes */}
          <h3 className={styles.infoCardTitle} style={{ marginTop: "1.5rem" }}>Notes</h3>
          {editing ? (
            <textarea
              rows={4}
              value={formData.notes || ""}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              style={{ width: "100%", fontSize: "0.875rem" }}
            />
          ) : (
            <div className={styles.notesBox}>
              {patient.notes || "No notes added yet."}
            </div>
          )}
        </div>

        {/* Appointment history */}
        <div className={styles.infoCard}>
          <h3 className={styles.infoCardTitle}>
            Appointment History ({patient.appointments.length})
          </h3>
          {patient.appointments.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", padding: "1rem 0" }}>
              No appointments yet.
            </p>
          ) : (
            <div className={styles.historyList}>
              {patient.appointments.map((apt) => (
                <div key={apt.id} className={styles.historyItem}>
                  <span className={styles.historyDate}>
                    {format(new Date(apt.startTime), "MMM d, yyyy")}
                  </span>
                  <span className={styles.historyTitle}>{apt.title}</span>
                  <span className={`badge badge-${apt.status.toLowerCase()}`}>
                    {apt.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
