import { useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import { translations } from '../../data/translations'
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

  // Признак успешной отправки и текст ошибки
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState('')

  // Функция сохраняет введённое имя
  function handleNameChange(event) {
    setName(event.target.value)
  }

  // Функция сохраняет введённый email
  function handleEmailChange(event) {
    setEmail(event.target.value)
  }

  // Функция сохраняет введённый телефон
  function handlePhoneChange(event) {
    setPhone(event.target.value)
  }

  // Функция отправляет форму менеджеру
  function handleSubmit(event) {
    event.preventDefault()

    if (name.trim() === '' || email.trim() === '' || phone.trim() === '') {
      setError(text.error)
      setIsSent(false)
      return
    }

    setIsSent(true)
    setError('')
    setName('')
    setEmail('')
    setPhone('')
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

          <button type="submit" className="wholesale-form__submit">
            <Send size={17} />
            {text.submit}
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