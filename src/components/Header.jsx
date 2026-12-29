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
        <div className="header__nav">
          <NavLinks />
        </div>
        <div className="header__right">
          <LanguageSwitcher />
          <ThemeToggle />
          <HeaderActions />
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}

export default Header