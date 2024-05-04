export interface ConfirmDialogProps  {
  title: React.ReactNode;
  content?: string | React.ReactNode;
  action: React.ReactNode;
  open: boolean;
  onClose: VoidFunction;
}
