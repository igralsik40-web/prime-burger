import { useState } from 'react'
import './DishImage.css'

// Картинка блюда: если фото из интернета не загрузилось, показываем локальную картинку
function DishImage({ src, fallback, alt, className }) {
  // Текущая ссылка на картинку, которую показываем
  const [imageSrc, setImageSrc] = useState(src)

  // Функция срабатывает, когда картинка не смогла загрузиться
  function handleError() {
    if (imageSrc !== fallback) {
      setImageSrc(fallback)
    }
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={'dish-image ' + className}
      onError={handleError}
      loading="lazy"
    />
  )
}

export default DishImage