import type { IconName } from "@/components/ui/icons";
import { same, type L } from "./i18n";

/**
 * Every platform the company runs and how it connects — the Hub's single source of truth.
 *
 * Declared state is as of {@link CATALOG_AS_OF} (from the platforms overview of 13.11.2026 and the IT state of
 * 10.12.2026). Live checks (src/lib/connectors.ts) refine it at run time. No company figures and no staff names
 * live here: only what each system is for, how it connects and whether it works.
 */
export const CATALOG_AS_OF = "2026-12-10";

export type Health = "operational" | "attention" | "offline" | "planned";
export type Tint =
  | "blue"
  | "green"
  | "orange"
  | "red"
  | "yellow"
  | "gray"
  | "indigo"
  | "purple"
  | "pink"
  | "teal"
  | "mint"
  | "cyan"
  | "brown"
  | "graphite";

export type Category = "products" | "core" | "company" | "ai" | "google" | "leads" | "garmin" | "machines" | "planned";

/** How data moves between the platform and the Command Center. */
export type Direction = "hub" | "read" | "push" | "webhook" | "deliver" | "feed" | "service" | "host" | "two-way" | "none";

export type Probe =
  /** GET {env}{path}; JSON `status: "ok"` or `ok: true` is up, `status: "degraded"` is degraded. */
  | { kind: "health"; env: string; path: string }
  /** Data freshness of a source as OMAI's public /health reports it (sap, 1c, billz). */
  | { kind: "omai-source"; source: "sap" | "1c" | "billz" }
  /** A public Atlassian Statuspage summary. */
  | { kind: "statuspage"; url: string };

export type LinkSpec =
  | { kind: "env-url"; env: string; path: string; label: L }
  | { kind: "telegram"; env: string; label: L }
  | { kind: "static"; href: string; label: L };

export interface Platform {
  id: string;
  name: L;
  category: Category;
  icon: IconName;
  tint: Tint;
  purpose: L;
  declared: Health;
  /** Why it is not simply operational, or what to know. */
  note?: L;
  direction: Direction;
  cadence?: L;
  /** Who sees this platform's data. */
  access?: L;
  probe?: Probe;
  links?: LinkSpec[];
  /** GitHub owner/repo of the code, where there is one. */
  repo?: string;
}

export const CATEGORY_ORDER: Category[] = [
  "products",
  "core",
  "company",
  "ai",
  "google",
  "leads",
  "garmin",
  "machines",
  "planned",
];

export const CATEGORY_NAMES: Record<Category, L> = {
  products: { uz: "Ўз маҳсулотларимиз", en: "Our products", ru: "Наши продукты" },
  core: { uz: "Асосий тизим", en: "Core system", ru: "Основа системы" },
  company: {
    uz: "Компания тизимлари — фақат ўқиш",
    en: "Company systems — read-only",
    ru: "Системы компании — только чтение",
  },
  ai: { uz: "Сунъий интеллект", en: "Artificial intelligence", ru: "Искусственный интеллект" },
  google: same("Google"),
  leads: { uz: "Лид қидирув ва тендерлар", en: "Lead search and tenders", ru: "Поиск лидов и тендеры" },
  garmin: same("Garmin"),
  machines: { uz: "Ички компьютерлар", en: "Office computers", ru: "Офисные компьютеры" },
  planned: { uz: "Кейин уланади", en: "To be connected", ru: "Будут подключены" },
};

export const DIRECTION_NAMES: Record<Direction, L> = {
  hub: { uz: "Марказ — ҳамма шу ерда учрашади", en: "The hub — everything meets here", ru: "Центр — здесь сходится всё" },
  read: { uz: "Фақат ўқиймиз", en: "We read it — read-only", ru: "Только читаем" },
  push: { uz: "Ўзи бизга юборади", en: "It pushes data to us", ru: "Само присылает нам данные" },
  webhook: { uz: "Webhook орқали келади", en: "Arrives by webhook", ru: "Приходит по webhook" },
  deliver: { uz: "Биз у орқали етказамиз", en: "We deliver through it", ru: "Доставляем через него" },
  feed: {
    uz: "Базани фақат ўқийдиган функциялар орқали ўқийди",
    en: "Reads our database through read-only feed functions",
    ru: "Читает нашу базу через функции только для чтения",
  },
  service: { uz: "Биз чақирадиган хизмат", en: "A service we call", ru: "Сервис, который мы вызываем" },
  host: { uz: "Тизимни сақлайди ва ишга туширади", en: "Hosts and runs the system", ru: "Хранит и запускает систему" },
  "two-way": { uz: "Икки томонлама", en: "Two-way", ru: "В обе стороны" },
  none: { uz: "Ҳали уланмаган", en: "Not connected yet", ru: "Ещё не подключено" },
};

