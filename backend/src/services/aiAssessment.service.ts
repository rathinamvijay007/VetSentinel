export interface AIAssessmentInput {
  symptoms: string[];
  species: string;
  age?: string;
  description?: string;
}

export interface AIAssessmentOutput {
  suspectedCondition: string;
  confidence: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  summary: string;
  symptoms: string[];
  recommendedAction: string;
  disclaimer: string;
}

export class AIAssessmentService {
  public static async assessCase(input: AIAssessmentInput): Promise<AIAssessmentOutput> {
    const syms = input.symptoms.map(s => s.toLowerCase());
    const desc = (input.description || '').toLowerCase();

    let suspectedCondition = 'Suspected Viral Infection';
    let confidence = 0.85;
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'HIGH';
    let recommendedAction = 'Immediate isolation and veterinarian examination.';
    let summary = 'Highly contagious infection requiring immediate isolation and intervention.';

    if (syms.some(s => s.includes('nodule') || s.includes('skin')) || desc.includes('nodule') || desc.includes('lumpy')) {
      suspectedCondition = 'Lumpy Skin Disease';
      confidence = 0.92;
      riskLevel = 'HIGH';
      summary = 'Highly contagious viral infection characterized by cutaneous skin nodules, fever, and reduced milk yield.';
      recommendedAction = 'Quarantine affected animal immediately. Administer supportive antipyretics and notify district command.';
    } else if (syms.some(s => s.includes('lame') || s.includes('foot') || s.includes('mouth')) || desc.includes('blister')) {
      suspectedCondition = 'Foot and Mouth Disease (FMD)';
      confidence = 0.88;
      riskLevel = 'CRITICAL';
      summary = 'Acute, highly contagious viral disease affecting cloven-hoofed animals.';
      recommendedAction = 'Strict ring vaccination and movement restriction required.';
    } else if (syms.some(s => s.includes('fever') || s.includes('appetite'))) {
      suspectedCondition = 'Bovine Respiratory Disease Complex';
      confidence = 0.80;
      riskLevel = 'MEDIUM';
      summary = 'Multifactorial respiratory illness common in young livestock.';
      recommendedAction = 'Isolate in dry sheltered stall and monitor temperature twice daily.';
    }

    return {
      suspectedCondition,
      confidence,
      riskLevel,
      summary,
      symptoms: input.symptoms,
      recommendedAction,
      disclaimer: 'AI-assisted preliminary assessment — veterinarian confirmation required.',
    };
  }
}
