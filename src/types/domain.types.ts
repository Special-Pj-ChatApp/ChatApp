export type RevealState =
  | 'LOCKED_TIMER'
  | 'READY_TO_REVEAL'
  | 'PENDING_PARTNER'
  | 'REVEALED'

export interface UserProfile {
  id: string
  username: string
  avatarUrl?: string
  nativeLanguages: string[]
  learningLanguages: string[]
  interests: string[]
}

export interface PartnerSummary {
  id: string
  username: string
  avatarUrl?: string
  sharedTags: string[]
}

export interface ChatMessage {
  id: string
  roomId: string
  senderId: string
  content: string
  createdAt: string
}

export interface CallRoomProps {
  roomId: string
  currentUser: UserProfile
  partner: PartnerSummary
  zegoToken: string
  onLeaveOrNext: () => void
}
