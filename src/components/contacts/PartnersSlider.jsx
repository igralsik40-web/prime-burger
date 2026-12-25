import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Handshake } from 'lucide-react'
import { translations } from '../../data/translations'
import './PartnersSlider.css'

// Блок «Наши поставщики и партнёры»: пять карточек в ряд
function PartnersSlider() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Контакты»
  const text = currentTexts.contacts

  return (
    <section className="partners">
      <div className="partners__container">
        <h2 className="partners__title">{text.partnersTitle}</h2>
        <p className="partners__subtitle">{text.partnersSubtitle}</p>

        <div className="partners__row">
          {text.partners.map(function (partner, index) {
            return (
              <motion.div
                key={partner.id}
                className="partners__card"
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.15 }}
              >
                <span className="partners__icon">
                  <Handshake size={22} />
                </span>
                <h3 className="partners__name">{partner.name}</h3>
                <p className="partners__text">{partner.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default PartnersSlider