import { supabase } from '../../../lib/supabase';

export type ReportReason =
    | 'harassment'
    | 'inappropriate_content'
    | 'spam_or_scam'
    | 'underage_user'
    | 'other';

export interface SubmitReportInput {
    session_id: string | null;
    reporter_id: string;
    reported_id: string;
    reason: ReportReason;
    details?: string;
}

export interface BlockUserInput {
    blocker_id: string;
    blocked_id: string;
}

export async function submitReport(payload: SubmitReportInput) {
    const { data, error } = await supabase
        .from('reports')
        .insert({
            session_id: payload.session_id,
            reporter_id: payload.reporter_id,
            reported_id: payload.reported_id,
            reason: payload.reason,
            details: payload.details ?? '',
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function blockUser(payload: BlockUserInput) {
    const { data, error } = await supabase
        .from('blocks')
        .insert({
            blocker_id: payload.blocker_id,
            blocked_id: payload.blocked_id,
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}