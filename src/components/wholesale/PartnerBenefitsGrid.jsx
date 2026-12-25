import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import {
  ChefHat,
  Headphones,
  Package,
  Sparkles,
  Truck,
  UtensilsCrossed,
} from 'lucide-react'
import { translations } from '../../data/translations'
import './PartnerBenefitsGrid.css'

// Иконки для шести плиток преимуществ (по порядку)
const benefitIcons = [
  Package,
  Sparkles,
  UtensilsCrossed,
  Truck,
  ChefHat,
  Headphones,
]

// Сетка из шести плиток преимуществ и форматов сотрудничества
function PartnerBenefitsGrid() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты блока «Кейтеринг и опт»
  const text = currentTexts.wholesale

  return (
    <div className="partner-benefits">
      <h2 className="partner-benefits__title">{text.benefitsTitle}</h2>

      <div className="partner-benefits__grid">
        {text.benefits.map(function (item, index) {
          // Выбираем иконку для плитки по её номеру
          const Icon = benefitIcons[index]

          return (
            <motion.div
              key={item.id}
              className="partner-benefits__tile"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.12 }}
            >
              <span className="partner-benefits__icon">
                <Icon size={22} />
              </span>
              <h3 className="partner-benefits__tile-title">{item.title}</h3>
              <p className="partner-benefits__tile-text">{item.text}</p>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default PartnerBenefitsGrid