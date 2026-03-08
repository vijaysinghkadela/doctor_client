"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  CheckCircle,
  Edit2,
  Trash2,
  User,
  Stethoscope,
} from "lucide-react";
import { format, addDays, addWeeks, addMonths, startOfWeek } from "date-fns";
import AppointmentModal from "@/components/appointments/AppointmentModal";
import styles from "./schedule.module.css";

interface Patient {
  firstName: string;
  lastName: string;
  phone?: string;
}

interface Appointment {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  type: string;
  notes?: string;
  patientId: string;
  patient: Patient;
}

export default function SchedulePage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"day" | "week" | "month">("day");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const dateStr = format(currentDate, "yyyy-MM-dd");
      const res = await fetch(`/api/appointments?date=${dateStr}&view=${view}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setLoading(false);
    }
  }, [currentDate, view]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const navigateDate = (direction: "prev" | "next") => {
    const delta = direction === "next" ? 1 : -1;
    switch (view) {
      case "day":
        setCurrentDate((d) => addDays(d, delta));
        break;
      case "week":
        setCurrentDate((d) => addWeeks(d, delta));
        break;
      case "month":
        setCurrentDate((d) => addMonths(d, delta));
        break;
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this appointment?")) return;
    try {
      const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchAppointments();
      }
    } catch (error) {
      console.error("Failed to delete:", error);
    }
  };

  const handleEdit = (apt: Appointment) => {
    setEditingAppointment(apt);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingAppointment(null);
  };

  const handleSaved = () => {
    handleModalClose();
    fetchAppointments();
  };

  const getDateLabel = () => {
    switch (view) {
      case "day":
        return format(currentDate, "EEEE, MMMM d, yyyy");
      case "week": {
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = addDays(weekStart, 6);
        return `${format(weekStart, "MMM d")} — ${format(weekEnd, "MMM d, yyyy")}`;
      }
      case "month":
        return format(currentDate, "MMMM yyyy");
    }
  };

  const todayAppointments = appointments.filter(
    (a) => a.status !== "CANCELED"
  );
  const confirmed = appointments.filter((a) => a.status === "CONFIRMED").length;
  const completed = appointments.filter((a) => a.status === "COMPLETED").length;
  const canceled = appointments.filter((a) => a.status === "CANCELED").length;

  const getStatusBadge = (status: string) => {
    const badgeClass = `badge badge-${status.toLowerCase()}`;
    return <span className={badgeClass}>{status.replace("_", " ")}</span>;
  };

  const getBorderColor = (status: string) => {
    switch (status) {
      case "CONFIRMED": return "var(--emerald-500)";
      case "COMPLETED": return "var(--primary-500)";
      case "CANCELED": return "var(--red-500)";
      case "RESCHEDULED": return "var(--amber-500)";
      default: return "var(--gray-400)";
    }
  };

  return (
    <div className={styles.schedulePage}>
      {/* Header with navigation */}
      <div className={styles.header}>
        <div className={styles.dateNav}>
          <button className={styles.dateNavBtn} onClick={() => navigateDate("prev")}>
            <ChevronLeft size={18} />
          </button>
          <span className={styles.currentDate}>{getDateLabel()}</span>
          <button className={styles.dateNavBtn} onClick={() => navigateDate("next")}>
            <ChevronRight size={18} />
          </button>
          <button
            className={styles.todayBtn}
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.viewToggle}>
            {(["day", "week", "month"] as const).map((v) => (
              <button
                key={v}
                className={`${styles.viewBtn} ${view === v ? styles.viewBtnActive : ""}`}
                onClick={() => setView(v)}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} />
            New Appointment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconBlue}`}>
            <CalendarIcon size={22} />
          </div>
          <div>
            <div className={styles.statLabel}>Total</div>
            <div className={styles.statValue}>{appointments.length}</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconGreen}`}>
            <CheckCircle size={22} />
          </div>
          <div>
            <div className={styles.statLabel}>Confirmed</div>
            <div className={styles.statValue}>{confirmed}</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconAmber}`}>
            <Clock size={22} />
          </div>
          <div>
            <div className={styles.statLabel}>Completed</div>
            <div className={styles.statValue}>{completed}</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.statIconRed}`}>
            <AlertCircle size={22} />
          </div>
          <div>
            <div className={styles.statLabel}>Canceled</div>
            <div className={styles.statValue}>{canceled}</div>
          </div>
        </div>
      </div>

      {/* Appointments list */}
      <div className={styles.dayView}>
        <div className={styles.dayViewHeader}>
          <span className={styles.dayViewTitle}>
            {view === "day" ? "Today's Schedule" : "Appointments"}
          </span>
          <span className={styles.dayViewCount}>
            {todayAppointments.length} appointment{todayAppointments.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className={styles.appointmentList}>
          {loading ? (
            <div className={styles.emptyState}>
              <div className="skeleton" style={{ width: "100%", height: 60, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: "100%", height: 60, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: "100%", height: 60 }} />
            </div>
          ) : appointments.length === 0 ? (
            <div className={styles.emptyState}>
              <CalendarIcon size={48} className={styles.emptyIcon} />
              <div className={styles.emptyTitle}>No appointments</div>
              <p className={styles.emptyText}>
                Your schedule is clear. Click the button below to book a new appointment.
              </p>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                <Plus size={18} />
                New Appointment
              </button>
            </div>
          ) : (
            appointments.map((apt) => (
              <div key={apt.id} className={styles.appointmentItem}>
                <div
                  className={styles.appointmentTime}
                  style={{ borderColor: getBorderColor(apt.status) }}
                >
                  <span className={styles.appointmentTimeStart}>
                    {format(new Date(apt.startTime), "h:mm a")}
                  </span>
                  <span className={styles.appointmentTimeEnd}>
                    {format(new Date(apt.endTime), "h:mm a")}
                  </span>
                </div>
                <div className={styles.appointmentDetails}>
                  <div className={styles.appointmentTitle}>
                    {apt.title} {getStatusBadge(apt.status)}
                  </div>
                  <div className={styles.appointmentPatient}>
                    <User size={14} />
                    {apt.patient.firstName} {apt.patient.lastName}
                    {apt.patient.phone && ` · ${apt.patient.phone}`}
                  </div>
                </div>
                <div className={styles.appointmentActions}>
                  {apt.status !== "CANCELED" && (
                    <Link
                      href={`/dashboard/consultation/${apt.id}`}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: "0.75rem", padding: "0.3rem 0.625rem" }}
                    >
                      <Stethoscope size={14} /> Consult
                    </Link>
                  )}
                  <button
                    className="btn-icon"
                    title="Edit"
                    onClick={() => handleEdit(apt)}
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="btn-icon"
                    title="Delete"
                    onClick={() => handleDelete(apt.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Appointment Modal */}
      {showModal && (
        <AppointmentModal
          appointment={editingAppointment}
          onClose={handleModalClose}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
