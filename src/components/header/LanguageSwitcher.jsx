import { useDispatch, useSelector } from 'react-redux'
import { uiActions } from '../../store/uiSlice'
import './LanguageSwitcher.css'

// Список языков, которые поддерживает сайт
const languages = [
  { code: 'KG', label: 'KG' },
  { code: 'RU', label: 'RU' },
  { code: 'EN', label: 'EN' },
]

// Кнопки выбора языка интерфейса
function LanguageSwitcher() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём текущий язык из хранилища
  const language = useSelector((state) => state.ui.language)

  // Функция меняет язык сайта при нажатии на кнопку
  function handleChooseLanguage(code) {
    dispatch(uiActions.setLanguage(code))
  }

  return (
    <div className="lang">
      {languages.map(function (item) {
        // Проверяем, активный ли это язык
        let buttonClass = 'lang__button'
        if (item.code === language) {
          buttonClass = 'lang__button lang__button_active'
        }

        return (
          <button
            key={item.code}
            type="button"
            className={buttonClass}
            onClick={function () {
              handleChooseLanguage(item.code)
            }}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

export default LanguageSwitcher