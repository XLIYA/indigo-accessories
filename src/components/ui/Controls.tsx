import { type ComponentProps, type ReactNode, useState } from 'react'
import { AlertDialog, Dialog, Tooltip, Label as RadixLabel } from 'radix-ui'
import { LoaderCircle, X } from 'lucide-react'
export function Button({
  pending,
  children,
  ...props
}: ComponentProps<'button'> & { pending?: boolean }) {
  return (
    <button
      {...props}
      aria-busy={pending || undefined}
      disabled={pending || props.disabled}
    >
      {pending && <LoaderCircle className="spin" size={18} />}
      {children}
    </button>
  )
}
export function Input(props: ComponentProps<'input'>) {
  return (
    <input
      {...props}
      aria-label={
        props['aria-label'] ?? (props.type === 'search' ? props.placeholder : undefined)
      }
    />
  )
}
export function Textarea(props: ComponentProps<'textarea'>) {
  return <textarea rows={3} {...props} />
}
export function SelectField(props: ComponentProps<'select'>) {
  return <select dir="rtl" {...props} />
}
export function Label(props: ComponentProps<'label'>) {
  return <RadixLabel.Root {...props} />
}
export function Hint({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={420}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content className="tip" sideOffset={7}>
            {label}
            <Tooltip.Arrow />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
export function Sheet({
  title,
  children,
  trigger,
  side = false,
}: {
  title: string
  children: ReactNode
  trigger: ReactNode
  side?: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content
          dir="rtl"
          className={'indigo-sheet ' + (side ? 'side-sheet' : '')}
          aria-describedby={undefined}
          onClick={(e) => {
            if ((e.target as Element).closest('a')) setOpen(false)
          }}
        >
          <div className="sheet-heading">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button type="button" className="round-tool" aria-label="بستن">
                <X size={19} />
              </Button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Confirm({
  trigger,
  title,
  onAccept,
}: {
  trigger: ReactNode
  title: string
  onAccept: () => void
}) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="veil" />
        <AlertDialog.Content className="indigo-sheet confirm-sheet" dir="rtl">
          <AlertDialog.Title>{title}</AlertDialog.Title>
          <AlertDialog.Description>
            پیش از تأیید، انتخابت را بررسی کن.
          </AlertDialog.Description>
          <div className="panel-tools">
            <AlertDialog.Cancel className="button button-ghost">انصراف</AlertDialog.Cancel>
            <AlertDialog.Action onClick={onAccept} className="button button-dark">
              تأیید
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
export function Skeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="skeleton-grid" role="status" aria-label="در حال بارگذاری">
      {Array.from({ length: count }, (_, i) => (
        <div className="placeholder" key={i} />
      ))}
    </div>
  )
}
