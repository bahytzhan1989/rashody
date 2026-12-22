import { useRef, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

// Проверяет имя и фамилию.
function validateName(value) {
  const name = value.trim()
  if (!name) return 'Введите имя и фамилию.'
  if (name.length > 100) return 'Имя и фамилия должны быть не длиннее 100 символов.'
  if (!/^[A-Za-zА-Яа-яЁё]+(?:-[A-Za-zА-Яа-яЁё]+)* [A-Za-zА-Яа-яЁё]+(?:-[A-Za-zА-Яа-яЁё]+)*$/.test(name)) return 'Введите имя и фамилию через один пробел; используйте только буквы и дефис.'
  return ''
}

// Проверяет формат адреса электронной почты.
function validateEmail(value) {
  const email = value.trim()
  if (!email) return 'Введите e-mail.'
  if (email.length > 254) return 'E-mail должен быть не длиннее 254 символов.'
  if (/\s/.test(email)) return 'Уберите пробелы из e-mail.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Проверьте адрес e-mail и укажите домен с точкой.'
  return ''
}

// Проверяет российский номер с кодом 7.
function validatePhone(value) {
  const phone = value.trim()
  if (!phone) return 'Введите номер телефона.'
  if (/[^0-9+()\s-]/.test(phone)) return 'Введите номер цифрами: код 7 и ещё 10 цифр.'
  const digits = phone.replace(/\D/g, '')
  if (!digits.startsWith('7')) return 'Номер должен начинаться с 7.'
  if (digits.length !== 11) return 'Введите 11 цифр: код 7 и ещё 10 цифр.'
  return ''
}

// Добавляет форматирование к введённым цифрам телефона.
function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (!digits) return ''
  let formatted = `+${digits.slice(0, 1)}`
  if (digits.length > 1) formatted += ` (${digits.slice(1, 4)}`
  if (digits.length > 4) formatted += `) ${digits.slice(4, 7)}`
  if (digits.length > 7) formatted += ` ${digits.slice(7, 9)}`
  if (digits.length > 9) formatted += ` ${digits.slice(9, 11)}`
  return formatted
}

function FeedbackForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const phoneRef = useRef(null)
  const messageRef = useRef(null)

  // Проверяет все поля, сообщает об успехе и очищает корректную форму.
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      name: validateName(name),
      email: validateEmail(email),
      phone: validatePhone(phone),
      message: !message.trim() ? 'Введите сообщение.' : message.length > 300 ? 'Сообщение должно быть не длиннее 300 символов.' : '',
    }
    setErrors(nextErrors)
    setSubmitted(false)
    const firstInvalidField = Object.keys(nextErrors).find((field) => nextErrors[field] !== '')
    if (firstInvalidField) {
      const fieldRefs = { name: nameRef, email: emailRef, phone: phoneRef, message: messageRef }
      fieldRefs[firstInvalidField].current?.focus()
      return
    }
    setName('')
    setEmail('')
    setPhone('')
    setMessage('')
    setSubmitted(true)
  }

  return (
    <Card className="md:col-span-2">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="border-l-4 border-[#2dd4bf] pl-3"><h2 className="text-lg font-semibold">Обратная связь</h2><p className="mt-1 text-sm text-[#9cb5c5]">Форма проверяет данные и показывает подтверждение отправки.</p></div>
        <form className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit} noValidate>
          <div className="min-w-0 space-y-2"><Label htmlFor="feedback-name">Имя</Label><Input ref={nameRef} id="feedback-name" className="min-h-11" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />{errors.name && <p className="text-sm text-[#fda4af]" role="alert">{errors.name}</p>}</div>
          <div className="min-w-0 space-y-2"><Label htmlFor="feedback-email">E-mail</Label><Input ref={emailRef} id="feedback-email" className="min-h-11" type="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />{errors.email && <p className="text-sm text-[#fda4af]" role="alert">{errors.email}</p>}</div>
          <div className="min-w-0 space-y-2"><Label htmlFor="feedback-phone">Номер</Label><Input ref={phoneRef} id="feedback-phone" className="min-h-11" type="tel" inputMode="numeric" placeholder="+7 (___) ___ __ __" value={phone} onChange={(event) => setPhone(formatPhone(event.target.value))} aria-invalid={Boolean(errors.phone)} />{errors.phone && <p className="text-sm text-[#fda4af]" role="alert">{errors.phone}</p>}</div>
          <div className="min-w-0 space-y-2"><Label htmlFor="feedback-message">Сообщение</Label><textarea ref={messageRef} id="feedback-message" className="min-h-28 w-full resize-y rounded-md border border-input bg-background px-3 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" value={message} onChange={(event) => setMessage(event.target.value)} aria-invalid={Boolean(errors.message)} />{errors.message && <p className="text-sm text-[#fda4af]" role="alert">{errors.message}</p>}</div>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center"><Button size="xl" className="bg-[#2dd4bf] text-[#06251f] hover:bg-[#14b8a6]" type="submit">Отправить</Button>{submitted && <p className="text-sm text-[#5eead4]" role="status" aria-live="polite">Спасибо, сообщение получено</p>}</div>
        </form>
      </CardContent>
    </Card>
  )
}

export default FeedbackForm



