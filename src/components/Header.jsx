import Logo from './header/Logo'
import NavLinks from './header/NavLinks'
import LanguageSwitcher from './header/LanguageSwitcher'
import ThemeToggle from './header/ThemeToggle'
import HeaderActions from './header/HeaderActions'
import MobileMenu from './header/MobileMenu'
import './Header.css'

// Шапка сайта: собирает все мелкие части шапки вместе.
// На экранах ≤768px в верхней полосе остаются только логотип, корзина
// и бургер-меню: языки, тема, избранное и личный кабинет переезжают
// внутрь бургер-меню
function Header() {
  return (
    <header className="header">
      <div className="header__container">
        <Logo />

        {/* Центральная группа: 6 ссылок меню, переключатель языков и кнопка темы.
            Выровнена строго по центру шапки. На мобильных скрыта */}
        <div className="header__center">
          <NavLinks />
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        {/* Правая группа: избранное, личный кабинет, корзина и бургер-меню.
            На мобильных скрыты избранное и личный кабинет (через пропсы),
            остаются только корзина и бургер */}
        <div className="header__right">
          <div className="header__desktop-actions">
            <HeaderActions showFavorites showAccount />
          </div>
          <div className="header__mobile-actions">
            <HeaderActions showFavorites={false} showAccount={false} />
          </div>
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}

export default Header