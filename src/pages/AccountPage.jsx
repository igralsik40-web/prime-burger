import { useSelector } from 'react-redux'
import { translations } from '../data/translations'
import LoginForm from '../components/account/LoginForm'
import UserProfile from '../components/account/UserProfile'
import AdminPanel from '../components/account/AdminPanel'
import './AccountPage.css'

// Страница «Личный кабинет»: вход, профиль или админ-панель
function AccountPage() {
  // Берём текущего пользователя из хранилища Redux
  const user = useSelector((state) => state.auth.user)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Признак того, что зашёл именно администратор
  const isAdmin = user !== null && user.email === 'admin@gmail.com'

  // Админ-панель показываем на всю ширину, без заголовка страницы
  if (isAdmin === true) {
    return (
      <div className="account-page account-page_admin">
        <AdminPanel />
      </div>
    )
  }

  // Обычный пользователь: профиль, если вошёл, иначе форма входа
  return (
    <div className="account-page">
      <div className="account-page__container">
        <h1 className="account-page__title">{currentTexts.accountPage.title}</h1>
        {user !== null ? <UserProfile /> : <LoginForm />}
      </div>
    </div>
  )
}

export default AccountPage