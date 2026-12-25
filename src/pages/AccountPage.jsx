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

  // По умолчанию показываем форму входа
  let pageContent = <LoginForm />

  // Если пользователь вошёл, показываем профиль или админ-панель
  if (user !== null) {
    if (user.email === 'admin@gmail.com') {
      pageContent = <AdminPanel />
    } else {
      pageContent = <UserProfile />
    }
  }

  return (
    <div className="account-page">
      <div className="account-page__container">
        <h1 className="account-page__title">{currentTexts.accountPage.title}</h1>
        {pageContent}
      </div>
    </div>
  )
}

export default AccountPage