import { useState } from 'react';
import { blockUser } from '../services/safetyService';

interface BlockButtonProps {
    blockerId: string;
    blockedId: string;
    onBlocked?: () => void;
}

export function BlockButton({
    blockerId,
    blockedId,
    onBlocked,
}: BlockButtonProps) {
    const [loading, setLoading] = useState(false);

    const handleBlock = async () => {
        if (!window.confirm('Are you sure you want to block this user?')) return;

        setLoading(true);
        try {
            await blockUser({
                blocker_id: blockerId,
                blocked_id: blockedId,
            });
            alert('User blocked.');
            onBlocked?.();
        } catch (err) {
            console.error('Block failed:', err);
            alert('Failed to block user.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleBlock}
            disabled={loading}
            className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
        >
            {loading ? 'Blocking...' : 'Block User'}
        </button>
    );
}