import { useState } from 'react';
import { submitReport, type ReportReason } from '../services/safetyService';

interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    sessionId: string | null;
    reporterId: string;
    reportedId: string;
}

const REASONS: { value: ReportReason; label: string }[] = [
    { value: 'harassment', label: 'Harassment' },
    { value: 'inappropriate_content', label: 'Inappropriate Content' },
    { value: 'spam_or_scam', label: 'Spam or Scam' },
    { value: 'underage_user', label: 'Underage User' },
    { value: 'other', label: 'Other' },
];

export function ReportModal({
    isOpen,
    onClose,
    sessionId,
    reporterId,
    reportedId,
}: ReportModalProps) {
    const [reason, setReason] = useState<ReportReason>('harassment');
    const [details, setDetails] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await submitReport({
                session_id: sessionId,
                reporter_id: reporterId,
                reported_id: reportedId,
                reason,
                details,
            });
            setDetails('');
            onClose();
            alert('Report submitted successfully.');
        } catch (err) {
            console.error('Report failed:', err);
            alert('Failed to submit report.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            >
                <h2 className="mb-4 text-lg font-semibold text-gray-900">Report User</h2>

                <label className="mb-1 block text-sm font-medium text-gray-700">
                    Reason
                </label>
                <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value as ReportReason)}
                    className="mb-4 w-full rounded-lg border border-gray-300 p-2 text-sm"
                >
                    {REASONS.map((r) => (
                        <option key={r.value} value={r.value}>
                            {r.label}
                        </option>
                    ))}
                </select>

                <label className="mb-1 block text-sm font-medium text-gray-700">
                    Details (optional)
                </label>
                <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    rows={3}
                    placeholder="Describe what happened..."
                    className="mb-4 w-full rounded-lg border border-gray-300 p-2 text-sm"
                />

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {submitting ? 'Sending...' : 'Submit Report'}
                    </button>
                </div>
            </form>
        </div>
    );
}