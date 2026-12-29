import { useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import { translations } from '../../data/translations'
import { createPost } from '../../services/api'
import { addCateringRequest } from '../../services/cateringRequests'
import './WholesaleForm.css'

// Форма связи с менеджером внизу страницы «Кейтеринг и опт»
function WholesaleForm() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты блока «Кейтеринг и опт»
  const text = currentTexts.wholesale

  // Состояния полей формы
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')

  // Признак успешной отправки, текст ошибки и признак отправки на сервер
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  // Функция сохраняет введённое имя
  function handleNameChange(event) {
    setName(event.target.value)
  }

  // Функция сохраняет введённый email
  function handleEmailChange(event) {
    setEmail(event.target.value)
  }

  // Функция сохраняет введённый комментарий к заявке
  function handleCommentChange(event) {
    setComment(event.target.value)
  }

  // Функция сохраняет введённый телефон: только цифры и + в самом начале,
  // не больше 12 цифр после + (формат +996XXXXXXXXX)
  function handlePhoneChange(event) {
    // Оставляем только цифры; плюс разрешён только в самом начале номера
    let value = event.target.value.replace(/(?!^\+)[^\d]/g, '')

    // Обрезаем номер, если цифр стало больше 12
    const digits = value.replace(/\D/g, '')
    if (digits.length > 12) {
      const prefix = value.startsWith('+') ? '+' : ''
      value = prefix + digits.slice(0, 12)
    }

    setPhone(value)
  }

  // Функция отправляет форму: POST-запрос на сервер и сохранение заявки
  // в localStorage, чтобы увидеть её в админ-панели
  async function handleSubmit(event) {
    event.preventDefault()

    if (name.trim() === '' || email.trim() === '' || phone.trim() === '') {
      setError(text.error)
      setIsSent(false)
      return
    }

    // В номере телефона должно быть от 10 до 12 цифр
    const phoneDigits = phone.trim().replace(/\D/g, '')
    if (phoneDigits.length < 10 || phoneDigits.length > 12) {
      setError(text.errorPhone)
      setIsSent(false)
      return
    }

    setIsSending(true)

    try {
      // POST-запрос на тестовый сервер через общий сервис api.js
      await createPost({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        comment: comment.trim(),
      })

      // Сохраняем заявку в localStorage для админ-панели
      addCateringRequest({
        id: Date.now(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        comment: comment.trim(),
        createdAt: new Date().toLocaleString(),
        status: 'new',
      })

      // очищаем форму после отправки и показываем уведомление об успехе
      setName('')
      setEmail('')
      setPhone('')
      setComment('')
      setIsSent(true)
      setError('')
    } catch {
      // Сервер не ответил: показываем ошибку, форму не очищаем
      setError(currentTexts.accountPage.serverError)
      setIsSent(false)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="wholesale-form" id="wholesale-form">
      <motion.div
        className="wholesale-form__card"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="wholesale-form__title">{text.formTitle}</h2>
        <p className="wholesale-form__subtitle">{text.formSubtitle}</p>

        <form className="wholesale-form__form" onSubmit={handleSubmit}>
          <label className="wholesale-form__field">
            {text.name}
            <input
              type="text"
              className="wholesale-form__input"
              placeholder={text.namePlaceholder}
              value={name}
              onChange={handleNameChange}
            />
          </label>

          <label className="wholesale-form__field">
            {text.phone}
            <input
              type="tel"
              className="wholesale-form__input"
              placeholder={text.phonePlaceholder}
              value={phone}
              onChange={handlePhoneChange}
              maxLength={13}
            />
          </label>

          <label className="wholesale-form__field wholesale-form__field_wide">
            {text.email}
            <input
              type="email"
              className="wholesale-form__input"
              placeholder={text.emailPlaceholder}
              value={email}
              onChange={handleEmailChange}
            />
          </label>

          <label className="wholesale-form__field wholesale-form__field_wide">
            {text.comment}
            <textarea
              className="wholesale-form__input wholesale-form__textarea"
              rows="3"
              placeholder={text.commentPlaceholder}
              value={comment}
              onChange={handleCommentChange}
            ></textarea>
          </label>

          <button type="submit" className="wholesale-form__submit" disabled={isSending}>
            <Send size={17} />
            {isSending === true ? text.sending : text.submit}
          </button>
        </form>

        {/* Показываем сообщение об успехе только после отправки */}
        {isSent === true ? (
          <p className="wholesale-form__success">{text.success}</p>
        ) : null}

        {/* Показываем ошибку, если поля не заполнены */}
        {error !== '' ? (
          <p className="wholesale-form__error">{error}</p>
        ) : null}
      </motion.div>
    </section>
  )
}

export default WholesaleForm