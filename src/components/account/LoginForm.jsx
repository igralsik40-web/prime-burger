import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { authActions } from '../../store/authSlice'
import { translations } from '../../data/translations'
import './LoginForm.css'

// Форма входа и регистрации
function LoginForm() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём список зарегистрированных пользователей из хранилища
  const users = useSelector((state) => state.auth.users)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Состояние режима: true это регистрация, false это вход
  const [isRegister, setIsRegister] = useState(false)

  // Состояния полей формы и кнопки «Показать пароль»
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Текст ошибки, если пользователь ввёл неверные данные
  const [error, setError] = useState('')

  // Функция переключает режим между входом и регистрацией
  function handleModeChange(mode) {
    if (mode === 'register') {
      setIsRegister(true)
    } else {
      setIsRegister(false)
    }
    setError('')
  }

  // Функция сохраняет введённый email
  function handleEmailChange(event) {
    setEmail(event.target.value)
  }

  // Функция сохраняет введённый пароль
  function handlePasswordChange(event) {
    setPassword(event.target.value)
  }

  // Функция показывает или скрывает пароль
  function handleToggleShowPassword() {
    setShowPassword(!showPassword)
  }

  // Функция отправляет форму входа или регистрации
  function handleSubmit(event) {
    event.preventDefault()

    if (email.trim() === '' || password.trim() === '') {
      setError(currentTexts.accountPage.errorFill)
      return
    }

    const cleanEmail = email.trim().toLowerCase()

    // Если режим регистрации, проверяем, нет ли такого пользователя
    if (isRegister === true) {
      let userExists = false

      for (let i = 0; i < users.length; i++) {
        if (users[i].email.toLowerCase() === cleanEmail) {
          userExists = true
        }
      }

      if (userExists === true) {
        setError(currentTexts.accountPage.errorRegister)
        return
      }

      // Регистрируем нового пользователя и сразу входим под ним
      dispatch(
        authActions.register({
          email: cleanEmail,
          password: password,
          name: cleanEmail.split('@')[0],
        }),
      )
      return
    }

    // Админ входит под специальным логином с любым паролем
    if (cleanEmail === 'admin@gmail.com') {
      dispatch(
        authActions.login({
          email: 'admin@gmail.com',
          name: currentTexts.accountPage.adminTitle,
        }),
      )
      return
    }

    // Ищем пользователя с таким email и паролем
    let foundUser = null

    for (let i = 0; i < users.length; i++) {
      if (
        users[i].email.toLowerCase() === cleanEmail &&
        users[i].password === password
      ) {
        foundUser = users[i]
      }
    }

    if (foundUser === null) {
      setError(currentTexts.accountPage.errorLogin)
      return
    }

    // Входим под найденным пользователем
    dispatch(
      authActions.login({
        email: foundUser.email,
        name: foundUser.name,
      }),
    )
  }

  // Тип поля: пароль или обычный текст
  let passwordType = 'password'
  if (showPassword === true) {
    passwordType = 'text'
  }

  return (
    <div className="login-form">
      {/* Переключатель «Вход / Регистрация» */}
      <div className="login-form__tabs">
        <button
          type="button"
          className={isRegister === false ? 'login-form__tab login-form__tab_active' : 'login-form__tab'}
          onClick={function () {
            handleModeChange('login')
          }}
        >
          {currentTexts.accountPage.loginTab}
        </button>

        <button
          type="button"
          className={isRegister === true ? 'login-form__tab login-form__tab_active' : 'login-form__tab'}
          onClick={function () {
            handleModeChange('register')
          }}
        >
          {currentTexts.accountPage.registerTab}
        </button>
      </div>

      <form className="login-form__form" onSubmit={handleSubmit}>
        <label className="login-form__label">
          {currentTexts.accountPage.email}
          <input
            type="email"
            className="login-form__input"
            placeholder="example@gmail.com"
            value={email}
            onChange={handleEmailChange}
          />
        </label>

        <label className="login-form__label">
          {currentTexts.accountPage.password}
          <div className="login-form__password-row">
            <input
              type={passwordType}
              className="login-form__input"
              placeholder="••••••••"
              value={password}
              onChange={handlePasswordChange}
            />
            <button
              type="button"
              className="login-form__show"
              onClick={handleToggleShowPassword}
            >
              {showPassword === true
                ? currentTexts.accountPage.hide
                : currentTexts.accountPage.show}
            </button>
          </div>
        </label>

        {/* Показываем ошибку, если вход или регистрация не удались */}
        {error !== '' ? <p className="login-form__error">{error}</p> : null}

        <button type="submit" className="login-form__submit">
          {isRegister === true
            ? currentTexts.accountPage.registerButton
            : currentTexts.accountPage.loginButton}
        </button>
      </form>
    </div>
  )
}

export default LoginForm