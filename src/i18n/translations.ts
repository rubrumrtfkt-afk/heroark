import {
  AppLanguage,
  ExerciseCategory,
  FormQuality,
  JointStatus,
  ResistanceBand,
  WorkoutId,
  WorkoutTemplate,
} from '../types/training';

export interface TranslationStrings {
  appLoading: string;
  offlineBanner: string;
  installTitle: string;
  installSub: string;
  installBtn: string;
  nav: {
    today: string;
    train: string;
    cycle: string;
    progress: string;
    gear: string;
  };
  dashboard: {
    kicker: string;
    title: string;
    dayOf8: (day: number) => string;
    draftKicker: string;
    workoutLabel: (code: string) => string;
    resume: string;
    completedToday: string;
    preCycle: string;
    cycleDay: (day: number) => string;
    shiftedRest: string;
    restDayBadge: (day: number) => string;
    cycleStartsOn: (date: string) => string;
    cycleBeginsIn: (days: number, label: string) => string;
    adjustStartDate: string;
    workoutCompleteTitle: (code: string) => string;
    workoutCompleteSub: (title: string, sets: number, fatigue: string | number) => string;
    todaysSession: (code: string) => string;
    yesterdayWarning: (code: string) => string;
    startWorkout: (code: string) => string;
    needExtraRest: string;
    extraRecoveryBanner: string;
    scheduledRecoveryBanner: string;
    restTitle: string;
    restDesc: string;
    undoExtraRest: string;
    trainNextEarly: (code: string) => string;
    nextWorkout: string;
    tomorrow: string;
    inDays: (days: number) => string;
    consistency28d: string;
    sessionsCount: (done: number, sched: number) => string;
    streakWorkouts: (n: number) => string;
    continuousCycle: string;
    openCalendar: string;
    goal2027: string;
    viewCharts: string;
    latestPlancheBest: string;
    noSetsLoggedYet: string;
    targetUnassisted: (kg: number) => string;
    planche: string;
    support: string;
    frontLever: string;
    all4Workouts: string;
    exercisesCount: (n: number) => string;
  };
  execution: {
    noActiveTitle: string;
    noActiveDesc: string;
    goToDashboard: string;
    workoutPill: (code: string) => string;
    finish: string;
    readiness: string;
    startRest: (mmss: string) => string;
    plancheFocus: string;
    frontLeverFocus: string;
    supportingFocus: string;
    target: string;
    sets: string;
    hold: string;
    reps: string;
    rest: string;
    last: (date: string) => string;
    stopwatchLabel: string;
    targetChip: (sec: number) => string;
    getIntoPosition: string;
    start: string;
    start3s: string;
    retry: string;
    stop: string;
    cancel: string;
    restTimer: string;
    restComplete: string;
    ready: string;
    skip: string;
    setNumber: (n: number) => string;
    effectiveLoad: (eff: number, bw: number) => string;
    bandAssistance: string;
    holdDuration: string;
    addedWeight: string;
    rpeLabel: (rpe: number) => string;
    formQuality: string;
    quality: Record<FormQuality, string>;
    notePlaceholder: string;
    logSet: (n: number) => string;
    loggedSetsHeader: (done: number, target: number) => string;
    nextExercise: string;
    reviewFinish: string;
    noSetsForExercise: string;
    discardDraft: string;
    discardConfirm: (n: number) => string;
    yesDiscard: string;
    completeWorkout: (code: string) => string;
    setsLogged: string;
    duration: string;
    noSetsWarning: string;
    sessionFatigue: (f: number) => string;
    fresh: string;
    optimal: string;
    drained: string;
    jointComfort: string;
    jointNone: string;
    joints: Record<JointStatus, string>;
    sessionNotes: string;
    sessionNotesPlaceholder: string;
    keepTraining: string;
    saveToHistory: string;
  };
  calendar: {
    kicker: string;
    title: string;
    today: string;
    weekdays: string[];
    months: string[];
    legendScheduled: string;
    legendRest: string;
    legendDone: string;
    todayTag: string;
    preCycle: string;
    dayOf8: (d: number) => string;
    completedPrefix: string;
    setsLoggedMeta: (sets: number, fatigue: string | number) => string;
    beforeStartMsg: (date: string) => string;
    logStartOn: (date: string) => string;
    shift1Day: string;
    extraRecoveryTitle: string;
    scheduledRestTitle: string;
    restGuidance: string;
    removeExtraRest: string;
  };
  analytics: {
    kicker: string;
    title: string;
    charts: string;
    history: (count: number) => string;
    logAtLeastOne: string;
    plancheLoadTitle: string;
    plancheLoadSub: string;
    plancheHoldTitle: string;
    plancheHoldSub: string;
    flTitle: string;
    flSub: string;
    fatigueTitle: string;
    fatigueSub: string;
    bandPRTitle: string;
    bandPREmpty: string;
    loadSuffix: string;
    splitTitle: string;
    totalSets: (n: number) => string;
    plancheTarget: (pct: number) => string;
    supportingTarget: (pct: number) => string;
    flTarget: (pct: number) => string;
    noCompletedHistory: string;
    fatigueLabel: (f: string | number) => string;
    jointPrefix: string;
    deleteSession: string;
  };
  settings: {
    kicker: string;
    title: string;
    languageLabel: string;
    cycleAndTimerTitle: string;
    cycleStartDateLabel: string;
    autoStartRest: string;
    countdownBeforeHold: string;
    audioChimes: string;
    vibrationAlerts: string;
    bandManagerTitle: string;
    bandFormula: string;
    assistanceKg: (kg: number, eff: number) => string;
    baseline: string;
    customBandPlaceholder: string;
    add: string;
    athleteProfileTitle: string;
    bodyweightLabel: string;
    heightLabel: string;
    primaryGoal: string;
    secondaryGoal: string;
    currentPlanche: string;
    currentFL: string;
    backupTitle: string;
    sessionsStored: (n: number) => string;
    exportBackup: string;
    importBackup: string;
    resetAll: string;
    resetConfirm: string;
    confirmReset: string;
    toastStartDate: (date: string) => string;
    toastAddedBand: (name: string) => string;
    toastExported: string;
    toastImported: string;
    toastImportError: string;
    toastReset: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    appLoading: 'Loading 2027 Training Data...',
    offlineBanner: 'Offline Mode — Data Saved Locally',
    installTitle: 'Install HeroArk',
    installSub: 'Add to home screen for offline gym access',
    installBtn: 'Install',
    nav: {
      today: 'Today',
      train: 'Train',
      cycle: 'Cycle',
      progress: 'Progress',
      gear: 'Gear',
    },
    dashboard: {
      kicker: 'HEROARK · 2027 PERIODIZATION',
      title: 'Training Command',
      dayOf8: (day) => `Day ${day} / 8`,
      draftKicker: 'WORKOUT IN PROGRESS',
      workoutLabel: (code) => `Workout ${code}`,
      resume: 'Resume',
      completedToday: 'Completed Today',
      preCycle: 'Pre-Cycle',
      cycleDay: (day) => `Cycle Day ${day}`,
      shiftedRest: 'Shifted Rest',
      restDayBadge: (day) => `Rest Day (${day}/8)`,
      cycleStartsOn: (date) => `Cycle Starts on ${date}`,
      cycleBeginsIn: (days, label) =>
        `Your 8-day periodization cycle begins in ${days} day${days === 1 ? '' : 's'} with ${label}.`,
      adjustStartDate: 'Adjust Cycle Start Date',
      workoutCompleteTitle: (code) => `Workout ${code} Complete`,
      workoutCompleteSub: (title, sets, fatigue) =>
        `${title} logged (${sets} sets · Fatigue ${fatigue}/10). Recovery day tomorrow!`,
      todaysSession: (code) => `TODAY'S SESSION · WORKOUT ${code}`,
      yesterdayWarning: (code) =>
        `You logged Workout ${code} yesterday. Consider resting today to keep 1 rest day between sessions.`,
      startWorkout: (code) => `Start Workout ${code}`,
      needExtraRest: 'Need Extra Rest (Shift Cycle +1 Day)',
      extraRecoveryBanner: 'EXTRA RECOVERY DAY',
      scheduledRecoveryBanner: 'SCHEDULED RECOVERY DAY',
      restTitle: 'Rest & Tendon Recovery',
      restDesc:
        'Straight-arm connective tissue recovers slower than muscle. Hydrate, sleep, and stay light on the wrists today.',
      undoExtraRest: 'Undo Extra Rest Shift',
      trainNextEarly: (code) => `Train Next (${code}) Early`,
      nextWorkout: 'Next Workout',
      tomorrow: 'Tomorrow',
      inDays: (days) => `In ${days} days`,
      consistency28d: 'Consistency (28d)',
      sessionsCount: (done, sched) => `${done}/${sched} sessions`,
      streakWorkouts: (n) => `Streak: ${n} workouts`,
      continuousCycle: 'Continuous 8-Day Cycle',
      openCalendar: 'Open Calendar',
      goal2027: '2027 Full Planche Goal',
      viewCharts: 'View Charts',
      latestPlancheBest: 'Latest Planche Best',
      noSetsLoggedYet: 'No sets logged yet',
      targetUnassisted: (kg) => `Target: ${kg}kg unassisted Full Planche`,
      planche: 'Planche',
      support: 'Support',
      frontLever: 'Front Lever',
      all4Workouts: 'All 4 Cycle Workouts',
      exercisesCount: (n) => `${n} exercises`,
    },
    execution: {
      noActiveTitle: 'No Active Workout',
      noActiveDesc:
        "Start today's scheduled workout from the Dashboard to track sets and rest intervals.",
      goToDashboard: 'Go to Dashboard',
      workoutPill: (code) => `Workout ${code}`,
      finish: 'Finish',
      readiness: 'Readiness:',
      startRest: (mmss) => `Start ${mmss} Rest`,
      plancheFocus: 'Planche Focus',
      frontLeverFocus: 'Front Lever',
      supportingFocus: 'Supporting',
      target: 'Target:',
      sets: 'sets',
      hold: 'Hold:',
      reps: 'Reps:',
      rest: 'Rest:',
      last: (date) => `Last (${date}):`,
      stopwatchLabel: 'Static Hold Stopwatch',
      targetChip: (sec) => `Target: ${sec}s+`,
      getIntoPosition: 'Get into position...',
      start: 'Start',
      start3s: '3s + Go',
      retry: 'Retry',
      stop: 'Stop',
      cancel: 'Cancel',
      restTimer: 'REST TIMER',
      restComplete: 'REST COMPLETE — GO!',
      ready: 'Ready',
      skip: 'Skip',
      setNumber: (n) => `Set #${n}`,
      effectiveLoad: (eff, bw) => `Effective Load: ${eff} kg / ${bw} kg BW`,
      bandAssistance: 'Resistance Band Assistance',
      holdDuration: 'Hold Duration (s)',
      addedWeight: 'Added Weight (kg)',
      rpeLabel: (rpe) => `RPE (Effort: ${rpe}/10)`,
      formQuality: 'Form Quality',
      quality: {
        clean: 'Clean',
        shaky: 'Shaky',
        failed: 'Failed',
      },
      notePlaceholder: 'Optional set note (e.g., scapulae stayed protracted)',
      logSet: (n) => `Log Set #${n}`,
      loggedSetsHeader: (done, target) => `Logged Sets (${done}/${target})`,
      nextExercise: 'Next Exercise',
      reviewFinish: 'Review & Finish',
      noSetsForExercise: 'No sets logged yet for this exercise.',
      discardDraft: 'Discard Workout Draft',
      discardConfirm: (n) => `Discard all ${n} logged sets?`,
      yesDiscard: 'Yes, Discard',
      completeWorkout: (code) => `Complete Workout ${code}`,
      setsLogged: 'Sets Logged',
      duration: 'Duration',
      noSetsWarning: "You haven't logged any sets yet.",
      sessionFatigue: (f) => `Session Fatigue: ${f}/10`,
      fresh: 'Fresh (1)',
      optimal: 'Optimal (6)',
      drained: 'Drained (10)',
      jointComfort: 'Joint Comfort After Session',
      jointNone: 'No Pain',
      joints: {
        none: 'No Pain',
        wrist: 'Wrist',
        shoulder: 'Shoulder',
        elbow: 'Elbow',
        lower_back: 'Lower Back',
      },
      sessionNotes: 'Session Notes',
      sessionNotesPlaceholder: 'How did planche protraction & front lever feel today?',
      keepTraining: 'Keep Training',
      saveToHistory: 'Save to History',
    },
    calendar: {
      kicker: 'DYNAMIC 8-DAY SCHEDULE',
      title: 'Training Calendar',
      today: 'Today',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ],
      legendScheduled: 'A/B/C/D Scheduled',
      legendRest: 'R: Rest · S: Shifted',
      legendDone: 'Completed',
      todayTag: '(Today)',
      preCycle: 'Pre-Cycle',
      dayOf8: (d) => `Day ${d} / 8`,
      completedPrefix: 'Completed:',
      setsLoggedMeta: (sets, fatigue) => `${sets} sets logged · Fatigue ${fatigue}/10`,
      beforeStartMsg: (date) => `Before configured cycle start date (${date}).`,
      logStartOn: (date) => `Log / Start on ${date}`,
      shift1Day: 'Shift +1 Day',
      extraRecoveryTitle: 'Extra Recovery Day (Shifted)',
      scheduledRestTitle: 'Scheduled Rest Day',
      restGuidance: 'One rest day between every workout protects elbows, wrists, and CNS output.',
      removeExtraRest: 'Remove Extra Rest Shift',
    },
    analytics: {
      kicker: '2027 PERFORMANCE TELEMETRY',
      title: 'Progress & History',
      charts: 'Charts',
      history: (count) => `History (${count})`,
      logAtLeastOne: 'Log at least 1 workout session to populate this chart.',
      plancheLoadTitle: 'Planche Effective Load',
      plancheLoadSub: 'Bodyweight minus band assistance on best planche hold',
      plancheHoldTitle: 'Planche Best Hold Duration',
      plancheHoldSub: 'Longest single hold per session (seconds)',
      flTitle: 'Front Lever Hold & Pull Strength',
      flSub: 'Best Full/Assisted Front Lever hold per session',
      fatigueTitle: 'Session Fatigue Trend',
      fatigueSub: 'Post-workout fatigue rating (1-10)',
      bandPRTitle: 'Planche Band Personal Records',
      bandPREmpty: 'Log planche hold sets to track PRs by band level.',
      loadSuffix: 'kg load',
      splitTitle: 'Training Split vs 2027 Priorities',
      totalSets: (n) => `${n} total sets`,
      plancheTarget: (pct) => `Planche (Target ${pct}%)`,
      supportingTarget: (pct) => `Supporting (Target ${pct}%)`,
      flTarget: (pct) => `Front Lever (Target ${pct}%)`,
      noCompletedHistory: 'No completed workouts recorded yet.',
      fatigueLabel: (f) => `Fatigue ${f}/10`,
      jointPrefix: 'Joint:',
      deleteSession: 'Delete Session',
    },
    settings: {
      kicker: 'CYCLE · BANDS · BACKUPS',
      title: 'Settings & Gear',
      languageLabel: 'Language / Idioma',
      cycleAndTimerTitle: '8-Day Cycle & Timer Settings',
      cycleStartDateLabel: 'Cycle Start Date (Day 1 = Workout A)',
      autoStartRest: 'Auto-start Rest Timer after logging a set',
      countdownBeforeHold: '3-second "Get Ready" countdown before Static Hold Stopwatch',
      audioChimes: 'Audio chimes & milestone ticks',
      vibrationAlerts: 'Haptic vibration alerts',
      bandManagerTitle: 'Resistance Band Manager',
      bandFormula: 'Effective Load = BW - Band',
      assistanceKg: (kg, eff) => `${kg} kg assistance · ${eff} kg effective`,
      baseline: 'Baseline',
      customBandPlaceholder: 'Custom band / combo (e.g. Red + Yellow)',
      add: 'Add',
      athleteProfileTitle: 'Athlete Profile',
      bodyweightLabel: 'Bodyweight (kg)',
      heightLabel: 'Height (cm)',
      primaryGoal: 'Primary Goal:',
      secondaryGoal: 'Secondary Goal:',
      currentPlanche: 'Current Planche:',
      currentFL: 'Current Front Lever:',
      backupTitle: 'Backup Export & Import',
      sessionsStored: (n) => `${n} sessions stored`,
      exportBackup: 'Export JSON Backup',
      importBackup: 'Import Backup',
      resetAll: 'Reset All Data to Defaults',
      resetConfirm: 'Erase all logged history and settings?',
      confirmReset: 'Confirm Reset',
      toastStartDate: (date) => `Cycle start date set to ${date}.`,
      toastAddedBand: (name) => `Added band "${name}".`,
      toastExported: 'Backup JSON exported.',
      toastImported: 'Backup restored successfully!',
      toastImportError: 'Failed to import backup.',
      toastReset: 'Reset complete.',
    },
  },
  'pt-BR': {
    appLoading: 'Carregando dados de treino 2027...',
    offlineBanner: 'Modo Offline — Dados Salvos Localmente',
    installTitle: 'Instalar HeroArk',
    installSub: 'Adicionar à tela inicial para usar offline na academia',
    installBtn: 'Instalar',
    nav: {
      today: 'Hoje',
      train: 'Treinar',
      cycle: 'Ciclo',
      progress: 'Progresso',
      gear: 'Ajustes',
    },
    dashboard: {
      kicker: 'HEROARK · PERIODIZAÇÃO 2027',
      title: 'Comando de Treino',
      dayOf8: (day) => `Dia ${day} / 8`,
      draftKicker: 'TREINO EM ANDAMENTO',
      workoutLabel: (code) => `Treino ${code}`,
      resume: 'Retomar',
      completedToday: 'Concluído Hoje',
      preCycle: 'Pré-Ciclo',
      cycleDay: (day) => `Dia ${day} do Ciclo`,
      shiftedRest: 'Descanso Adiado',
      restDayBadge: (day) => `Dia de Descanso (${day}/8)`,
      cycleStartsOn: (date) => `O ciclo começa em ${date}`,
      cycleBeginsIn: (days, label) =>
        `Seu ciclo de 8 dias começa em ${days} dia${days === 1 ? '' : 's'} com ${label}.`,
      adjustStartDate: 'Ajustar Data de Início',
      workoutCompleteTitle: (code) => `Treino ${code} Concluído`,
      workoutCompleteSub: (title, sets, fatigue) =>
        `${title} registrado (${sets} séries · Fadiga ${fatigue}/10). Amanhã é descanso!`,
      todaysSession: (code) => `SESSÃO DE HOJE · TREINO ${code}`,
      yesterdayWarning: (code) =>
        `Você registrou o Treino ${code} ontem. Considere descansar hoje para manter 1 dia de recuperação entre treinos.`,
      startWorkout: (code) => `Iniciar Treino ${code}`,
      needExtraRest: 'Preciso de Descanso Extra (+1 Dia no Ciclo)',
      extraRecoveryBanner: 'DIA EXTRA DE RECUPERAÇÃO',
      scheduledRecoveryBanner: 'DIA DE RECUPERAÇÃO PROGRAMADO',
      restTitle: 'Descanso e Recuperação Tendínea',
      restDesc:
        'Tendões de braço reto se recuperam mais devagar que músculos. Hidrate-se, durma bem e poupe os punhos hoje.',
      undoExtraRest: 'Desfazer Descanso Extra',
      trainNextEarly: (code) => `Antecipar Próximo (${code})`,
      nextWorkout: 'Próximo Treino',
      tomorrow: 'Amanhã',
      inDays: (days) => `Em ${days} dias`,
      consistency28d: 'Consistência (28d)',
      sessionsCount: (done, sched) => `${done}/${sched} sessões`,
      streakWorkouts: (n) => `Sequência: ${n} treinos`,
      continuousCycle: 'Ciclo Contínuo de 8 Dias',
      openCalendar: 'Abrir Calendário',
      goal2027: 'Meta 2027: Full Planche',
      viewCharts: 'Ver Gráficos',
      latestPlancheBest: 'Melhor Planche Recente',
      noSetsLoggedYet: 'Nenhuma série registrada ainda',
      targetUnassisted: (kg) => `Meta: Full Planche sem auxílio (${kg} kg)`,
      planche: 'Planche',
      support: 'Suporte',
      frontLever: 'Front Lever',
      all4Workouts: 'Todos os 4 Treinos do Ciclo',
      exercisesCount: (n) => `${n} exercícios`,
    },
    execution: {
      noActiveTitle: 'Nenhum Treino Ativo',
      noActiveDesc:
        'Inicie o treino agendado de hoje pelo painel para registrar séries e intervalos de descanso.',
      goToDashboard: 'Ir para o Painel',
      workoutPill: (code) => `Treino ${code}`,
      finish: 'Finalizar',
      readiness: 'Disposição:',
      startRest: (mmss) => `Iniciar Descanso ${mmss}`,
      plancheFocus: 'Foco Planche',
      frontLeverFocus: 'Front Lever',
      supportingFocus: 'Suporte',
      target: 'Meta:',
      sets: 'séries',
      hold: 'Sustentação:',
      reps: 'Reps:',
      rest: 'Descanso:',
      last: (date) => `Último (${date}):`,
      stopwatchLabel: 'Cronômetro de Isometria',
      targetChip: (sec) => `Meta: ${sec}s+`,
      getIntoPosition: 'Entre na posição...',
      start: 'Iniciar',
      start3s: '3s + Vai',
      retry: 'Repetir',
      stop: 'Parar',
      cancel: 'Cancelar',
      restTimer: 'DESCANSO',
      restComplete: 'DESCANSO CONCLUÍDO — VAI!',
      ready: 'Pronto',
      skip: 'Pular',
      setNumber: (n) => `Série #${n}`,
      effectiveLoad: (eff, bw) => `Carga Efetiva: ${eff} kg / ${bw} kg PC`,
      bandAssistance: 'Assistência de Elástico (Band)',
      holdDuration: 'Tempo de Sustentação (s)',
      addedWeight: 'Carga Extra (kg)',
      rpeLabel: (rpe) => `RPE (Esforço: ${rpe}/10)`,
      formQuality: 'Qualidade da Forma',
      quality: {
        clean: 'Limpa',
        shaky: 'Instável',
        failed: 'Falhou',
      },
      notePlaceholder: 'Nota opcional (ex.: escápulas ficaram protrusas)',
      logSet: (n) => `Registrar Série #${n}`,
      loggedSetsHeader: (done, target) => `Séries Registradas (${done}/${target})`,
      nextExercise: 'Próximo Exercício',
      reviewFinish: 'Revisar e Finalizar',
      noSetsForExercise: 'Nenhuma série registrada para este exercício ainda.',
      discardDraft: 'Descartar Rascunho do Treino',
      discardConfirm: (n) => `Descartar todas as ${n} séries registradas?`,
      yesDiscard: 'Sim, Descartar',
      completeWorkout: (code) => `Finalizar Treino ${code}`,
      setsLogged: 'Séries Registradas',
      duration: 'Duração',
      noSetsWarning: 'Você ainda não registrou nenhuma série.',
      sessionFatigue: (f) => `Fadiga da Sessão: ${f}/10`,
      fresh: 'Descansado (1)',
      optimal: 'Ideal (6)',
      drained: 'Exausto (10)',
      jointComfort: 'Conforto Articular Pós-Treino',
      jointNone: 'Sem Dor',
      joints: {
        none: 'Sem Dor',
        wrist: 'Punho',
        shoulder: 'Ombro',
        elbow: 'Cotovelo',
        lower_back: 'Lombar',
      },
      sessionNotes: 'Notas da Sessão',
      sessionNotesPlaceholder: 'Como foi a protração na Planche e o controle no Front Lever hoje?',
      keepTraining: 'Continuar Treinando',
      saveToHistory: 'Salvar no Histórico',
    },
    calendar: {
      kicker: 'AGENDA DINÂMICA DE 8 DIAS',
      title: 'Calendário de Treinos',
      today: 'Hoje',
      weekdays: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      months: [
        'Janeiro',
        'Fevereiro',
        'Março',
        'Abril',
        'Maio',
        'Junho',
        'Julho',
        'Agosto',
        'Setembro',
        'Outubro',
        'Novembro',
        'Dezembro',
      ],
      legendScheduled: 'A/B/C/D Agendado',
      legendRest: 'R: Descanso · S: Adiado',
      legendDone: 'Concluído',
      todayTag: '(Hoje)',
      preCycle: 'Pré-Ciclo',
      dayOf8: (d) => `Dia ${d} / 8`,
      completedPrefix: 'Concluído:',
      setsLoggedMeta: (sets, fatigue) => `${sets} séries · Fadiga ${fatigue}/10`,
      beforeStartMsg: (date) => `Anterior à data configurada de início (${date}).`,
      logStartOn: (date) => `Registrar / Iniciar em ${date}`,
      shift1Day: 'Adiar +1 Dia',
      extraRecoveryTitle: 'Dia Extra de Recuperação (Adiado)',
      scheduledRestTitle: 'Dia de Descanso Programado',
      restGuidance:
        'Manter 1 dia de descanso entre treinos protege cotovelos, punhos e o sistema nervoso.',
      removeExtraRest: 'Remover Descanso Extra',
    },
    analytics: {
      kicker: 'TELEMETRIA DE PERFORMANCE 2027',
      title: 'Progresso e Histórico',
      charts: 'Gráficos',
      history: (count) => `Histórico (${count})`,
      logAtLeastOne: 'Registre pelo menos 1 sessão de treino para preencher este gráfico.',
      plancheLoadTitle: 'Carga Efetiva na Planche',
      plancheLoadSub: 'Peso corporal menos assistência do elástico na melhor série',
      plancheHoldTitle: 'Melhor Sustentação na Planche',
      plancheHoldSub: 'Maior isometria única por sessão (segundos)',
      flTitle: 'Front Lever — Sustentação e Puxada',
      flSub: 'Melhor sustentação de Front Lever por sessão',
      fatigueTitle: 'Tendência de Fadiga',
      fatigueSub: 'Nível de fadiga pós-treino (1-10)',
      bandPRTitle: 'Recordes de Planche por Elástico',
      bandPREmpty: 'Registre séries de Planche para acompanhar recordes por elástico.',
      loadSuffix: 'kg de carga',
      splitTitle: 'Distribuição vs Prioridades 2027',
      totalSets: (n) => `${n} séries no total`,
      plancheTarget: (pct) => `Planche (Meta ${pct}%)`,
      supportingTarget: (pct) => `Suporte (Meta ${pct}%)`,
      flTarget: (pct) => `Front Lever (Meta ${pct}%)`,
      noCompletedHistory: 'Nenhum treino concluído registrado ainda.',
      fatigueLabel: (f) => `Fadiga ${f}/10`,
      jointPrefix: 'Articulação:',
      deleteSession: 'Excluir Sessão',
    },
    settings: {
      kicker: 'CICLO · ELÁSTICOS · BACKUPS',
      title: 'Ajustes e Equipamentos',
      languageLabel: 'Idioma / Language',
      cycleAndTimerTitle: 'Configurações do Ciclo (8 Dias) e Timer',
      cycleStartDateLabel: 'Data de Início do Ciclo (Dia 1 = Treino A)',
      autoStartRest: 'Iniciar timer de descanso automaticamente ao registrar série',
      countdownBeforeHold: 'Contagem regressiva de 3s ("Prepare-se") antes do cronômetro',
      audioChimes: 'Alertas sonoros e bipes de marcação',
      vibrationAlerts: 'Alertas com vibração tátil',
      bandManagerTitle: 'Gerenciador de Elásticos',
      bandFormula: 'Carga Efetiva = PC - Elástico',
      assistanceKg: (kg, eff) => `${kg} kg de auxílio · ${eff} kg efetivos`,
      baseline: 'Base',
      customBandPlaceholder: 'Elástico / combo personalizado (ex.: Vermelho + Amarelo)',
      add: 'Adicionar',
      athleteProfileTitle: 'Perfil do Atleta',
      bodyweightLabel: 'Peso Corporal (kg)',
      heightLabel: 'Altura (cm)',
      primaryGoal: 'Objetivo Principal:',
      secondaryGoal: 'Objetivo Secundário:',
      currentPlanche: 'Nível Atual Planche:',
      currentFL: 'Nível Atual Front Lever:',
      backupTitle: 'Exportar e Importar Backup',
      sessionsStored: (n) => `${n} sessões salvas`,
      exportBackup: 'Exportar Backup JSON',
      importBackup: 'Importar Backup',
      resetAll: 'Restaurar Todos os Dados Padrão',
      resetConfirm: 'Apagar todo o histórico registrado e ajustes?',
      confirmReset: 'Confirmar Restauração',
      toastStartDate: (date) => `Data de início do ciclo definida para ${date}.`,
      toastAddedBand: (name) => `Elástico "${name}" adicionado.`,
      toastExported: 'Backup JSON exportado.',
      toastImported: 'Backup restaurado com sucesso!',
      toastImportError: 'Falha ao importar backup.',
      toastReset: 'Restauração concluída.',
    },
  },
};

