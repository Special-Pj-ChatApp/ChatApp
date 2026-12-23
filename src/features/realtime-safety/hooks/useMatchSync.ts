import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export interface DbSession {
    id: string;
    user_a: string;
    user_b: string;
    room_name: string;
    match_score: number;
    status: 'active' | 'ended' | 'aborted';
    reveal_unlock_at: string;
    user_a_reveal_consent: boolean;
    user_b_reveal_consent: boolean;
    started_at: string;
    ended_at: string | null;
}

export function useMatchSync(currentUserId: string) {
    const [matchedSession, setMatchedSession] = useState<DbSession | null>(null);

    useEffect(() => {
        if (!currentUserId) return;

        const channel = supabase
            .channel(`match:${currentUserId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'sessions',
                },
                (payload) => {
                    const session = payload.new as DbSession;
                    if (session.user_a === currentUserId || session.user_b === currentUserId) {
                        setMatchedSession(session);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [currentUserId]);

    return { matchedSession, clearMatch: () => setMatchedSession(null) };
}