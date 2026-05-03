import { Patient } from './types';

export const mockPatients: Patient[] = [
  {
    name: "Sarah Jenkins",
    age: 42,
    gender: "Female",
    symptoms: "Acute chest pain, shortness of breath, radiant pain in left arm",
    triagePriority: "Critical",
    status: "Treating"
  },
  {
    name: "Marcus Vane",
    age: 28,
    gender: "Male",
    symptoms: "Severe abdominal pain, localized in right lower quadrant, nausea",
    triagePriority: "Critical",
    status: "Triage"
  },
  {
    name: "Elena Rossi",
    age: 35,
    gender: "Female",
    symptoms: "High fever (103F), persistent vomiting, dehydration",
    triagePriority: "Medium",
    status: "Waiting"
  },
  {
    name: "Julian Vane",
    age: 56,
    gender: "Male",
    symptoms: "Minor laceration on left forearm, bleeding controlled",
    triagePriority: "Low",
    status: "Waiting"
  },
  {
    name: "Sarah Miller",
    age: 24,
    gender: "Female",
    symptoms: "Sprained ankle, swelling, moderate pain",
    triagePriority: "Low",
    status: "Waiting"
  }
];
