import { useId, type JSX, type ReactNode } from "react";

import type { AlertAction } from "./alert";
import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { Popover, type PopoverProps } from "./popover";
import { useStyles } from "./internal/styles";
import confirmationDialogCss from "./styles/confirmation-dialog.css?inline";

export interface ConfirmationDialogProps extends Omit<PopoverProps, "children" | "aria-label"> {
  /** What is being asked. */
  title?: ReactNode;
  /** More about it, under the title. */
  message?: ReactNode;
  /**
   * The choices, as a stack of pills. As on iOS, a `cancel` one isn't shown: pressing outside the dialog or
   * Escape is the way to cancel, and runs its `onSelect`. A `destructive` one is red.
   */
  actions: AlertAction[];
  /** Names the dialog for assistive technology. It's the title when that is a string, and the trigger's label when it has one. */
  "aria-label"?: string;
}

/**
 * The iOS confirmation dialog on an iPhone: a popover that comes out of its trigger, with a
 * stack of pill actions under a title and a message. It closes when an action is chosen, and
 * is cancelled by a press outside or Escape.
 */
export function ConfirmationDialog({
  title,
  message,
  actions,
  "aria-label": ariaLabel,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  label,
  ...rest
}: ConfirmationDialogProps): JSX.Element {
  useStyles(["confirmation-dialog", confirmationDialogCss]);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const messageId = useId();
  const cancel = actions.find((action) => action.role === "cancel");
  const shown = actions.filter((action) => action.role !== "cancel");
  const name = ariaLabel ?? (typeof title === "string" ? title : undefined) ?? (typeof label === "string" ? label : undefined) ?? "Options";

  return (
    <Popover
      {...rest}
      label={label}
      aria-label={name}
      aria-describedby={message == null ? undefined : messageId}
      className={cx("lg-confirm", className)}
      open={open}
      onOpenChange={(next) => {
        // Closing without choosing is what cancel is for. A disabled one doesn't run, but the dialog
        // still closes: cancel isn't shown, so nothing would say why it stayed.
        if (!next && open && !cancel?.disabled) cancel?.onSelect?.([]);
        setOpen(next);
      }}
    >
      {title == null && message == null ? null : (
        <div className="lg-confirm-text">
          {title == null ? null : <h2 className="lg-confirm-title">{title}</h2>}
          {message == null ? null : <p id={messageId} className="lg-confirm-message">{message}</p>}
        </div>
      )}
      <div className="lg-confirm-actions">
        {shown.map((action, index) => (
          <button
            key={index}
            type="button"
            className="lg-confirm-action"
            data-destructive={action.role === "destructive" ? "" : undefined}
            disabled={action.disabled}
            onClick={() => {
              action.onSelect?.([]);
              setOpen(false);
            }}
          >
            {action.label}
          </button>
        ))}
      </div>
    </Popover>
  );
}
