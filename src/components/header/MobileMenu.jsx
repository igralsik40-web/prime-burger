import { useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import NavLinks from './NavLinks'
import { translations } from '../../data/translations'
import './MobileMenu.css'

// Бургер-меню для телефонов и планшетов
function MobileMenu() {
  // Состояние: открыто меню или закрыто
  const [isOpen, setIsOpen] = useState(false)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Функция открывает меню
  function handleOpenMenu() {
    setIsOpen(true)
  }

  // Функция закрывает меню
  function handleCloseMenu() {
    setIsOpen(false)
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
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default MobileMenu