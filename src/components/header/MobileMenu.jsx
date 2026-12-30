import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Menu, Moon, Sun, User, X } from 'lucide-react'
import NavLinks from './NavLinks'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggle from './ThemeToggle'
import { uiActions } from '../../store/uiSlice'
import { translations } from '../../data/translations'
import './MobileMenu.css'

// Бургер-меню для телефонов и планшетов.
// На экранах ≤768px сюда переезжают языки, тема, избранное и личный кабинет,
// чтобы в верхней полоске шапки остались только логотип, корзина и бургер
function MobileMenu() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Переход между страницами сайта
  const navigate = useNavigate()

  // Состояние: открыто меню или закрыто
  const [isOpen, setIsOpen] = useState(false)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Берём id блюд в избранном из хранилища (для бейджа в меню)
  const favoriteIds = useSelector((state) => state.favorites.items)

  // Функция открывает меню
  function handleOpenMenu() {
    setIsOpen(true)
  }

  // Функция закрывает меню
  function handleCloseMenu() {
    setIsOpen(false)
  }

  // Функция переходит в избранное и закрывает меню
  function handleOpenFavorites() {
    setIsOpen(false)
    navigate('/favorites')
  }

  // Функция переходит в личный кабинет и закрывает меню
  function handleOpenAccount() {
    setIsOpen(false)
    navigate('/account')
  }

  return (
    <div className="mobile-menu">
      <button
        type="button"
        className="mobile-menu__button"
        onClick={handleOpenMenu}
        aria-label={currentTexts.openMenu}
      >
        <Menu size={24} />
      </button>

      {/* Панель меню появляется и исчезает с анимацией */}
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            className="mobile-menu__panel"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              className="mobile-menu__close"
              onClick={handleCloseMenu}
              aria-label={currentTexts.closeMenu}
            >
              <X size={24} />
            </button>

            {/* Клик по любой ссылке закрывает меню */}
            <div className="mobile-menu__links" onClick={handleCloseMenu}>
              <NavLinks />
            </div>

            {/* На экранах ≤768px сюда переехали языки, тема,
                избранное и личный кабинет */}
            <div className="mobile-menu__extras">
              {/* Переключатель языков KG / RU / EN */}
              <div className="mobile-menu__extras-row">
                <LanguageSwitcher />
              </div>

              {/* Кнопка темы: день / ночь */}
              <div className="mobile-menu__extras-row">
                <ThemeToggle />
              </div>

              {/* Избранное с бейджем количества */}
              <button
                type="button"
                className="mobile-menu__extra-button"
                onClick={handleOpenFavorites}
              >
                <Heart size={19} />
                <span>{currentTexts.favorites}</span>

                {favoriteIds.length > 0 ? (
                  <span className="mobile-menu__extra-count">
                    {favoriteIds.length}
                  </span>
                ) : null}
              </button>

              {/* Личный кабинет */}
              <button
                type="button"
                className="mobile-menu__extra-button"
                onClick={handleOpenAccount}
              >
                <User size={19} />
                <span>{currentTexts.account}</span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default MobileMenu