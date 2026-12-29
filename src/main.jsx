import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import './index.css'
import App from './App.jsx'

// Сразу применяем сохранённую тему до отрисовки страницы:
// так после перезагрузки (F5) нет вспышки дневной темы
const savedTheme = store.getState().ui.theme
document.documentElement.setAttribute('data-theme', savedTheme)
document.body.setAttribute('data-theme', savedTheme)

// Точка входа: подключаем Redux-хранилище ко всему приложению
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)