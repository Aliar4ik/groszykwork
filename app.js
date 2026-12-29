/* GroszykWork — міні-застосунок Telegram (кандидат + адмінка для адміністратора).
   Усі дані — через сервер (функція app), який перевіряє підпис Telegram. Ключів і паролів тут немає. */
"use strict";
(() => {
  const API = "https://hcvectvvxwgdrkoxlnrj.supabase.co/functions/v1/app";
  const BOT_URL = "https://t.me/GroszykWorkBot";
  const tg = window.Telegram && window.Telegram.WebApp;

  const CATS = ["warehouse", "production", "construction", "horeca", "cleaning", "shop", "delivery", "care",
    "sales", "marketing", "office", "it", "callcenter", "beauty", "hotel", "auto", "events", "other"];
  const SPOKEN = ["uk", "pl", "en", "ru", "other"];
  // Рівні мов (2026-12-28): людина обирає A1-C2 для кожної мови, вакансія просить "від A2 ... від C1"
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const OLD_REQ = { basic: "A2", fluent: "B2" }; // старі вакансії до 2026-12-28
  const reqOf = (x) => (x ? OLD_REQ[x] || x : null);
  const SEX = ["f", "m", "x"]; // жіноча, чоловіча, «не вказувати»
  const CITIES = ["Warszawa", "Kraków", "Wrocław", "Poznań", "Gdańsk", "Łódź", "Katowice", "Lublin"];
  const LANGS = ["uk", "pl", "en", "ru"];
  const LANG_SHORT = { uk: "UA", pl: "PL", en: "EN", ru: "RU" };
  // Картинка-заглушка вакансії без фото: емодзі й градієнт за категорією
  const CAT_LOOK = {
    warehouse: ["📦", "#FFE27A", "#F59E0B"], production: ["🏭", "#FDBA74", "#EA580C"],
    construction: ["🏗", "#FCD34D", "#B45309"], horeca: ["☕", "#FFB86B", "#FF5E7E"],
    cleaning: ["🧹", "#A7F3D0", "#10B981"], shop: ["🛒", "#7DD3FC", "#6366F1"],
    delivery: ["🚗", "#D9F99D", "#22C55E"], care: ["🤝", "#F9A8D4", "#DB2777"],
    sales: ["💼", "#FEF08A", "#CA8A04"], marketing: ["📱", "#F5D0FE", "#C026D3"], office: ["🖥️", "#E2E8F0", "#64748B"],
    it: ["💻", "#A5F3FC", "#0891B2"], callcenter: ["📞", "#FECACA", "#DC2626"], beauty: ["💅", "#FBCFE8", "#F43F5E"],
    hotel: ["🏨", "#BFDBFE", "#2563EB"], auto: ["🔧", "#D6D3D1", "#57534E"], events: ["🎉", "#FDE047", "#F97316"],
    other: ["✨", "#C4B5FD", "#7C3AED"],
  };
  // Назви — ті самі, що в боті
  const CAT_LABEL = {
    uk: { warehouse: "📦 Склад", production: "🏭 Виробництво", construction: "🏗 Будівництво", horeca: "☕ Кафе / ресторан", cleaning: "🧹 Прибирання", shop: "🛒 Магазин", delivery: "🚗 Водій / доставка", care: "🤝 Догляд", sales: "💼 Продажі", marketing: "📱 Маркетинг / SMM", office: "🖥️ Офіс / адміністрація", it: "💻 Онлайн / IT", callcenter: "📞 Call-центр", beauty: "💅 Краса", hotel: "🏨 Готель", auto: "🔧 Авто / автомийка", events: "🎉 Івенти / промо", other: "✨ Інше" },
    pl: { warehouse: "📦 Magazyn", production: "🏭 Produkcja", construction: "🏗 Budowa", horeca: "☕ Gastronomia", cleaning: "🧹 Sprzątanie", shop: "🛒 Sklep", delivery: "🚗 Kierowca / dostawa", care: "🤝 Opieka", sales: "💼 Sprzedaż", marketing: "📱 Marketing / SMM", office: "🖥️ Biuro / administracja", it: "💻 Online / IT", callcenter: "📞 Call center", beauty: "💅 Uroda", hotel: "🏨 Hotel", auto: "🔧 Motoryzacja / myjnia", events: "🎉 Eventy / promocja", other: "✨ Inne" },
    en: { warehouse: "📦 Warehouse", production: "🏭 Production", construction: "🏗 Construction", horeca: "☕ Café / restaurant", cleaning: "🧹 Cleaning", shop: "🛒 Shop", delivery: "🚗 Driver / delivery", care: "🤝 Care", sales: "💼 Sales", marketing: "📱 Marketing / SMM", office: "🖥️ Office / admin", it: "💻 Online / IT", callcenter: "📞 Call center", beauty: "💅 Beauty", hotel: "🏨 Hotel", auto: "🔧 Cars / car wash", events: "🎉 Events / promo", other: "✨ Other" },
    ru: { warehouse: "📦 Склад", production: "🏭 Производство", construction: "🏗 Стройка", horeca: "☕ Кафе / ресторан", cleaning: "🧹 Уборка", shop: "🛒 Магазин", delivery: "🚗 Водитель / доставка", care: "🤝 Уход", sales: "💼 Продажи", marketing: "📱 Маркетинг / SMM", office: "🖥️ Офис / администрация", it: "💻 Онлайн / IT", callcenter: "📞 Call-центр", beauty: "💅 Красота", hotel: "🏨 Отель", auto: "🔧 Авто / автомойка", events: "🎉 Ивенты / промо", other: "✨ Другое" },
  };
  const SPOKEN_LABEL = {
    uk: { uk: "🇺🇦 Українська", pl: "🇵🇱 Польська", en: "🇬🇧 Англійська", ru: "Російська", other: "Інша" },
    pl: { uk: "🇺🇦 Ukraiński", pl: "🇵🇱 Polski", en: "🇬🇧 Angielski", ru: "Rosyjski", other: "Inny" },
    en: { uk: "🇺🇦 Ukrainian", pl: "🇵🇱 Polish", en: "🇬🇧 English", ru: "Russian", other: "Other" },
    ru: { uk: "🇺🇦 Украинский", pl: "🇵🇱 Польский", en: "🇬🇧 Английский", ru: "Русский", other: "Другой" },
  };

  const T = {
    uk: {
      loading: "Завантаження...", intro_wait: "Шукаємо для тебе роботу", load_job: "Вантажимо вакансію...", nogram_h: "Відкрий через Telegram", nogram_p: "Це міні-застосунок бота @GroszykWorkBot. Відкрий бота й натисни \"Відкрити\".", nogram_b: "Перейти до бота",
      err_h: "Не вдалося завантажити", retry: "Спробувати ще",
      hero_h: "Знайди роботу в Польщі", hero_p: "Гортай вакансії, як анкети. Сподобалась? Тисни ❤, і ми з тобою зв'яжемось.",
      s1b: "Анкета за 1-2 хвилини", s1s: "Ім'я, вік, місто, фото й кілька слів про себе",
      s2b: "Гортай вакансії", s2s: "Вправо: хочу, вліво: далі. Є питання? Пиши одразу",
      s3b: "Ми зв'яжемось", s3s: "Твою анкету побачать, лише коли ти лайкнеш вакансію",
      start: "Погоджуюсь, почати", consent: "Натискаючи, ти погоджуєшся на обробку даних. Анкету можна вимкнути в налаштуваннях.",
      form_h: "Твоя анкета", form_sub: "Одна сторінка, і можна гортати вакансії", edit_h: "Редагувати анкету", edit_sub: "Зміни, що треба, і збережи",
      photo_b: "Фото з обличчям", photo_s: "З галереї або камери. Бачить лише роботодавець", photo_ch: "Натисни, щоб змінити фото",
      name: "Ім'я", age: "Вік", langs_l: "Якими мовами говориш", cats_l: "Яку роботу шукаєш", city_l: "Місто", city_other: "Інше ✍️", city_ph: "Напиши своє місто",
      phone_l: "Телефон", phone_share: "📱 Поділитися номером", phone_tg: "✓ з Telegram", phone_hint: "Необов'язково, але так з тобою зв'яжуться швидше", phone_rm: "Прибрати",
      phone_saved: "📱 Номер збережено", phone_wait: "Номер надіслано боту, зараз з'явиться", phone_old: "Онови Telegram, щоб поділитися номером",
      save_first: "Зберегти і гортати", save: "Зберегти", saving: "Зберігаю...", saved: "✅ Анкету збережено",
      e_bad_name: "Напиши ім'я: від 2 до 40 літер", e_too_young: "Вибач, працювати можна з 16 років", e_bad_age: "Вкажи вік числом, від 16 до 80",
      e_need_levels: "Обери рівень для кожної мови", e_bad_other_lang: "Напиши, яка це мова (від 2 до 30 літер)",
      langs_hint: "Обери мови й рівень кожної: фірми дивляться на це першими", lv_of: "{l}: рівень", lv_other: "Інша мова, яка?", lv_other_ph: "Напр.: Німецька",
      lv_legend: "A1-A2: кілька фраз · B1-B2: говорю на роботі · C1-C2: вільно, як рідна", lv_add: "🗣 Додати рівень мов",
      lvq_h: "🗣 Додай рівень мов", lvq_p: "Фірми дивляться на це першими: з рівнем тебе візьмуть швидше", lvq_save: "Зберегти", lvq_later: "Пізніше", lvq_ok: "✅ Рівень мов збережено",
      p_from: "Польська від {l}", en_from: "Англійська від {l}",
      e_bad_languages: "Обери хоча б одну мову", e_bad_categories: "Обери хоча б одну роботу", e_bad_city: "Вкажи місто", e_need_photo: "Додай фото з обличчям",
      e_need_consent: "Потрібна згода на обробку даних", e_photo_big: "Фото завелике: обери інше", e_photo_type: "Це не схоже на фото, обери інше",
      e_photo_bad: "Це не схоже на фото, обери інше", e_photo_read: "Не вдалося відкрити фото, обери інше",
      e_net: "Немає зв'язку: спробуй ще раз", e_auth: "Сесія застаріла: закрий застосунок і відкрий знову", e_server: "Щось пішло не так, спробуй ще раз",
      tab_jobs: "Вакансії", tab_profile: "Профіль",
      f_all: "🌍 Усі вакансії", f_city: "📍 Моє місто", f_title: "Що показувати", f_cat: "Або одна категорія (по всіх містах)",
      rep: "🔁 Ще раз", rep_bar: "🔁 Нових немає: це пропущені раніше",
      nnq_h: "Нові вакансії поки скінчились 🙌", nnq_p: "Хочеш, Грошик напише тобі, щойно в {city} з'являться нові? А поки можна ще раз глянути пропущені.", nnq_yes: "🔔 Так, повідомити", nnq_no: "Не зараз", nnq_s: "Вимкнути можна будь-коли в Профілі", more: "ℹ️ Детальніше", st_yes: "ХОЧУ", st_no: "ДАЛІ",
      liked: "❤️ Круто! Ми скоро з тобою зв'яжемось", repeats: "Нових вакансій поки немає, показую пропущені ще раз",
      empty_h: "Поки що це всі вакансії 🙌", empty_p: "Грошик уже шукає нові, щойно з'являться, вони будуть тут. Зазирни трохи згодом!", empty_f: "{f}: тут поки все, показую всі вакансії",
      paused_h: "Анкета вимкнена", paused_p: "Поки вона вимкнена, вакансії й розсилки не приходять", paused_on: "▶️ Увімкнути анкету",
      d_desc: "Про роботу", d_todo: "Що робити", d_offer: "Що пропонують", d_req: "Вимоги", ask: "💬 Задати питання",
      c_uop: "Umowa o pracę", c_zlecenie: "Umowa zlecenie", c_b2b: "B2B", c_none: "Без договору",
      p_none: "Польська не потрібна", h_yes: "🏠 Є житло", h_no: "Без житла",
      q_h: "Питання про вакансію", q_for: "Про \"{t}\". Відповідь прийде тобі в чат з ботом",
      q1: "Чи є житло?", q2: "Коли можна почати?", q3: "Чи потрібна польська?", q4: "Як платять?",
      q_ph: "Напиши своє питання...", q_send: "Надіслати", q_sent: "💬 Надіслано! Відповідь прийде в чат з ботом", q_empty: "Напиши питання 🙂",
      e_bad_question: "Питання: від 2 до 500 символів", e_too_many_open: "У тебе вже 5 питань без відповіді, дочекайся відповіді",
      e_too_many_today: "На сьогодні досить питань, спробуй завтра", e_bad_vacancy: "Цієї вакансії вже немає",
      pr_active: "Анкета активна", pr_paused: "Анкета вимкнена", pr_langs: "Мови", pr_cats: "Шукаю", pr_phone: "Телефон", pr_settings: "Налаштування",
      bc_b: "Розсилки", bc_s: "Новини й термінові вакансії", on_b: "Анкета увімкнена", on_s: "Вимкнеш: вакансії й розсилки не приходять", lang_b: "Мова", edit: "Редагувати анкету",
      about_l: "Про себе", about_hint: "2-3 речі про тебе: досвід, що вмієш, коли можеш працювати. Це перше, що читає роботодавець", about_ph: "Наприклад: маю водійські права, є досвід на складі, швидко вчуся", e_bad_about: "Задовго: до 300 знаків", e_need_about: "Напиши кілька слів про себе, хоча б 20 знаків",
      dr_back: "📝 Повернули все, що було заповнено. Можна продовжувати.", dr_reset: "🧹 Почати спочатку", dr_reset_q: "Стерти все, що було заповнено?", dr_undo: "↩️ Скинути зміни", dr_undo_q: "Скинути зміни й повернути анкету, як була?", dr_nophoto: "Фото або файл не збереглись, додай їх ще раз",
      cv_l: "CV", cv_opt: "(якщо є)", cv_add: "📎 Додати CV", cv_hint: "PDF, Word або фото, до 4 МБ. Роботодавець отримає його разом з анкетою після твого ❤", cv_rm: "Прибрати", cv_ch: "Замінити", cv_ok: "📎 CV додано", cv_off: "CV прибрано", cv_wait: "Надсилаю CV...", cv_later: "Збережеться разом з анкетою", cv_fail: "Анкету збережено, а CV ні. {e}. Додай його ще раз у Профілі",
      e_cv_big: "CV завелике: до 4 МБ", e_cv_type: "Підійде PDF, Word (.doc, .docx) або фото", e_cv_bad: "Не вдалося відкрити файл, обери інший", e_too_big: "Файл завеликий: обери менший", e_not_registered: "Спершу заповни анкету",
      pr_about: "Про себе", about_add: "✍️ Додати",
      sex_l: "Стать", sex_f: "👩 Жіноча", sex_m: "👨 Чоловіча", sex_x: "Не вказувати", sex_hint: "Деякі фірми шукають лише дівчат або лише хлопців. Покажемо те, що тобі підходить", e_bad_sex: "Обери один варіант",
      sxq_h: "Одне коротке питання", sxq_f: "👩 Я дівчина", sxq_m: "👨 Я хлопець", sxq_ok: "✅ Готово! Показуємо роботу для тебе",
      v_18: "18+", v_f: "👩 Шукають дівчат", v_m: "👨 Шукають хлопців", o18_h: "Поки вся робота з 18 років", o18_p: "Щойно з'явиться робота, куди беруть з 16, ми тобі напишемо", o18_btn: "🔔 Напишіть, коли з'явиться", o18_on: "🔔 Домовились! Напишемо, щойно з'явиться робота для тебе",
      pv_btn: "👁 Як мене бачить роботодавець", pv_h: "Так тебе бачить роботодавець", pv_sub: "Цю анкету отримує роботодавець, коли ти натискаєш ❤ на його вакансії",
      pv_age: "{n} р.", pv_langs: "Мови", pv_cats: "Шукає", pv_city: "Місто", pv_phone: "Телефон", pv_nophone: "не вказано", pv_nonick: "без @ніка", pv_close: "Закрити",
      nn_btn: "🔔 Повідомити, коли з'являться нові", nn_on: "🔔 Напишемо, щойно в {city} з'являться нові вакансії", nn_done: "✅ Готово! Напишемо, щойно в {city} з'являться нові вакансії",
      nn_b: "Нові вакансії в моєму місті", nn_s: "Повідомлення, коли в {city} з'являться нові", nn_offd: "🔕 Вимкнено: про нові вакансії більше не писатимемо. Передумаєш: увімкни перемикач нижче", nn_was_off: "🔕 Ці повідомлення вже вимкнені",
      tab_my: "Відгуки", my_h: "Мої відгуки", my_sub: "Вакансії, які тобі сподобались, і що з ними зараз", my_empty_h: "Тут поки порожньо", my_empty_p: "Натисни ❤ на вакансії, і вона з'явиться тут", my_go: "Гортати вакансії",
      s_waiting: "⏳ Розглядаємо", s_contacted: "📞 Ми з тобою зв'язались", s_rejected: "❌ Цього разу не підійшло", s_self: "🙅 Ти відмови{вся|лась|вся(лась)} від цієї роботи", s_invited: "💌 Тебе запрошують знову", s_firm: "📞 Фірма взяла твій контакт, чекай дзвінка", s_meet: "📅 Тебе запросили на співбесіду", s_hired: "🎉 Тебе беруть на роботу", s_closed: "🔒 Вакансію вже закрито",
      r_polish: "потрібна польська мова", r_experience: "потрібен досвід", r_filled: "на цю вакансію вже знайшли людину", r_schedule: "не підійшов графік або вік",
      relike: "🔁 Відгукнутися ще раз", relike_hint: "Онови анкету (фото, \"про себе\", мови), і зможеш відгукнутися ще раз", relike_used: "Другу спробу вже використано", relike_done: "🔁 Готово! Ми знову розглянемо тебе на цю вакансію",
      e_profile_unchanged: "Спершу онови анкету: фото, \"про себе\", мови чи роботу", e_relike_used: "Другу спробу вже використано", e_not_rejected: "Цей відгук ще розглядають", e_paused: "Спершу увімкни анкету в профілі",
      my_admin: "❤️ Мої відгуки",
      ivt_card_h: "Приведи друга: обох помітять раніше", ivt_card_p: "⚡ Пріоритет на 7 днів тобі й другу: ваші відгуки переглядають раніше за інших", ivt_btn: "🎁 Запросити друга",
      ivt_card2_h: "Хочеш довше? +7 днів за друга", ivt_have: "Запрошено: {n}", ivt_again: "🎁 Запросити ще",
      ivt_h: "Клич своїх 🤝", ivt_sub: "Разом шукати роботу веселіше. І помітять вас раніше",
      ivt_l1: "1 друг", ivt_l1s: "⚡ Пріоритет на 7 днів вам обом. І ще +7 за кожного наступного", ivt_l3: "3 друзі", ivt_l3s: "Значок \"Свій\" в анкеті назавжди", ivt_l5: "5 друзів", ivt_l5s: "\"Легенда\": корона й золота рамка анкети назавжди",
      ivt_more: "Гроші за друзів", ivt_more_s: "Акції від фірм та умови", ivt_rules: "Умови",
      of_taxi: "Друг піде водієм таксі? По 100 zł вам обом", of_taxi_s: "Після 2 тижнів його роботи, коли фірма їх підтвердить",
      ivt_r1: "Друг має бути тут уперше, заповнити анкету й добре погортати вакансії. Тоді ⚡ увімкнеться вам обом", ivt_r2: "Дні пріоритету додаються, найбільше: 28 днів наперед", ivt_pend: "⏳ Уже тут, ще гортають: {n}",
      ivt_send: "✈️ Надіслати другу", ivt_copy: "🔗 Скопіювати посилання", ivt_copied: "🔗 Скопійовано! Встав у чат із другом", ivt_copy_no: "Скопіюй посилання вручну, воно над кнопками",
      ivt_text: "Шукаю роботу в GroszykWork: гортаєш вакансії, як анкети, і ставиш ❤️. Заходь за моїм посиланням, нам обом дадуть ⚡ Пріоритет на 7 днів",
      shr_h: "Відгук полетів!", shr_p: "Показати твою анкету роботодавцю? Тоді тобі відповідять швидше. Роботодавець отримає анкету (ім'я, вік, фото, мови, \"Про себе\", рейтинг) і CV, якщо воно є. Телефон і нік побачить, коли захоче з тобою зв'язатися. Дозвіл діє й для наступних ❤️, вимкнути можна в профілі.",
      shr_yes: "👔 Так, показати", shr_no: "Ні, дякую", shr_ok: "✅ Роботодавець уже бачить твою анкету", shr_wait: "✅ Записали! Передамо анкету роботодавцю", shr_b: "Показувати роботодавцям", shr_s: "Після ❤️ анкета одразу йде роботодавцю",
      tel_h: "Додай номер: візьмуть швидше", tel_p: "Так фірма зможе тобі подзвонити, і візьмуть швидше. Одна кнопка: номер підставиться сам. Фірма побачить його, коли візьме анкету в роботу.", tel_no: "Пізніше", tel_po: "Так ми зможемо тобі подзвонити, і роботу знайдеш швидше. Одна кнопка: номер підставиться сам.",
      ivta_h: "Відгук полетів!", ivta_p: "Ми скоро з тобою зв'яжемось. Хочеш, щоб твої відгуки переглядали раніше за інших? Поклич друга: вам обом ⚡ Пріоритет на 7 днів", ivta_no: "Гортати далі",
      rw_fr_h: "Подарунок твій!", rw_fr_p: "⚡ Пріоритет увімкнено на 7 днів: твої відгуки переглядають раніше за інших. Твій друг отримав стільки ж",
      rw_in_h: "Друг уже з нами!", rw_in_p: "⚡ Пріоритет діє ще {t}. Саме час поставити ❤️", rw_3_h: "Тепер ти 🔥 \"Свій\"!", rw_3_p: "Значок уже в твоїй анкеті, і він назавжди. ⚡ Пріоритет діє ще {t}",
      rw_5_h: "Ти тепер 👑 \"Легенда\"!", rw_5_p: "Корона й золота рамка вже в твоїй анкеті, назавжди. ⚡ Пріоритет діє ще {t}", rw_ok: "🔥 Гортати вакансії",
      prio_h: "Ти в пріоритеті", prio_p: "Твої відгуки зараз переглядають раніше за інших", prio_left: "залишилось", prio_dh: "{d} дн {h} год", prio_hm: "{h} год {m} хв",
      hid_h: "Анкета на перевірці", hid_ok: "Перевіряємо. Усі твої ❤️ збережено, робити нічого не треба.", hid_st: "На перевірці",
      fix_h: "Онови, будь ласка, анкету", fix_b: "✏️ Виправити", fix_ok: "Дякуємо! Передали на перевірку 🙌", liked_hid: "❤️ Збережено! Надішлемо, щойно перевіримо анкету",
      fx_photo: "Поміняй, будь ласка, фото: воно не відповідає вимогам.", fx_about: "Допиши кілька слів \"Про себе\": досвід, коли можеш працювати.", fx_phone: "Додай номер телефону, щоб ми могли швидко тобі подзвонити.",
      fx_name: "Перевір ім'я та вік: вони мають бути справжніми.", fx_any: "Перевір, чи все правильно: фото, ім'я, вік, \"Про себе\".",
      ban_h: "Доступ закрито", ban_t: "До {d} вакансії недоступні.", ban_f: "Вакансії більше недоступні.", ban_r: "Причина: {r}", ban_x: "Закрити",
      bn_spam: "спам", bn_rude: "грубе спілкування", bn_fake: "несправжня анкета",
      b_prio: "⚡ Пріоритет", b_3: "🔥 Свій", b_5: "👑 Легенда", e_not_registered: "Спершу заповни анкету",
    },
    pl: {
      loading: "Ładowanie...", intro_wait: "Szukamy dla Ciebie pracy", load_job: "Ładujemy ofertę...", nogram_h: "Otwórz przez Telegram", nogram_p: "To mini-aplikacja bota @GroszykWorkBot. Otwórz bota i naciśnij \"Otwórz\".", nogram_b: "Przejdź do bota",
      err_h: "Nie udało się załadować", retry: "Spróbuj ponownie",
      hero_h: "Znajdź pracę w Polsce", hero_p: "Przeglądaj oferty jak profile. Podoba się? Kliknij ❤, a my się z Tobą skontaktujemy.",
      s1b: "Profil w 1-2 minuty", s1s: "Imię, wiek, miasto, zdjęcie i kilka słów o sobie",
      s2b: "Przeglądaj oferty", s2s: "W prawo: chcę, w lewo: dalej. Masz pytanie? Pisz od razu",
      s3b: "Skontaktujemy się", s3s: "Twój profil zobaczą dopiero, gdy polubisz ofertę",
      start: "Zgadzam się, zaczynamy", consent: "Klikając, zgadzasz się na przetwarzanie danych. Profil możesz wyłączyć w ustawieniach.",
      form_h: "Twój profil", form_sub: "Jedna strona i możesz przeglądać oferty", edit_h: "Edytuj profil", edit_sub: "Zmień, co trzeba, i zapisz",
      photo_b: "Zdjęcie z twarzą", photo_s: "Z galerii lub aparatu. Widzi je tylko pracodawca", photo_ch: "Kliknij, aby zmienić zdjęcie",
      name: "Imię", age: "Wiek", langs_l: "Jakimi językami mówisz", cats_l: "Jakiej pracy szukasz", city_l: "Miasto", city_other: "Inne ✍️", city_ph: "Wpisz swoje miasto",
      phone_l: "Telefon", phone_share: "📱 Udostępnij numer", phone_tg: "✓ z Telegrama", phone_hint: "Nieobowiązkowe, ale tak szybciej się z Tobą skontaktujemy", phone_rm: "Usuń",
      phone_saved: "📱 Numer zapisany", phone_wait: "Numer wysłany do bota, zaraz się pojawi", phone_old: "Zaktualizuj Telegram, aby udostępnić numer",
      save_first: "Zapisz i przeglądaj", save: "Zapisz", saving: "Zapisuję...", saved: "✅ Profil zapisany",
      e_bad_name: "Wpisz imię: od 2 do 40 liter", e_too_young: "Przepraszamy, pracować można od 16 lat", e_bad_age: "Podaj wiek liczbą, od 16 do 80",
      e_need_levels: "Wybierz poziom dla każdego języka", e_bad_other_lang: "Napisz, jaki to język (od 2 do 30 liter)",
      langs_hint: "Wybierz języki i poziom każdego: firmy patrzą na to najpierw", lv_of: "{l}: poziom", lv_other: "Inny język, jaki?", lv_other_ph: "Np.: Niemiecki",
      lv_legend: "A1-A2: kilka zdań · B1-B2: mówię w pracy · C1-C2: swobodnie, jak ojczysty", lv_add: "🗣 Dodaj poziom języków",
      lvq_h: "🗣 Dodaj poziom języków", lvq_p: "Firmy patrzą na to najpierw: z poziomem szybciej Cię zatrudnią", lvq_save: "Zapisz", lvq_later: "Później", lvq_ok: "✅ Poziom języków zapisany",
      p_from: "Polski od {l}", en_from: "Angielski od {l}",
      e_bad_languages: "Wybierz co najmniej jeden język", e_bad_categories: "Wybierz co najmniej jedną pracę", e_bad_city: "Podaj miasto", e_need_photo: "Dodaj zdjęcie z twarzą",
      e_need_consent: "Potrzebna jest zgoda na przetwarzanie danych", e_photo_big: "Zdjęcie jest za duże, wybierz inne", e_photo_type: "To nie wygląda na zdjęcie, wybierz inne",
      e_photo_bad: "To nie wygląda na zdjęcie, wybierz inne", e_photo_read: "Nie udało się otworzyć zdjęcia, wybierz inne",
      e_net: "Brak połączenia: spróbuj ponownie", e_auth: "Sesja wygasła: zamknij aplikację i otwórz ponownie", e_server: "Coś poszło nie tak, spróbuj ponownie",
      tab_jobs: "Oferty", tab_profile: "Profil",
      f_all: "🌍 Wszystkie oferty", f_city: "📍 Moje miasto", f_title: "Co pokazywać", f_cat: "Albo jedna kategoria (we wszystkich miastach)",
      rep: "🔁 Jeszcze raz", rep_bar: "🔁 Brak nowych: to pominięte wcześniej",
      nnq_h: "Nowe oferty na razie się skończyły 🙌", nnq_p: "Chcesz, żeby Groszyk napisał, gdy w {city} pojawią się nowe? A na razie możesz jeszcze raz zobaczyć pominięte.", nnq_yes: "🔔 Tak, powiadom", nnq_no: "Nie teraz", nnq_s: "Wyłączysz to w każdej chwili w Profilu", more: "ℹ️ Szczegóły", st_yes: "CHCĘ", st_no: "DALEJ",
      liked: "❤️ Super! Wkrótce się z Tobą skontaktujemy", repeats: "Na razie brak nowych ofert, pokazuję pominięte jeszcze raz",
      empty_h: "Na razie to wszystkie oferty 🙌", empty_p: "Groszyk już szuka nowych, gdy się pojawią, znajdziesz je tutaj. Zajrzyj trochę później!", empty_f: "{f}: na razie to wszystko, pokazuję wszystkie oferty",
      paused_h: "Profil wyłączony", paused_p: "Gdy jest wyłączony, nie dostajesz ofert ani wiadomości", paused_on: "▶️ Włącz profil",
      d_desc: "O pracy", d_todo: "Co robić", d_offer: "Co oferują", d_req: "Wymagania", ask: "💬 Zadaj pytanie",
      c_uop: "Umowa o pracę", c_zlecenie: "Umowa zlecenie", c_b2b: "B2B", c_none: "Bez umowy",
      p_none: "Polski niepotrzebny", h_yes: "🏠 Jest zakwaterowanie", h_no: "Bez zakwaterowania",
      q_h: "Pytanie o ofertę", q_for: "O \"{t}\". Odpowiedź przyjdzie na czat z botem",
      q1: "Czy jest zakwaterowanie?", q2: "Kiedy można zacząć?", q3: "Czy potrzebny jest polski?", q4: "Jak płacą?",
      q_ph: "Napisz swoje pytanie...", q_send: "Wyślij", q_sent: "💬 Wysłano! Odpowiedź przyjdzie na czat z botem", q_empty: "Napisz pytanie 🙂",
      e_bad_question: "Pytanie: od 2 do 500 znaków", e_too_many_open: "Masz już 5 pytań bez odpowiedzi, poczekaj na odpowiedź",
      e_too_many_today: "Na dziś wystarczy pytań, spróbuj jutro", e_bad_vacancy: "Tej oferty już nie ma",
      pr_active: "Profil aktywny", pr_paused: "Profil wyłączony", pr_langs: "Języki", pr_cats: "Szukam", pr_phone: "Telefon", pr_settings: "Ustawienia",
      bc_b: "Wiadomości", bc_s: "Nowości i pilne oferty", on_b: "Profil włączony", on_s: "Wyłączysz: nie dostaniesz ofert ani wiadomości", lang_b: "Język", edit: "Edytuj profil",
      about_l: "O sobie", about_hint: "2-3 rzeczy o Tobie: doświadczenie, co umiesz, kiedy możesz pracować. To pierwsze, co czyta pracodawca", about_ph: "Np.: mam prawo jazdy, doświadczenie w magazynie, szybko się uczę", e_bad_about: "Za długo: do 300 znaków", e_need_about: "Napisz kilka słów o sobie, co najmniej 20 znaków",
      dr_back: "📝 Przywróciliśmy wszystko, co było wypełnione. Można kontynuować.", dr_reset: "🧹 Zacznij od nowa", dr_reset_q: "Usunąć wszystko, co było wypełnione?", dr_undo: "↩️ Cofnij zmiany", dr_undo_q: "Cofnąć zmiany i przywrócić poprzedni profil?", dr_nophoto: "Zdjęcie lub plik się nie zapisały, dodaj je jeszcze raz",
      cv_l: "CV", cv_opt: "(jeśli masz)", cv_add: "📎 Dodaj CV", cv_hint: "PDF, Word lub zdjęcie, do 4 MB. Pracodawca dostanie je razem z profilem po Twoim ❤", cv_rm: "Usuń", cv_ch: "Zmień", cv_ok: "📎 CV dodane", cv_off: "CV usunięte", cv_wait: "Wysyłam CV...", cv_later: "Zapisze się razem z profilem", cv_fail: "Profil zapisany, ale CV nie. {e}. Dodaj je jeszcze raz w Profilu",
      e_cv_big: "CV jest za duże, do 4 MB", e_cv_type: "Pasuje PDF, Word (.doc, .docx) lub zdjęcie", e_cv_bad: "Nie udało się otworzyć pliku, wybierz inny", e_too_big: "Plik jest za duży, wybierz mniejszy", e_not_registered: "Najpierw wypełnij profil",
      pr_about: "O sobie", about_add: "✍️ Dodaj",
      sex_l: "Płeć", sex_f: "👩 Kobieta", sex_m: "👨 Mężczyzna", sex_x: "Nie podaję", sex_hint: "Niektóre firmy szukają tylko kobiet albo tylko mężczyzn. Pokażemy to, co Ci pasuje", e_bad_sex: "Wybierz jedną opcję",
      sxq_h: "Jedno krótkie pytanie", sxq_f: "👩 Jestem kobietą", sxq_m: "👨 Jestem mężczyzną", sxq_ok: "✅ Gotowe! Pokazujemy pracę dla Ciebie",
      v_18: "18+", v_f: "👩 Szukają kobiet", v_m: "👨 Szukają mężczyzn", o18_h: "Na razie wszystkie oferty są od 18 lat", o18_p: "Napiszemy, gdy tylko pojawi się praca od 16 lat", o18_btn: "🔔 Napiszcie, gdy się pojawi", o18_on: "🔔 Umowa stoi! Napiszemy, gdy pojawi się praca dla Ciebie",
      pv_btn: "👁 Jak widzi mnie pracodawca", pv_h: "Tak widzi Cię pracodawca", pv_sub: "Ten profil dostaje pracodawca, gdy naciśniesz ❤ przy jego ofercie",
      pv_age: "{n} l.", pv_langs: "Języki", pv_cats: "Szuka", pv_city: "Miasto", pv_phone: "Telefon", pv_nophone: "nie podano", pv_nonick: "bez @nicku", pv_close: "Zamknij",
      nn_btn: "🔔 Powiadom o nowych ofertach", nn_on: "🔔 Napiszemy, gdy w {city} pojawią się nowe oferty", nn_done: "✅ Gotowe! Napiszemy, gdy w {city} pojawią się nowe oferty",
      nn_b: "Nowe oferty w moim mieście", nn_s: "Powiadomienie, gdy w {city} pojawią się nowe", nn_offd: "🔕 Wyłączone: nie będziemy już pisać o nowych ofertach. Zmienisz zdanie: włącz przełącznik poniżej", nn_was_off: "🔕 Te powiadomienia są już wyłączone",
      tab_my: "Zgłoszenia", my_h: "Moje zgłoszenia", my_sub: "Oferty, które Ci się spodobały, i co się z nimi dzieje", my_empty_h: "Na razie pusto", my_empty_p: "Naciśnij ❤ przy ofercie, pojawi się tutaj", my_go: "Przeglądaj oferty",
      s_waiting: "⏳ Rozpatrujemy", s_contacted: "📞 Skontaktowaliśmy się z Tobą", s_rejected: "❌ Tym razem się nie udało", s_self: "🙅 Zrezygnował{eś|aś|eś(aś)} z tej pracy", s_invited: "💌 Zapraszamy ponownie", s_firm: "📞 Firma pobrała Twój kontakt, czekaj na telefon", s_meet: "📅 Zaproszenie na rozmowę", s_hired: "🎉 Zatrudniają Cię", s_closed: "🔒 Oferta jest już zamknięta",
      r_polish: "potrzebny jest język polski", r_experience: "potrzebne jest doświadczenie", r_filled: "na tę ofertę już znaleziono osobę", r_schedule: "nie pasuje grafik lub wiek",
      relike: "🔁 Zgłoś się ponownie", relike_hint: "Zaktualizuj profil (zdjęcie, \"O sobie\", języki), i zgłoś się ponownie", relike_used: "Druga próba już wykorzystana", relike_done: "🔁 Gotowe! Rozpatrzymy Cię ponownie",
      e_profile_unchanged: "Najpierw zaktualizuj profil: zdjęcie, \"O sobie\", języki lub pracę", e_relike_used: "Druga próba już wykorzystana", e_not_rejected: "To zgłoszenie jest jeszcze rozpatrywane", e_paused: "Najpierw włącz profil",
      my_admin: "❤️ Moje zgłoszenia",
      ivt_card_h: "Zaproś znajomych: szybciej Was zauważą", ivt_card_p: "⚡ Priorytet na 7 dni dla Ciebie i zaproszonej osoby: Wasze zgłoszenia oglądamy wcześniej niż inne", ivt_btn: "🎁 Zaproś znajomych",
      ivt_card2_h: "Chcesz dłużej? +7 dni za osobę", ivt_have: "Zaproszone osoby: {n}", ivt_again: "🎁 Zaproś kolejną osobę",
      ivt_h: "Zaproś swoich 🤝", ivt_sub: "Razem szuka się pracy weselej. I szybciej Was zauważą",
      ivt_l1: "1 osoba", ivt_l1s: "⚡ Priorytet na 7 dni dla Was obojga. I +7 za każdą kolejną", ivt_l3: "3 osoby", ivt_l3s: "Odznaka \"Swój\" w profilu na zawsze", ivt_l5: "5 osób", ivt_l5s: "\"Legenda\": korona i złota ramka profilu na zawsze",
      ivt_more: "Pieniądze za znajomych", ivt_more_s: "Promocje firm i zasady", ivt_rules: "Zasady",
      of_taxi: "Ktoś zostanie kierowcą taxi? Po 100 zł dla Was obojga", of_taxi_s: "Po 2 tygodniach jego pracy, gdy firma je potwierdzi",
      ivt_r1: "Zaproszona osoba musi być tu pierwszy raz, wypełnić profil i przejrzeć sporo ofert. Wtedy ⚡ włączy się Wam obojgu", ivt_r2: "Dni priorytetu się sumują, maksymalnie 28 dni do przodu", ivt_pend: "⏳ Już tu są, jeszcze przeglądają: {n}",
      ivt_send: "✈️ Wyślij znajomym", ivt_copy: "🔗 Skopiuj link", ivt_copied: "🔗 Skopiowano! Wklej na czacie ze znajomym", ivt_copy_no: "Skopiuj link ręcznie, jest nad przyciskami",
      ivt_text: "Szukam pracy w GroszykWork: przeglądasz oferty jak profile i dajesz ❤️. Wejdź z mojego linku, oboje dostaniemy ⚡ Priorytet na 7 dni",
      shr_h: "Zgłoszenie wysłane!", shr_p: "Pokazać Twój profil pracodawcy? Szybciej dostaniesz odpowiedź. Pracodawca dostanie profil (imię, wiek, zdjęcie, języki, \"O sobie\", ocenę) i CV, jeśli je masz. Telefon i nick zobaczy, gdy zechce się z Tobą skontaktować. Zgoda obejmie też kolejne ❤️, wyłączysz ją w profilu.",
      shr_yes: "👔 Tak, pokaż", shr_no: "Nie, dziękuję", shr_ok: "✅ Pracodawca widzi już Twój profil", shr_wait: "✅ Zapisane! Przekażemy profil pracodawcy", shr_b: "Pokazuj pracodawcom", shr_s: "Po ❤️ profil od razu trafia do pracodawcy",
      tel_h: "Dodaj numer: szybciej Cię wezmą", tel_p: "Wtedy firma będzie mogła do Ciebie zadzwonić i szybciej Cię weźmie. Jeden przycisk: numer wpisze się sam. Firma zobaczy go, gdy zajmie się Twoim profilem.", tel_no: "Później", tel_po: "Wtedy będziemy mogli do Ciebie zadzwonić i szybciej znajdziesz pracę. Jeden przycisk: numer wpisze się sam.",
      ivta_h: "Zgłoszenie wysłane!", ivta_p: "Wkrótce się z Tobą skontaktujemy. Chcesz, żeby Twoje zgłoszenia oglądano wcześniej niż inne? Zaproś znajomych: oboje dostaniecie ⚡ Priorytet na 7 dni", ivta_no: "Przeglądaj dalej",
      rw_fr_h: "Prezent jest Twój!", rw_fr_p: "⚡ Priorytet włączony na 7 dni: Twoje zgłoszenia oglądamy wcześniej niż inne. Osoba, która Cię zaprosiła, dostała tyle samo",
      rw_in_h: "Znajomy już jest z nami!", rw_in_p: "⚡ Priorytet działa jeszcze {t}. To dobry moment na ❤️", rw_3_h: "Masz odznakę 🔥 \"Swój\"!", rw_3_p: "Jest już w Twoim profilu, na zawsze. ⚡ Priorytet działa jeszcze {t}",
      rw_5_h: "Masz tytuł 👑 \"Legenda\"!", rw_5_p: "Korona i złota ramka są już w Twoim profilu, na zawsze. ⚡ Priorytet działa jeszcze {t}", rw_ok: "🔥 Przeglądaj oferty",
      prio_h: "Masz priorytet", prio_p: "Twoje zgłoszenia oglądamy teraz wcześniej niż inne", prio_left: "zostało", prio_dh: "{d} dni {h} godz.", prio_hm: "{h} godz. {m} min",
      hid_h: "Profil jest sprawdzany", hid_ok: "Sprawdzamy. Wszystkie Twoje ❤️ są zapisane, nic nie musisz robić.", hid_st: "Sprawdzamy profil",
      fix_h: "Zaktualizuj, proszę, profil", fix_b: "✏️ Popraw", fix_ok: "Dziękujemy! Przekazane do sprawdzenia 🙌", liked_hid: "❤️ Zapisane! Wyślemy, gdy tylko sprawdzimy profil",
      fx_photo: "Zmień, proszę, zdjęcie: nie spełnia wymagań.", fx_about: "Napisz kilka słów w polu \"O sobie\": doświadczenie, kiedy możesz pracować.", fx_phone: "Dodaj numer telefonu, żebyśmy mogli szybko zadzwonić.",
      fx_name: "Sprawdź imię i wiek: muszą być prawdziwe.", fx_any: "Sprawdź, czy wszystko się zgadza: zdjęcie, imię, wiek, \"O sobie\".",
      ban_h: "Dostęp zablokowany", ban_t: "Do {d} oferty są niedostępne.", ban_f: "Oferty nie są już dostępne.", ban_r: "Powód: {r}", ban_x: "Zamknij",
      bn_spam: "spam", bn_rude: "obraźliwe wiadomości", bn_fake: "nieprawdziwy profil",
      b_prio: "⚡ Priorytet", b_3: "🔥 Swój", b_5: "👑 Legenda", e_not_registered: "Najpierw wypełnij profil",
    },
    en: {
      loading: "Loading...", intro_wait: "Finding you a job", load_job: "Loading the job...", nogram_h: "Open via Telegram", nogram_p: "This is the mini app of @GroszykWorkBot. Open the bot and tap \"Open\".", nogram_b: "Go to the bot",
      err_h: "Couldn't load", retry: "Try again",
      hero_h: "Find a job in Poland", hero_p: "Swipe jobs like profiles. Like one? Tap ❤ and we'll get in touch.",
      s1b: "Profile in 1-2 minutes", s1s: "Name, age, city, a photo and a few words about you",
      s2b: "Swipe through jobs", s2s: "Right: I want it, left: next. Got a question? Ask right away",
      s3b: "We'll get in touch", s3s: "Your profile is only seen when you like a job",
      start: "I agree, let's start", consent: "By tapping, you agree to the processing of your data. You can turn your profile off in settings.",
      form_h: "Your profile", form_sub: "One page, then you can swipe jobs", edit_h: "Edit profile", edit_sub: "Change what you need and save",
      photo_b: "Photo with your face", photo_s: "From gallery or camera. Only the employer sees it", photo_ch: "Tap to change the photo",
      name: "Name", age: "Age", langs_l: "Languages you speak", cats_l: "What job are you looking for", city_l: "City", city_other: "Other ✍️", city_ph: "Type your city",
      phone_l: "Phone", phone_share: "📱 Share phone number", phone_tg: "✓ from Telegram", phone_hint: "Optional, but we'll reach you faster", phone_rm: "Remove",
      phone_saved: "📱 Number saved", phone_wait: "Number sent to the bot, it'll appear in a moment", phone_old: "Update Telegram to share your number",
      save_first: "Save and start swiping", save: "Save", saving: "Saving...", saved: "✅ Profile saved",
      e_bad_name: "Enter your name: 2 to 40 letters", e_too_young: "Sorry, you need to be at least 16", e_bad_age: "Enter your age as a number, 16 to 80",
      e_need_levels: "Pick a level for each language", e_bad_other_lang: "Write which language it is (2 to 30 letters)",
      langs_hint: "Pick your languages and the level of each: employers look at this first", lv_of: "{l}: level", lv_other: "Other language, which one?", lv_other_ph: "E.g. German",
      lv_legend: "A1-A2: a few phrases · B1-B2: I can talk at work · C1-C2: fluent, like a native", lv_add: "🗣 Add language levels",
      lvq_h: "🗣 Add your language levels", lvq_p: "Employers look at this first: with levels you get hired faster", lvq_save: "Save", lvq_later: "Later", lvq_ok: "✅ Language levels saved",
      p_from: "Polish {l}+", en_from: "English {l}+",
      e_bad_languages: "Pick at least one language", e_bad_categories: "Pick at least one job", e_bad_city: "Enter your city", e_need_photo: "Add a photo with your face",
      e_need_consent: "Consent to data processing is required", e_photo_big: "The photo is too big, pick another", e_photo_type: "That doesn't look like a photo, pick another",
      e_photo_bad: "That doesn't look like a photo, pick another", e_photo_read: "Couldn't open the photo, pick another",
      e_net: "No connection: try again", e_auth: "Session expired: close the app and open it again", e_server: "Something went wrong, try again",
      tab_jobs: "Jobs", tab_profile: "Profile",
      f_all: "🌍 All jobs", f_city: "📍 My city", f_title: "What to show", f_cat: "Or one category (all cities)",
      rep: "🔁 Again", rep_bar: "🔁 No new jobs: these you skipped",
      nnq_h: "You've seen all the new jobs 🙌", nnq_p: "Want Groszyk to message you when new jobs appear in {city}? Meanwhile, you can look through the ones you skipped.", nnq_yes: "🔔 Yes, notify me", nnq_no: "Not now", nnq_s: "You can turn it off anytime in Profile", more: "ℹ️ Details", st_yes: "WANT", st_no: "NEXT",
      liked: "❤️ Great! We'll get in touch soon", repeats: "No new jobs for now, showing skipped ones again",
      empty_h: "That's all the jobs for now 🙌", empty_p: "Groszyk is already looking for new ones, once they appear, you'll find them here. Check back a bit later!", empty_f: "{f}: that's all for now, showing all jobs",
      paused_h: "Profile is off", paused_p: "While it's off, you get no jobs or messages", paused_on: "▶️ Turn profile on",
      d_desc: "About the job", d_todo: "What you'll do", d_offer: "What they offer", d_req: "Requirements", ask: "💬 Ask a question",
      c_uop: "Employment contract (UoP)", c_zlecenie: "Umowa zlecenie", c_b2b: "B2B", c_none: "No contract",
      p_none: "No Polish needed", h_yes: "🏠 Housing provided", h_no: "No housing",
      q_h: "Question about the job", q_for: "About \"{t}\". The answer will come to your chat with the bot",
      q1: "Is housing provided?", q2: "When can I start?", q3: "Is Polish required?", q4: "How do they pay?",
      q_ph: "Type your question...", q_send: "Send", q_sent: "💬 Sent! The answer will come to your chat with the bot", q_empty: "Type a question 🙂",
      e_bad_question: "A question is 2 to 500 characters", e_too_many_open: "You already have 5 unanswered questions, wait for an answer",
      e_too_many_today: "That's enough questions for today, try tomorrow", e_bad_vacancy: "This job is no longer available",
      pr_active: "Profile active", pr_paused: "Profile off", pr_langs: "Languages", pr_cats: "Looking for", pr_phone: "Phone", pr_settings: "Settings",
      bc_b: "Messages", bc_s: "News and urgent jobs", on_b: "Profile on", on_s: "Turn it off: no jobs or messages", lang_b: "Language", edit: "Edit profile",
      about_l: "About me", about_hint: "2-3 things about you: experience, skills, when you can work. It's the first thing an employer reads", about_ph: "E.g.: I have a driving licence, warehouse experience, I learn fast", e_bad_about: "Too long: up to 300 characters", e_need_about: "Write a few words about yourself, at least 20 characters",
      dr_back: "📝 We kept everything you filled in. You can carry on.", dr_reset: "🧹 Start over", dr_reset_q: "Delete everything you filled in?", dr_undo: "↩️ Undo changes", dr_undo_q: "Undo your changes and go back to the saved profile?", dr_nophoto: "The photo or file wasn't kept, please add it again",
      cv_l: "CV", cv_opt: "(if you have one)", cv_add: "📎 Add a CV", cv_hint: "PDF, Word or a photo, up to 4 MB. The employer gets it together with your profile after your ❤", cv_rm: "Remove", cv_ch: "Replace", cv_ok: "📎 CV added", cv_off: "CV removed", cv_wait: "Sending the CV...", cv_later: "Will be saved with your profile", cv_fail: "Your profile is saved, but the CV isn't. {e}. Add it again in Profile",
      e_cv_big: "The CV is too big, up to 4 MB", e_cv_type: "PDF, Word (.doc, .docx) or a photo will do", e_cv_bad: "Couldn't open the file, choose another one", e_too_big: "The file is too big, choose a smaller one", e_not_registered: "Fill in your profile first",
      pr_about: "About me", about_add: "✍️ Add",
      sex_l: "Gender", sex_f: "👩 Female", sex_m: "👨 Male", sex_x: "Prefer not to say", sex_hint: "Some companies look only for women or only for men. We'll show you what fits you", e_bad_sex: "Choose one option",
      sxq_h: "One quick question", sxq_f: "👩 I'm a woman", sxq_m: "👨 I'm a man", sxq_ok: "✅ Done! Showing jobs for you",
      v_18: "18+", v_f: "👩 Looking for women", v_m: "👨 Looking for men", o18_h: "All jobs are 18+ for now", o18_p: "We'll message you as soon as there's a job for 16-year-olds", o18_btn: "🔔 Message me when there is", o18_on: "🔔 Deal! We'll message you when there's a job for you",
      pv_btn: "👁 How employers see me", pv_h: "This is how employers see you", pv_sub: "Employers get this profile when you tap ❤ on their job",
      pv_age: "{n} y.o.", pv_langs: "Languages", pv_cats: "Looking for", pv_city: "City", pv_phone: "Phone", pv_nophone: "not given", pv_nonick: "no @username", pv_close: "Close",
      nn_btn: "🔔 Notify me about new jobs", nn_on: "🔔 We'll message you when new jobs appear in {city}", nn_done: "✅ Done! We'll message you when new jobs appear in {city}",
      nn_b: "New jobs in my city", nn_s: "A message when new jobs appear in {city}", nn_offd: "🔕 Turned off: we won't message you about new jobs. Changed your mind? Use the switch below", nn_was_off: "🔕 These messages are already off",
      tab_my: "Applied", my_h: "My applications", my_sub: "Jobs you liked and what's happening with them", my_empty_h: "Nothing here yet", my_empty_p: "Tap ❤ on a job, it will appear here", my_go: "Browse jobs",
      s_waiting: "⏳ Under review", s_contacted: "📞 We've contacted you", s_rejected: "❌ Didn't work out this time", s_self: "🙅 You declined this job", s_invited: "💌 You're invited again", s_firm: "📞 The employer took your contact, expect a call", s_meet: "📅 You're invited to an interview", s_hired: "🎉 You're hired", s_closed: "🔒 This job is already closed",
      r_polish: "Polish is required", r_experience: "experience is required", r_filled: "the position has already been filled", r_schedule: "the schedule or age doesn't fit",
      relike: "🔁 Apply again", relike_hint: "Update your profile (photo, \"About me\", languages) and you can apply again", relike_used: "Second try already used", relike_done: "🔁 Done! We'll consider you again",
      e_profile_unchanged: "First update your profile: photo, \"About me\", languages or jobs", e_relike_used: "Second try already used", e_not_rejected: "This application is still under review", e_paused: "First turn your profile on",
      my_admin: "❤️ My applications",
      ivt_card_h: "Bring a friend: get noticed sooner", ivt_card_p: "7 days of ⚡ Priority for you and your friend: your applications are seen before others", ivt_btn: "🎁 Invite a friend",
      ivt_card2_h: "Want more? +7 days per friend", ivt_have: "Friends invited: {n}", ivt_again: "🎁 Invite another",
      ivt_h: "Bring your people 🤝", ivt_sub: "Job hunting is more fun together. And you both get noticed sooner",
      ivt_l1: "1 friend", ivt_l1s: "7 days of ⚡ Priority for both of you. Plus 7 more for each next one", ivt_l3: "3 friends", ivt_l3s: "\"Regular\" badge in your profile for good", ivt_l5: "5 friends", ivt_l5s: "\"Legend\": a crown and a gold profile frame for good",
      ivt_more: "Cash for friends", ivt_more_s: "Company offers and terms", ivt_rules: "Terms",
      of_taxi: "Friend becomes a taxi driver? 100 zł for each of you", of_taxi_s: "After they work 2 weeks and the company confirms it",
      ivt_r1: "Your friend has to be new here, fill in a profile and swipe through plenty of jobs. Then ⚡ turns on for you both", ivt_r2: "Priority days add up, 28 days ahead at most", ivt_pend: "⏳ Joined, still swiping: {n}",
      ivt_send: "✈️ Send to a friend", ivt_copy: "🔗 Copy link", ivt_copied: "🔗 Copied! Paste it in a chat with your friend", ivt_copy_no: "Copy the link by hand, it's above the buttons",
      ivt_text: "I'm job hunting on GroszykWork: you swipe jobs like profiles and tap ❤️. Join with my link and we both get 7 days of ⚡ Priority",
      shr_h: "Application sent!", shr_p: "Show your profile to the employer? You'll get an answer faster. They'll get your profile (name, age, photo, languages, \"About me\", rating) and your CV, if you have one. They'll see your phone and nick once they want to contact you. This also covers your next ❤️; turn it off in your profile.",
      shr_yes: "👔 Yes, show it", shr_no: "No, thanks", shr_ok: "✅ The employer can already see your profile", shr_wait: "✅ Saved! We'll pass your profile to the employer", shr_b: "Show to employers", shr_s: "After ❤️ your profile goes straight to the employer",
      tel_h: "Add your number: get hired faster", tel_p: "Then the employer can call you, and you'll get hired faster. One tap: the number fills in by itself. They'll see it once they take your profile on.", tel_no: "Later", tel_po: "Then we can call you, and you'll find a job faster. One tap: the number fills in by itself.",
      ivta_h: "Application sent!", ivta_p: "We'll get in touch soon. Want your applications seen before others? Invite a friend: you both get 7 days of ⚡ Priority", ivta_no: "Keep swiping",
      rw_fr_h: "The gift is yours!", rw_fr_p: "⚡ Priority is on for 7 days: your applications are seen before others. Your friend got the same",
      rw_in_h: "Your friend has joined!", rw_in_p: "⚡ Priority lasts another {t}. Great time to tap ❤️", rw_3_h: "You're a 🔥 \"Regular\" now!", rw_3_p: "The badge is in your profile for good. ⚡ Priority lasts another {t}",
      rw_5_h: "You're a 👑 \"Legend\"!", rw_5_p: "The crown and gold frame are in your profile for good. ⚡ Priority lasts another {t}", rw_ok: "🔥 Browse jobs",
      prio_h: "You have priority", prio_p: "Your applications are now seen before others", prio_left: "left", prio_dh: "{d}d {h}h", prio_hm: "{h}h {m}m",
      hid_h: "Profile under review", hid_ok: "We're checking it. All your ❤️ are saved, nothing for you to do.", hid_st: "Under review",
      fix_h: "Please update your profile", fix_b: "✏️ Fix it", fix_ok: "Thanks! Sent for review 🙌", liked_hid: "❤️ Saved! We'll send it once your profile is checked",
      fx_photo: "Please change your photo: it doesn't meet the requirements.", fx_about: "Add a few words in \"About me\": experience, when you can work.", fx_phone: "Add your phone number so we can call you quickly.",
      fx_name: "Check your name and age: they must be real.", fx_any: "Check that everything is right: photo, name, age, \"About me\".",
      ban_h: "Access closed", ban_t: "Jobs are unavailable until {d}.", ban_f: "Jobs are no longer available.", ban_r: "Reason: {r}", ban_x: "Close",
      bn_spam: "spam", bn_rude: "abusive messages", bn_fake: "fake profile",
      b_prio: "⚡ Priority", b_3: "🔥 Regular", b_5: "👑 Legend", e_not_registered: "Fill in your profile first",
    },
    ru: {
      loading: "Загрузка...", intro_wait: "Ищем для тебя работу", load_job: "Загружаем вакансию...", nogram_h: "Открой через Telegram", nogram_p: "Это мини-приложение бота @GroszykWorkBot. Открой бота и нажми \"Открыть\".", nogram_b: "Перейти к боту",
      err_h: "Не удалось загрузить", retry: "Попробовать ещё",
      hero_h: "Найди работу в Польше", hero_p: "Листай вакансии, как анкеты. Понравилась? Жми ❤, и мы с тобой свяжемся.",
      s1b: "Анкета за 1-2 минуты", s1s: "Имя, возраст, город, фото и пару слов о себе",
      s2b: "Листай вакансии", s2s: "Вправо: хочу, влево: дальше. Есть вопрос? Пиши сразу",
      s3b: "Мы свяжемся", s3s: "Твою анкету увидят, только когда ты лайкнешь вакансию",
      start: "Соглашаюсь, начать", consent: "Нажимая, ты соглашаешься на обработку данных. Анкету можно выключить в настройках.",
      form_h: "Твоя анкета", form_sub: "Одна страница, и можно листать вакансии", edit_h: "Редактировать анкету", edit_sub: "Измени, что нужно, и сохрани",
      photo_b: "Фото с лицом", photo_s: "Из галереи или камеры. Видит только работодатель", photo_ch: "Нажми, чтобы сменить фото",
      name: "Имя", age: "Возраст", langs_l: "На каких языках говоришь", cats_l: "Какую работу ищешь", city_l: "Город", city_other: "Другой ✍️", city_ph: "Напиши свой город",
      phone_l: "Телефон", phone_share: "📱 Поделиться номером", phone_tg: "✓ из Telegram", phone_hint: "Необязательно, но так с тобой свяжутся быстрее", phone_rm: "Убрать",
      phone_saved: "📱 Номер сохранён", phone_wait: "Номер отправлен боту, сейчас появится", phone_old: "Обнови Telegram, чтобы поделиться номером",
      save_first: "Сохранить и листать", save: "Сохранить", saving: "Сохраняю...", saved: "✅ Анкета сохранена",
      e_bad_name: "Напиши имя: от 2 до 40 букв", e_too_young: "Извини, работать можно с 16 лет", e_bad_age: "Укажи возраст числом, от 16 до 80",
      e_need_levels: "Выбери уровень для каждого языка", e_bad_other_lang: "Напиши, какой это язык (от 2 до 30 букв)",
      langs_hint: "Выбери языки и уровень каждого: фирмы смотрят на это в первую очередь", lv_of: "{l}: уровень", lv_other: "Другой язык, какой?", lv_other_ph: "Напр.: Немецкий",
      lv_legend: "A1-A2: пару фраз · B1-B2: говорю на работе · C1-C2: свободно, как родной", lv_add: "🗣 Добавить уровень языков",
      lvq_h: "🗣 Добавь уровень языков", lvq_p: "Фирмы смотрят на это в первую очередь: с уровнем тебя возьмут быстрее", lvq_save: "Сохранить", lvq_later: "Позже", lvq_ok: "✅ Уровень языков сохранён",
      p_from: "Польский от {l}", en_from: "Английский от {l}",
      e_bad_languages: "Выбери хотя бы один язык", e_bad_categories: "Выбери хотя бы одну работу", e_bad_city: "Укажи город", e_need_photo: "Добавь фото с лицом",
      e_need_consent: "Нужно согласие на обработку данных", e_photo_big: "Фото слишком большое, выбери другое", e_photo_type: "Это не похоже на фото, выбери другое",
      e_photo_bad: "Это не похоже на фото, выбери другое", e_photo_read: "Не удалось открыть фото, выбери другое",
      e_net: "Нет связи: попробуй ещё раз", e_auth: "Сессия устарела: закрой приложение и открой снова", e_server: "Что-то пошло не так, попробуй ещё раз",
      tab_jobs: "Вакансии", tab_profile: "Профиль",
      f_all: "🌍 Все вакансии", f_city: "📍 Мой город", f_title: "Что показывать", f_cat: "Или одна категория (по всем городам)",
      rep: "🔁 Ещё раз", rep_bar: "🔁 Новых нет: это пропущенные раньше",
      nnq_h: "Новые вакансии пока закончились 🙌", nnq_p: "Хочешь, Грошик напишет тебе, как только в городе {city} появятся новые? А пока можно ещё раз глянуть пропущенные.", nnq_yes: "🔔 Да, сообщить", nnq_no: "Не сейчас", nnq_s: "Выключить можно в любой момент в Профиле", more: "ℹ️ Подробнее", st_yes: "ХОЧУ", st_no: "ДАЛЬШЕ",
      liked: "❤️ Круто! Мы скоро с тобой свяжемся", repeats: "Новых вакансий пока нет, показываю пропущенные ещё раз",
      empty_h: "Пока это все вакансии 🙌", empty_p: "Грошик уже ищет новые, как только появятся, они будут здесь. Загляни чуть позже!", empty_f: "{f}: здесь пока всё, показываю все вакансии",
      paused_h: "Анкета выключена", paused_p: "Пока она выключена, вакансии и рассылки не приходят", paused_on: "▶️ Включить анкету",
      d_desc: "О работе", d_todo: "Что делать", d_offer: "Что предлагают", d_req: "Требования", ask: "💬 Задать вопрос",
      c_uop: "Umowa o pracę", c_zlecenie: "Umowa zlecenie", c_b2b: "B2B", c_none: "Без договора",
      p_none: "Польский не нужен", h_yes: "🏠 Есть жильё", h_no: "Без жилья",
      q_h: "Вопрос о вакансии", q_for: "Про \"{t}\". Ответ придёт тебе в чат с ботом",
      q1: "Есть ли жильё?", q2: "Когда можно начать?", q3: "Нужен ли польский?", q4: "Как платят?",
      q_ph: "Напиши свой вопрос...", q_send: "Отправить", q_sent: "💬 Отправлено! Ответ придёт в чат с ботом", q_empty: "Напиши вопрос 🙂",
      e_bad_question: "Вопрос: от 2 до 500 символов", e_too_many_open: "У тебя уже 5 вопросов без ответа, дождись ответа",
      e_too_many_today: "На сегодня хватит вопросов, попробуй завтра", e_bad_vacancy: "Этой вакансии уже нет",
      pr_active: "Анкета активна", pr_paused: "Анкета выключена", pr_langs: "Языки", pr_cats: "Ищу", pr_phone: "Телефон", pr_settings: "Настройки",
      bc_b: "Рассылки", bc_s: "Новости и срочные вакансии", on_b: "Анкета включена", on_s: "Выключишь: вакансии и рассылки не приходят", lang_b: "Язык", edit: "Редактировать анкету",
      about_l: "О себе", about_hint: "2-3 вещи о тебе: опыт, что умеешь, когда можешь работать. Это первое, что читает работодатель", about_ph: "Например: есть водительские права, есть опыт на складе, быстро учусь", e_bad_about: "Слишком длинно: до 300 знаков", e_need_about: "Напиши пару слов о себе, хотя бы 20 знаков",
      dr_back: "📝 Вернули всё, что было заполнено. Можно продолжать.", dr_reset: "🧹 Начать сначала", dr_reset_q: "Стереть всё, что было заполнено?", dr_undo: "↩️ Сбросить изменения", dr_undo_q: "Сбросить изменения и вернуть анкету, как была?", dr_nophoto: "Фото или файл не сохранились, добавь их ещё раз",
      cv_l: "CV", cv_opt: "(если есть)", cv_add: "📎 Добавить CV", cv_hint: "PDF, Word или фото, до 4 МБ. Работодатель получит его вместе с анкетой после твоего ❤", cv_rm: "Убрать", cv_ch: "Заменить", cv_ok: "📎 CV добавлено", cv_off: "CV убрано", cv_wait: "Отправляю CV...", cv_later: "Сохранится вместе с анкетой", cv_fail: "Анкета сохранена, а CV нет. {e}. Добавь его ещё раз в Профиле",
      e_cv_big: "CV слишком большое, до 4 МБ", e_cv_type: "Подойдёт PDF, Word (.doc, .docx) или фото", e_cv_bad: "Не удалось открыть файл, выбери другой", e_too_big: "Файл слишком большой, выбери поменьше", e_not_registered: "Сначала заполни анкету",
      pr_about: "О себе", about_add: "✍️ Добавить",
      sex_l: "Пол", sex_f: "👩 Женский", sex_m: "👨 Мужской", sex_x: "Не указывать", sex_hint: "Некоторые фирмы ищут только девушек или только парней. Покажем то, что тебе подходит", e_bad_sex: "Выбери один вариант",
      sxq_h: "Один короткий вопрос", sxq_f: "👩 Я девушка", sxq_m: "👨 Я парень", sxq_ok: "✅ Готово! Показываем работу для тебя",
      v_18: "18+", v_f: "👩 Ищут девушек", v_m: "👨 Ищут парней", o18_h: "Пока вся работа с 18 лет", o18_p: "Как только появится работа, куда берут с 16, мы тебе напишем", o18_btn: "🔔 Напишите, когда появится", o18_on: "🔔 Договорились! Напишем, как только появится работа для тебя",
      pv_btn: "👁 Как меня видит работодатель", pv_h: "Так тебя видит работодатель", pv_sub: "Эту анкету получает работодатель, когда ты нажимаешь ❤ на его вакансии",
      pv_age: "{n}", pv_langs: "Языки", pv_cats: "Ищет", pv_city: "Город", pv_phone: "Телефон", pv_nophone: "не указан", pv_nonick: "без @ника", pv_close: "Закрыть",
      nn_btn: "🔔 Сообщить, когда появятся новые", nn_on: "🔔 Напишем, как только в городе {city} появятся новые вакансии", nn_done: "✅ Готово! Напишем, как только в городе {city} появятся новые вакансии",
      nn_b: "Новые вакансии в моём городе", nn_s: "Сообщение, когда в городе {city} появятся новые", nn_offd: "🔕 Выключено: о новых вакансиях больше писать не будем. Передумаешь: включи переключатель ниже", nn_was_off: "🔕 Эти сообщения уже выключены",
      tab_my: "Отклики", my_h: "Мои отклики", my_sub: "Вакансии, которые тебе понравились, и что с ними сейчас", my_empty_h: "Здесь пока пусто", my_empty_p: "Нажми ❤ на вакансии, и она появится здесь", my_go: "Листать вакансии",
      s_waiting: "⏳ Рассматриваем", s_contacted: "📞 Мы с тобой связались", s_rejected: "❌ В этот раз не подошло", s_self: "🙅 Ты отказал{ся|ась|ся(ась)} от этой работы", s_invited: "💌 Тебя приглашают снова", s_firm: "📞 Фирма взяла твой контакт, жди звонка", s_meet: "📅 Тебя пригласили на собеседование", s_hired: "🎉 Тебя берут на работу", s_closed: "🔒 Вакансия уже закрыта",
      r_polish: "нужен польский язык", r_experience: "нужен опыт", r_filled: "на эту вакансию уже нашли человека", r_schedule: "не подошёл график или возраст",
      relike: "🔁 Откликнуться ещё раз", relike_hint: "Обнови анкету (фото, \"О себе\", языки), и сможешь откликнуться ещё раз", relike_used: "Вторая попытка уже использована", relike_done: "🔁 Готово! Мы снова рассмотрим тебя на эту вакансию",
      e_profile_unchanged: "Сначала обнови анкету: фото, \"О себе\", языки или работу", e_relike_used: "Вторая попытка уже использована", e_not_rejected: "Этот отклик ещё рассматривают", e_paused: "Сначала включи анкету в профиле",
      my_admin: "❤️ Мои отклики",
      ivt_card_h: "Приведи друга: обоих заметят раньше", ivt_card_p: "⚡ Приоритет на 7 дней тебе и другу: ваши отклики смотрят раньше других", ivt_btn: "🎁 Пригласить друга",
      ivt_card2_h: "Хочешь дольше? +7 дней за друга", ivt_have: "Приглашено: {n}", ivt_again: "🎁 Пригласить ещё",
      ivt_h: "Зови своих 🤝", ivt_sub: "Вместе искать работу веселее. И заметят вас раньше",
      ivt_l1: "1 друг", ivt_l1s: "⚡ Приоритет на 7 дней вам обоим. И ещё +7 за каждого следующего", ivt_l3: "3 друга", ivt_l3s: "Значок \"Свой\" в анкете навсегда", ivt_l5: "5 друзей", ivt_l5s: "\"Легенда\": корона и золотая рамка анкеты навсегда",
      ivt_more: "Деньги за друзей", ivt_more_s: "Акции от фирм и условия", ivt_rules: "Условия",
      of_taxi: "Друг пойдёт водителем такси? По 100 zł вам обоим", of_taxi_s: "После 2 недель его работы, когда фирма их подтвердит",
      ivt_r1: "Друг должен быть здесь впервые, заполнить анкету и хорошо полистать вакансии. Тогда ⚡ включится вам обоим", ivt_r2: "Дни приоритета складываются, максимум: 28 дней вперёд", ivt_pend: "⏳ Уже здесь, ещё листают: {n}",
      ivt_send: "✈️ Отправить другу", ivt_copy: "🔗 Скопировать ссылку", ivt_copied: "🔗 Скопировано! Вставь в чат с другом", ivt_copy_no: "Скопируй ссылку вручную, она над кнопками",
      ivt_text: "Ищу работу в GroszykWork: листаешь вакансии, как анкеты, и ставишь ❤️. Заходи по моей ссылке, нам обоим дадут ⚡ Приоритет на 7 дней",
      shr_h: "Отклик улетел!", shr_p: "Показать твою анкету работодателю? Тогда тебе ответят быстрее. Работодатель получит анкету (имя, возраст, фото, языки, \"О себе\", рейтинг) и CV, если оно есть. Телефон и ник увидит, когда захочет с тобой связаться. Разрешение действует и для следующих ❤️, выключить можно в профиле.",
      shr_yes: "👔 Да, показать", shr_no: "Нет, спасибо", shr_ok: "✅ Работодатель уже видит твою анкету", shr_wait: "✅ Записали! Передадим анкету работодателю", shr_b: "Показывать работодателям", shr_s: "После ❤️ анкета сразу идёт работодателю",
      tel_h: "Добавь номер: возьмут быстрее", tel_p: "Так фирма сможет тебе позвонить, и возьмут быстрее. Одна кнопка: номер подставится сам. Фирма увидит его, когда возьмёт анкету в работу.", tel_no: "Позже", tel_po: "Так мы сможем тебе позвонить, и работу найдёшь быстрее. Одна кнопка: номер подставится сам.",
      ivta_h: "Отклик улетел!", ivta_p: "Мы скоро с тобой свяжемся. Хочешь, чтобы твои отклики смотрели раньше других? Позови друга: вам обоим ⚡ Приоритет на 7 дней", ivta_no: "Листать дальше",
      rw_fr_h: "Подарок твой!", rw_fr_p: "⚡ Приоритет включён на 7 дней: твои отклики смотрят раньше других. Твой друг получил столько же",
      rw_in_h: "Друг уже с нами!", rw_in_p: "⚡ Приоритет действует ещё {t}. Самое время поставить ❤️", rw_3_h: "Теперь ты 🔥 \"Свой\"!", rw_3_p: "Значок уже в твоей анкете, и он навсегда. ⚡ Приоритет действует ещё {t}",
      rw_5_h: "Ты теперь 👑 \"Легенда\"!", rw_5_p: "Корона и золотая рамка уже в твоей анкете, навсегда. ⚡ Приоритет действует ещё {t}", rw_ok: "🔥 Листать вакансии",
      prio_h: "Ты в приоритете", prio_p: "Твои отклики сейчас смотрят раньше других", prio_left: "осталось", prio_dh: "{d} дн {h} ч", prio_hm: "{h} ч {m} мин",
      hid_h: "Анкета на проверке", hid_ok: "Проверяем. Все твои ❤️ сохранены, делать ничего не нужно.", hid_st: "На проверке",
      fix_h: "Обнови, пожалуйста, анкету", fix_b: "✏️ Исправить", fix_ok: "Спасибо! Передали на проверку 🙌", liked_hid: "❤️ Сохранено! Отправим, как только проверим анкету",
      fx_photo: "Поменяй, пожалуйста, фото: оно не соответствует требованиям.", fx_about: "Допиши пару слов \"О себе\": опыт, когда можешь работать.", fx_phone: "Добавь номер телефона, чтобы мы могли быстро тебе позвонить.",
      fx_name: "Проверь имя и возраст: они должны быть настоящими.", fx_any: "Проверь, всё ли правильно: фото, имя, возраст, \"О себе\".",
      ban_h: "Доступ закрыт", ban_t: "До {d} вакансии недоступны.", ban_f: "Вакансии больше недоступны.", ban_r: "Причина: {r}", ban_x: "Закрыть",
      bn_spam: "спам", bn_rude: "грубое общение", bn_fake: "ненастоящая анкета",
      b_prio: "⚡ Приоритет", b_3: "🔥 Свой", b_5: "👑 Легенда", e_not_registered: "Сначала заполни анкету",
    },
  };

  let L = "uk";
  const S = {
    cand: null, isAdmin: false, admin: null, tgName: "", tab: null, card: null, status: "loading", err: null, busy: false, jobsStale: true, form: null, consent: false, askFor: null,
    vform: null, vacs: null, resps: null, respF: "new", qs: null, qF: "open", ph: null, phF: "new", phSel: null, // адмінка
  };
  // Яку сторінку відкрити одразу: ?p=… з кнопки в повідомленні бота (напр., «📋 Відгуки в застосунку»)
  const START_PAGE = (() => { try { return new URLSearchParams(location.search).get("p") || (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || ""; } catch { return ""; } })();
  // Кабінет фірми: застосунок відкрито з @GroszykBizBot (його кнопки ведуть на ?m=biz)
  const BIZ = (() => { try { return new URLSearchParams(location.search).get("m") === "biz"; } catch { return false; } })();
  const FL = () => (BIZ && L === "pl" ? "pl" : "uk"); // мова форми вакансії: адмін — українська, фірма — своя
  const PAGE_TAB = { invite: "profile", edit: "profile", "adm-vacancies": "adm-vac", "adm-responses": "adm-resp", "adm-questions": "adm-q", "adm-photos": "adm-ph", profile: "profile", my: "my", "nn-off": "profile" };
  let startUsed = false;

  // ───────────────────────── Дрібниці ─────────────────────────
  const $ = (s, r = document) => r.querySelector(s);
  const app = $("#app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function t(k, vars) {
    let s = T[L][k] ?? T.uk[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.split("{" + a + "}").join(b);
    return s;
  }
  const catLabel = (c) => CAT_LABEL[L][c] || c;
  const spokenLabel = (x) => SPOKEN_LABEL[L][x] || x;
  // Мова з рівнем: "🇵🇱 Польська (B1)"; "інша" — своєю назвою
  const langItem = (c, k, lab = spokenLabel) => { const n = k === "other" && c.other_lang ? c.other_lang : lab(k); const lv = (c.lang_levels || {})[k]; return lv ? `${n} (${lv})` : n; };
  const langsLine = (c, sep = ", ") => (c.languages || []).map((k) => esc(langItem(c, k))).join(sep);
  // Чи бракує рівня хоч одній мові (анкети до 2026-12-28)
  const lvNeed = (c) => !!c && !!c.registered && (c.languages || []).length > 0 &&
    ((c.languages || []).some((k) => !(c.lang_levels || {})[k]) || ((c.languages || []).includes("other") && !c.other_lang));
  const ver = (v) => { try { return !!(tg && tg.isVersionAtLeast && tg.isVersionAtLeast(v)); } catch { return false; } };
  function setLang(l) { L = T[l] ? l : "uk"; document.documentElement.lang = L; try { localStorage.setItem("gw_lang", L); } catch { /* приватний режим */ } }
  // Мова телефона чи Telegram: українська, польська й англійська — свої, усі інші — російська (так само на сервері й у боті)
  const langFrom = (code) => { const n = String(code || "uk").toLowerCase().slice(0, 2); return ["uk", "pl", "en"].includes(n) ? n : "ru"; };
  // Людина натиснула мову на першому екрані, але ще не зберегла анкету — пам'ятаємо її вибір
  const pickedLang = () => { try { const l = localStorage.getItem("gw_lang_pick"); return T[l] ? l : ""; } catch { return ""; } };
  const coinSvg = (cls) => `<svg class="${cls}"><use href="#coin"/></svg>`;
  // Коротке очікування (план 7б Г, «лише грошик»): грошик дихає, час від часу обертається
  const waitCoin = () => `<div class="wcoin"><div class="wglow"></div><div class="wbr"><div class="wsp"><svg><use href="#coin"/></svg></div></div></div>`;

  // Порожнє «Гортати»: грошик з лупою по черзі переглядає газету, сайт і оголошення (малюнки — у index.html)
  const searchAnim = () => `<div class="srst" aria-hidden="true">` +
    ["np", "web", "cl"].map((k, i) => `<div class="srdoc" style="--i:${i}"><div class="srsh"></div><svg viewBox="0 0 262 212"><use href="#d_${k}"/></svg>` +
      `<div class="srmag"><svg viewBox="0 0 262 212"><use href="#d_${k}"/></svg></div></div>`).join("") +
    `<div class="srunit"><svg viewBox="-40 -40 120 120" width="120" height="120"><g class="srcw"><g class="srbob"><g class="srshake"><svg x="16" y="16" width="60" height="60"><use href="#coin"/></svg></g></g></g><path d="M15.5 15.5L30 30" stroke="#1B2238" stroke-width="7" stroke-linecap="round"/><path d="M15.5 15.5L18.5 18.5" stroke="#E8A600" stroke-width="7.4"/><circle cx="31" cy="31" r="5.4" fill="#FFC21A" stroke="#B07A00" stroke-width="1.4"/><path d="M28 29.5q3-2.5 5.5 0" fill="none" stroke="#B07A00" stroke-width="1"/><circle r="22" fill="rgba(200,225,255,.16)"/><circle r="23.5" fill="none" stroke="#1B2238" stroke-width="4.5"/><circle r="21" fill="none" stroke="#E8A600" stroke-width="1.6"/><path d="M-14 -9a17 17 0 0 1 10-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/></svg></div></div>`;

  // ───────────────────────── Анімація відкриття ─────────────────────────
  // Сцена стоїть прямо в index.html (#intro) і починається одразу. Прибираємо її, коли і дані готові,
  // і грошик докотився до центру (кінець руху inHx, ~2,2 с) — або раніше, якщо людина торкнулась екрана.
  const intro = $("#intro");
  const REDUCED = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } })();
  let introOn = !!intro, introGoneOk;
  const introGone = new Promise((ok) => { introGoneOk = ok; });
  const introPlayed = new Promise((ok) => {
    if (!intro || REDUCED) { ok(); return; }
    intro.addEventListener("animationend", (e) => { if (e.animationName === "inHx") ok(); });
    try { // те саме іншим способом — на випадок, якщо подія не прийде
      const a = intro.getAnimations && intro.getAnimations({ subtree: true }).find((x) => x.animationName === "inHx");
      if (a && a.finished) a.finished.then(ok, ok);
    } catch { /* старий браузер — лишається подія й запасний вихід */ }
    intro.addEventListener("click", () => ok());
    setTimeout(ok, 3000); // запасний вихід, якщо анімації в телефоні вимкнені
  });
  function introHide() {
    if (!introOn) return;
    introOn = false;
    intro.classList.add("bye");
    setTimeout(() => { intro.remove(); introGoneOk(); }, 360);
  }
  if (intro) {
    // Мова підпису — з минулого разу або з мови Telegram (сервер ще не відповів)
    let il = "";
    try { il = localStorage.getItem("gw_lang") || ""; } catch { /* нічого */ }
    if (!T[il]) il = langFrom(tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code);
    const w = $("#inWait");
    if (w) w.textContent = T[il].intro_wait;
  }
  const avaInner = (url) => (url ? `<img src="${esc(url)}" alt="">` : `<span class="ph0">📷</span>`);
  const chip = (label, on, act, val) => `<button type="button" class="chip${on ? " on" : ""}" data-act="${act}" data-v="${esc(val)}">${esc(label)}</button>`;

  // ───────────────────────── Сервер ─────────────────────────
  class ApiError extends Error { constructor(code, data) { super(code); this.code = code; this.data = data || null; } }
  async function api(action, data = {}) {
    let res;
    try {
      res = await fetch(API, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ initData: tg.initData, action, ...data }),
      });
    } catch { throw new ApiError("net"); }
    let j = null;
    try { j = await res.json(); } catch { /* нижче */ }
    if (res.status === 401) throw new ApiError("auth");
    if (!j) throw new ApiError("server");
    if (j.error === "banned") { viewBanned(j); throw new ApiError("banned", j); }
    if (!j.ok) throw new ApiError(j.error || "server");
    return j;
  }
  // ───────────────────────── Чернетки ─────────────────────────
  // Telegram може закрити застосунок будь-коли (людина відкрила повідомлення), тому все вписане одразу лишається в її телефоні:
  // текст після кожної букви в localStorage (1-2 КБ), фото й CV в IndexedDB. На сервер нічого з цього не йде.
  // Форму надіслано або стерто: чернетки немає. Забута зникає сама через 30 днів. У ключі номер людини, бо телефон може бути один на двох.
  const DR = "gw_dr:", DR_MS = 30 * 864e5;
  const drId = (k) => { let id = 0; try { id = tg.initDataUnsafe.user.id; } catch { /* без номера */ } return DR + (id || 0) + ":" + k; };
  const drOk = (d) => !!d && !!d.v && Date.now() - d.at < DR_MS;
  function drGet(k) { try { const d = JSON.parse(localStorage.getItem(drId(k))); return drOk(d) ? d : null; } catch { return null; } }
  function drPut(k, d) { try { localStorage.setItem(drId(k), JSON.stringify({ ...d, at: Date.now() })); return true; } catch { return false; } }
  function drDrop(k) { try { localStorage.removeItem(drId(k)); } catch { /* приватний режим */ } drBox("readwrite", (st) => st.delete(drId(k))); }
  let drDb = null;
  // Один запит до сховища файлів. Не вийшло або зависло (буває в старих телефонах): null, а текст чернетки однаково цілий
  function drBox(mode, fn) {
    if (!drDb) {
      drDb = new Promise((ok, no) => {
        const r = indexedDB.open("gw_drafts", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("f");
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      });
      drDb.catch(() => { drDb = null; });
    }
    const job = drDb.then((db) => new Promise((ok, no) => {
      const tx = db.transaction("f", mode), q = fn(tx.objectStore("f"));
      tx.oncomplete = () => ok(q ? q.result : true);
      tx.onerror = tx.onabort = () => no(tx.error);
    }));
    return Promise.race([job, sleep(3000).then(() => null)]).catch(() => null);
  }
  // Файл лежить байтами, а не текстом data:..., це на чверть менше
  function drPack(url, more) {
    const i = url.indexOf(",");
    return { ...more, type: url.slice(5, i).split(";")[0], bytes: Uint8Array.from(atob(url.slice(i + 1)), (c) => c.charCodeAt(0)) };
  }
  const readUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(blob); });
  const drUnpack = (f) => readUrl(new Blob([f.bytes], { type: f.type }));
  const drSaveFiles = (k, list) => drBox("readwrite", (st) => st.put(list, drId(k)));
  const drFiles = (k) => drBox("readonly", (st) => st.get(drId(k)));
  // Під час відкриття: прибрати прострочене й файли, від яких уже немає чернетки
  function drClean() {
    try {
      for (const key of Object.keys(localStorage).filter((x) => x.startsWith(DR))) {
        let d = null;
        try { d = JSON.parse(localStorage.getItem(key)); } catch { /* зіпсована */ }
        if (!drOk(d)) localStorage.removeItem(key);
      }
    } catch { return; }
    drBox("readonly", (st) => st.getAllKeys()).then((ks) => {
      const dead = (ks || []).filter((x) => { try { return !localStorage.getItem(x); } catch { return false; } });
      if (dead.length) drBox("readwrite", (st) => { dead.forEach((x) => st.delete(x)); });
    });
  }
  const drHash = (x) => { const str = JSON.stringify(x); let h = 5381; for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const drBar = (txt, btn, act) => `<div class="drb"><span>${txt}</span><button type="button" class="mini ghost" data-act="${act}">${btn}</button></div>`;

  // ── Де людина зупинилась (для адмінки): лише назви полів, яких бракує, самі відповіді не надсилаємо ──
  let stLast = "", stTimer = 0;
  function sendStage(stage, miss, tried) {
    const key = JSON.stringify([stage, miss, !!tried]);
    if (key === stLast || !tg || !tg.initData) return;
    stLast = key;
    fetch(API, { method: "POST", keepalive: true, body: JSON.stringify({ initData: tg.initData, action: BIZ ? "biz_stage" : "stage", stage, miss, tried: tried ? true : undefined }) })
      .catch(() => { stLast = ""; }); // не дійшло — надішлемо з наступною зміною
  }
  function stageNow() {
    clearTimeout(stTimer);
    if (S.busy) return;
    if (!BIZ) { if (S.form && !S.form.edit && $("#iName")) sendStage("form", formMiss(formErrs())); return; }
    if (S.vform && !S.vform.id && $("#vTitle")) sendStage("vac", vMiss(vCheck(vDraft())));
    else if (!S.firm && $("#bName")) sendStage("reg", bMiss(bErrs(bVals())));
  }
  const stageSoon = () => { clearTimeout(stTimer); stTimer = setTimeout(stageNow, 1200); };
  for (const ev of ["input", "click"]) app.addEventListener(ev, stageSoon);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stageNow(); }); // згорнули чи закрили

  const errText = (e) => { const k = "e_" + ((e && e.code) || "server"); return T[L][k] ? t(k) : t("e_server"); };

  // ───────────────────────── Підказки, вібрація, «Назад» ─────────────────────────
  let toastTimer = 0, toastUntil = 0;
  function toast(msg, bad = false, ms = 0) {
    if (introOn) { introGone.then(() => toast(msg, bad, ms)); return; } // інакше підказка загубиться під анімацією
    const el = $("#toast");
    el.textContent = msg;
    el.classList.toggle("bad", bad);
    el.classList.add("show");
    clearTimeout(toastTimer);
    const d = ms || (bad ? 3200 : 2300);
    toastUntil = Date.now() + d;
    toastTimer = setTimeout(() => el.classList.remove("show"), d);
  }
  // Показати підказку після тієї, що зараз на екрані (щоб не перебити «❤️ Круто!»)
  const toastNext = (msg, ms) => setTimeout(() => toast(msg, false, ms), Math.max(0, toastUntil - Date.now()));
  const errToast = (e) => { if (e && e.code === "banned") return; toast(errText(e), true); haptic("err"); }; // бан має свій екран
  function haptic(kind) {
    try {
      if (!ver("6.1")) return;
      if (kind === "like") tg.HapticFeedback.notificationOccurred("success");
      else if (kind === "err") tg.HapticFeedback.notificationOccurred("error");
      else tg.HapticFeedback.impactOccurred("light");
    } catch { /* без вібрації */ }
  }
  const backs = []; // що робить кнопка «Назад» Telegram (останнє — зверху)
  function syncBack() { try { if (ver("6.1")) backs.length ? tg.BackButton.show() : tg.BackButton.hide(); } catch { /* старий Telegram */ } }
  function pushBack(fn) { backs.push(fn); syncBack(); }
  function popBack(fn) { const i = backs.lastIndexOf(fn); if (i >= 0) backs.splice(i, 1); syncBack(); }
  function onBack() { const fn = backs[backs.length - 1]; if (fn) fn(); }

  // Екран, шар (деталі вакансії) і шторка знизу
  let layerEl = null, zoomEl = null, layerAt = 0, layerOff = null; // layerOff: що зробити, коли шар закрили
  function screen(html, back) {
    stopPull();
    backs.length = 0;
    if (zoomEl) { zoomEl.remove(); zoomEl = null; }
    if (layerEl) { layerEl.remove(); layerEl = null; }
    layerOff = null;
    $("#sheet").classList.remove("open");
    $("#scrim").classList.remove("open");
    app.innerHTML = html;
    if (back) backs.push(back);
    syncBack();
  }
  function openLayer(html) {
    closeLayer();
    layerEl = document.createElement("div");
    layerEl.className = "layer";
    layerAt = Date.now();
    layerEl.innerHTML = html;
    document.body.appendChild(layerEl);
    pushBack(closeLayer);
  }
  function closeLayer() {
    if (zoomEl) closeZoom();
    if (layerEl) { layerEl.remove(); layerEl = null; }
    popBack(closeLayer);
    const off = layerOff;
    layerOff = null;
    if (off) off();
  }
  function openSheet(html) {
    popBack(closeSheet);
    const sh = $("#sheet");
    sh.innerHTML = `<div class="grab"></div>` + html;
    sh.scrollTop = 0;
    sh.classList.add("open");
    $("#scrim").classList.add("open");
    pushBack(closeSheet);
  }
  function closeSheet() {
    $("#sheet").classList.remove("open");
    $("#scrim").classList.remove("open");
    popBack(closeSheet);
  }

  // Усі натискання — через data-act
  const ACT = {};
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const f = ACT[el.dataset.act];
    if (f) f(el, e);
  });
  $("#scrim").addEventListener("click", closeSheet);
  // Протерміноване фото (тимчасове посилання) — показуємо заглушку
  document.addEventListener("error", (e) => { if (e.target && e.target.tagName === "IMG") e.target.classList.add("broken"); }, true);

  // ───────────────────────── Старт ─────────────────────────
  function viewLoading() { screen(`<div class="center">${waitCoin()}<p>${t("loading")}</p></div>`); }
  function viewNoTg() {
    screen(`<div class="center">${coinSvg("coin")}<h2>${t("nogram_h")}</h2><p>${t("nogram_p")}</p>` +
      `<a class="btn" href="${BOT_URL}" style="text-decoration:none">${t("nogram_b")}</a></div>`);
  }
  const LOC = { uk: "uk-UA", pl: "pl-PL", en: "en-GB", ru: "ru-RU" };
  // Рід за статтю людини: "Вийш{ов|ла|ов(ла)}" дає хлопцю "Вийшов", дівчині "Вийшла", без статі "Вийшов(ла)" (як у боті)
  const gx = (t, sex) => String(t || "").replace(/\{([^|{}]*)\|([^|{}]*)\|([^|{}]*)\}/g, (_, m, f, n) => (sex === "m" ? m : sex === "f" ? f : n));
  const dayMonth = (iso) => { try { return new Date(iso).toLocaleDateString(LOC[L], { day: "numeric", month: "long" }); } catch { return String(iso).slice(0, 10); } };
  function viewBanned(j) {
    setLang(j.lang || L);
    const r = !j.reason ? "" : String(j.reason).startsWith("t:") ? j.reason.slice(2) : T[L]["bn_" + j.reason] ? t("bn_" + j.reason) : "";
    S.busy = false;
    screen(`<div class="center"><div class="banic" aria-hidden="true">🚫</div><h2>${t("ban_h")}</h2><p>${j.until ? t("ban_t", { d: dayMonth(j.until) }) : t("ban_f")}</p>` +
      (r ? `<p class="banr">${t("ban_r", { r: esc(r) })}</p>` : "") + `<button class="btn2" data-act="banClose">${t("ban_x")}</button></div>`);
  }
  ACT.banClose = () => { try { tg.close(); } catch { /* поза Telegram закривати нічого */ } };
  function viewError(e) {
    if (e && e.code === "banned") return; // екран «Доступ закрито» вже показано
    screen(`<div class="center">${coinSvg("coin")}<h2>${t("err_h")}</h2><p>${esc(errText(e))}</p><button class="btn" data-act="retry">${t("retry")}</button></div>`);
  }
  ACT.retry = () => boot();

  async function boot() {
    if (!tg || !tg.initData) { setLang(langFrom(navigator.language)); introHide(); viewNoTg(); return; }
    drClean();
    if (BIZ) return bizBoot();
    if (!introOn) viewLoading();
    try {
      const j = await api("me");
      S.isAdmin = !!j.is_admin;
      S.admin = j.admin || null;
      S.cand = j.candidate;
      S.tgName = (j.user && j.user.first_name) || "";
      setLang((!(S.cand && S.cand.registered) && pickedLang()) || j.lang);
      let tab = S.tab, openMy = false, nnOff = false, openInvite = false, openEdit = false;
      if (!startUsed) {
        startUsed = true;
        const pt = PAGE_TAB[START_PAGE];
        if (pt && (S.isAdmin || pt === "profile" || pt === "my")) tab = pt;
        openInvite = START_PAGE === "invite"; // кнопка «🎁 Запросити ще» з чату
        openEdit = START_PAGE === "edit"; // кнопка «✏️ Виправити анкету» з чату
        openMy = pt === "my" && S.isAdmin; // в адміна «Мої відгуки» — у профілі, окремої вкладки немає
        nnOff = START_PAGE === "nn-off"; // кнопка «🔕 Вимкнути такі повідомлення» з чату — вимикаємо одразу, без зайвих натискань
      }
      // Адмін бачить адмінку навіть без анкети кандидата
      if (S.isAdmin || (S.cand && S.cand.registered)) {
        showMain(openMy ? "profile" : tab);
        if (openMy && S.cand && S.cand.registered) ACT.myOpen();
        if (nnOff && S.cand && S.cand.registered) nnOffFromChat();
        if (openInvite && S.cand && S.cand.registered) ACT.invite();
        else if (openEdit && S.cand && S.cand.registered) openForm(true);
        else if (introOn) introGone.then(afterOpen);
        else afterOpen();
      }
      else if (drGet("form")) { S.consent = true; await openForm(false); } // не дописала анкету: одразу туди, де зупинилась
      else viewWelcome();
      if (introOn) { await introPlayed; introHide(); }
    } catch (e) {
      introHide();
      viewError(e);
    }
  }

  // Після відкриття: спершу святкуємо друга, інакше — одне питання про стать тим, у кого її в анкеті ще немає
  function afterOpen() {
    checkReward();
    const c = S.cand;
    if (c && c.registered && c.sex && lvNeed(c) && !S.lvAsked && !layerEl && !$("#sheet").classList.contains("open")) { S.lvAsked = true; ACT.lvAsk(); return; }
    if (!c || !c.registered || c.sex || S.sexAsked || layerEl || $("#sheet").classList.contains("open")) return;
    S.sexAsked = true;
    openSheet(`<div class="nnask"><div class="nnbell">👋</div><h3>${t("sxq_h")}</h3><p>${t("sex_hint")}</p></div>` +
      `<div class="two-btn sxq"><button class="btn2" data-act="sexSet" data-v="f">${t("sxq_f")}</button><button class="btn2" data-act="sexSet" data-v="m">${t("sxq_m")}</button></div>` +
      `<button class="sxx" data-act="sexSet" data-v="x">${t("sex_x")}</button>`);
  }
  // "🗣 Додай рівень мов": для анкет, заповнених до 2026-12-28 (один раз при відкритті і кнопкою в профілі)
  ACT.lvAsk = () => {
    const c = S.cand;
    if (!c || !(c.languages || []).length) return;
    S.lvq = { lv: { ...(c.lang_levels || {}) }, otherLang: c.other_lang || "" };
    openSheet(`<div class="nnask lvq"><h3>${t("lvq_h")}</h3><p>${t("lvq_p")}</p></div><div id="lvqBox">${lvBox(new Set(c.languages), S.lvq.lv, S.lvq.otherLang)}</div>` +
      `<p class="err lverr" id="lvqErr" hidden></p><button class="btn" data-act="lvSave">${t("lvq_save")}</button><button class="sxx" data-act="lvLater">${t("lvq_later")}</button>`);
  };
  ACT.lvLater = () => { S.lvq = null; closeSheet(); };
  ACT.lvSave = async (btn) => {
    const c = S.cand, q = S.lvq;
    if (!c || !q || S.lvBusy) return;
    const langs = c.languages || [];
    const bad = langs.some((k) => !q.lv[k]) ? "need_levels" : langs.includes("other") && !otherOk(q.otherLang) ? "bad_other_lang" : "";
    const er = $("#lvqErr");
    if (bad) { lvMiss($("#lvqBox"), q.lv, q.otherLang); er.textContent = t("e_" + bad); er.hidden = false; haptic("err"); return; }
    S.lvBusy = true;
    btn.disabled = true;
    try {
      const j = await api("levels_save", { lang_levels: Object.fromEntries(langs.map((k) => [k, q.lv[k]])), other_lang: langs.includes("other") ? one1(q.otherLang) : undefined });
      S.cand = j.candidate;
      S.lvq = null;
      closeSheet();
      haptic("like");
      toast(t("lvq_ok"));
      if (S.tab === "profile" && $("#pane") && !S.form) renderProfile();
    } catch (e) {
      er.textContent = errText(e); er.hidden = false; haptic("err");
    }
    S.lvBusy = false;
    btn.disabled = false;
  };
  ACT.sexSet = async (el) => {
    if (S.sexBusy) return;
    S.sexBusy = true;
    try {
      const j = await api("settings", { sex: el.dataset.v });
      S.cand = j.candidate;
      S.jobsStale = true;
      closeSheet();
      haptic("like");
      toast(t("sxq_ok"));
      if (S.tab === "jobs" && $("#deck") && !S.busy) loadNext();
      else if (S.tab === "profile" && $("#pane") && !S.form) renderProfile();
    } catch (e) {
      errToast(e);
    }
    S.sexBusy = false;
  };

  // ───────────────────────── Привітання ─────────────────────────
  function viewWelcome() {
    screen(`<div class="scr"><div class="body">
      <div class="hero">
        <div class="langs">${LANGS.map((l) => `<button class="${l === L ? "on" : ""}" data-act="wlang" data-l="${l}">${LANG_SHORT[l]}</button>`).join("")}</div>
        <svg class="spark s1"><use href="#spark"/></svg><svg class="spark s2"><use href="#spark"/></svg>
        ${coinSvg("coin")}
        <h1>${t("hero_h")}</h1><p>${t("hero_p")}</p>
      </div>
      <div class="steps">
        <div class="step"><i>📝</i><div><b>${t("s1b")}</b><span>${t("s1s")}</span></div></div>
        <div class="step"><i>👆</i><div><b>${t("s2b")}</b><span>${t("s2s")}</span></div></div>
        <div class="step"><i>📞</i><div><b>${t("s3b")}</b><span>${t("s3s")}</span></div></div>
      </div></div>
      <div class="foot"><button class="btn" data-act="start">${t("start")}</button><div class="small">${t("consent")}</div></div></div>`);
    sendStage("welcome", []);
  }
  ACT.wlang = (el) => {
    setLang(el.dataset.l);
    try { localStorage.setItem("gw_lang_pick", L); } catch { /* приватний режим */ }
    if (S.cand) api("set_lang", { lang: L }).catch(() => { /* збережеться разом з анкетою */ }); // щоб і бот писав цією мовою
    viewWelcome();
  };
  ACT.start = () => { S.consent = true; openForm(false); };

  // ───────────────────────── Анкета ─────────────────────────
  function phoneBox() {
    const p = S.form ? S.form.phone : S.cand && S.cand.phone;
    if (p) return `<div class="tel"><div>📱 ${esc(p)}<br><span>${t("phone_tg")}</span></div><button type="button" class="mini ghost" data-act="phoneRm">${t("phone_rm")}</button></div>`;
    return `<button type="button" class="btn2" data-act="phone">${t("phone_share")}</button><div class="hint">${t("phone_hint")}</div>`;
  }
  // 📎 CV: у кого анкета вже є — файл іде на сервер одразу; новенький — чекає, доки збережеться анкета
  function cvBox() {
    const mine = S.cand && S.cand.registered ? S.cand.cv : null, wait = S.form && S.form.cv, name = wait ? wait.name : mine;
    if (!name) return `<button type="button" class="btn2" data-act="cvPick">${t("cv_add")}</button><div class="hint">${t("cv_hint")}</div>`;
    return `<div class="tel cvf"><div><b>📎 ${esc(name)}</b>${wait ? `<span>${t("cv_later")}</span>` : ""}</div><button type="button" class="mini ghost" data-act="cvPick">${t("cv_ch")}</button>` +
      `<button type="button" class="mini ghost" data-act="cvRm">${t("cv_rm")}</button></div>`;
  }
  const cvPaint = () => document.querySelectorAll(".cvb").forEach((b) => { b.innerHTML = cvBox(); });
  const cvErr = (e) => { if (S.form && $("#fCv")) setErr("fCv", errText(e)); else errToast(e); haptic("err"); };
  ACT.cvPick = () => { if (!S.busy) $("#cvFile").click(); };
  $("#cvFile").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    e.target.value = "";
    if (!file || S.busy) return;
    clearErr("fCv");
    const pic = /^image\//.test(file.type) || /\.(jpe?g|png|heic|webp)$/i.test(file.name);
    if (!pic && !/\.(pdf|docx?)$/i.test(file.name) && file.type !== "application/pdf") { cvErr({ code: "cv_type" }); return; }
    if (!pic && file.size > 4 * 1024 * 1024) { cvErr({ code: "cv_big" }); return; }
    let cv;
    try {
      const data = pic ? await shrink(file) : await readUrl(file);
      cv = { data, name: file.name || (pic ? "CV.jpg" : "CV.pdf") };
    } catch {
      cvErr({ code: "cv_bad" });
      return;
    }
    if (!(S.cand && S.cand.registered)) { if (S.form) { S.form.cv = cv; cvPaint(); fKeep(true); } return; }
    S.busy = true;
    toast(t("cv_wait"), false, 20000);
    try {
      S.cand.cv = (await api("cv_save", cv)).cv;
      toast(t("cv_ok"));
      haptic("like");
    } catch (err) {
      toast(errText(err), true);
      if (S.form && $("#fCv")) setErr("fCv", errText(err));
    }
    S.busy = false;
    cvPaint();
  });
  ACT.cvRm = async () => {
    if (S.form && S.form.cv) { S.form.cv = null; cvPaint(); fKeep(true); return; }
    if (S.busy) return;
    S.busy = true;
    try { await api("cv_clear"); S.cand.cv = null; toast(t("cv_off")); } catch (e) { errToast(e); }
    S.busy = false;
    cvPaint();
  };
  // Анкета з чернеткою, якщо вона є
  const fKey = (edit) => (edit ? "edit" : "form");
  const fSig = () => { const c = S.cand || {}; return drHash([c.name, c.age, c.sex, c.languages, c.lang_levels, c.other_lang, c.categories, c.city, c.about]); };
  async function openForm(edit) {
    const k = fKey(edit), d = drGet(k);
    if (!d || (edit && d.sig !== fSig())) { if (d) drDrop(k); viewForm(edit); return; } // анкету змінили деінде: старі правки вже не підходять
    const got = {};
    let lost = false;
    if (d.g) { try { for (const f of await drFiles(k)) got[f.k] = { data: await drUnpack(f), name: f.name }; } catch { lost = true; } }
    viewForm(edit, { ...d, files: got });
    if (lost) toast(t("dr_nophoto"), true, 5000);
  }
  const fRaw = () => {
    const f = S.form;
    return { name: $("#iName").value, age: $("#iAge").value, sex: f.sex, languages: [...f.langs], lang_levels: f.lv, other_lang: f.otherLang, categories: [...f.cats],
      city: f.other ? $("#iCity").value : f.city, about: $("#iAbout").value };
  };
  function fKeep(files) {
    const f = S.form;
    if (!f || !$("#iName")) return;
    const k = fKey(f.edit), v = fRaw();
    if (files) { f.files = true; drSaveFiles(k, [f.photo && drPack(f.photo, { k: "photo" }), f.cv && drPack(f.cv.data, { k: "cv", name: f.cv.name })].filter(Boolean)); }
    if (!f.files && JSON.stringify(v) === f.snap) { if (f.kept) { f.kept = false; drDrop(k); } return; } // нічого не змінено
    f.kept = true;
    drPut(k, { v, g: f.files ? 1 : 0, sig: f.edit ? f.sig : undefined });
  }
  ACT.fReset = async () => {
    const f = S.form;
    if (!f || S.busy || !(await confirmBox(t(f.edit ? "dr_undo_q" : "dr_reset_q")))) return;
    drDrop(fKey(f.edit));
    viewForm(f.edit);
  };
  function viewForm(edit, d) {
    const c = d ? { ...(S.cand || {}), ...d.v } : S.cand || {}, files = (d && d.files) || {};
    const other = !!c.city && !CITIES.includes(c.city);
    S.form = {
      edit, photo: files.photo ? files.photo.data : null, photoUrl: c.photo || null, files: !!(d && d.g), kept: !!d, snap: null, sig: edit ? fSig() : "",
      langs: new Set(c.languages || []), lv: { ...(c.lang_levels || {}) }, otherLang: c.other_lang || "", cats: new Set(c.categories || []),
      city: c.city || "", other, phone: c.phone || null, sex: c.sex || "", cv: files.cv || null,
    };
    const f = S.form;
    const back = () => { S.form = null; if (edit) { drDrop("edit"); showMain("profile"); } else viewWelcome(); };
    screen(`<div class="scr"><div class="body"><div class="pad">
      <div class="h2">${t(edit ? "edit_h" : "form_h")}</div>
      ${edit && c.fix ? fixBox(c, false) : `<p class="sub">${t(edit ? "edit_sub" : "form_sub")}</p>`}
      ${d ? drBar(t("dr_back"), t(edit ? "dr_undo" : "dr_reset"), "fReset") : ""}
      <div class="fld" id="fPhoto"><button type="button" class="photo" data-act="pickPhoto"><div class="ava" id="fAva">${avaInner(f.photo || f.photoUrl)}<em>+</em></div>
        <div><b>${t("photo_b")}</b><span>${t(f.photo || f.photoUrl ? "photo_ch" : "photo_s")}</span></div></button><div class="err"></div></div>
      <div class="two">
        <div class="fld" id="fName"><label class="l" for="iName">${t("name")}</label><input id="iName" maxlength="40" autocomplete="given-name" value="${esc(c.name || S.tgName || "")}"><div class="err"></div></div>
        <div class="fld" id="fAge"><label class="l" for="iAge">${t("age")}</label><input id="iAge" inputmode="numeric" maxlength="2" value="${esc(c.age ?? "")}"><div class="err"></div></div>
      </div>
      <div class="fld" id="fSex"><span class="l">${t("sex_l")}</span><div class="chips">${SEX.map((x) => chip(t("sex_" + x), f.sex === x, "pickSex", x)).join("")}</div><div class="hint">${t("sex_hint")}</div><div class="err"></div></div>
      <div class="fld" id="fLangs"><span class="l">${t("langs_l")}</span><p class="hint abh">${t("langs_hint")}</p><div class="chips">${SPOKEN.map((x) => chip(spokenLabel(x), f.langs.has(x), "tglLang", x)).join("")}</div>
        <div id="lvBox">${lvBox(f.langs, f.lv, f.otherLang)}</div><div class="err"></div></div>
      <div class="fld" id="fCats"><span class="l">${t("cats_l")}</span><div class="chips">${CATS.map((x) => chip(catLabel(x), f.cats.has(x), "tglCat", x)).join("")}</div><div class="err"></div></div>
      <div class="fld" id="fCity"><span class="l">${t("city_l")}</span><div class="chips">${CITIES.map((x) => chip(x, !other && f.city === x, "pickCity", x)).join("")}${chip(t("city_other"), other, "cityOther", "")}</div>
        <input class="other" id="iCity" maxlength="40" placeholder="${esc(t("city_ph"))}" value="${esc(other ? f.city : "")}"${other ? "" : " hidden"}><div class="err"></div></div>
      <div class="fld" id="fAbout"><label class="l" for="iAbout">${t("about_l")}</label><p class="hint abh">${t("about_hint")}</p>
        <textarea id="iAbout" maxlength="300" placeholder="${esc(t("about_ph"))}">${esc(c.about || "")}</textarea><div class="cnt2" id="aboutN">${(c.about || "").length}/300</div><div class="err"></div></div>
      <div class="fld" id="fCv"><span class="l">${t("cv_l")} <i class="opt0">${t("cv_opt")}</i></span><div class="cvb">${cvBox()}</div><div class="err"></div></div>
      <div class="fld"><span class="l">${t("phone_l")}</span><div id="fPhone">${phoneBox()}</div></div>
    </div></div>
    <div class="foot"><button class="btn" id="bSave" data-act="saveProfile">${t(edit ? "save" : "save_first")}</button></div></div>`, back);
    if (!d) f.snap = JSON.stringify(fRaw());
    const ask = edit && c.fix ? { photo: ["fPhoto"], about: ["fAbout"], phone: ["fPhone"], name: ["fName", "fAge"] }[c.fix.kind] || [] : [];
    ask.forEach((id) => { const el = document.getElementById(id); if (el) el.classList.add("ask"); });
    if (ask[0] && ask[0] !== "fPhoto") scrollToErr(ask[0]);
    stageNow();
  }
  // Чого бракує в анкеті: [поле, помилка]. Сервер перевіряє те саме ще раз
  function formErrs() {
    const f = S.form, errs = [];
    const name = one1($("#iName").value), ageS = $("#iAge").value.trim(), age = Number(ageS), city = one1(f.other ? $("#iCity").value : f.city), about = $("#iAbout").value.trim();
    if (!f.photo && !f.photoUrl && !(S.cand && S.cand.registered)) errs.push(["fPhoto", "need_photo"]);
    if (name.length < 2 || name.length > 40 || name.startsWith("/")) errs.push(["fName", "bad_name"]);
    if (!/^\d{1,2}$/.test(ageS) || age > 80) errs.push(["fAge", "bad_age"]);
    else if (age < 16) errs.push(["fAge", "too_young"]);
    if (!f.sex) errs.push(["fSex", "bad_sex"]);
    if (!f.langs.size) errs.push(["fLangs", "bad_languages"]);
    else if ([...f.langs].some((k) => !f.lv[k])) errs.push(["fLangs", "need_levels"]);
    else if (f.langs.has("other") && !otherOk(f.otherLang)) errs.push(["fLangs", "bad_other_lang"]);
    if (!f.cats.size) errs.push(["fCats", "bad_categories"]);
    if (city.length < 2 || city.length > 40) errs.push(["fCity", "bad_city"]);
    if (about.length > 300) errs.push(["fAbout", "bad_about"]);
    else if (about.length < 20) errs.push(["fAbout", "need_about"]);
    return errs;
  }
  const FKEY = { fPhoto: "photo", fName: "name", fAge: "age", fSex: "sex", fLangs: "langs", fCats: "cats", fCity: "city", fAbout: "about" };
  const formMiss = (errs) => errs.map(([id, code]) => (code === "too_young" ? "young" : FKEY[id]));
  function setErr(id, msg) {
    const f = document.getElementById(id);
    if (!f) return;
    f.classList.add("bad");
    const e = f.querySelector(".err");
    if (e) e.textContent = msg;
  }
  const clearErr = (id) => { const f = document.getElementById(id); if (f) f.classList.remove("bad"); };
  const scrollToErr = (id) => {
    let f = document.getElementById(id);
    // Ім'я/вік не мають власного «коробу» (display:contents) — гортаємо до самого поля
    if (f && !f.getClientRects().length) f = f.querySelector("input") || f.firstElementChild;
    if (f) f.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const markOne = (el) => { el.parentElement.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === el)); };
  function toggleIn(set, v, el) { if (set.has(v)) set.delete(v); else set.add(v); el.classList.toggle("on", set.has(v)); }
  ACT.tglLang = (el) => { const f = S.form; toggleIn(f.langs, el.dataset.v, el); $("#lvBox").innerHTML = lvBox(f.langs, f.lv, f.otherLang); clearErr("fLangs"); };
  // Плашки рівня під кожною обраною мовою (анкета і віконце "Додай рівень мов")
  const otherOk = (s) => { const n = one1(String(s || "")).length; return n >= 2 && n <= 30; };
  function lvBox(langs, lv, otherName) {
    const ks = SPOKEN.filter((k) => langs.has(k));
    if (!ks.length) return "";
    return ks.map((k) => `<div class="lvl" data-k="${k}"><div class="nm">${k === "other" ? t("lv_other") : esc(t("lv_of", { l: spokenLabel(k) }))}</div>` +
      (k === "other" ? `<input class="other lvo" maxlength="30" placeholder="${esc(t("lv_other_ph"))}" value="${esc(otherName)}">` : "") +
      `<div class="chips">${LEVELS.map((x) => chip(x, lv[k] === x, "pickLv", x).replace('class="chip', 'class="chip sm')).join("")}</div></div>`).join("") +
      `<p class="legend">${t("lv_legend")}</p>`;
  }
  // Підсвітити мови без рівня (або "іншу" без назви)
  function lvMiss(root, lv, otherName) {
    root.querySelectorAll(".lvl").forEach((b) => b.classList.toggle("miss", !lv[b.dataset.k] || (b.dataset.k === "other" && !otherOk(otherName))));
  }
  // Назва "іншої мови": поле є і в анкеті, і у віконці (воно поза #app), тож слухаємо весь документ
  document.addEventListener("input", (e) => {
    if (!e.target.classList || !e.target.classList.contains("lvo")) return;
    const st = e.target.closest("#sheet") ? S.lvq : S.form;
    if (!st) return;
    st.otherLang = e.target.value;
    const box = e.target.closest(".lvl");
    if (box && box.classList.contains("miss") && st.lv.other && otherOk(st.otherLang)) box.classList.remove("miss");
  });
  for (const ev of ["input", "click"]) document.addEventListener(ev, () => { fKeep(); rKeep(); });
  ACT.pickLv = (el) => {
    const box = el.closest(".lvl"), k = box.dataset.k, st = el.closest("#sheet") ? S.lvq : S.form;
    if (!st) return;
    st.lv[k] = el.dataset.v;
    markOne(el);
    if (box.classList.contains("miss") && (k !== "other" || otherOk(st.otherLang))) box.classList.remove("miss");
    if (S.form) clearErr("fLangs");
  };
  ACT.tglCat = (el) => { toggleIn(S.form.cats, el.dataset.v, el); clearErr("fCats"); };
  ACT.pickSex = (el) => { S.form.sex = el.dataset.v; markOne(el); clearErr("fSex"); };
  ACT.pickCity = (el) => { S.form.other = false; S.form.city = el.dataset.v; $("#iCity").hidden = true; markOne(el); clearErr("fCity"); };
  ACT.cityOther = (el) => { S.form.other = true; markOne(el); const i = $("#iCity"); i.hidden = false; i.focus(); clearErr("fCity"); };
  app.addEventListener("input", (e) => {
    if (e.target.id === "iAge") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 2);
    if (e.target.id === "iAbout") { const n = $("#aboutN"); if (n) n.textContent = e.target.value.length + "/300"; }
    const fld = e.target.closest(".fld");
    if (fld) fld.classList.remove("bad");
    if (S.vform) vDirty();
    if (e.target.matches(".reply textarea")) autoGrow(e.target);
  });

  // Фото: зменшуємо на телефоні до 1280 px (JPEG), щоб швидко надіслати
  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h);
      return cv.toDataURL("image/jpeg", 0.85);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  ACT.pickPhoto = () => { const i = $("#file"); i.multiple = false; i.click(); };
  $("#file").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []); // до скидання value: список «живий»
    const file = files[0];
    e.target.value = "";
    if (!file) return;
    if (S.vform) { // фото вакансії (адмінка): кілька, разом до VPH_MAX
      const f = S.vform, room = Math.max(0, VPH_MAX - f.gal.length);
      let added = 0, bad = false;
      for (const fl of files.slice(0, room)) {
        try {
          const data = await shrink(fl);
          if (S.vform !== f) return;
          f.gal.push({ data });
          added++;
        } catch {
          bad = true;
        }
      }
      if (added) { upPaint(); clearErr("vPhoto"); vDirty(true); }
      if (bad) setErr("vPhoto", A.e_photo_read);
      else if (files.length > room) toast(A.ph_max.replace("{n}", added));
      return;
    }
    if (!S.form) return;
    try {
      S.form.photo = await shrink(file);
      $("#fAva").innerHTML = avaInner(S.form.photo) + "<em>+</em>";
      clearErr("fPhoto");
      fKeep(true);
      stageSoon();
    } catch {
      setErr("fPhoto", t("e_photo_read"));
    }
  });

  // Номер — лише кнопкою Telegram (підписаний Telegram, підробити не можна)
  function setPhone(p) {
    if (S.cand) {
      S.cand.phone = p;
      if (p && S.cand.fix && S.cand.fix.kind === "phone") S.cand.fix = null; // саме про це й просили
    }
    if (S.form) S.form.phone = p;
    const b = $("#fPhone");
    if (b) b.innerHTML = phoneBox();
    const fx = S.form && p && $(".fixb"); // прохання «додай телефон» виконано прямо у формі
    if (fx && S.cand && !S.cand.fix) fx.remove();
    if (!S.form && $("#pane") && (S.tab === "profile" || S.tab === "jobs")) renderPane();
  }
  ACT.phone = () => {
    if (!ver("6.9")) { toast(t("phone_old"), true); return; }
    tg.requestContact(async (shared, res) => {
      if (!shared) return;
      const raw = res && res.response;
      if (raw) {
        try { const j = await api("phone", { response: raw }); setPhone(j.phone); toast(t("phone_saved")); } catch (e) { errToast(e); }
        return;
      }
      // Старіший Telegram: номер приходить боту повідомленням — перечитуємо анкету
      toast(t("phone_wait"));
      for (const ms of [1500, 3000, 6000]) {
        await sleep(ms);
        try { const j = await api("me"); if (j.candidate && j.candidate.phone) { setPhone(j.candidate.phone); return; } } catch { /* ще раз */ }
      }
    });
  };
  ACT.phoneRm = async () => { try { await api("phone_clear"); setPhone(null); } catch (e) { errToast(e); } };

  ACT.saveProfile = async (btn) => {
    const f = S.form;
    if (!f || S.busy) return;
    const name = one1($("#iName").value), age = Number($("#iAge").value.trim()), about = $("#iAbout").value.trim();
    const city = one1(f.other ? $("#iCity").value : f.city);
    const errs = formErrs(); // одразу тут, щоб не чекати сервер
    if (errs.length) {
      if (!f.edit) sendStage("save", formMiss(errs));
      errs.forEach(([id, code]) => setErr(id, t("e_" + code)));
      lvMiss($("#fLangs"), f.lv, f.otherLang);
      scrollToErr(errs[0][0]);
      haptic("err");
      return;
    }
    S.busy = true;
    btn.disabled = true;
    btn.textContent = t("saving");
    try {
      const j = await api("save_profile", {
        name, age, sex: f.sex, languages: [...f.langs], categories: [...f.cats], city, lang: L, about,
        lang_levels: Object.fromEntries([...f.langs].map((k) => [k, f.lv[k]])), other_lang: f.langs.has("other") ? one1(f.otherLang) : undefined,
        consent: S.consent ? true : undefined, photo: f.photo || undefined, v: 29,
      });
      const asked = !!(S.cand && S.cand.fix);
      S.cand = j.candidate;
      let cvBad = "";
      if (f.cv) { try { S.cand.cv = (await api("cv_save", f.cv)).cv; } catch (e) { cvBad = errText(e); } } // анкету вже збережено
      S.form = null;
      drDrop(fKey(f.edit)); // анкету збережено: чернетка вже не потрібна
      S.jobsStale = true;
      S.busy = false;
      if (cvBad) toast(t("cv_fail", { e: cvBad }), true, 7000); else toast(t(asked && !S.cand.fix ? "fix_ok" : "saved"));
      haptic(cvBad ? "err" : "like");
      showMain(f.edit ? "profile" : "jobs");
      return;
    } catch (e) {
      const FIELD = { bad_name: "fName", too_young: "fAge", bad_age: "fAge", bad_sex: "fSex", bad_languages: "fLangs", need_levels: "fLangs", bad_other_lang: "fLangs", bad_categories: "fCats", bad_city: "fCity", need_photo: "fPhoto", photo_big: "fPhoto", photo_type: "fPhoto", photo_bad: "fPhoto", bad_about: "fAbout", need_about: "fAbout" };
      if (e.code === "need_consent") { S.busy = false; viewWelcome(); return; }
      if (!f.edit) sendStage("save", FIELD[e.code] ? formMiss([[FIELD[e.code], e.code]]) : []);
      if (FIELD[e.code]) { setErr(FIELD[e.code], errText(e)); scrollToErr(FIELD[e.code]); haptic("err"); } else errToast(e);
    }
    S.busy = false;
    btn.disabled = false;
    btn.textContent = t(f.edit ? "save" : "save_first");
  };

  // ───────────────────────── Головний екран і вкладки ─────────────────────────
  function tabsList() {
    const a = [];
    const n = S.admin || {};
    if (S.isAdmin) a.push(["adm-vac", "ilist", A.tab_vac, 0], ["adm-resp", "iheart", A.tab_resp, n.new_likes], ["adm-q", "ichat", A.tab_q, n.open_questions], ["adm-ph", "iphoto", A.tab_ph, n.new_photos]);
    if (S.cand && S.cand.registered) {
      a.push(["jobs", "icards", S.isAdmin ? A.tab_swipe : t("tab_jobs"), 0]);
      if (!S.isAdmin) a.push(["my", "iheart", t("tab_my"), 0]); // в адміна вже 5 вкладок — «Мої відгуки» у профілі
      a.push(["profile", "iuser", t("tab_profile"), 0]);
    }
    return a;
  }
  function showMain(tab) {
    S.form = null;
    if (S.vform) { S.vform = null; closingConfirm(false); }
    const list = tabsList();
    S.tab = list.some((x) => x[0] === tab) ? tab : list[0][0];
    screen(`<div class="scr pwrap"><div class="ptr" id="ptr" aria-hidden="true"><i>${coinSvg("")}</i></div><div class="scr" id="pane"></div><nav class="tabs" id="tabs"></nav></div>`);
    renderTabs();
    renderPane();
  }
  function renderTabs() {
    const nav = $("#tabs");
    if (!nav) return;
    nav.innerHTML = tabsList().map(([id, ic, label, badge]) =>
      `<button class="tab${S.tab === id ? " on" : ""}" data-act="tab" data-tab="${id}"><svg><use href="#${ic}"/></svg>${esc(label)}` +
      (badge > 0 ? `<i class="bd">${badge > 99 ? "99+" : badge}</i>` : "") + `</button>`).join("");
  }
  ACT.tab = (el) => {
    const id = el.dataset.tab;
    if (S.tab === id) { if (id.startsWith("adm-")) renderPane(); return; } // повторне натискання в адмінці — оновити
    stopPull();
    S.tab = id;
    S.phF = "new"; // меню "Фото" щоразу відкриваємо з нових
    renderTabs();
    renderPane();
  };
  function renderPane() {
    if (S.tab === "jobs") renderJobs();
    else if (S.tab === "profile") renderProfile();
    else if (S.tab === "my") renderMy();
    else if (S.tab === "adm-vac") renderAdmVac();
    else if (S.tab === "adm-resp") renderAdmResp();
    else if (S.tab === "adm-q") renderAdmQ();
    else if (S.tab === "adm-ph") renderAdmPh();
  }

  // ───────────────────────── Потягнути вниз → оновити ─────────────────────────
  // Лише «Вакансії», «Відгуки», «Профіль». Куди йде палець, вирішуємо один раз, з перших ~10 px, і запам'ятовуємо в axis:
  // "y" — явно вниз (оновлення), "x" — усе інше (картка йде за пальцем або звичайне гортання сторінки).
  const PULL_TABS = { jobs: "next", my: "my_likes", profile: "" }; // вкладка → що ще взяти із сервера, крім анкети
  const PULL_AT = 60, PULL_HOLD = 64;
  let axis = null, pull = null, refreshing = false, pullRun = 0;
  const axisOf = (dx, dy) => (Math.hypot(dx, dy) < 10 ? null : dy > Math.abs(dx) * 1.5 ? "y" : "x");
  function pullTo(d, smooth) {
    const pane = $("#pane"), c = $("#ptr");
    if (!pane || !c) return;
    pane.style.transition = c.style.transition = smooth ? "transform .25s ease, opacity .25s ease" : "none";
    pane.style.transform = d ? `translateY(${d}px)` : "";
    const k = Math.min(1, d / PULL_AT);
    c.style.opacity = k;
    c.style.transform = `translateY(${d / 2 - 22}px) scale(${0.5 + k / 2}) rotate(${(k - 1) * 180}deg)`;
  }
  function stopPull() {
    if (!pull && !refreshing) return;
    pullRun++; // відповідь сервера, яка ще в дорозі, вже не потрібна
    pull = null;
    refreshing = false;
    const pane = $("#pane"), c = $("#ptr");
    if (pane) pane.classList.remove("hold");
    if (c) c.classList.remove("go");
    pullTo(0, true);
  }
  document.addEventListener("pointerdown", (e) => { if (e.isPrimary) axis = null; }, true);
  app.addEventListener("touchstart", (e) => {
    if (e.touches.length > 1) { if (!refreshing) stopPull(); return; }
    axis = null;
    const pane = e.target.closest("#pane"), body = pane && pane.querySelector(".body");
    if (!body || refreshing || introOn || layerEl || S.busy || !(S.tab in PULL_TABS) || body.scrollTop > 0) return;
    if (S.tab === "jobs" && S.status === "loading") return;
    pull = { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0 };
    // Якщо картку під пальцем тим часом перемалюють, подія до #app не дійде — слухаємо й саму картку
    for (const n of ["touchend", "touchcancel"]) e.target.addEventListener(n, pullEnd, { once: true });
  }, { passive: true });
  app.addEventListener("touchmove", (e) => {
    if (!pull) return;
    const q = e.touches[0], dx = q.clientX - pull.x, dy = q.clientY - pull.y;
    if (!axis) axis = axisOf(dx, dy);
    if (axis === "x") { pull = null; return; }
    if (e.cancelable && (axis || (dy > 3 && dy > Math.abs(dx)))) e.preventDefault(); // інакше телефон почне гортати сторінку сам
    if (!axis) return;
    const was = pull.d;
    pull.d = 130 * (1 - Math.exp(-Math.max(0, dy - 10) / 170)); // що далі, то «тугіше»
    if (was < PULL_AT && pull.d >= PULL_AT) haptic("tap"); // можна відпускати
    pullTo(pull.d, false);
  }, { passive: false });
  function pullEnd(e) {
    const p = pull;
    pull = null;
    if (!p || !p.d) return;
    if (e.type === "touchend" && p.d >= PULL_AT) refresh(); else pullTo(0, true);
  }
  app.addEventListener("touchend", pullEnd);
  app.addEventListener("touchcancel", pullEnd);
  async function refresh() {
    const run = ++pullRun, tab = S.tab, cand = S.cand, more = PULL_TABS[tab];
    refreshing = true;
    pullTo(PULL_HOLD, true);
    $("#ptr").classList.add("go");
    $("#pane").classList.add("hold"); // поки оновлюється, старі кнопки не натискаються
    try {
      const [me, x] = await Promise.race([
        Promise.all([api("me"), more ? api(more) : null, sleep(700)]), // 0,7 с — щоб грошик встиг крутнутись
        sleep(15000).then(() => { throw new ApiError("net"); }),
      ]);
      if (run !== pullRun) return; // людина вже пішла на іншу вкладку
      stopPull();
      if (S.cand === cand) S.cand = me.candidate;
      S.admin = me.admin || null;
      if (!S.cand || !S.cand.registered) { boot(); return; }
      renderTabs();
      if (tab === "jobs") { S.jobsStale = false; jobsShell(); applyNext(x); }
      else if (tab === "my") { const box = $("#myList"); if (box) box.innerHTML = myItems(x.likes || []); }
      else renderProfile();
      checkReward();
    } catch (e) {
      if (run !== pullRun) return;
      stopPull();
      errToast(e); // те, що було на екрані, лишається
    }
  }

  // ───────────────────────── Вакансії (свайп) ─────────────────────────
  function filterLabel() {
    const b = S.cand && S.cand.browse;
    if (b === "city") return "📍 " + (S.cand.city || "");
    if (b && b.startsWith("cat:")) return catLabel(b.slice(4));
    return t("f_all");
  }
  function jobsShell() {
    const c = S.cand || {};
    const strip = c.fix ? `<button class="fixs" data-act="${c.fix.kind === "phone" ? "phone" : "edit"}">${c.hidden ? "🔎" : "✏️"} <b>${t(c.hidden ? "hid_h" : "fix_h")}</b><em>›</em></button>`
      : c.hidden ? `<button class="fixs" data-act="tab" data-tab="profile">🔎 <b>${t("hid_h")}</b><em>›</em></button>` : "";
    $("#pane").innerHTML = `<div class="body" style="overflow:hidden">${strip}
      <div class="bar"><button class="filter" id="bFilter" data-act="filter">${esc(filterLabel())} ▾</button><div class="repbar" id="repbar" hidden></div></div>
      <div class="deck" id="deck"></div>
      <div class="acts"><button class="act no" id="bNo" data-act="no" aria-label="${esc(t("st_no"))}"><svg><use href="#ix"/></svg></button>` +
      `<button class="act yes" id="bYes" data-act="yes" aria-label="${esc(t("st_yes"))}"><svg><use href="#ih"/></svg></button></div></div>`;
  }
  function renderJobs() {
    jobsShell();
    if (S.jobsStale || (!S.card && S.status !== "empty" && S.status !== "paused")) loadNext();
    else renderDeck();
  }
  async function loadNext() {
    S.jobsStale = false;
    S.status = "loading";
    S.card = null;
    renderDeck();
    try {
      applyNext(await api("next"));
    } catch (e) {
      S.status = "error";
      S.err = e;
      renderDeck();
    }
  }
  function applyNext(n, noFallback) {
    if (n.status === "not_registered" || n.status === "no_candidate") { boot(); return; }
    // Під фільтром (місто / категорія) вакансії скінчились — одразу показуємо всі, без зайвих екранів і натискань
    if (n.status === "empty" && !noFallback && S.cand && S.cand.browse) { showAllInstead(); return; }
    S.status = n.status;
    S.only18 = n.status === "empty" && !!n.only18;
    S.card = n.status === "ok" ? n.card : null;
    if (n.status === "paused" && S.cand) S.cand.paused = true;
    renderDeck();
  }
  async function showAllInstead() {
    const was = filterLabel();
    S.busy = true;
    S.status = "loading";
    S.card = null;
    renderDeck();
    try {
      const j = await api("browse", { mode: "all" });
      S.busy = false;
      S.cand.browse = j.browse;
      const fb = $("#bFilter");
      if (fb) fb.textContent = filterLabel() + " ▾";
      let n = j.next;
      // щойно пропущену вакансію одразу знову не показуємо
      if (n.status === "ok" && n.card && n.card.is_repeat && n.card.id === S.lastNo) n = { status: "empty", card: null, only18: n.only18 };
      if (n.status === "ok") toastNext(t("empty_f", { f: was }), 3500);
      applyNext(n, true);
    } catch (e) {
      S.busy = false;
      S.status = "error";
      S.err = e;
      renderDeck();
    }
  }
  function phHTML(v, onCard) {
    const [em, g1, g2] = CAT_LOOK[v.category] || CAT_LOOK.other;
    return `<div class="ph${onCard ? "" : " dph"}" style="background:linear-gradient(135deg,${g1},${g2})"><span class="em">${em}</span>` +
      (v.photo ? `<img src="${esc(v.photo)}" alt="">` : "") +
      `<span class="tag">${esc(catLabel(v.category))}</span>` + (v.is_repeat ? `<span class="rep">${t("rep")}</span>` : "") +
      (onCard && vPhotos(v).length > 1 ? `<span class="pcnt">📷 ${vPhotos(v).length}</span>` : "") +
      (onCard ? `<span class="more">${t("more")}</span><b class="st yes">${t("st_yes")}</b><b class="st no">${t("st_no")}</b>` : "") + `</div>`;
  }
  // Кілька фото: у «Детальніше» гортаються пальцем (крапки знизу), натиснув — на весь екран
  const vPhotos = (v) => (v.photos && v.photos.length ? v.photos : v.photo ? [v.photo] : []);
  function galHTML(v) {
    const ps = vPhotos(v);
    if (!ps.length) return phHTML(v, false);
    const [em, g1, g2] = CAT_LOOK[v.category] || CAT_LOOK.other;
    return `<div class="ph dph gal" style="background:linear-gradient(135deg,${g1},${g2})"><span class="em">${em}</span>` +
      `<div class="gtrack" data-act="gZoom">${ps.map((u) => `<img src="${esc(u)}" alt="" draggable="false">`).join("")}</div>` +
      `<span class="tag">${esc(catLabel(v.category))}</span>` +
      (ps.length > 1 ? `<div class="gdots">${ps.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>` : "") + `</div>`;
  }
  const gIdx = (tr) => Math.max(0, Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)));
  function gSync(tr) {
    const i = gIdx(tr), box = tr.parentElement, n = tr.children.length;
    box.querySelectorAll(".gdots i").forEach((d, k) => d.classList.toggle("on", k === i));
    const c = box.querySelector(".zcnt");
    if (c) c.textContent = n > 1 ? `${Math.min(i, n - 1) + 1} / ${n}` : "";
  }
  document.addEventListener("scroll", (e) => { const tr = e.target; if (tr && tr.classList && tr.classList.contains("gtrack")) gSync(tr); }, true);
  ACT.gZoom = (tr) => {
    if (Date.now() - layerAt < 500) return; // той самий дотик, що відкрив «Детальніше», не розкриває фото
    const urls = [...tr.querySelectorAll("img")].map((i) => i.getAttribute("src"));
    if (!urls.length) return;
    const start = gIdx(tr);
    if (zoomEl) zoomEl.remove();
    zoomEl = document.createElement("div");
    zoomEl.className = "zoomv";
    zoomEl.innerHTML = `<div class="gtrack ztrack">${urls.map((u) => `<img src="${esc(u)}" alt="" draggable="false">`).join("")}</div>` +
      `<div class="ztop"><span class="zcnt"></span><button type="button" class="zx" data-act="zClose" aria-label="✕">✕</button></div>`;
    document.body.appendChild(zoomEl);
    const zt = zoomEl.querySelector(".gtrack");
    zt.scrollLeft = start * zt.clientWidth;
    gSync(zt);
    popBack(closeZoom);
    pushBack(closeZoom);
  };
  function closeZoom() {
    if (zoomEl) { zoomEl.remove(); zoomEl = null; }
    popBack(closeZoom);
  }
  ACT.zClose = () => closeZoom();
  function cardHTML(v) {
    return phHTML(v, true) + `<div class="info"><div class="co">${esc(v.company)} · 📍 ${esc(v.city)}</div><div class="ti">${esc(v.title)}</div>` +
      `<div class="meta">${v.salary ? `<span class="pay">${esc(v.salary)}</span>` : ""}${v.schedule ? `<span class="sch">🕐 ${esc(v.schedule)}</span>` : ""}</div>` +
      (v.description ? `<div class="de">${esc(v.description)}</div>` : "") + `</div>`;
  }
  function renderDeck() {
    const deck = $("#deck");
    if (!deck) return;
    const can = S.status === "ok" && !!S.card;
    // Помітна смужка, поки показуємо пропущені (підказка-тост зникає надто швидко)
    const rb = $("#repbar"), rep = can && S.card.is_repeat;
    if (rep !== !rb.hidden) { rb.textContent = rep ? t("rep_bar") : ""; rb.hidden = !rep; }
    if (rep) maybeAskNn();
    $("#bNo").disabled = !can || S.busy;
    $("#bYes").disabled = !can || S.busy;
    if (S.status === "loading") { deck.innerHTML = `<div class="card ghost load">${waitCoin()}<p>${t("load_job")}</p></div>`; return; }
    if (S.status === "error") {
      deck.innerHTML = `<div class="empty">${coinSvg("")}<h3>${t("err_h")}</h3><p>${esc(errText(S.err))}</p><button class="btn" data-act="reload">${t("retry")}</button></div>`;
      return;
    }
    if (S.status === "paused") {
      deck.innerHTML = `<div class="empty">${coinSvg("")}<h3>${t("paused_h")}</h3><p>${t("paused_p")}</p><button class="btn" data-act="unpause">${t("paused_on")}</button></div>`;
      return;
    }
    if (!can) {
      // Сюди потрапляємо лише коли вакансій немає зовсім (фільтр уже знято) — тож жодних кнопок-фільтрів
      const c = S.cand || {};
      deck.innerHTML = `<div class="empty">${searchAnim()}<h3>${t(S.only18 ? "o18_h" : "empty_h")}</h3>` +
        (S.only18 && c.notify_new ? "" : `<p>${t(S.only18 ? "o18_p" : "empty_p")}</p>`) +
        (c.notify_new ? `<p class="nnon">${esc(t(S.only18 ? "o18_on" : "nn_on", { city: c.city || "" }))}</p>` : `<button class="btn" data-act="nnOn">${t(S.only18 ? "o18_btn" : "nn_btn")}</button>`) + `</div>`;
      return;
    }
    deck.innerHTML = `<div class="card ghost">${coinSvg("")}</div><div class="card" id="top">${cardHTML(S.card)}</div>`;
    bindDrag($("#top"));
    fitDesc();
  }
  // Опис на картці — лише цілими рядками: скільки вміщується (до 3), без обрізаних навпіл літер
  function fitDesc() {
    document.querySelectorAll(".card .de").forEach((de) => {
      const info = de.parentElement;
      de.style.display = "";
      const lh = parseFloat(getComputedStyle(de).lineHeight) || 20;
      const room = info.clientHeight - (parseFloat(getComputedStyle(info).paddingBottom) || 0) - (de.offsetTop - info.offsetTop);
      const n = Math.min(3, Math.floor((room + 1) / lh));
      if (n < 1) de.style.display = "none"; else de.style.webkitLineClamp = String(n);
    });
  }
  window.addEventListener("resize", () => { lowScreen(); fitDesc(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDesc);
  ACT.reload = () => loadNext();
  async function nnSubscribe() {
    try {
      const j = await api("settings", { notify_new: true });
      S.cand = j.candidate;
      toast(t("nn_done", { city: S.cand.city || "" }), false, 3500);
      haptic("like");
    } catch (e) {
      errToast(e);
    }
  }
  ACT.nnOn = async (btn) => {
    if (btn.disabled) return;
    btn.disabled = true;
    await nnSubscribe();
    renderDeck();
  };
  // Нові вакансії скінчились і пішли пропущені — пропонуємо 🔔 (не частіше разу на день, щоб не набридати)
  function maybeAskNn() {
    const c = S.cand;
    if (!c || c.notify_new || c.paused || S.nnAsked) return;
    S.nnAsked = true;
    const day = new Date().toISOString().slice(0, 10);
    try { if (localStorage.getItem("gw_nn_ask") === day) return; } catch (e) { /* без пам'яті — питаємо раз за відкриття */ }
    setTimeout(() => {
      // На екрані вже інше віконце (напр., «запроси друга») — спитаємо на наступній картці
      if (!$("#deck") || layerEl || $("#sheet").classList.contains("open") || (S.cand && S.cand.notify_new)) { S.nnAsked = false; return; }
      try { localStorage.setItem("gw_nn_ask", day); } catch (e) { /* приватний режим */ }
      openSheet(`<div class="nnask"><div class="nnbell">🔔</div><h3>${t("nnq_h")}</h3><p>${esc(t("nnq_p", { city: c.city || "" }))}</p></div>` +
        `<button class="btn" data-act="nnYes">${t("nnq_yes")}</button><button class="btn2" style="margin-top:8px" data-act="nnLater">${t("nnq_no")}</button><p class="nnsmall">${t("nnq_s")}</p>`);
    }, 700);
  }
  ACT.nnYes = async () => { closeSheet(); await nnSubscribe(); };
  ACT.nnLater = () => closeSheet();

  // Перетягування картки пальцем; просто натиснути — деталі
  function bindDrag(card, onSwipe = swipe, onTap = openDetail) {
    let x0 = null, y0 = 0, dx = 0, moved = false;
    const yes = card.querySelector(".st.yes"), no = card.querySelector(".st.no");
    card.addEventListener("pointerdown", (e) => {
      if (S.busy) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false;
      try { card.setPointerCapture(e.pointerId); } catch { /* не страшно */ }
      card.style.transition = "none";
      card.style.animation = "none";
      card.classList.add("drag");
    });
    card.addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 8 || Math.abs(e.clientY - y0) > 8) moved = true;
      if (e.pointerType === "touch") {
        if (!axis) axis = axisOf(dx, e.clientY - y0);
        if (axis === "y") dx = 0; // тягнуть униз, щоб оновити, — картка лишається на місці
      }
      card.style.transform = `translateX(${dx}px) rotate(${dx / 16}deg)`;
      yes.style.opacity = Math.max(0, Math.min(1, dx / 90));
      no.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    const end = (e) => {
      if (x0 === null) return;
      x0 = null;
      card.classList.remove("drag");
      if (e.type === "pointerup" && Math.abs(dx) > Math.min(100, card.offsetWidth * 0.28)) { onSwipe(dx > 0, card); return; }
      card.style.transition = "transform .25s";
      card.style.transform = "";
      yes.style.opacity = 0;
      no.style.opacity = 0;
      if (e.type === "pointerup" && !moved && onTap) onTap();
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
  }
  function flyOut(card, like) {
    return new Promise((ok) => {
      const w = Math.max(window.innerWidth, 440);
      card.style.transition = "transform .32s ease, opacity .32s";
      card.style.transform = `translateX(${like ? w : -w}px) rotate(${like ? 22 : -22}deg)`;
      card.style.opacity = "0";
      const st = card.querySelector(like ? ".st.yes" : ".st.no");
      if (st) st.style.opacity = 1;
      setTimeout(ok, 300);
    });
  }
  async function swipe(liked, cardEl) {
    if (S.busy || !S.card) return;
    S.busy = true;
    const v = S.card;
    S.lastNo = liked ? 0 : v.id;
    haptic(liked ? "like" : "tap");
    $("#bNo").disabled = true;
    $("#bYes").disabled = true;
    const req = api("swipe", { vacancy_id: v.id, liked }).then((r) => ({ r }), (e) => ({ e }));
    const el = cardEl || $("#top");
    if (el) await flyOut(el, liked);
    const { r, e } = await req;
    S.busy = false;
    if (e) { errToast(e); renderDeck(); return; } // картка повертається на місце
    if (r.swipe === "ok" || r.swipe === "already_liked") {
      if (r.reward_until && S.cand) S.cand.priority_until = r.reward_until;
      const shr = !r.reward_until && r.share && shareDue();
      // ❤ вакансії фірми (анкету вже дозволено показувати) або вакансії GroszykWork, а номера немає → просимо номер
      const tel = !shr && !r.reward_until && (r.firm ? !r.share : r.own) && telDue();
      const ask = !shr && !tel && !r.reward_until && liked && r.swipe === "ok" && inviteDue();
      if (liked && !ask && !shr && !tel && !r.reward_until) toast(t(S.cand && S.cand.hidden ? "liked_hid" : "liked"));
      applyNext(r.next);
      if (r.reward_until) showReward("fr");
      else if (shr) askShare(v.id);
      else if (tel) askTel("", !r.firm);
      else if (ask) askInvite();
      else if (!v.is_repeat && S.card && S.card.is_repeat) setTimeout(() => toast(t("repeats")), liked ? 2300 : 0);
    } else if (r.swipe === "paused") {
      S.status = "paused"; S.card = null;
      if (S.cand) S.cand.paused = true;
      renderDeck();
    } else if (r.swipe === "not_registered" || r.swipe === "no_candidate") {
      boot();
    } else {
      loadNext(); // картка застаріла (напр., відкрито на двох пристроях) — беремо актуальну
    }
  }
  ACT.no = () => swipe(false);
  ACT.yes = () => swipe(true);

  // Фільтр: усі / моє місто / одна категорія
  ACT.filter = () => {
    const cur = (S.cand && S.cand.browse) || "all";
    openSheet(`<h3>${t("f_title")}</h3><div class="opts">
      <button class="opt${cur === "all" ? " on" : ""}" data-act="browse" data-mode="all">${t("f_all")}</button>
      <button class="opt${cur === "city" ? " on" : ""}" data-act="browse" data-mode="city">${t("f_city")} · ${esc(S.cand.city)}</button></div>
      <span class="l">${t("f_cat")}</span>
      <div class="chips">${CATS.map((c) => `<button class="chip${cur === "cat:" + c ? " on" : ""}" data-act="browse" data-mode="cat:${c}">${esc(catLabel(c))}</button>`).join("")}</div>`);
  };
  ACT.browse = async (el) => {
    closeSheet();
    if (S.busy) return;
    S.busy = true;
    S.status = "loading";
    S.card = null;
    renderDeck();
    try {
      const j = await api("browse", { mode: el.dataset.mode });
      S.cand.browse = j.browse;
      const fb = $("#bFilter");
      if (fb) fb.textContent = filterLabel() + " ▾";
      S.busy = false;
      applyNext(j.next);
    } catch (e) {
      S.busy = false;
      errToast(e);
      loadNext();
    }
  };
  ACT.unpause = async (el) => {
    el.disabled = true;
    try {
      const j = await api("settings", { paused: false });
      S.cand = j.candidate;
      loadNext();
    } catch (e) {
      errToast(e);
      el.disabled = false;
    }
  };

  // ───────────────────────── Деталі вакансії і питання ─────────────────────────
  function facts(v) {
    const a = [];
    if (v.salary) a.push(`<span class="pay">${esc(v.salary)}</span>`);
    if (v.schedule) a.push(`<span class="fact">🕐 ${esc(v.schedule)}</span>`);
    if (v.adults_only) a.push(`<span class="fact">${t("v_18")}</span>`);
    if (v.sex) a.push(`<span class="fact">${t("v_" + v.sex)}</span>`);
    if (v.contract) a.push(`<span class="fact">📄 ${esc(t("c_" + v.contract))}</span>`);
    const pq = reqOf(v.polish), eq = reqOf(v.english);
    if (pq) a.push(`<span class="fact">${pq === "none" ? "🗣 " + esc(t("p_none")) : "🇵🇱 " + esc(t("p_from", { l: pq }))}</span>`);
    if (eq && eq !== "none") a.push(`<span class="fact">🇬🇧 ${esc(t("en_from", { l: eq }))}</span>`);
    if (v.housing === true) a.push(`<span class="fact">${t("h_yes")}</span>`);
    if (v.housing === false) a.push(`<span class="fact">${t("h_no")}</span>`);
    return a.join("");
  }
  const ul = (title, arr) => (arr && arr.length ? `<div class="dsec"><b>${title}</b><ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "");
  const detailBody = (v) => `<div class="dt">
      <div class="co">${esc(v.company)} · 📍 ${esc(v.city)}${v.address ? ", " + esc(v.address) : ""}</div>
      <div class="ti">${esc(v.title)}</div><div class="facts">${facts(v)}</div>
      ${v.description ? `<div class="dsec"><b>${t("d_desc")}</b><p>${esc(v.description)}</p></div>` : ""}
      ${ul(t("d_todo"), v.duties)}${ul(t("d_offer"), v.offers)}${ul(t("d_req"), v.requirements)}
      </div>`;
  function openDetail() {
    const v = S.card;
    if (!v) return;
    openLayer(`<div class="body">${galHTML(v)}${detailBody(v)}</div>
      <div class="dacts"><button class="act no" data-act="dNo" aria-label="${esc(t("st_no"))}"><svg><use href="#ix"/></svg></button>` +
      `<button class="btn2" data-act="ask">${t("ask")}</button>` +
      `<button class="act yes" data-act="dYes" aria-label="${esc(t("st_yes"))}"><svg><use href="#ih"/></svg></button></div>`);
  }
  ACT.dNo = () => { closeLayer(); swipe(false); };
  ACT.dYes = () => { closeLayer(); swipe(true); };
  ACT.ask = () => {
    const v = S.card;
    if (!v) return;
    S.askFor = v.id;
    openSheet(`<h3>${t("q_h")}</h3><p>${esc(t("q_for", { t: v.title }))}</p>
      <div class="chips">${["q1", "q2", "q3", "q4"].map((k) => `<button type="button" class="chip" data-act="qQuick">${t(k)}</button>`).join("")}</div>
      <textarea id="qText" maxlength="500" placeholder="${esc(t("q_ph"))}"></textarea>
      <button class="btn" id="qSend" data-act="qSend">${t("q_send")}</button>`);
  };
  ACT.qQuick = (el) => { const ta = $("#qText"); ta.value = el.textContent; ta.focus(); };
  ACT.qSend = async (btn) => {
    const text = $("#qText").value.trim();
    if (text.length < 2) { toast(t("q_empty"), true); return; }
    btn.disabled = true;
    try {
      await api("ask", { vacancy_id: S.askFor, text });
      closeSheet();
      toast(t("q_sent"));
      haptic("like");
    } catch (e) {
      errToast(e);
      btn.disabled = false;
    }
  };

  // ───────────────────────── Профіль і налаштування ─────────────────────────
  const sw = (act, b, s, on) =>
    `<div class="set"><div><b>${b}</b><span>${s}</span></div><button class="sw${on ? " on" : ""}" role="switch" aria-checked="${on}" aria-label="${esc(b)}" data-act="${act}"></button></div>`;
  function renderProfile() {
    const c = S.cand;
    $("#pane").innerHTML = `<div class="body"><div class="pad">
      ${fixBox(c)}<div class="pcard${prioOn(c) || lvlOf(c) >= 5 ? " gold" : ""}"><div class="ava">${avaInner(c.photo)}</div><div><b>${esc(c.name)}, ${esc(c.age)}</b><span>📍 ${esc(c.city)}</span>` +
      `<span class="pst${c.paused ? " off" : c.hidden ? " wait" : ""}">${t(c.paused ? "pr_paused" : c.hidden ? "hid_st" : "pr_active")}</span>${badges(prioOn(c), lvlOf(c), c.badges)}</div>` +
      `<button class="pen" data-act="edit" aria-label="${esc(t("edit"))}">✏️</button></div>
      ${inviteCard(c)}
      <button class="btn2 pvbtn" data-act="pvMe">${t("pv_btn")}</button>
      <div class="list">
        <div class="li"><span>${t("pr_langs")}</span><b>${langsLine(c, "<br>")}${lvNeed(c) ? `<br><button class="link" data-act="lvAsk">${t("lv_add")}</button>` : ""}</b></div>
        <div class="li"><span>${t("pr_cats")}</span><b>${esc((c.categories || []).map(catLabel).join(", "))}</b></div>
        <div class="li"><span>${t("pr_phone")}</span>${c.phone ? `<b>${esc(c.phone)}</b>` : `<button class="link" data-act="phone">${t("phone_share")}</button>`}</div>
        ${c.about ? `<div class="li col"><span>${t("pr_about")}</span><p>${esc(c.about)}</p></div>`
          : `<div class="li"><span>${t("pr_about")}</span><button class="link" data-act="edit">${t("about_add")}</button></div>`}
        <div class="li col"><span>${t("cv_l")}</span><div class="cvb">${cvBox()}</div></div>
        ${S.isAdmin ? `<button class="li go" data-act="myOpen"><span>${t("my_admin")}</span><b>›</b></button>` : ""}
      </div>
      <div class="h4">${t("pr_settings")}</div>
      <div class="list">
        ${sw("bc", t("bc_b"), t("bc_s"), !c.broadcast_off)}
        ${sw("nn", t("nn_b"), esc(t("nn_s", { city: c.city || "" })), !!c.notify_new)}
        ${c.share || S.shrSeen ? sw("shr", t("shr_b"), t("shr_s"), !!c.share) : ""}
        ${sw("pause", t("on_b"), t("on_s"), !c.paused)}
        <div class="set"><div><b>${t("lang_b")}</b></div><div class="seg">${LANGS.map((l) => `<button class="${l === L ? "on" : ""}" data-act="plang" data-l="${l}">${LANG_SHORT[l]}</button>`).join("")}</div></div>
      </div></div></div>`;
  }
  ACT.edit = () => openForm(true);
  // «Анкета на перевірці» / «Онови, будь ласка, анкету»: що саме попросив адмін
  function fixBox(c, btn = true) {
    if (!c || (!c.fix && !c.hidden)) return "";
    const f = c.fix;
    const txt = !f ? t("hid_ok") : f.kind === "own" ? esc(f.text) : t(T[L]["fx_" + f.kind] ? "fx_" + f.kind : "fx_any");
    const act = !f || !btn ? "" : f.kind === "phone" ? `<button class="btn" data-act="phone">${t("phone_share")}</button>` : `<button class="btn" data-act="edit">${t("fix_b")}</button>`;
    return `<div class="fixb"><i aria-hidden="true">${c.hidden ? "🔎" : "✏️"}</i><div><b>${t(c.hidden ? "hid_h" : "fix_h")}</b><span>${txt}</span></div>${act}</div>`;
  }
  async function setting(el, key, val) {
    if (el.dataset.busy) return;
    el.dataset.busy = "1";
    el.classList.toggle("on");
    el.setAttribute("aria-checked", String(el.classList.contains("on")));
    try {
      const j = await api("settings", { [key]: val });
      S.cand = j.candidate;
      if (key === "paused") S.jobsStale = true;
    } catch (e) {
      errToast(e);
    }
    if (S.tab === "profile" && $("#pane")) renderProfile();
  }
  ACT.bc = (el) => setting(el, "broadcast_off", el.classList.contains("on")); // було увімкнено → вимикаємо розсилки
  ACT.pause = (el) => setting(el, "paused", el.classList.contains("on"));     // було активна → вимикаємо анкету
  ACT.nn = (el) => setting(el, "notify_new", !el.classList.contains("on"));   // було вимкнено → підписуємось
  ACT.shr = (el) => { S.shrSeen = true; return setting(el, "share", !el.classList.contains("on")); }; // дозвіл показувати анкету роботодавцям
  async function nnOffFromChat() {
    if (!S.cand.notify_new) { toast(t("nn_was_off"), false, 4000); return; }
    try {
      const j = await api("settings", { notify_new: false });
      S.cand = j.candidate;
      toast(t("nn_offd"), false, 6000);
    } catch (e) {
      errToast(e);
    }
    if (S.tab === "profile" && $("#pane")) renderProfile();
  }

  // ───────────────────────── Запроси друга → ⚡ Пріоритет ─────────────────────────
  // Пріоритет: відгуки людини стоять угорі списку в адміна. Коли видати нагороду, вирішує сервер.
  const prioOn = (c) => !!(c && c.priority_until && Date.parse(c.priority_until) > Date.now());
  const refN = (c) => Number((c && c.ref_count) || 0);
  function prioLeft(iso) {
    const m = Math.max(1, Math.floor((Date.parse(iso) - Date.now()) / 60000));
    return m >= 1440 ? t("prio_dh", { d: Math.floor(m / 1440), h: Math.floor((m % 1440) / 60) }) : t("prio_hm", { h: Math.floor(m / 60), m: m % 60 });
  }
  // Рівень рахує сервер (0 — звичайний, 3 — «Свій», 5 — «Легенда»)
  const ownLvl = (n) => (n >= 5 ? 5 : n >= 3 ? 3 : 0);
  const lvlOf = (c) => (c && c.level !== undefined && c.level !== null ? Number(c.level) : ownLvl(refN(c)));
  // Особливі написи: готові (з перекладом) або свої — "t:🎸 Текст"
  const SPEC = {
    vip: { uk: "⭐ VIP", pl: "⭐ VIP", en: "⭐ VIP", ru: "⭐ VIP" }, ok: { uk: "✅ Перевірено", pl: "✅ Zweryfikowany profil", en: "✅ Verified", ru: "✅ Проверено" },
    taxi: { uk: "🚕 Водій", pl: "🚕 Kierowca", en: "🚕 Driver", ru: "🚕 Водитель" }, cour: { uk: "🛵 Кур'єр", pl: "🛵 Kurier", en: "🛵 Courier", ru: "🛵 Курьер" },
    part: { uk: "🤝 Партнер", pl: "🤝 Partner", en: "🤝 Partner", ru: "🤝 Партнёр" }, test: { uk: "🧪 Тестувальник", pl: "🧪 Tester", en: "🧪 Tester", ru: "🧪 Тестировщик" },
  };
  function badges(prio, lvl, spec, lang = L) {
    const a = [];
    if (prio) a.push(`<i class="bdg">${T[lang].b_prio}</i>`);
    if (lvl >= 5) a.push(`<i class="bdg">${T[lang].b_5}</i>`); else if (lvl >= 3) a.push(`<i class="bdg">${T[lang].b_3}</i>`);
    for (const b of spec || []) {
      const x = String(b).startsWith("t:") ? String(b).slice(2) : SPEC[b] ? SPEC[b][lang] : "";
      if (x) a.push(`<i class="bdg spec">${esc(x)}</i>`);
    }
    return a.length ? `<div class="bdgs">${a.join("")}</div>` : "";
  }
  // «Ще 2 друзі, і ти 🔥 «Свій»» — видно, скільки лишилось до наступної нагороди
  function refGoal(n, lvl = ownLvl(n)) {
    if (lvl >= 5 || lvl < ownLvl(n)) return { uk: "Кожен новий друг, ще +7 днів ⚡", pl: "Każda nowa osoba to +7 dni ⚡", en: "Every new friend is +7 days of ⚡", ru: "Каждый новый друг, ещё +7 дней ⚡" }[L];
    const k = lvl < 3 ? 3 - n : 5 - n;
    const st = t(lvl < 3 ? "b_3" : "b_5");
    if (L === "pl") return `Jeszcze ${k} ${k === 1 ? "osoba" : k < 5 ? "osoby" : "osób"} do: ${st}`;
    if (L === "en") return `${k} more friend${k === 1 ? "" : "s"} to: ${st}`;
    if (L === "ru") return `Ещё ${k} ${k === 1 ? "друг" : k < 5 ? "друга" : "друзей"}, и ты ${st.split(" ")[0]} "${st.split(" ")[1]}"`;
    return `Ще ${k} ${k === 1 ? "друг" : k < 5 ? "друзі" : "друзів"}, і ти ${st.split(" ")[0]} "${st.split(" ")[1]}"`;
  }
  function inviteCard(c) {
    const n = refN(c), on = prioOn(c);
    const timer = on ? `<div class="prio"><div><b>${t("prio_h")}</b><span>${t("prio_p")}</span></div><div class="clock"><b>${prioLeft(c.priority_until)}</b><span>${t("prio_left")}</span></div>` +
      `<div class="pbar"><i style="width:${Math.max(3, Math.min(100, (Date.parse(c.priority_until) - Date.now()) / 6048000))}%"></i></div></div>` : "";
    return timer + `<div class="ivc"><div class="ivct">${coinSvg("rcoin")}<div><b>${t(on || n ? "ivt_card2_h" : "ivt_card_h")}</b>` +
      `<span>${n ? `${t("ivt_have", { n })}. ${refGoal(n, lvlOf(c))}` : t("ivt_card_p")}</span></div></div><button class="btn" data-act="invite">${t(n ? "ivt_again" : "ivt_btn")}</button></div>`;
  }
  // Акції від фірм за приведеного друга. Нова акція: рядок тут + тексти of_<id> і of_<id>_s трьома мовами.
  const OFFERS = [{ id: "taxi", em: "🚕" }];
  ACT.invite = async () => {
    closeSheet();
    openLayer(`<div class="body" id="ivt"><div class="ldr">${waitCoin()}</div></div><div class="foot ivf" id="ivtF"><button class="btn2" data-act="layerClose">${t("pv_close")}</button></div>`);
    let j;
    try {
      j = await api("invite");
    } catch (e) {
      const box = $("#ivt");
      if (box) box.innerHTML = `<div class="empty inl">${coinSvg("")}<h3>${t("err_h")}</h3><p>${esc(errText(e))}</p><button class="btn" data-act="invite">${t("retry")}</button></div>`;
      return;
    }
    S.ivt = j;
    if (S.cand) { S.cand.ref_count = j.ref_count; S.cand.level = j.level; S.cand.priority_until = j.priority_until; }
    const box = $("#ivt"), foot = $("#ivtF");
    if (!box || !foot) return; // людина вже закрила екран
    const n = Number(j.ref_count) || 0, lvl = lvlOf(j);
    const lv = (need, em, h, s, ok = n >= need) => `<div class="lv${ok ? " done" : ""}"><i>${em}</i><div><b>${t(h)}</b><span>${t(s)}</span></div>${ok ? "<em>✓</em>" : ""}</div>`;
    box.innerHTML = `<button class="ivx" data-act="layerClose" aria-label="${esc(t("pv_close"))}">✕</button><div class="pad ivt">${coinSvg("ivcoin")}<div class="h2">${t("ivt_h")}</div><p class="sub">${t("ivt_sub")}</p>
      <div class="prog"><div class="slots">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < n ? "on" : ""}" style="--k:${k}">${k < n ? coinSvg("") : ""}</i>`).join("")}</div><b>${refGoal(n, lvl)}</b>${j.pending ? `<span>${t("ivt_pend", { n: j.pending })}</span>` : ""}</div>
      <div class="lvs">${lv(1, "⚡", "ivt_l1", "ivt_l1s")}${lv(3, "🔥", "ivt_l3", "ivt_l3s", lvl >= 3)}${lv(5, "👑", "ivt_l5", "ivt_l5s", lvl >= 5)}
        <button class="lv ivmore" data-act="ivtMore" aria-expanded="false" aria-controls="ivTerms"><i>💰</i><div><b>${t("ivt_more")}</b><span>${t("ivt_more_s")}</span></div><em>›</em></button></div>
      <div class="lvs ivterms" id="ivTerms" hidden>${OFFERS.map((o) => `<div class="lv cash"><i>${o.em}</i><div><b>${t("of_" + o.id)}</b><span>${t("of_" + o.id + "_s")}</span></div></div>`).join("")}
        <div class="ivrules"><b>${t("ivt_rules")}</b><p>${t("ivt_r1")}</p><p>${t("ivt_r2")}</p></div></div>
      <p class="ivlink" id="ivLink" hidden>${esc(j.link)}</p></div>`;
    foot.innerHTML = `<button class="btn" data-act="ivtSend">${t("ivt_send")}</button><button class="btn2" data-act="ivtCopy">${t("ivt_copy")}</button>`;
  };
  // «💰 Гроші за друзів»: розкриває акції від фірм і умови
  ACT.ivtMore = (btn) => {
    const box = $("#ivTerms"), open = box.hidden;
    box.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) box.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };
  ACT.ivtSend = () => {
    if (!S.ivt) return;
    const url = "https://t.me/share/url?url=" + encodeURIComponent(S.ivt.link) + "&text=" + encodeURIComponent(t("ivt_text"));
    try { if (ver("6.1")) { tg.openTelegramLink(url); return; } } catch { /* нижче */ }
    window.open(url, "_blank");
  };
  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch { /* старий спосіб нижче */ }
    const ta = document.createElement("textarea");
    ta.value = s;
    ta.style.cssText = "position:fixed;left:0;top:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* не вийшло */ }
    ta.remove();
    return ok;
  }
  ACT.ivtCopy = async () => {
    if (!S.ivt) return;
    if (await copyText(S.ivt.link)) { toast(t("ivt_copied")); haptic("like"); return; }
    const el = $("#ivLink");
    if (el) { el.hidden = false; el.scrollIntoView({ block: "center" }); }
    toast(t("ivt_copy_no"), true);
  };

  // Одразу після ❤️: пропонуємо покликати друга (раз на день і лише тим, у кого пріоритету зараз немає)
  function inviteDue() {
    if (!S.cand || !S.cand.registered || S.cand.hidden || prioOn(S.cand) || S.ivtAsked) return false;
    S.ivtAsked = true;
    const day = new Date().toISOString().slice(0, 10);
    try { if (localStorage.getItem("gw_ivt_ask") === day) return false; localStorage.setItem("gw_ivt_ask", day); } catch { /* без пам'яті — раз за відкриття */ }
    return true;
  }
  function askInvite() {
    openSheet(`<div class="nnask"><div class="nnbell">❤️</div><h3>${t("ivta_h")}</h3><p>${t("ivta_p")}</p></div>` +
      `<button class="btn" data-act="invite">${t("ivt_btn")}</button><button class="btn2" style="margin-top:8px" data-act="sheetClose">${t("ivta_no")}</button>`);
  }
  ACT.sheetClose = () => closeSheet();

  // Після ❤️ на вакансію, яку веде роботодавець: питаємо, чи показати йому анкету. «Ні» — не питаємо тиждень
  function shareDue() {
    try { return Date.now() - Number(localStorage.getItem("gw_shr_no") || 0) > 7 * 864e5; } catch { return !S.shrNo; }
  }
  function askShare(vid) {
    openSheet(`<div class="nnask"><div class="nnbell">👔</div><h3>${t("shr_h")}</h3><p>${t("shr_p")}</p></div>` +
      `<button class="btn" data-act="shrYes" data-id="${vid}">${t("shr_yes")}</button><button class="btn2" style="margin-top:8px" data-act="shrNo">${t("shr_no")}</button>`);
  }
  ACT.shrYes = async (el) => {
    if (el.dataset.busy) return;
    el.dataset.busy = "1";
    try {
      const j = await api("share", { vacancy_id: Number(el.dataset.id) });
      if (S.cand) S.cand.share = true;
      haptic("like");
      if (telDue()) { askTel(t(j.shared ? "shr_ok" : "shr_wait")); return; } // одразу просимо номер — у тому ж віконці
      closeSheet();
      toast(t(j.shared ? "shr_ok" : "shr_wait"), false, 3500);
    } catch (e) {
      delete el.dataset.busy;
      errToast(e);
    }
  };
  ACT.shrNo = () => {
    S.shrNo = true;
    try { localStorage.setItem("gw_shr_no", String(Date.now())); } catch { /* без пам'яті — до закриття застосунку */ }
    closeSheet();
    toast(t("liked"));
  };

  // Після ❤️ вакансії фірми або GroszykWork просимо номер: одна кнопка Telegram, номер підставляється сам (Андрій, 2026-12-22).
  // Фірма побачить його, коли візьме анкету. «Пізніше» або відмова у вікні Telegram — не питаємо 3 дні
  function telDue() {
    if (!S.cand || S.cand.phone || S.cand.hidden || !ver("6.9")) return false;
    try { return Date.now() - Number(localStorage.getItem("gw_tel_no") || 0) > 3 * 864e5; } catch { return !S.telNo; }
  }
  function telLater() {
    S.telNo = true;
    try { localStorage.setItem("gw_tel_no", String(Date.now())); } catch { /* без пам'яті — до закриття застосунку */ }
  }
  function askTel(ok, own) { // own — вакансія GroszykWork: дзвонимо ми, а не фірма
    openSheet((ok ? `<div class="telok">${esc(ok)}</div>` : "") +
      `<div class="nnask"><div class="nnbell">📞</div><h3>${t("tel_h")}</h3><p>${t(own ? "tel_po" : "tel_p")}</p></div>` +
      `<button class="btn" data-act="telYes">${t("phone_share")}</button><button class="btn2" style="margin-top:8px" data-act="telNo">${t("tel_no")}</button>`);
  }
  ACT.telYes = () => { telLater(); closeSheet(); ACT.phone(); }; // поділився — номер уже є; відмовився — 3 дні не питаємо
  ACT.telNo = () => { telLater(); closeSheet(); toast(t("liked")); };

  // Святкове віконце, коли нагороду видано
  const STAR = `<svg viewBox="0 0 100 100"><path fill="currentColor" d="M50 4C53 36 62 46 86 50 62 54 53 64 50 96 47 64 38 54 14 50 38 46 47 36 50 4Z"/></svg>`;
  function showReward(kind) { // fr — мене запросили; in — мого друга зараховано
    const c = S.cand, n = refN(c), own = lvlOf(c) === ownLvl(n);
    const k = kind === "fr" ? "rw_fr" : !own ? "rw_in" : n === 5 ? "rw_5" : n === 3 ? "rw_3" : "rw_in";
    const left = c && c.priority_until ? prioLeft(c.priority_until) : "";
    openSheet(`<div class="rwd"><div class="rwc" aria-hidden="true"><i class="rays"></i>${[0, 1, 2, 3, 4, 5, 6, 7].map((x) => `<i class="rst" style="--a:${x * 45 + 12}deg;--r:${x % 2 ? 74 : 92}px;--z:${x % 2 ? 15 : 22}px">${STAR}</i>`).join("")}${coinSvg("rwcoin")}</div>` +
      `<h3>${t(k + "_h")}</h3><p>${t(k + "_p", { t: left })}</p></div><button class="btn" data-act="rwGo">${t("rw_ok")}</button><button class="btn2" style="margin-top:8px" data-act="invite">${t(n ? "ivt_again" : "ivt_btn")}</button>`);
    haptic("like");
  }
  ACT.rwGo = () => { closeSheet(); if (S.tab !== "jobs") { S.tab = "jobs"; renderTabs(); renderPane(); } };
  // Друга зарахували, поки мене не було: при відкритті застосунку святкуємо один раз
  function checkReward() {
    const c = S.cand;
    if (!c || !c.registered) return;
    let was = 0;
    try { was = Number(localStorage.getItem("gw_ref_n") || 0); localStorage.setItem("gw_ref_n", String(refN(c))); } catch { return; }
    if (refN(c) > was && prioOn(c) && !layerEl && !$("#sheet").classList.contains("open")) showReward("in");
  }

  // «👁 Як мене бачить роботодавець» — та сама анкета, що приходить адміну, коли людина лайкає вакансію
  ACT.pvMe = () => {
    const c = S.cand;
    if (!c) return;
    const row = (k, v) => `<div class="li"><span>${k}</span><b>${v}</b></div>`;
    openLayer(`<div class="body">${c.photo ? `<img class="big pvph" src="${esc(c.photo)}" alt="">` : ""}<div class="pad">
      <p class="sub pvsub">${t("pv_sub")}</p>
      <div class="h2">${esc(c.name)}, ${esc(t("pv_age", { n: c.age }))}${Number(c.age) < 18 ? `<i class="warn">16-17</i>` : ""}</div>${badges(prioOn(c), lvlOf(c), c.badges)}
      <div class="list">${c.sex && c.sex !== "x" ? row(t("sex_l"), t("sex_" + c.sex)) : ""}${row(t("pv_langs"), langsLine(c))}${row(t("pv_cats"), esc((c.categories || []).map(catLabel).join(", ")))}` +
      `${row(t("pv_city"), esc(c.city))}${row(t("pv_phone"), c.phone ? esc(c.phone) : t("pv_nophone"))}${row("Telegram", c.username ? "@" + esc(c.username) : t("pv_nonick"))}</div>
      ${c.about ? `<div class="about me">📝 ${esc(c.about)}</div>` : ""}</div></div>
      <div class="dacts"><button class="btn2" data-act="layerClose">${t("pv_close")}</button><button class="btn" data-act="pvEdit">${t("edit")}</button></div>`);
  };
  ACT.pvEdit = () => { closeLayer(); openForm(true); };

  // ── «❤️ Мої відгуки» (у кандидата — вкладка, в адміна — з профілю) ──
  function myItem(x0) {
    // що робить фірма: контакт, співбесіда, беруть на роботу, відмова (через 15 хв), людина сама відмовилась
    const fno = x0.firm === "no" || x0.firm === "self";
    const x = x0.firm ? { ...x0, status: x0.firm === "no" ? "rejected" : x0.firm } : x0;
    const [em, g1, g2] = CAT_LOOK[x.category] || CAT_LOOK.other;
    const why = x.status !== "rejected" ? "" : x0.why ? `: ${esc(x0.why)}` : x.reason && x.reason !== "none" ? `: ${esc(t("r_" + x.reason))}` : "";
    let tail = "";
    if (x.can_relike) tail = `<button class="btn" data-act="relike" data-id="${x.vacancy_id}">${t("relike")}</button>`;
    else if (!fno && x.status === "rejected" && x.active && x.reason !== "filled") tail = `<div class="mnote">${t(x.relike_used ? "relike_used" : "relike_hint")}</div>`;
    return `<div class="myv ${x.status}"><div class="mtop"><span class="mem" style="background:linear-gradient(135deg,${g1},${g2})">${em}</span>` +
      `<div><b>${esc(x.title)}</b><span>${esc(x.company)} · 📍 ${esc(x.city)}</span></div></div>` +
      `<div class="mst">${x.status === "self" ? esc(gx(t("s_self"), S.cand && S.cand.sex)) : t("s_" + x.status)}${why}${x.on && /^\d{4}-\d{2}-\d{2}$/.test(x.on) ? " · " + esc(dayMonth(x.on + "T12:00:00")) : ""}</div>` + (x.active ? "" : `<div class="mnote">${t("s_closed")}</div>`) + tail + `</div>`;
  }
  const myItems = (list) => (list.length ? list.map(myItem).join("")
    : `<div class="empty inl">${coinSvg("")}<h3>${t("my_empty_h")}</h3><p>${t("my_empty_p")}</p>` +
      (S.isAdmin ? "" : `<button class="btn" data-act="tab" data-tab="jobs">${t("my_go")}</button>`) + `</div>`);
  async function fillMy() {
    if (!$("#myList")) return;
    try {
      const j = await api("my_likes");
      const box = $("#myList");
      if (!box) return;
      box.innerHTML = myItems(j.likes || []);
    } catch (e) {
      const box = $("#myList");
      if (box) box.innerHTML = `<div class="empty inl">${coinSvg("")}<h3>${t("err_h")}</h3><p>${esc(errText(e))}</p><button class="btn" data-act="myReload">${t("retry")}</button></div>`;
    }
  }
  const myBody = () => `<div class="h2">${t("my_h")}</div><p class="sub">${t("my_sub")}</p><div id="myList"><div class="ldr">${waitCoin()}</div></div>`;
  function renderMy() {
    $("#pane").innerHTML = `<div class="body"><div class="pad">${myBody()}</div></div>`;
    fillMy();
  }
  ACT.myReload = () => fillMy();
  ACT.myOpen = () => {
    openLayer(`<div class="body"><div class="pad">${myBody()}</div></div><div class="dacts"><button class="btn2" data-act="layerClose">${t("pv_close")}</button></div>`);
    fillMy();
  };
  ACT.relike = async (btn) => {
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      await api("relike", { vacancy_id: Number(btn.dataset.id) });
      toast(t("relike_done"));
      haptic("like");
    } catch (e) {
      errToast(e);
    }
    fillMy();
  };
  ACT.plang = async (el) => {
    const l = el.dataset.l;
    if (l === L) return;
    try {
      await api("set_lang", { lang: l });
      setLang(l);
      S.cand.lang = l;
      S.jobsStale = true; // тексти вакансій — новою мовою
      showMain("profile");
    } catch (e) {
      errToast(e);
    }
  };

  // ───────────────────────── Адмінка (лише адміністратор; лише українською) ─────────────────────────
  const A = {
    tab_vac: "Вакансії", tab_resp: "Відгуки", tab_q: "Питання", tab_ph: "Фото", tab_swipe: "Гортати",
    pf_h: "Фото людей", pf_new: "Нові", pf_wait: "Чекаємо", pf_all: "Усі", pf_pick: "Вибрати", pf_cancel: "Скасувати", pf_more: "Показати ще", pf_x: "Закрити",
    pf_sw: "▶️ Гортати по одному", pf_allok: "✅ Усі тут нормальні", pf_allok_q: "Позначити всі фото на екрані ({n}) як нормальні?", pf_allok_h: "\n\nСхованих серед них: {n}, їх знову буде видно фірмам.",
    pf_none: "👌 Нових фото немає, показую всі", pf_empty: "Фото ще немає", pf_empty_p: "Коли люди заповнять анкети, їхні фото з'являться тут",
    pf_ask: "📸 Попросити інше фото", pf_ok: "✅ Нормальне", pf_keep: "✅ Залишити це фото", pf_mark: "Познач фото, які треба поміняти",
    pf_ask_q: "Попросити поміняти фото: {n}?\n\nАнкету сховаємо від фірм, поки людина не поміняє фото. ❤️ збережуться.",
    pf_waiting: "⏳ Попросив інше фото {a}", pf_reminded: ", нагадав ще раз", pf_hid: "🙈 Анкету сховано від фірм", pf_swapped: "🔁 Поміняли фото після твого прохання",
    pf_blocked: "🔕 Людина заблокувала бота", pf_already: "Уже попросив, чекаю", pf_t_ask: "📸 Попросив. Анкету сховано, поки не поміняє", pf_t_busy: "📸 Попросив. Анкету не ховаю: фірма вже на зв'язку з людиною",
    pf_t_lost: "Анкету сховано, але повідомлення не дійшло", pf_t_many: "📸 Попросив: {n}", pf_t_many_lost: ". Не дійшло: {n}", pf_t_many_busy: ". Не сховано, бо фірма вже на зв'язку: {n}",
    pf_t_ok: "✅ Фото нормальне", pf_t_shown: "✅ Анкету знову видно фірмам", pf_t_oks: "✅ Готово: {n}", pf_t_new: "Людина вже поставила інше фото, показую його", pf_t_gone: "Цієї анкети вже немає", pf_t_err: "Не вийшло, спробуй ще раз",
    pf_no: "ІНШЕ", pf_yes: "НОРМ", pf_sw_no: "📸 Інше фото", pf_sw_ok: "✅ Нормальне", pf_back: "Повернути попереднє", pf_n: "{i} з {n}",
    pf_marked: "Позначив: {n}. Натисни кнопку внизу, щоб попросити", pf_done: "Усе переглянуто 👌",
    vac_h: "Мої вакансії", new: "+ Нова", new_btn: "➕ Додати вакансію", st_active: "активні", st_likes: "нових ❤", st_q: "питання",
    shown: "показується", hidden: "сховано", show_aria: "Показувати людям",
    vac_empty_h: "Ще немає вакансій", vac_empty_p: "Додай першу: люди одразу побачать її, коли гортатимуть",
    t_shown: "👁 Вакансію знову видно людям", t_hidden: "🙈 Вакансію сховано: люди її не бачать",
    del: "🗑 Видалити назавжди", del_q: "Видалити \"{t}\" назавжди?\n\nЗникне разом з нею: ❤️ ({l}), питання ({q}) і фото. Повернути не можна.", t_deleted: "🗑 Вакансію видалено",
    f_new: "Нова вакансія", f_new_sub: "Заповни й опублікуй, люди одразу побачать", f_edit: "Редагувати вакансію", f_edit_sub: "Зміни, що треба, і збережи",
    ph_add: "📷 Додати фото", ph_change: "📷 Змінити фото", ph_rm: "Прибрати фото", ph_full: "📷 Уже 5 фото, це максимум",
    ph_main: "Зробити головним", ph_main_s: "Головне", ph_max: "Максимум 5 фото, додано {n}",
    ph_hint2: "Перше фото: головне, його видно на картці. Решту людина гортає в \"Детальніше\". Можна вибрати кілька одразу",
    e_too_many_photos: "Максимум 5 фото", e_photo_stale: "Фото вже змінились, відкрий вакансію ще раз", e_too_big: "Фото разом завеликі, додай частину, збережи, потім решту", ph_hint: "Без фото буде яскрава картинка за категорією",
    f_title: "Посада", f_co: "Фірма", f_cat: "Категорія", f_city: "Місто", f_addr: "Район / адреса", f_pay: "Зарплата", f_sch: "Графік",
    f_contract: "Договір", f_polish: "🇵🇱 Польська мова", f_housing: "Житло", f_desc: "Про роботу",
    f_duties: "Що робити", f_offers: "Що пропонують", f_requirements: "Вимоги", lines_hint: "Кожен пункт: з нового рядка (до 8 пунктів)",
    ph_title: "Напр.: Бариста, можна без досвіду", ph_co: "Напр.: Кав'ярня \"Зерно\"", ph_city: "Напиши місто", ph_addr: "Напр.: Mokotów, біля метро",
    ph_pay: "28-32 zł/год", ph_sch: "2/2, 8:00-20:00", ph_desc: "Коротко: що за робота і для кого",
    ph_duties: "Готувати каву\nПриймати замовлення", ph_offers: "Навчання 2 тижні\nОбід безкоштовно", ph_requirements: "Від 18 років\nОхайність",
    f_age: "З якого віку", age_18: "Лише 18+", age_16: "З 16 років", f_sex: "Кого шукають", sex_all: "Усіх", sex_f: "👩 Лише дівчат", sex_m: "👨 Лише хлопців",
    sex_warn: "⚠️ У Польщі обирати людей за статтю можна, лише якщо цього справді вимагає сама робота (напр., модель жіночого одягу). Інакше людина може піти в суд і отримати щонайменше мінімальну зарплату.", e_bad_sex: "Обери, кого шукають",
    pl_none: "Не потрібна", pl_from: "від {l}", f_english: "🇬🇧 Англійська мова (за бажанням)", h_yes: "🏠 Є", h_no: "Немає", opt_hint: "Натисни ще раз, щоб зняти вибір",
    pl_hint: "Людям з нижчим рівнем вакансію покажемо, але в анкеті буде позначка ⚠️, щоб не гадати",
    preview: "👁 Зразок", publish: "Опублікувати", save: "Зберегти", saving: "Зберігаю...",
    t_published: "✅ Вакансію опубліковано: люди вже бачать", t_saved: "✅ Зміни збережено", t_tr_wait: "🌐 Переклад ще не готовий: поки всі бачать українською, перекладу сам трохи згодом",
    leave_q: "Вийти без збереження? Зміни пропадуть.",
    dr_back: "📝 Повернув усе, що ти вже заповнив.", dr_reset: "🧹 Почати спочатку", dr_reset_q: "Стерти все, що ти заповнив?", dr_undo: "↩️ Скинути зміни",
    dr_undo_q: "Скинути зміни й повернути вакансію, як була?", dr_nophoto: "Фото не збереглись, додай їх ще раз", dr_sub: "Чернетка, ще не опублікована", dr_go: "✏️ Продовжити",
    dr_rm: "🗑 Стерти", dr_rm_q: "Стерти чернетку \"{t}\"? Повернути не вийде.", dr_noname: "Без назви", dr_kept: "📝 Збережено в чернетку",
    dr_chg: "✏️ Є незбережені зміни", dup: "📋 Дублювати", dup_h: "Копія вакансії", dup_sub: "Усе скопійовано з \"{t}\". Зміни, що треба, і опублікуй.",
    dup_q: "У тебе є чернетка \"{t}\". Стерти її й зробити копію?", dup_wait: "📋 Копіюю...", dup_ok: "📋 Скопійовано, можна змінювати", dup_nophoto: "Не всі фото скопіювались, додай їх ще раз",
    pv_h: "Так люди бачать картку", pv_more: "А так: після \"Детальніше\"", pv_close: "Закрити зразок", pv_title: "Посада",
    e_title: "Напиши посаду: від 2 до 80 знаків", e_co: "Напиши назву фірми", e_cat: "Обери категорію", e_city: "Вкажи місто",
    e_desc: "Задовго: до 600 знаків", e_lines: "До 8 пунктів, кожен до 120 знаків", e_photo_read: "Не вдалося відкрити фото, обери інше",
    resp_h: "Відгуки", rf_new: "Нові", rf_done: "Зв'язався", rf_rej: "Не підійшли", rf_all: "Усі",
    rej: "❌ Не підійшло", rej_is: "Не підійшло", rej_h: "Чому не підійшло?", rej_sub: "Людині прийде ввічливе повідомлення її мовою (з причиною, якщо обереш)",
    rr_polish: "🇵🇱 Потрібна польська", rr_experience: "🛠 Потрібен досвід", rr_filled: "✅ Вже знайшли людину", rr_schedule: "🕐 Не підходить графік / вік", rr_none: "Без причини",
    inv: "💌 Запросити знову", inv_q: "Запросити знову? Людині прийде: \"Гарні новини! Ми хочемо розглянути тебе ще раз\"",
    t_rej: "❌ Позначено: людині надіслано ввічливе повідомлення", t_inv: "💌 Запрошення надіслано", t_nd: "Збережено, але людині не доставлено: {e}",
    by_fr: "🤝 Від друга", tag_re: "🔁 повторно", tag_inv: "💌 запрошено", resp_empty_rej: "Тут порожньо", resp_empty_rej_p: "Сюди потрапляють відгуки з позначкою \"❌ Не підійшло\"",
    e_already_rejected: "Уже позначено: онови список", e_bad_reason: "Обери причину",
    resp_empty_new: "Нових відгуків немає", resp_empty: "Тут поки порожньо", resp_empty_p: "Коли людина натисне ❤ на вакансії, вона з'явиться тут",
    resp_empty_done: "Ще нікого не позначено", resp_empty_done_p: "Натисни \"✓ Позначити: зв'язався\" під відгуком, і він з'явиться тут",
    call: "📞 Подзвонити", no_phone: "без номера", write: "💬 Написати", no_nick: "без @ніка",
    mark: "✓ Позначити: зв'язався", marked: "✓ Зв'язався (натисни, щоб зняти)", photo_aria: "Збільшити фото", close: "Закрити",
    q_h: "Питання", q_sub: "Твоя відповідь прийде людині в чат з ботом", qf_open: "Без відповіді", qf_all: "Усі",
    q_empty: "Питань немає", q_empty_p: "Тут з'являться питання людей про вакансії",
    about_v: "про", reply_ph: "Відповідь...", send: "Надіслати", reply_empty: "Напиши відповідь 🙂",
    delivered: "✓ надіслано в чат бота", not_delivered: "⚠️ не доставлено",
    t_answered: "✅ Відповідь надіслано людині", t_not_delivered: "Відповідь збережено, але людині не доставлено", t_already: "На це питання вже відповіли",
    in_review: "🏢 ⏳ фірма чекає перевірки", rejected_f: "🏢 ❌ відхилено",
    e_in_review: "Ця вакансія від фірми ще не перевірена, натисни \"✅ Схвалити\" в чаті з ботом",
    e_forbidden: "Це лише для адміністратора", e_bad_vacancy: "Вакансію не знайдено, онови список", e_not_found: "Не знайдено: онови список",
    e_bad_answer: "Відповідь задовга (до 1000 знаків)", e_bad_request: "Щось не так із запитом, онови сторінку",
  };
  const CONTRACTS = ["uop", "zlecenie", "b2b", "none"];
  const POLISH = ["none", "A2", "B1", "B2", "C1"];
  const reqLabel = (c) => (c === "none" ? A.pl_none : A.pl_from.replace("{l}", c));
  const SPOKEN_SHORT = { uk: "UA", pl: "PL", en: "EN", ru: "RU", other: "інша" };
  // Польська нижча, ніж просить вакансія (для Андрія в "Відгуках")
  const pLow = (r) => { const rq = reqOf(r.need_pl); if (!rq || rq === "none") return false; const lv = (r.languages || []).includes("pl") ? (r.lang_levels || {}).pl : null; return !(r.languages || []).includes("pl") || (!!lv && LEVELS.indexOf(lv) < LEVELS.indexOf(rq)); };
  const aErrText = (e) => { const k = "e_" + ((e && e.code) || "server"); return A[k] || T[FL()][k] || T[FL()].e_server; };
  const aErrToast = (e) => { toast(aErrText(e), true); haptic("err"); };
  function ago(iso) {
    const d = new Date(iso);
    const s = (Date.now() - d.getTime()) / 1000;
    if (!isFinite(s)) return "";
    if (s < 90) return "щойно";
    if (s < 3600) return Math.round(s / 60) + " хв тому";
    if (s < 86400) return Math.round(s / 3600) + " год тому";
    if (s < 2 * 86400) return "вчора";
    if (s < 7 * 86400) return Math.floor(s / 86400) + " дн. тому";
    return d.toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "2-digit" });
  }
  function humanErr(s) {
    if (/blocked/i.test(s)) return "людина заблокувала бота";
    if (/chat not found/i.test(s)) return "людина ще не писала боту";
    if (/deactivated/i.test(s)) return "акаунт видалено";
    return s;
  }
  function setCounts(c) {
    if (!c) return;
    S.admin = { ...(S.admin || {}), new_likes: c.new_likes, open_questions: c.open_questions, new_photos: c.new_photos };
    renderTabs();
  }
  function autoGrow(ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 2, 180) + "px"; }
  function closingConfirm(on) { try { if (ver("6.2")) (on ? tg.enableClosingConfirmation() : tg.disableClosingConfirmation()); } catch { /* старий Telegram */ } }
  let asking = false;
  function confirmBox(msg) {
    if (asking) return Promise.resolve(false);
    asking = true;
    return new Promise((ok) => {
      const done = (r) => { asking = false; ok(!!r); };
      try { if (ver("6.2")) { tg.showConfirm(msg, done); return; } } catch { /* нижче */ }
      done(window.confirm(msg));
    });
  }
  const admPane = (html) => { const p = $("#pane"); if (p) p.innerHTML = `<div class="body"><div class="pad">${html}</div></div>`; };
  let admSeq = 0; // щоб відповідь сервера для старої вкладки не намалювалась поверх нової
  async function admLoad(tab, title, action, data, retryAct) {
    const my = ++admSeq;
    admPane(`<div class="h2">${title}</div><div class="ldr">${waitCoin()}</div>`);
    try {
      const j = await api(action, data);
      return my === admSeq && S.tab === tab ? j : null;
    } catch (e) {
      if (my === admSeq && S.tab === tab) {
        admPane(`<div class="h2">${title}</div><div class="empty inl">${coinSvg("")}<h3>${t("err_h")}</h3><p>${esc(aErrText(e))}</p><button class="btn" data-act="${retryAct}">${t("retry")}</button></div>`);
      }
      return null;
    }
  }
  ACT.admReload = () => renderPane();

  // ── Мої вакансії ──
  // Якими мовами вакансію вже видно: українська завжди, решту перекладає сервер
  const trTag = (ls) => { const l = (ls || []).map((x) => x.toUpperCase()); return l.length === 3 ? "🌐 PL EN RU" : l.length ? "🌐 " + l.join(" ") + ", решта скоро" : "🌐 поки лише UA"; };
  async function renderAdmVac() {
    const j = await admLoad("adm-vac", A.vac_h, "adm_vacancies", {}, "admReload");
    if (!j) return;
    S.vacs = j.vacancies || [];
    setCounts(j.stats);
    drawAdmVac();
  }
  function vacThumb(v) {
    const [em, g1, g2] = CAT_LOOK[v.category] || CAT_LOOK.other;
    return `<div class="thumb" style="background:linear-gradient(135deg,${g1},${g2})">${em}${v.photo ? `<img src="${esc(v.photo)}" alt="">` : ""}</div>`;
  }
  function vItem(v) {
    const nl = v.new_likes ? ` <em>+${v.new_likes}</em>` : "", nq = v.open_questions ? ` <em>+${v.open_questions}</em>` : "";
    return `<div class="vi${v.is_active ? "" : " off"}" data-act="vEdit" data-id="${v.id}">${vacThumb(v)}
      <div class="t"><b>${esc(v.title)}</b><span>${esc(v.company)} · ${esc(v.city)} · ${v.adults_only ? "18+" : "з 16"} · ${trTag(v.langs)}${v.sex ? " · " + (v.sex === "f" ? "👩" : "👨") : ""}</span>
      <div class="n">❤ ${v.likes}${nl} · 💬 ${v.questions}${nq} · ${v.is_active ? A.shown : A.hidden}${v.review === "pending" ? " · " + A.in_review : v.review === "rejected" && !v.is_active ? " · " + A.rejected_f : ""}</div>${vMarks(v)}${dupBtn(v)}</div>
      <button class="sw${v.is_active ? " on" : ""}" role="switch" aria-checked="${v.is_active}" aria-label="${esc(A.show_aria)}" data-act="vTgl" data-id="${v.id}"></button></div>`;
  }
  function drawAdmVac() {
    const vs = S.vacs || [], n = S.admin || {};
    admPane(`<div class="ahead"><div class="h2">${A.vac_h}</div><button class="pill" data-act="vNew">${A.new}</button></div>
      <div class="stats">
        <div class="stat"><b id="stActive">${vs.filter((v) => v.is_active).length}</b><span>${A.st_active}</span></div>
        <button class="stat" data-act="tab" data-tab="adm-resp"><b>${n.new_likes || 0}</b><span>${A.st_likes}</span></button>
        <button class="stat" data-act="tab" data-tab="adm-q"><b>${n.open_questions || 0}</b><span>${A.st_q}</span></button>
      </div>` +
      vDraftCard() + (vs.length ? vs.map(vItem).join("")
        : `<div class="empty inl">${coinSvg("")}<h3>${A.vac_empty_h}</h3><p>${A.vac_empty_p}</p><button class="btn" data-act="vNew">${A.new_btn}</button></div>`));
  }
  const vacById = (id) => (S.vacs || []).find((x) => x.id === Number(id));
  ACT.vTgl = async (el) => {
    const v = vacById(el.dataset.id);
    if (!v || el.dataset.busy) return;
    el.dataset.busy = "1";
    const to = !v.is_active;
    el.classList.toggle("on", to);
    try {
      await api("adm_vacancy_toggle", { id: v.id, active: to });
      v.is_active = to;
      toast(to ? A.t_shown : A.t_hidden);
    } catch (e) {
      aErrToast(e);
    }
    const row = $(`.vi[data-id="${v.id}"]`);
    if (row) row.outerHTML = vItem(v);
    const st = $("#stActive");
    if (st) st.textContent = String((S.vacs || []).filter((x) => x.is_active).length);
  };
  ACT.vEdit = (el) => { const v = vacById(el.dataset.id); if (v) openVac(v); };
  ACT.vNew = () => openVac(null);

  // ── Чернетка вакансії: нова одна, правки в кожної вакансії свої ──
  const vKey = (id) => (BIZ ? "bvac:" : "avac:") + (id || "new");
  const vList = () => (BIZ ? S.bvacs : S.vacs) || [];
  const vFind = (id) => vList().find((x) => x.id === Number(id));
  const vNewPre = () => (BIZ && S.firm ? { company: S.firm.name } : null);
  const vHead = (v) => drHash([v.title, v.company, v.city, v.category, v.address || "", v.description || ""]);
  const vSig = (v) => drHash([v.title, v.company, v.category, v.city, v.address, v.salary, v.schedule, v.description, v.contract, v.polish, v.english, v.housing, v.adults_only, v.sex,
    v.duties, v.offers, v.requirements, (v.gallery || []).length]);
  function vKeep(files) {
    const f = S.vform;
    if (!f || !$("#vTitle")) return false;
    const val = (id) => $(id).value, k = vKey(f.id);
    const v = {
      title: val("#vTitle"), company: val("#vCo"), address: val("#vAddr"), salary: val("#vPay"), schedule: val("#vSch"), description: val("#vDesc"),
      category: f.category, city: f.other ? val("#vCityI") : f.city, contract: f.contract, polish: f.polish, english: f.english, housing: f.housing,
      adults_only: f.adults, sex: f.sex === "all" ? null : f.sex,
    };
    for (const x of ["duties", "offers", "requirements"]) v[x] = val("#v_" + x).split("\n");
    // порожню нову форму не зберігаємо
    if (!f.id && !f.gal.length && ![v.title, v.address, v.salary, v.schedule, v.description, v.category, v.city, ...v.duties, ...v.offers, ...v.requirements].some((x) => String(x).trim())) { drDrop(k); return true; }
    if (files) { f.g = true; f.gs = false; }
    if (f.g && !f.gs) { f.gs = true; drSaveFiles(k, f.gal.map((g) => (g.data ? drPack(g.data) : { old: g.old }))); }
    return drPut(k, { v, g: f.g ? 1 : 0, sig: f.sig || undefined });
  }
  async function openVac(v) {
    const k = vKey(v && v.id), d = drGet(k);
    if (!d || (v && d.sig !== vSig(v))) { if (d) drDrop(k); viewVacForm(v, v ? null : vNewPre()); return; } // вакансію змінили деінде
    let gal = null, lost = false;
    if (d.g) {
      try { gal = await Promise.all((await drFiles(k)).map(async (f) => (f.bytes ? { data: await drUnpack(f) } : { old: f.old, url: v.gallery[f.old] }))); } catch { lost = true; }
    }
    viewVacForm(v, { ...(v || {}), ...d.v, ...(gal ? { gal } : {}) }, { draft: true });
    S.vform.g = !!gal;
    S.vform.gs = true;
    if (lost) toast(A.dr_nophoto, true, 5000);
  }
  ACT.vReset = async () => {
    const f = S.vform;
    if (!f || S.busy || !(await confirmBox(f.id ? A.dr_undo_q : A.dr_reset_q))) return;
    drDrop(vKey(f.id));
    closingConfirm(false);
    openVac(f.id ? vFind(f.id) : null);
  };
  // Незавершена нова вакансія. Якщо її вже надіслано (застосунок закрили посеред надсилання), чернетка зайва
  function vDraftNew() {
    const d = drGet(vKey());
    if (d && d.sent && vList().some((v) => v.id > d.sent.m && vHead(v) === d.sent.h)) { drDrop(vKey()); return null; }
    return d;
  }
  const drName = (d) => String(d.v.title || "").trim() || A.dr_noname;
  function vDraftCard() {
    const d = vDraftNew();
    if (!d) return "";
    return `<div class="vi drf" data-act="vGoOn">${vacThumb({ category: d.v.category })}<div class="t"><b>${esc(drName(d))}</b><span>${A.dr_sub}</span>
      <div class="drbt"><button type="button" class="mini" data-act="vGoOn">${A.dr_go}</button><button type="button" class="mini ghost" data-act="vWipe">${A.dr_rm}</button></div></div></div>`;
  }
  const vRedraw = () => { if (BIZ) bizHome(); else drawAdmVac(); };
  ACT.vGoOn = () => (BIZ ? ACT.bNew() : ACT.vNew());
  ACT.vWipe = async () => {
    const d = vDraftNew();
    if (d && !(await confirmBox(A.dr_rm_q.replace("{t}", () => drName(d))))) return;
    drDrop(vKey());
    vRedraw();
  };
  const vMarks = (v) => { const d = drGet(vKey(v.id)); return d && d.sig === vSig(v) ? `<div class="n">${A.dr_chg}</div>` : ""; };

  // ── 📋 Дублювати: нова вакансія, у якій уже все заповнено, разом з фото ──
  const dupBtn = (v) => `<button type="button" class="mini ghost dupb" data-act="vDup" data-id="${v.id}">${A.dup}</button>`;
  async function grabPhoto(url) {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error("photo " + r.status);
    const b = await r.blob();
    return /^image\/(jpeg|png|webp)$/.test(b.type) ? readUrl(b) : shrink(b);
  }
  const grabAll = (v) => Promise.all((v.gallery && v.gallery.length ? v.gallery : v.photo ? [v.photo] : [])
    .map((u) => (u ? Promise.race([grabPhoto(u), sleep(15000).then(() => null)]).catch(() => null) : null)));
  ACT.vDup = async (el) => {
    let v = vFind(el.dataset.id);
    if (!v || S.busy || bFull()) return;
    const d = vDraftNew();
    if (d && !(await confirmBox(A.dup_q.replace("{t}", () => drName(d))))) return;
    S.busy = true;
    el.disabled = true;
    toast(A.dup_wait, false, 20000);
    let pics = await grabAll(v);
    if (pics.includes(null)) { // посилання на фото живе годину: беремо свіже
      try {
        const nv = ((await api(BIZ ? "biz_me" : "adm_vacancies")).vacancies || []).find((x) => x.id === v.id);
        if (nv) { v = nv; pics = await grabAll(v); }
      } catch { /* без фото, решта скопіюється */ }
    }
    S.busy = false;
    el.disabled = false;
    if (S.vform || !el.isConnected) { $("#toast").classList.remove("show"); return; } // поки копіювалось, людина вже відкрила інше
    drDrop(vKey());
    const gal = pics.filter(Boolean).map((data) => ({ data }));
    viewVacForm(null, { ...v, gal }, { dup: v.title });
    S.vform.g = gal.length > 0;
    if (gal.length < pics.length) toast(A.dup_nophoto, true, 5000); else toast(A.dup_ok);
  };

  // ── Нова вакансія / редагування ──
  function viewVacForm(v, pre, o = {}) {
    const e = pre || v || {};
    const other = !!e.city && !CITIES.includes(e.city);
    S.vform = {
      id: (v && v.id) || null, sig: v ? vSig(v) : "", g: false, gs: false, category: e.category || "",
      gal: e.gal || (e.gallery || (e.photo ? [e.photo] : [])).map((url, i) => ({ old: i, url })),
      city: e.city || "", other, contract: e.contract || null, polish: reqOf(e.polish), english: reqOf(e.english),
      housing: typeof e.housing === "boolean" ? e.housing : null, adults: v || "adults_only" in e ? !!e.adults_only : true, sex: e.sex || "all", dirty: false,
    };
    const f = S.vform;
    const one = (key, val, label) => `<button type="button" class="chip${f[key] === val ? " on" : ""}" data-act="vOne" data-k="${key}" data-v="${esc(String(val))}">${esc(label)}</button>`;
    const inp = (id, fid, label, max, val, ph, req) =>
      `<div class="fld" id="${fid}"><label class="l" for="${id}">${label}${req ? " *" : ""}</label><input id="${id}" maxlength="${max}" value="${esc(val)}" placeholder="${esc(ph)}"><div class="err"></div></div>`;
    screen(`<div class="scr"><div class="body"><div class="pad">
      <div class="h2">${v ? A.f_edit : o.dup ? A.dup_h : A.f_new}</div><p class="sub">${v ? A.f_edit_sub : o.dup ? esc(A.dup_sub.replace("{t}", () => o.dup)) : A.f_new_sub}</p>
      ${o.draft ? drBar(A.dr_back, v ? A.dr_undo : A.dr_reset, "vReset") : ""}
      <div class="fld" id="vPhoto"><button type="button" class="upload" id="vUp" data-act="vPick"></button><div class="uprow" id="vUpRow"></div><div class="err"></div></div>
      ${inp("vTitle", "vfTitle", A.f_title, 80, e.title, A.ph_title, true)}
      ${inp("vCo", "vfCo", A.f_co, 80, e.company, A.ph_co, true)}
      <div class="fld" id="vfCat"><span class="l">${A.f_cat} *</span><div class="chips">${CATS.map((c) => one("category", c, CAT_LABEL[FL()][c])).join("")}</div><div class="err"></div></div>
      <div class="fld" id="vfCity"><span class="l">${A.f_city} *</span><div class="chips">${CITIES.map((c) => `<button type="button" class="chip${!other && f.city === c ? " on" : ""}" data-act="vCity" data-v="${esc(c)}">${esc(c)}</button>`).join("")}` +
      `<button type="button" class="chip${other ? " on" : ""}" data-act="vCityOther">${T[FL()].city_other}</button></div>
        <input class="other" id="vCityI" maxlength="40" placeholder="${esc(A.ph_city)}" value="${esc(other ? f.city : "")}"${other ? "" : " hidden"}><div class="err"></div></div>
      ${inp("vAddr", "vfAddr", A.f_addr, 120, e.address, A.ph_addr)}
      <div class="half">${inp("vPay", "vfPay", A.f_pay, 60, e.salary, A.ph_pay)}${inp("vSch", "vfSch", A.f_sch, 80, e.schedule, A.ph_sch)}</div>
      <div class="fld"><span class="l">${A.f_age}</span><div class="chips">${one("adults", true, A.age_18)}${one("adults", false, A.age_16)}</div></div>
      <div class="fld"><span class="l">${A.f_sex}</span><div class="chips">${["all", "f", "m"].map((x) => one("sex", x, A["sex_" + x])).join("")}</div><div class="hint warnh" id="vSexW"${f.sex === "all" ? " hidden" : ""}>${A.sex_warn}</div></div>
      <div class="fld"><span class="l">${A.f_contract}</span><div class="chips">${CONTRACTS.filter((c) => !BIZ || c !== "none").map((c) => one("contract", c, T[FL()]["c_" + c])).join("")}</div></div>
      <div class="fld"><span class="l">${A.f_polish}</span><div class="chips">${POLISH.map((c) => one("polish", c, reqLabel(c))).join("")}</div><div class="hint">${A.pl_hint}</div></div>
      <div class="fld"><span class="l">${A.f_english}</span><div class="chips">${POLISH.map((c) => one("english", c, reqLabel(c))).join("")}</div><div class="hint">${A.opt_hint}</div></div>
      <div class="fld"><span class="l">${A.f_housing}</span><div class="chips">${one("housing", true, A.h_yes)}${one("housing", false, A.h_no)}</div><div class="hint">${A.opt_hint}</div></div>
      <div class="fld" id="vfDesc"><label class="l" for="vDesc">${A.f_desc}</label><textarea id="vDesc" maxlength="600" placeholder="${esc(A.ph_desc)}">${esc(e.description)}</textarea><div class="err"></div></div>
      ${["duties", "offers", "requirements"].map((k) => `<div class="fld" id="vf_${k}"><label class="l" for="v_${k}">${A["f_" + k]}</label>` +
        `<textarea id="v_${k}" placeholder="${esc(A["ph_" + k])}">${esc((e[k] || []).join("\n"))}</textarea><div class="hint">${A.lines_hint}</div><div class="err"></div></div>`).join("")}
      ${v && !BIZ ? `<button type="button" class="btn2 bdel" data-act="vDel">${A.del}</button>` : ""}
    </div></div>
    <div class="foot two-btn"><button class="btn2" data-act="vPrev">${A.preview}</button><button class="btn" id="vSave" data-act="vSave">${v ? A.save : A.publish}</button></div></div>`, vfBack);
    upPaint();
    if (o.draft) f.dirty = true;
  }
  async function vfBack() {
    const f = S.vform;
    if (f && f.dirty && f.id) { // правки готової вакансії: вийти = відмовитись від них
      if (!(await confirmBox(A.leave_q))) return;
      drDrop(vKey(f.id));
    } else if (f && f.dirty && drGet(vKey())) toast(A.dr_kept); // нова: лишається чернеткою, без зайвих питань
    if (BIZ) bizHome(); else showMain("adm-vac");
  }
  function vDirty(files) {
    const f = S.vform;
    if (!f) return;
    f.dirty = true;
    closingConfirm(!vKeep(files)); // зберегти не вийшло (приватний режим): тоді Telegram перепитає перед закриттям
  }
  function upPaint() {
    const f = S.vform, b = $("#vUp");
    if (!f || !b) return;
    const [em, g1, g2] = CAT_LOOK[f.category] || CAT_LOOK.other;
    const n = f.gal.length, src = n ? gSrc(f.gal[0]) : null;
    b.style.background = `linear-gradient(135deg,${g1},${g2})`;
    b.innerHTML = `<i>${f.category ? em : "🖼"}</i>` + (src ? `<img src="${esc(src)}" alt="">` : "") +
      `<span>${n >= VPH_MAX ? A.ph_full : A.ph_add + (n ? ` (${n}/${VPH_MAX})` : "")}</span>`;
    $("#vUpRow").innerHTML = n
      ? `<div class="vths">${f.gal.map((g, i) => `<div class="vth${i ? "" : " main"}">${gSrc(g) ? `<img src="${esc(gSrc(g))}" alt="">` : "<i>🖼</i>"}` +
          (i ? `<button type="button" class="vmain" data-act="vPhMain" data-i="${i}" aria-label="${esc(A.ph_main)}">⭐</button>` : `<em>⭐ ${A.ph_main_s}</em>`) +
          `<button type="button" class="vrm" data-act="vPhRm" data-i="${i}" aria-label="${esc(A.ph_rm)}">✕</button></div>`).join("")}</div><span class="hint">${A.ph_hint2}</span>`
      : `<span class="hint">${A.ph_hint}</span>`;
  }
  const VPH_MAX = 5;
  const gSrc = (g) => g.data || g.url || null;
  ACT.vPick = () => {
    const f = S.vform;
    if (!f) return;
    if (f.gal.length >= VPH_MAX) { toast(A.ph_full); return; }
    const i = $("#file");
    i.multiple = true;
    i.click();
  };
  ACT.vPhRm = (el) => { const f = S.vform; if (!f) return; f.gal.splice(Number(el.dataset.i), 1); upPaint(); vDirty(true); };
  ACT.vPhMain = (el) => {
    const f = S.vform;
    if (!f) return;
    const [g] = f.gal.splice(Number(el.dataset.i), 1);
    if (g) f.gal.unshift(g);
    upPaint();
    vDirty(true);
  };
  ACT.vOne = (el) => {
    const f = S.vform;
    if (!f) return;
    const k = el.dataset.k;
    const val = k === "housing" || k === "adults" ? el.dataset.v === "true" : el.dataset.v;
    if (!["category", "adults", "sex"].includes(k) && f[k] === val) { f[k] = null; el.classList.remove("on"); } // необов'язкове — можна зняти
    else { f[k] = val; markOne(el); }
    if (k === "category") { clearErr("vfCat"); upPaint(); }
    if (k === "sex") $("#vSexW").hidden = val === "all";
    vDirty();
  };
  ACT.vCity = (el) => { const f = S.vform; if (!f) return; f.other = false; f.city = el.dataset.v; $("#vCityI").hidden = true; markOne(el); clearErr("vfCity"); vDirty(); };
  ACT.vCityOther = (el) => { const f = S.vform; if (!f) return; f.other = true; markOne(el); const i = $("#vCityI"); i.hidden = false; i.focus(); clearErr("vfCity"); vDirty(); };
  const one1 = (s) => s.trim().replace(/\s+/g, " ");
  const linesOf = (id) => $(id).value.split("\n").map(one1).filter(Boolean);
  function vDraft() {
    const f = S.vform;
    return {
      category: f.category, city: one1(f.other ? $("#vCityI").value : f.city),
      title: one1($("#vTitle").value), company: one1($("#vCo").value), address: one1($("#vAddr").value),
      salary: one1($("#vPay").value), schedule: one1($("#vSch").value),
      description: $("#vDesc").value.trim().replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n"),
      contract: f.contract, polish: f.polish, english: f.english, housing: f.housing, adults_only: f.adults, sex: f.sex === "all" ? null : f.sex,
      duties: linesOf("#v_duties"), offers: linesOf("#v_offers"), requirements: linesOf("#v_requirements"),
    };
  }
  function vCheck(d) {
    const errs = [];
    if (d.title.length < 2 || d.title.length > 80) errs.push(["vfTitle", A.e_title]);
    if (!d.company.length || d.company.length > 80) errs.push(["vfCo", A.e_co]);
    if (!CATS.includes(d.category)) errs.push(["vfCat", A.e_cat]);
    if (d.city.length < 2 || d.city.length > 40) errs.push(["vfCity", A.e_city]);
    if (d.description.length > 600) errs.push(["vfDesc", A.e_desc]);
    for (const k of ["duties", "offers", "requirements"]) if (d[k].length > 8 || d[k].some((x) => x.length > 120)) errs.push(["vf_" + k, A.e_lines]);
    return errs;
  }
  const VKEY = { vfTitle: "title", vfCo: "company", vfCat: "category", vfCity: "vcity" };
  const vMiss = (errs) => [...new Set(errs.map(([id]) => VKEY[id] || "text"))];
  ACT.vSave = async (btn) => {
    const f = S.vform;
    if (!f || S.busy) return;
    const d = vDraft();
    const errs = vCheck(d);
    if (errs.length) {
      if (BIZ && !f.id) sendStage("vac", vMiss(errs), true);
      errs.forEach(([id, m]) => setErr(id, m));
      scrollToErr(errs[0][0]);
      haptic("err");
      return;
    }
    S.busy = true;
    btn.disabled = true;
    btn.textContent = A.saving;
    const dk = vKey(f.id), kept = !f.id && drGet(dk);
    if (kept) drPut(dk, { ...kept, sent: { h: vHead(d), m: Math.max(0, ...vList().map((x) => x.id)) } });
    try {
      const j = await api(BIZ ? "biz_vacancy_save" : "adm_vacancy_save", {
        ...d, id: f.id || undefined, address: d.address || null, salary: d.salary || null, schedule: d.schedule || null,
        description: d.description || null, gallery: f.gal.map((g) => (g.data ? { data: g.data } : { old: g.old })),
      });
      S.busy = false;
      drDrop(dk); // надіслано: чернетка вже не потрібна
      if (BIZ) { // фірма: вакансія пішла на перевірку
        const list = S.bvacs || [], nv = j.vacancy, i = nv ? list.findIndex((x) => x.id === nv.id) : -1;
        if (nv) { if (i >= 0) list[i] = nv; else list.unshift(nv); }
        S.bvacs = list;
        toast(B.t_sent, false, 4500);
        haptic("like");
        bizHome();
        return;
      }
      toast(j.created ? A.t_published : A.t_saved);
      if (j.langs && j.langs.length < 3) toastNext(A.t_tr_wait, 4000); // DeepL не відповів — сервер доперекладе сам
      haptic("like");
      showMain("adm-vac");
      return;
    } catch (e) {
      const FIELD = {
        bad_title: "vfTitle", bad_company: "vfCo", bad_category: "vfCat", bad_city: "vfCity", bad_address: "vfAddr", bad_salary: "vfPay",
        bad_schedule: "vfSch", bad_description: "vfDesc", bad_duties: "vf_duties", bad_offers: "vf_offers", bad_requirements: "vf_requirements",
        photo_big: "vPhoto", photo_type: "vPhoto", photo_bad: "vPhoto", too_many_photos: "vPhoto", photo_stale: "vPhoto", too_big: "vPhoto",
      };
      if (FIELD[e.code]) { setErr(FIELD[e.code], aErrText(e)); scrollToErr(FIELD[e.code]); haptic("err"); } else aErrToast(e);
    }
    S.busy = false;
    btn.disabled = false;
    btn.textContent = f.id ? A.save : A.publish;
  };
  // «🗑 Видалити назавжди» (лише адмін): перепитуємо один раз
  ACT.vDel = async (btn) => {
    const f = S.vform, v = f && vacById(f.id);
    if (!f || !f.id || S.busy) return;
    const q = A.del_q.replace("{t}", v ? v.title : "#" + f.id).replace("{l}", v ? v.likes : 0).replace("{q}", v ? v.questions : 0);
    if (!(await confirmBox(q))) return;
    S.busy = true;
    btn.disabled = true;
    try {
      await api("adm_vacancy_delete", { id: f.id });
      drDrop(vKey(f.id));
      S.vacs = (S.vacs || []).filter((x) => x.id !== f.id);
      S.vform = null;
      closingConfirm(false);
      S.busy = false;
      toast(A.t_deleted);
      haptic("tap");
      showMain("adm-vac");
      return;
    } catch (e) {
      aErrToast(e);
    }
    S.busy = false;
    btn.disabled = false;
  };
  // «👁 Зразок» — картка й деталі так, як побачать люди
  ACT.vPrev = () => {
    const f = S.vform;
    if (!f) return;
    const d = vDraft();
    const v = {
      ...d, category: d.category || "other", city: d.city || "-", title: d.title || A.pv_title, company: d.company || "-",
      photo: f.gal.length ? gSrc(f.gal[0]) : null, photos: f.gal.map(gSrc).filter(Boolean), is_repeat: false,
    };
    openLayer(`<div class="body"><div class="pad"><div class="pvh">${A.pv_h}</div><div class="pvcard"><div class="card">${cardHTML(v)}</div></div>
      <div class="pvh">${A.pv_more}</div></div>${galHTML(v)}${detailBody(v)}</div>
      <div class="dacts"><button class="btn2" data-act="layerClose">${A.pv_close}</button></div>`);
    fitDesc();
  };
  ACT.layerClose = () => closeLayer();

  // ───────────────────────── 🏢 Кабінет фірми (застосунок, відкритий з @GroszykBizBot) ─────────────────────────
  // Фірма реєструється, подає вакансії тією самою формою, що й адмін (тексти — її мовою: українська або польська),
  // бачить статус перевірки й цифри, ховає / показує вакансії. Анкети людей після ❤️ приходять їй у чат з ботом.
  const BT = {
    uk: {
      reg_h: "Реєстрація фірми", reg_sub: "Кілька слів про вас, і можна додавати вакансії. Телефон бачимо лише ми.",
      set_h: "Дані фірми", set_sub: "Назву фірми бачимо ми; у вакансії людям показується те, що ви напишете в полі \"Фірма\".",
      f_firm: "Назва фірми", ph_firm: "Напр.: Автомийка \"Блиск\"", f_contact: "Ваше ім'я", ph_contact: "Напр.: Оксана",
      f_phone: "Телефон", f_lang: "Мова кабінету й повідомлень",
      rules: "Реєструючись, ви погоджуєтесь: публікуємо лише справжню й легальну роботу, без оплати від кандидатів; назва й адреса справжні. Анкети людей: лише для найму, нікому їх не передавайте.",
      reg_btn: "Готово, далі", save_btn: "Зберегти",
      e_bad_firm: "Напишіть назву фірми (2-80 знаків)", e_bad_contact: "Напишіть ваше ім'я (2-60 знаків)", e_bad_phone: "Перевірте номер телефону",
      home_sub: "Хто поставить ❤️ вашій вакансії й дозволить показати анкету, з'явиться тут (натисніть на ❤) і в чаті з ботом.",
      new: "➕ Нова вакансія", new_s: "+ Нова",
      s_live: ["вакансія зараз видна людям", "вакансії зараз видно людям", "вакансій зараз видно людям"],
      s_views: ["людина побачила", "людини побачили", "людей побачили"],
      s_likes: ["людина поставила ❤", "людини поставили ❤", "людей поставили ❤"],
      pp_h: "Хто поставив ❤", pp_sub: "Ці люди дозволили показати вам свою анкету. Натисніть на людину, щоб відкрити.",
      pp_hidden: ["Ще {n} людина поставила ❤, але поки не дозволила показати анкету", "Ще {n} людини поставили ❤, але поки не дозволили показати анкету", "Ще {n} людей поставили ❤, але поки не дозволили показати анкету"],
      pp_none_h: "Поки нікого", pp_none_p: "Щойно хтось поставить ❤ і дозволить показати анкету, він з'явиться тут",
      st_new: "🆕 Нова людина", st_taken: "📞 Контакт отримано", st_meet: "📅 Співбесіда", st_hire: "🤝 Беремо на роботу", st_work: "✅ Працює", st_no: "❌ Не склалось",
      prio: "⚡ Пріоритет: активна людина в GroszykWork, радимо глянути першою",
      lives: "Живе", langs: "Мови", wants: "Шукає", write_lang: "Мова спілкування", minor: "⚠️ Ще немає 18 років",
      pl_h: "🇵🇱 Польська", en_h: "🇬🇧 Англійська", no_speak: "не говорить", no_lvl: "рівень ще не вказано", need_low: "⚠️ ви просите від {r}", langs_more: "Інші мови",
      p_hint: "Телефон і нік з'являться, коли натиснете \"📞 Отримати контакт\".", nophone: "Телефону немає", nonick: "Ніка в Telegram немає",
      b_take: "📞 Отримати контакт", b_no: "❌ Не підходить", b_nogo: "❌ Не склалось", b_meet: "📅 Співбесіда", b_hire: "✅ Беремо на роботу", b_work: "✅ Вийш{ов|ла|ов(ла)} на роботу", b_noshow: "🏃 Не вийш{ов|ла|ов(ла)}", b_undo: "↩️ Скасувати крок", b_call: "📞", b_write: "✉️ Написати",
      taken_at: "📞 Контакт отримано {d}", meet_at: "📅 Співбесіда: {d}", meet_nd: "📅 Співбесіда, без дати", hire_at: "✅ Беремо на роботу, перший день: {d}", hire_nd: "✅ Беремо на роботу, перший день ще не відомий", work_at: "✅ Працює, перший день: {d}", no_at: "❌ Не склалось ({d}): {r}",
      step: "{p} Крок {n} з 4: {s}", s1: "нова анкета", s2: "контакт", s3: "співбесіда", s4: "беремо на роботу",
      rt_new: "⭐ Ще без оцінок", rt_n: ["оцінка", "оцінки", "оцінок"], b_rate: "⭐ Оцінити людину", b_rerate: "⭐ Змінити оцінку", b_unrate: "↩️ Зняти оцінку",
      k_good: "👍 Гарно працює", k_weak: "👎 Погано працює", k_noint: "🚷 Не прийшов на співбесіду", k_noshow: "🕐 Не вийшов на стажування чи роботу", k_left: "🏃 Пішов без попередження", k_bad: "❗ Серйозне порушення",
      ask_rate: "Як усе пройшло?", ask_rate_p: "Оцінка змінює рейтинг людини, його бачать інші роботодавці. Людина отримає повідомлення.",
      rate_sure: "Людина одразу отримає повідомлення, а її рейтинг знизиться. Усе правильно?", b_yes: "✅ Так, надіслати", b_cancel: "Скасувати",
      bad_p: "Напишіть, що сталося: коли й що саме. Це прочитає лише GroszykWork, інші роботодавці цього не побачать.", bad_ph: "Напр.: 20 грудня пішов зі зміни й забрав...", b_send: "Надіслати",
      my_rate: "Ваша оцінка: {k}", my_check: "Ваша оцінка: {k} (перевіряє GroszykWork)", t_rated: "⭐ Записали, рейтинг оновлено", t_bad: "✅ Дякуємо, передали. Перевіримо й самі напишемо людині", t_unrated: "↩️ Оцінку знято",
      b_cv: "📎 Відкрити CV",
      ask_day: "Коли людина вийшла на роботу?", ask_no: "Чому не склалось?", r_noans: "Не відповідає", r_noint: "Не прийш{ов|ла|ов(ла)} на співбесіду", r_after: "Не підійш{ов|ла|ов(ла)} після співбесіди", r_self: "Сам{|а|(а)} відмови{вся|лась|вся(лась)}", r_fit: "Не підходить", r_noshow: "Не вийш{ов|ла|ов(ла)} на роботу", r_polish: "Потрібна польська", r_experience: "Потрібен досвід", r_filled: "Вже знайшли людину", r_schedule: "Не підходить графік", r_none: "Без причини", r_own: "✍️ Написати свою", r_own_st: "свій текст", ask_fit: "Чому не підходить?", no_hint: "Людина отримає ввічливе повідомлення з причиною через 15 хвилин. Натиснули не те? За цей час можна скасувати.", own_h: "✍️ Що передати людині?", own_p: "Людина отримає це через 15 хвилин, перекладене своєю мовою.", own_ph: "Напр.: Дякуємо! Зараз шукаємо людину з досвідом, напишемо, якщо щось зміниться", own_text: "✍️ Ваш текст: {t}", no_wait: "⏳ Людина отримає повідомлення через 15 хвилин", no_told: "✉️ Людині повідомили", t_no: "❌ Записали. Людина дізнається через 15 хвилин", t_no_self: "❌ Записали",
      ask_meet: "📅 Коли співбесіда?", ask_meet_p: "Людина отримає запрошення з датою.", ask_hire: "✅ Коли перший робочий день?", ask_hire_p: "Людина отримає повідомлення.", d_other: "📅 Інша дата", d_none_meet: "Без дати", d_none_hire: "Ще не знаємо", t_undone: "↩️ Скасовано",
      d_today: "Сьогодні", d_tomorrow: "Завтра", d_yesterday: "Вчора", t_taken: "📞 Записали. Тепер видно телефон і нік",
      empty_h: "Ще немає вакансій", empty_p: "Додайте першу: ми перевіримо її й опублікуємо (зазвичай протягом 6 годин)",
      st_pending: "⏳ На перевірці", st_live: "✅ Опубліковано", st_hidden: "🙈 Сховано", st_rej: "❌ Не опубліковано",
      st_draft: "⏳ зміни на перевірці", st_draft_rej: "❌ зміни не прийнято", why: "Причина: ",
      nums: "👀 {v} побачили · ❤ {l} поставили · 📞 контактів: {t}", show_aria: "Показувати людям", settings: "⚙️ Дані фірми",
      limit: "Це максимум: {n} вакансій. Якщо треба більше, напишіть нам у чат з ботом.",
      t_sent: "📤 Надіслано на перевірку! Напишемо в чат, щойно опублікуємо", t_shown: "👁 Вакансію знову видно людям", t_hidden: "🙈 Вакансію сховано: люди її не бачать",
      t_saved: "✅ Збережено", lang_uk: "Українська", lang_pl: "Polski",
    },
    pl: {
      reg_h: "Rejestracja firmy", reg_sub: "Kilka słów o Was, i można dodawać oferty. Telefon widzimy tylko my.",
      set_h: "Dane firmy", set_sub: "Nazwę firmy widzimy my; w ofercie ludzie widzą to, co wpiszesz w polu \"Firma\".",
      f_firm: "Nazwa firmy", ph_firm: "Np.: Myjnia Blask", f_contact: "Twoje imię", ph_contact: "Np.: Anna",
      f_phone: "Telefon", f_lang: "Język panelu i wiadomości",
      rules: "Rejestrując się, zgadzasz się: publikujemy tylko prawdziwą i legalną pracę, bez opłat od kandydatów; nazwa i adres są prawdziwe. Profile kandydatów służą tylko do zatrudnienia, nie przekazuj ich nikomu.",
      reg_btn: "Gotowe, dalej", save_btn: "Zapisz",
      e_bad_firm: "Wpisz nazwę firmy (2-80 znaków)", e_bad_contact: "Wpisz swoje imię (2-60 znaków)", e_bad_phone: "Sprawdź numer telefonu",
      home_sub: "Kto da ❤️ Twojej ofercie i zgodzi się pokazać profil, pojawi się tutaj (kliknij ❤) i na czacie z botem.",
      new: "➕ Nowa oferta", new_s: "+ Nowa",
      s_live: ["oferta widoczna teraz", "oferty widoczne teraz", "ofert widocznych teraz"],
      s_views: ["osoba zobaczyła", "osoby zobaczyły", "osób zobaczyło"],
      s_likes: ["osoba dała ❤", "osoby dały ❤", "osób dało ❤"],
      pp_h: "Kto dał ❤", pp_sub: "Te osoby zgodziły się pokazać Ci swój profil. Kliknij osobę, aby otworzyć.",
      pp_hidden: ["Jeszcze {n} osoba dała ❤, ale na razie nie zgodziła się pokazać profilu", "Jeszcze {n} osoby dały ❤, ale na razie nie zgodziły się pokazać profilu", "Jeszcze {n} osób dało ❤, ale na razie nie zgodziło się pokazać profilu"],
      pp_none_h: "Na razie nikogo", pp_none_p: "Gdy ktoś da ❤ i zgodzi się pokazać profil, pojawi się tutaj",
      st_new: "🆕 Nowa osoba", st_taken: "📞 Kontakt pobrany", st_meet: "📅 Rozmowa", st_hire: "🤝 Zatrudniamy", st_work: "✅ Pracuje", st_no: "❌ Nie wyszło",
      prio: "⚡ Priorytet: aktywna osoba w GroszykWork, warto obejrzeć najpierw",
      lives: "Mieszka", langs: "Języki", wants: "Szuka", write_lang: "Język kontaktu", minor: "⚠️ Osoba nie ma jeszcze 18 lat",
      pl_h: "🇵🇱 Polski", en_h: "🇬🇧 Angielski", no_speak: "nie mówi", no_lvl: "poziom jeszcze nie podany", need_low: "⚠️ wymagacie od {r}", langs_more: "Inne języki",
      p_hint: "Telefon i nick zobaczysz po kliknięciu \"📞 Pobierz kontakt\".", nophone: "Brak telefonu", nonick: "Brak nicku w Telegramie",
      b_take: "📞 Pobierz kontakt", b_no: "❌ Nie pasuje", b_nogo: "❌ Nie wyszło", b_meet: "📅 Rozmowa", b_hire: "✅ Zatrudniamy", b_work: "✅ Przysz{edł|ła|edł(a)} do pracy", b_noshow: "🏃 Nie przysz{edł|ła|edł(a)}", b_undo: "↩️ Cofnij krok", b_call: "📞", b_write: "✉️ Napisz",
      taken_at: "📞 Kontakt pobrany {d}", meet_at: "📅 Rozmowa: {d}", meet_nd: "📅 Rozmowa, bez daty", hire_at: "✅ Zatrudniamy, pierwszy dzień: {d}", hire_nd: "✅ Zatrudniamy, pierwszy dzień jeszcze nieznany", work_at: "✅ Pracuje, pierwszy dzień: {d}", no_at: "❌ Nie wyszło ({d}): {r}",
      step: "{p} Krok {n} z 4: {s}", s1: "nowy profil", s2: "kontakt", s3: "rozmowa", s4: "zatrudniamy",
      rt_new: "⭐ Jeszcze bez opinii", rt_n: ["opinia", "opinie", "opinii"], b_rate: "⭐ Oceń osobę", b_rerate: "⭐ Zmień opinię", b_unrate: "↩️ Usuń opinię",
      k_good: "👍 Dobrze pracuje", k_weak: "👎 Słabo pracuje", k_noint: "🚷 Nie przyszedł na rozmowę", k_noshow: "🕐 Nie przyszedł na staż lub do pracy", k_left: "🏃 Odszedł bez uprzedzenia", k_bad: "❗ Poważne naruszenie",
      ask_rate: "Jak poszło?", ask_rate_p: "Twoja opinia zmienia ocenę osoby, widzą ją inni pracodawcy. Osoba dostanie wiadomość.",
      rate_sure: "Osoba od razu dostanie wiadomość, a jej ocena spadnie. Wszystko się zgadza?", b_yes: "✅ Tak, wyślij", b_cancel: "Anuluj",
      bad_p: "Napisz, co się stało: kiedy i co dokładnie. Przeczyta to tylko GroszykWork, inni pracodawcy tego nie zobaczą.", bad_ph: "Np.: 20 grudnia wyszedł ze zmiany i zabrał...", b_send: "Wyślij",
      my_rate: "Twoja opinia: {k}", my_check: "Twoja opinia: {k} (sprawdza GroszykWork)", t_rated: "⭐ Zapisane, ocena zaktualizowana", t_bad: "✅ Dziękujemy, przekazane. Sprawdzimy i sami napiszemy do tej osoby", t_unrated: "↩️ Opinia usunięta",
      b_cv: "📎 Otwórz CV",
      ask_day: "Kiedy osoba przyszła do pracy?", ask_no: "Dlaczego się nie udało?", r_noans: "Nie odpowiada", r_noint: "Nie przysz{edł|ła|edł(a)} na rozmowę", r_after: "Nie pasuje po rozmowie", r_self: "Sam{|a|(a)} zrezygnował{|a|(a)}", r_fit: "Nie pasuje", r_noshow: "Nie przysz{edł|ła|edł(a)} do pracy", r_polish: "Potrzebny polski", r_experience: "Potrzebne doświadczenie", r_filled: "Już znaleźliśmy osobę", r_schedule: "Grafik nie pasuje", r_none: "Bez powodu", r_own: "✍️ Napisz własny", r_own_st: "własny tekst", ask_fit: "Dlaczego nie pasuje?", no_hint: "Osoba dostanie uprzejmą wiadomość z powodem za 15 minut. Kliknięto nie to? W tym czasie można cofnąć.", own_h: "✍️ Co przekazać tej osobie?", own_p: "Osoba dostanie to za 15 minut, przetłumaczone na swój język.", own_ph: "Np.: Dziękujemy! Szukamy teraz osoby z doświadczeniem, napiszemy, jeśli coś się zmieni", own_text: "✍️ Twój tekst: {t}", no_wait: "⏳ Osoba dostanie wiadomość za 15 minut", no_told: "✉️ Osoba została powiadomiona", t_no: "❌ Zapisane. Osoba dowie się za 15 minut", t_no_self: "❌ Zapisane",
      ask_meet: "📅 Kiedy rozmowa?", ask_meet_p: "Osoba dostanie zaproszenie z datą.", ask_hire: "✅ Kiedy pierwszy dzień pracy?", ask_hire_p: "Osoba dostanie wiadomość.", d_other: "📅 Inna data", d_none_meet: "Bez daty", d_none_hire: "Jeszcze nie wiemy", t_undone: "↩️ Cofnięte",
      d_today: "Dziś", d_tomorrow: "Jutro", d_yesterday: "Wczoraj", t_taken: "📞 Zapisane. Teraz widać telefon i nick",
      empty_h: "Nie ma jeszcze ofert", empty_p: "Dodaj pierwszą: sprawdzimy ją i opublikujemy (zwykle w ciągu 6 godzin)",
      st_pending: "⏳ W weryfikacji", st_live: "✅ Opublikowana", st_hidden: "🙈 Ukryta", st_rej: "❌ Nieopublikowana",
      st_draft: "⏳ zmiany w weryfikacji", st_draft_rej: "❌ zmiany nieprzyjęte", why: "Powód: ",
      nums: "👀 {v} zobaczyło · ❤ {l} dało · 📞 kontakty: {t}", show_aria: "Pokazuj ludziom", settings: "⚙️ Dane firmy",
      limit: "To maksimum: {n} ofert. Jeśli potrzebujesz więcej, napisz do nas na czacie z botem.",
      t_sent: "📤 Wysłano do weryfikacji! Napiszemy na czacie, gdy opublikujemy", t_shown: "👁 Oferta znów jest widoczna", t_hidden: "🙈 Oferta ukryta: ludzie jej nie widzą",
      t_saved: "✅ Zapisano", lang_uk: "Українська", lang_pl: "Polski",
    },
  };
  // Форма вакансії для фірми: ті самі поля, що в адміна, але звертаємось на «ви» / польською
  const AF = {
    uk: {
      f_new: "Нова вакансія", f_new_sub: "Заповніть: ми перевіримо й опублікуємо, зазвичай протягом 6 годин.",
      f_edit: "Змінити вакансію", f_edit_sub: "Зміни підуть на перевірку. Доти люди бачать попередню версію.",
      f_co: "Фірма (видно людям)", f_addr: "Адреса (видно людям)", ph_co: "Напр.: Автомийка \"Блиск\"", ph_addr: "Напр.: ul. Puławska 10, Warszawa",
      ph_city: "Напишіть місто", lines_hint: "Кожен пункт: з нового рядка (до 8 пунктів)", opt_hint: "Натисніть ще раз, щоб зняти вибір",
      ph_hint: "Додайте 1-5 справжніх фото місця роботи, так відгукуються охочіше. Без фото буде картинка за категорією.",
      ph_hint2: "Перше фото: головне, його видно на картці. Решту людина гортає в \"Детальніше\". Можна вибрати кілька одразу",
      e_photo_stale: "Фото вже змінились, відкрийте вакансію ще раз", e_too_big: "Фото разом завеликі, додайте частину, надішліть, потім решту",
      e_title: "Напишіть посаду: від 2 до 80 знаків", e_co: "Напишіть назву фірми", e_cat: "Оберіть категорію", e_city: "Вкажіть місто",
      e_photo_read: "Не вдалося відкрити фото, оберіть інше", e_bad_sex: "Оберіть, кого шукаєте",
      f_sex: "Кого шукаєте", sex_warn: "⚠️ У Польщі обирати людей за статтю можна, лише якщо цього справді вимагає сама робота. Інакше людина може піти до суду.",
      publish: "📤 Надіслати на перевірку", save: "📤 Надіслати на перевірку", saving: "Надсилаю...", preview: "👁 Як побачать люди",
      dr_back: "📝 Повернули все, що ви вже заповнили.", dr_reset: "🧹 Почати спочатку", dr_reset_q: "Стерти все, що ви заповнили?", dr_undo: "↩️ Скинути зміни",
      dr_undo_q: "Скинути зміни й повернути вакансію, як була?", dr_nophoto: "Фото не збереглись, додайте їх ще раз", dr_sub: "Чернетка, ще не надіслана", dr_go: "✏️ Продовжити",
      dr_rm: "🗑 Стерти", dr_rm_q: "Стерти чернетку \"{t}\"? Повернути не вийде.", dr_noname: "Без назви", dr_kept: "📝 Збережено в чернетку",
      dr_chg: "✏️ Є зміни, які ви не надіслали", dup: "📋 Дублювати", dup_h: "Копія вакансії", dup_sub: "Усе скопійовано з \"{t}\". Змініть, що треба, і надішліть на перевірку.",
      dup_q: "У вас є чернетка \"{t}\". Стерти її й зробити копію?", dup_wait: "📋 Копіюємо...", dup_ok: "📋 Скопійовано, можна змінювати", dup_nophoto: "Не всі фото скопіювались, додайте їх ще раз",
      leave_q: "Вийти без надсилання? Зміни пропадуть.", e_limit: "Більше вакансій додати не можна", e_no_firm: "Спершу зареєструйте фірму",
      e_bad_vacancy: "Вакансію не знайдено, відкрийте кабінет ще раз",
      e_gone: "Цю анкету вже веде GroszykWork", e_off: "Людина зараз недоступна",
      e_locked: "Цю оцінку GroszykWork уже перевірив, змінити її не можна", e_need_note: "Напишіть, що сталося, хоча б 10 знаків", e_need_text: "Напишіть хоча б кілька слів",
    },
    pl: {
      f_new: "Nowa oferta", f_new_sub: "Wypełnij: sprawdzimy i opublikujemy, zwykle w ciągu 6 godzin.",
      f_edit: "Zmień ofertę", f_edit_sub: "Zmiany trafią do weryfikacji. Do tego czasu ludzie widzą poprzednią wersję.",
      ph_add: "📷 Dodaj zdjęcia", ph_change: "📷 Zmień zdjęcie", ph_rm: "Usuń zdjęcie", ph_full: "📷 Już 5 zdjęć, to maksimum",
      ph_main: "Ustaw jako główne", ph_main_s: "Główne", ph_max: "Maksymalnie 5 zdjęć, dodano {n}",
      ph_hint2: "Pierwsze zdjęcie jest główne, widać je na karcie. Resztę ludzie przeglądają w \"Szczegóły\". Możesz wybrać kilka naraz",
      ph_hint: "Dodaj 1-5 prawdziwych zdjęć miejsca pracy, wtedy ludzie chętniej się zgłaszają. Bez zdjęć będzie obrazek kategorii.",
      e_too_many_photos: "Maksymalnie 5 zdjęć", e_photo_stale: "Zdjęcia już się zmieniły, otwórz ofertę jeszcze raz", e_too_big: "Zdjęcia razem są za duże, dodaj część, wyślij, potem resztę",
      f_title: "Stanowisko", f_co: "Firma (widoczna dla ludzi)", f_cat: "Kategoria", f_city: "Miasto", f_addr: "Adres (widoczny dla ludzi)", f_pay: "Wynagrodzenie", f_sch: "Grafik",
      f_contract: "Umowa", f_polish: "🇵🇱 Język polski", f_housing: "Zakwaterowanie", f_desc: "O pracy",
      f_duties: "Obowiązki", f_offers: "Oferujemy", f_requirements: "Wymagania", lines_hint: "Każdy punkt w nowej linii (do 8 punktów)",
      ph_title: "Np.: Myjący samochody, bez doświadczenia", ph_co: "Np.: Myjnia Blask", ph_city: "Wpisz miasto", ph_addr: "Np.: ul. Puławska 10, Warszawa",
      ph_pay: "28-32 zł/h", ph_sch: "2/2, 8:00-20:00", ph_desc: "Krótko: jaka to praca i dla kogo",
      ph_duties: "Mycie samochodów\nObsługa klientów", ph_offers: "Szkolenie na start\nWypłata co tydzień", ph_requirements: "Od 18 lat\nSumienność",
      f_age: "Od jakiego wieku", age_18: "Tylko 18+", age_16: "Od 16 lat", f_sex: "Kogo szukasz", sex_all: "Wszystkich", sex_f: "👩 Tylko kobiety", sex_m: "👨 Tylko mężczyzn",
      sex_warn: "⚠️ W Polsce wybór kandydatów według płci jest dozwolony tylko wtedy, gdy naprawdę wymaga tego sama praca. Inaczej grozi to sprawą w sądzie.", e_bad_sex: "Wybierz, kogo szukasz",
      pl_none: "Niewymagany", pl_from: "od {l}", f_english: "🇬🇧 Język angielski (opcjonalnie)", h_yes: "🏠 Jest", h_no: "Brak", opt_hint: "Naciśnij jeszcze raz, aby odznaczyć",
      pl_hint: "Osobom z niższym poziomem pokażemy ofertę, ale w profilu będzie znak ⚠️, żeby nie zgadywać",
      preview: "👁 Jak zobaczą ludzie", publish: "📤 Wyślij do weryfikacji", save: "📤 Wyślij do weryfikacji", saving: "Wysyłam...",
      dr_back: "📝 Przywróciliśmy wszystko, co było wypełnione.", dr_reset: "🧹 Zacznij od nowa", dr_reset_q: "Usunąć wszystko, co było wypełnione?", dr_undo: "↩️ Cofnij zmiany",
      dr_undo_q: "Cofnąć zmiany i przywrócić poprzednią ofertę?", dr_nophoto: "Zdjęcia się nie zapisały, dodaj je jeszcze raz", dr_sub: "Szkic, jeszcze niewysłany", dr_go: "✏️ Dokończ",
      dr_rm: "🗑 Usuń", dr_rm_q: "Usunąć szkic \"{t}\"? Nie da się go przywrócić.", dr_noname: "Bez nazwy", dr_kept: "📝 Zapisano jako szkic",
      dr_chg: "✏️ Są zmiany, których nie wysłano", dup: "📋 Duplikuj", dup_h: "Kopia oferty", dup_sub: "Wszystko skopiowano z \"{t}\". Zmień, co trzeba, i wyślij do weryfikacji.",
      dup_q: "Masz szkic \"{t}\". Usunąć go i zrobić kopię?", dup_wait: "📋 Kopiujemy...", dup_ok: "📋 Skopiowano, można zmieniać", dup_nophoto: "Nie wszystkie zdjęcia się skopiowały, dodaj je jeszcze raz",
      leave_q: "Wyjść bez wysyłania? Zmiany przepadną.",
      pv_h: "Tak ludzie widzą kartę", pv_more: "A tak: po \"Szczegóły\"", pv_close: "Zamknij podgląd", pv_title: "Stanowisko",
      e_title: "Wpisz stanowisko: od 2 do 80 znaków", e_co: "Wpisz nazwę firmy", e_cat: "Wybierz kategorię", e_city: "Podaj miasto",
      e_desc: "Za długo: do 600 znaków", e_lines: "Do 8 punktów, każdy do 120 znaków", e_photo_read: "Nie udało się otworzyć zdjęcia, wybierz inne",
      e_limit: "Nie można dodać więcej ofert", e_no_firm: "Najpierw zarejestruj firmę", e_bad_vacancy: "Nie znaleziono oferty, otwórz panel jeszcze raz",
      e_gone: "Tym profilem zajmuje się już GroszykWork", e_off: "Osoba jest teraz niedostępna",
      e_locked: "GroszykWork już sprawdził tę opinię, nie można jej zmienić", e_need_note: "Napisz, co się stało, co najmniej 10 znaków", e_need_text: "Napisz chociaż kilka słów",
    },
  };
  let B = BT.uk;
  function bizTexts() { B = BT[L === "pl" ? "pl" : "uk"]; Object.assign(A, AF[L === "pl" ? "pl" : "uk"]); }
  const bLive = (v) => v.approved || v.review === "pending"; // рахуються в ліміт
  async function bizBoot() {
    if (!introOn) viewLoading();
    try {
      const j = await api("biz_me");
      S.firm = j.firm;
      S.bvacs = j.vacancies || [];
      setLang(j.lang === "pl" ? "pl" : "uk");
      bizTexts();
      const d = S.firm ? null : drGet("reg");
      if (d) { S.blang = d.l === "pl" ? "pl" : "uk"; setLang(S.blang); bizTexts(); }
      if (S.firm) bizHome(); else viewBizReg(false, d && d.v);
      if (d) toast(A.dr_back);
      if (introOn) { await introPlayed; introHide(); }
    } catch (e) {
      introHide();
      viewError(e);
    }
  }
  function bState(v) {
    if (!v.approved) return v.review === "rejected" ? B.st_rej : B.st_pending;
    let s = v.is_active ? B.st_live : B.st_hidden;
    if (v.draft && v.review === "pending") s += " · " + B.st_draft;
    if (v.draft && v.review === "rejected") s += " · " + B.st_draft_rej;
    return s;
  }
  function bItem(v) {
    const note = v.review === "rejected" && v.note ? `<div class="n bnote">${B.why}${esc(v.note)}</div>` : "";
    const sw = v.approved ? `<button class="sw${v.is_active ? " on" : ""}" role="switch" aria-checked="${v.is_active}" aria-label="${esc(B.show_aria)}" data-act="bTgl" data-id="${v.id}"></button>` : "";
    const nums = B.nums.replace("{v}", v.views || 0).replace("{l}", v.likes || 0).replace("{t}", v.taken || 0);
    return `<div class="vi${!v.approved || v.is_active ? "" : " off"}" data-act="bEdit" data-id="${v.id}">${vacThumb(v)}
      <div class="t"><b>${esc(v.title)}</b><span>${esc(bState(v))}</span><div class="n">${v.approved ? nums : esc(v.city)}</div>${note}${vMarks(v)}${dupBtn(v)}</div>${sw}</div>`;
  }
  function bizHome() {
    if (S.vform) { S.vform = null; closingConfirm(false); }
    const f = S.firm, vs = S.bvacs || [], sum = (k) => vs.reduce((a, v) => a + (Number(v[k]) || 0), 0);
    const live = vs.filter((v) => v.approved && v.is_active).length, views = sum("views"), likes = sum("likes");
    // ❤ відкриває список, лише коли в ньому хтось є (люди, які дозволили показати анкету)
    const likeTile = sum("shared")
      ? `<button class="stat go" data-act="bPeople"><b>${likes}</b><span>${plForm(likes, B.s_likes)} ›</span></button>`
      : `<div class="stat"><b>${likes}</b><span>${plForm(likes, B.s_likes)}</span></div>`;
    screen(`<div class="scr"><div class="body"><div class="pad">
      <div class="ahead"><div class="h2">🏢 ${esc(f.name)}</div><button class="pill" data-act="bNew">${B.new_s}</button></div>
      <p class="sub">${B.home_sub}</p>
      <div class="stats"><div class="stat"><b>${live}</b><span>${plForm(live, B.s_live)}</span></div>
        <div class="stat"><b>${views}</b><span>${plForm(views, B.s_views)}</span></div>${likeTile}</div>` +
      vDraftCard() + (vs.length ? vs.map(bItem).join("")
        : `<div class="empty inl">${coinSvg("")}<h3>${B.empty_h}</h3><p>${B.empty_p}</p><button class="btn" data-act="bNew">${B.new}</button></div>`) +
      `<button class="btn2 bset" data-act="bProfile">${B.settings}</button></div></div></div>`);
  }
  const bVac = (id) => (S.bvacs || []).find((x) => x.id === Number(id));
  // Число + слово в потрібній формі: [1, 2–4, 5+] (українська й польська)
  function plForm(n, forms) {
    const a = Math.abs(Number(n) || 0) % 100, b = a % 10, few = b >= 2 && b <= 4 && (a < 12 || a > 14);
    return forms[(L === "pl" ? Number(n) === 1 : b === 1 && a !== 11) ? 0 : few ? 1 : 2];
  }

  // ── ❤ Хто поставив (кабінет фірми): люди, які дозволили показати анкету ──
  const bDate = (iso) => { const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso + "T12:00:00" : iso); return isFinite(d) ? d.toLocaleDateString(L === "pl" ? "pl-PL" : "uk-UA", { day: "numeric", month: "long" }) : ""; };
  function bpItem(p, i) {
    return `<div class="cand bp" data-act="bPerson" data-i="${i}"><div class="ctop"><div class="ava">${avaInner(p.photo)}</div>
      <div><b>${p.prio && p.status === "new" ? "⚡ " : ""}${esc(p.name)}${p.age ? ", " + esc(p.age) : ""}${p.rating ? ` <i class="rts">⭐ ${esc(p.rating)}</i>` : ""}</b><span>${esc(B["st_" + p.status] || "")}</span><span>❤ ${esc(p.vacancy)}</span></div></div></div>`;
  }
  function drawBizPeople() {
    const ps = S.bpeople || [], h = S.bhidden || 0;
    screen(`<div class="scr"><div class="body"><div class="pad"><div class="h2">${B.pp_h}</div>` +
      (ps.length ? `<p class="sub">${B.pp_sub}</p>` + ps.map(bpItem).join("") : `<div class="empty inl">${coinSvg("")}<h3>${B.pp_none_h}</h3><p>${B.pp_none_p}</p></div>`) +
      (h ? `<p class="hint">${esc(plForm(h, B.pp_hidden).replace("{n}", h))}</p>` : "") + `</div></div></div>`, bizHome);
  }
  async function viewBizPeople() {
    screen(`<div class="scr"><div class="body"><div class="pad"><div class="h2">${B.pp_h}</div><div class="ldr">${waitCoin()}</div></div></div></div>`, bizHome);
    try {
      const j = await api("biz_people");
      S.bpeople = j.people || [];
      S.bhidden = j.hidden || 0;
      drawBizPeople();
    } catch (e) {
      screen(`<div class="scr"><div class="body"><div class="pad"><div class="h2">${B.pp_h}</div><div class="empty inl">${coinSvg("")}<h3>${t("err_h")}</h3><p>${esc(aErrText(e))}</p>` +
        `<button class="btn" data-act="bPeople">${t("retry")}</button></div></div></div></div>`, bizHome);
    }
  }
  // ⭐ Рейтинг: число, скільки оцінок і за що
  function rateBox(r) {
    if (!r) return `<div class="rtb new">${B.rt_new}</div>`;
    const why = ["good", "weak", "noint", "noshow", "left"].filter((k) => r.marks && r.marks[k]).map((k) => `<span>${B["k_" + k]}${r.marks[k] > 1 ? " ×" + Number(r.marks[k]) : ""}</span>`).join("");
    return `<div class="rtb"><b>⭐ ${esc(r.s)}</b> <i>${Number(r.n)} ${plForm(r.n, B.rt_n)}</i>${why}</div>`;
  }
  const openUrl = (url) => { try { if (ver("6.1")) { tg.openLink(url); return; } } catch { /* нижче */ } window.open(url, "_blank"); };
  ACT.bCv = () => { if (S.bp && S.bp.cv) openUrl(S.bp.cv); };
  ACT.bRate = () => {
    const my = S.bp && S.bp.my_rate;
    openSheet(`<h3>${B.ask_rate}</h3><p>${B.ask_rate_p}</p><div class="opts">` +
      ["good", "weak", "noint", "noshow", "left", "bad"].filter((k) => !my || my.code !== k).map((k) => `<button class="opt" data-act="bRateGo" data-k="${k}">${B["k_" + k]}</button>`).join("") +
      (my ? `<button class="opt" data-act="bRateGo" data-k="x">${B.b_unrate}</button>` : "") + `</div>`);
  };
  ACT.bRateGo = (el) => {
    const k = el.dataset.k;
    if (k === "good" || k === "x") { closeSheet(); bAct("rate", { code: k }); return; }
    closeSheet();
    if (k === "bad") {
      openSheet(`<h3>${B.k_bad}</h3><p>${B.bad_p}</p><textarea id="bNote" maxlength="1000" placeholder="${esc(B.bad_ph)}" aria-label="${esc(B.k_bad)}"></textarea><div class="err" id="bNoteE"></div><button class="btn" data-act="bRateBad">${B.b_send}</button>`);
      return;
    }
    openSheet(`<h3>${B["k_" + k]}</h3><p>${B.rate_sure}</p><button class="btn" data-act="bRateYes" data-k="${k}">${B.b_yes}</button><button class="btn2 mt8" data-act="sheetClose">${B.b_cancel}</button>`);
  };
  ACT.bRateYes = (el) => { closeSheet(); bAct("rate", { code: el.dataset.k }); };
  ACT.bRateBad = () => {
    const note = $("#bNote").value.trim();
    if (note.length < 10) { $("#bNoteE").textContent = A.e_need_note; $("#bNoteE").style.display = "block"; haptic("err"); return; }
    closeSheet();
    bAct("rate", { code: "bad", note });
  };
  // Кроки фірми з людиною (як у боті): 🟢🟢⚪⚪ Крок 2 з 4: контакт
  const STEP_N = { new: 1, taken: 2, meet: 3, hire: 4 };
  const lowFirst = (x) => String(x).charAt(0).toLowerCase() + String(x).slice(1);
  function drawBizPerson(p) {
    const tel = p.phone ? String(p.phone).replace(/[^\d+]/g, "") : "";
    const nick = p.username && /^[A-Za-z0-9_]{3,32}$/.test(p.username) ? p.username : "";
    const n = STEP_N[p.status];
    const step = n ? B.step.replace("{p}", "🟢".repeat(n) + "⚪".repeat(4 - n)).replace("{n}", n).replace("{s}", B["s" + n]) : "";
    const sts = [];
    if (p.taken_at) sts.push(B.taken_at.replace("{d}", bDate(p.taken_at)));
    if (p.meet_at) sts.push(p.meet_on ? B.meet_at.replace("{d}", bDate(p.meet_on)) : B.meet_nd);
    if (p.hire_at) sts.push(p.hire_on ? B.hire_at.replace("{d}", bDate(p.hire_on)) : B.hire_nd);
    if (p.started_on) sts.push(B.work_at.replace("{d}", bDate(p.started_on)));
    else if (p.no_at) {
      sts.push(B.no_at.replace("{d}", bDate(p.no_at)).replace("{r}", p.no_reason === "own" ? B.r_own_st : lowFirst(gx(B["r_" + p.no_reason] || B.r_fit, p.sex))));
      if (p.no_text) sts.push(B.own_text.replace("{t}", () => p.no_text));
      if (p.no_reason !== "self") sts.push(p.no_sent ? B.no_told : B.no_wait); // людина дізнається через 15 хв, якщо не скасують
    }
    const lab = (k) => (SPOKEN_LABEL[L] || SPOKEN_LABEL.uk)[k] || k;
    // Польська окремим рядком з ⚠️, якщо нижче, ніж просить вакансія (так само, як у боті)
    const need = (k, req) => {
      const has = (p.languages || []).includes(k), lv = has ? (p.lang_levels || {})[k] : null, rq = reqOf(req);
      const low = !!rq && rq !== "none" && (!has || (!!lv && LEVELS.indexOf(lv) < LEVELS.indexOf(rq)));
      return `${B[k + "_h"]}: ${!has ? B.no_speak : lv ? `<b>${lv}</b>` : B.no_lvl}${low ? " " + esc(B.need_low.replace("{r}", rq)) : ""}`;
    };
    const enAsked = !!reqOf(p.need_en) && reqOf(p.need_en) !== "none";
    const langs = (p.languages || []).filter((k) => k !== "pl" && !(enAsked && k === "en")).map((k) => esc(langItem(p, k, lab))).join(", ");
    const cats = (p.categories || []).map((k) => (CAT_LABEL[L] || CAT_LABEL.uk)[k] || k).join(", ");
    const contact = p.taken_at
      ? `<div class="cbtns">${tel ? `<a class="mini" href="tel:${esc(tel)}">${B.b_call} ${esc(p.phone)}</a>` : `<span class="mini ghost off">${B.nophone}</span>`}` +
        (nick ? `<button class="mini ghost" data-act="write" data-u="${esc(nick)}">${B.b_write} @${esc(nick)}</button>` : `<span class="mini ghost off">${B.nonick}</span>`) + `</div>`
      : `<p class="hint">${B.p_hint}</p>`;
    // Унизу два головні кроки; "❌ Не склалось" на кроці контакту і "↩️ Скасувати крок" у самій анкеті
    const b1 = (act, x) => `<button class="btn" data-act="${act}">${x}</button>`, b2 = (act, x) => `<button class="btn2" data-act="${act}">${x}</button>`;
    const btns = { new: b2("bNoFit", B.b_no) + b1("bTake", B.b_take), taken: b2("bMeet", B.b_meet) + b1("bHire", B.b_hire),
      meet: b2("bNo", B.b_nogo) + b1("bHire", B.b_hire), hire: b2("bNoshow", gx(B.b_noshow, p.sex)) + b1("bWork", gx(B.b_work, p.sex)) }[p.status] || "";
    const more = (p.status === "taken" ? `<button class="btn2 mt8" data-act="bNo">${B.b_nogo}</button>` : "") +
      (p.can_undo ? `<button class="btn2 mt8" data-act="bUndo">${B.b_undo}</button>` : "");
    screen(`<div class="scr"><div class="body">${p.photo ? `<img class="big" src="${esc(p.photo)}" alt="">` : ""}<div class="pad">
      <div class="h2">${esc(p.name)}${p.age ? ", " + esc(p.age) : ""}</div>
      ${step ? `<p class="bstep">${esc(step)}</p>` : ""}
      ${p.prio ? `<p class="hint prioh">${B.prio}</p>` : ""}
      ${Number(p.age) < 18 ? `<div class="hint warnh">${B.minor}</div>` : ""}
      <p class="sub">❤ ${esc(p.vacancy)}</p>
      ${rateBox(p.rating)}
      <p class="sub">📍 ${B.lives}: ${esc(p.city)}<br>${need("pl", p.need_pl)}<br>${enAsked ? need("en", p.need_en) + "<br>" : ""}${langs ? `🗣 ${B.langs_more}: ${langs}<br>` : ""}🔎 ${B.wants}: ${esc(cats)}<br>🌐 ${B.write_lang}: ${esc((SPOKEN_LABEL[L] || SPOKEN_LABEL.uk)[p.write_lang] || String(p.write_lang || "").toUpperCase())}</p>
      ${p.about ? `<div class="about me">📝 ${esc(p.about)}</div>` : ""}
      ${sts.length ? `<div class="bst">${sts.map((x) => `<p class="bstl"><b>${esc(x)}</b></p>`).join("")}</div>` : ""}${contact}
      ${p.cv ? `<button class="btn2 mt8" data-act="bCv">${B.b_cv}</button>` : ""}
      ${p.my_rate ? `<p class="hint">${esc(B[p.my_rate.check ? "my_check" : "my_rate"].replace("{k}", B["k_" + p.my_rate.code] || ""))}</p>` : ""}
      ${p.taken_at && !(p.my_rate && p.my_rate.locked) ? `<button class="btn2 mt8" data-act="bRate">${p.my_rate ? B.b_rerate : B.b_rate}</button>` : ""}
      ${more}
    </div></div>${btns ? `<div class="foot two-btn">${btns}</div>` : ""}</div>`, drawBizPeople);
  }
  ACT.bPeople = () => viewBizPeople();
  ACT.bPerson = async (el) => {
    const p = (S.bpeople || [])[Number(el.dataset.i)];
    if (!p || S.busy) return;
    S.busy = true;
    try {
      const j = await api("biz_person", { cid: p.cid, vid: p.vid });
      S.bp = j.person;
      S.busy = false;
      drawBizPerson(S.bp);
      return;
    } catch (e) {
      aErrToast(e);
    }
    S.busy = false;
  };
  async function bAct(act, extra) {
    const p = S.bp;
    if (!p || S.busy) return;
    S.busy = true;
    try {
      const j = await api("biz_person_act", { cid: p.cid, vid: p.vid, act, ...extra });
      S.bp = j.person;
      const it = (S.bpeople || []).find((x) => x.cid === p.cid && x.vid === p.vid);
      if (it) { it.status = j.person.status; it.rating = j.person.rating ? j.person.rating.s : null; }
      toast(act === "take" ? B.t_taken : act === "undo" ? B.t_undone : act === "no" ? (extra.reason === "self" ? B.t_no_self : B.t_no) : act === "rate" ? (extra.code === "bad" ? B.t_bad : extra.code === "x" ? B.t_unrated : B.t_rated) : B.t_saved);
      haptic(act === "no" || act === "undo" || (act === "rate" && extra.code !== "good") ? "tap" : "like");
      S.busy = false;
      drawBizPerson(S.bp);
      return;
    } catch (e) {
      aErrToast(e);
      if (e.code === "gone" || e.code === "off") { S.busy = false; viewBizPeople(); return; }
    }
    S.busy = false;
  }
  ACT.bTake = () => bAct("take");
  // "❌ Не підходить" і "❌ Не склалось": причина або свій текст; людина отримає повідомлення через 15 хв (так само, як в Андрія)
  const noSheet = (h, list) => openSheet(`<h3>${h}</h3><p>${B.no_hint}</p><div class="opts">` +
    list.map((r) => `<button class="opt" data-act="bNoGo" data-r="${r}">${esc(gx(B["r_" + r], S.bp && S.bp.sex))}</button>`).join("") +
    `<button class="opt" data-act="bOwn">${B.r_own}</button></div>`);
  ACT.bNoFit = () => noSheet(B.ask_fit, ["polish", "experience", "filled", "schedule", "none"]);
  ACT.bOwn = () => {
    closeSheet();
    openSheet(`<h3>${B.own_h}</h3><p>${B.own_p}</p><textarea id="bOwnT" maxlength="1000" placeholder="${esc(B.own_ph)}" aria-label="${esc(B.own_h)}"></textarea><div class="err" id="bOwnE"></div><button class="btn" data-act="bOwnGo">${B.b_send}</button>`);
  };
  ACT.bOwnGo = () => {
    const note = $("#bOwnT").value.trim();
    if (note.length < 2) { $("#bOwnE").textContent = A.e_need_text; $("#bOwnE").style.display = "block"; haptic("err"); return; }
    closeSheet();
    bAct("no", { reason: "own", note });
  };
  ACT.bNoshow = () => bAct("no", { reason: "noshow" });
  ACT.bUndo = () => bAct("undo", { step: (S.bp && S.bp.last_step) || "" });
  // "Коли?" для співбесіди й першого робочого дня: сьогодні / завтра / інша дата (наступні 2 тижні) / без дати
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const plusDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  function whenSheet(act, more) {
    const meet = act === "meet";
    const opt = (d, word) => `<button class="opt" data-act="bWhenGo" data-a="${act}" data-d="${ymd(d)}">${esc(word)}, ${esc(bDate(ymd(d)))}</button>`;
    const list = more
      ? Array.from({ length: 12 }, (_, i) => plusDays(i + 2)).map((d) => opt(d, d.toLocaleDateString(L === "pl" ? "pl-PL" : "uk-UA", { weekday: "long" })))
      : [opt(plusDays(0), B.d_today), opt(plusDays(1), B.d_tomorrow), `<button class="opt" data-act="bWhenMore" data-a="${act}">${B.d_other}</button>`,
        `<button class="opt" data-act="bWhenGo" data-a="${act}" data-d="none">${esc(meet ? B.d_none_meet : B.d_none_hire)}</button>`];
    openSheet(`<h3>${meet ? B.ask_meet : B.ask_hire}</h3><p>${meet ? B.ask_meet_p : B.ask_hire_p}</p><div class="opts">${list.join("")}</div>`);
  }
  ACT.bMeet = () => whenSheet("meet");
  ACT.bHire = () => whenSheet("hire");
  ACT.bWhenMore = (el) => whenSheet(el.dataset.a, true);
  ACT.bWhenGo = (el) => { closeSheet(); bAct(el.dataset.a, { day: el.dataset.d }); };
  ACT.bWork = () => {
    const p = S.bp;
    if (p && p.hire_on && p.hire_on <= ymd(new Date())) { bAct("work", { day: p.hire_on }); return; } // день уже настав: одразу
    const key = ymd;
    const days = [1, 0, -1, -2, -3, -4, -5, -6].map((n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      const word = n === 1 ? B.d_tomorrow : n === 0 ? B.d_today : n === -1 ? B.d_yesterday : d.toLocaleDateString(L === "pl" ? "pl-PL" : "uk-UA", { weekday: "long" });
      return `<button class="opt${n === 0 ? " on" : ""}" data-act="bWorkGo" data-d="${key(d)}">${esc(word)}, ${esc(bDate(key(d)))}</button>`;
    });
    openSheet(`<h3>${B.ask_day}</h3><div class="opts">${days.join("")}</div>`);
  };
  ACT.bWorkGo = (el) => { closeSheet(); bAct("work", { day: el.dataset.d }); };
  ACT.bNo = () => noSheet(B.ask_no, ["noans", "noint", "after", "self"]);
  ACT.bNoGo = (el) => { closeSheet(); bAct("no", { reason: el.dataset.r }); };
  // Фірма вже має максимум вакансій: кажемо одразу, а не після заповненої форми
  function bFull() {
    if (!BIZ || !S.firm || (S.bvacs || []).filter(bLive).length < S.firm.limit) return false;
    toast(B.limit.replace("{n}", S.firm.limit), true, 5000);
    return true;
  }
  ACT.bNew = () => { if (S.firm && !bFull()) openVac(null); };
  ACT.bEdit = (el) => { const v = bVac(el.dataset.id); if (v) openVac(v); };
  ACT.bTgl = async (el) => {
    const v = bVac(el.dataset.id);
    if (!v || el.dataset.busy) return;
    el.dataset.busy = "1";
    const to = !v.is_active;
    el.classList.toggle("on", to);
    try {
      await api("biz_vacancy_toggle", { id: v.id, active: to });
      v.is_active = to;
      toast(to ? B.t_shown : B.t_hidden);
    } catch (e) {
      aErrToast(e);
    }
    const row = $(`.vi[data-id="${v.id}"]`);
    if (row) row.outerHTML = bItem(v);
  };
  ACT.bProfile = () => viewBizReg(true);
  function viewBizReg(edit, keep) {
    const f = keep || S.firm || {};
    S.blang = S.blang || f.lang || L;
    const inp = (id, label, max, val, ph, type = "text") =>
      `<div class="fld" id="f_${id}"><label class="l" for="${id}">${label} *</label><input id="${id}" type="${type}" maxlength="${max}" value="${esc(val || "")}" placeholder="${esc(ph)}"><div class="err"></div></div>`;
    screen(`<div class="scr"><div class="body"><div class="pad">
      <div class="h2">${edit ? B.set_h : "🏢 " + B.reg_h}</div><p class="sub">${edit ? B.set_sub : B.reg_sub}</p>
      ${inp("bName", B.f_firm, 80, f.name, B.ph_firm)}${inp("bContact", B.f_contact, 60, f.contact, B.ph_contact)}${inp("bPhone", B.f_phone, 30, f.phone, "+48 600 000 000", "tel")}
      <div class="fld"><span class="l">${B.f_lang}</span><div class="chips">` +
      ["uk", "pl"].map((l) => `<button type="button" class="chip${S.blang === l ? " on" : ""}" data-act="bLang" data-v="${l}">${B["lang_" + l]}</button>`).join("") + `</div></div>
      ${edit ? "" : `<p class="hint">${B.rules}</p>`}
    </div></div><div class="foot"><button class="btn" data-act="bReg" data-edit="${edit ? 1 : ""}">${edit ? B.save_btn : B.reg_btn}</button></div></div>`, edit ? bizHome : null);
    stageNow();
  }
  function bErrs(d) {
    const errs = [];
    if (d.name.length < 2 || d.name.length > 80) errs.push(["f_bName", B.e_bad_firm]);
    if (d.contact.length < 2 || d.contact.length > 60) errs.push(["f_bContact", B.e_bad_contact]);
    if (!/^\+?[\d\s()-]{6,30}$/.test(d.phone) || d.phone.replace(/\D/g, "").length < 6) errs.push(["f_bPhone", B.e_bad_phone]);
    return errs;
  }
  const BKEY = { f_bName: "firm", f_bContact: "contact", f_bPhone: "phone" };
  const bMiss = (errs) => errs.map(([id]) => BKEY[id]);
  const bVals = () => ({ name: one1($("#bName").value), contact: one1($("#bContact").value), phone: one1($("#bPhone").value) });
  function rKeep() {
    if (!BIZ || S.firm || !$("#bName")) return;
    const v = { name: $("#bName").value, contact: $("#bContact").value, phone: $("#bPhone").value };
    if (v.name || v.contact || v.phone) drPut("reg", { v, l: S.blang }); else if (drGet("reg")) drDrop("reg");
  }
  ACT.bLang = (el) => { // мова кабінету змінюється одразу, введене зберігається
    S.blang = el.dataset.v;
    const keep = bVals(), edit = !!$("[data-act=bReg]").dataset.edit;
    setLang(S.blang);
    bizTexts();
    viewBizReg(edit, keep);
  };
  ACT.bReg = async (btn) => {
    if (S.busy) return;
    const d = bVals(), edit = !!btn.dataset.edit, errs = bErrs(d);
    if (errs.length && !edit) sendStage("reg", bMiss(errs), true);
    if (errs.length) { errs.forEach(([id, m]) => setErr(id, m)); scrollToErr(errs[0][0]); haptic("err"); return; }
    S.busy = true;
    btn.disabled = true;
    try {
      const j = await api("biz_profile", { ...d, lang: S.blang || L });
      S.firm = j.firm;
      drDrop("reg");
      S.busy = false;
      haptic("like");
      if (edit) toast(B.t_saved);
      bizHome();
      return;
    } catch (e) {
      const F = { bad_firm: ["f_bName", B.e_bad_firm], bad_contact: ["f_bContact", B.e_bad_contact], bad_phone: ["f_bPhone", B.e_bad_phone] };
      if (F[e.code]) { setErr(...F[e.code]); scrollToErr(F[e.code][0]); haptic("err"); } else aErrToast(e);
    }
    S.busy = false;
    btn.disabled = false;
  };

  // ── Відгуки ──
  async function renderAdmResp() {
    const j = await admLoad("adm-resp", A.resp_h, "adm_responses", { filter: S.respF }, "admReload");
    if (!j) return;
    S.resps = j.responses || [];
    setCounts(j.counts);
    const list = S.resps;
    admPane(`<div class="h2">${A.resp_h}</div><div class="chips fl" id="rChips">${respChips()}</div>` +
      (list.length ? list.map(respItem).join("")
        : S.respF === "contacted"
          ? `<div class="empty inl">${coinSvg("")}<h3>${A.resp_empty_done}</h3><p>${A.resp_empty_done_p}</p></div>`
          : S.respF === "rejected"
          ? `<div class="empty inl">${coinSvg("")}<h3>${A.resp_empty_rej}</h3><p>${A.resp_empty_rej_p}</p></div>`
          : `<div class="empty inl">${coinSvg("")}<h3>${S.respF === "new" ? A.resp_empty_new : A.resp_empty}</h3><p>${A.resp_empty_p}</p></div>`));
  }
  function respChips() {
    const n = (S.admin || {}).new_likes;
    const c = (k, label) => `<button class="chip${S.respF === k ? " on" : ""}" data-act="respF" data-f="${k}">${label}</button>`;
    return c("new", A.rf_new + (n ? ` (${n})` : "")) + c("contacted", A.rf_done) + c("rejected", A.rf_rej) + c("all", A.rf_all);
  }
  ACT.respF = (el) => { if (S.respF === el.dataset.f) return; S.respF = el.dataset.f; renderAdmResp(); };
  function respItem(r, i) {
    const rej = !!r.rejected_at;
    const done = !!r.contacted_at && !rej;
    const tel = r.phone ? String(r.phone).replace(/[^\d+]/g, "") : "";
    const nick = r.username && /^[A-Za-z0-9_]{3,32}$/.test(r.username) ? r.username : "";
    const tags = (r.relike_at ? `<i class="tagx">${A.tag_re}</i>` : "") + (r.invited_at && !rej ? `<i class="tagx">${A.tag_inv}</i>` : "");
    const by = r.invited_by && r.invited_by.name ? r.invited_by : null;
    return `<div class="cand${done ? " done" : ""}${rej ? " rej" : ""}${r.priority ? " gold" : ""}" id="rc${i}">
      <div class="ctop"><button class="ava" data-act="photoBig" data-i="${i}" aria-label="${esc(A.photo_aria)}">${avaInner(r.photo)}</button>
      <div><b>${esc(r.name)}, ${esc(r.age)}${r.sex === "f" ? " 👩" : r.sex === "m" ? " 👨" : ""}${Number(r.age) < 18 ? `<i class="warn">16-17</i>` : ""}${tags}${r.rating ? ` <i class="rts">⭐ ${esc(r.rating.s)}</i>` : ""}</b>
      <span>📍 ${esc(r.city)} · 🗣 ${esc((r.languages || []).map((x) => (x === "other" && r.other_lang ? r.other_lang : SPOKEN_SHORT[x] || x) + ((r.lang_levels || {})[x] ? " " + r.lang_levels[x] : "")).join(", "))}${pLow(r) ? ` <i class="warn">⚠️ PL</i>` : ""}</span>
      <span>${esc(ago(r.created_at))}${tel ? " · 📱 " + esc(r.phone) : ""}</span>${badges(r.priority, lvlOf(r), r.badges, "uk")}</div></div>
      <div class="about">❤ ${esc(r.vacancy_title)} · ${esc(r.vacancy_company)}${r.vacancy_city ? ", " + esc(r.vacancy_city) : ""}</div>
      ${by ? `<div class="byfr">${A.by_fr}: <b>${esc(by.name)}</b>${by.username ? " · @" + esc(by.username) : ""}</div>` : ""}
      ${r.about ? `<div class="about me">📝 ${esc(r.about)}</div>` : ""}
      ${r.cv ? `<button class="btn2 mt8 mb8" data-act="respCv" data-i="${i}">📎 CV</button>` : ""}
      <div class="cbtns">${tel ? `<a class="mini" href="tel:${esc(tel)}">${A.call}</a>` : `<span class="mini ghost off">${A.no_phone}</span>`}` +
      (nick ? `<button class="mini ghost" data-act="write" data-u="${esc(nick)}">${A.write}</button>` : `<span class="mini ghost off">${A.no_nick}</span>`) +
      (rej
        ? `<div class="rejl">❌ ${A.rej_is}${r.reject_reason && r.reject_reason !== "none" ? " · " + esc(A["rr_" + r.reject_reason] || "") : ""}</div>` +
          `<button class="mini inv" data-act="inv" data-i="${i}">${A.inv}</button>`
        : `<button class="mark" data-act="mark" data-i="${i}">${done ? A.marked : A.mark}</button>` +
          `<button class="mark no" data-act="rej" data-i="${i}">${A.rej}</button>`) + `</div></div>`;
  }
  function respRedraw(i) {
    const r = (S.resps || [])[i];
    const box = $("#rc" + i);
    if (box && r) box.outerHTML = respItem(r, i);
    const ch = $("#rChips");
    if (ch) ch.innerHTML = respChips();
  }
  ACT.respCv = (el) => { const r = (S.resps || [])[Number(el.dataset.i)]; if (r && r.cv) openUrl(r.cv); };
  ACT.rej = (el) => {
    const i = el.dataset.i;
    openSheet(`<h3>${A.rej_h}</h3><p>${A.rej_sub}</p><div class="opts">` +
      ["polish", "experience", "filled", "schedule", "none"].map((k) => `<button class="opt" data-act="rejGo" data-i="${i}" data-r="${k}">${A["rr_" + k]}</button>`).join("") + `</div>`);
  };
  ACT.rejGo = async (el) => {
    const i = Number(el.dataset.i), r = (S.resps || [])[i], reason = el.dataset.r;
    closeSheet();
    if (!r || r.busy) return;
    r.busy = true;
    try {
      const j = await api("adm_reject", { candidate_tg_id: r.candidate_tg_id, vacancy_id: r.vacancy_id, reason });
      Object.assign(r, { rejected_at: new Date().toISOString(), reject_reason: reason, contacted_at: null, invited_at: null });
      setCounts(j.counts);
      toast(j.delivered ? A.t_rej : A.t_nd.replace("{e}", humanErr(j.deliver_error || "")), !j.delivered);
      haptic("tap");
    } catch (e) {
      aErrToast(e);
    }
    r.busy = false;
    respRedraw(i);
  };
  ACT.inv = async (el) => {
    const i = Number(el.dataset.i), r = (S.resps || [])[i];
    if (!r || r.busy) return;
    if (!(await confirmBox(A.inv_q))) return;
    r.busy = true;
    try {
      const j = await api("adm_invite", { candidate_tg_id: r.candidate_tg_id, vacancy_id: r.vacancy_id });
      Object.assign(r, { rejected_at: null, reject_reason: null, contacted_at: null, invited_at: new Date().toISOString() });
      setCounts(j.counts);
      toast(j.delivered ? A.t_inv : A.t_nd.replace("{e}", humanErr(j.deliver_error || "")), !j.delivered);
      haptic("like");
    } catch (e) {
      aErrToast(e);
    }
    r.busy = false;
    respRedraw(i);
  };
  ACT.write = (el) => {
    const url = "https://t.me/" + el.dataset.u;
    try { if (ver("6.1")) { tg.openTelegramLink(url); return; } } catch { /* нижче */ }
    window.open(url, "_blank");
  };
  ACT.mark = async (el) => {
    const i = Number(el.dataset.i), r = (S.resps || [])[i];
    if (!r || el.dataset.busy) return;
    el.dataset.busy = "1";
    const to = !r.contacted_at;
    try {
      const j = await api("adm_contacted", { candidate_tg_id: r.candidate_tg_id, vacancy_id: r.vacancy_id, value: to });
      r.contacted_at = to ? new Date().toISOString() : null;
      setCounts(j.counts);
      haptic("tap");
    } catch (e) {
      aErrToast(e);
    }
    const box = $("#rc" + i);
    if (box) box.outerHTML = respItem(r, i);
    const ch = $("#rChips");
    if (ch) ch.innerHTML = respChips();
  };
  ACT.photoBig = (el) => {
    const r = (S.resps || [])[Number(el.dataset.i)];
    if (!r || !r.photo) return;
    openLayer(`<div class="body"><img class="big" src="${esc(r.photo)}" alt=""><div class="pad"><div class="h2">${esc(r.name)}, ${esc(r.age)}</div>
      <p class="sub">📍 ${esc(r.city)} · ${esc((r.categories || []).map((c) => CAT_LABEL.uk[c] || c).join(", "))}</p></div></div>
      <div class="dacts"><button class="btn2" data-act="layerClose">${A.close}</button></div>`);
  };

  // ── 📸 Фото людей ──
  // "Нові": ще не дивився; "Чекаємо": попросив інше; "Усі". Повідомлення людині, журнал і ховання анкети робить бот
  const phById = (id) => ((S.ph || {}).items || []).find((x) => x.id === Number(id));
  let phNote = "", phBusy = false;
  async function renderAdmPh() {
    S.phSel = null;
    const j = await admLoad("adm-ph", A.pf_h, "adm_photos", { filter: S.phF }, "admReload");
    if (!j) return;
    setCounts(j.counts);
    // Нових (чи тих, кого чекаємо) немає: одразу показуємо всі, щоб не дивитись на порожній екран
    if (!j.photos.length && S.phF !== "all" && j.tabs.all) { phNote = S.phF === "new" ? A.pf_none : ""; S.phF = "all"; renderAdmPh(); return; }
    S.ph = { items: j.photos, more: j.more, tabs: j.tabs };
    drawPh();
  }
  function drawPh() {
    const p = S.ph, sel = S.phSel, old = $("#pane .body"), y = old ? old.scrollTop : 0, fresh = S.phF === "new";
    const chips = ["new", "wait", "all"].filter((k) => p.tabs[k] || k === S.phF);
    const free = p.items.filter((x) => x.state !== "wait").length;
    const cell = (x) => `<button class="phc${sel && sel.has(x.id) ? " on" : ""}${sel && x.state === "wait" ? " dim" : ""}" data-act="phTap" data-id="${x.id}" aria-label="${esc(x.name)}, ${esc(x.age)}"${sel ? ` aria-pressed="${sel.has(x.id)}"` : ""}><i aria-hidden="true">👤</i>` +
      (x.photo ? `<img src="${esc(x.photo)}" alt="" loading="lazy">` : "") + (x.state === "wait" ? "<em>⏳</em>" : x.state === "new" && x.asked_at ? "<em>🔁</em>" : "") + `<span>${esc(x.name)}, ${esc(x.age)}</span></button>`;
    admPane(`<div class="ahead"><div class="h2">${A.pf_h}</div>${!sel && free > 1 ? `<button class="pill" data-act="phPick">${A.pf_pick}</button>` : ""}</div>` +
      (phNote && !fresh ? `<p class="sub">${phNote}</p>` : "") +
      (chips.length > 1 ? `<div class="chips fl">${chips.map((k) => `<button class="chip${S.phF === k ? " on" : ""}" data-act="phF" data-f="${k}">${A["pf_" + k]} (${p.tabs[k]})</button>`).join("")}</div>` : "") +
      (fresh && !sel && p.items.length > 1 ? `<div class="phtop"><button class="btn2" data-act="phSwipe">${A.pf_sw}</button><button class="btn2" data-act="phAllOk">${A.pf_allok}</button></div>` : "") +
      (p.items.length ? `<div class="phg">${p.items.map(cell).join("")}</div>` : `<div class="empty inl">${coinSvg("")}<h3>${A.pf_empty}</h3><p>${A.pf_empty_p}</p></div>`) +
      (p.more ? `<button class="btn2 mt8" data-act="phMore">${A.pf_more}</button>` : ""));
    if (sel) $("#pane").insertAdjacentHTML("beforeend", `<div class="dacts phbar"><button class="btn2" data-act="phCancel">${A.pf_cancel}</button><button class="btn" data-act="phAskSel"${sel.size ? "" : " disabled"}>${sel.size ? `${A.pf_ask} (${sel.size})` : A.pf_mark}</button></div>`);
    const b = $("#pane .body");
    if (b) b.scrollTop = y;
  }
  ACT.phF = (el) => { if (S.phF === el.dataset.f) return; S.phF = el.dataset.f; phNote = ""; renderAdmPh(); };
  ACT.phPick = () => { S.phSel = new Set(); drawPh(); };
  ACT.phCancel = () => { S.phSel = null; drawPh(); };
  // Наступні 30; false: уже перемкнули на інше
  async function phLoad() {
    const p = S.ph, f = S.phF, j = await api("adm_photos", { filter: f, before: p.items.length ? p.items[p.items.length - 1].at : p.last });
    if (S.ph !== p || S.phF !== f) return false;
    p.items.push(...j.photos.filter((x) => !phById(x.id)));
    p.more = j.more;
    return true;
  }
  ACT.phMore = async (el) => {
    el.disabled = true;
    try { if (await phLoad()) drawPh(); } catch (e) { el.disabled = false; aErrToast(e); }
  };
  ACT.phTap = (el) => {
    const x = phById(el.dataset.id);
    if (!x) return;
    if (!S.phSel) { phView(x); return; }
    if (x.state === "wait") { toast(A.pf_already); return; }
    if (!S.phSel.delete(x.id)) S.phSel.add(x.id);
    haptic("tap");
    drawPh();
  };
  function phView(x) {
    const st = (x.state === "wait" ? A.pf_waiting.replace("{a}", ago(x.asked_at)) + (x.reminded ? A.pf_reminded : "") : x.state === "new" && x.asked_at ? A.pf_swapped : "");
    const lines = [st, x.hidden ? A.pf_hid : "", x.blocked ? A.pf_blocked : ""].filter(Boolean).map((l) => `<span>${l}</span>`).join("");
    openLayer(`<div class="phv"><i aria-hidden="true">👤</i>${x.photo ? `<img src="${esc(x.photo)}" alt="">` : ""}<button class="phx" data-act="layerClose" aria-label="${A.pf_x}">✕</button></div>
      <div class="phi"><b>${esc(x.name)}, ${esc(x.age)}</b><span>📍 ${esc(x.city)}${x.username ? " · @" + esc(x.username) : ""} · ${esc(ago(new Date(x.at).toISOString()))}</span>${lines}</div>
      <div class="dacts phbar">` + (x.state === "wait" ? `<button class="btn" data-act="phOne" data-a="ok" data-id="${x.id}">${A.pf_keep}</button>`
        : `<button class="btn2" data-act="phOne" data-a="ask" data-id="${x.id}">${A.pf_ask}</button>` + (x.state === "new" ? `<button class="btn" data-act="phOne" data-a="ok" data-id="${x.id}">${A.pf_ok}</button>` : "")) + "</div>");
  }
  // Надіслати рішення; повертає, що вийшло з кожним. Список на екрані одразу оновлюється
  async function phSend(act, list) {
    const res = [];
    for (let i = 0; i < list.length; i += 50) {
      const j = await api("adm_photo_act", { act, items: list.slice(i, i + 50).map((x) => ({ id: x.id, at: x.at })) });
      res.push(...j.res);
      const p = S.ph;
      if (!p) continue;
      if (p.items.length) p.last = p.items[p.items.length - 1].at;
      for (const r of j.res) {
        const x = phById(r.id);
        if (!x || r.r === "err") continue;
        if (r.r === "ok") Object.assign(x, { state: "ok", hidden: r.shown ? false : x.hidden });
        else if (r.r === "ask" || r.r === "wait") Object.assign(x, { state: "wait", hidden: !!r.hid, asked_at: r.r === "ask" ? new Date().toISOString() : x.asked_at, reminded: false });
        else x.state = "";
      }
      p.items = p.items.filter((x) => x.state && (S.phF === "all" || x.state === S.phF));
      p.tabs = j.tabs;
      setCounts(j.counts);
    }
    return res;
  }
  // Після рішення: перемалювати; усе розібрали або фото вже інше, беремо свіжий список
  function phAfter(res) {
    if (S.tab !== "adm-ph" || !S.ph) return;
    if (!S.ph.items.length || res.some((r) => r.r === "new")) renderAdmPh();
    else drawPh();
  }
  function phToast(act, res) {
    const n = (f) => res.filter(f).length, one = res.length === 1 ? res[0] : null;
    if (one && one.r === "new") return toast(A.pf_t_new);
    if (one && one.r === "gone") return toast(A.pf_t_gone, true);
    if (res.every((r) => r.r === "err")) return toast(A.pf_t_err, true);
    if (act === "ok") return toast(one ? (one.shown ? A.pf_t_shown : A.pf_t_ok) : A.pf_t_oks.replace("{n}", n((r) => r.r === "ok")));
    if (one) return toast(one.r === "wait" ? A.pf_already : one.told === false ? A.pf_t_lost : one.hid ? A.pf_t_ask : A.pf_t_busy, one.told === false, 3200);
    const lost = n((r) => r.r === "ask" && !r.told), busy = n((r) => r.r === "ask" && !r.hid);
    toast(A.pf_t_many.replace("{n}", n((r) => r.r === "ask")) + (lost ? A.pf_t_many_lost.replace("{n}", lost) : "") + (busy ? A.pf_t_many_busy.replace("{n}", busy) : ""), false, lost || busy ? 5000 : 0);
  }
  async function phDo(act, list) {
    if (phBusy || !list.length) return;
    phBusy = true;
    try {
      const res = await phSend(act, list);
      if (act === "ask") S.phSel = null;
      closeLayer();
      phAfter(res);
      phToast(act, res);
      haptic(act === "ok" ? "like" : "tap");
    } catch (e) {
      aErrToast(e);
    }
    phBusy = false;
  }
  const phSure = (l) => confirmBox(A.pf_ask_q.replace("{n}", () => (l.length === 1 ? `${l[0].name}, ${l[0].age}` : l.length)));
  ACT.phOne = async (el) => {
    const x = phById(el.dataset.id), act = el.dataset.a;
    if (!x || (act === "ask" && !(await phSure([x])))) return;
    await phDo(act, [x]);
  };
  ACT.phAskSel = async () => {
    const list = S.ph.items.filter((x) => S.phSel && S.phSel.has(x.id));
    if (list.length && (await phSure(list))) await phDo("ask", list);
  };
  ACT.phAllOk = async () => {
    const list = S.ph.items.slice(), hid = list.filter((x) => x.hidden && x.asked_at).length;
    if (await confirmBox(A.pf_allok_q.replace("{n}", list.length) + (hid ? A.pf_allok_h.replace("{n}", hid) : ""))) await phDo("ok", list);
  };

  // Гортання: вправо "нормальне" (зберігається, щойно перейшов далі), вліво лише позначає. Людям нічого не йде, поки не натиснеш "Попросити" в сітці
  let phq = null;
  ACT.phSwipe = () => {
    const q = (phq = { i: 0, list: S.ph.items.slice(), hist: [], pend: null, sel: new Set(), saves: [], tail: null });
    openLayer(`<div class="phqh"><b id="phqN"></b><button class="phx" data-act="layerClose" aria-label="${A.pf_x}">✕</button></div><div class="deck" id="phDeck"></div>
      <div class="dacts phbar"><button class="act no" id="phBack" data-act="phBack" aria-label="${A.pf_back}">↩️</button><button class="btn2" data-act="phNo">${A.pf_sw_no}</button><button class="btn" data-act="phYes">${A.pf_sw_ok}</button></div>`);
    layerOff = () => phqEnd(q);
    phqDraw();
  };
  function phqDraw() {
    const q = phq, x = q && q.list[q.i];
    if (!q || !$("#phDeck")) return;
    if (!x) { closeLayer(); return; }
    $("#phqN").textContent = A.pf_n.replace("{i}", q.i + 1).replace("{n}", Math.max(q.list.length, S.ph.more ? q.total || (q.total = S.ph.tabs.new) : 0));
    const h = q.hist[q.hist.length - 1];
    $("#phBack").disabled = !h || h.sent;
    const nx = q.list[q.i + 1];
    $("#phDeck").innerHTML = `<div class="card ghost">${nx && nx.photo ? `<img src="${esc(nx.photo)}" alt="" hidden>` : ""}${coinSvg("")}</div><div class="card" id="phCard"><span class="st yes">${A.pf_yes}</span><span class="st no">${A.pf_no}</span>
      <div class="phv"><i aria-hidden="true">👤</i>${x.photo ? `<img src="${esc(x.photo)}" alt="" draggable="false">` : ""}</div><div class="phi"><b>${esc(x.name)}, ${esc(x.age)}</b><span>📍 ${esc(x.city)}</span>${x.asked_at ? `<span>${A.pf_swapped}</span>` : ""}</div></div>`;
    bindDrag($("#phCard"), phqGo, null);
    // Лишилось мало, а нові ще є: довантажуємо наперед
    if (S.ph.more && !q.tail && q.list.length - q.i < 6) {
      q.tail = phLoad().then((ok) => { if (ok) q.list.push(...S.ph.items.filter((y) => !q.list.some((z) => z.id === y.id))); }).catch(() => {}).then(() => { q.tail = null; });
    }
  }
  const phqSave = (q) => { // "нормальне" для попереднього фото
    const h = q.pend;
    if (!h) return;
    q.pend = null;
    h.sent = true;
    q.saves.push(phSend("ok", [h.x]).catch((e) => aErrToast(e)));
  };
  async function phqGo(ok, card) {
    const q = phq, x = q && q.list[q.i];
    if (!x || S.busy) return;
    S.busy = true;
    haptic(ok ? "like" : "tap");
    await flyOut(card || $("#phCard"), ok);
    if (q.i + 1 >= q.list.length && q.tail) await q.tail;
    S.busy = false;
    if (phq !== q) return;
    phqSave(q);
    const h = { x, ok, sent: false };
    q.hist.push(h);
    if (ok) q.pend = h; else q.sel.add(x.id);
    q.i++;
    phqDraw();
  }
  ACT.phYes = () => phqGo(true);
  ACT.phNo = () => phqGo(false);
  ACT.phBack = () => {
    const q = phq, h = q && !S.busy && q.hist[q.hist.length - 1];
    if (!h || h.sent) return;
    q.hist.pop();
    if (h.ok) q.pend = null; else q.sel.delete(h.x.id);
    q.i--;
    phqDraw();
  };
  async function phqEnd(q) {
    phq = null;
    const all = q.i >= q.list.length && !(S.ph && S.ph.more);
    phqSave(q);
    if (q.saves.length) await Promise.all(q.saves);
    if (S.tab !== "adm-ph" || !S.ph || S.vform) return;
    const sel = new Set(S.ph.items.filter((x) => q.sel.has(x.id)).map((x) => x.id));
    if (sel.size) { S.phSel = sel; drawPh(); toast(A.pf_marked.replace("{n}", sel.size), false, 4000); return; }
    phAfter([]);
    if (all) toast(A.pf_done);
  }

  // ── Питання ──
  async function renderAdmQ() {
    const j = await admLoad("adm-q", A.q_h, "adm_questions", { filter: S.qF }, "admReload");
    if (!j) return;
    S.qs = j.questions || [];
    setCounts(j.counts);
    const list = S.qs;
    admPane(`<div class="h2">${A.q_h}</div><p class="sub">${A.q_sub}</p><div class="chips fl" id="qChips">${qChips()}</div>` +
      (list.length ? list.map(qItem).join("") : `<div class="empty inl">${coinSvg("")}<h3>${A.q_empty}</h3><p>${A.q_empty_p}</p></div>`));
  }
  function qChips() {
    const n = (S.admin || {}).open_questions;
    const c = (k, label) => `<button class="chip${S.qF === k ? " on" : ""}" data-act="qF" data-f="${k}">${label}</button>`;
    return c("open", A.qf_open + (n ? ` (${n})` : "")) + c("all", A.qf_all);
  }
  ACT.qF = (el) => { if (S.qF === el.dataset.f) return; S.qF = el.dataset.f; renderAdmQ(); };
  function qItem(q, i) {
    const ini = String(q.name || "?").trim().charAt(0).toUpperCase() || "?";
    const tail = q.answered_at
      ? `<div class="bub me">${esc(q.answer)}<small>${q.delivered ? A.delivered : A.not_delivered + (q.deliver_error ? ": " + esc(humanErr(q.deliver_error)) : "")}</small></div>`
      : `<div class="reply"><textarea id="qa${i}" rows="1" maxlength="1000" placeholder="${esc(A.reply_ph)}" aria-label="${esc(A.reply_ph)}"></textarea>` +
        `<button data-act="qAns" data-i="${i}" aria-label="${esc(A.send)}">➤</button></div>`;
    return `<div class="qt" id="qt${i}"><div class="who"><div class="ava ini">${esc(ini)}</div><div><b>${esc(q.name)}${q.age ? ", " + esc(q.age) : ""}</b>` +
      `<span>${A.about_v} "${esc(q.vacancy_title)}${q.vacancy_company ? " · " + esc(q.vacancy_company) : ""}"</span></div></div>
      <div class="bub">${esc(q.text)}<small>${esc(ago(q.created_at))}</small></div>${tail}</div>`;
  }
  ACT.qAns = async (btn) => {
    const i = Number(btn.dataset.i), q = (S.qs || [])[i];
    const ta = $("#qa" + i);
    if (!q || !ta || btn.disabled) return;
    const answer = ta.value.trim();
    if (!answer) { toast(A.reply_empty, true); ta.focus(); return; }
    btn.disabled = true;
    ta.disabled = true;
    try {
      const j = await api("adm_answer", { question_id: q.id, answer });
      Object.assign(q, { answer, answered_at: new Date().toISOString(), delivered: !!j.delivered, deliver_error: j.deliver_error || null });
      setCounts(j.counts);
      toast(j.delivered ? A.t_answered : A.t_not_delivered, !j.delivered);
      haptic(j.delivered ? "like" : "err");
      const box = $("#qt" + i);
      if (box) box.outerHTML = qItem(q, i);
      const ch = $("#qChips");
      if (ch) ch.innerHTML = qChips();
    } catch (e) {
      if (e.code === "already_answered") { toast(A.t_already, true); renderAdmQ(); return; }
      aErrToast(e);
      btn.disabled = false;
      ta.disabled = false;
    }
  };

  // ───────────────────────── Повний екран ─────────────────────────
  // На весь екран — лише телефони з Telegram від 8.0. Годинник телефона й кнопки Telegram («Закрити», «⋯») лежать поверх
  // застосунку, тому все своє починаємо нижче: --safe-t = смуга телефона + смуга кнопок Telegram.
  let safeTop = 0;
  function lowScreen() { // висота, яка справді лишається нам
    const h = window.innerHeight - safeTop, cl = document.documentElement.classList;
    cl.toggle("lo7", h <= 700);
    cl.toggle("lo6", h <= 600);
  }
  function applySafe() {
    const st = document.documentElement.style, n = (o, k) => Number(o && o[k]) || 0;
    const full = !!(tg && tg.isFullscreen), s = full && tg.safeAreaInset, c = full && tg.contentSafeAreaInset;
    safeTop = full ? n(s, "top") + (n(c, "top") || 46) : 0; // 46 — висота кнопок, якщо Telegram її не повідомив
    const bottom = n(s, "bottom") + n(c, "bottom");
    st.setProperty("--safe-t", safeTop + "px");
    if (bottom) st.setProperty("--safe-b", `max(env(safe-area-inset-bottom,0px),${bottom}px)`); else st.removeProperty("--safe-b");
    lowScreen();
    fitDesc();
  }

  // ───────────────────────── Запуск ─────────────────────────
  if (tg) {
    try {
      tg.ready();
      tg.expand();
      if (ver("6.1")) { tg.setHeaderColor("#03123F"); tg.setBackgroundColor("#03123F"); tg.BackButton.onClick(onBack); }
      if (ver("7.10")) tg.setBottomBarColor("#020E33");
      if (ver("7.7")) tg.disableVerticalSwipes(); // щоб свайп картки не закривав застосунок
      if (ver("8.0")) {
        for (const ev of ["safeAreaChanged", "contentSafeAreaChanged", "fullscreenChanged"]) tg.onEvent(ev, applySafe);
        if ((tg.platform === "ios" || tg.platform === "android") && !tg.isFullscreen) tg.requestFullscreen();
      }
    } catch { /* старий Telegram — працюємо без цього */ }
  }
  applySafe();
  boot();
})();
