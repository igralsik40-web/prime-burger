import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Eye, EyeOff } from 'lucide-react'
import { authActions } from '../../store/authSlice'
import { pushUser } from '../../services/api'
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

  // Состояния полей формы и кнопки «Показать пароль»:
  // телефон сразу начинается с кода Кыргызстана +996
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('+996')
  const [showPassword, setShowPassword] = useState(false)

  // При каждом открытии формы очищаем поля: браузер не должен
  // запоминать и подставлять прошлый логин и пароль после выхода
  useEffect(function () {
    setEmail('')
    setPassword('')
    setPhone('+996')
    setShowPassword(false)
  }, [])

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

  // Функция сохраняет введённый телефон: префикс +996 нестираемый,
  // после него только цифры, максимум 9 цифр (итого 13 символов +996XXXXXXXXX)
  function handlePhoneChange(event) {
    // Оставляем только цифры
    const digits = event.target.value.replace(/\D/g, '')

    // Префикс +996 всегда на месте: пользователь не может его стереть или изменить
    let afterPrefix = digits

    if (afterPrefix.startsWith('996')) {
      afterPrefix = afterPrefix.slice(3)
    }

    // После кода страны максимум 9 цифр
    if (afterPrefix.length > 9) {
      afterPrefix = afterPrefix.slice(0, 9)
    }

    setPhone('+996' + afterPrefix)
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
      // Номер телефона должен быть строго в формате +996XXXXXXXXX:
      // код +996 и ровно 9 цифр после него (итого 13 символов)
      const phoneDigits = phone.trim().replace(/\D/g, '')
      if (phoneDigits.length !== 12 || phone.trim().slice(0, 4) !== '+996') {
        setError(currentTexts.accountPage.errorPhone)
        return
      }

      // Собираем нового пользователя сразу здесь, чтобы отправить его
      // и в локальное хранилище, и в общее облако
      const newUser = {
        email: cleanEmail,
        password: password,
        name: cleanEmail.split('@')[0],
        phone: phone.trim(),
        role: 'user',
        registeredAt: new Date().toLocaleDateString(),
      }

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
      dispatch(authActions.register(newUser))

      // Отправляем пользователя в общее облачное хранилище,
      // чтобы он появился во вкладке «Пользователи» у администратора
      pushUser(newUser)

      // очищаем форму после регистрации
      setEmail('')
      setPassword('')
      setPhone('+996')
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

      <form className="login-form__form" onSubmit={handleSubmit} autoComplete="off">
        <label className="login-form__label">
          {currentTexts.accountPage.email}
          {/* Нестандартное имя поля: браузер не узнает его как email
              и не будет автозаполнять старым логином после выхода */}
          <input
            type="email"
            name="pb-user-field"
            className="login-form__input"
            placeholder="example@gmail.com"
            value={email}
            onChange={handleEmailChange}
            autoComplete="off"
          />
        </label>

        <label className="login-form__label">
          {currentTexts.accountPage.password}
          <div className="login-form__password-row">
            {/* Нестандартное имя поля: браузер не узнает его как пароль
                и не будет автозаполнять старым паролем после выхода */}
            <input
              type={passwordType}
              name="pb-secret-field"
              className="login-form__input login-form__input_password"
              placeholder="••••••••"
              value={password}
              onChange={handlePasswordChange}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="login-form__eye"
              onClick={handleToggleShowPassword}
              aria-label={
                showPassword === true
                  ? currentTexts.accountPage.hide
                  : currentTexts.accountPage.show
              }
              title={
                showPassword === true
                  ? currentTexts.accountPage.hide
                  : currentTexts.accountPage.show
              }
            >
              {showPassword === true ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {/* Поле телефона нужно только при регистрации */}
        {isRegister === true ? (
          <label className="login-form__label">
            {currentTexts.admin.users.phone}
            <input
              type="tel"
              name="pb-phone-field"
              className="login-form__input"
              placeholder="+996 ___ ___ ___"
              value={phone}
              onChange={handlePhoneChange}
              maxLength={13}
              autoComplete="off"
            />
          </label>
        ) : null}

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