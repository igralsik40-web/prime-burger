import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Rocket } from 'lucide-react'
import { translations } from '../../data/translations'
import './JoinUsBanner.css'

// Плашка «Примкни к нам» с кнопкой перехода на страницу контактов
function JoinUsBanner() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «О нас»
  const text = currentTexts.about

  return (
    <section className="join">
      <div className="join__container">
        <motion.div
          className="join__banner"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="join__icon">
            <Rocket size={28} />
          </span>
          <h2 className="join__title">{text.joinTitle}</h2>
          <p className="join__text">{text.joinText}</p>

          <Link to="/contacts" className="join__button">
            {text.joinButton}
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default JoinUsBanner