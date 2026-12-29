import './AdminDashboard.css'

// Категории блюд, сгруппированные для круговой диаграммы
const GROUP_BY_CATEGORY = {
  signature: 'burgers',
  chicken: 'burgers',
  grill: 'burgers',
  combo: 'combos',
  drinks: 'drinks',
  snacks: 'snacks',
  sauces: 'snacks',
}

// Порядок и цвета сегментов круговой диаграммы
const DONUT_KEYS = ['burgers', 'combos', 'drinks', 'snacks']
const DONUT_COLORS = {
  burgers: '#ff7a1a',
  combos: '#22d3ee',
  drinks: '#a855f7',
  snacks: '#34d399',
}

// Доля расходов (себестоимость) от выручки для финансового графика
// (та же доля, что и в финансовом отчёте админ-панели)
const EXPENSES_SHARE = 0.55

// Функция строит плавную кривую по точкам (кубические безье между серединами)
function buildSmoothPath(points) {
  if (points.length === 0) {
    return ''
  }

  let d = 'M ' + points[0].x + ' ' + points[0].y

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const midX = (p0.x + p1.x) / 2
    d += ' C ' + midX + ' ' + p0.y + ', ' + midX + ' ' + p1.y + ', ' + p1.x + ' ' + p1.y
  }

  return d
}

// Процент изменения показателя к прошлому месяцу
function growthPercent(current, prev) {
  if (prev <= 0) {
    return current > 0 ? 100 : 0
  }
  return Math.round(((current - prev) / prev) * 100)
}

// Круговой индикатор прогресса для KPI-карточки
function ProgressRing({ percent, color }) {
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const dash = (percent / 100) * circumference

  return (
    <svg className="dash-kpi__ring" viewBox="0 0 60 60" aria-hidden="true">
      <circle
        cx="30"
        cy="30"
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="6"
      />
      <circle
        cx="30"
        cy="30"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={dash + ' ' + (circumference - dash)}
        transform="rotate(-90 30 30)"
      />
      <text x="30" y="34" textAnchor="middle" className="dash-kpi__ring-text">
        {percent}%
      </text>
    </svg>
  )
}

