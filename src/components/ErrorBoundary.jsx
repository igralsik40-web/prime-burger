import { Component } from 'react'
import './ErrorBoundary.css'

// Ловушка ошибок: если внутри приложения что-то сломалось при отрисовке,
// она показывает аккуратный экран вместо пустой белой страницы.
// Поэтому это классовый компонент: хуки так не умеют.
class ErrorBoundary extends Component {
  // Начальное состояние: ошибки ещё нет
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
    }
  }

  // React вызывает этот метод автоматически, когда внутри произошла ошибка.
  // Здесь мы просто запоминаем, что ошибка есть, чтобы показать запасной экран.
  static getDerivedStateFromError() {
    return {
      hasError: true,
    }
  }

  // Вызывается уже после того, как ошибка поймана: пишем её в консоль,
  // чтобы разработчику было проще найти причину
  componentDidCatch(error, errorInfo) {
    console.error('Ошибка в приложении:', error, errorInfo)
  }

  // Функция перезагружает страницу по нажатию на кнопку
  handleReload = () => {
    window.location.reload()
  }

  // Если ошибки нет - показываем приложение как обычно
  render() {
    if (this.state.hasError === false) {
      return this.props.children
    }

    // Если ошибка есть - показываем аккуратное сообщение с кнопкой
    return (
      <div className="error-boundary">
        <div className="error-boundary__card">
          <h1 className="error-boundary__title">Что-то пошло не так</h1>
          <p className="error-boundary__text">
            Произошла непредвиденная ошибка. Попробуйте перезагрузить страницу.
          </p>
          <button
            type="button"
            className="error-boundary__button"
            onClick={this.handleReload}
          >
            Перезагрузить страницу
          </button>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary