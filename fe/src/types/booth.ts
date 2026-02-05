export interface Booth {
  boothId: number;
  boothName: string;
  description: string;
  locationCode: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  openTime: string;
  closeTime: string;
  waitingTeams: number;
}

export interface BoothListResponse {
  status: string;
  message: string;
  data: Booth[];
}

export interface BoothResponse {
  status: string;
  message: string;
  data: Booth;
}

export interface CreateBoothRequest {
  boothName: string;
  description: string;
  locationCode: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  openTime: string;
  closeTime: string;
}

export interface UpdateBoothRequest {
  boothName?: string;
  description?: string;
  locationCode?: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  openTime?: string;
  closeTime?: string;
}
