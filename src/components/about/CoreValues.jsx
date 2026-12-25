import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Award, Leaf, Smile, Timer } from 'lucide-react'
import { translations } from '../../data/translations'
import './CoreValues.css'

// Блок «Ключевые Ценности»: четыре карточки в ряд
function CoreValues() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «О нас»
  const text = currentTexts.about

  // Иконки для ценностей в том же порядке, что и в переводах
  const valueIcons = [Award, Leaf, Timer, Smile]

  return (
    <section className="values">
      <div className="values__container">
        <h2 className="values__title">{text.valuesTitle}</h2>
        <p className="values__subtitle">{text.valuesSubtitle}</p>

        <div className="values__grid">
          {text.values.map(function (value, index) {
            // Достаём иконку по порядковому номеру карточки
            const Icon = valueIcons[index]

            return (
              <motion.div
                key={value.id}
                className="values__card"
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.12 }}
              >
                <span className="values__icon">
                  <Icon size={24} />
                </span>
                <h3 className="values__card-title">{value.title}</h3>
                <p className="values__card-text">{value.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default CoreValues