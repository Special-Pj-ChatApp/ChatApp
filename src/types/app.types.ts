// 1. User Profile
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'native';

export interface SkillTag {
    id: string;
    name: string;
    category: string;
    level?: SkillLevel;
}

export interface UserProfile {
    id: string;
    username: string;
    avatar_url: string | null;
    bio?: string;
    interests: string[];
    teach_skills: SkillTag[];
    learn_skills: SkillTag[];
    is_online: boolean;
    created_at: string;
    updated_at: string;
}

// 2. Match Session
export type MatchStatus =
    | 'searching'
    | 'matched'
    | 'active'
    | 'ended'
    | 'cancelled';

export interface MatchSession {
    id: string;
    room_id: string;
    user_a_id: string;
    user_b_id: string;
    matched_skills: string[];
    status: MatchStatus;
    started_at: string;
    ended_at: string | null;
}

// 3. Progressive Face Reveal
export type RevealStage =
    | 'blurred'
    | 'requested'
    | 'revealed'
    | 'declined';

export interface RevealState {
    session_id: string;
    stage: RevealStage;
    user_a_consent: boolean;
    user_b_consent: boolean;
    unlock_at: string | null;
    updated_at: string;
}

export interface RevealBroadcastEvent {
    type: 'REVEAL_REQUEST' | 'REVEAL_ACCEPT' | 'REVEAL_DECLINE';
    session_id: string;
    sender_id: string;
    timestamp: string;
}

// 4. Safety, Reports & Blocks
export type ReportReason =
    | 'harassment'
    | 'inappropriate_content'
    | 'spam_or_scam'
    | 'underage_user'
    | 'other';

export interface ReportPayload {
    session_id: string;
    reporter_id: string;
    reported_user_id: string;
    reason: ReportReason;
    description?: string;
    created_at?: string;
}

export interface BlockUserPayload {
    blocker_id: string;
    blocked_user_id: string;
    reason?: string;
}