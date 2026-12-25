import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Eye, Target } from 'lucide-react'
import { translations } from '../../data/translations'
import './MissionAndVision.css'

// Верхний блок страницы «О нас»: заголовок, миссия и видение
function MissionAndVision() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «О нас»
  const text = currentTexts.about

  // Две карточки: миссия и видение
  const cards = [
    {
      id: 1,
      title: text.missionTitle,
      text: text.missionText,
      icon: Target,
    },
    {
      id: 2,
      title: text.visionTitle,
      text: text.visionText,
      icon: Eye,
    },
  ]

  return (
    <section className="mission">
      <div className="mission__container">
        <div className="mission__header">
          <span className="mission__badge">{text.badge}</span>
          <h1 className="mission__title">{text.title}</h1>
          <p className="mission__subtitle">{text.subtitle}</p>
        </div>

        <div className="mission__grid">
          {cards.map(function (card, index) {
            // Достаём иконку карточки в отдельную переменную
            const Icon = card.icon

            return (
              <motion.div
                key={card.id}
                className="mission__card"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.15 }}
              >
                <span className="mission__icon">
                  <Icon size={26} />
                </span>
                <h2 className="mission__card-title">{card.title}</h2>
                <p className="mission__card-text">{card.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default MissionAndVision