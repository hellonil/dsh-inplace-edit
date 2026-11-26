/** Turn-tail control that edits one human prompt and resends it in the same session. */
import { useState } from 'react'

const STYLE = `
.dsh-inplace-edit {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin-top: 8px;
}
.dsh-inplace-edit button,
.dsh-inplace-edit textarea {
  font: inherit;
}
.dsh-inplace-edit-open {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(28px + var(--dsh-content-font-delta, 0px));
  height: calc(28px + var(--dsh-content-font-delta, 0px));
  padding: 6px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.dsh-inplace-edit-open svg {
  width: calc(16px + var(--dsh-content-font-delta, 0px));
  height: calc(16px + var(--dsh-content-font-delta, 0px));
}
.dsh-inplace-edit-open[aria-disabled='true'] {
  cursor: default;
  opacity: 0.4;
}
@media (hover: hover) {
  .dsh-inplace-edit-open:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-secondary);
  }
  .dsh-inplace-edit-open[aria-disabled='true']:hover {
    background: transparent;
    color: var(--dsw-alias-label-tertiary);
  }
}
.dsh-inplace-edit-panel {
  box-sizing: border-box;
  width: 100%;
  padding: 16px;
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-specific-bubble, var(--dsw-alias-background-secondary));
}
.dsh-inplace-edit-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 96px;
  resize: vertical;
  padding: 12px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dsw-alias-border-secondary, transparent);
  background: var(--dsw-alias-background-primary, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-inplace-edit-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
}
.dsh-inplace-edit-notice,
.dsh-inplace-edit-error {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: var(--dsh-content-font-size-secondary, 13px);
}
.dsh-inplace-edit-error {
  margin-top: 8px;
  color: var(--dsw-alias-label-primary);
}
.dsh-inplace-edit-buttons {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.dsh-inplace-edit-buttons button {
  border-radius: var(--dsw-radius-md, 8px);
  padding: 6px 12px;
  cursor: pointer;
}
.dsh-inplace-edit-cancel {
  border: 1px solid var(--dsw-alias-border-secondary, transparent);
  background: transparent;
  color: var(--dsw-alias-label-primary);
}
.dsh-inplace-edit-send {
  border: 0;
  background: var(--dsw-alias-background-accent, #4d6bfe);
  color: var(--dsw-alias-label-on-accent, #fff);
}
.dsh-inplace-edit-send:disabled,
.dsh-inplace-edit-cancel:disabled {
  cursor: default;
  opacity: 0.55;
}
`

interface ContentBlock {
  readonly type: string
  readonly text?: string
}

interface UserPrompt {
  readonly seq: number
  readonly content: readonly ContentBlock[]
}

interface ChatNode {
  readonly kind?: string
  readonly visibility?: string
  readonly data?: {
    readonly source?: { readonly kind?: string }
    readonly seq?: number
    readonly content?: readonly ContentBlock[]
  }
}

interface ChatSnapshot {
  readonly locations?: { getTurn?: (turn: number) => readonly string[] }
  readonly nodes?: { get?: (key: string) => ChatNode | undefined }
}

interface EditResult {
  readonly ok: boolean
  readonly error?: { readonly message?: string }
}

interface TailProps {
  readonly turn: { readonly turn: number }
  readonly useChat: <T>(select: (snapshot: ChatSnapshot) => T) => T
  readonly useSession: <T>(select: (snapshot: { readonly running: boolean }) => T) => T
  readonly t: (key: string) => string
  readonly sessionId: string
  readonly edit: (targetSeq: number, content: readonly ContentBlock[]) => Promise<EditResult>
}

/** Last visible human prompt that belongs to this turn. */
function promptForTurn(snapshot: ChatSnapshot, turn: number): UserPrompt | undefined {
  const keys = snapshot.locations?.getTurn?.(turn)
  if (keys === undefined) return undefined
  let found: UserPrompt | undefined
  for (const key of keys) {
    const node = snapshot.nodes?.get?.(key)
    if (node?.kind !== 'user' || node.visibility === 'hidden') continue
    const data = node.data
    if (data?.source?.kind !== 'user' || typeof data.seq !== 'number' || data.content === undefined) continue
    found = { seq: data.seq, content: data.content }
  }
  return found
}

function textOf(content: readonly ContentBlock[]): string {
  return content.filter(block => block.type === 'text').map(block => block.text ?? '').join('')
}

