import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { BadgePercent, Truck, UserCheck } from 'lucide-react'
import { translations } from '../../data/translations'
import './WholesaleConditions.css'

// Иконки для трёх карточек условий партнёрства (по порядку)
const conditionIcons = [BadgePercent, UserCheck, Truck]

// Блок «Условия и преимущества партнёрства» с тремя карточками
function WholesaleConditions() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты блока «Кейтеринг и опт»
  const text = currentTexts.wholesale

  return (
    <section className="conditions">
      <div className="conditions__container">
        <h2 className="conditions__title">{text.conditionsTitle}</h2>
        <p className="conditions__subtitle">{text.conditionsSubtitle}</p>

        <div className="conditions__grid">
          {text.conditions.map(function (item, index) {
            // Выбираем иконку для карточки по её номеру
            const Icon = conditionIcons[index]

            return (
              <motion.div
                key={item.id}
                className="conditions__card"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <span className="conditions__icon">
                  <Icon size={24} />
                </span>
                <h3 className="conditions__card-title">{item.title}</h3>
                <p className="conditions__card-text">{item.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default WholesaleConditions