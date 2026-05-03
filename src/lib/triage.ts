export type TriageLevel = 'Low' | 'Medium' | 'Critical';

interface TriageResult {
  level: TriageLevel;
  reason: string;
  suggestedAction: string;
}

const URGENT_SYMPTOMS = [
  'chest pain', 'shortness of breath', 'unconscious', 'heavy bleeding',
  'seizure', 'stroke symptoms', 'severe burn', 'head injury'
];

const MEDIUM_SYMPTOMS = [
  'high fever', 'broken bone', 'persistent vomiting', 'severe abdominal pain',
  'dehydration', 'allergic reaction'
];

export function ruleInformationTriage(symptoms: string): TriageResult {
  const lowSymptoms = symptoms.toLowerCase();
  
  if (URGENT_SYMPTOMS.some(s => lowSymptoms.includes(s))) {
    return {
      level: 'Critical',
      reason: 'Life-threatening symptoms detected.',
      suggestedAction: 'Immediate medical intervention / Resuscitation bay.'
    };
  }

  if (MEDIUM_SYMPTOMS.some(s => lowSymptoms.includes(s))) {
    return {
      level: 'Medium',
      reason: 'Acute symptoms requiring urgent stabilization.',
      suggestedAction: 'Prioritized nursing assessment / Imaging.'
    };
  }

  return {
    level: 'Low',
    reason: 'Non-emergency symptoms detected.',
    suggestedAction: 'Standard waiting room / Routine assessment.'
  };
}
