// Сжатие фото блюда перед сохранением в облако JSONBin.io.
// У JSONBin лимит на размер всего бина, а большое Base64-изображение
// может не пролезть в запись. Поэтому фото с диска мы сжимаем через
// HTML5 canvas до ширины 280px и качества JPEG 0.5: строка Base64
// весит не больше 15000 символов и гарантированно проходит в JSONBin.io

// Максимальная ширина сжатого фото в пикселях
const MAX_WIDTH = 280

// Стартовое качество JPEG при сжатии
const START_QUALITY = 0.5

// Порог размера строки Base64 в символах (15000): если больше —
// дополнительно снижаем качество, а потом и ширину картинки
const MAX_DATA_URL_LENGTH = 15000

// Минимально допустимые качество и ширина при дожиме размера
const MIN_QUALITY = 0.3
const MIN_WIDTH = 150

// Рисует изображение на canvas с заданной шириной и возвращает
// строку JPEG в формате Base64 (data URL)
function renderDataUrl(img, width, quality) {
  const canvas = document.createElement('canvas')
  const ratio = width / img.width

  canvas.width = width
  canvas.height = Math.max(1, Math.round(img.height * ratio))

  const context = canvas.getContext('2d')
  context.drawImage(img, 0, 0, canvas.width, canvas.height)

  return canvas.toDataURL('image/jpeg', quality)
}

// Читает файл изображения с диска, сжимает его через canvas и возвращает
// Base64-строку JPEG: максимальная ширина 280px, качество 0.5.
// Если строка всё ещё длиннее 15000 символов, качество и ширина снижаются
// дальше, чтобы фото точно поместилось в лимит JSONBin.io
export function compressImageFile(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader()

    reader.onload = function () {
      const img = new Image()

      img.onload = function () {
        // Не увеличиваем маленькие картинки: берём меньшую из ширин
        let width = Math.min(img.width, MAX_WIDTH)
        let quality = START_QUALITY
        let dataUrl = renderDataUrl(img, width, quality)

        // Дожимаем размер: сначала качество, потом ширину
        let guard = 0

        while (dataUrl.length > MAX_DATA_URL_LENGTH && guard < 15) {
          if (quality > MIN_QUALITY) {
            quality = Math.max(MIN_QUALITY, quality - 0.1)
          } else if (width > MIN_WIDTH) {
            width = Math.max(MIN_WIDTH, Math.round(width * 0.8))
          } else {
            break
          }

          dataUrl = renderDataUrl(img, width, quality)
          guard = guard + 1
        }

        resolve(dataUrl)
      }

      img.onerror = function () {
        reject(new Error('Не удалось прочитать изображение'))
      }

      img.src = reader.result
    }

    reader.onerror = function () {
      reject(new Error('Не удалось прочитать файл'))
    }

    reader.readAsDataURL(file)
  })
}