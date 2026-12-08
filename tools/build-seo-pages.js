'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DOMAIN = 'https://tokdom.by';
const ASSET_VER = '5';

const PAGES = [
  {
    slug: 'novostroyka',
    serviceKey: 'novostroyka',
    shortName: 'Новостройки под ключ',
    crumb: 'Электрика в новостройке',
    title: 'Разводка электрики в новостройке под ключ в Минске — tokdom',
    description: 'Электромонтаж в новостройках Минска (Минск Мир, Новая Боровая, Левада): план трасс, лазерная разметка, кабель ВВГнг-LS (ГОСТ), опрессовка ГМЛ, сборка щита.',
    h1: 'Разводка электрики в новостройках «под ключ» в Минске',
    lead: 'Выполняем полный цикл электромонтажа в квартирах со свободной планировкой и без отделки: от схемы кабельных трасс и штробления без пыли до сборки и маркировки вводного щита.',
    tag: '/novostroyka · ВВГнг-LS · ГМЛ',
    objectLabel: 'Новостройка',
    paramLabel: 'Площадь квартиры',
    paramOptions: ['до 50 м²', '50–80 м²', '80–120 м²', 'больше 120 м²'],
    includes: [
      'Составление детального плана кабельных трасс по расстановке мебели и техники',
      'Лазерная разметка уровней розеток, выключателей и трасс',
      'Прокладка силовых и слаботочных линий (интернет, ТВ, домофон) по потолку или в полу',
      'Высверливание посадочных мест под подрозетники без пыли и сколов',
      'Соединение распределительных коробок опрессовкой медными гильзами ГМЛ в клеевой термоусадке',
      'Сборка, расключение и подключение вводного распределительного щита с понятной маркировкой'
    ],
    audience: 'Владельцам квартир со свободной планировкой и черновой отделкой в ЖК Минска: «Минск Мир», «Новая Боровая», «Левада», «Маяк Минска», «Олимпик Парк» и всех районах города.',
    faqs: [
      {
        q: 'Когда лучше вызывать электрика в новостройку?',
        a: 'Оптимально — сразу после возведения перегородок и утверждения плана кухни и расстановки мебели, до начала штукатурных работ и заливки стяжки.'
      },
      {
        q: 'Можно ли прислать план квартиры от застройщика для расчёта?',
        a: 'Да, отправьте планировку или дизайн-проект в @TokDombot или оставьте заявку в форме выше — мастер разберёт схему, предложит оптимальные группы в щите и подготовит смету.'
      },
      {
        q: 'Как вы соединяете провода под чистовой отделкой?',
        a: 'Используем необслуживаемую опрессовку медными гильзами ГМЛ в термоусадке — контакт монолитный, не ослабевает и не греется под нагрузкой.'
      }
    ]
  },
  {
    slug: 'zamena-provodki',
    serviceKey: 'vtorichka',
    shortName: 'Замена проводки во вторичке',
    crumb: 'Замена проводки во вторичке',
    title: 'Замена проводки в квартире в Минске (панелька, хрущёвка, сталинка) — tokdom',
    description: 'Полная замена старой алюминиевой проводки во вторичном жилье в Минске: штробление без пыли со строительным пылесосом, медный кабель ВВГнг-LS (ГОСТ), перенос щитка в квартиру.',
    h1: 'Полная замена проводки во вторичном жилье в Минске',
    lead: 'Меняем ветхую алюминиевую проводку на медный негорючий кабель ВВГнг-LS (ГОСТ) с принудительным пылеудалением, защитой от скачков напряжения и переносом щитка внутрь квартиры.',
    tag: '/vtorichka · Без пыли · ГОСТ',
    objectLabel: 'Вторичка',
    paramLabel: 'Площадь квартиры',
    paramOptions: ['до 50 м²', '50–80 м²', '80–120 м²', 'больше 120 м²'],
    includes: [
      'Аккуратный демонтаж старого алюминиевого провода и ветхих коробок',
      'Нарезка кабельных каналов двухдисковым штроборезом с подключением промышленного строительного пылесоса',
      'Монтаж медного негорючего кабеля ВВГнг-LS (ГОСТ) с выделенными линиями на кухню и стиральную машину',
      'Вмазка подрозетников в единый горизонт по лазерному нивелиру',
      'Перенос электросчётчика и распределительного щитка внутрь квартиры с установкой УЗО и реле напряжения'
    ],
    audience: 'Жителям панельных домов, хрущёвок, чешек и сталинок в Минске, где старая проводка искрит, греется или не выдерживает современные бытовые приборы.',
    faqs: [
      {
        q: 'Можно ли поменять проводку в жилой квартире без облака пыли?',
        a: 'Да, работаем поэтапно комната за комнатой. Двухдисковый штроборез и коронки подключены напрямую к промышленному строительному пылесосу — основная пыль собирается сразу в бак.'
      },
      {
        q: 'Зачем переносить щиток с лестничной клетки в квартиру?',
        a: 'Внутри квартиры проще разместить полноценную защиту (реле напряжения, УЗО, отдельные автоматы на кухню и санузел), иметь быстрый доступ к управлению и защитить автоматику от посторонних.'
      },
      {
        q: 'Какой кабель вы используете при замене проводки?',
        a: 'Только медный негорючий кабель ВВГнг-LS по ГОСТ с точным подбором сечения: 3×1.5 на освещение, 3×2.5 на розеточные группы и 3×4.0–3×6.0 на варочную панель.'
      }
    ]
  },
  {
    slug: 'sborka-shchita',
    serviceKey: 'shchit',
    shortName: 'Сборка и модернизация щита',
    crumb: 'Сборка электрощита',
    title: 'Сборка и переборка электрощита в Минске — УЗО и реле напряжения — tokdom',
    description: 'Профессиональная сборка, переборка и модернизация распределительных щитов 220V/380V в Минске: расчёт номиналов, реле контроля напряжения, УЗО, дифавтоматы и маркировка групп.',
    h1: 'Сборка, переборка и модернизация распределительных щитов в Минске',
    lead: 'Собираем и перебираем электрощиты 220V и 380V с инженерной аккуратностью: правильные номиналы, защита бытовой техники от обрыва нуля и скачков, УЗО от утечек и читаемая схема каждой группы.',
    tag: '/shchit · 220V/380V · 30mA',
    objectLabel: 'Электрощит',
    paramLabel: 'Что нужно сделать со щитом',
    paramOptions: ['Собрать новый', 'Перебрать существующий', 'Добавить реле / УЗО', 'Нужна консультация'],
    includes: [
      'Расчёт реальных нагрузок и подбор номиналов защитных аппаратов под сечения кабеля',
      'Установка реле контроля напряжения для защиты бытовой техники от обрыва нуля и скачков 220V/380V',
      'Монтаж УЗО и дифавтоматов (30mA) для защиты людей от поражения током при утечках',
      'Применение распределительных гребёнок и наконечников НШВИ вместо скруток в клеммах',
      'Аккуратная укладка проводников и понятная печатная маркировка каждой линии'
    ],
    audience: 'Владельцам квартир и частных домов, которым нужна надёжная защита дорогой техники (холодильники, котлы, компьютеры, духовые шкафы) и идеальный порядок в щите.',
    faqs: [
      {
        q: 'Зачем ставить реле контроля напряжения в квартире?',
        a: 'При обрыве нуля в подъездном стояке в розетках вместо 230V может оказаться до 380V. Реле мгновенно отключает питание и спасает холодильник, телевизор, компьютер и котёл от сгорания.'
      },
      {
        q: 'Можете перебрать старый щит от застройщика без полной замены проводки?',
        a: 'Да. Пришлите фото открытого щита в @TokDombot — оценим запас места на DIN-рейках, составим схему модернизации и добавим реле напряжения и УЗО.'
      },
      {
        q: 'Вы помогаете с подбором и закупкой автоматики?',
        a: 'Да, мы составляем точную спецификацию по всем модулям и корпусу щита. Вы можете купить комплектующие по списку или доверить закупку нам.'
      }
    ]
  },
  {
    slug: 'dom-kottedzh',
    serviceKey: 'dom',
    shortName: 'Дома, коттеджи и таунхаусы',
    crumb: 'Электрика в доме и коттедже',
    title: 'Электромонтаж в частном доме, коттедже и таунхаусе (380V) в Минской области — tokdom',
    description: 'Электрика в частных домах, коттеджах и таунхаусах Минска и Минского района (Колодищи, Боровляны, Заславль, Ратомка): ввод 380V, баланс фаз, баня, гараж и уличное освещение.',
    h1: 'Электромонтаж в домах, коттеджах и таунхаусах (380V)',
    lead: 'Проектируем и монтируем электрику в загородных домах и таунхаусах Минска и Минской области: трёхфазный ввод 380V, равномерная нагрузка по фазам, котельная, хозпостройки и освещение участка.',
    tag: '/dom · 380V · Минская область',
    objectLabel: 'Дом / коттедж',
    paramLabel: 'Площадь дома',
    paramOptions: ['до 100 м²', '100–160 м²', '160–250 м²', 'больше 250 м²'],
    includes: [
      'Организация трёхфазного ввода 380V и расчёт баланса нагрузок по фазам',
      'Сборка главного распределительного щита дома с реле напряжения по каждой фазе и УЗО',
      'Выделенные защищённые линии на котельную, электрокотёл, скважинный насос, кухню и ворота',
      'Прокладка силовых кабельных линий к баням, гаражам, террасам и хозпостройкам',
      'Монтаж фасадного, ландшафтного и уличного освещения участка с автоматикой'
    ],
    audience: 'Владельцам частных домов, коттеджей и таунхаусов в Минске и Минском районе: Колодищи, Боровляны, Заславль, Ратомка, Тарасово, Ждановичи и ближайший пригород.',
    faqs: [
      {
        q: 'Вы выезжаете за МКАД для замера и монтажа?',
        a: 'Да, регулярно работаем в Колодищах, Боровлянах, Заславле, Ратомке и по всему Минскому району.'
      },
      {
        q: 'Как правильно распределить нагрузку при вводе 380V?',
        a: 'Мы разносим мощные однофазные потребители (духовка, стиральная машина, бойлер, розетки этажей) по разным фазам L1/L2/L3, чтобы исключить перекос фаз и выбивание вводного автомата.'
      },
      {
        q: 'Предусматриваете ли вы подключение резервного генератора или ИБП для котла?',
        a: 'Да, закладываем в щите перекидной рубильник для генератора и отдельную неотключаемую группу для газового котла, роутера, охраны и холодильника.'
      }
    ]
  },
  {
    slug: 'avariynyy-elektrik',
    serviceKey: 'avariynyi',
    shortName: 'Аварийный выезд и ремонт',
    crumb: 'Аварийный электрик в Минске',
    title: 'Аварийный электрик в Минске — поиск обрыва и устранение КЗ — tokdom',
    description: 'Срочный выезд электрика в Минске и пригороде: инструментальный поиск обрыва проводки и короткого замыкания (КЗ), выбивает автомат или УЗО, искрит щиток — приоритет в @TokDombot.',
    h1: 'Аварийный выезд электрика в Минске — поиск обрыва и устранение КЗ',
    lead: 'Инструментальная диагностика электросети, локализация скрытых повреждений кабеля, устранение искрения и оплавления контактов в щитке и коробках. Аварийные заявки обрабатываются в приоритете.',
    tag: '/avariynyi · КЗ · обрыв · УЗО',
    objectLabel: 'Авария',
    paramLabel: 'Срочность выезда',
    paramOptions: ['Нужно сегодня', 'В ближайшие дни'],
    includes: [
      'Инструментальная диагностика электросети мультиметром и профильными тестерами',
      'Выяснение точной причины постоянного выбивания автоматов или срабатывания УЗО',
      'Локализация места скрытого обрыва или пробоя кабеля в стенах и коробках',
      'Устранение искрения, нагрева и оплавления контактов в электрощите, розетках и коробках',
      'Безопасное восстановление подачи электроэнергии и рекомендации по защите линии'
    ],
    audience: 'Если пропал свет в квартире или части комнат, выбивает автомат / УЗО при включении нагрузки, искрит или пахнет гарью в щитке или розетке.',
    faqs: [
      {
        q: 'Что делать до приезда мастера, если искрит или пахнет гарью?',
        a: 'Немедленно отключите вводной автомат (или автомат проблемной группы) в электрощите, не пользуйтесь этой линией и отправьте срочную заявку через форму выше или @TokDombot.'
      },
      {
        q: 'Как быстро обрабатываются аварийные заявки?',
        a: 'Аварийные обращения автоматически помечаются тегом «СРОЧНО» и уходят мастеру в приоритет — без звонков на колл-центры и ожидания на линии.'
      },
      {
        q: 'Сможете найти обрыв без разрушения всей стены?',
        a: 'Да, сначала проводим инструментальную диагностику линии и проверяем распределительные коробки и щит — вскрытие делаем только точечно в месте повреждения.'
      }
    ]
  }
];

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPage(page) {
  const canonical = `${DOMAIN}/${page.slug}/`;
  const otherPages = PAGES.filter((p) => p.slug !== page.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Главная', item: `${DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: page.crumb, item: canonical }
        ]
      },
      {
        '@type': 'Service',
        name: page.h1,
        description: page.description,
        url: canonical,
        provider: {
          '@type': 'Electrician',
          '@id': `${DOMAIN}/#business`,
          name: 'tokdom',
          url: `${DOMAIN}/`,
          sameAs: ['https://t.me/TokDombot']
        },
        areaServed: [
          { '@type': 'City', name: 'Минск' },
          { '@type': 'AdministrativeArea', name: 'Минская область' }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const paramChipsHtml = page.paramOptions
    .map(
      (opt, idx) => `
                <label class="chip-radio">
                  <input type="radio" name="sub-param" value="${escHtml(opt)}"${idx === 0 ? ' checked' : ''}>
                  <span>${escHtml(opt)}</span>
                </label>`
    )
    .join('');

  const includesHtml = page.includes.map((item) => `<li>${escHtml(item)}</li>`).join('\n            ');

  const faqHtml = page.faqs
    .map(
      (f, idx) => `
          <div class="faq-item">
            <h3>
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="sfaq-a-${idx + 1}" id="sfaq-q-${idx + 1}">
                <span>${escHtml(f.q)}</span>
                <svg class="ico ico-sm faq-icon" width="18" height="18" fill="none" aria-hidden="true"><use href="#i-plus"/></svg>
              </button>
            </h3>
            <div class="faq-panel" id="sfaq-a-${idx + 1}" role="region" aria-labelledby="sfaq-q-${idx + 1}" hidden>
              <div class="faq-panel-inner">
                <p>${escHtml(f.a)}</p>
              </div>
            </div>
          </div>`
    )
    .join('\n');

  const crossLinksHtml = otherPages
    .map(
      (p) => `
          <a class="cross-link-card" href="/${p.slug}/">
            <strong>${escHtml(p.shortName)}</strong>
            <span>Подробнее об услуге →</span>
          </a>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escHtml(page.title)}</title>
  <meta name="description" content="${escHtml(page.description)}">
  <meta name="theme-color" content="#F6F6F3">
  <meta name="geo.region" content="BY-HM">
  <meta name="geo.placename" content="Минск">
  <meta name="geo.position" content="53.9006;27.5590">
  <meta name="ICBM" content="53.9006, 27.5590">
  <link rel="canonical" href="${canonical}">
  <link rel="manifest" href="/site.webmanifest">

  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${escHtml(page.title)}">
  <meta property="og:description" content="${escHtml(page.description)}">
  <meta property="og:image" content="${DOMAIN}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:site_name" content="tokdom">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escHtml(page.title)}">
  <meta name="twitter:description" content="${escHtml(page.description)}">
  <meta name="twitter:image" content="${DOMAIN}/og-image.png">

  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=${ASSET_VER}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css?v=${ASSET_VER}">

  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <defs>
      <symbol id="i-telegram" viewBox="0 0 24 24">
        <path d="M21 4 3 11.2l6.2 2.3L18 7.2l-6.8 7.6 6.3 4.7L21 4Z"/>
      </symbol>
      <symbol id="i-plus" viewBox="0 0 24 24">
        <path d="M12 5v14M5 12h14"/>
      </symbol>
    </defs>
  </svg>

  <a class="skip-link" href="#main">Перейти к содержанию</a>

  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a href="/" class="brand" aria-label="tokdom — на главную">
        <svg class="brand-mark" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/>
          <path d="M14 5v5.5M14 23v-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <path d="m14 18-4.6-6.4" stroke="#D95D1E" stroke-width="1.75" stroke-linecap="round"/>
          <path d="m12.4 8.9 3.2 3.2M15.6 8.9l-3.2 3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span class="brand-name" translate="no">tokdom</span>
      </a>

      <nav class="site-nav" aria-label="Основная навигация">
        <a href="/#services">Все услуги</a>
        <a href="/#standards">Стандарты</a>
        <a href="/#picker">Конструктор</a>
        <a href="/#faq">Вопросы</a>
      </nav>

      <div class="header-actions">
        <a class="btn btn-compact header-cta" data-tg="${page.serviceKey}" href="https://t.me/TokDombot?start=${page.serviceKey}" target="_blank" rel="noopener noreferrer">
          <svg class="ico ico-sm" width="18" height="18" fill="none" aria-hidden="true"><use href="#i-telegram"/></svg>
          <span>Написать в @TokDombot</span>
        </a>

        <button class="burger-btn" id="burger-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Открыть меню навигации">
          <span class="burger-lines" aria-hidden="true">
            <span></span>
            <span></span>
          </span>
        </button>
      </div>
    </div>
  </header>

  <div class="mobile-menu" id="mobile-menu" hidden>
    <nav class="mobile-nav" aria-label="Мобильная навигация">
      <a href="/">Главная</a>
      <a href="/#services">Все услуги</a>
      <a href="/#standards">Стандарты</a>
      <a href="/#picker">Конструктор</a>
      <a href="/#faq">Вопросы</a>
    </nav>
    <div class="mobile-menu-footer">
      <a class="btn btn-primary btn-block" data-tg="${page.serviceKey}" href="https://t.me/TokDombot?start=${page.serviceKey}" target="_blank" rel="noopener noreferrer">
        <svg class="ico" width="24" height="24" fill="none" aria-hidden="true"><use href="#i-telegram"/></svg>
        <span>Рассчитать в @TokDombot</span>
      </a>
      <p class="mobile-menu-note">Минск и Минская область · Заявки через сайт и Telegram</p>
    </div>
  </div>

  <main id="main">
    <section class="subpage-hero" id="top">
      <div class="container">
        <nav aria-label="Хлебные крошки">
          <ol class="breadcrumbs">
            <li><a href="/">Главная</a></li>
            <li aria-current="page">${escHtml(page.crumb)}</li>
          </ol>
        </nav>

        <div class="subpage-grid">
          <div>
            <span class="mono-tag" translate="no" style="margin-bottom:14px">${escHtml(page.tag)}</span>
            <h1>${escHtml(page.h1)}</h1>
            <p class="hero-lead">${escHtml(page.lead)}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" data-tg="${page.serviceKey}" href="https://t.me/TokDombot?start=${page.serviceKey}" target="_blank" rel="noopener noreferrer">
                <svg class="ico" width="24" height="24" fill="none" aria-hidden="true"><use href="#i-telegram"/></svg>
                <span>Рассчитать в @TokDombot</span>
              </a>
              <a class="btn btn-outline" href="#subpage-order">Оставить заявку на сайте</a>
            </div>
          </div>

          <div class="subpage-card">
            <span class="crosshair crosshair-tl" aria-hidden="true"></span>
            <span class="crosshair crosshair-tr" aria-hidden="true"></span>
            <span class="crosshair crosshair-bl" aria-hidden="true"></span>
            <span class="crosshair crosshair-br" aria-hidden="true"></span>
            <h2>Что входит в работу</h2>
            <ul class="tech-list">
            ${includesHtml}
            </ul>
            <div class="card-note">
              <span class="card-note-label">Кому подходит:</span>
              <p>${escHtml(page.audience)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-tinted" id="subpage-order" aria-labelledby="subpage-order-title">
      <div class="container">
        <div class="picker-shell">
          <span class="crosshair crosshair-tl" aria-hidden="true"></span>
          <span class="crosshair crosshair-tr" aria-hidden="true"></span>
          <span class="crosshair crosshair-bl" aria-hidden="true"></span>
          <span class="crosshair crosshair-br" aria-hidden="true"></span>

          <div class="picker-head">
            <h2 id="subpage-order-title">Оставить заявку на услугу</h2>
            <p>Заявка сразу уйдёт мастеру в Telegram-бот <span class="mono-inline" translate="no">@TokDombot</span>. Укажите Telegram или телефон (телефон необязателен).</p>
          </div>

          <form class="picker-form" data-sub-lead-form
                data-service="${page.serviceKey}"
                data-object-label="${escHtml(page.objectLabel)}"
                data-service-label="${escHtml(page.shortName)}"
                data-param-label="${escHtml(page.paramLabel)}"
                novalidate>
            <div class="picker-body">
              <div class="picker-params-grid">
                <div class="picker-param-block">
                  <p class="picker-sub-label">${escHtml(page.paramLabel)}</p>
                  <div class="chip-group" role="radiogroup" aria-label="${escHtml(page.paramLabel)}">
                    ${paramChipsHtml}
                  </div>
                </div>
                <div class="picker-param-block">
                  <p class="picker-sub-label">Расположение</p>
                  <div class="chip-group" role="radiogroup" aria-label="Расположение">
                    <label class="chip-radio">
                      <input type="radio" name="sub-location" value="Минск" checked>
                      <span>Минск</span>
                    </label>
                    <label class="chip-radio">
                      <input type="radio" name="sub-location" value="Минский район / область">
                      <span>Минский район / область</span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="picker-inputs-grid">
                <div class="field">
                  <label class="field-label" for="sub-telegram">Telegram</label>
                  <input class="field-input" id="sub-telegram" name="telegram" type="text" autocomplete="username" spellcheck="false" placeholder="@username…">
                </div>
                <div class="field">
                  <label class="field-label" for="sub-phone">Телефон <span class="field-optional">(необязательно)</span></label>
                  <input class="field-input" id="sub-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" spellcheck="false" placeholder="Если удобнее созвониться…">
                </div>
                <div class="field">
                  <label class="field-label" for="sub-name">Имя <span class="field-optional">(необязательно)</span></label>
                  <input class="field-input" id="sub-name" name="name" type="text" autocomplete="given-name" placeholder="Как к вам обращаться…">
                </div>
                <div class="field field-full">
                  <label class="field-label" for="sub-comment">Комментарий <span class="field-optional">(необязательно)</span></label>
                  <textarea class="field-input field-textarea" id="sub-comment" name="comment" rows="2" placeholder="ЖК или район, подробности по объекту…"></textarea>
                </div>
                <div class="hp-field" aria-hidden="true">
                  <label for="sub-website">Website</label>
                  <input id="sub-website" name="website" type="text" tabindex="-1" autocomplete="off">
                </div>
              </div>
            </div>

            <div class="picker-error" data-sub-error role="alert" hidden></div>

            <div class="picker-result">
              <div class="picker-summary">
                <span class="mono-tag" translate="no">?start=${page.serviceKey}</span>
                <p class="picker-summary-text">${escHtml(page.shortName)}</p>
                <p class="picker-hint">Заявка сразу приходит мастеру в Telegram</p>
              </div>
              <div class="picker-actions">
                <button class="btn btn-primary" type="submit" data-sub-submit>
                  <svg class="ico" width="24" height="24" fill="none" aria-hidden="true"><use href="#i-telegram"/></svg>
                  <span>Отправить заявку мастеру</span>
                </button>
                <a class="btn btn-outline" data-tg="${page.serviceKey}" href="https://t.me/TokDombot?start=${page.serviceKey}" target="_blank" rel="noopener noreferrer">
                  <span>Открыть @TokDombot</span>
                </a>
              </div>
            </div>
          </form>

          <div class="picker-success" data-sub-success hidden aria-live="polite">
            <span class="mono-tag" data-sub-lead-id translate="no">TD-000000</span>
            <h3>Заявка отправлена мастеру в Telegram</h3>
            <p>Мастер изучит параметры задачи и ответит со сметой и ближайшими датами. Если нужно прикрепить план или фото — отправьте их в <span class="mono-inline" translate="no">@TokDombot</span>.</p>
            <div class="picker-actions">
              <a class="btn btn-primary" data-tg="${page.serviceKey}" href="https://t.me/TokDombot?start=${page.serviceKey}" target="_blank" rel="noopener noreferrer">
                <svg class="ico" width="24" height="24" fill="none" aria-hidden="true"><use href="#i-telegram"/></svg>
                <span>Прикрепить фото в @TokDombot</span>
              </a>
              <a class="btn btn-outline" href="/">На главную</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="subpage-faq-title">
      <div class="container faq-layout">
        <div class="section-head">
          <h2 id="subpage-faq-title">Вопросы по услуге</h2>
          <p class="section-sub">Короткие инженерные ответы по срокам, материалам и порядку работ.</p>
        </div>
        <div class="faq-list">
          ${faqHtml}
        </div>
      </div>
    </section>

    <section class="section section-tinted" aria-labelledby="other-services-title">
      <div class="container">
        <div class="section-head">
          <h2 id="other-services-title">Другие направления tokdom</h2>
        </div>
        <div class="cross-links">
          ${crossLinksHtml}
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <a href="/" class="brand" aria-label="tokdom — на главную">
          <svg class="brand-mark" width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="1.5" y="1.5" width="25" height="25" rx="3" stroke="currentColor" stroke-width="1.5"/>
            <path d="M14 5v5.5M14 23v-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="m14 18-4.6-6.4" stroke="#D95D1E" stroke-width="1.75" stroke-linecap="round"/>
            <path d="m12.4 8.9 3.2 3.2M15.6 8.9l-3.2 3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <span class="brand-name" translate="no">tokdom</span>
        </a>
        <p class="footer-region">Минск и Минская область · Электромонтажные работы</p>
      </div>

      <nav class="footer-nav" aria-label="Навигация в подвале">
        <a href="/">Главная</a>
        <a href="/#services">Все услуги</a>
        <a href="/#picker">Конструктор</a>
        <a href="/#faq">Вопросы</a>
      </nav>

      <div class="footer-bot">
        <a class="footer-bot-link" data-tg="${page.serviceKey}" href="https://t.me/TokDombot?start=${page.serviceKey}" target="_blank" rel="noopener noreferrer" translate="no">
          <svg class="ico ico-xs" width="16" height="16" fill="none" aria-hidden="true"><use href="#i-telegram"/></svg>
          <span>@TokDombot</span>
        </a>
        <p class="footer-copy">&copy; <span id="footer-year">2026</span> tokdom</p>
      </div>
    </div>
  </footer>

  <script src="/script.js?v=${ASSET_VER}" defer></script>
</body>
</html>
`;
}

function main() {
  for (const page of PAGES) {
    const dir = path.join(ROOT, page.slug);
    fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, 'index.html');
    fs.writeFileSync(outPath, renderPage(page), 'utf8');
    console.log(`Generated /${page.slug}/index.html`);
  }
}

main();
