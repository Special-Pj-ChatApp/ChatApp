// Adjust path to wherever Role 4's shared types file lives in src/types/
import type {
  MatchSession,
  MatchStatus,
  RevealState,
  UserProfile,
} from '../../../types/app.types';

export type QueueStatus = 'searching' | 'matched' | 'cancelled';

export interface MatchQueueRow {
  user_id: string;
  status: QueueStatus;
  enqueued_at: string;
  matched_session_id: string | null;
}

export type FindOrEnqueueResult =
  | { status: 'searching' }
  | {
      status: 'matched';
      session_id: string;
      room_id: string;
      matched_skills: string[];
    };

export type MatchmakingUIState = 'idle' | 'searching' | 'matched' | 'error';

export type { MatchSession, MatchStatus, RevealState, UserProfile };