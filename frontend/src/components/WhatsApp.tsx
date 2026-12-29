const phone = '+977 9840209589'
const chat = 'https://wa.me/' + phone.replace(/\D/g, '')

/** Keep the chat link separate from the public profile URLs used in structured data. */
export default function WhatsApp({ showNumber = false }: { showNumber?: boolean }) {
  return (
    <a
      href={chat}
      target="_blank"
      rel="noopener noreferrer"
      className={showNumber ? 'whatsapp whatsapp-contact' : 'whatsapp'}
      aria-label={'Chat on WhatsApp at ' + phone}
      title="Chat on WhatsApp"
    >
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinejoin="round"
          d="M7.2 20.6 2 22l1.4-5A9.9 9.9 0 1 1 7.2 20.6Z"
        />
        <path d="M8.3 6.7c.6 0 .8 0 1 .5l1 2.3c.1.3.1.5-.1.8l-.8 1c-.2.2-.2.4 0 .7a8.2 8.2 0 0 0 3.8 3.2c.3.1.5.1.7-.2l1-1.2c.2-.3.4-.3.7-.2l2.3 1.1c.3.2.4.3.4.6-.1 1.4-1.2 2.5-2.9 2.5-2.2 0-5.5-2-7.5-4.6-1.1-1.4-1.7-2.7-1.7-3.8 0-1.3.9-2.7 2.1-2.7Z" />
      </svg>
      {showNumber && (
        <>
          WhatsApp <span>{phone}</span>
        </>
      )}
    </a>
  )
}
