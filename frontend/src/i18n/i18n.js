import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

const DICT = {
  uz: {
    common: { soum: "so'm", back: "Orqaga", continue: "Davom etish", startTest: "Testni boshlash", learnMore: "Batafsil", free: "Bepul", perSession: "sessiya / dona", popular: "Ommabop", month: "oy", week: "hafta", brandName: "VOCABLY MOCK" },
    nav: { home: "Bosh sahifa", examTypes: "Imtihon turlari", prices: "Narxlar", online: "Online test", sample: "Natija namunasi", register: "Ro'yxatdan o'tish", login: "Kirish", dashboard: "Kabinet" },
    hero: {
      badge1: "AI orqali baholash", badge2: "4 ta bo'lim — to'liq format", badge3: "Vocably ekotizimining bir qismi",
      titleA: "Haqiqiy imtihondan oldin,", titleB: "haqiqiy sharoitda mashq qiling",
      lead: "Vocably Mock — haqiqiy IELTS imtihon muhitida o'zingizni sinab ko'ring. Server tomonidan boshqariladigan timer, real format va Writing/Speaking uchun AI tomonidan tayyorlangan batafsil feedback bilan maqsadli band'ingizga eriching.",
      ctaOffline: "Offline mock'ga yozilish", ctaOnline: "Online testni boshlash",
      stat1: "IELTS bo'limi", stat2: "AI avtomatik baholaydi", stat3: "onlayn kirish",
      summitTitle: "IELTS sayohatingiz", summitFrom: "Boshlang'ich", summitTo: "Maqsad", summitTarget: "Maqsad band"
    },
    mock: {
      heading: "Mock imtihon turlari", sub: "Sizga mos formatni tanlang — markazda yoki uydan turib",
      offTag: "OFFLINE", offTitle: "Markazda topshirish", offDesc: "Haqiqiy imtihon muhiti, jonli Speaking examiner va feedback folder.",
      offF1: "99.9% real imtihon muhiti", offF2: "3 smena: ertalab / kunduzi / kechqurun", offF3: "Jonli Speaking examiner", offF4: "Computer-based (CD) format", offF5: "Batafsil feedback folder",
      offCta: "Ro'yxatdan o'tish",
      onTag: "ONLINE", onTitle: "Uydan turib mashq", onDesc: "Istalgan vaqtda, AI baholash va bir zumda natija. Ancha arzon.",
      onF1: "Istalgan vaqt va joydan", onF2: "AI asosida baholash", onF3: "Bir zumda natija", onF4: "Cheksiz mashq imkoniyati", onF5: "Google / Apple orqali kirish",
      onCta: "Testni boshlash"
    },
    bands: { heading: "To'rt bo'lim — to'liq imtihon", listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking", lDur: "40 savol / 30 daqiqa", rDur: "3 passage / 60 daqiqa", wDur: "Task 1 + Task 2 / 60 daqiqa", sDur: "3 qism / 11-14 daqiqa" },
    why: { heading: "Nega Vocably Mock?", sub: "Natija beradigan tizim", f1t: "99.9% real muhit", f1d: "Haqiqiy CD IELTS interfeysi va tartibi bilan to'liq mos.", f2t: "Batafsil feedback", f2d: "Har bo'lim bo'yicha kuchli va zaif tomonlaringiz tahlili.", f3t: "Progress tracking", f3d: "Har mock bilan o'sishingizni grafiklarda kuzating.", f4t: "AI + rasmiy mezonlar", f4d: "Writing va Speaking IELTS rasmiy baholash mezonlari asosida sun'iy intellekt tomonidan tahlil qilinadi." },
    testi: { heading: "Foydalanuvchilar fikri", sub: "Maqsadli bandiga erishganlar" },
    ctaBand: { title: "Maqsadli bandingiz endi yaqin", sub: "Bugun birinchi qadamni tashlang. Maqsadli band'ingiz bir mock narida.", btn1: "Offline mock'ga yozilish", btn2: "Online testni boshlash" },
    footer: { desc: "Vocably Mock — Vocably platformasining IELTS mock imtihon tizimi. AI yordamida Writing va Speaking'ni baholaydi.", platform: "Platforma", brand: "VOCABLY", contact: "Aloqa", rights: "Barcha huquqlar himoyalangan.", addresses: "onlayn va tanlangan filiallarda", f1: "AI orqali Writing & Speaking baholash", f2: "4 ta IELTS bo'limi", f3: "Server tomonidan nazorat qilinuvchi timer", f4: "Vocably ekotizimining bir qismi" }
    ,
    offline: {
      breadcrumb: "Offline mock", heroTitle: "Offline Mock'ga yozilish", heroSub: "Markazda haqiqiy imtihon muhitida o'zingizni sinang",
      step1: "Shaxsiy", step2: "Sessiya", step3: "Tarif", stepPay: "To'lov", step4: "Tasdiq",
      firstName: "Ism", lastName: "Familiya", phone: "Telefon raqam", email: "Email", level: "Hozirgi darajangiz", levelPh: "Darajani tanlang",
      location: "Manzil", locationPh: "Filialni tanlang", date: "Sana", datePh: "Sanani tanlang", shift: "Smena", format: "Format",
      morning: "Ertalabki", afternoon: "Kunduzgi", evening: "Kechki",
      cd: "Computer-based (CD)", cdDesc: "Kompyuterda topshiriladi", cefr: "Multi-Level (CEFR)", cefrDesc: "CEFR darajasi bo'yicha",
      tariff: "Tarifni tanlang", tariffNote: "Offline narxlar jonli examiner, joy va feedback folder bilan birga.",
      times: "martalik", select: "Tanlash", packagesHeading: "Mock paketlari va narxlari", packagesSub: "Ko'proq sessiya — arzonroq narx. O'zingizga mos paketni tanlang.",
      successTitle: "Tabriklaymiz! Ro'yxatdan o'tdingiz", successSub: "Tafsilotlar SMS orqali yuboriladi. Vocably Mock'ga xush kelibsiz!",
      smsNote: "Imtihondan 24 soat oldin SMS eslatma yuboriladi.",
      summary: "Buyurtma xulosasi", sFormat: "Format", sShift: "Smena", sTariff: "Tarif", sSessions: "Sessiyalar", sTotal: "Jami", sEmpty: "Tanlovlaringiz shu yerda ko'rinadi",
      sPayment: "To'lov usuli", sSeats: "Bo'sh joy", sPaid: "To'landi",
      confirmBtn: "Tasdiqlash va yozilish", goDashboard: "Online platformaga o'tish"
    },
    seats: {
      available: "Joy bor", limited: "Kam qoldi", full: "To'ldi",
      left: "joy qoldi", of: "dan", checking: "Joylar tekshirilmoqda...",
      pickFirst: "Bo'sh joylarni ko'rish uchun filial va sanani tanlang",
      fullNote: "Bu smena to'ldi — boshqa smena yoki sanani tanlang"
    },
    pay: {
      heading: "To'lov usulini tanlang", sub: "Xavfsiz to'lov — karta ma'lumotlaringiz saqlanmaydi.",
      payme: "Karta yoki Payme balansi", click: "Click Evolution / Pass", uzum: "Uzum Bank / nasiya", cash: "Markazda naqd to'lash",
      payBtn: "To'lash", cashBtn: "Tasdiqlash (joyida to'lov)", processing: "To'lov amalga oshirilmoqda...",
      redirect: "ga yo'naltirilmoqda...", secured: "256-bit SSL bilan himoyalangan", amount: "To'lov summasi",
      cashNote: "Imtihon kuni markazda naqd to'laysiz.", choose: "Avval to'lov usulini tanlang"
    },
    online: {
      breadcrumb: "Online mock", heroTitle: "Online Mock — uydan turib mashq", heroSub: "Istalgan vaqtda, AI baholash bilan bir zumda natija",
      advHeading: "Online'ning afzalliklari", a1: "Bir zumda natija", a1d: "Test tugashi bilanoq band'ingizni ko'ring.", a2: "AI baholash", a2d: "Writing va Speaking Gemini AI tomonidan baholanadi.", a3: "Cheksiz mashq", a3d: "Xohlagancha mock yeching, chegara yo'q.", a4: "Google / Apple kirish", a4d: "Bir tugma bilan tez kirish.",
      priceHeading: "Online narxlar", priceSub: "Offline'dan ancha arzon — joy va examiner harajati yo'q",
      single: "Single Test", singleD: "1 to'liq online mock", weekly: "Weekly Pass", weeklyD: "7 kun cheksiz mock", monthly: "Monthly Pass", monthlyD: "30 kun cheksiz + AI feedback", trial: "Free Trial", trialD: "1 bo'lim bepul sinab ko'rish",
      ctaTrial: "Bepul sinab ko'rish", ctaLogin: "Login / Ro'yxat"
    },
    auth: {
      leftTitle: "Uydan turib maqsadingiz sari qadam tashlang", leftSub: "Online platformaga kiring va cheksiz mashq qiling.",
      adv1: "Cheksiz online mock", adv2: "AI feedback va tahlil", adv3: "Progress tracking",
      loginTab: "Kirish", registerTab: "Ro'yxat", emailOrPhone: "Email yoki telefon", password: "Parol", confirmPassword: "Parolni tasdiqlang", name: "To'liq ism",
      loginBtn: "Kirish", registerBtn: "Ro'yxatdan o'tish", or: "yoki", google: "Google orqali kirish", apple: "Apple orqali kirish", backHome: "Bosh sahifaga qaytish",
      otpTitle: "Tasdiqlash kodi", otpSub: "raqamiga yuborilgan 6 xonali kodni kiriting", otpVerify: "Tasdiqlash", otpResend: "Kodni qayta yuborish", otpResendIn: "Qayta yuborish", forgot: "Parolni unutdingizmi?"
    },
    dash: {
      greeting: "Salom", subtitle: "Maqsadli bandingizga yana", subtitle2: "band qoldi. Bugun mashq qilamizmi?",
      statLast: "So'nggi overall", statGrowth: "O'sish", statMocks: "Topshirilgan mock", statStreak: "Kunlik streak",
      available: "Mavjud mock imtihonlar", recent: "So'nggi natijalar", startNew: "Yangi mock boshlash", start: "Boshlash", view: "Ko'rish", noResults: "Hali natijalar yo'q", overall: "Overall"
    },
    test: {
      submit: "Topshirish", prev: "Oldingi", next: "Keyingi", question: "Savol", of: "/", words: "so'z", part: "Qism",
      navTitle: "Savollar", confirmSubmit: "Testni topshirasizmi?", confirmSubmitDesc: "Topshirgandan keyin javoblarni o'zgartira olmaysiz.", cancel: "Bekor qilish", yesSubmit: "Ha, topshirish",
      passage: "Matn", listeningNote: "Audio'ni eshiting va savollarga javob bering", writingNote: "Quyidagi mavzuda insho yozing", speakingNote: "Savolni o'qing va javobingizni yozib oling", record: "Yozib olish", recording: "Yozilmoqda...", stopRecord: "To'xtatish", answered: "javob berildi", playAudio: "Audio'ni ijro etish", pauseAudio: "To'xtatib turish",
      loading: "Imtihon yuklanmoqda...", errorTitle: "Ulanishda xatolik", errorSub: "Serverga ulanib bo'lmadi. Internetni tekshiring va qayta urinib ko'ring.", retry: "Qayta urinish",
      sectionLocked: "Bu bo'lim vaqti tugadi — javoblar saqlandi va qulflandi.", audioOnce: "Audio faqat BIR MARTA ijro etiladi. Ortga qaytarib bo'lmaydi.", audioPlayedOnce: "Audio boshlandi — qayta ijro etib bo'lmaydi.",
      demoMode: "Demo rejimi — server ulanmagan, natija qurilmangizda hisoblanadi.",
      reviewTitle: "Topshirishdan oldin ko'rib chiqing", reviewSub: "Javobsiz savollaringiz bor. Baribir topshirasizmi?", unanswered: "javobsiz", jumpTo: "O'tish", micPermission: "Mikrofonga ruxsat kerak", micDenied: "Mikrofonga ruxsat berilmadi — brauzer sozlamalarini tekshiring.", gapPlaceholder: "Javobingizni yozing...",
      speakingPrep: "Tayyorgarlik", speakingPrepNote: "Javobingizni tayyorlash uchun vaqtingiz bor", listenNote: "Diqqat bilan tinglang — audio faqat bir marta ijro etiladi"
    },
    result: {
      title: "Mock natijasi", congrats: "Ajoyib natija! Maqsadli bandingizga yaqinlashdingiz.", overall: "Umumiy band", breakdown: "Bo'limlar tahlili",
      feedback: "Batafsil feedback", strengths: "Kuchli tomonlar", improvements: "Yaxshilash kerak",
      backDashboard: "Kabinetga qaytish", retry: "Yana mashq qilish", academic: "Academic",
      analysis: "Javoblar tahlili", pending: "Baholanmoqda", pendingNote: "Writing va Speaking Gemini AI tomonidan baholanmoqda — bir necha soniya kuting.",
      rawScore: "Xom ball", yourAns: "Sizning javobingiz", correctAns: "To'g'ri javob", correctMark: "To'g'ri", wrongMark: "Noto'g'ri", noAnswer: "Javob yo'q",
      aiFeedback: "AI baholovchi izohi", criteria: "Mezonlar bo'yicha baho", taskAchievement: "Task Achievement", coherence: "Coherence & Cohesion", lexical: "Lexical Resource", grammar: "Grammar Range & Accuracy", fluency: "Fluency & Coherence", pronunciation: "Pronunciation", transcript: "Sizning nutqingiz transkripti", essayText: "Sizning insho matningiz", gradingError: "Baholashda xatolik yuz berdi — qayta urinib ko'ring", regrade: "Qayta baholash"
    },
    admin: {
      title: "Admin — Savollar boshqaruvi", sub: "Mock savollarini qo'shing va tahrirlang", addQuestion: "Savol qo'shish", section: "Bo'lim",
      passage: "Matn / Audio tavsifi", passagePh: "Reading passage yoki audio transkripti...", questionText: "Savol matni", questionPh: "Savolni kiriting...",
      options: "Variantlar", correct: "To'g'ri javob", save: "Saqlash", cancel: "Bekor qilish", existing: "Mavjud savollar", noQuestions: "Bu bo'limda hali savol yo'q", deleteQ: "O'chirish", addOption: "Variant qo'shish", correctMark: "To'g'ri", questionsCount: "savol"
    }
  },

  ru: {
    common: { soum: "сум", back: "Назад", continue: "Продолжить", startTest: "Начать тест", learnMore: "Подробнее", free: "Бесплатно", perSession: "сессия / шт", popular: "Популярно", month: "мес", week: "нед", brandName: "VOCABLY MOCK" },
    nav: { home: "Главная", examTypes: "Типы экзаменов", prices: "Цены", online: "Онлайн тест", sample: "Пример результата", register: "Регистрация", login: "Войти", dashboard: "Кабинет" },
    hero: {
      badge1: "Оценка через AI", badge2: "4 секции — полный формат", badge3: "Часть экосистемы Vocably",
      titleA: "Прежде чем сдавать настоящий экзамен,", titleB: "тренируйтесь в реальных условиях",
      lead: "Vocably Mock — проверьте себя в настоящей среде IELTS. Таймер под контролем сервера, реальный формат и подробный AI-фидбек по Writing и Speaking для достижения целевого балла.",
      ctaOffline: "Записаться на офлайн mock", ctaOnline: "Начать онлайн тест",
      stat1: "секции IELTS", stat2: "AI оценивает автоматически", stat3: "доступ онлайн",
      summitTitle: "Ваш путь к IELTS", summitFrom: "Старт", summitTo: "Цель", summitTarget: "Целевой балл"
    },
    mock: {
      heading: "Типы mock экзаменов", sub: "Выберите подходящий формат — в центре или из дома",
      offTag: "ОФЛАЙН", offTitle: "Сдача в центре", offDesc: "Реальная среда экзамена, живой Speaking экзаменатор и папка с фидбеком.",
      offF1: "99.9% реальная среда экзамена", offF2: "3 смены: утро / день / вечер", offF3: "Живой Speaking экзаменатор", offF4: "Формат Computer-based (CD)", offF5: "Подробная папка фидбека",
      offCta: "Регистрация",
      onTag: "ОНЛАЙН", onTitle: "Практика из дома", onDesc: "В любое время, AI оценка и мгновенный результат. Намного дешевле.",
      onF1: "В любое время и место", onF2: "Оценка на основе AI", onF3: "Мгновенный результат", onF4: "Безлимитная практика", onF5: "Вход через Google / Apple",
      onCta: "Начать тест"
    },
    bands: { heading: "Четыре секции — полный экзамен", listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking", lDur: "40 вопросов / 30 минут", rDur: "3 passage / 60 минут", wDur: "Task 1 + Task 2 / 60 минут", sDur: "3 части / 11-14 минут" },
    why: { heading: "Почему Vocably Mock?", sub: "Система, дающая результат", f1t: "99.9% реальная среда", f1d: "Полное соответствие интерфейсу и порядку CD IELTS.", f2t: "Подробный фидбек", f2d: "Анализ сильных и слабых сторон по каждой секции.", f3t: "Отслеживание прогресса", f3d: "Следите за ростом с каждым mock в графиках.", f4t: "AI + официальные критерии", f4d: "Writing и Speaking анализируются ИИ по официальным критериям оценки IELTS." },
    testi: { heading: "Отзывы пользователей", sub: "Те, кто достиг цели" },
    ctaBand: { title: "Ваш целевой балл уже близко", sub: "Сделайте первый шаг сегодня. Ваш целевой балл — в одном mock.", btn1: "Записаться на офлайн mock", btn2: "Начать онлайн тест" },
    footer: { desc: "Vocably Mock — система пробных экзаменов IELTS от платформы Vocably. Writing и Speaking оцениваются с помощью AI.", platform: "Платформа", brand: "VOCABLY", contact: "Контакты", rights: "Все права защищены.", addresses: "онлайн и в отдельных филиалах", f1: "Оценка Writing и Speaking через AI", f2: "4 секции IELTS", f3: "Таймер под контролем сервера", f4: "Часть экосистемы Vocably" },
    offline: {
      breadcrumb: "Офлайн mock", heroTitle: "Запись на офлайн Mock", heroSub: "Проверьте себя в реальной среде экзамена в центре",
      step1: "Личное", step2: "Сессия", step3: "Тариф", stepPay: "Оплата", step4: "Подтверждение",
      firstName: "Имя", lastName: "Фамилия", phone: "Номер телефона", email: "Email", level: "Ваш текущий уровень", levelPh: "Выберите уровень",
      location: "Филиал", locationPh: "Выберите филиал", date: "Дата", datePh: "Выберите дату", shift: "Смена", format: "Формат",
      morning: "Утренняя", afternoon: "Дневная", evening: "Вечерняя",
      cd: "Computer-based (CD)", cdDesc: "Сдаётся на компьютере", cefr: "Multi-Level (CEFR)", cefrDesc: "По уровню CEFR",
      tariff: "Выберите тариф", tariffNote: "Офлайн цены включают живого экзаменатора, место и папку фидбека.",
      times: "раз", select: "Выбрать", packagesHeading: "Пакеты mock и цены", packagesSub: "Больше сессий — ниже цена. Выберите подходящий пакет.",
      successTitle: "Поздравляем! Вы зарегистрированы", successSub: "Детали будут отправлены по SMS. Добро пожаловать в Vocably Mock!",
      smsNote: "SMS-напоминание придёт за 24 часа до экзамена.",
      summary: "Сводка заказа", sFormat: "Формат", sShift: "Смена", sTariff: "Тариф", sSessions: "Сессии", sTotal: "Итого", sEmpty: "Ваш выбор появится здесь",
      sPayment: "Способ оплаты", sSeats: "Свободно", sPaid: "Оплачено",
      confirmBtn: "Подтвердить и записаться", goDashboard: "Перейти на онлайн платформу"
    },
    seats: {
      available: "Есть места", limited: "Мало мест", full: "Мест нет",
      left: "мест свободно", of: "из", checking: "Проверка мест...",
      pickFirst: "Выберите филиал и дату, чтобы увидеть свободные места",
      fullNote: "Эта смена заполнена — выберите другую смену или дату"
    },
    pay: {
      heading: "Выберите способ оплаты", sub: "Безопасная оплата — данные карты не сохраняются.",
      payme: "Карта или баланс Payme", click: "Click Evolution / Pass", uzum: "Uzum Bank / рассрочка", cash: "Наличными в центре",
      payBtn: "Оплатить", cashBtn: "Подтвердить (оплата на месте)", processing: "Идёт оплата...",
      redirect: " — переход...", secured: "Защищено 256-bit SSL", amount: "Сумма оплаты",
      cashNote: "Вы оплатите наличными в центре в день экзамена.", choose: "Сначала выберите способ оплаты"
    },
    online: {
      breadcrumb: "Онлайн mock", heroTitle: "Онлайн Mock — практика из дома", heroSub: "В любое время, мгновенный результат с AI оценкой",
      advHeading: "Преимущества онлайн", a1: "Мгновенный результат", a1d: "Узнайте балл сразу после теста.", a2: "AI оценка", a2d: "Writing и Speaking оцениваются Gemini AI.", a3: "Безлимитная практика", a3d: "Решайте mock сколько угодно.", a4: "Вход Google / Apple", a4d: "Быстрый вход в один клик.",
      priceHeading: "Онлайн цены", priceSub: "Намного дешевле офлайн — нет затрат на место и экзаменатора",
      single: "Single Test", singleD: "1 полный онлайн mock", weekly: "Weekly Pass", weeklyD: "7 дней безлимит", monthly: "Monthly Pass", monthlyD: "30 дней безлимит + AI фидбек", trial: "Free Trial", trialD: "1 секция бесплатно",
      ctaTrial: "Попробовать бесплатно", ctaLogin: "Вход / Регистрация"
    },
    auth: {
      leftTitle: "Сделайте шаг к цели из дома", leftSub: "Войдите на онлайн платформу и тренируйтесь без ограничений.",
      adv1: "Безлимитные онлайн mock", adv2: "AI фидбек и анализ", adv3: "Отслеживание прогресса",
      loginTab: "Вход", registerTab: "Регистрация", emailOrPhone: "Email или телефон", password: "Пароль", confirmPassword: "Подтвердите пароль", name: "Полное имя",
      loginBtn: "Войти", registerBtn: "Зарегистрироваться", or: "или", google: "Войти через Google", apple: "Войти через Apple", backHome: "Вернуться на главную",
      otpTitle: "Код подтверждения", otpSub: "Введите 6-значный код, отправленный на", otpVerify: "Подтвердить", otpResend: "Отправить код снова", otpResendIn: "Повторить через", forgot: "Забыли пароль?"
    },
    dash: {
      greeting: "Привет", subtitle: "До целевого балла ещё", subtitle2: "балл. Потренируемся сегодня?",
      statLast: "Последний overall", statGrowth: "Рост", statMocks: "Сдано mock", statStreak: "Дневной стрик",
      available: "Доступные mock экзамены", recent: "Последние результаты", startNew: "Начать новый mock", start: "Начать", view: "Смотреть", noResults: "Пока нет результатов", overall: "Overall"
    },
    test: {
      submit: "Завершить", prev: "Назад", next: "Далее", question: "Вопрос", of: "/", words: "слов", part: "Часть",
      navTitle: "Вопросы", confirmSubmit: "Завершить тест?", confirmSubmitDesc: "После завершения нельзя изменить ответы.", cancel: "Отмена", yesSubmit: "Да, завершить",
      passage: "Текст", listeningNote: "Прослушайте аудио и ответьте на вопросы", writingNote: "Напишите эссе на следующую тему", speakingNote: "Прочитайте вопрос и запишите ответ", record: "Записать", recording: "Запись...", stopRecord: "Остановить", answered: "отвечено", playAudio: "Воспроизвести", pauseAudio: "Пауза",
      loading: "Загрузка экзамена...", errorTitle: "Ошибка подключения", errorSub: "Не удалось подключиться к серверу. Проверьте интернет и повторите.", retry: "Повторить",
      sectionLocked: "Время этой секции истекло — ответы сохранены и заблокированы.", audioOnce: "Аудио воспроизводится ТОЛЬКО ОДИН РАЗ. Перемотка недоступна.", audioPlayedOnce: "Аудио запущено — повторное воспроизведение недоступно.",
      demoMode: "Демо-режим — сервер не подключён, результат считается на вашем устройстве.",
      reviewTitle: "Проверьте перед отправкой", reviewSub: "У вас есть вопросы без ответа. Всё равно отправить?", unanswered: "без ответа", jumpTo: "Перейти", micPermission: "Нужен доступ к микрофону", micDenied: "Доступ к микрофону не предоставлен — проверьте настройки браузера.", gapPlaceholder: "Введите ваш ответ...",
      speakingPrep: "Подготовка", speakingPrepNote: "У вас есть время подготовить ответ", listenNote: "Слушайте внимательно — аудио воспроизводится только один раз"
    },
    result: {
      title: "Результат mock", congrats: "Отличный результат! Вы приблизились к целевому баллу.", overall: "Общий балл", breakdown: "Анализ секций",
      feedback: "Подробный фидбек", strengths: "Сильные стороны", improvements: "Нужно улучшить",
      backDashboard: "Вернуться в кабинет", retry: "Тренироваться снова", academic: "Academic",
      analysis: "Анализ ответов", pending: "На проверке", pendingNote: "Writing и Speaking оцениваются Gemini AI — подождите несколько секунд.",
      rawScore: "Сырой балл", yourAns: "Ваш ответ", correctAns: "Правильный ответ", correctMark: "Верно", wrongMark: "Неверно", noAnswer: "Нет ответа",
      aiFeedback: "Комментарий AI-эксперта", criteria: "Оценка по критериям", taskAchievement: "Task Achievement", coherence: "Coherence & Cohesion", lexical: "Lexical Resource", grammar: "Grammar Range & Accuracy", fluency: "Fluency & Coherence", pronunciation: "Pronunciation", transcript: "Транскрипт вашей речи", essayText: "Текст вашего эссе", gradingError: "Ошибка при оценке — попробуйте снова", regrade: "Оценить заново"
    },
    admin: {
      title: "Админ — Управление вопросами", sub: "Добавляйте и редактируйте вопросы mock", addQuestion: "Добавить вопрос", section: "Секция",
      passage: "Текст / Описание аудио", passagePh: "Reading passage или транскрипт аудио...", questionText: "Текст вопроса", questionPh: "Введите вопрос...",
      options: "Варианты", correct: "Правильный ответ", save: "Сохранить", cancel: "Отмена", existing: "Существующие вопросы", noQuestions: "В этой секции пока нет вопросов", deleteQ: "Удалить", addOption: "Добавить вариант", correctMark: "Верный", questionsCount: "вопросов"
    }
  },

  en: {
    common: { soum: "UZS", back: "Back", continue: "Continue", startTest: "Start test", learnMore: "Learn more", free: "Free", perSession: "per session", popular: "Popular", month: "mo", week: "wk", brandName: "VOCABLY MOCK" },
    nav: { home: "Home", examTypes: "Exam types", prices: "Pricing", online: "Online test", sample: "Sample result", register: "Register", login: "Login", dashboard: "Dashboard" },
    hero: {
      badge1: "AI-based scoring", badge2: "4 sections — full format", badge3: "Part of the Vocably ecosystem",
      titleA: "Before the real exam,", titleB: "practice under real conditions",
      lead: "Vocably Mock — test yourself in a true IELTS environment. A server-controlled timer, the real exam format, and detailed AI feedback on Writing and Speaking to reach your target band.",
      ctaOffline: "Register for offline mock", ctaOnline: "Start online test",
      stat1: "IELTS sections", stat2: "AI scores automatically", stat3: "online access",
      summitTitle: "Your IELTS journey", summitFrom: "Start", summitTo: "Goal", summitTarget: "Target band"
    },
    mock: {
      heading: "Mock exam types", sub: "Choose the format that fits — at the center or from home",
      offTag: "OFFLINE", offTitle: "Take it at the center", offDesc: "Real exam environment, live Speaking examiner and a feedback folder.",
      offF1: "99.9% real exam environment", offF2: "3 shifts: morning / afternoon / evening", offF3: "Live Speaking examiner", offF4: "Computer-based (CD) format", offF5: "Detailed feedback folder",
      offCta: "Register",
      onTag: "ONLINE", onTitle: "Practice from home", onDesc: "Anytime, AI scoring and instant results. Much cheaper.",
      onF1: "Anytime, anywhere", onF2: "AI-based scoring", onF3: "Instant results", onF4: "Unlimited practice", onF5: "Login with Google / Apple",
      onCta: "Start test"
    },
    bands: { heading: "Four sections — a full exam", listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking", lDur: "40 questions / 30 min", rDur: "3 passages / 60 min", wDur: "Task 1 + Task 2 / 60 min", sDur: "3 parts / 11-14 min" },
    why: { heading: "Why Vocably Mock?", sub: "A system that delivers results", f1t: "99.9% real environment", f1d: "Fully matches the real CD IELTS interface and flow.", f2t: "Detailed feedback", f2d: "Analysis of your strengths and weaknesses per section.", f3t: "Progress tracking", f3d: "Track your growth with every mock on charts.", f4t: "AI + official criteria", f4d: "Writing and Speaking are analysed by AI against the official IELTS band descriptors." },
    testi: { heading: "What our users say", sub: "Those who reached their target band" },
    ctaBand: { title: "Your target band is now within reach", sub: "Take your first step today. Your target band is one mock away.", btn1: "Register for offline mock", btn2: "Start online test" },
    footer: { desc: "Vocably Mock — the IELTS mock exam system from the Vocably platform. Writing and Speaking are scored with AI.", platform: "Platform", brand: "VOCABLY", contact: "Contact", rights: "All rights reserved.", addresses: "online and at select branches", f1: "AI-scored Writing & Speaking", f2: "4 IELTS sections", f3: "Server-controlled timer", f4: "Part of the Vocably ecosystem" },
    offline: {
      breadcrumb: "Offline mock", heroTitle: "Register for offline Mock", heroSub: "Test yourself in a real exam environment at the center",
      step1: "Personal", step2: "Session", step3: "Tariff", stepPay: "Payment", step4: "Confirm",
      firstName: "First name", lastName: "Last name", phone: "Phone number", email: "Email", level: "Your current level", levelPh: "Select level",
      location: "Location", locationPh: "Select a branch", date: "Date", datePh: "Pick a date", shift: "Shift", format: "Format",
      morning: "Morning", afternoon: "Afternoon", evening: "Evening",
      cd: "Computer-based (CD)", cdDesc: "Taken on a computer", cefr: "Multi-Level (CEFR)", cefrDesc: "By CEFR level",
      tariff: "Choose a tariff", tariffNote: "Offline prices include a live examiner, venue and feedback folder.",
      times: "× Session", select: "Select", packagesHeading: "Mock packages & pricing", packagesSub: "More sessions — lower price. Pick the package that fits you.",
      successTitle: "Congratulations! You're registered", successSub: "Details will be sent via SMS. Welcome to Vocably Mock!",
      smsNote: "An SMS reminder is sent 24 hours before the exam.",
      summary: "Order summary", sFormat: "Format", sShift: "Shift", sTariff: "Tariff", sSessions: "Sessions", sTotal: "Total", sEmpty: "Your selections will appear here",
      sPayment: "Payment method", sSeats: "Seats left", sPaid: "Paid",
      confirmBtn: "Confirm & register", goDashboard: "Go to online platform"
    },
    seats: {
      available: "Seats available", limited: "Few left", full: "Full",
      left: "seats left", of: "of", checking: "Checking seats...",
      pickFirst: "Select a branch and date to see available seats",
      fullNote: "This shift is full — pick another shift or date"
    },
    pay: {
      heading: "Choose a payment method", sub: "Secure payment — your card details are not stored.",
      payme: "Card or Payme balance", click: "Click Evolution / Pass", uzum: "Uzum Bank / installment", cash: "Pay cash at the center",
      payBtn: "Pay", cashBtn: "Confirm (pay on site)", processing: "Processing payment...",
      redirect: " — redirecting...", secured: "Secured with 256-bit SSL", amount: "Amount to pay",
      cashNote: "You'll pay in cash at the center on exam day.", choose: "Select a payment method first"
    },
    online: {
      breadcrumb: "Online mock", heroTitle: "Online Mock — practice from home", heroSub: "Anytime, instant results with AI scoring",
      advHeading: "Online advantages", a1: "Instant results", a1d: "See your band right after the test.", a2: "AI scoring", a2d: "Writing and Speaking scored by Gemini AI.", a3: "Unlimited practice", a3d: "Take as many mocks as you want.", a4: "Google / Apple login", a4d: "Fast one-click access.",
      priceHeading: "Online pricing", priceSub: "Much cheaper than offline — no venue or examiner costs",
      single: "Single Test", singleD: "1 full online mock", weekly: "Weekly Pass", weeklyD: "7 days unlimited", monthly: "Monthly Pass", monthlyD: "30 days unlimited + AI feedback", trial: "Free Trial", trialD: "Try 1 section free",
      ctaTrial: "Try for free", ctaLogin: "Login / Register"
    },
    auth: {
      leftTitle: "Step toward your goal from home", leftSub: "Log in to the online platform and practice without limits.",
      adv1: "Unlimited online mocks", adv2: "AI feedback and analysis", adv3: "Progress tracking",
      loginTab: "Login", registerTab: "Register", emailOrPhone: "Email or phone", password: "Password", confirmPassword: "Confirm password", name: "Full name",
      loginBtn: "Login", registerBtn: "Register", or: "or", google: "Continue with Google", apple: "Continue with Apple", backHome: "Back to home",
      otpTitle: "Verification code", otpSub: "Enter the 6-digit code sent to", otpVerify: "Verify", otpResend: "Resend code", otpResendIn: "Resend in", forgot: "Forgot password?"
    },
    dash: {
      greeting: "Hello", subtitle: "Just", subtitle2: "band to your target. Shall we practice today?",
      statLast: "Last overall", statGrowth: "Growth", statMocks: "Mocks taken", statStreak: "Daily streak",
      available: "Available mock exams", recent: "Recent results", startNew: "Start new mock", start: "Start", view: "View", noResults: "No results yet", overall: "Overall"
    },
    test: {
      submit: "Submit", prev: "Previous", next: "Next", question: "Question", of: "of", words: "words", part: "Part",
      navTitle: "Questions", confirmSubmit: "Submit the test?", confirmSubmitDesc: "You can't change answers after submitting.", cancel: "Cancel", yesSubmit: "Yes, submit",
      passage: "Passage", listeningNote: "Listen to the audio and answer the questions", writingNote: "Write an essay on the following topic", speakingNote: "Read the question and record your answer", record: "Record", recording: "Recording...", stopRecord: "Stop", answered: "answered", playAudio: "Play audio", pauseAudio: "Pause",
      loading: "Loading exam...", errorTitle: "Connection error", errorSub: "Couldn't reach the server. Check your internet and try again.", retry: "Retry",
      sectionLocked: "This section's time is over — your answers are saved and locked.", audioOnce: "The audio plays ONLY ONCE. Rewinding is not allowed.", audioPlayedOnce: "Audio started — it cannot be replayed.",
      demoMode: "Demo mode — server not connected, scored on your device.",
      reviewTitle: "Review before you submit", reviewSub: "You have unanswered questions. Submit anyway?", unanswered: "unanswered", jumpTo: "Jump to", micPermission: "Microphone access needed", micDenied: "Microphone access was denied — check your browser settings.", gapPlaceholder: "Type your answer...",
      speakingPrep: "Preparation", speakingPrepNote: "You have time to prepare your answer", listenNote: "Listen carefully — the audio plays only once"
    },
    result: {
      title: "Mock result", congrats: "Great result! You're closer to your target band.", overall: "Overall band", breakdown: "Section breakdown",
      feedback: "Detailed feedback", strengths: "Strengths", improvements: "To improve",
      backDashboard: "Back to dashboard", retry: "Practice again", academic: "Academic",
      analysis: "Answer analysis", pending: "Pending", pendingNote: "Writing and Speaking are being graded by Gemini AI — please wait a few seconds.",
      rawScore: "Raw score", yourAns: "Your answer", correctAns: "Correct answer", correctMark: "Correct", wrongMark: "Wrong", noAnswer: "No answer",
      aiFeedback: "AI examiner's comment", criteria: "Criteria breakdown", taskAchievement: "Task Achievement", coherence: "Coherence & Cohesion", lexical: "Lexical Resource", grammar: "Grammar Range & Accuracy", fluency: "Fluency & Coherence", pronunciation: "Pronunciation", transcript: "Transcript of your speech", essayText: "Your essay text", gradingError: "Grading failed — please try again", regrade: "Re-grade"
    },
    admin: {
      title: "Admin — Question management", sub: "Add and edit mock questions", addQuestion: "Add question", section: "Section",
      passage: "Passage / Audio description", passagePh: "Reading passage or audio transcript...", questionText: "Question text", questionPh: "Enter the question...",
      options: "Options", correct: "Correct answer", save: "Save", cancel: "Cancel", existing: "Existing questions", noQuestions: "No questions in this section yet", deleteQ: "Delete", addOption: "Add option", correctMark: "Correct", questionsCount: "questions"
    }
  }
};

const LANGS = [
  { code: "uz", label: "O'z" },
  { code: "ru", label: "Ру" },
  { code: "en", label: "En" },
];

function getNested(obj, path) {
  return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("voc_lang") || "uz";
    }
    return "uz";
  });

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((l) => {
    setLangState(l);
    try { localStorage.setItem("voc_lang", l); } catch (e) { /* noop */ }
  }, []);

  const t = useCallback(
    (key) => {
      const val = getNested(DICT[lang], key);
      if (val === undefined) {
        const fallback = getNested(DICT.uz, key);
        return fallback !== undefined ? fallback : key;
      }
      return val;
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t, langs: LANGS }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

export { LANGS };
