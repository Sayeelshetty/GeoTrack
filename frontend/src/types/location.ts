
export interface LocationRecord {
  id: string;
  user_identifier: string;
  latitude: string;
  longitude: string;
  accuracy: number | null;
  timestamp: string;
}

export interface CreateLocationPayload {
  user_identifier: string;
  latitude: number;
  longitude: number;
  accuracy?: number | null;
}
