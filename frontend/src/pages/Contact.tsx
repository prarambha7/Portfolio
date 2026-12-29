import { useEffect, useState, type FormEvent } from 'react'
import { Check, Copy, LoaderCircle, Send } from 'lucide-react'
import PatanStamp from '../components/PatanStamp'
import WhatsApp from '../components/WhatsApp'
import { sendContact, wake } from '../api/contact'

const fields = { name: 'Your name', email: 'Email address', message: 'Message' }
type Field = keyof typeof fields
const email = 'prarambhakhadka@gmail.com'

function DirectEmail() {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2400)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the address to copy it.')
    }
  }

  return (
    <div className="direct">
      <a href={'mailto:' + email}>{email}</a>
      <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copy}>
        {feedback === 'Copied' ? <Check size={17} /> : <Copy size={17} />}
      </button>
      <span role="status">{feedback}</span>
    </div>
  )
}

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [slow, setSlow] = useState(false)

  useEffect(wake, [])
  useEffect(() => {
    if (status !== 'loading') return
    const timer = setTimeout(() => setSlow(true), 6000)
    return () => {
      clearTimeout(timer)
      setSlow(false)
    }
  }, [status])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: Field) => String(data.get(key) || '').trim()
    const form = { name: read('name'), email: read('email'), message: read('message') }
    const invalid: typeof errors = {}
    if (!form.name) invalid.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) invalid.email = 'Enter a valid email address.'
    if (form.message.length < 10) invalid.message = 'Please include at least 10 characters.'
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    setStatus('loading')
    try {
      const success = await sendContact(form)
      setStatus(success ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <main className="page contact" data-view="contact">
      <div className="invitation">
        <p className="eyebrow">Get in touch</p>
        <h1>
          Let’s talk<span>.</span>
        </h1>
        <p className="lead">Have a project in mind or a role to discuss? I’d love to hear about it.</p>
        <DirectEmail />
        <WhatsApp showNumber />
      </div>
      <div className="postcard">
        <PatanStamp />
        {status === 'success' ? (
          <div className="sent" role="status">
            <Check size={32} />
            <h2>Message sent.</h2>
            <p>Thanks for getting in touch. I’ll reply by email.</p>
            <button className="button primary" onClick={() => setStatus('idle')}>
              Send another message
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} aria-label="Send a message">
            <div className="recipient">
              <span>To</span>
              <strong>Prarambha Khadka</strong>
              <p>Lalitpur, Nepal</p>
            </div>
            {(Object.keys(fields) as Field[]).map((key) => {
              const props = {
                id: key,
                name: key,
                required: true,
                readOnly: status === 'loading',
                'aria-invalid': Boolean(errors[key]),
                'aria-describedby': errors[key] ? key + '-error' : undefined,
                onChange: () => {
                  if (errors[key]) setErrors({ ...errors, [key]: undefined })
                },
              }
              return (
                <div className="field" key={key}>
                  <label htmlFor={key}>{fields[key]}</label>
                  {key === 'message' ? (
                    <textarea {...props} rows={4} placeholder="Tell me what you’re working on…" />
                  ) : (
                    <input {...props} type={key === 'email' ? 'email' : 'text'} autoComplete={key} />
                  )}
                  {errors[key] && (
                    <p id={key + '-error'} className="error">
                      {errors[key]}
                    </p>
                  )}
                </div>
              )
            })}
            <button type="submit" className="button primary" disabled={status === 'loading'}>
              {status === 'loading' ? (
                <>
                  Sending… <LoaderCircle className="sending" size={18} />
                </>
              ) : (
                <>
                  Send message <Send size={17} />
                </>
              )}
            </button>
            {slow && (
              <p className="slow" role="status">
                Still sending. The server is waking up, which can take a minute.
              </p>
            )}
            {status === 'error' && (
              <p className="error" role="alert">
                Couldn’t send your message. Try again or <a href={'mailto:' + email}>email me directly</a>.
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  )
}
