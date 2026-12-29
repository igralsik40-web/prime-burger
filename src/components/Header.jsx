import Logo from './header/Logo'
import NavLinks from './header/NavLinks'
import LanguageSwitcher from './header/LanguageSwitcher'
import ThemeToggle from './header/ThemeToggle'
import HeaderActions from './header/HeaderActions'
import MobileMenu from './header/MobileMenu'
import './Header.css'

// Шапка сайта: собирает все мелкие части шапки вместе
function Header() {
  return (
    <header className="header">
      <div className="header__container">
        <Logo />

        {/* Центральная группа: 6 ссылок меню, переключатель языков и кнопка темы.
            Выровнена строго по центру шапки */}
        <div className="header__center">
          <NavLinks />
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        {/* Правая группа: избранное, личный кабинет, корзина и бургер-меню */}
        <div className="header__right">
          <HeaderActions />
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}

export default Header