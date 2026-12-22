// Adjust path if your client file in src/lib/ has a different name
import { supabase } from '../../../lib/supabase';
import type {
  FindOrEnqueueResult,
  MatchSession,
  MatchStatus,
  RevealState,
} from '../types/matchmaking.types';

/**
 * Enqueues the signed-in user and attempts an atomic reciprocal match.
 */
export async function findOrEnqueueMatch(): Promise<FindOrEnqueueResult> {
  const { data, error } = await supabase.rpc('find_or_enqueue_match');

  if (error) {
    throw new Error(`Matchmaking RPC failed: ${error.message}`);
  }

  return data as FindOrEnqueueResult;
}

/**
 * Removes the current user from the waiting queue.
 */
export async function leaveMatchQueue(userId: string): Promise<void> {
  const { error } = await supabase
    .from('match_queue')
    .delete()
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Failed to leave queue: ${error.message}`);
  }
}

/**
 * Fetches a full MatchSession row matching Role 4's interface.
 */
export async function getMatchSessionById(sessionId: string): Promise<MatchSession> {
  const { data, error } = await supabase
    .from('match_sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (error) {
    throw new Error(`Failed to load match session: ${error.message}`);
  }

  return data as MatchSession;
}

/**
 * Updates session status (e.g. 'matched' -> 'active').
 */
export async function updateMatchStatus(
  sessionId: string,
  status: MatchStatus
): Promise<MatchSession> {
  const payload: { status: MatchStatus; ended_at?: string | null } = { status };
  if (status === 'ended' || status === 'cancelled') {
    payload.ended_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('match_sessions')
    .update(payload)
    .eq('id', sessionId)
    .select('*')
    .single();

  if (error) {
    throw new Error(`Failed to update match status: ${error.message}`);
  }

  return data as MatchSession;
}

/**
 * Fetches the initial RevealState row created alongside the session.
 */
export async function getRevealState(sessionId: string): Promise<RevealState> {
  const { data, error } = await supabase
    .from('reveal_states')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  if (error) {
    throw new Error(`Failed to load reveal state: ${error.message}`);
  }

  return data as RevealState;
}