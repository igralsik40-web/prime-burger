import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Flame } from 'lucide-react'
import { translations } from '../../data/translations'
import './Logo.css'

// Логотип сайта и кнопка «Меню»
function Logo() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Функция плавно прокручивает страницу в самое начало
  function handleScrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="logo">
      <Link to="/" className="logo__link" onClick={handleScrollTop}>
        <span className="logo__icon">
          <Flame size={22} />
        </span>
        <span className="logo__title">{currentTexts.brand}</span>
      </Link>

      <Link to="/" className="logo__menu-button" onClick={handleScrollTop}>
        {currentTexts.menu}
      </Link>
    </div>
  )
}

export default Logo