// Дашборд админ-панели: аналитика только по реальным данным
function AdminDashboard({ t, currency, products, orders, cateringRequests, users, language }) {
  // Локаль для форматирования чисел и названий месяцев
  let locale = 'ru-RU'
  if (language === 'en') {
    locale = 'en-US'
  }
  if (language === 'kg') {
    locale = 'ky-KG'
  }

  // Текущая дата и последние 6 месяцев
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const months = []
  for (let i = 5; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - i, 1)
    months.push({
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleDateString(locale, { month: 'short' }),
    })
  }

  // Карта блюд по id, чтобы узнать категорию товара в заказе
  const productById = {}
  for (let i = 0; i < products.length; i++) {
    productById[products[i].id] = products[i]
  }

  // Счётчики для аналитики
  let totalRevenue = 0
  const categoryTotals = { burgers: 0, combos: 0, drinks: 0, snacks: 0 }
  const weekOrders = [0, 0, 0, 0, 0, 0, 0]
  const monthRevenue = months.map(function () {
    return 0
  })
  const monthOrders = months.map(function () {
    return 0
  })

  const prevMonthDate = new Date(currentYear, currentMonth - 1, 1)
  let currentMonthRevenue = 0
  let prevMonthRevenue = 0
  let currentMonthOrders = 0
  let prevMonthOrders = 0

  // Проходим по всем заказам и собираем статистику
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i]
    const total = Number(order.total) || 0
    totalRevenue = totalRevenue + total

    // id заказа — это Date.now() в момент оформления, поэтому это надёжная дата
    const orderDate = new Date(Number(order.id) || now.getTime())
    const orderYear = orderDate.getFullYear()
    const orderMonth = orderDate.getMonth()

    // День недели: getDay() даёт 0 для воскресенья, переводим к Пн..Вс
    const dayIndex = (orderDate.getDay() + 6) % 7
    weekOrders[dayIndex] = weekOrders[dayIndex] + 1

    // Выручка и число заказов по месяцам
    for (let j = 0; j < months.length; j++) {
      if (months[j].year === orderYear && months[j].month === orderMonth) {
        monthRevenue[j] = monthRevenue[j] + total
        monthOrders[j] = monthOrders[j] + 1
      }
    }

    // Текущий и прошлый месяц для роста в процентах
    if (orderYear === currentYear && orderMonth === currentMonth) {
      currentMonthRevenue = currentMonthRevenue + total
      currentMonthOrders = currentMonthOrders + 1
    }
    if (orderYear === prevMonthDate.getFullYear() && orderMonth === prevMonthDate.getMonth()) {
      prevMonthRevenue = prevMonthRevenue + total
      prevMonthOrders = prevMonthOrders + 1
    }

    // Суммы по категориям блюд из состава заказа
    if (Array.isArray(order.items)) {
      for (let k = 0; k < order.items.length; k++) {
        const item = order.items[k]
        const product = productById[item.id]
        const category = product ? product.category : ''
        const group = GROUP_BY_CATEGORY[category] || 'snacks'
        const amount = (Number(item.price) || 0) * (Number(item.count) || 1)
        categoryTotals[group] = categoryTotals[group] + amount
      }
    }
  }

  // Активные пользователи — те, у кого есть хотя бы один заказ
  let activeUsers = 0
  for (let i = 0; i < users.length; i++) {
    for (let j = 0; j < orders.length; j++) {
      if (orders[j].email === users[i].email) {
        activeUsers = activeUsers + 1
        break
      }
    }
  }

  // Принятые заявки кейтеринга: реальные обращения с формы «Кейтеринг и опт».
  // Суммы у заявок нет, поэтому они увеличивают счётчик заказов, но не выручку
  const safeCateringRequests = Array.isArray(cateringRequests) ? cateringRequests : []
  const acceptedCateringCount = safeCateringRequests.filter(function (request) {
    return request.status === 'done'
  }).length

  // Итоговые значения KPI: только реальные данные
  const totalOrders = orders.length + acceptedCateringCount
  const totalUsers = users.length

  // Форматирование числа в локальную строку
  function formatNumber(value) {
    return value.toLocaleString(locale)
  }

  // Подпись роста: «+18% за месяц» / «-5% за месяц» / «0% за месяц»
  function formatGrowth(value) {
    const sign = value > 0 ? '+' : ''
    return sign + value + '% ' + t.kpi.perMonth
  }

  // KPI-карточки: подпись, значение, пояснение, рост и прогресс кольца
  const kpiCards = [
    {
      key: 'revenue',
      label: t.kpi.revenue,
      value: formatNumber(totalRevenue) + ' ' + currency,
      hint: t.kpi.revenueHint,
      growth: formatGrowth(growthPercent(currentMonthRevenue, prevMonthRevenue)),
      percent: totalRevenue > 0 ? Math.round((currentMonthRevenue / totalRevenue) * 100) : 0,
      color: '#ff7a1a',
    },
    {
      key: 'orders',
      label: t.kpi.orders,
      value: formatNumber(totalOrders),
      hint: t.kpi.ordersHint,
      growth: formatGrowth(growthPercent(currentMonthOrders, prevMonthOrders)),
      percent: totalOrders > 0 ? Math.round((currentMonthOrders / totalOrders) * 100) : 0,
      color: '#22d3ee',
    },
    {
      key: 'dishes',
      label: t.kpi.dishes,
      value: formatNumber(products.length),
      hint: t.kpi.dishesHint,
      growth: t.kpi.dishesGrowth,
      percent: Math.min(100, Math.round((products.length / 30) * 100)),
      color: '#a855f7',
    },
    {
      key: 'users',
      label: t.kpi.users,
      value: formatNumber(totalUsers),
      hint: t.kpi.usersHint,
      growth: formatNumber(activeUsers) + ' ' + t.kpi.usersActive,
      percent: totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0,
      color: '#34d399',
    },
  ]

  // Геометрия круговой диаграммы
  const categorySum = categoryTotals.burgers + categoryTotals.combos + categoryTotals.drinks + categoryTotals.snacks
  const donutRadius = 54
  const donutCircumference = 2 * Math.PI * donutRadius
  let donutOffset = 0
  const donutSegments = DONUT_KEYS.map(function (key) {
    const amount = categoryTotals[key]
    const length = categorySum > 0 ? (amount / categorySum) * donutCircumference : 0
    const segment = {
      key: key,
      color: DONUT_COLORS[key],
      amount: amount,
      percent: categorySum > 0 ? Math.round((amount / categorySum) * 100) : 0,
      dasharray: length + ' ' + (donutCircumference - length),
      dashoffset: -donutOffset,
    }
    donutOffset = donutOffset + length
    return segment
  })

  // Геометрия столбчатой диаграммы
  const weekMax = Math.max(weekOrders[0], weekOrders[1], weekOrders[2], weekOrders[3], weekOrders[4], weekOrders[5], weekOrders[6], 1)
  const barChartHeight = 150
  const barAreaTop = 30
  const barAreaBottom = barAreaTop + barChartHeight
  const barAreaLeft = 28
  const barAreaRight = 342
  const barStep = (barAreaRight - barAreaLeft) / weekOrders.length
  const barWidth = 26
  const barGridFractions = [0, 0.25, 0.5, 0.75, 1]

  // Геометрия линейного графика (выручка и расходы по месяцам)
  const expensesByMonth = monthRevenue.map(function (value) {
    return Math.round(value * EXPENSES_SHARE)
  })
  const lineMax = Math.max(
    Math.max.apply(null, monthRevenue),
    Math.max.apply(null, expensesByMonth),
    1,
  )
  const lineTop = 34
  const lineBottom = 168
  const lineLeft = 30
  const lineRight = 330
  const lineStep = (lineRight - lineLeft) / (months.length - 1)

  function lineY(value) {
    return lineBottom - (value / lineMax) * (lineBottom - lineTop)
  }

  const revenuePoints = monthRevenue.map(function (value, index) {
    return { x: lineLeft + index * lineStep, y: lineY(value) }
  })

  const expensesPoints = expensesByMonth.map(function (value, index) {
    return { x: lineLeft + index * lineStep, y: lineY(value) }
  })

  const revenuePath = buildSmoothPath(revenuePoints)
  const expensesPath = buildSmoothPath(expensesPoints)

  return (
    <div className="dash">
      {/* Верхний ряд: 4 KPI-карточки */}
      <div className="dash-kpi">
        {kpiCards.map(function (card) {
          return (
            <article key={card.key} className="dash-kpi__card">
              <div className="dash-kpi__info">
                <p className="dash-kpi__label">{card.label}</p>
                <strong className="dash-kpi__value">{card.value}</strong>
                <p className="dash-kpi__hint">{card.hint}</p>
                <span className="dash-kpi__growth" style={{ color: card.color }}>
                  {card.growth}
                </span>
              </div>
              <ProgressRing percent={card.percent} color={card.color} />
            </article>
          )
        })}
      </div>

      {/* Средний ряд: 3 SVG-диаграммы */}
      <div className="dash-charts">
        {/* 1. Круговая диаграмма (Donut) — реальные продажи по категориям */}
        <article className="dash-card">
          <div className="dash-card__head">
            <h3 className="dash-card__title">{t.charts.salesTitle}</h3>
            <p className="dash-card__subtitle">{t.charts.salesSubtitle}</p>
          </div>

          <div className="dash-donut">
            <svg className="dash-donut__svg" viewBox="0 0 140 140" role="img" aria-label={t.charts.salesTitle}>
              <circle
                cx="70"
                cy="70"
                r={donutRadius}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="18"
              />
              {donutSegments.map(function (segment) {
                return (
                  <circle
                    key={segment.key}
                    cx="70"
                    cy="70"
                    r={donutRadius}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth="18"
                    strokeDasharray={segment.dasharray}
                    strokeDashoffset={segment.dashoffset}
                    transform="rotate(-90 70 70)"
                  />
                )
              })}
              <text x="70" y="66" textAnchor="middle" className="dash-donut__center-value">
                {categorySum > 0 ? formatNumber(categorySum) : t.kpi.noData}
              </text>
              <text x="70" y="82" textAnchor="middle" className="dash-donut__center-label">
                {currency}
              </text>
            </svg>

            <ul className="dash-legend">
              {donutSegments.map(function (segment) {
                return (
                  <li key={segment.key} className="dash-legend__item">
                    <span
                      className="dash-legend__dot"
                      style={{ backgroundColor: segment.color }}
                    ></span>
                    <span className="dash-legend__name">{t.charts[segment.key]}</span>
                    <span className="dash-legend__value">{segment.percent}%</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </article>

        {/* 2. Столбчатая диаграмма (Bar) — заказы по дням недели из реальных заказов */}
        <article className="dash-card">
          <div className="dash-card__head">
            <h3 className="dash-card__title">{t.charts.weekTitle}</h3>
            <p className="dash-card__subtitle">{t.charts.weekSubtitle}</p>
          </div>

          <svg className="dash-bars" viewBox="0 0 360 215" role="img" aria-label={t.charts.weekTitle}>
            {barGridFractions.map(function (fraction) {
              const y = barAreaBottom - fraction * barChartHeight
              return (
                <g key={fraction}>
                  <line
                    x1={barAreaLeft}
                    y1={y}
                    x2={barAreaRight}
                    y2={y}
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth="1"
                  />
                  <text x={barAreaLeft - 4} y={y + 4} textAnchor="end" className="dash-bars__axis">
                    {Math.round(weekMax * fraction)}
                  </text>
                </g>
              )
            })}

            {weekOrders.map(function (value, index) {
              const x = barAreaLeft + index * barStep + (barStep - barWidth) / 2
              const height = (value / weekMax) * barChartHeight
              const y = barAreaBottom - height
              return (
                <g key={index}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(height, 2)}
                    rx="6"
                    fill={index === 5 ? '#ff7a1a' : '#22d3ee'}
                    opacity={index === 5 ? 1 : 0.75}
                  />
                  <text x={x + barWidth / 2} y={y - 7} textAnchor="middle" className="dash-bars__value">
                    {value}
                  </text>
                  <text x={x + barWidth / 2} y={barAreaBottom + 20} textAnchor="middle" className="dash-bars__day">
                    {t.charts.days[index]}
                  </text>
                </g>
              )
            })}
          </svg>
        </article>

        {/* 3. Двойной линейный график (Line) — выручка и расходы за последние 6 месяцев */}
        <article className="dash-card">
          <div className="dash-card__head">
            <h3 className="dash-card__title">{t.charts.financeTitle}</h3>
            <p className="dash-card__subtitle">{t.charts.financeSubtitle}</p>
          </div>

          <ul className="dash-legend dash-legend_row">
            <li className="dash-legend__item">
              <span className="dash-legend__dot" style={{ backgroundColor: '#22d3ee' }}></span>
              <span className="dash-legend__name">{t.charts.revenue}</span>
            </li>
            <li className="dash-legend__item">
              <span className="dash-legend__dot" style={{ backgroundColor: '#fb7185' }}></span>
              <span className="dash-legend__name">{t.charts.expenses}</span>
            </li>
          </ul>

          <svg className="dash-line" viewBox="0 0 360 200" role="img" aria-label={t.charts.financeTitle}>
            {[0, 1, 2, 3].map(function (index) {
              const y = lineTop + (index * (lineBottom - lineTop)) / 3
              return (
                <line
                  key={index}
                  x1={lineLeft}
                  y1={y}
                  x2={lineRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth="1"
                />
              )
            })}

            {/* Плавная линия выручки (бирюзовая) */}
            <path
              d={revenuePath}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Плавная линия расходов (оранжево-розовая) */}
            <path
              d={expensesPath}
              fill="none"
              stroke="#fb7185"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {revenuePoints.map(function (point, index) {
              return (
                <circle
                  key={'rev-' + index}
                  cx={point.x}
                  cy={point.y}
                  r="3.5"
                  fill="#151924"
                  stroke="#22d3ee"
                  strokeWidth="2"
                />
              )
            })}

            {expensesPoints.map(function (point, index) {
              return (
                <circle
                  key={'exp-' + index}
                  cx={point.x}
                  cy={point.y}
                  r="3.5"
                  fill="#151924"
                  stroke="#fb7185"
                  strokeWidth="2"
                />
              )
            })}

            {months.map(function (month, index) {
              return (
                <text
                  key={month.label + index}
                  x={lineLeft + index * lineStep}
                  y={lineBottom + 22}
                  textAnchor="middle"
                  className="dash-line__month"
                >
                  {month.label}
                </text>
              )
            })}
          </svg>
        </article>
      </div>
    </div>
  )
}

export default AdminDashboard
