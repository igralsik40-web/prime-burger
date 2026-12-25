import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Clock, Mail, MapPin, MessageSquare, PhoneCall } from 'lucide-react'
import { translations } from '../../data/translations'
import './ContactsBanner.css'

// Верхний баннер страницы «Контакты» с кнопками связи
function ContactsBanner() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Контакты»
  const text = currentTexts.contacts

  // Функция плавно прокручивает страницу к форме обратной связи
  function handleWriteClick() {
    const form = document.getElementById('contacts-form')
    if (form !== null) {
      form.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Функция плавно прокручивает страницу вниз к блоку с контактами
  function handleCallClick() {
    const details = document.getElementById('contacts-details')
    if (details !== null) {
      details.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="contacts-banner">
      <motion.div
        className="contacts-banner__container"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="contacts-banner__left">
          <span className="contacts-banner__badge">{text.badge}</span>
          <h1 className="contacts-banner__title">{text.title}</h1>
          <p className="contacts-banner__subtitle">{text.subtitle}</p>

          <div className="contacts-banner__buttons">
            <button
              type="button"
              className="contacts-banner__button contacts-banner__button_primary"
              onClick={handleCallClick}
            >
              <PhoneCall size={18} />
              {text.callButton}
            </button>

            <button
              type="button"
              className="contacts-banner__button"
              onClick={handleWriteClick}
            >
              <MessageSquare size={18} />
              {text.writeButton}
            </button>
          </div>
        </div>

        <div className="contacts-banner__info">
          <div className="contacts-banner__tile">
            <span className="contacts-banner__icon">
              <PhoneCall size={20} />
            </span>
            <span className="contacts-banner__tile-label">{text.phoneLabel}</span>
            <strong className="contacts-banner__tile-value">+996 312 900 100</strong>
          </div>

          <div className="contacts-banner__tile">
            <span className="contacts-banner__icon">
              <Mail size={20} />
            </span>
            <span className="contacts-banner__tile-label">{text.emailLabel}</span>
            <strong className="contacts-banner__tile-value">info@primeburger.kg</strong>
          </div>

          <div className="contacts-banner__tile">
            <span className="contacts-banner__icon">
              <MapPin size={20} />
            </span>
            <span className="contacts-banner__tile-label">{text.addressLabel}</span>
            <strong className="contacts-banner__tile-value">{text.address}</strong>
          </div>

          <div className="contacts-banner__tile">
            <span className="contacts-banner__icon">
              <Clock size={20} />
            </span>
            <span className="contacts-banner__tile-label">{text.hoursLabel}</span>
            <strong className="contacts-banner__tile-value">{text.hours}</strong>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default ContactsBanner