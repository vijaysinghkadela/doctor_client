// Follow-up suggestion engine
// Matches diagnosis keywords and appointment types against configurable rules

export interface FollowUpRule {
  id: string;
  trigger: string;
  daysAfter: number;
  description: string;
  isActive: boolean;
}

export interface FollowUpSuggestion {
  suggested: boolean;
  reason: string;
  daysAfter: number;
  suggestedDate: string;
  suggestedType: string;
}

export function suggestFollowUp(
  diagnosis: string,
  appointmentType: string,
  rules: FollowUpRule[]
): FollowUpSuggestion {
  const empty: FollowUpSuggestion = {
    suggested: false,
    reason: "",
    daysAfter: 0,
    suggestedDate: "",
    suggestedType: "",
  };

  if (!diagnosis && appointmentType !== "NEW_PATIENT") return empty;

  const activeRules = rules.filter((r) => r.isActive);
  const diagLower = (diagnosis || "").toLowerCase();

  for (const rule of activeRules) {
    const triggerLower = rule.trigger.toLowerCase();
    if (diagLower.includes(triggerLower) || appointmentType === rule.trigger) {
      const suggestedDate = new Date();
      suggestedDate.setDate(suggestedDate.getDate() + rule.daysAfter);

      return {
        suggested: true,
        reason: rule.description,
        daysAfter: rule.daysAfter,
        suggestedDate: suggestedDate.toISOString().split("T")[0],
        suggestedType: "FOLLOW_UP",
      };
    }
  }

  // Default for new patients
  if (appointmentType === "NEW_PATIENT") {
    const suggestedDate = new Date();
    suggestedDate.setDate(suggestedDate.getDate() + 30);
    return {
      suggested: true,
      reason: "New patient — standard 30-day follow-up recommended",
      daysAfter: 30,
      suggestedDate: suggestedDate.toISOString().split("T")[0],
      suggestedType: "FOLLOW_UP",
    };
  }

  return empty;
}

// Note templates per appointment type
export const NOTE_TEMPLATES: Record<
  string,
  { chiefComplaint: string; examination: string; diagnosis: string; treatmentPlan: string }
> = {
  CHECKUP: {
    chiefComplaint: "Routine health checkup",
    examination: "General: \nVitals: \nSystemic: ",
    diagnosis: "",
    treatmentPlan: "",
  },
  FOLLOW_UP: {
    chiefComplaint: "Follow-up for: ",
    examination: "Progress since last visit: \nCurrent symptoms: ",
    diagnosis: "",
    treatmentPlan: "Continue/modify medications: ",
  },
  NEW_PATIENT: {
    chiefComplaint: "",
    examination: "History: \nAllergies: \nMedications: \nFamily History: \nGeneral Exam: ",
    diagnosis: "",
    treatmentPlan: "",
  },
  CONSULTATION: {
    chiefComplaint: "",
    examination: "Relevant findings: ",
    diagnosis: "",
    treatmentPlan: "Recommended: ",
  },
  URGENT: {
    chiefComplaint: "Presenting complaint: ",
    examination: "Urgency assessment: \nVitals: \nExam: ",
    diagnosis: "",
    treatmentPlan: "Immediate actions: \nFollow-up: ",
  },
};