function EditPanel({ prompt, running, t, onClose, edit }: {
  readonly prompt: UserPrompt
  readonly running: boolean
  readonly t: TailProps['t']
  readonly onClose: () => void
  readonly edit: TailProps['edit']
}) {
  const [draft, setDraft] = useState(textOf(prompt.content))
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const send = (): void => {
    if (sending || running || draft.trim().length === 0) return
    setSending(true)
    setError(null)
    const content = [
      { type: 'text', text: draft },
      ...prompt.content.filter(block => block.type !== 'text'),
    ]
    void edit(prompt.seq, content).then((result) => {
      if (!result.ok) {
        setError(result.error?.message ?? t('edit.failed'))
        setSending(false)
        return
      }
      onClose()
    }, (failure: unknown) => {
      setError(failure instanceof Error ? failure.message : t('edit.failed'))
      setSending(false)
    })
  }
  return (
    <div className="dsh-inplace-edit-panel" data-inplace-edit>
      <textarea
        className="dsh-inplace-edit-input"
        aria-label={t('edit.label')}
        value={draft}
        disabled={sending}
        onChange={event => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            send()
          }
          if (event.key === 'Escape' && !sending) onClose()
        }}
      />
      <div className="dsh-inplace-edit-footer">
        <p className="dsh-inplace-edit-notice">{t('edit.notice')}</p>
        <div className="dsh-inplace-edit-buttons">
          <button type="button" className="dsh-inplace-edit-cancel" disabled={sending} onClick={onClose}>{t('edit.cancel')}</button>
          <button type="button" className="dsh-inplace-edit-send" disabled={sending || running || draft.trim().length === 0} onClick={send}>
            {sending ? t('edit.sending') : t('edit.send')}
          </button>
        </div>
      </div>
      {running ? <p className="dsh-inplace-edit-notice" role="status">{t('edit.unavailable')}</p> : null}
      {error !== null ? <p className="dsh-inplace-edit-error" role="alert">{error}</p> : null}
    </div>
  )
}

/** Editor for the human prompt that opened this turn. */
function EditTail({ turn, useChat, useSession, t, edit }: TailProps) {
  const prompt = useChat(snapshot => promptForTurn(snapshot, turn.turn))
  const running = useSession(snapshot => snapshot.running)
  const [open, setOpen] = useState(false)
  if (prompt === undefined) return null
  return (
    <div className="dsh-inplace-edit">
      {open
        ? <EditPanel prompt={prompt} running={running} t={t} edit={edit} onClose={() => setOpen(false)} />
        : (
          <button
            type="button"
            className="dsh-inplace-edit-open"
            aria-label={t('edit.label')}
            title={running ? t('edit.unavailable') : t('edit.label')}
            aria-disabled={running || undefined}
            onClick={running ? undefined : () => setOpen(true)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" strokeWidth={1} aria-hidden="true">
              <path vectorEffect="non-scaling-stroke" d="M8.85596 2.19971H4.19971C3.09514 2.19971 2.19971 3.09514 2.19971 4.19971V11.8003C2.19971 12.9049 3.09514 13.8003 4.19971 13.8003H11.8003C12.9049 13.8003 13.8003 12.9049 13.8003 11.8003V7.89893" stroke="currentColor" />
              <path vectorEffect="non-scaling-stroke" d="M7.7849 8.23878L13.888 2.13574" stroke="currentColor" />
            </svg>
          </button>
        )}
    </div>
  )
}

const dictionaries = {
  zh: {
    'edit.action': '编辑并重发',
    'edit.label': '编辑消息',
    'edit.notice': '编辑后将从此处重新开始对话，已有产物不会被删除',
    'edit.cancel': '取消',
    'edit.send': '发送',
    'edit.sending': '正在发送…',
    'edit.unavailable': '请先停止当前任务，再编辑消息',
    'edit.failed': '消息重发失败，请重试',
  },
  en: {
    'edit.action': 'Edit and resend',
    'edit.label': 'Edit message',
    'edit.notice': 'Editing restarts the conversation from here. Existing artifacts will be kept.',
    'edit.cancel': 'Cancel',
    'edit.send': 'Send',
    'edit.sending': 'Sending…',
    'edit.unavailable': 'Stop the current task before editing a message',
    'edit.failed': 'Could not resend the message. Try again.',
  },
}

interface ClientContext {
  effect: (run: () => (() => void) | void, label: string) => void
  locale: { register: (ns: string, dicts: typeof dictionaries) => () => void }
  connection: {
    rpc: {
      call: (channel: string, endpoint: string, payload: unknown) => Promise<EditResult>
    }
  }
  slots: {
    inject: (name: string, register: () => () => void) => void
    register: (spec: object, component: (props: TailProps) => JSX.Element | null) => () => void
  }
}

/** Browser half: one edit control under each completed turn that has a human prompt. */
export const inject = ['slots', 'connection', 'locale']

/**
 * Register copy, styles, and the turn-tail editor.
 * @param ctx - Client plugin context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register('editResend', dictionaries), 'edit-resend: locale')
  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.dataset.plugin = 'dsh-inplace-edit'
    tag.dataset.pluginCss = 'dsh-inplace-edit/panel'
    tag.textContent = STYLE
    document.head.appendChild(tag)
    return () => { tag.remove() }
  }, 'edit-resend: style')
  ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
    name: 'conversation.chat.turnTail',
    id: 'dsh-inplace-edit',
    locale: 'editResend',
    order: 20,
    inject: (sessionId: string) => ({
      sessionId,
      edit: (targetSeq: number, content: readonly ContentBlock[]) => ctx.connection.rpc.call(
        '/api',
        'rollback/edit',
        { args: { request: { sessionId, targetSeq, content } } },
      ),
    }),
  }, EditTail))
}
