"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Plus, Phone, Mail, Calendar, X } from "lucide-react";
import styles from "./patients.module.css";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  gender?: string;
  createdAt: string;
  _count: { appointments: number };
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    address: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const url = search
        ? `/api/patients?search=${encodeURIComponent(search)}`
        : "/api/patients";
      const res = await fetch(url);
      if (res.ok) {
        setPatients(await res.json());
      }
    } catch (error) {
      console.error("Failed to fetch patients:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) return;

    setSaving(true);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({
          firstName: "", lastName: "", email: "", phone: "",
          gender: "", dateOfBirth: "", address: "", notes: "",
        });
        fetchPatients();
      }
    } catch (error) {
      console.error("Failed to create patient:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.patientsPage}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.searchWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search patients..."
              className={styles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className={styles.patientCount}>
            {patients.length} patient{patients.length !== 1 ? "s" : ""}
          </span>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} />
          Add Patient
        </button>
      </div>

      {loading ? (
        <div className={styles.patientGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton" style={{ height: 180, borderRadius: 12 }} />
          ))}
        </div>
      ) : patients.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 2rem", color: "var(--text-muted)" }}>
          <h3 style={{ marginBottom: 8, color: "var(--text-secondary)" }}>No patients found</h3>
          <p style={{ marginBottom: 16, fontSize: "0.875rem" }}>
            {search ? "Try a different search term" : "Start by adding your first patient"}
          </p>
          {!search && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={18} /> Add Patient
            </button>
          )}
        </div>
      ) : (
        <div className={styles.patientGrid}>
          {patients.map((patient) => (
            <Link
              key={patient.id}
              href={`/dashboard/patients/${patient.id}`}
              className={styles.patientCard}
            >
              <div className={styles.patientCardHeader}>
                <div className={styles.patientAvatar}>
                  {patient.firstName[0]}{patient.lastName[0]}
                </div>
                <div>
                  <div className={styles.patientName}>
                    {patient.firstName} {patient.lastName}
                  </div>
                  {patient.gender && (
                    <div className={styles.patientMeta}>{patient.gender}</div>
                  )}
                </div>
              </div>

              <div className={styles.patientInfo}>
                {patient.phone && (
                  <div className={styles.patientInfoRow}>
                    <Phone size={14} /> {patient.phone}
                  </div>
                )}
                {patient.email && (
                  <div className={styles.patientInfoRow}>
                    <Mail size={14} /> {patient.email}
                  </div>
                )}
              </div>

              <div className={styles.patientFooter}>
                <span className={styles.appointmentBadge}>
                  <Calendar size={12} style={{ marginRight: 4, verticalAlign: -2 }} />
                  {patient._count.appointments} appointments
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Patient Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Patient</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name *</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name *</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="">Select...</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Date of Birth</label>
                    <input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Add Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
