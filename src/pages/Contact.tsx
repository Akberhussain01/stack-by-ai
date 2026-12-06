import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { FormEvent } from 'react'
import { CheckCircle2, Mail, MessageSquare, ShieldAlert } from 'lucide-react'
import { useSeo } from '@/hooks/useSeo'
import { Button } from '@/components/ui/Button'

const TOPICS = [
  'Report incorrect tool information',
  'Feedback or suggestion',
  'Billing or subscription question',
  'Report a broken link',
  'Something else',
]

export function Contact() {
  const [params] = useSearchParams()
  const initialTopic = params.get('topic') === 'report' ? TOPICS[0] : TOPICS[0]
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState(initialTopic)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useSeo({
    title: 'Contact',
    description: 'Contact Stack by AI to report incorrect tool information, broken links or send feedback.',
    path: '/contact',
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <header>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Get in touch</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Spotted a wrong price, a dead link or an outdated feature list? Tell us and we’ll review
          it. Accuracy is the whole product.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldAlert, title: 'Data corrections', text: 'Report pricing, feature or link errors on a tool page.' },
          { icon: MessageSquare, title: 'Product feedback', text: 'Ideas for search, comparisons or the assistant.' },
          { icon: Mail, title: 'Account help', text: 'Questions about demo accounts or the simulated checkout.' },
        ].map((c) => (
          <div key={c.title} className="card p-4">
            <c.icon size={16} className="text-accent-soft" />
            <p className="mt-2 text-[13px] font-semibold text-ink">{c.title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{c.text}</p>
          </div>
        ))}
      </div>

      {submitted ? (
        <div className="card mt-6 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-success/30 bg-success/10 text-success">
            <CheckCircle2 size={22} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">Thanks — your message is noted</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            This demo doesn’t send email. In production this form would create a support ticket and
            reply to <span className="text-ink">{email}</span>.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setSubmitted(false)
                setMessage('')
              }}
            >
              Send another message
            </Button>
            <Button to="/explore">Back to explore</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="card mt-6 space-y-3.5 p-6">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="label">Name</label>
              <input
                id="contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                required
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="label">Email</label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="contact-topic" className="label">Topic</label>
            <select id="contact-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="select">
              {TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="contact-message" className="label">Message</label>
            <textarea
              id="contact-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="textarea"
              placeholder="Include the tool name and what looks wrong, if relevant."
              required
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10.5px] text-faint">
              Demo form — nothing is transmitted. No account password should ever be shared.
            </p>
            <Button type="submit">Send message</Button>
          </div>
        </form>
      )}
    </div>
  )
}
