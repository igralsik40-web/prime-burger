import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { FileText, PhoneCall } from 'lucide-react'
import PartnerBenefitsGrid from './PartnerBenefitsGrid'
import { translations } from '../../data/translations'
import './WholesaleHero.css'

// Верхний блок страницы «Кейтеринг и опт»: заголовок, кнопки и иллюстрация
function WholesaleHero() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты блока «Кейтеринг и опт»
  const text = currentTexts.wholesale

  // Функция плавно прокручивает страницу вниз к форме связи с менеджером
  function handleScrollToForm() {
    const form = document.getElementById('wholesale-form')
    if (form !== null) {
      form.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="wholesale-hero">
      <div className="wholesale-hero__container">
        {/* Левая часть: заголовок, кнопки и иллюстрация */}
        <motion.div
          className="wholesale-hero__left"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="wholesale-hero__badge">{text.badge}</span>
          <h1 className="wholesale-hero__title">{text.title}</h1>
          <p className="wholesale-hero__subtitle">{text.subtitle}</p>

          <div className="wholesale-hero__buttons">
            <button
              type="button"
              className="wholesale-hero__button wholesale-hero__button_primary"
              onClick={handleScrollToForm}
            >
              <FileText size={18} />
              {text.priceButton}
            </button>

            <button
              type="button"
              className="wholesale-hero__button"
              onClick={handleScrollToForm}
            >
              <PhoneCall size={18} />
              {text.contactButton}
            </button>
          </div>

          <div className="wholesale-hero__illustration">
            <img
              src="/images/combo.jpg"
              alt={text.imageAlt}
              className="wholesale-hero__image"
            />
          </div>
        </motion.div>

        {/* Правая часть: шесть плиток преимуществ */}
        <div className="wholesale-hero__right">
          <PartnerBenefitsGrid />
        </div>
      </div>
    </section>
  )
}

export default WholesaleHero