import { NextResponse } from 'next/server';
import { CASES, SPECIALTY_META } from '@/lib/gastroenterology/cases';
import {
  CONSULT_STEPS,
  GYNECOLOGY_CONSULT_STEPS,
  DEDUCTION_RULES,
  VETO_CATEGORIES,
} from '@/lib/gastroenterology/consultation';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json({
    cases: CASES.map((c) => ({
      id: c.id,
      specialty: c.specialty,
      title: c.title,
      ageGender: c.ageGender,
      chiefComplaintCard: c.chiefComplaintCard,
      patientName: c.patientName,
      disease: c.disease,
      consultDate: c.consultDate,
    })),
    specialties: SPECIALTY_META,
    deductionRules: DEDUCTION_RULES,
    vetoCategories: VETO_CATEGORIES,
    consultSteps: CONSULT_STEPS,
    gynecologyConsultSteps: GYNECOLOGY_CONSULT_STEPS,
  });
}