const WORKOUT_PT_BR: Record<WorkoutId, { title: string; focus: string; subtitle: string }> = {
  A: {
    title: 'Força de Planche',
    focus: 'Saída Neural Máxima e Força de Braço Reto',
    subtitle: 'Sustentações pesadas de Full Planche com elástico, inclinação máxima e força de empurrada',
  },
  B: {
    title: 'Força de Front Lever',
    focus: 'Potência de Full Front Lever e Equilíbrio de Puxada',
    subtitle: 'Isometrias de Full FL, puxadas em Full FL, negativas lentas e puxadas com carga',
  },
  C: {
    title: 'Volume de Planche',
    focus: 'Condicionamento Tendíneo e Tempo Sob Tensão',
    subtitle: 'Séries em cluster de Planche, presses dinâmicos e suporte acima da cabeça',
  },
  D: {
    title: 'Resistência Planche + Front Lever',
    focus: 'Resistência Isométrica, Transições e Prevenção Articular',
    subtitle: 'Sustentações mais longas assistidas, transições dinâmicas e durabilidade tendínea',
  },
};

const EXERCISE_PT_BR: Record<string, { name: string; cues: string }> = {
  'a1-banded-full-planche': {
    name: 'Full Planche com Elástico (Isometria)',
    cues: 'Protração escapular máxima, cotovelos travados, retroversão pélvica. Pare 1s antes do quadril cair.',
  },
  'a2-adv-tuck-straddle-planche': {
    name: 'Straddle / Adv. Tuck Planche (Isometria)',
    cues: 'Use o elástico mais leve ou sem auxílio. Mantenha os ombros bem à frente dos punhos.',
  },
  'a3-deep-planche-lean': {
    name: 'Planche Lean Máxima (Inclinação)',
    cues: 'Meça o ângulo de inclinação punho-quadril; empurre o chão com força e zero flexão de cotovelo.',
  },
  'a4-pseudo-planche-pushups': {
    name: 'Pseudo Planche Push-Ups (Inclinação Profunda)',
    cues: 'Mantenha a inclinação à frente na base e trave no topo com protração total.',
  },
  'a5-weighted-dips-zanetti': {
    name: 'Paralelas com Carga / Elevação Zanetti',
    cues: 'Controle a excêntrica por 2-3s, foco em deltoide anterior e tríceps.',
  },
  'b1-full-fl-hold': {
    name: 'Full Front Lever (Isometria)',
    cues: 'Deprima as escápulas, braços esticados, quadril na linha dos ombros. Registre se usar elástico.',
  },
  'b2-full-fl-pullups': {
    name: 'Full Front Lever Pull-Ups (Puxada)',
    cues: 'Puxe o corpo horizontalmente até a barra e segure brevemente na volta em Full FL.',
  },
  'b3-full-fl-negatives': {
    name: 'Negativas Lentas de Full Front Lever',
    cues: 'Da invertida, desça limpo até a horizontal e lute pela pausa no retorno.',
  },
  'b4-weighted-pullups': {
    name: 'Barra Fixa com Carga (Weighted Pull-Ups)',
    cues: 'Puxada explosiva até o peito, extensão completa no ponto morto inferior.',
  },
  'b5-dragon-flag': {
    name: 'Dragon Flag / Compressão Hollow',
    cues: 'Mantenha linha rígida dos ombros até a ponta dos pés.',
  },
  'c1-banded-full-planche-vol': {
    name: 'Full Planche com Elástico — Volume em Clusters',
    cues: 'Escolha um elástico que permita 6-10s limpos na horizontal em todas as 6 séries.',
  },
  'c2-straddle-planche-vol': {
    name: 'Straddle Planche (Isometria)',
    cues: 'Abertura ampla, glúteos ativos, cotovelos completamente travados.',
  },
  'c3-tuck-planche-pushups': {
    name: 'Tuck / Adv. Tuck Planche Push-Ups',
    cues: 'Mantenha o quadril na altura dos ombros em cima e embaixo em cada repetição.',
  },
  'c4-planche-protraction-hold': {
    name: 'Sustentação de Protração Escapular',
    cues: 'Condicionamento de serrátil e braço reto nas paraletes ou argolas.',
  },
  'c5-hspu': {
    name: 'Handstand Push-Ups (Parede ou Livre)',
    cues: 'Descida controlada até tocar a cabeça, elevação máxima dos ombros no topo.',
  },
  'd1-banded-full-planche-endurance': {
    name: 'Full Planche com Elástico — Resistência',
    cues: 'Use um elástico um nível mais forte que no Dia A para acumular 40-60s totais limpos.',
  },
  'd2-fl-endurance-hold': {
    name: 'Tuck / Half-Lay Front Lever — Máxima Sustentação',
    cues: 'Respiração estável, dorsais firmes e coluna neutra o tempo todo.',
  },
  'd3-planche-lean-transitions': {
    name: 'Transições Planche Lean para Tuck Lift',
    cues: 'Incline à frente até os pés flutuarem sem impulso, pause 1s e toque suave no chão.',
  },
  'd4-fl-raises': {
    name: 'Front Lever Raises (Half-Lay / Full)',
    cues: 'Braços retos da suspensão até a invertida e retorno controlado.',
  },
  'd5-wrist-bicep-prehab': {
    name: 'Condicionamento de Punho e Prehab Tendíneo',
    cues: 'Mobilidade de punho, rosca de antebraço e trabalho leve de tendão do bíceps para longevidade em 2027.',
  },
};

