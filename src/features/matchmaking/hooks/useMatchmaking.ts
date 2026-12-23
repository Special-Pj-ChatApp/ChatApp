import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../../../lib/supabase';
import {
  findOrEnqueueMatch,
  getMatchSessionById,
  leaveMatchQueue,
  updateMatchStatus,
} from '../api/matchmaking.api';
import type {
  MatchmakingUIState,
  MatchQueueRow,
  MatchSession,
} from '../types/matchmaking.types';

export function useMatchmaking(userId: string | undefined) {
  const [state, setState] = useState<MatchmakingUIState>('idle');
  const [session, setSession] = useState<MatchSession | null>(null);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    setWaitSeconds(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setWaitSeconds((prev) => prev + 1);
    }, 1000);
  }, []);

  const subscribeToQueue = useCallback(
    (uid: string) => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }

      const channel = supabase
        .channel(`match_queue:${uid}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'match_queue',
            filter: `user_id=eq.${uid}`,
          },
          async (payload) => {
            const row = payload.new as MatchQueueRow;
            if (row.status === 'matched' && row.matched_session_id) {
              try {
                const fullSession = await getMatchSessionById(row.matched_session_id);
                cleanup();
                setSession(fullSession);
                setState('matched');
              } catch (err) {
                cleanup();
                setError(err instanceof Error ? err.message : 'Failed to load match.');
                setState('error');
              }
            }
          }
        )
        .subscribe();

      channelRef.current = channel;
    },
    [cleanup]
  );

  const startSearch = useCallback(async () => {
    if (!userId) {
      setError('You must be signed in to start matching.');
      setState('error');
      return;
    }

    setError(null);
    setSession(null);
    setState('searching');
    startTimer();

    // Subscribe BEFORE/while calling RPC so we never miss a fast match
    subscribeToQueue(userId);

    try {
      const result = await findOrEnqueueMatch();
      if (result.status === 'matched') {
        const fullSession = await getMatchSessionById(result.session_id);
        cleanup();
        setSession(fullSession);
        setState('matched');
      }
    } catch (err) {
      cleanup();
      setError(err instanceof Error ? err.message : 'Matchmaking failed.');
      setState('error');
    }
  }, [userId, startTimer, subscribeToQueue, cleanup]);

  const cancelSearch = useCallback(async () => {
    cleanup();
    setWaitSeconds(0);
    setError(null);
    setState('idle');

    if (userId) {
      try {
        await leaveMatchQueue(userId);
      } catch (err) {
        console.error(err);
      }
    }
  }, [userId, cleanup]);

  const endCurrentSession = useCallback(async () => {
    if (!session) return;
    try {
      await updateMatchStatus(session.id, 'ended');
    } finally {
      setSession(null);
      setState('idle');
      setWaitSeconds(0);
    }
  }, [session]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    state,
    session,
    waitSeconds,
    error,
    startSearch,
    cancelSearch,
    endCurrentSession,
  };
}