import { useSelector } from 'react-redux'
import { NavLink, useNavigate } from 'react-router-dom'
import { navLinks } from '../../data/navLinks'
import { translations } from '../../data/translations'
import './NavLinks.css'

// Ссылки навигации по сайту
function NavLinks() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Переход между страницами приложения
  const navigate = useNavigate()

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Функция обрабатывает клик по ссылке навигации
  function handleLinkClick(event, path) {
    // Ссылка «Меню» — это якорь на каталог на главной странице:
    // переходим на главную и плавно прокручиваем к списку блюд
    if (path.includes('#')) {
      event.preventDefault()

      const catalogId = path.split('#')[1]

      navigate('/')

      // Ждём, пока отрисуюется главная страница, и прокручиваем к каталогу
      setTimeout(function () {
        const catalog = document.getElementById(catalogId)

        if (catalog !== null) {
          catalog.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    }
  }

  return (
    <nav className="nav-links">
      {navLinks.map(function (link) {
        // Берём перевод названия ссылки по её ключу
        const linkTitle = currentTexts.nav[link.key]

        return (
          <NavLink
            key={link.id}
            to={link.path.split('#')[0]}
            className="nav-links__item"
            onClick={function (event) {
              handleLinkClick(event, link.path)
            }}
          >
            {linkTitle}
          </NavLink>
        )
      })}
    </nav>
  )
}

export default NavLinks