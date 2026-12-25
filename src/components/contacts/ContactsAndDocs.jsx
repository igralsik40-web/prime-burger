import { useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Clock, FileText, Mail, MapPin, PhoneCall, Send } from 'lucide-react'
import { translations } from '../../data/translations'
import './ContactsAndDocs.css'

// Блок «Документы и Контакты» с формой обратной связи
function ContactsAndDocs() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Контакты»
  const text = currentTexts.contacts

  // Состояния полей формы обратной связи
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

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

  // Функция сохраняет введённое сообщение
  function handleMessageChange(event) {
    setMessage(event.target.value)
  }

  // Функция отправляет форму менеджеру
  function handleSubmit(event) {
    event.preventDefault()

    if (
      name.trim() === '' ||
      email.trim() === '' ||
      message.trim() === ''
    ) {
      setError(text.error)
      setIsSent(false)
      return
    }

    setIsSent(true)
    setError('')
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <section className="contacts-docs">
      <div className="contacts-docs__container">
        {/* Левая часть: документы и контактные данные */}
        <div id="contacts-details" className="contacts-docs__info">
          <h2 className="contacts-docs__title">{text.docsTitle}</h2>
          <p className="contacts-docs__subtitle">{text.docsSubtitle}</p>

          <div className="contacts-docs__documents">
            {text.documents.map(function (documentName) {
              return (
                <div key={documentName} className="contacts-docs__document">
                  <FileText size={18} />
                  <span>{documentName}</span>
                </div>
              )
            })}
          </div>

          <div className="contacts-docs__details">
            <div className="contacts-docs__detail">
              <PhoneCall size={18} />
              <span>+996 312 900 100</span>
            </div>
            <div className="contacts-docs__detail">
              <Mail size={18} />
              <span>info@primeburger.kg</span>
            </div>
            <div className="contacts-docs__detail">
              <MapPin size={18} />
              <span>{text.address}</span>
            </div>
            <div className="contacts-docs__detail">
              <Clock size={18} />
              <span>{text.hours}</span>
            </div>
          </div>
        </div>

        {/* Правая часть: форма обратной связи с выездом снизу вверх */}
        <motion.div
          id="contacts-form"
          className="contacts-docs__form-card"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="contacts-docs__title">{text.formTitle}</h2>
          <p className="contacts-docs__subtitle">{text.formSubtitle}</p>

          <form className="contacts-docs__form" onSubmit={handleSubmit}>
            <label className="contacts-docs__field">
              {text.name}
              <input
                type="text"
                className="contacts-docs__input"
                placeholder={text.namePlaceholder}
                value={name}
                onChange={handleNameChange}
              />
            </label>

            <label className="contacts-docs__field">
              {text.email}
              <input
                type="email"
                className="contacts-docs__input"
                placeholder={text.emailPlaceholder}
                value={email}
                onChange={handleEmailChange}
              />
            </label>

            <label className="contacts-docs__field">
              {text.message}
              <textarea
                className="contacts-docs__textarea"
                rows="4"
                placeholder={text.messagePlaceholder}
                value={message}
                onChange={handleMessageChange}
              ></textarea>
            </label>

            <button type="submit" className="contacts-docs__submit">
              <Send size={17} />
              {text.submit}
            </button>
          </form>

          {/* Показываем сообщение об успехе после отправки */}
          {isSent === true ? (
            <p className="contacts-docs__success">{text.success}</p>
          ) : null}

          {/* Показываем ошибку, если поля не заполнены */}
          {error !== '' ? (
            <p className="contacts-docs__error">{error}</p>
          ) : null}
        </motion.div>
      </div>
    </section>
  )
}

export default ContactsAndDocs