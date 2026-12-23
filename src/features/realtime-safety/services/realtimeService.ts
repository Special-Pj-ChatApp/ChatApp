import { supabase } from '../../../lib/supabase';
import type { RevealBroadcastEvent } from '../../../types/app.types';

export function createRevealChannel(
    sessionId: string,
    onEvent: (event: RevealBroadcastEvent) => void
) {
    const channel = supabase.channel(`reveal:${sessionId}`, {
        config: { broadcast: { self: false } },
    });

    channel
        .on('broadcast', { event: 'reveal-action' }, ({ payload }) => {
            onEvent(payload as RevealBroadcastEvent);
        })
        .subscribe();

    return channel;
}

export async function sendRevealEvent(
    channel: ReturnType<typeof supabase.channel>,
    event: RevealBroadcastEvent
) {
    await channel.send({
        type: 'broadcast',
        event: 'reveal-action',
        payload: event,
    });
}