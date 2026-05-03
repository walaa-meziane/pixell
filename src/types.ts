export type TriageLevel = 'Low' | 'Medium' | 'Critical';
export type PatientStatus = 'Waiting' | 'Triage' | 'Treating' | 'Discharged';

export interface Patient {
  id?: string;
  name: string;
  age: number;
  gender: string;
  symptoms: string;
  triagePriority: TriageLevel;
  status: PatientStatus;
  createdAt?: any;
  updatedAt?: any;
}

export interface MedicalRecord {
  id?: string;
  patientId: string;
  doctorId: string;
  symptoms: string;
  diagnosis: string;
  triageLevel: TriageLevel;
  blockchainHash: string;
  previousHash: string;
  timestamp: any;
}

export interface DiagnosisSuggestion {
  condition: string;
  probability: number;
  explanation: string;
  priority: string;
}
