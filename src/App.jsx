import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import CartDrawer from './components/CartDrawer'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import HomePage from './pages/HomePage'
import FavoritesPage from './pages/FavoritesPage'
import AccountPage from './pages/AccountPage'
import WholesalePage from './pages/WholesalePage'
import RetailPage from './pages/RetailPage'
import ContactsPage from './pages/ContactsPage'
import AboutPage from './pages/AboutPage'
import ReviewsPage from './pages/ReviewsPage'
import './App.css'

// Внутренняя часть приложения: читает текущий адрес и решает, показывать ли футер
function AppLayout() {
  // Текущий адрес страницы
  const location = useLocation()

  // Берём текущего пользователя из хранилища Redux
  const user = useSelector((state) => state.auth.user)

  // Признак того, что зашёл именно администратор
  const isAdmin = user !== null && user.email === 'admin@gmail.com'

  // Админ-панель (без клиентской шапки и футера) показываем только когда
  // зашёл именно админ: на /admin или на /account под его аккаунтом
  const isAdminPanel =
    isAdmin === true &&
    (location.pathname === '/admin' || location.pathname === '/account')

  // Футер не показываем в личном кабинете: на странице /account
  // (и у админа, и у обычного пользователя) футера быть не должно
  const isAccountPage = location.pathname === '/account'

  // Берём тему сайта и тему админ-панели из хранилища Redux
  const theme = useSelector((state) => state.ui.theme)
  const adminTheme = useSelector((state) => state.ui.adminTheme)

  // Активная тема: в админ-панели — тема админки, на сайте — тема сайта.
  // Они независимы друг от друга
  const activeTheme = isAdminPanel === true ? adminTheme : theme

  // Каждый раз при смене темы записываем её в атрибут тега body
  // и в атрибут тега html: так тема не сбрасывается на дневную после F5
  useEffect(() => {
    document.body.setAttribute('data-theme', activeTheme)
    document.documentElement.setAttribute('data-theme', activeTheme)
  }, [activeTheme])

  return (
    <div className="app">
      {/* В админ-панели клиентскую шапку не показываем: панель занимает весь экран */}
      {isAdminPanel === false ? <Header /> : null}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/admin" element={<AccountPage />} />
          <Route path="/catering" element={<WholesalePage />} />
          <Route
            path="/burger-houses"
            element={<RetailPage />}
          />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
        </Routes>
      </main>

      {/* В админ-панели и в личном кабинете футер не показываем */}
      {isAdminPanel === false && isAccountPage === false ? <Footer /> : null}
      <CartDrawer />
    </div>
  )
}

// Главный компонент приложения: шапка, страницы и переключение темы
function App() {
  return (
    // ОбёрткаErrorBoundary ловит любую ошибку внутри приложения
    // и показывает запасной экран вместо пустой страницы
    <ErrorBoundary>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App