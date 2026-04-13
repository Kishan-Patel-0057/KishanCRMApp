interface ConfirmModalProps {
  userName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export function ConfirmModal({ userName, onConfirm, onCancel, loading }: ConfirmModalProps) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-modal__icon">⚠️</div>
        <h2>Delete {userName}?</h2>
        <p>This cannot be undone. Records owned by this user will be unassigned.</p>
        <div className="modal__actions">
          <button type="button" className="ghost-button" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn-danger-confirm" onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
