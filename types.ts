export enum AppMode {
  SELECT_TYPE = 'SELECT_TYPE',
  CREATE = 'CREATE',
  VIEW = 'VIEW',
}

export enum GiftStage {
  LOCKED = 'LOCKED',
  UNBOXING = 'UNBOXING',
  READING = 'READING',
  CAKE = 'CAKE',
  WISH = 'WISH',
  BLOWING = 'BLOWING',
  CELEBRATION = 'CELEBRATION',
}

export interface GiftData {
  sender: string;
  recipient: string;
  message: string;
  originalMessage?: string; // To keep track if edited
  imageId?: number; // Index into BIRTHDAY_IMAGES preset array
  customImageUrl?: string; // Base64 data URL for user-uploaded photo
  openDate?: string; // ISO string
}

export interface BlessingResponse {
  blessing: string;
}

export interface PolishedMessageResponse {
  polishedMessage: string;
}