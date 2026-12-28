import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Store } from 'lucide-react'
import { translations } from '../data/translations'
import RetailCard from '../components/retail/RetailCard'
import './RetailPage.css'

// Локальные фотографии для шести карточек филиалов (по порядку)
const branchImages = [
  '/images/burger.jpg',
  '/images/steak.jpg',
  '/images/combo.jpg',
  '/images/chicken.jpg',
  '/images/snacks.jpg',
  '/images/drink.jpg',
]

// Страница «Наши бургерные» с сеткой из шести филиалов
function RetailPage() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты и список филиалов страницы «Наши бургерные»
  const text = currentTexts.retail

  // При открытии страницы прокручиваем её в самое начало
  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="retail-page">
      <section className="retail-hero">
        <div className="retail-hero__container">
          <span className="retail-hero__badge">
            <Store size={16} />
            {text.badge}
          </span>
          <h1 className="retail-hero__title">{text.title}</h1>
          <p className="retail-hero__subtitle">{text.subtitle}</p>
        </div>
      </section>

      <section className="retail-list">
        <div className="retail-list__grid">
          {text.branches.map(function (branch, index) {
            // Берём картинку для карточки по её номеру
            let image = branchImages[index]
            if (image === undefined) {
              image = branchImages[0]
            }

            return (
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <RetailCard branch={branch} image={image} />
              </motion.div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default RetailPage