const R = {
  everyThirty: { uz: "Ҳар 30 дақиқада", en: "Every 30 minutes", ru: "Каждые 30 минут" },
  everyThree: { uz: "Ҳар 3 соатда", en: "Every 3 hours", ru: "Каждые 3 часа" },
  live: { uz: "Жонли, сўралганда", en: "Live, when asked", ru: "Онлайн, по запросу" },
  alwaysOn: { uz: "Доим ёқиқ", en: "Always on", ru: "Всегда включено" },
  mondays: { uz: "Фақат душанба", en: "Mondays only", ru: "Только по понедельникам" },
  directorOnly: { uz: "Директор", en: "The Director", ru: "Директор" },
  itCounts: {
    uz: "IT фақат ҳолат ва сонларни кўради",
    en: "IT sees status and counts only",
    ru: "IT видит только статус и количество",
  },
};

export const PLATFORMS: Platform[] = [
  // ------------------------------------------------------------------ our products
  {
    id: "mgmg",
    name: { uz: "MGMG бошқарув маркази", en: "MGMG Command Center", ru: "Командный центр MGMG" },
    category: "products",
    icon: "server",
    tint: "blue",
    purpose: {
      uz: "Тизимнинг юраги: иккита Telegram бот, жадвал бўйича ишлайдиган 18 агент, PULSE ва барча уланишлар. Маълумот PostgreSQL базасида (mgmg-db).",
      en: "The heart of the system: two Telegram bots, 18 scheduled agents, PULSE and every integration. Data lives in PostgreSQL (mgmg-db).",
      ru: "Сердце системы: два Telegram-бота, 18 агентов по расписанию, PULSE и все интеграции. Данные в PostgreSQL (mgmg-db).",
    },
    declared: "operational",
    direction: "hub",
    cadence: {
      uz: "Доим ёқиқ; жадвал ҳар 5 дақиқада текширилади, ҳар иш кунига бир марта",
      en: "Always on; the scheduler looks every 5 minutes and runs each job once a day",
      ru: "Всегда включён; планировщик проверяет каждые 5 минут, каждая задача — раз в день",
    },
    access: {
      uz: "Ҳар ким фақат ўз ролига тегишли маълумотни кўради",
      en: "Each person sees only what their role needs",
      ru: "Каждый видит только то, что нужно его роли",
    },
    probe: { kind: "health", env: "MGMG_API_URL", path: "/health" },
    links: [{ kind: "env-url", env: "MGMG_API_URL", path: "/health", label: { uz: "Ҳолат", en: "Health", ru: "Состояние" } }],
    repo: "emjiemai/mgmg-agents",
  },
  {
    id: "ops-bot",
    name: same("OPS Manager Bot"),
    category: "products",
    icon: "paperplane",
    tint: "cyan",
    purpose: {
      uz: "Ходимлар ва Директор боти: кунлик ҳисобот, далил билан топшириқлар, тушунтиришлар, иш AI'си, AI таҳлилчи ва эрталабки пакет.",
      en: "The staff and Director bot: daily reports, tasks with proof, explanations, the work AI, the AI analyst and the morning package.",
      ru: "Бот сотрудников и Директора: ежедневные отчёты, задачи с подтверждением, объяснения, рабочий ИИ, ИИ-аналитик и утренний пакет.",
    },
    declared: "operational",
    direction: "deliver",
    cadence: R.alwaysOn,
    access: {
      uz: "Ҳар ходим — ўз топшириқлари; компания рақамлари фақат рухсат берилганларга",
      en: "Every employee sees their own work; company figures only for those granted",
      ru: "Каждый видит свою работу; цифры компании — только тем, кому выдан доступ",
    },
    links: [{ kind: "telegram", env: "OPS_BOT_USERNAME", label: { uz: "Ботни очиш", en: "Open bot", ru: "Открыть бота" } }],
    repo: "emjiemai/mgmg-agents",
  },
  {
    id: "admin-bot",
    name: same("Admin Bot"),
    category: "products",
    icon: "key",
    tint: "graphite",
    purpose: {
      uz: "IT боти: ходимлар ва роллар, маълумотга кириш ҳуқуқи, фақат сонлардан иборат техник ҳисобот. Компания рақамларини кўрсатмайди.",
      en: "The IT bot: people and roles, data-access grants and a counts-only technical report. It never shows company figures.",
      ru: "Бот IT: сотрудники и роли, выдача доступа к данным и технический отчёт только с количеством. Цифры компании не показывает.",
    },
    declared: "operational",
    direction: "deliver",
    cadence: R.alwaysOn,
    access: R.itCounts,
    links: [{ kind: "telegram", env: "ADMIN_BOT_USERNAME", label: { uz: "Ботни очиш", en: "Open bot", ru: "Открыть бота" } }],
    repo: "emjiemai/mgmg-agents",
  },
  {
    id: "pulse",
    name: { uz: "PULSE панели", en: "PULSE dashboard", ru: "Панель PULSE" },
    category: "products",
    icon: "waveform",
    tint: "pink",
    purpose: {
      uz: "Жонли бошқарув экрани: сотув индекси, бугунги лента, ходимлар куни бўйича балл. Ботдан келган 15 дақиқалик имзоланган ҳавола билан очилади.",
      en: "The live management screen: sales index, today's tape, each person's day score. Opens from a signed 15-minute link sent by the bot.",
      ru: "Живой экран управления: индекс продаж, лента дня, оценка дня сотрудников. Открывается по подписанной 15-минутной ссылке из бота.",
    },
    declared: "operational",
    direction: "deliver",
    cadence: R.live,
    access: {
      uz: "Директор ва Garmin менежер (фақат Garmin); роль ҳар сўровда текширилади",
      en: "The Director and the Garmin manager (Garmin only); the role is re-checked on every request",
      ru: "Директор и менеджер Garmin (только Garmin); роль проверяется при каждом запросе",
    },
    links: [
      {
        kind: "env-url",
        env: "MGMG_API_URL",
        path: "/pulse",
        label: { uz: "PULSE'ни очиш", en: "Open PULSE", ru: "Открыть PULSE" },
      },
    ],
    repo: "emjiemai/mgmg-agents",
  },
  {
    id: "qr-pages",
    name: { uz: "Шикоят ва шарҳ саҳифалари", en: "Complaint & review pages", ru: "Страницы жалоб и отзывов" },
    category: "products",
    icon: "qrcode",
    tint: "indigo",
    purpose: {
      uz: "Уч тилдаги QR саҳифалар: шикоят тегишли бўлим учун тикетга айланади; шарҳ саҳифаси филиалнинг Google саҳифасини очади.",
      en: "QR pages in three languages: a complaint becomes a ticket for the right department; the review page opens the branch's Google page.",
      ru: "QR-страницы на трёх языках: жалоба становится тикетом нужного отдела; страница отзыва открывает Google-страницу филиала.",
    },
    declared: "operational",
    direction: "push",
    cadence: {
      uz: "Ҳал бўлмагунча ҳар соат 09:00–20:00 сўралади",
      en: "Followed up hourly 09:00–20:00 until solved",
      ru: "Ежечасно 09:00–20:00 спрашиваем, пока не решено",
    },
    access: {
      uz: "Шикоят Директорга эмас, тегишли бўлимга боради",
      en: "A complaint goes to the department, not the Director",
      ru: "Жалоба идёт в отдел, а не Директору",
    },
    links: [
      { kind: "env-url", env: "MGMG_API_URL", path: "/f", label: { uz: "Шикоят саҳифаси", en: "Complaint page", ru: "Страница жалоб" } },
      { kind: "env-url", env: "MGMG_API_URL", path: "/r", label: { uz: "Шарҳ саҳифаси", en: "Review page", ru: "Страница отзывов" } },
      { kind: "env-url", env: "MGMG_API_URL", path: "/qr", label: { uz: "QR карталар", en: "QR cards", ru: "QR-карточки" } },
    ],
    repo: "emjiemai/mgmg-agents",
  },
  {
    id: "omai",
    name: { uz: "OMAI омбор", en: "OMAI warehouse", ru: "Склад OMAI" },
    category: "products",
    icon: "shippingbox",
    tint: "orange",
    purpose: {
      uz: "Виртуал омбор мудири: қолдиқлар дафтари, кўр-кўрона санаш, кўчириш, қайтариш, йиғиш. Ўз боти ва Telegram Mini App шакллари бор.",
      en: "The virtual warehouse manager: stock ledger, blind counts, transfers, returns and picking. It has its own bot and Telegram Mini App forms.",
      ru: "Виртуальный заведующий складом: книга остатков, слепой пересчёт, перемещения, возвраты, сборка. Свой бот и формы Telegram Mini App.",
    },
    declared: "operational",
    direction: "feed",
    cadence: {
      uz: "Ҳар 15 дақиқада синхронлашади",
      en: "Syncs every 15 minutes",
      ru: "Синхронизация каждые 15 минут",
    },
    access: {
      uz: "Омборчи фақат ўз омборидаги миқдорни кўради; нарх ва таннарх — фақат раҳбар, бухгалтер ва омбор менежерига",
      en: "A storekeeper sees quantities in their own warehouse only; prices and cost only for managers, accounting and the warehouse manager",
      ru: "Кладовщик видит только количество на своём складе; цены и себестоимость — только руководству, бухгалтерии и менеджеру склада",
    },
    probe: { kind: "health", env: "OMAI_API_URL", path: "/health" },
    links: [
      { kind: "env-url", env: "OMAI_API_URL", path: "/", label: { uz: "Иш саҳифаси", en: "Work page", ru: "Рабочая страница" } },
      { kind: "telegram", env: "OMAI_BOT_USERNAME", label: { uz: "OMAI боти", en: "OMAI bot", ru: "Бот OMAI" } },
    ],
    repo: "emjiemai/OMAI",
  },
  {
    id: "aipro",
    name: { uz: "AIPRO харид агенти", en: "AIPRO procurement", ru: "Закупки AIPRO" },
    category: "products",
    icon: "cart",
    tint: "mint",
    purpose: {
      uz: "Харид агенти: OMAI каби базани фақат ўқийдиган функциялар орқали ўқийди.",
      en: "The procurement agent. It reads the core database the same way OMAI does, through read-only feed functions.",
      ru: "Агент закупок. Читает основную базу так же, как OMAI, — через функции только для чтения.",
    },
    declared: "planned",
    note: {
      uz: "Тайёр — Директорнинг ишга тушириш ҳақидаги қарори кутилмоқда",
      en: "Built — waiting for the Director's decision to switch it on",
      ru: "Готов — ждёт решения Директора о запуске",
    },
    direction: "feed",
    probe: { kind: "health", env: "AIPRO_API_URL", path: "/health" },
    repo: "emjiemai/AIPRO",
  },
  {
    id: "mgmg-app",
    name: { uz: "«Бошқарув маркази» иловаси", en: "Management Centre app", ru: "Приложение «Центр управления»" },
    category: "products",
    icon: "iphone",
    tint: "purple",
    purpose: {
      uz: "Директор учун битта экран: компаниянинг бугунги ҳолати манбаи ва вақти билан. Rust: Axum сервер + Dioxus (WebAssembly).",
      en: "One screen for the Director: the company's state today, every figure with its source and age. Rust: an Axum server and a Dioxus WebAssembly UI.",
      ru: "Один экран для Директора: состояние компании сегодня, каждая цифра с источником и временем. Rust: сервер Axum и интерфейс Dioxus (WebAssembly).",
    },
    declared: "planned",
    note: {
      uz: "Синов нусхаси (07.12.2026)",
      en: "Prototype (07.12.2026)",
      ru: "Прототип (07.12.2026)",
    },
    direction: "feed",
    access: R.directorOnly,
  },

  // ------------------------------------------------------------------ core system
  {
    id: "render",
    name: same("Render"),
    category: "core",
    icon: "cloud",
    tint: "purple",
    purpose: {
      uz: "Хостинг: mgmg-api ва omai-api сервислари ҳамда иккита PostgreSQL базаси. Барча калитлар фақат Render созламаларида.",
      en: "Hosting: the mgmg-api and omai-api services and two managed PostgreSQL databases. Every key lives only in Render's settings.",
      ru: "Хостинг: сервисы mgmg-api и omai-api и две базы PostgreSQL. Все ключи хранятся только в настройках Render.",
    },
    declared: "operational",
    direction: "host",
    cadence: R.alwaysOn,
    probe: { kind: "statuspage", url: "https://status.render.com/api/v2/status.json" },
  },
  {
    id: "github",
    name: same("GitHub"),
    category: "core",
    icon: "code",
    tint: "graphite",
    purpose: {
      uz: "Дастур коди: ҳар ўзгариш сақланади, текширилади ва Render'га чиқади.",
      en: "The source code: every change is kept, checked by the test suite and deployed to Render.",
      ru: "Исходный код: каждое изменение сохраняется, проходит проверки и выкатывается на Render.",
    },
    declared: "operational",
    direction: "host",
    probe: { kind: "statuspage", url: "https://www.githubstatus.com/api/v2/status.json" },
    links: [{ kind: "static", href: "https://github.com/emjiemai", label: { uz: "Кодни очиш", en: "Open code", ru: "Открыть код" } }],
  },
  {
    id: "telegram",
    name: same("Telegram Bot API"),
    category: "core",
    icon: "paperplane",
    tint: "cyan",
    purpose: {
      uz: "Admin Bot, OPS Manager Bot, OMAI боти, лид гуруҳлари ва каналлар.",
      en: "Admin Bot, OPS Manager Bot, the OMAI bot, lead groups and channels.",
      ru: "Admin Bot, OPS Manager Bot, бот OMAI, группы и каналы лидов.",
    },
    declared: "operational",
    direction: "deliver",
    cadence: R.alwaysOn,
  },

  // ------------------------------------------------------------------ company systems
  {
    id: "sap",
    name: same("SAP Business One"),
    category: "company",
    icon: "doc-chart",
    tint: "blue",
    purpose: {
      uz: "Сотув, тўловлар, қарзлар, омбор. Фақат ўқиш: шлюзнинг белгиланган воситалари орқали ҳар 30 дақиқада юборилади.",
      en: "Sales, payments, debts and stock. Read-only: the gateway's fixed tools push it every 30 minutes.",
      ru: "Продажи, оплаты, долги и склад. Только чтение: фиксированные инструменты шлюза присылают данные каждые 30 минут.",
    },
    declared: "attention",
    note: {
      uz: "27.11 16:44 дан бери янги маълумот йўқ — юбориш вазифаси шлюз компьютеридан йўқолган; администратор кириши керак",
      en: "No new data since 27.11, 16:44 — the push task vanished from the gateway computer; admin access is needed",
      ru: "Нет новых данных с 27.11, 16:44 — задача отправки пропала с компьютера шлюза; нужен доступ администратора",
    },
    direction: "push",
    cadence: R.everyThirty,
    access: {
      uz: "13 фаол ходимдан 3 киши: Директор, Garmin менежер (фақат Garmin омборлари) ва бухгалтерия",
      en: "3 of 13 active people: the Director, the Garmin manager (Garmin warehouses only) and accounting",
      ru: "3 из 13 активных сотрудников: Директор, менеджер Garmin (только склады Garmin) и бухгалтерия",
    },
    probe: { kind: "omai-source", source: "sap" },
  },
  {
    id: "onec",
    name: { uz: "1C «Бухгалтерия»", en: "1C:Accounting", ru: "1С:Бухгалтерия" },
    category: "company",
    icon: "doc-text",
    tint: "yellow",
    purpose: {
      uz: "Банк ва нақд қолдиқлари, контрагентлар бўйича айланмалар, таъминотчи қарзи. OData орқали фақат ўқиш.",
      en: "Bank and cash balances, turnovers by counterparty and supplier debt. Read-only over OData.",
      ru: "Остатки банка и кассы, обороты по контрагентам, долг поставщикам. Только чтение через OData.",
    },
    declared: "operational",
    direction: "read",
    cadence: { uz: "Жонли, 30 дақиқалик кеш", en: "Live, with a 30-minute cache", ru: "Онлайн, кэш 30 минут" },
    access: {
      uz: "Директор; бухгалтерия ва молия — админ берганда",
      en: "The Director; accounting and finance when the admin grants it",
      ru: "Директор; бухгалтерия и финансы — по выдаче админа",
    },
    probe: { kind: "omai-source", source: "1c" },
  },
  {
    id: "billz",
    name: same("Billz POS"),
    category: "company",
    icon: "creditcard",
    tint: "green",
    purpose: {
      uz: "Garmin дўкони кассаси: чеклар. Шу чеклар бўйича Billz → SAP текшируви ишлайди.",
      en: "The Garmin shop till: receipts. The cheque-by-cheque Billz → SAP check runs on them.",
      ru: "Касса магазина Garmin: чеки. По ним идёт проверка Billz → SAP чек за чеком.",
    },
    declared: "operational",
    direction: "read",
    cadence: R.live,
    access: {
      uz: "Директор, Garmin менежер, бухгалтерия",
      en: "The Director, the Garmin manager, accounting",
      ru: "Директор, менеджер Garmin, бухгалтерия",
    },
    probe: { kind: "omai-source", source: "billz" },
  },
  {
    id: "verifix",
    name: same("Verifix"),
    category: "company",
    icon: "person-clock",
    tint: "teal",
    purpose: {
      uz: "Давомат: келиш-кетиш, кечикиш, келмаслик. Деярли ҳеч ким ёзилмаган кунлар ҳеч қачон келмаслик деб ҳисобланмайди.",
      en: "Attendance: arrivals, lateness and absences. Days when almost nobody was recorded never count as absences.",
      ru: "Посещаемость: приходы, опоздания, отсутствия. Дни, когда почти никто не отмечен, не считаются прогулами.",
    },
    declared: "attention",
    note: {
      uz: "Лицензия 07.11 да тугаган — давомат брифинг ва PULSE'да йўқ",
      en: "Licence expired on 07.11 — attendance is missing from the brief and PULSE",
      ru: "Лицензия истекла 07.11 — посещаемости нет в брифинге и PULSE",
    },
    direction: "read",
    cadence: { uz: "Ҳар куни эрталаб", en: "Every morning", ru: "Каждое утро" },
  },

  // ------------------------------------------------------------------ AI
  {
    id: "openrouter",
    name: same("OpenRouter"),
    category: "ai",
    icon: "sparkles",
    tint: "indigo",
    purpose: {
      uz: "Барча AI жавоблари: таҳлилчи, иш AI'си, ҳисоботлар, чекларни ўқиш; DeepSeek ва Exa веб-қидирув шу орқали.",
      en: "Every AI answer: the analyst, the work AI, reports and receipt reading; DeepSeek and Exa web search go through it.",
      ru: "Все ответы ИИ: аналитик, рабочий ИИ, отчёты, чтение чеков; DeepSeek и веб-поиск Exa идут через него.",
    },
    declared: "operational",
    direction: "service",
    cadence: R.live,
    access: {
      uz: "AI фақат ўқийди: алоҳида фақат ўқиш ролида, 4 сония, 200 қатор",
      en: "The AI only reads: a separate read-only role, 4 seconds, 200 rows",
      ru: "ИИ только читает: отдельная роль только для чтения, 4 секунды, 200 строк",
    },
  },

  // ------------------------------------------------------------------ Google
  {
    id: "sheets",
    name: same("Google Sheets"),
    category: "google",
    icon: "tablecells",
    tint: "green",
    purpose: {
      uz: "Лидлар жадвали ва вазифалар реестри; одамлар жадвални таҳрирлайди, бот устун номи бўйича ўқийди.",
      en: "The leads sheet and the task register sheet. People edit the sheet; the bot reads it by column name.",
      ru: "Таблица лидов и реестр задач. Люди редактируют таблицу, бот читает по названиям столбцов.",
    },
    declared: "operational",
    direction: "two-way",
    cadence: { uz: "Ўзгарганда", en: "When it changes", ru: "При изменении" },
  },
  {
    id: "gnews",
    name: same("Google News RSS"),
    category: "google",
    icon: "newspaper",
    tint: "red",
    purpose: {
      uz: "Лид агенти учун янгиликлар.",
      en: "News for the Lead Agent.",
      ru: "Новости для агента лидов.",
    },
    declared: "operational",
    direction: "read",
    cadence: { uz: "Ҳар куни 08:00", en: "Daily at 08:00", ru: "Ежедневно в 08:00" },
  },
  {
    id: "greviews",
    name: { uz: "Google шарҳлар", en: "Google reviews", ru: "Отзывы Google" },
    category: "google",
    icon: "star",
    tint: "yellow",
    purpose: {
      uz: "Шарҳ саҳифасидаги филиал тугмаси шу филиалнинг Google шарҳ саҳифасини очади. Ҳамма бир хил ҳаволани олади.",
      en: "A branch button on the review page opens that branch's Google review form. Everyone gets the same link — no review gating.",
      ru: "Кнопка филиала на странице отзывов открывает Google-отзывы этого филиала. Ссылка одна для всех — без фильтрации отзывов.",
    },
    declared: "attention",
    note: {
      uz: "Филиалларнинг ҳаволалари ҳали қўйилмаган",
      en: "The branches' links are not set yet",
      ru: "Ссылки филиалов ещё не заданы",
    },
    direction: "deliver",
  },

  // ------------------------------------------------------------------ leads
  {
    id: "uznews",
    name: { uz: "Ўзбек янгилик сайтлари", en: "Uzbek news sites", ru: "Узбекские новостные сайты" },
    category: "leads",
    icon: "newspaper",
    tint: "orange",
    purpose: {
      uz: "kun.uz, daryo.uz, gazeta.uz, spot.uz, uza.uz, nuz.uz, review.uz — ўз қидирув индексимизга.",
      en: "kun.uz, daryo.uz, gazeta.uz, spot.uz, uza.uz, nuz.uz and review.uz, into our own search index.",
      ru: "kun.uz, daryo.uz, gazeta.uz, spot.uz, uza.uz, nuz.uz, review.uz — в наш собственный поисковый индекс.",
    },
    declared: "operational",
    direction: "read",
    cadence: R.everyThree,
  },
  {
    id: "tgchannels",
    name: { uz: "Очиқ Telegram каналлар", en: "Public Telegram channels", ru: "Открытые Telegram-каналы" },
    category: "leads",
    icon: "megaphone",
    tint: "cyan",
    purpose: {
      uz: "Лид сигналлари.",
      en: "Lead signals.",
      ru: "Сигналы о лидах.",
    },
    declared: "operational",
    direction: "read",
    cadence: R.everyThree,
  },
  {
    id: "serpapi",
    name: same("SerpAPI"),
    category: "leads",
    icon: "magnifier",
    tint: "gray",
    purpose: { uz: "Веб-қидирув.", en: "Web search.", ru: "Веб-поиск." },
    declared: "attention",
    note: {
      uz: "Квота чекланган — фақат душанба ишлатилади",
      en: "Quota is limited — used on Mondays only",
      ru: "Квота ограничена — используется только по понедельникам",
    },
    direction: "service",
    cadence: R.mondays,
  },
  {
    id: "tavily",
    name: same("Tavily"),
    category: "leads",
    icon: "magnifier",
    tint: "gray",
    purpose: { uz: "Веб-қидирув.", en: "Web search.", ru: "Веб-поиск." },
    declared: "attention",
    note: {
      uz: "Квота чекланган — фақат душанба ишлатилади",
      en: "Quota is limited — used on Mondays only",
      ru: "Квота ограничена — используется только по понедельникам",
    },
    direction: "service",
    cadence: R.mondays,
  },
  {
    id: "worldbank",
    name: { uz: "Жаҳон банки", en: "World Bank", ru: "Всемирный банк" },
    category: "leads",
    icon: "globe",
    tint: "blue",
    purpose: {
      uz: "Халқаро лойиҳалар ва тендерлар.",
      en: "International projects and tenders.",
      ru: "Международные проекты и тендеры.",
    },
    declared: "operational",
    direction: "read",
  },
  {
    id: "uzex",
    name: same("UZEX e-tender"),
    category: "leads",
    icon: "building",
    tint: "indigo",
    purpose: {
      uz: "Давлат харидлари тендерлари — расмий API орқали.",
      en: "Government procurement tenders, through the official API.",
      ru: "Тендеры госзакупок — через официальный API.",
    },
    declared: "operational",
    direction: "read",
  },

  // ------------------------------------------------------------------ Garmin
  {
    id: "garmin-bot",
    name: { uz: "Garmin AI бот", en: "Garmin AI bot", ru: "Garmin AI-бот" },
    category: "garmin",
    icon: "bubble",
    tint: "teal",
    purpose: {
      uz: "Instagram → веб-илова → AI Telegram бот → менежер. Ўз лидларини бизга webhook орқали юборади.",
      en: "Instagram → web app → AI Telegram bot → manager. It sends its leads to us by webhook.",
      ru: "Instagram → веб-приложение → AI-бот в Telegram → менеджер. Отправляет нам лиды по webhook.",
    },
    declared: "attention",
    note: {
      uz: "Лидлар келмаяпти — webhook калитини текшириш керак",
      en: "Leads are not arriving — the webhook key needs checking",
      ru: "Лиды не приходят — нужно проверить ключ webhook",
    },
    direction: "webhook",
    links: [{ kind: "env-url", env: "GARMIN_BOT_URL", path: "/", label: { uz: "Веб-илова", en: "Web app", ru: "Веб-приложение" } }],
    repo: "emjiemai/Garmin-AI-bot",
  },
  {
    id: "garmin-site",
    name: same("garmin.com.uz"),
    category: "garmin",
    icon: "watch",
    tint: "teal",
    purpose: {
      uz: "Расмий каталог ва нархлар: рақобатчиларни таққослаш ва иш AI'си учун.",
      en: "The official catalogue and prices, for the competitor comparison and the work AI.",
      ru: "Официальный каталог и цены — для сравнения с конкурентами и рабочего ИИ.",
    },
    declared: "operational",
    direction: "read",
    links: [{ kind: "static", href: "https://garmin.com.uz", label: { uz: "Сайтни очиш", en: "Open site", ru: "Открыть сайт" } }],
  },
  {
    id: "olx",
    name: same("OLX.uz"),
    category: "garmin",
    icon: "tag",
    tint: "green",
    purpose: {
      uz: "Рақобатчилар эълонлари ва нархлари. Хусусий сотувчилар ҳеч қачон номланмайди.",
      en: "Competitor listings and prices. Private sellers are never named.",
      ru: "Объявления и цены конкурентов. Частные продавцы никогда не называются.",
    },
    declared: "operational",
    direction: "read",
    cadence: { uz: "Ҳар пайшанба", en: "Every Thursday", ru: "Каждый четверг" },
  },

  // ------------------------------------------------------------------ office computers
  {
    id: "gateway-pc",
    name: { uz: "SAP шлюз компьютери", en: "SAP gateway computer", ru: "Компьютер шлюза SAP" },
    category: "machines",
    icon: "desktop",
    tint: "graphite",
    purpose: {
      uz: "SAP тармоғидаги Node.js шлюз ва «MGMG SAP push» вазифаси. HANA пароли бу компьютердан чиқмайди.",
      en: "The Node.js gateway on SAP's network and the «MGMG SAP push» task. No HANA credentials ever leave this machine.",
      ru: "Шлюз Node.js в сети SAP и задача «MGMG SAP push». Учётные данные HANA никогда не покидают этот компьютер.",
    },
    declared: "attention",
    note: {
      uz: "Юбориш вазифаси 27.11 да тўхтаган, Remote Desktop пароли ўзгартирилган — кириш кутилмоқда",
      en: "The push task stopped on 27.11 and the Remote Desktop password was changed — waiting for access",
      ru: "Задача отправки остановилась 27.11, пароль Remote Desktop изменён — ждём доступ",
    },
    direction: "push",
    cadence: R.everyThirty,
    repo: "emjiemai/mgmg-agents",
  },
  {
    id: "it-pc",
    name: { uz: "IT компьютери", en: "IT computer", ru: "Компьютер IT" },
    category: "machines",
    icon: "desktop",
    tint: "graphite",
    purpose: {
      uz: "Базанинг маҳаллий нусхаси (mgmg_mirror): фақат ўзгарган техник жадваллар.",
      en: "A local mirror of the database (mgmg_mirror): changed technical tables only.",
      ru: "Локальная копия базы (mgmg_mirror): только изменившиеся технические таблицы.",
    },
    declared: "operational",
    direction: "read",
    cadence: R.everyThirty,
  },
  {
    id: "office-pc",
    name: { uz: "Офис компьютери", en: "Office computer", ru: "Офисный компьютер" },
    category: "machines",
    icon: "drive",
    tint: "graphite",
    purpose: {
      uz: "Директорнинг калити билан шифрланган захира нусхаси, иккинчи дискка; ойлик тиклаш синови.",
      en: "Backups encrypted to the Director's key, kept on a second disk, with a monthly restore test.",
      ru: "Резервные копии, зашифрованные ключом Директора, на втором диске; ежемесячная проверка восстановления.",
    },
    declared: "attention",
    note: {
      uz: "Ҳали ўрнатилмаган — калит ва компьютер кутилмоқда",
      en: "Not set up yet — waiting for the key and the computer",
      ru: "Ещё не настроен — ждём ключ и компьютер",
    },
    direction: "read",
  },

  // ------------------------------------------------------------------ to be connected
  {
    id: "didox",
    name: same("Didox"),
    category: "planned",
    icon: "doc-badge",
    tint: "blue",
    purpose: { uz: "Электрон ҳужжатлар ва ҳисоб-фактуралар.", en: "Electronic documents and invoices.", ru: "Электронные документы и счета-фактуры." },
    declared: "planned",
    note: { uz: "Эгасининг қарори кутилмоқда", en: "Waiting for the owner's decision", ru: "Ждёт решения владельца" },
    direction: "none",
  },
  {
    id: "amocrm",
    name: same("amoCRM"),
    category: "planned",
    icon: "people",
    tint: "blue",
    purpose: { uz: "Мижозлар билан ишлаш тизими (CRM).", en: "Customer relationship management (CRM).", ru: "Система работы с клиентами (CRM)." },
    declared: "planned",
    note: { uz: "Эгасининг қарори кутилмоқда", en: "Waiting for the owner's decision", ru: "Ждёт решения владельца" },
    direction: "none",
  },
  {
    id: "m365",
    name: same("Microsoft 365"),
    category: "planned",
    icon: "grid",
    tint: "orange",
    purpose: { uz: "Почта, тақвим, файллар.", en: "Mail, calendar and files.", ru: "Почта, календарь, файлы." },
    declared: "planned",
    note: { uz: "Эгасининг қарори кутилмоқда", en: "Waiting for the owner's decision", ru: "Ждёт решения владельца" },
    direction: "none",
  },
  {
    id: "sip",
    name: { uz: "Телефон оператори (SIP)", en: "Telephone operator (SIP)", ru: "Телефония (SIP)" },
    category: "planned",
    icon: "phone",
    tint: "green",
    purpose: {
      uz: "AI телефон оператори учун.",
      en: "For the AI telephone operator.",
      ru: "Для ИИ-оператора телефонии.",
    },
    declared: "planned",
    note: { uz: "Эгасининг қарори кутилмоқда", en: "Waiting for the owner's decision", ru: "Ждёт решения владельца" },
    direction: "none",
  },
];

export const PLATFORM_BY_ID: ReadonlyMap<string, Platform> = new Map(PLATFORMS.map((p) => [p.id, p]));

export function platformsByCategory(list: Platform[] = PLATFORMS): { category: Category; items: Platform[] }[] {
  return CATEGORY_ORDER.map((category) => ({ category, items: list.filter((p) => p.category === category) })).filter(
    (group) => group.items.length > 0,
  );
}