const BAND_PT_BR: Record<string, { name: string; description: string }> = {
  none: {
    name: 'Sem Elástico (PC)',
    description: 'Zero auxílio — 100% do peso corporal',
  },
  yellow: {
    name: 'Amarelo — Extra Leve',
    description: 'Apoio mínimo no quadril (~5 kg de alívio)',
  },
  red: {
    name: 'Vermelho — Leve',
    description: 'Elástico leve (~10 kg de alívio)',
  },
  black: {
    name: 'Preto — Médio',
    description: 'Elástico médio (~18 kg de alívio)',
  },
  purple: {
    name: 'Roxo — Pesado',
    description: 'Elástico pesado (~28 kg de alívio)',
  },
  green: {
    name: 'Verde — Extra Pesado',
    description: 'Alívio alto para volume/resistência (~38 kg de alívio)',
  },
};

export function localizeWorkout(workout: WorkoutTemplate, lang: AppLanguage): WorkoutTemplate {
  if (lang === 'en') return workout;
  const wPt = WORKOUT_PT_BR[workout.id];
  return {
    ...workout,
    title: wPt?.title ?? workout.title,
    focus: wPt?.focus ?? workout.focus,
    subtitle: wPt?.subtitle ?? workout.subtitle,
    exercises: workout.exercises.map((ex) => {
      const exPt = EXERCISE_PT_BR[ex.id];
      return exPt
        ? { ...ex, name: exPt.name, cues: exPt.cues }
        : ex;
    }),
  };
}

export function localizeBandName(band: Pick<ResistanceBand, 'id' | 'name'>, lang: AppLanguage): string {
  if (lang === 'en') return band.name;
  return BAND_PT_BR[band.id]?.name ?? band.name;
}

export function localizeCategory(cat: ExerciseCategory, lang: AppLanguage): string {
  const t = TRANSLATIONS[lang].execution;
  if (cat === 'planche') return t.plancheFocus;
  if (cat === 'front_lever') return t.frontLeverFocus;
  return t.supportingFocus;
}
