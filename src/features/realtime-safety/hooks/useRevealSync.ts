import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import type { RevealStage, RevealBroadcastEvent } from '../../../types/app.types';
import { createRevealChannel, sendRevealEvent } from '../services/realtimeService';

export function useRevealSync(
    sessionId: string,
    currentUserId: string,
    isUserA?: boolean
) {
    const [stage, setStage] = useState<RevealStage>('blurred');
    const [incomingRequest, setIncomingRequest] = useState(false);
    const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

    useEffect(() => {
        if (!sessionId) return;

        const channel = createRevealChannel(sessionId, (event: RevealBroadcastEvent) => {
            if (event.sender_id === currentUserId) return;

            if (event.type === 'REVEAL_REQUEST') {
                setStage('requested');
                setIncomingRequest(true);
            } else if (event.type === 'REVEAL_ACCEPT') {
                setStage('revealed');
                setIncomingRequest(false);
            } else if (event.type === 'REVEAL_DECLINE') {
                setStage('declined');
                setIncomingRequest(false);
            }
        });

        channelRef.current = channel;

        return () => {
            supabase.removeChannel(channel);
            channelRef.current = null;
        };
    }, [sessionId, currentUserId]);

    const sendAction = async (type: RevealBroadcastEvent['type']) => {
        if (!channelRef.current) return;

        const event: RevealBroadcastEvent = {
            type,
            session_id: sessionId,
            sender_id: currentUserId,
            timestamp: new Date().toISOString(),
        };

        await sendRevealEvent(channelRef.current, event);

        // Role 3 ရဲ့ sessions table ထဲက consent column ကိုပါ update လုပ်မယ်
        if (type === 'REVEAL_ACCEPT' && typeof isUserA === 'boolean') {
            const column = isUserA ? 'user_a_reveal_consent' : 'user_b_reveal_consent';
            await supabase
                .from('sessions')
                .update({ [column]: true })
                .eq('id', sessionId);
        }

        if (type === 'REVEAL_REQUEST') setStage('requested');
        if (type === 'REVEAL_ACCEPT') {
            setStage('revealed');
            setIncomingRequest(false);
        }
        if (type === 'REVEAL_DECLINE') {
            setStage('declined');
            setIncomingRequest(false);
        }
    };

    return {
        stage,
        incomingRequest,
        requestReveal: () => sendAction('REVEAL_REQUEST'),
        acceptReveal: () => sendAction('REVEAL_ACCEPT'),
        declineReveal: () => sendAction('REVEAL_DECLINE'),
    };
}