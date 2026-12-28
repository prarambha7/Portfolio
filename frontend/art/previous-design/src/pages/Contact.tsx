import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { Socials } from '../components/Footer'
import API from '../api/axios'

const fields = { name: 'Your name', email: 'Email address', message: 'Tell me about your project' }
type Field = keyof typeof fields
const email = 'prarambhakhadka@gmail.com'

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})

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
      const result = await API.post('/contact', form)
      setStatus(result.data?.success ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <main className="wrap inner-page contact">
      <div>
        <p className="availability mono">Available for work</p>
        <h1>Let’s talk<span className="period">.</span></h1>
        <p>Have a project in mind or a role to discuss?<br />Send a message or email me directly.</p>
        <a className="text-link" href={'mailto:' + email}>{email} <ArrowUpRight size={17} /></a>
        <Socials />
      </div>
      {status === 'success' ? (
        <div className="sent" role="status">
          <CheckCircle2 size={36} />
          <h2>Message sent.</h2>
          <p>Thanks for getting in touch. I’ll reply by email.</p>
          <button className="text-link" onClick={() => setStatus('idle')}>Send another message</button>
        </div>
      ) : (
        <form noValidate onSubmit={submit}>
          {(Object.keys(fields) as Field[]).map(key => {
            const props = {
              id: key, name: key, required: true, readOnly: status === 'loading',
              'aria-invalid': Boolean(errors[key]),
              'aria-describedby': errors[key] ? key + '-error' : undefined,
              onChange: () => {
                if (errors[key]) setErrors({ ...errors, [key]: undefined })
              },
            }
            return (
              <div className="field" key={key}>
                <label htmlFor={key}>{fields[key]}</label>
                {key === 'message' ? <textarea {...props} rows={5} /> :
                  <input {...props} type={key === 'email' ? 'email' : 'text'} autoComplete={key} />}
                {errors[key] && <p id={key + '-error'} className="error">{errors[key]}</p>}
              </div>
            )
          })}
          <button type="submit" className="button primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Sending…' : 'Send message'} <ArrowUpRight size={18} />
          </button>
          {status === 'error' && <p className="error" role="alert">Couldn’t send your message. Try again or <a href={'mailto:' + email}>email me directly</a>.</p>}
        </form>
      )}
    </main>
  )
}
