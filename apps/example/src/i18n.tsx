// The app's words in English and Russian. Pick with useI18n().setLang; the choice is saved on the
// phone, and the first launch follows the phone's language. Rhea addresses the user as a friend
// ("ты" in Russian).
import { uiStrings, UiLocaleProvider, type Phase } from '@wanderly/ui';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { RussianVoice } from './rhea-voice';
import { load, save } from './storage';

export type Lang = 'en' | 'ru';
export const languages: { lang: Lang; name: string }[] = [
  { lang: 'en', name: 'English' },
  { lang: 'ru', name: 'Русский' },
];

/** Russian plural: 1 день, 2 дня, 5 дней. */
const ru3 = (n: number, one: string, few: string, many: string) => {
  const a = n % 10;
  const b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};

type List = string[];
type Guide = { goodFor: List; goEasyOn: List };

const en = {
  // Shared
  back: 'Back',
  cancel: 'Cancel',
  save: 'Save',
  continue: 'Continue',
  close: 'Close',
  days: (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`,
  dayN: (n: number) => `Day ${n}`,
  /** Lower-case level words: low, medium, good, high. */
  levelWords: ['low', 'medium', 'good', 'high'] as [string, string, string, string],
  phase: { menstrual: 'Menstrual', follicular: 'Follicular', ovulatory: 'Ovulatory', luteal: 'Luteal' } as Record<Phase, string>,
  phaseTitle: (name: string) => `${name} phase`,
  energy: 'Energy',
  confidence: 'Confidence',
  social: 'Social',
  focus: 'Focus',
  levelLine: (label: string, word: string) => `${label} ${word}`,

  tabs: { today: 'Today', rhea: 'Rhea', plan: 'Plan', you: 'You' },

  // Today
  hi: (name: string) => `Hi, ${name}`,
  reminders: 'Reminders',
  peakIn: (n: number) => `peak in ${n} ${n === 1 ? 'day' : 'days'}`,
  peakNow: 'peak days now',
  nextPeriodIn: (n: number) => `next period in ${n} ${n === 1 ? 'day' : 'days'}`,
  aboutThisPhase: 'About this phase',
  howFeeling: 'How are you feeling?',
  feelings: [
    { label: 'Teary', message: 'I feel teary today' },
    { label: 'Okay', message: "I'm okay today" },
    { label: 'Strong', message: 'I feel strong today' },
  ],
  other: 'Other…',
  todayLine: {
    menstrual: 'Go gently today. Warmth, water and an early night. Nothing needs to be big.',
    follicular: 'Your energy is climbing. Good days to start things and say yes to plans.',
    ovulatory: 'Peak glow. Book the date, give the talk, ask for the thing.',
    lutealEarly: "Softer days are starting. Keep tonight cosy, and it's fine to skip that extra meeting.",
    lutealLate: 'Low days are here. Protect your evenings and let yourself be soft.',
  },

  // Plan
  plan: 'Plan',
  today: 'Today',
  aboutYourPhases: 'About your phases',
  goodFor: 'Good for',
  goEasyOn: 'Go easy on',
  addEvent: 'Add a new event',
  newEvent: 'New event',
  whatsHappening: "What's happening?",
  eventPlaceholder: 'Dinner with Anna',
  eventOn: (date: string, day: number) => `${date} · Day ${day}`,
  saveEvent: 'Save event',
  comingUp: 'Coming up',
  eventMeta: (date: string, day: number) => `Coming up · ${date} · Day ${day}`,
  eventHintLow: 'A lower-energy day. Tap to plan it with Rhea.',
  eventHintGood: 'A good-energy day for it. Tap to plan it with Rhea.',
  planRequest: (title: string, date: string) => `Help me plan for ${title} on ${date}`,
  guide: {
    menstrual: { goodFor: ['Rest and early nights', 'Admin and planning', 'Gentle walks or yoga'], goEasyOn: ['Big social plans', 'Hard workouts', 'Tough conversations'] },
    follicular: { goodFor: ['Starting new things', 'Learning and ideas', 'Trying a new workout'], goEasyOn: ['Overbooking your week', 'Skipping rest days'] },
    ovulatory: { goodFor: ['Presentations, interviews', 'Dates and parties', 'Hard conversations'], goEasyOn: ['Saying yes to everything', 'Skimping on sleep'] },
    lutealEarly: { goodFor: ['Finishing tasks', 'Deep focus work', 'Organising'], goEasyOn: ['Last-minute plans', 'Packed evenings'] },
    lutealLate: { goodFor: ['Cosy nights in', 'Gentle movement', 'Wrapping things up'], goEasyOn: ['Big decisions', 'Crowded events', 'Hard workouts'] },
  } as Record<'menstrual' | 'follicular' | 'ovulatory' | 'lutealEarly' | 'lutealLate', Guide>,

  // Phases guide
  yourPhases: 'Your phases',
  phasesIntro: (len: number) =>
    `Your ${len}-day cycle has four phases, and each one shifts your energy, mood and focus. Every body is different, so I'll learn your real pattern as you check in.`,
  dayRange: (from: number, to: number) => (from === to ? `Day ${from} · 1 day` : `Days ${from}–${to} · ${to - from + 1} days`),
  youreHere: (day: number) => `You're here · Day ${day}`,
  planFor: 'Plan for',
  protect: 'Protect',
  askAboutPhase: 'Ask Rhea about this phase',
  askPhaseMessage: (name: string) => `Tell me about my ${name.toLowerCase()} phase. How can I make the most of it?`,
  phasesNote: 'Days are estimates from your cycle settings, not medical advice.',
  phaseNotes: {
    menstrual: {
      happening: 'Your period. Hormones are at their lowest, so your body is busy and asks for rest.',
      feel: 'Energy often dips. A good time to slow down, reflect and plan rather than push.',
    },
    follicular: {
      happening: 'After your period, oestrogen starts to rise and your body gets ready for ovulation.',
      feel: 'Energy, mood and curiosity usually climb day by day. Great for fresh starts.',
    },
    ovulatory: {
      happening: 'Oestrogen peaks and an egg is released. These are your peak days.',
      feel: 'Many feel their most confident, social and magnetic. Book the big moments here.',
    },
    luteal: {
      happening: 'Progesterone takes over to prepare for your next period.',
      feel: 'Steady focus at first. In the last week energy drops and PMS can show up, so keep it soft.',
    },
  } as Record<Phase, { happening: string; feel: string }>,

  // Rhea chat
  typing: 'Typing…',
  knowsDay: (day: number) => `Knows you're on day ${day}`,
  chatOptions: 'Chat options',
  greeting: (name: string) => `Hi${name ? ` ${name}` : ''} 💗 I'm here whenever you need me. How are you feeling today?`,
  saved: (label: string) => `Saved: ${label}`,
  comingUpMessage: (list: string) => `Coming up: ${list}`,
  eventOnDate: (title: string, date: string) => `${title} on ${date}`,
  voiceDemo: 'Honestly, today was a lot',
  voiceFailed: "Couldn't hear that one. Try again, or type it.",
  voiceShort: 'Hold the mic while you talk, then let go to send.',
  voiceDenied: 'Rhea needs the microphone for voice messages. You can allow it in Settings.',
  speakingMode: 'Talk to Rhea',
  speaking: {
    starting: 'Getting ready…',
    listening: "I'm listening…",
    listeningTap: "I'm listening… tap me when you're done",
    thinking: 'Thinking…',
    speaking: 'Tap me to interrupt',
    muted: "Muted. Tap the mic when you're ready",
    denied: 'Rhea needs the microphone. You can allow it in Settings.',
    unavailable: "Speaking mode needs Rhea's server, which isn't set up in this build.",
  },
  speakingNotHeard: "Didn't catch that. Say it again?",
  speakingFailed: "Couldn't reach Rhea. Check your connection and try again.",
  mute: 'Mute',
  unmute: 'Unmute',
  endTalk: 'End and go back to the chat',
  demoReply: "I hear you. Tell me a bit more? I'm here.",
  demoLow: (day: number) => `Day ${day}, love. Some days are just heavier, and that is allowed. Want a soft evening plan?`,
  demoStrong: 'Love that. Use it: pick the one thing you have been putting off and do it today.',
  demoPlan: 'Tonight: warm dinner by 7, phone on silent at 9, a shower, then a show you already love.',
  demoReplies: { plan: 'Make me a plan', listen: 'Just listen', thanks: 'Thanks, Rhea' },

  // Onboarding
  welcomeTitle: "Hi, I'm Rhea",
  welcomeBody:
    "Your bestie who knows your cycle. Tell me how you feel, and I'll help you plan big moments for your strongest days and keep the low days soft.",
  nameTitle: 'What should I call you?',
  yourName: 'Your name',
  namePlaceholder: 'Mia',
  periodTitle: 'When did your last period start?',
  periodBody: 'Pick the first day of bleeding. An estimate is fine.',
  notSure: "I'm not sure",
  rhythmTitle: 'Your usual rhythm',
  rhythmBody: "Not sure? Keep the usual numbers. I'll learn your real rhythm as we go.",
  periodLength: 'Period length',
  periodLengthHint: 'Days of bleeding',
  cycleLength: 'Cycle length',
  cycleLengthHint: 'From one period to the next',
  comingUpTitle: 'Anything big coming up?',
  comingUpBody: "A wedding, a trip, a big work day? Add it and I'll plan around your energy. The colours show which phase each day falls in.",
  weddingPlaceholder: "Anna's wedding",
  addFor: (date: string) => `Add for ${date}`,
  pickADay: 'Pick a day to add it',
  remove: (title: string) => `Remove ${title}`,
  accountTitle: 'Create your account',
  accountBody: 'So only you can open Rhea. Your cycle, memories and chats stay on this phone.',
  privacyTitle: 'Before we start',
  privacyBody1:
    "Your cycle details, memories and our chats stay on this phone. When you message me, your words and today's cycle context go to my AI to write a reply, and aren't stored there.",
  privacyBody2: "I'm a friend, not a doctor. My forecasts are estimates, not contraception or medical advice.",
  agree: 'I understand and want to continue',
  letsBegin: "Let's begin",
  startWithRhea: 'Start with Rhea',
  skipForNow: 'Skip for now',

  // Account fields and errors
  email: 'Email',
  emailPlaceholder: 'you@example.com',
  password: 'Password',
  passwordHint: 'At least 8 characters',
  currentPassword: 'Current password',
  newPassword: 'New password',
  confirmPassword: 'Repeat new password',
  newEmail: 'New email',
  errEmail: 'Enter a valid email.',
  errPasswordShort: 'Use at least 8 characters.',
  errPasswordMatch: "Passwords don't match.",
  errWrongPassword: "That password isn't right.",
  errLogin: "Email or password isn't right.",

  // Login
  welcomeBack: 'Welcome back',
  loginBody: 'Log in to open Rhea.',
  logIn: 'Log in',
  useFaceId: 'Use Face ID',
  faceIdPrompt: 'Unlock Rhea',
  forgotPassword: 'Forgot password?',
  forgotBody: "Your data lives only on this phone, so the password can't be reset. You can start over, which deletes everything on this phone.",
  startOver: 'Start over',
  startOverConfirm: 'Tap again to delete everything',

  // You
  yourCycle: 'Your cycle',
  lastPeriod: 'Last period',
  settings: 'Settings',
  language: 'Language',
  rheaVoice: "Rhea's voice",
  rheaVoiceBody: 'How Rhea sounds when you talk to her in Russian. Tap play to hear each voice.',
  voiceNames: { natalia: 'Natalia', olga: 'Olga', polina: 'Polina' } as Record<RussianVoice, string>,
  playVoice: (name: string) => `Play ${name}`,
  stopVoice: (name: string) => `Stop ${name}`,
  voicePreviewFailed: "Couldn't play that voice. Check your connection and try again.",
  account: 'Account',
  accountSettings: 'Account settings',
  logOut: 'Log out',
  version: (v: string) => `Rhea ${v}`,
  editCycleTitle: 'Your cycle',
  editCycleBody: 'Change these when your rhythm changes. Rhea updates every forecast.',
  cycleSaved: 'Saved',

  // Account settings
  signIn: 'Sign-in',
  security: 'Security',
  faceId: 'Face ID',
  faceIdHint: 'Ask for Face ID each time you open Rhea',
  faceIdUnavailable: "Face ID isn't set up on this device.",
  changeEmail: 'Change email',
  changePassword: 'Change password',
  emailChanged: 'Email updated',
  passwordChanged: 'Password updated',
  noAccountTitle: 'No account yet',
  noAccountBody: 'Add an email and password so only you can open Rhea and you can log back in.',
  createAccount: 'Create account',
  deleteAccount: 'Delete account',
  deleteConfirm: 'Tap again to delete everything',
  deleteBody: "This removes your account, chats, memories and cycle details from this phone. It can't be undone.",
  needAccountToLogOut: 'Create an account first, so you can log back in.',
};

export type Strings = typeof en;

const ru: Strings = {
  back: 'Назад',
  cancel: 'Отмена',
  save: 'Сохранить',
  continue: 'Продолжить',
  close: 'Закрыть',
  days: (n) => `${n} ${ru3(n, 'день', 'дня', 'дней')}`,
  dayN: (n) => `День ${n}`,
  levelWords: ['низкая', 'средняя', 'хорошая', 'высокая'],
  phase: { menstrual: 'Менструальная', follicular: 'Фолликулярная', ovulatory: 'Овуляторная', luteal: 'Лютеиновая' },
  phaseTitle: (name) => `${name} фаза`,
  energy: 'Энергия',
  confidence: 'Уверенность',
  social: 'Общительность',
  focus: 'Концентрация',
  levelLine: (label, word) => `${label} ${word}`,

  tabs: { today: 'Сегодня', rhea: 'Rhea', plan: 'План', you: 'Ты' },

  hi: (name) => `Привет, ${name}`,
  reminders: 'Напоминания',
  peakIn: (n) => `пик через ${n} ${ru3(n, 'день', 'дня', 'дней')}`,
  peakNow: 'сейчас пиковые дни',
  nextPeriodIn: (n) => `месячные через ${n} ${ru3(n, 'день', 'дня', 'дней')}`,
  aboutThisPhase: 'Об этой фазе',
  howFeeling: 'Как ты себя чувствуешь?',
  feelings: [
    { label: 'Хочется плакать', message: 'Сегодня хочется плакать' },
    { label: 'Нормально', message: 'Сегодня я в порядке' },
    { label: 'Полна сил', message: 'Сегодня я полна сил' },
  ],
  other: 'Другое…',
  todayLine: {
    menstrual: 'Сегодня бережно. Тепло, вода и ранний сон. Ничего большого не нужно.',
    follicular: 'Энергия растёт. Хорошие дни, чтобы начинать новое и соглашаться на планы.',
    ovulatory: 'Твой пик. Назначай свидание, выступай, проси то, что хочешь.',
    lutealEarly: 'Начинаются мягкие дни. Сделай вечер уютным, лишнюю встречу можно пропустить.',
    lutealLate: 'Пришли дни потише. Береги вечера и позволь себе быть мягкой.',
  },

  plan: 'План',
  today: 'Сегодня',
  aboutYourPhases: 'О твоих фазах',
  goodFor: 'Подходит для',
  goEasyOn: 'Лучше отложить',
  addEvent: 'Добавить событие',
  newEvent: 'Новое событие',
  whatsHappening: 'Что за событие?',
  eventPlaceholder: 'Ужин с Аней',
  eventOn: (date, day) => `${date} · День ${day}`,
  saveEvent: 'Сохранить',
  comingUp: 'Скоро',
  eventMeta: (date, day) => `Скоро · ${date} · День ${day}`,
  eventHintLow: 'День с низкой энергией. Нажми, чтобы спланировать с Rhea.',
  eventHintGood: 'Хороший по энергии день. Нажми, чтобы спланировать с Rhea.',
  planRequest: (title, date) => `Помоги спланировать: ${title}, ${date}`,
  guide: {
    menstrual: { goodFor: ['Отдых и ранний сон', 'Дела и планирование', 'Прогулки или йога'], goEasyOn: ['Большие тусовки', 'Тяжёлые тренировки', 'Сложные разговоры'] },
    follicular: { goodFor: ['Начинать новое', 'Учёба и идеи', 'Новая тренировка'], goEasyOn: ['Перегружать неделю', 'Пропускать отдых'] },
    ovulatory: { goodFor: ['Выступления, собеседования', 'Свидания и вечеринки', 'Сложные разговоры'], goEasyOn: ['Соглашаться на всё', 'Недосыпать'] },
    lutealEarly: { goodFor: ['Доделывать дела', 'Глубокая работа', 'Наводить порядок'], goEasyOn: ['Планы в последний момент', 'Загруженные вечера'] },
    lutealLate: { goodFor: ['Уютные вечера дома', 'Мягкое движение', 'Завершать начатое'], goEasyOn: ['Важные решения', 'Людные места', 'Тяжёлые тренировки'] },
  },

  yourPhases: 'Твои фазы',
  phasesIntro: (len) =>
    `В твоём цикле из ${len} ${ru3(len, 'дня', 'дней', 'дней')} четыре фазы, и каждая меняет энергию, настроение и концентрацию. Все тела разные, поэтому я буду узнавать твой настоящий ритм.`,
  dayRange: (from, to) =>
    from === to ? `День ${from} · 1 день` : `Дни ${from}–${to} · ${to - from + 1} ${ru3(to - from + 1, 'день', 'дня', 'дней')}`,
  youreHere: (day) => `Ты здесь · День ${day}`,
  planFor: 'Планируй',
  protect: 'Береги себя от',
  askAboutPhase: 'Спросить Rhea об этой фазе',
  askPhaseMessage: (name) => `Расскажи про мою ${name.toLowerCase().replace(/ая$/, 'ую')} фазу. Как прожить её на максимум?`,
  phasesNote: 'Дни рассчитаны по настройкам цикла. Это не медицинский совет.',
  phaseNotes: {
    menstrual: {
      happening: 'Месячные. Гормоны на минимуме, телу нужно много сил, и оно просит отдыха.',
      feel: 'Энергия часто падает. Хорошее время замедлиться, подумать и планировать, а не рваться вперёд.',
    },
    follicular: {
      happening: 'После месячных растёт эстроген, и тело готовится к овуляции.',
      feel: 'Энергия, настроение и любопытство растут день ото дня. Отлично для новых начинаний.',
    },
    ovulatory: {
      happening: 'Эстроген на пике, происходит овуляция. Это твои пиковые дни.',
      feel: 'Многие чувствуют себя самыми уверенными и притягательными. Планируй важное сюда.',
    },
    luteal: {
      happening: 'Главным становится прогестерон, тело готовится к следующим месячным.',
      feel: 'Сначала ровная концентрация. В последнюю неделю энергия падает и может прийти ПМС, так что бережнее.',
    },
  },

  typing: 'Печатает…',
  knowsDay: (day) => `Знает, что у тебя ${day}-й день`,
  chatOptions: 'Настройки чата',
  greeting: (name) => `Привет${name ? `, ${name}` : ''} 💗 Я рядом, когда нужна. Как ты сегодня?`,
  saved: (label) => `Сохранено: ${label}`,
  comingUpMessage: (list) => `Скоро: ${list}`,
  eventOnDate: (title, date) => `${title}, ${date}`,
  voiceDemo: 'Честно, сегодня было тяжело',
  voiceFailed: 'Не получилось расслышать. Попробуй ещё раз или напиши.',
  voiceShort: 'Удерживай микрофон, пока говоришь, и отпусти, чтобы отправить.',
  voiceDenied: 'Для голосовых Rhea нужен микрофон. Его можно разрешить в Настройках.',
  speakingMode: 'Поговорить с Rhea',
  speaking: {
    starting: 'Готовлюсь…',
    listening: 'Слушаю…',
    listeningTap: 'Слушаю… нажми на меня, когда договоришь',
    thinking: 'Думаю…',
    speaking: 'Нажми на меня, чтобы перебить',
    muted: 'Микрофон выключен. Нажми на него, когда будешь готова',
    denied: 'Rhea нужен микрофон. Его можно разрешить в Настройках.',
    unavailable: 'Для разговора нужен сервер Rhea, а в этой сборке он не настроен.',
  },
  speakingNotHeard: 'Не расслышала. Повтори?',
  speakingFailed: 'Не получилось связаться с Rhea. Проверь интернет и попробуй ещё раз.',
  mute: 'Выключить микрофон',
  unmute: 'Включить микрофон',
  endTalk: 'Закончить и вернуться в чат',
  demoReply: 'Я тебя слышу. Расскажешь чуть больше? Я рядом.',
  demoLow: (day) => `${day}-й день, дорогая. Бывают дни потяжелее, и это нормально. Сделать тебе план мягкого вечера?`,
  demoStrong: 'Обожаю. Используй это: возьми дело, которое давно откладываешь, и сделай его сегодня.',
  demoPlan: 'Сегодня: тёплый ужин к семи, телефон на беззвучный в девять, душ и любимый сериал.',
  demoReplies: { plan: 'Сделай мне план', listen: 'Просто выслушай', thanks: 'Спасибо, Rhea' },

  welcomeTitle: 'Привет, я Rhea',
  welcomeBody:
    'Твоя подруга, которая знает твой цикл. Рассказывай, как ты, а я помогу планировать важное на сильные дни и беречь себя в слабые.',
  nameTitle: 'Как тебя называть?',
  yourName: 'Твоё имя',
  namePlaceholder: 'Маша',
  periodTitle: 'Когда начались последние месячные?',
  periodBody: 'Выбери первый день. Можно примерно.',
  notSure: 'Не помню',
  rhythmTitle: 'Твой обычный ритм',
  rhythmBody: 'Не уверена? Оставь обычные значения. Я узнаю твой ритм со временем.',
  periodLength: 'Длительность месячных',
  periodLengthHint: 'Дней кровотечения',
  cycleLength: 'Длина цикла',
  cycleLengthHint: 'От одних месячных до следующих',
  comingUpTitle: 'Скоро что-то важное?',
  comingUpBody: 'Свадьба, поездка, важный рабочий день? Добавь, и я спланирую всё под твою энергию. Цвета показывают фазу каждого дня.',
  weddingPlaceholder: 'Свадьба Ани',
  addFor: (date) => `Добавить на ${date}`,
  pickADay: 'Выбери день',
  remove: (title) => `Удалить: ${title}`,
  accountTitle: 'Создай аккаунт',
  accountBody: 'Чтобы открыть Rhea могла только ты. Цикл, воспоминания и чаты остаются на этом телефоне.',
  privacyTitle: 'Перед началом',
  privacyBody1:
    'Данные о цикле, воспоминания и наши чаты хранятся на этом телефоне. Когда ты пишешь мне, твои слова и контекст цикла отправляются моему ИИ для ответа и там не сохраняются.',
  privacyBody2: 'Я подруга, а не врач. Мои прогнозы примерные, это не контрацепция и не медицинский совет.',
  agree: 'Понятно, хочу продолжить',
  letsBegin: 'Начнём',
  startWithRhea: 'Начать с Rhea',
  skipForNow: 'Пропустить',

  email: 'Эл. почта',
  emailPlaceholder: 'you@example.com',
  password: 'Пароль',
  passwordHint: 'Не меньше 8 символов',
  currentPassword: 'Текущий пароль',
  newPassword: 'Новый пароль',
  confirmPassword: 'Повтори новый пароль',
  newEmail: 'Новая почта',
  errEmail: 'Введи правильный адрес почты.',
  errPasswordShort: 'Нужно не меньше 8 символов.',
  errPasswordMatch: 'Пароли не совпадают.',
  errWrongPassword: 'Пароль неверный.',
  errLogin: 'Неверная почта или пароль.',

  welcomeBack: 'С возвращением',
  loginBody: 'Войди, чтобы открыть Rhea.',
  logIn: 'Войти',
  useFaceId: 'Войти по Face ID',
  faceIdPrompt: 'Открыть Rhea',
  forgotPassword: 'Забыла пароль?',
  forgotBody: 'Твои данные хранятся только на этом телефоне, поэтому пароль нельзя восстановить. Можно начать заново, но всё на этом телефоне удалится.',
  startOver: 'Начать заново',
  startOverConfirm: 'Нажми ещё раз, чтобы всё удалить',

  yourCycle: 'Твой цикл',
  lastPeriod: 'Последние месячные',
  settings: 'Настройки',
  language: 'Язык',
  rheaVoice: 'Голос Rhea',
  rheaVoiceBody: 'Этим голосом Rhea говорит с тобой по-русски. Нажми на кнопку рядом с именем, чтобы послушать.',
  voiceNames: { natalia: 'Наталья', olga: 'Ольга', polina: 'Полина' },
  playVoice: (name) => `Послушать: ${name}`,
  stopVoice: (name) => `Остановить: ${name}`,
  voicePreviewFailed: 'Не получилось включить голос. Проверь интернет и попробуй ещё раз.',
  account: 'Аккаунт',
  accountSettings: 'Настройки аккаунта',
  logOut: 'Выйти',
  version: (v) => `Rhea, версия ${v}`,
  editCycleTitle: 'Твой цикл',
  editCycleBody: 'Меняй, когда меняется твой ритм. Rhea обновит все прогнозы.',
  cycleSaved: 'Сохранено',

  signIn: 'Вход',
  security: 'Безопасность',
  faceId: 'Face ID',
  faceIdHint: 'Спрашивать Face ID при каждом открытии Rhea',
  faceIdUnavailable: 'Face ID не настроен на этом устройстве.',
  changeEmail: 'Сменить почту',
  changePassword: 'Сменить пароль',
  emailChanged: 'Почта обновлена',
  passwordChanged: 'Пароль обновлён',
  noAccountTitle: 'Аккаунта пока нет',
  noAccountBody: 'Добавь почту и пароль, чтобы открыть Rhea могла только ты и могла войти снова.',
  createAccount: 'Создать аккаунт',
  deleteAccount: 'Удалить аккаунт',
  deleteConfirm: 'Нажми ещё раз, чтобы всё удалить',
  deleteBody: 'Это удалит аккаунт, чаты, воспоминания и данные о цикле с этого телефона. Отменить нельзя.',
  needAccountToLogOut: 'Сначала создай аккаунт, чтобы потом войти снова.',
};

const dictionaries: Record<Lang, Strings> = { en, ru };

type I18n = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  s: Strings;
  /** "Sun 29 November" / "Вс, 29 ноября". */
  formatDay: (d: Date) => string;
  /** "Sun 29 Nov" / "Вс, 29 нояб.". */
  formatShort: (d: Date) => string;
  /** Lower-case word for a 0–1 level. */
  level: (v: number) => string;
};

