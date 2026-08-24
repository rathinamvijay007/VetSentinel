export type EmergencyIntakeChannel = 'WEB' | 'FIELD_AGENT' | 'SMS' | 'IVR' | 'CALL_CENTER' | 'GOVERNMENT';

export interface EmergencyIntakeData {
  channel: EmergencyIntakeChannel;
  farmerId: string;
  livestockId: string;
  fieldAgentId?: string;
  symptoms: string[];
  description: string;
  latitude: number;
  longitude: number;
}

export class EmergencyIntakeService {
  public static normalizeIntake(data: EmergencyIntakeData) {
    return {
      sourceChannel: data.channel,
      isOfflineRelay: data.channel === 'FIELD_AGENT' || data.channel === 'SMS' || data.channel === 'IVR',
      farmerId: data.farmerId,
      livestockId: data.livestockId,
      fieldAgentId: data.fieldAgentId || null,
      symptoms: data.symptoms,
      description: data.description,
      latitude: data.latitude,
      longitude: data.longitude,
      receivedAt: new Date(),
    };
  }
}
