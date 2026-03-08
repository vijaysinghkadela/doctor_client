"use client";

import { useState } from "react";
import { Save, Calendar, Shield, User } from "lucide-react";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    clinicName: "ClinicFlow Medical Practice",
    doctorName: "",
    specialty: "General Medicine",
    phone: "",
    address: "",
    defaultDuration: "30",
    workStart: "09:00",
    workEnd: "17:00",
    calendarSync: true,
    reminderEmail: true,
    reminderBefore: "30",
  });

  const handleSave = () => {
    // Save to localStorage or API
    localStorage.setItem("clinicSettings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const sectionStyle: React.CSSProperties = {
    background: "var(--bg-primary)",
    border: "1px solid var(--border-color)",
    borderRadius: "var(--radius-lg)",
    padding: "1.5rem",
    marginBottom: "1.5rem",
  };

  const titleStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "1rem",
    fontWeight: "600",
    marginBottom: "1.25rem",
    paddingBottom: "0.75rem",
    borderBottom: "1px solid var(--gray-100)",
  };

  return (
    <div style={{ maxWidth: 680 }}>
      {/* Clinic Info */}
      <div style={sectionStyle}>
        <h3 style={titleStyle}>
          <User size={20} color="var(--primary-500)" /> Clinic Information
        </h3>
        <div className="form-group">
          <label>Clinic Name</label>
          <input
            type="text"
            value={settings.clinicName}
            onChange={(e) => setSettings({ ...settings, clinicName: e.target.value })}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Doctor Name</label>
            <input
              type="text"
              value={settings.doctorName}
              onChange={(e) => setSettings({ ...settings, doctorName: e.target.value })}
              placeholder="Dr. John Smith"
            />
          </div>
          <div className="form-group">
            <label>Specialty</label>
            <input
              type="text"
              value={settings.specialty}
              onChange={(e) => setSettings({ ...settings, specialty: e.target.value })}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              placeholder="123 Medical Ave"
            />
          </div>
        </div>
      </div>

      {/* Schedule Preferences */}
      <div style={sectionStyle}>
        <h3 style={titleStyle}>
          <Calendar size={20} color="var(--primary-500)" /> Schedule Preferences
        </h3>
        <div className="form-row">
          <div className="form-group">
            <label>Default Appointment Duration (min)</label>
            <select
              value={settings.defaultDuration}
              onChange={(e) => setSettings({ ...settings, defaultDuration: e.target.value })}
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">1 hour</option>
            </select>
          </div>
          <div className="form-group">
            <label>Reminder Before (min)</label>
            <select
              value={settings.reminderBefore}
              onChange={(e) => setSettings({ ...settings, reminderBefore: e.target.value })}
            >
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Work Day Start</label>
            <input
              type="time"
              value={settings.workStart}
              onChange={(e) => setSettings({ ...settings, workStart: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Work Day End</label>
            <input
              type="time"
              value={settings.workEnd}
              onChange={(e) => setSettings({ ...settings, workEnd: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Integrations */}
      <div style={sectionStyle}>
        <h3 style={titleStyle}>
          <Shield size={20} color="var(--primary-500)" /> Integrations & Privacy
        </h3>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 0", borderBottom: "1px solid var(--gray-100)" }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: "0.875rem" }}>Google Calendar Sync</div>
            <div style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
              Automatically sync appointments to your Google Calendar
            </div>
          </div>
          <label style={{ position: "relative", display: "inline-block", width: 48, height: 26 }}>
            <input
              type="checkbox"
              checked={settings.calendarSync}
              onChange={(e) => setSettings({ ...settings, calendarSync: e.target.checked })}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span
              style={{
                position: "absolute",
                cursor: "pointer",
                inset: 0,
                background: settings.calendarSync ? "var(--primary-500)" : "var(--gray-300)",
                borderRadius: 26,
                transition: "background 0.2s",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  width: 20,
                  height: 20,
                  background: "white",
                  borderRadius: "50%",
                  top: 3,
                  left: settings.calendarSync ? 25 : 3,
                  transition: "left 0.2s",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                }}
              />
            </span>
          </label>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 0" }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: "0.875rem" }}>Email Reminders</div>
            <div style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
              Send appointment reminders (requires email integration)
            </div>
          </div>
          <label style={{ position: "relative", display: "inline-block", width: 48, height: 26 }}>
            <input
              type="checkbox"
              checked={settings.reminderEmail}
              onChange={(e) => setSettings({ ...settings, reminderEmail: e.target.checked })}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span
              style={{
                position: "absolute",
                cursor: "pointer",
                inset: 0,
                background: settings.reminderEmail ? "var(--primary-500)" : "var(--gray-300)",
                borderRadius: 26,
                transition: "background 0.2s",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  width: 20,
                  height: 20,
                  background: "white",
                  borderRadius: "50%",
                  top: 3,
                  left: settings.reminderEmail ? 25 : 3,
                  transition: "left 0.2s",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                }}
              />
            </span>
          </label>
        </div>
      </div>

      {/* Save */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
        {saved && (
          <span style={{ color: "var(--emerald-500)", fontSize: "0.875rem", alignSelf: "center" }}>
            ✓ Settings saved
          </span>
        )}
        <button className="btn btn-primary" onClick={handleSave}>
          <Save size={18} /> Save Settings
        </button>
      </div>
    </div>
  );
}
