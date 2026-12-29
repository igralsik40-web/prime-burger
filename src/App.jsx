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

  // Админ-панель открывается по адресу /admin, а также на /account под админом
  const isAdmin =
    user !== null && user.email === 'admin@gmail.com'
  const isAdminPanel =
    location.pathname === '/admin' ||
    (location.pathname === '/account' && isAdmin === true)

  return (
    <div className="app">
      <Header />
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

      {/* В админ-панели футер не показываем */}
      {isAdminPanel === false ? <Footer /> : null}
      <CartDrawer />
    </div>
  )
}

// Главный компонент приложения: шапка, страницы и переключение темы
function App() {
  // Берём текущую тему из хранилища Redux
  const theme = useSelector((state) => state.ui.theme)

  // Каждый раз при смене темы записываем её в атрибут тега body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme)
  }, [theme])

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