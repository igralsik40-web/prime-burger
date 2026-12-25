import { useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import { navLinks } from '../../data/navLinks'
import { translations } from '../../data/translations'
import './NavLinks.css'

// Ссылки навигации по сайту
function NavLinks() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  return (
    <nav className="nav-links">
      {navLinks.map(function (link) {
        // Берём перевод названия ссылки по её ключу
        const linkTitle = currentTexts.nav[link.key]

        return (
          <NavLink
            key={link.id}
            to={link.path}
            className="nav-links__item"
          >
            {linkTitle}
          </NavLink>
        )
      })}
    </nav>
  )
}

export default NavLinks