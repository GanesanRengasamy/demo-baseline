import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { DialogComponent } from '@syncfusion/ej2-react-popups';
import type { KbArticle } from '../../types/knowledge';

export interface KbEscalateDialogProps {
  /** The article being escalated, or `null` when the dialog is closed. */
  article: KbArticle | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmation dialog shown before an article is escalated to a
 * request. Cancel, the close icon and ESC all route to `onCancel`.
 */
const KbEscalateDialog: FC<KbEscalateDialogProps> = ({
  article,
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useRef<DialogComponent | null>(null);
  const open = article !== null;

  useEffect(() => {
    if (!dialogRef.current) return;
    if (open && !dialogRef.current.visible) {
      dialogRef.current.show();
    } else if (!open && dialogRef.current.visible) {
      dialogRef.current.hide();
    }
  }, [open]);

  return (
    <DialogComponent
      ref={dialogRef}
      id="kb-escalate-dialog"
      header="Escalate to request"
      showCloseIcon
      closeOnEscape
      close={onCancel}
      width="440"
      visible={open}
      target=".app-shell__main"
      animationSettings={{ effect: 'Fade', duration: 200 }}
      footerTemplate={() => (
        <div className="e-dlg-footer-content">
          <ButtonComponent
            cssClass="btn btn--secondary"
            onClick={onCancel}
            aria-label="Cancel escalation"
          >
            Cancel
          </ButtonComponent>
          <ButtonComponent
            cssClass="btn btn--primary"
            onClick={onConfirm}
            aria-label="Confirm escalation"
          >
            Create request
          </ButtonComponent>
        </div>
      )}
    >
      <p>
        Create a request from “{article?.title}”? This will open a new
        request in the queue.
      </p>
    </DialogComponent>
  );
};

export default KbEscalateDialog;