const capitalise = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

function deviceLang(): Lang {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('ru') ? 'ru' : 'en';
  } catch {
    return 'en';
  }
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang | null>(null);
  useEffect(() => {
    load<{ lang?: Lang }>('settings').then((s) => setLangState(s?.lang && s.lang in dictionaries ? s.lang : deviceLang()));
  }, []);
  const value = useMemo<I18n | null>(() => {
    if (!lang) return null;
    const s = dictionaries[lang];
    const locale = uiStrings[lang].dateLocale;
    return {
      lang,
      s,
      setLang: (l) => {
        setLangState(l);
        save('settings', { lang: l });
      },
      formatDay: (d) => capitalise(d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'long' })),
      formatShort: (d) => capitalise(d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })),
      level: (v) => s.levelWords[v < 0.4 ? 0 : v < 0.6 ? 1 : v < 0.8 ? 2 : 3],
    };
  }, [lang]);
  if (!value) return null; // a split second while the saved language is read
  return (
    <I18nContext.Provider value={value}>
      <UiLocaleProvider strings={uiStrings[value.lang]}>{children}</UiLocaleProvider>
    </I18nContext.Provider>
  );
}

export function useI18n(): I18n {
  const c = useContext(I18nContext);
  if (!c) throw new Error('useI18n() must be used inside <I18nProvider>.');
  return c;
}
