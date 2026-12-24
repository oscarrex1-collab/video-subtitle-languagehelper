// src/i18n.js
// All UI strings for the extension, in 10 languages: en, es, zh-CN, fr, de, it, pt-BR, ja, ko, ru.
// Loaded by: popup, options (via <script>), content script (via manifest js list), background (via importScripts).
// The UI language is stored in chrome.storage.sync as "uiLang" (default: "en").
//
// NOTE: `var` instead of `const` on purpose. This file can be injected twice into the
// same content-script world (manifest injection + on-demand executeScript from the
// background context-menu handler). `var` redeclaration is legal; `const` would throw
// "Identifier 'I18N' has already been declared". See also the __vslhInjected guard in
// contentScript.js.

var I18N = {
  en: {
    // Popup
    popupTitle: "Subtitles for current video",
    popupDetecting: "Detecting current video…",
    popupNoVideo:
      "No supported video detected. Open a YouTube or Bilibili video and try again.",
    popupVideoDetected: "Video detected: {key}",
    captionAuto: "Auto · temporary",
    captionVisible: "On screen · temporary",
    captionLocal: "Your saved file",
    captionLogin: "Sign in to Bilibili to access captions.",
    captionNone: "No captions found. Try turning on CC or import a file.",
    captionReload: "Reload the video tab to detect captions.",
    popupDropTitle: "Drop subtitle file here",
    popupDropHint: "(SRT, VTT, TXT or JSON)",
    popupPickButton: "Choose file…",
    popupOptions: "Options",
    popupNoVideoKey: "No valid video detected.",
    popupNoLines: "Could not extract any subtitle lines.",
    popupSaved: "Subtitles saved ({count} lines) for {key}.",
    popupReadError: "Error reading the file.",
    popupTooLarge: "File too large (max 1 MB).",
    popupTooManyLines:
      "Too many lines (max 5000). Only the first 5000 were kept.",
    popupStorageFull: "Storage is full. Delete old subtitles first (Options).",
    langLabel: "Language",

    // Options
    optionsTitle: "Settings — Video Subtitle Language Helper",
    sectionAi: "AI settings",
    helpApiKey:
      "Encrypted and stored only on this computer (chrome.storage.local). Never synced, never sent to web pages — it is only sent to your chosen AI provider when you request an explanation.",
    labelModel: "AI model",
    helpModel:
      "Must be a valid model for your selected provider. The list suggests common models; you can type any model name.",
    labelNative: "Explanation language (native)",
    helpNative: "The AI writes its explanations in this language.",
    labelLearning: "Language you are learning",
    helpLearning: "The language of the subtitles you study.",
    labelLevel: "Your level (CEFR)",
    helpLevel: "Adapts the explanation slightly to your level.",
    saveBtn: "Save settings",
    savedStatus: "Settings saved.",
    saveErrorQuota: "Storage is full. Try deleting old subtitles first.",
    unsavedChanges: "● Unsaved changes",
    sectionPrompt: "AI prompt",
    helpPrompt:
      "You can edit the prompt used for the AI explanations. These placeholders are replaced automatically with your settings and the selected text: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Leave it empty to use the default prompt for the selected language.",
    restorePromptBtn: "Restore default prompt",
    promptRestored: "Default prompt restored. Save the settings to apply it.",
    sectionSubs: "Saved local subtitles",
    helpSubs:
      "Subtitles are added from the popup (extension icon in the toolbar). Here you can see every video that has local subtitles and delete them.",
    subsLoading: "Loading…",
    subsEmpty:
      "No local subtitles saved yet. Add them from the popup while on a video.",
    subsSummary: "Videos with subtitles: {n}. Total subtitle lines: {m}.",
    colVideo: "Video key",
    colLines: "Lines",
    colType: "Type",
    colUpdated: "Last updated",
    deleteBtnTitle: "Delete these subtitles",
    deleteOneConfirm: "Delete the subtitles for {key}?",
    deletedStatus: "Subtitles deleted.",
    dangerTitle: "Danger zone",
    dangerHelp:
      "Deletes ALL saved subtitles for every video. Does not affect your API key or settings.",
    clearAllBtn: "Delete all saved subtitles",
    clearAllConfirm:
      "Are you sure? This deletes the subtitle history of ALL videos. This action cannot be undone.",
    clearedStatus: "Video history cleared.",
    unknownType: "unknown",

    // Panel (content script)
    panelTitle: "AI explanation",
    ankiBtn: "Anki",
    ankiBtnTitle: "Add to the Meaning field in Anki",
    copyBtn: "Copy",
    sectionPhrase: "Phrase",
    sectionWord: "Word",
    sectionExplanation: "Explanation",
    copiedToast: "Copied",
    ankiAddedToast: "Added to Anki!",
    ankiErrorToast: "Error: {msg}",
    menuExplain: "Explain for my notes",

    // Background
    ankiNoNote: "Open the reviewer or select a note in Anki first",
    ankiTimeout: "Timeout. Anki is not responding.",
    errorPrefix: "Error: ",

    // Capture / selection
    noSelectionToast: "Select some text or right-click on a word first.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Anki field",
    helpAnkiField:
      "The field where the AI explanation is appended. The note must have this field. Default: Meaning.",
    helpAnkiUsage:
      "Before using the Anki button on the explanation panel: open a card in the Anki Reviewer, or select a note in the Anki Browser. AnkiConnect must be installed.",
    testAnkiBtn: "Test Anki connection",
    ankiTestOk: "Connected. Detected card/note: {id}.",
    ankiTestNoNote:
      "Anki is running, but no card is open. Open one in the Reviewer or select a note in the Browser.",
    ankiTestFail:
      "Cannot reach Anki (127.0.0.1:8765). Is Anki open with AnkiConnect installed?",
    ankiFieldMissing: 'Field "{field}" not found in the detected note.',

    // Providers
    labelProvider: "AI provider",
    helpProvider:
      "Which AI service to use. Each provider has its own API key and models.",

    keyRemoved: "Saved key removed.",
    removeKeyBtn: "Remove saved key",
    legacyKeyNotice:
      "An unencrypted key from a previous version was found in synced storage. It was loaded below — save to encrypt it locally and remove it from the cloud.",

    // Provider keys & status
    labelApiKeyProvider: "API key — {provider}",
    providerKeySaved: "A key is saved for {provider} (encrypted, local only).",
    providerKeyMissing: "No API key for {provider} yet.",
    providerKeyExistsHint:
      "A key is already saved for this provider. Enter a new one to replace it.",
    noProviderApiKey:
      "No API key configured for {provider}. Add one in Options.",
    removeKeyConfirmProvider:
      "Delete the saved API key for {provider}? You will have to enter it again later.",
    testKeyBtn: "Test key",
    testKeyOk: "Key valid — model {model} responded.",
    testKeyFail: "Key test failed: {msg}",
    testKeyRunning: "Testing…",
    legacyVaultNotice:
      "The key from the previous version could not be migrated (it was protected with a passphrase). It has been removed — please enter your key again.",
  },

  es: {
    // Popup
    popupTitle: "Subtítulos del vídeo actual",
    popupDetecting: "Detectando vídeo actual…",
    popupNoVideo:
      "No se ha detectado un vídeo compatible. Abre un vídeo de YouTube o Bilibili e inténtalo de nuevo.",
    popupVideoDetected: "Vídeo detectado: {key}",
    captionAuto: "Detectados · sin guardar",
    captionVisible: "En pantalla · sin guardar",
    captionLocal: "Tu archivo guardado",
    captionLogin: "Bilibili pide iniciar sesión para acceder a los subtítulos.",
    captionNone: "Sin pista accesible. Prueba a activar CC o sube un archivo.",
    captionReload: "Recarga la pestaña del vídeo para detectar subtítulos.",
    popupDropTitle: "Arrastra aquí el archivo",
    popupDropHint: "(SRT, VTT, TXT o JSON)",
    popupPickButton: "Elegir archivo…",
    popupOptions: "Opciones",
    popupNoVideoKey: "No se ha detectado ningún vídeo válido.",
    popupNoLines: "No se han podido extraer líneas de subtítulos.",
    popupSaved: "Subtítulos guardados ({count} líneas) para {key}.",
    popupReadError: "Error al leer el archivo.",
    popupTooLarge: "Archivo demasiado grande (máx. 1 MB).",
    popupTooManyLines:
      "Demasiadas líneas (máx. 5000). Solo se guardaron las primeras 5000.",
    popupStorageFull:
      "El almacenamiento está lleno. Borra subtítulos antiguos primero (Opciones).",
    langLabel: "Idioma",

    // Options
    optionsTitle: "Configuración — Video Subtitle Language Helper",
    sectionAi: "Configuración de IA",
    helpApiKey:
      "Se cifra y se guarda solo en este ordenador (chrome.storage.local). Nunca se sincroniza ni se envía a páginas web: solo se manda al proveedor de IA que elijas cuando pides una explicación.",
    labelModel: "Modelo de IA",
    helpModel:
      "Debe ser un modelo válido para el proveedor seleccionado. La lista sugiere modelos habituales; puedes escribir cualquier nombre de modelo.",
    labelNative: "Idioma de las explicaciones (nativo)",
    helpNative: "La IA escribe las explicaciones en este idioma.",
    labelLearning: "Idioma que estás aprendiendo",
    helpLearning: "El idioma en el que están los subtítulos que estudias.",
    labelLevel: "Tu nivel (MCER)",
    helpLevel: "Se usa para adaptar ligeramente la explicación a tu nivel.",
    saveBtn: "Guardar configuración",
    savedStatus: "Configuración guardada.",
    saveErrorQuota:
      "El almacenamiento está lleno. Prueba a borrar subtítulos antiguos primero.",
    unsavedChanges: "● Cambios sin guardar",
    sectionPrompt: "Prompt de la IA",
    helpPrompt:
      "Puedes editar el prompt que usa la IA para las explicaciones. Estos marcadores se reemplazan automáticamente con tu configuración y el texto seleccionado: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Déjalo vacío para usar el prompt por defecto del idioma seleccionado.",
    restorePromptBtn: "Restaurar prompt por defecto",
    promptRestored:
      "Prompt por defecto restaurado. Guarda la configuración para aplicarlo.",
    sectionSubs: "Subtítulos locales guardados",
    helpSubs:
      "Los subtítulos se añaden desde el popup (icono de la extensión en la barra). Aquí ves todos los vídeos con subtítulos locales y puedes eliminarlos.",
    subsLoading: "Cargando…",
    subsEmpty:
      "No hay subtítulos locales guardados. Añádelos desde el popup estando en el vídeo.",
    subsSummary:
      "Vídeos con subtítulos: {n}. Total de líneas de subtítulos: {m}.",
    colVideo: "Clave de vídeo",
    colLines: "Líneas",
    colType: "Tipo",
    colUpdated: "Última actualización",
    deleteBtnTitle: "Eliminar estos subtítulos",
    deleteOneConfirm: "¿Eliminar los subtítulos de {key}?",
    deletedStatus: "Subtítulos eliminados.",
    dangerTitle: "Zona de peligro",
    dangerHelp:
      "Elimina TODOS los subtítulos guardados de todos los vídeos. No afecta a tu API key ni a la configuración.",
    clearAllBtn: "Borrar todos los subtítulos guardados",
    clearAllConfirm:
      "¿Seguro? Esto borra el historial de subtítulos de TODOS los vídeos. Esta acción no se puede deshacer.",
    clearedStatus: "Historial de vídeos borrado.",
    unknownType: "desconocido",

    // Panel (content script)
    panelTitle: "Explicación IA",
    ankiBtn: "Anki",
    ankiBtnTitle: "Añadir al campo Meaning en Anki",
    copyBtn: "Copiar",
    sectionPhrase: "Frase",
    sectionWord: "Palabra",
    sectionExplanation: "Explicación",
    copiedToast: "Copiado",
    ankiAddedToast: "¡Añadido a Anki!",
    ankiErrorToast: "Error: {msg}",
    menuExplain: "Explicar para mis apuntes",

    // Background
    ankiNoNote: "Abre el revisor o selecciona una nota en Anki primero",
    ankiTimeout: "Tiempo de espera agotado. Anki no responde.",
    errorPrefix: "Error: ",

    // Capture / selection
    noSelectionToast:
      "Selecciona algo de texto o haz clic derecho sobre una palabra primero.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Campo de Anki",
    helpAnkiField:
      "El campo donde se añade la explicación de la IA. La nota debe tener este campo. Por defecto: Meaning.",
    helpAnkiUsage:
      "Antes de usar el botón Anki del panel: abre una tarjeta en el Revisor de Anki, o selecciona una nota en el Explorador. AnkiConnect debe estar instalado.",
    testAnkiBtn: "Probar conexión con Anki",
    ankiTestOk: "Conectado. Tarjeta/nota detectada: {id}.",
    ankiTestNoNote:
      "Anki está activo, pero no hay ninguna tarjeta abierta. Abre una en el Revisor o selecciona una nota en el Explorador.",
    ankiTestFail:
      "No se puede conectar con Anki (127.0.0.1:8765). ¿Está Anki abierto con AnkiConnect instalado?",
    ankiFieldMissing: 'Campo "{field}" no encontrado en la nota detectada.',

    // Providers
    labelProvider: "Proveedor de IA",
    helpProvider:
      "Qué servicio de IA usar. Cada proveedor tiene su propia API key y sus modelos.",

    keyRemoved: "Clave guardada eliminada.",
    removeKeyBtn: "Eliminar clave guardada",
    legacyKeyNotice:
      "Se encontró una clave sin cifrar de una versión anterior en el almacenamiento sincronizado. Se ha cargado abajo: guarda para cifrarla localmente y eliminarla de la nube.",

    // Provider keys & status
    labelApiKeyProvider: "API key — {provider}",
    providerKeySaved:
      "Hay una clave guardada para {provider} (cifrada, solo local).",
    providerKeyMissing: "Aún no hay API key para {provider}.",
    providerKeyExistsHint:
      "Ya hay una clave guardada para este proveedor. Introduce una nueva para reemplazarla.",
    noProviderApiKey:
      "No hay ninguna API key configurada para {provider}. Añádela en Opciones.",
    removeKeyConfirmProvider:
      "¿Borrar la API key guardada para {provider}? Tendrás que volver a introducirla más adelante.",
    testKeyBtn: "Probar clave",
    testKeyOk: "Clave válida — el modelo {model} ha respondido.",
    testKeyFail: "Fallo al probar la clave: {msg}",
    testKeyRunning: "Probando…",
    legacyVaultNotice:
      "La clave de la versión anterior no se pudo migrar (estaba protegida con contraseña maestra). Se ha eliminado: vuelve a introducir tu clave.",
  },

  "zh-cn": {
    // Popup
    popupTitle: "当前视频的字幕",
    popupDetecting: "正在检测当前视频…",
    popupNoVideo:
      "未检测到受支持的视频。请打开 YouTube 或 Bilibili 视频后重试。",
    popupVideoDetected: "已检测到视频：{key}",
    captionAuto: "自动检测 · 不保存",
    captionVisible: "屏幕字幕 · 不保存",
    captionLocal: "已保存的文件",
    captionLogin: "请登录哔哩哔哩以查看字幕。",
    captionNone: "未找到字幕。请尝试开启字幕或导入文件。",
    captionReload: "请刷新视频页面以检测字幕。",
    popupDropTitle: "将字幕文件拖到这里",
    popupDropHint: "（SRT、VTT、TXT 或 JSON）",
    popupPickButton: "选择文件…",
    popupOptions: "设置",
    popupNoVideoKey: "未检测到有效的视频。",
    popupNoLines: "无法提取任何字幕行。",
    popupSaved: "字幕已保存（{count} 行）到 {key}。",
    popupReadError: "读取文件时出错。",
    popupTooLarge: "文件太大（最大 1 MB）。",
    popupTooManyLines: "行数过多（最多 5000 行）。只保留了前 5000 行。",
    popupStorageFull: "存储空间已满。请先删除旧字幕（设置）。",
    langLabel: "语言",

    // Options
    optionsTitle: "设置 — Video Subtitle Language Helper",
    sectionAi: "AI 设置",
    helpApiKey:
      "加密后仅存储在本机（chrome.storage.local）。不会同步，也不会发送到网页——只有在你请求解释时才会发送给你选择的 AI 服务商。",
    labelModel: "AI 模型",
    helpModel:
      "必须是所选服务商支持的有效模型。列表提供常用模型供参考；你也可以输入任意模型名称。",
    labelNative: "解释语言（母语）",
    helpNative: "AI 用这种语言书写解释。",
    labelLearning: "正在学习的语言",
    helpLearning: "你所学习字幕的语言。",
    labelLevel: "你的水平（CEFR）",
    helpLevel: "根据你的水平略微调整解释。",
    saveBtn: "保存设置",
    savedStatus: "设置已保存。",
    saveErrorQuota: "存储空间已满。请先删除旧字幕。",
    unsavedChanges: "● 有未保存的更改",
    sectionPrompt: "AI 提示词",
    helpPrompt:
      "你可以编辑用于 AI 解释的提示词。这些占位符会自动替换为你的设置和所选文本：{nativeLanguage}、{learningLanguage}、{level}、{selectedText}、{targetWord}、{contextBefore}、{contextAfter}。留空则使用所选语言的默认提示词。",
    restorePromptBtn: "恢复默认提示词",
    promptRestored: "已恢复默认提示词。保存设置即可生效。",
    sectionSubs: "已保存的本地字幕",
    helpSubs:
      "字幕从弹出窗口（工具栏中的扩展图标）添加。这里可以看到每个有本地字幕的视频并删除它们。",
    subsLoading: "加载中…",
    subsEmpty: "还没有保存本地字幕。在视频页面通过弹出窗口添加。",
    subsSummary: "有字幕的视频：{n} 个。字幕总行数：{m}。",
    colVideo: "视频标识",
    colLines: "行数",
    colType: "类型",
    colUpdated: "最后更新",
    deleteBtnTitle: "删除这些字幕",
    deleteOneConfirm: "删除 {key} 的字幕？",
    deletedStatus: "字幕已删除。",
    dangerTitle: "危险区域",
    dangerHelp: "删除所有视频的全部已保存字幕。不影响你的 API key 或设置。",
    clearAllBtn: "删除所有已保存的字幕",
    clearAllConfirm: "确定吗？这将删除所有视频的字幕历史。此操作无法撤销。",
    clearedStatus: "视频历史已清除。",
    unknownType: "未知",

    // Panel (content script)
    panelTitle: "AI 解释",
    ankiBtn: "Anki",
    ankiBtnTitle: "添加到 Anki 的 Meaning 字段",
    copyBtn: "复制",
    sectionPhrase: "句子",
    sectionWord: "词语",
    sectionExplanation: "解释",
    copiedToast: "已复制",
    ankiAddedToast: "已添加到 Anki！",
    ankiErrorToast: "错误：{msg}",
    menuExplain: "为我的笔记解释",

    // Background
    ankiNoNote: "请先在 Anki 中打开复习器或选择笔记",
    ankiTimeout: "超时。Anki 无响应。",
    errorPrefix: "错误：",

    // Capture / selection
    noSelectionToast: "请先选择一些文本或右键点击某个词语。",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Anki 字段",
    helpAnkiField: "AI 解释追加到的字段。笔记必须包含该字段。默认：Meaning。",
    helpAnkiUsage:
      "使用解释面板上的 Anki 按钮之前：在 Anki 复习器中打开一张卡片，或在 Anki 浏览器中选择一条笔记。必须安装 AnkiConnect。",
    testAnkiBtn: "测试 Anki 连接",
    ankiTestOk: "已连接。检测到的卡片/笔记：{id}。",
    ankiTestNoNote:
      "Anki 正在运行，但没有打开的卡片。请在复习器中打开一张，或在浏览器中选择一条笔记。",
    ankiTestFail:
      "无法连接 Anki（127.0.0.1:8765）。Anki 是否已打开并安装了 AnkiConnect？",
    ankiFieldMissing: "检测到的笔记中没有字段“{field}”。",

    // Providers
    labelProvider: "AI 服务商",
    helpProvider: "选择要使用的 AI 服务。每个服务商都有自己的 API key 和模型。",

    keyRemoved: "已删除保存的密钥。",
    removeKeyBtn: "删除已保存的密钥",
    legacyKeyNotice:
      "在同步存储中发现旧版本遗留的未加密密钥。已加载到下方——保存即可在本机加密并将其从云端移除。",
    // Provider keys & status
    labelApiKeyProvider: "API key — {provider}",
    providerKeySaved: "已为 {provider} 保存密钥（已加密，仅本机）。",
    providerKeyMissing: "尚未为 {provider} 配置 API key。",
    providerKeyExistsHint: "此服务商已保存密钥。输入新密钥可替换它。",
    noProviderApiKey: "未为 {provider} 配置 API key。请在设置中添加。",
    removeKeyConfirmProvider:
      "要删除为 {provider} 保存的 API key 吗？之后需要重新输入。",
    testKeyBtn: "测试密钥",
    testKeyOk: "密钥有效 — 模型 {model} 已响应。",
    testKeyFail: "密钥测试失败：{msg}",
    testKeyRunning: "测试中…",
    legacyVaultNotice:
      "上一版本的密钥无法迁移（它受主密码保护）。已将其删除——请重新输入你的密钥。",
  },

  fr: {
    // Popup
    popupTitle: "Sous-titres de la vidéo actuelle",
    popupDetecting: "Détection de la vidéo en cours…",
    popupNoVideo:
      "Aucune vidéo prise en charge détectée. Ouvrez une vidéo YouTube ou Bilibili puis réessayez.",
    popupVideoDetected: "Vidéo détectée : {key}",
    captionAuto: "Détection auto · temporaire",
    captionVisible: "À l’écran · temporaire",
    captionLocal: "Fichier enregistré",
    captionLogin: "Connectez-vous à Bilibili pour accéder aux sous-titres.",
    captionNone:
      "Aucune piste. Activez les sous-titres ou importez un fichier.",
    captionReload:
      "Rechargez la page de la vidéo pour détecter les sous-titres.",
    popupDropTitle: "Déposez le fichier de sous-titres ici",
    popupDropHint: "(SRT, VTT, TXT ou JSON)",
    popupPickButton: "Choisir un fichier…",
    popupOptions: "Options",
    popupNoVideoKey: "Aucune vidéo valide détectée.",
    popupNoLines: "Impossible d'extraire des lignes de sous-titres.",
    popupSaved: "Sous-titres enregistrés ({count} lignes) pour {key}.",
    popupReadError: "Erreur de lecture du fichier.",
    popupTooLarge: "Fichier trop volumineux (max 1 Mo).",
    popupTooManyLines:
      "Trop de lignes (max 5000). Seules les 5000 premières ont été conservées.",
    popupStorageFull:
      "Stockage plein. Supprimez d'abord d'anciens sous-titres (Options).",
    langLabel: "Langue",

    // Options
    optionsTitle: "Paramètres — Video Subtitle Language Helper",
    sectionAi: "Paramètres IA",
    helpApiKey:
      "Chiffrée et stockée uniquement sur cet ordinateur (chrome.storage.local). Jamais synchronisée, jamais envoyée à des pages web — envoyée uniquement au fournisseur IA choisi quand vous demandez une explication.",
    labelModel: "Modèle IA",
    helpModel:
      "Doit être un modèle valide pour le fournisseur sélectionné. La liste suggère des modèles courants ; vous pouvez saisir n'importe quel nom de modèle.",
    labelNative: "Langue des explications (native)",
    helpNative: "L'IA écrit ses explications dans cette langue.",
    labelLearning: "Langue apprise",
    helpLearning: "La langue des sous-titres que vous étudiez.",
    labelLevel: "Votre niveau (CECRL)",
    helpLevel: "Adapte légèrement l'explication à votre niveau.",
    saveBtn: "Enregistrer les paramètres",
    savedStatus: "Paramètres enregistrés.",
    saveErrorQuota:
      "Stockage plein. Essayez de supprimer d'anciens sous-titres d'abord.",
    unsavedChanges: "● Modifications non enregistrées",
    sectionPrompt: "Prompt IA",
    helpPrompt:
      "Vous pouvez modifier le prompt utilisé pour les explications IA. Ces espaces réservés sont remplacés automatiquement par vos réglages et le texte sélectionné : {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Laissez vide pour utiliser le prompt par défaut de la langue sélectionnée.",
    restorePromptBtn: "Restaurer le prompt par défaut",
    promptRestored:
      "Prompt par défaut restauré. Enregistrez les paramètres pour l'appliquer.",
    sectionSubs: "Sous-titres locaux enregistrés",
    helpSubs:
      "Les sous-titres s'ajoutent depuis le pop-up (icône de l'extension dans la barre). Ici, vous voyez chaque vidéo avec des sous-titres locaux et pouvez les supprimer.",
    subsLoading: "Chargement…",
    subsEmpty:
      "Aucun sous-titre local enregistré pour l'instant. Ajoutez-en depuis le pop-up sur une vidéo.",
    subsSummary: "Vidéos avec sous-titres : {n}. Total de lignes : {m}.",
    colVideo: "Clé vidéo",
    colLines: "Lignes",
    colType: "Type",
    colUpdated: "Dernière mise à jour",
    deleteBtnTitle: "Supprimer ces sous-titres",
    deleteOneConfirm: "Supprimer les sous-titres de {key} ?",
    deletedStatus: "Sous-titres supprimés.",
    dangerTitle: "Zone de danger",
    dangerHelp:
      "Supprime TOUS les sous-titres enregistrés de toutes les vidéos. N'affecte ni votre clé API ni vos paramètres.",
    clearAllBtn: "Tout supprimer",
    clearAllConfirm:
      "Êtes-vous sûr ? Cela supprime l'historique de sous-titres de TOUTES les vidéos. Action irréversible.",
    clearedStatus: "Historique vidéo effacé.",
    unknownType: "inconnu",

    // Panel (content script)
    panelTitle: "Explication IA",
    ankiBtn: "Anki",
    ankiBtnTitle: "Ajouter au champ Meaning dans Anki",
    copyBtn: "Copier",
    sectionPhrase: "Phrase",
    sectionWord: "Mot",
    sectionExplanation: "Explication",
    copiedToast: "Copié",
    ankiAddedToast: "Ajouté à Anki !",
    ankiErrorToast: "Erreur : {msg}",
    menuExplain: "Expliquer pour mes notes",

    // Background
    ankiNoNote: "Ouvrez d'abord le réviseur ou sélectionnez une note dans Anki",
    ankiTimeout: "Délai dépassé. Anki ne répond pas.",
    errorPrefix: "Erreur : ",

    // Capture / selection
    noSelectionToast:
      "Sélectionnez d'abord du texte ou faites un clic droit sur un mot.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Champ Anki",
    helpAnkiField:
      "Le champ où l'explication IA est ajoutée. La note doit avoir ce champ. Par défaut : Meaning.",
    helpAnkiUsage:
      "Avant d'utiliser le bouton Anki du panneau : ouvrez une carte dans le Réviseur Anki, ou sélectionnez une note dans le Navigateur. AnkiConnect doit être installé.",
    testAnkiBtn: "Tester la connexion Anki",
    ankiTestOk: "Connecté. Carte/note détectée : {id}.",
    ankiTestNoNote:
      "Anki tourne, mais aucune carte ouverte. Ouvrez-en une dans le Réviseur ou sélectionnez une note dans le Navigateur.",
    ankiTestFail:
      "Impossible de joindre Anki (127.0.0.1:8765). Anki est-il ouvert avec AnkiConnect installé ?",
    ankiFieldMissing: "Champ « {field} » introuvable dans la note détectée.",

    // Providers
    labelProvider: "Fournisseur IA",
    helpProvider:
      "Quel service IA utiliser. Chaque fournisseur a sa propre clé API et ses modèles.",

    keyRemoved: "Clé enregistrée supprimée.",
    removeKeyBtn: "Supprimer la clé enregistrée",
    legacyKeyNotice:
      "Une clé non chiffrée d'une version précédente a été trouvée dans le stockage synchronisé. Elle a été chargée ci-dessous — enregistrez pour la chiffrer localement et la retirer du cloud.",

    // Provider keys & status
    labelApiKeyProvider: "Clé API — {provider}",
    providerKeySaved:
      "Une clé est enregistrée pour {provider} (chiffrée, locale uniquement).",
    providerKeyMissing: "Pas encore de clé API pour {provider}.",
    providerKeyExistsHint:
      "Une clé est déjà enregistrée pour ce fournisseur. Saisissez-en une nouvelle pour la remplacer.",
    noProviderApiKey:
      "Aucune clé API configurée pour {provider}. Ajoutez-en une dans Options.",
    removeKeyConfirmProvider:
      "Supprimer la clé API enregistrée pour {provider} ? Vous devrez la ressaisir plus tard.",
    testKeyBtn: "Tester la clé",
    testKeyOk: "Clé valide — le modèle {model} a répondu.",
    testKeyFail: "Échec du test de clé : {msg}",
    testKeyRunning: "Test en cours…",
    legacyVaultNotice:
      "La clé de la version précédente n'a pas pu être migrée (elle était protégée par une phrase de passe). Elle a été supprimée — veuillez saisir à nouveau votre clé.",
  },

  de: {
    // Popup
    popupTitle: "Untertitel des aktuellen Videos",
    popupDetecting: "Aktuelles Video wird erkannt…",
    popupNoVideo:
      "Kein unterstütztes Video erkannt. Öffnen Sie ein YouTube- oder Bilibili-Video und versuchen Sie es erneut.",
    popupVideoDetected: "Video erkannt: {key}",
    captionAuto: "Automatisch · temporär",
    captionVisible: "Auf dem Bildschirm · temporär",
    captionLocal: "Gespeicherte Datei",
    captionLogin: "Bitte bei Bilibili anmelden, um Untertitel zu sehen.",
    captionNone: "Keine Spur gefunden. Untertitel aktivieren oder Datei laden.",
    captionReload: "Videoseite neu laden, um Untertitel zu erkennen.",
    popupDropTitle: "Untertiteldatei hier ablegen",
    popupDropHint: "(SRT, VTT, TXT oder JSON)",
    popupPickButton: "Datei auswählen…",
    popupOptions: "Optionen",
    popupNoVideoKey: "Kein gültiges Video erkannt.",
    popupNoLines: "Keine Untertitelzeilen konnten extrahiert werden.",
    popupSaved: "Untertitel gespeichert ({count} Zeilen) für {key}.",
    popupReadError: "Fehler beim Lesen der Datei.",
    popupTooLarge: "Datei zu groß (max. 1 MB).",
    popupTooManyLines:
      "Zu viele Zeilen (max. 5000). Nur die ersten 5000 wurden behalten.",
    popupStorageFull:
      "Speicher voll. Löschen Sie zuerst alte Untertitel (Optionen).",
    langLabel: "Sprache",

    // Options
    optionsTitle: "Einstellungen — Video Subtitle Language Helper",
    sectionAi: "KI-Einstellungen",
    helpApiKey:
      "Verschlüsselt und nur auf diesem Computer gespeichert (chrome.storage.local). Nie synchronisiert, nie an Webseiten gesendet — nur an den gewählten KI-Anbieter, wenn Sie eine Erklärung anfordern.",
    labelModel: "KI-Modell",
    helpModel:
      "Muss ein gültiges Modell des ausgewählten Anbieters sein. Die Liste schlägt gängige Modelle vor; Sie können jeden Modellnamen eingeben.",
    labelNative: "Sprache der Erklärungen (Muttersprache)",
    helpNative: "Die KI schreibt ihre Erklärungen in dieser Sprache.",
    labelLearning: "Gelernte Sprache",
    helpLearning: "Die Sprache der Untertitel, die Sie lernen.",
    labelLevel: "Ihr Niveau (GER)",
    helpLevel: "Passt die Erklärung leicht an Ihr Niveau an.",
    saveBtn: "Einstellungen speichern",
    savedStatus: "Einstellungen gespeichert.",
    saveErrorQuota: "Speicher voll. Löschen Sie zuerst alte Untertitel.",
    unsavedChanges: "● Ungespeicherte Änderungen",
    sectionPrompt: "KI-Prompt",
    helpPrompt:
      "Sie können den Prompt für die KI-Erklärungen bearbeiten. Diese Platzhalter werden automatisch durch Ihre Einstellungen und den markierten Text ersetzt: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Leer lassen, um den Standard-Prompt der gewählten Sprache zu verwenden.",
    restorePromptBtn: "Standard-Prompt wiederherstellen",
    promptRestored:
      "Standard-Prompt wiederhergestellt. Speichern Sie die Einstellungen, um ihn anzuwenden.",
    sectionSubs: "Gespeicherte lokale Untertitel",
    helpSubs:
      "Untertitel werden aus dem Popup (Extensionssymbol in der Symbolleiste) hinzugefügt. Hier sehen Sie jedes Video mit lokalen Untertiteln und können sie löschen.",
    subsLoading: "Laden…",
    subsEmpty:
      "Noch keine lokalen Untertitel gespeichert. Fügen Sie sie im Popup hinzu, während Sie ein Video ansehen.",
    subsSummary: "Videos mit Untertiteln: {n}. Gesamtzahl der Zeilen: {m}.",
    colVideo: "Video-Schlüssel",
    colLines: "Zeilen",
    colType: "Typ",
    colUpdated: "Zuletzt aktualisiert",
    deleteBtnTitle: "Diese Untertitel löschen",
    deleteOneConfirm: "Untertitel für {key} löschen?",
    deletedStatus: "Untertitel gelöscht.",
    dangerTitle: "Gefahrenzone",
    dangerHelp:
      "Löscht ALLE gespeicherten Untertitel aller Videos. API-Schlüssel und Einstellungen bleiben unberührt.",
    clearAllBtn: "Alle gespeicherten Untertitel löschen",
    clearAllConfirm:
      "Sind Sie sicher? Dies löscht den Untertitel-Verlauf ALLER Videos. Diese Aktion kann nicht rückgängig gemacht werden.",
    clearedStatus: "Video-Verlauf gelöscht.",
    unknownType: "unbekannt",

    // Panel (content script)
    panelTitle: "KI-Erklärung",
    ankiBtn: "Anki",
    ankiBtnTitle: "Zum Feld Meaning in Anki hinzufügen",
    copyBtn: "Kopieren",
    sectionPhrase: "Satz",
    sectionWord: "Wort",
    sectionExplanation: "Erklärung",
    copiedToast: "Kopiert",
    ankiAddedToast: "Zu Anki hinzugefügt!",
    ankiErrorToast: "Fehler: {msg}",
    menuExplain: "Für meine Notizen erklären",

    // Background
    ankiNoNote:
      "Öffnen Sie zuerst den Reviewer oder wählen Sie eine Notiz in Anki",
    ankiTimeout: "Zeitüberschreitung. Anki antwortet nicht.",
    errorPrefix: "Fehler: ",

    // Capture / selection
    noSelectionToast:
      "Wählen Sie zuerst Text aus oder klicken Sie mit der rechten Maustaste auf ein Wort.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Anki-Feld",
    helpAnkiField:
      "Das Feld, in das die KI-Erklärung eingefügt wird. Die Notiz muss dieses Feld haben. Standard: Meaning.",
    helpAnkiUsage:
      "Vor der Nutzung des Anki-Buttons im Panel: Öffnen Sie eine Karte im Anki-Reviewer oder wählen Sie eine Notiz im Anki-Browser. AnkiConnect muss installiert sein.",
    testAnkiBtn: "Anki-Verbindung testen",
    ankiTestOk: "Verbunden. Karte/Notiz erkannt: {id}.",
    ankiTestNoNote:
      "Anki läuft, aber keine Karte offen. Öffnen Sie eine im Reviewer oder wählen Sie eine Notiz im Browser.",
    ankiTestFail:
      "Anki nicht erreichbar (127.0.0.1:8765). Ist Anki mit installiertem AnkiConnect geöffnet?",
    ankiFieldMissing: "Feld „{field}“ in der erkannten Notiz nicht gefunden.",

    // Providers
    labelProvider: "KI-Anbieter",
    helpProvider:
      "Welcher KI-Dienst verwendet werden soll. Jeder Anbieter hat eigene API-Schlüssel und Modelle.",

    keyRemoved: "Gespeicherter Schlüssel entfernt.",
    removeKeyBtn: "Gespeicherten Schlüssel entfernen",
    legacyKeyNotice:
      "Ein unverschlüsselter Schlüssel aus einer früheren Version wurde im synchronisierten Speicher gefunden. Er wurde unten geladen — speichern Sie, um ihn lokal zu verschlüsseln und aus der Cloud zu entfernen.",

    // Provider keys & status
    labelApiKeyProvider: "API-Schlüssel — {provider}",
    providerKeySaved:
      "Ein Schlüssel ist für {provider} gespeichert (verschlüsselt, nur lokal).",
    providerKeyMissing: "Noch kein API-Schlüssel für {provider}.",
    providerKeyExistsHint:
      "Für diesen Anbieter ist bereits ein Schlüssel gespeichert. Geben Sie einen neuen ein, um ihn zu ersetzen.",
    noProviderApiKey:
      "Kein API-Schlüssel für {provider} konfiguriert. Fügen Sie einen in den Optionen hinzu.",
    removeKeyConfirmProvider:
      "Den für {provider} gespeicherten API-Schlüssel löschen? Sie müssen ihn später erneut eingeben.",
    testKeyBtn: "Schlüssel testen",
    testKeyOk: "Schlüssel gültig — Modell {model} hat geantwortet.",
    testKeyFail: "Schlüsseltest fehlgeschlagen: {msg}",
    testKeyRunning: "Test läuft…",
    legacyVaultNotice:
      "Der Schlüssel der vorherigen Version konnte nicht migriert werden (er war mit einer Passphrase geschützt). Er wurde entfernt — bitte geben Sie Ihren Schlüssel erneut ein.",
  },

  it: {
    // Popup
    popupTitle: "Sottotitoli del video corrente",
    popupDetecting: "Rilevamento del video in corso…",
    popupNoVideo:
      "Nessun video supportato rilevato. Apri un video di YouTube o Bilibili e riprova.",
    popupVideoDetected: "Video rilevato: {key}",
    captionAuto: "Automatici · temporanei",
    captionVisible: "A schermo · temporanei",
    captionLocal: "File salvato",
    captionLogin: "Accedi a Bilibili per vedere i sottotitoli.",
    captionNone: "Nessuna traccia. Attiva i sottotitoli o importa un file.",
    captionReload: "Ricarica la scheda del video per rilevare i sottotitoli.",
    popupDropTitle: "Trascina qui il file dei sottotitoli",
    popupDropHint: "(SRT, VTT, TXT o JSON)",
    popupPickButton: "Scegli file…",
    popupOptions: "Opzioni",
    popupNoVideoKey: "Nessun video valido rilevato.",
    popupNoLines: "Impossibile estrarre righe di sottotitoli.",
    popupSaved: "Sottotitoli salvati ({count} righe) per {key}.",
    popupReadError: "Errore durante la lettura del file.",
    popupTooLarge: "File troppo grande (max 1 MB).",
    popupTooManyLines:
      "Troppe righe (max 5000). Sono state mantenute solo le prime 5000.",
    popupStorageFull:
      "Spazio di archiviazione pieno. Elimina prima i vecchi sottotitoli (Opzioni).",
    langLabel: "Lingua",

    // Options
    optionsTitle: "Impostazioni — Video Subtitle Language Helper",
    sectionAi: "Impostazioni IA",
    helpApiKey:
      "Crittografata e salvata solo su questo computer (chrome.storage.local). Mai sincronizzata, mai inviata a pagine web — inviata solo al provider IA scelto quando richiedi una spiegazione.",
    labelModel: "Modello IA",
    helpModel:
      "Deve essere un modello valido per il provider selezionato. L'elenco suggerisce modelli comuni; puoi digitare qualsiasi nome di modello.",
    labelNative: "Lingua delle spiegazioni (madrelingua)",
    helpNative: "L'IA scrive le spiegazioni in questa lingua.",
    labelLearning: "Lingua che stai imparando",
    helpLearning: "La lingua dei sottotitoli che studi.",
    labelLevel: "Il tuo livello (QCER)",
    helpLevel: "Adatta leggermente la spiegazione al tuo livello.",
    saveBtn: "Salva impostazioni",
    savedStatus: "Impostazioni salvate.",
    saveErrorQuota:
      "Spazio pieno. Prova a eliminare prima i vecchi sottotitoli.",
    unsavedChanges: "● Modifiche non salvate",
    sectionPrompt: "Prompt IA",
    helpPrompt:
      "Puoi modificare il prompt usato per le spiegazioni IA. Questi segnaposto vengono sostituiti automaticamente con le tue impostazioni e il testo selezionato: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Lascia vuoto per usare il prompt predefinito della lingua selezionata.",
    restorePromptBtn: "Ripristina prompt predefinito",
    promptRestored:
      "Prompt predefinito ripristinato. Salva le impostazioni per applicarlo.",
    sectionSubs: "Sottotitoli locali salvati",
    helpSubs:
      "I sottotitoli si aggiungono dal popup (icona dell'estensione nella barra). Qui vedi ogni video con sottotitoli locali e puoi eliminarli.",
    subsLoading: "Caricamento…",
    subsEmpty:
      "Nessun sottotitolo locale salvato. Aggiungili dal popup mentre sei su un video.",
    subsSummary:
      "Video con sottotitoli: {n}. Totale righe di sottotitoli: {m}.",
    colVideo: "Chiave video",
    colLines: "Righe",
    colType: "Tipo",
    colUpdated: "Ultimo aggiornamento",
    deleteBtnTitle: "Elimina questi sottotitoli",
    deleteOneConfirm: "Eliminare i sottotitoli di {key}?",
    deletedStatus: "Sottotitoli eliminati.",
    dangerTitle: "Zona pericolosa",
    dangerHelp:
      "Elimina TUTTI i sottotitoli salvati di ogni video. Non tocca la chiave API né le impostazioni.",
    clearAllBtn: "Elimina tutti i sottotitoli salvati",
    clearAllConfirm:
      "Sei sicuro? Questo elimina la cronologia dei sottotitoli di TUTTI i video. Azione irreversibile.",
    clearedStatus: "Cronologia video cancellata.",
    unknownType: "sconosciuto",

    // Panel (content script)
    panelTitle: "Spiegazione IA",
    ankiBtn: "Anki",
    ankiBtnTitle: "Aggiungi al campo Meaning in Anki",
    copyBtn: "Copia",
    sectionPhrase: "Frase",
    sectionWord: "Parola",
    sectionExplanation: "Spiegazione",
    copiedToast: "Copiato",
    ankiAddedToast: "Aggiunto ad Anki!",
    ankiErrorToast: "Errore: {msg}",
    menuExplain: "Spiega per i miei appunti",

    // Background
    ankiNoNote: "Apri prima il Ripetitore o seleziona una nota in Anki",
    ankiTimeout: "Timeout. Anki non risponde.",
    errorPrefix: "Errore: ",

    // Capture / selection
    noSelectionToast:
      "Seleziona prima del testo o fai clic destro su una parola.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Campo Anki",
    helpAnkiField:
      "Il campo in cui viene aggiunta la spiegazione IA. La nota deve avere questo campo. Predefinito: Meaning.",
    helpAnkiUsage:
      "Prima di usare il pulsante Anki nel pannello: apri una carta nel Ripetitore di Anki o seleziona una nota nel Browser. AnkiConnect deve essere installato.",
    testAnkiBtn: "Testa connessione Anki",
    ankiTestOk: "Connesso. Carta/nota rilevata: {id}.",
    ankiTestNoNote:
      "Anki è attivo, ma nessuna carta aperta. Aprine una nel Ripetitore o seleziona una nota nel Browser.",
    ankiTestFail:
      "Impossibile contattare Anki (127.0.0.1:8765). Anki è aperto con AnkiConnect installato?",
    ankiFieldMissing: 'Campo "{field}" non trovato nella nota rilevata.',

    // Providers
    labelProvider: "Provider IA",
    helpProvider:
      "Quale servizio IA usare. Ogni provider ha la propria chiave API e i propri modelli.",

    keyRemoved: "Chiave salvata rimossa.",
    removeKeyBtn: "Rimuovi chiave salvata",
    legacyKeyNotice:
      "Trovata una chiave non crittografata di una versione precedente nell'archivio sincronizzato. È stata caricata qui sotto — salva per crittografarla localmente e rimuoverla dal cloud.",

    // Provider keys & status
    labelApiKeyProvider: "Chiave API — {provider}",
    providerKeySaved:
      "Una chiave è salvata per {provider} (crittografata, solo locale).",
    providerKeyMissing: "Nessuna chiave API per {provider}.",
    providerKeyExistsHint:
      "Per questo provider è già salvata una chiave. Inseriscine una nuova per sostituirla.",
    noProviderApiKey:
      "Nessuna chiave API configurata per {provider}. Aggiungine una nelle Opzioni.",
    removeKeyConfirmProvider:
      "Eliminare la chiave API salvata per {provider}? Dovrai reinserirla in seguito.",
    testKeyBtn: "Testa chiave",
    testKeyOk: "Chiave valida — il modello {model} ha risposto.",
    testKeyFail: "Test della chiave fallito: {msg}",
    testKeyRunning: "Test in corso…",
    legacyVaultNotice:
      "La chiave della versione precedente non può essere migrata (era protetta da una passphrase). È stata rimossa — inserisci di nuovo la tua chiave.",
  },

  "pt-br": {
    // Popup
    popupTitle: "Legendas do vídeo atual",
    popupDetecting: "Detectando vídeo atual…",
    popupNoVideo:
      "Nenhum vídeo compatível detectado. Abra um vídeo do YouTube ou Bilibili e tente novamente.",
    popupVideoDetected: "Vídeo detectado: {key}",
    captionAuto: "Automáticas · temporárias",
    captionVisible: "Na tela · temporárias",
    captionLocal: "Arquivo salvo",
    captionLogin: "Entre no Bilibili para acessar as legendas.",
    captionNone: "Nenhuma faixa. Ative as legendas ou importe um arquivo.",
    captionReload: "Recarregue a página do vídeo para detectar legendas.",
    popupDropTitle: "Solte o arquivo de legendas aqui",
    popupDropHint: "(SRT, VTT, TXT ou JSON)",
    popupPickButton: "Escolher arquivo…",
    popupOptions: "Opções",
    popupNoVideoKey: "Nenhum vídeo válido detectado.",
    popupNoLines: "Não foi possível extrair linhas de legenda.",
    popupSaved: "Legendas salvas ({count} linhas) para {key}.",
    popupReadError: "Erro ao ler o arquivo.",
    popupTooLarge: "Arquivo muito grande (máx. 1 MB).",
    popupTooManyLines:
      "Muitas linhas (máx. 5000). Apenas as primeiras 5000 foram mantidas.",
    popupStorageFull:
      "Armazenamento cheio. Exclua legendas antigas primeiro (Opções).",
    langLabel: "Idioma",

    // Options
    optionsTitle: "Configurações — Video Subtitle Language Helper",
    sectionAi: "Configurações de IA",
    helpApiKey:
      "Criptografada e armazenada apenas neste computador (chrome.storage.local). Nunca sincronizada, nunca enviada a páginas web — enviada somente ao provedor de IA escolhido quando você pede uma explicação.",
    labelModel: "Modelo de IA",
    helpModel:
      "Deve ser um modelo válido para o provedor selecionado. A lista sugere modelos comuns; você pode digitar qualquer nome de modelo.",
    labelNative: "Idioma das explicações (nativo)",
    helpNative: "A IA escreve as explicações neste idioma.",
    labelLearning: "Idioma que você está aprendendo",
    helpLearning: "O idioma das legendas que você estuda.",
    labelLevel: "Seu nível (QCER)",
    helpLevel: "Adapta levemente a explicação ao seu nível.",
    saveBtn: "Salvar configurações",
    savedStatus: "Configurações salvas.",
    saveErrorQuota:
      "Armazenamento cheio. Tente excluir legendas antigas primeiro.",
    unsavedChanges: "● Alterações não salvas",
    sectionPrompt: "Prompt da IA",
    helpPrompt:
      "Você pode editar o prompt usado nas explicações da IA. Estes marcadores são substituídos automaticamente pelas suas configurações e pelo texto selecionado: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Deixe vazio para usar o prompt padrão do idioma selecionado.",
    restorePromptBtn: "Restaurar prompt padrão",
    promptRestored:
      "Prompt padrão restaurado. Salve as configurações para aplicá-lo.",
    sectionSubs: "Legendas locais salvas",
    helpSubs:
      "As legendas são adicionadas pelo popup (ícone da extensão na barra). Aqui você vê cada vídeo com legendas locais e pode excluí-las.",
    subsLoading: "Carregando…",
    subsEmpty:
      "Nenhuma legenda local salva ainda. Adicione pelo popup enquanto estiver em um vídeo.",
    subsSummary: "Vídeos com legendas: {n}. Total de linhas: {m}.",
    colVideo: "Chave do vídeo",
    colLines: "Linhas",
    colType: "Tipo",
    colUpdated: "Última atualização",
    deleteBtnTitle: "Excluir estas legendas",
    deleteOneConfirm: "Excluir as legendas de {key}?",
    deletedStatus: "Legendas excluídas.",
    dangerTitle: "Zona de perigo",
    dangerHelp:
      "Exclui TODAS as legendas salvas de todos os vídeos. Não afeta sua chave de API nem as configurações.",
    clearAllBtn: "Excluir todas as legendas salvas",
    clearAllConfirm:
      "Tem certeza? Isso apaga o histórico de legendas de TODOS os vídeos. Esta ação não pode ser desfeita.",
    clearedStatus: "Histórico de vídeos apagado.",
    unknownType: "desconhecido",

    // Panel (content script)
    panelTitle: "Explicação da IA",
    ankiBtn: "Anki",
    ankiBtnTitle: "Adicionar ao campo Meaning no Anki",
    copyBtn: "Copiar",
    sectionPhrase: "Frase",
    sectionWord: "Palavra",
    sectionExplanation: "Explicação",
    copiedToast: "Copiado",
    ankiAddedToast: "Adicionado ao Anki!",
    ankiErrorToast: "Erro: {msg}",
    menuExplain: "Explicar para minhas anotações",

    // Background
    ankiNoNote: "Abra o Revisor ou selecione uma nota no Anki primeiro",
    ankiTimeout: "Tempo esgotado. O Anki não está respondendo.",
    errorPrefix: "Erro: ",

    // Capture / selection
    noSelectionToast:
      "Selecione algum texto ou clique com o botão direito em uma palavra primeiro.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Campo do Anki",
    helpAnkiField:
      "O campo onde a explicação da IA é adicionada. A nota deve ter esse campo. Padrão: Meaning.",
    helpAnkiUsage:
      "Antes de usar o botão Anki no painel: abra uma carta no Revisor do Anki ou selecione uma nota no Navegador. O AnkiConnect deve estar instalado.",
    testAnkiBtn: "Testar conexão com Anki",
    ankiTestOk: "Conectado. Carta/nota detectada: {id}.",
    ankiTestNoNote:
      "O Anki está ativo, mas nenhuma carta aberta. Abra uma no Revisor ou selecione uma nota no Navegador.",
    ankiTestFail:
      "Não foi possível conectar ao Anki (127.0.0.1:8765). O Anki está aberto com o AnkiConnect instalado?",
    ankiFieldMissing: 'Campo "{field}" não encontrado na nota detectada.',

    // Providers
    labelProvider: "Provedor de IA",
    helpProvider:
      "Qual serviço de IA usar. Cada provedor tem sua própria chave de API e modelos.",

    keyRemoved: "Chave salva removida.",
    removeKeyBtn: "Remover chave salva",
    legacyKeyNotice:
      "Uma chave não criptografada de uma versão anterior foi encontrada no armazenamento sincronizado. Ela foi carregada abaixo — salve para criptografá-la localmente e removê-la da nuvem.",

    // Provider keys & status
    labelApiKeyProvider: "Chave da API — {provider}",
    providerKeySaved:
      "Uma chave está salva para {provider} (criptografada, apenas local).",
    providerKeyMissing: "Ainda não há chave de API para {provider}.",
    providerKeyExistsHint:
      "Já existe uma chave salva para este provedor. Digite uma nova para substituí-la.",
    noProviderApiKey:
      "Nenhuma chave de API configurada para {provider}. Adicione uma em Opções.",
    removeKeyConfirmProvider:
      "Excluir a chave de API salva para {provider}? Você precisará digitá-la novamente depois.",
    testKeyBtn: "Testar chave",
    testKeyOk: "Chave válida — o modelo {model} respondeu.",
    testKeyFail: "Falha ao testar a chave: {msg}",
    testKeyRunning: "Testando…",
    legacyVaultNotice:
      "A chave da versão anterior não pôde ser migrada (estava protegida por uma senha mestra). Ela foi removida — digite sua chave novamente.",
  },

  ja: {
    // Popup
    popupTitle: "現在の動画の字幕",
    popupDetecting: "現在の動画を検出中…",
    popupNoVideo:
      "対応する動画が見つかりません。YouTubeまたはBilibiliの動画を開いて、もう一度お試しください。",
    popupVideoDetected: "動画を検出しました: {key}",
    captionAuto: "自動検出 · 保存なし",
    captionVisible: "画面上の字幕 · 保存なし",
    captionLocal: "保存したファイル",
    captionLogin: "字幕を見るにはBilibiliにログインしてください。",
    captionNone:
      "字幕が見つかりません。字幕をオンにするかファイルを読み込んでください。",
    captionReload: "動画ページを再読み込みして字幕を検出してください。",
    popupDropTitle: "ここに字幕ファイルをドロップ",
    popupDropHint: "（SRT、VTT、TXT、JSON）",
    popupPickButton: "ファイルを選択…",
    popupOptions: "設定",
    popupNoVideoKey: "有効な動画が見つかりません。",
    popupNoLines: "字幕の行を抽出できませんでした。",
    popupSaved: "{key} の字幕を保存しました（{count} 行）。",
    popupReadError: "ファイルの読み込み中にエラーが発生しました。",
    popupTooLarge: "ファイルが大きすぎます（最大1MB）。",
    popupTooManyLines:
      "行が多すぎます（最大5000行）。最初の5000行のみ保存されました。",
    popupStorageFull:
      "ストレージがいっぱいです。先に古い字幕を削除してください（設定）。",
    langLabel: "言語",

    // Options
    optionsTitle: "設定 — Video Subtitle Language Helper",
    sectionAi: "AI設定",
    helpApiKey:
      "暗号化され、このコンピューターにのみ保存されます（chrome.storage.local）。同期されず、Webページに送信されることもありません。説明をリクエストしたときだけ、選択したAIプロバイダーに送信されます。",
    labelModel: "AIモデル",
    helpModel:
      "選択したプロバイダーで有効なモデルを指定してください。リストは一般的なモデルの候補です。任意のモデル名を入力できます。",
    labelNative: "説明の言語（母語）",
    helpNative: "AIはこの言語で説明を書きます。",
    labelLearning: "学習中の言語",
    helpLearning: "学習している字幕の言語。",
    labelLevel: "あなたのレベル（CEFR）",
    helpLevel: "レベルに合わせて説明を少し調整します。",
    saveBtn: "設定を保存",
    savedStatus: "設定を保存しました。",
    saveErrorQuota:
      "ストレージがいっぱいです。先に古い字幕を削除してみてください。",
    unsavedChanges: "● 未保存の変更",
    sectionPrompt: "AIプロンプト",
    helpPrompt:
      "AIの説明に使うプロンプトを編集できます。次のプレースホルダーは自動的にあなたの設定と選択したテキストに置き換えられます: {nativeLanguage}、{learningLanguage}、{level}、{selectedText}、{targetWord}、{contextBefore}、{contextAfter}。空にすると、選択した言語のデフォルトのプロンプトが使われます。",
    restorePromptBtn: "デフォルトのプロンプトに戻す",
    promptRestored:
      "デフォルトのプロンプトに戻しました。適用するには設定を保存してください。",
    sectionSubs: "保存済みのローカル字幕",
    helpSubs:
      "字幕はポップアップ（ツールバーの拡張機能アイコン）から追加されます。ここではローカル字幕のある動画を確認し、削除できます。",
    subsLoading: "読み込み中…",
    subsEmpty:
      "保存されたローカル字幕はまだありません。動画を開いた状態でポップアップから追加してください。",
    subsSummary: "字幕のある動画: {n} 本。字幕の総行数: {m}。",
    colVideo: "動画キー",
    colLines: "行数",
    colType: "種類",
    colUpdated: "最終更新",
    deleteBtnTitle: "これらの字幕を削除",
    deleteOneConfirm: "{key} の字幕を削除しますか？",
    deletedStatus: "字幕を削除しました。",
    dangerTitle: "危険ゾーン",
    dangerHelp:
      "すべての動画の保存済み字幕をすべて削除します。APIキーや設定には影響しません。",
    clearAllBtn: "保存済みの字幕をすべて削除",
    clearAllConfirm:
      "よろしいですか？ すべての動画の字幕履歴が削除されます。この操作は元に戻せません。",
    clearedStatus: "動画履歴を消去しました。",
    unknownType: "不明",

    // Panel (content script)
    panelTitle: "AI説明",
    ankiBtn: "Anki",
    ankiBtnTitle: "AnkiのMeaningフィールドに追加",
    copyBtn: "コピー",
    sectionPhrase: "文",
    sectionWord: "単語",
    sectionExplanation: "説明",
    copiedToast: "コピーしました",
    ankiAddedToast: "Ankiに追加しました！",
    ankiErrorToast: "エラー: {msg}",
    menuExplain: "ノート用に説明",

    // Background
    ankiNoNote: "先にAnkiでレビューアーを開くか、ノートを選択してください",
    ankiTimeout: "タイムアウトしました。Ankiが応答しません。",
    errorPrefix: "エラー: ",

    // Capture / selection
    noSelectionToast:
      "先にテキストを選択するか、単語を右クリックしてください。",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Ankiフィールド",
    helpAnkiField:
      "AIの説明が追加されるフィールドです。ノートにこのフィールドが必要です。デフォルト: Meaning。",
    helpAnkiUsage:
      "説明パネルのAnkiボタンを使う前に: Ankiのレビューアーでカードを開くか、ブラウザーでノートを選択してください。AnkiConnectがインストールされている必要があります。",
    testAnkiBtn: "Anki接続をテスト",
    ankiTestOk: "接続しました。検出したカード/ノート: {id}。",
    ankiTestNoNote:
      "Ankiは動作していますが、開いているカードがありません。レビューアーでカードを開くか、ブラウザーでノートを選択してください。",
    ankiTestFail:
      "Anki（127.0.0.1:8765）に接続できません。Ankiを開き、AnkiConnectがインストールされていますか？",
    ankiFieldMissing: "検出したノートにフィールド「{field}」がありません。",

    // Providers
    labelProvider: "AIプロバイダー",
    helpProvider:
      "使用するAIサービスを選択します。プロバイダーごとにAPIキーとモデルが異なります。",

    keyRemoved: "保存済みキーを削除しました。",
    removeKeyBtn: "保存済みキーを削除",
    legacyKeyNotice:
      "同期ストレージに以前のバージョンの暗号化されていないキーが見つかりました。下に読み込みました — 保存するとローカルで暗号化され、クラウドから削除されます。",

    // Provider keys & status
    labelApiKeyProvider: "APIキー — {provider}",
    providerKeySaved:
      "{provider} のキーが保存されています（暗号化済み、ローカルのみ）。",
    providerKeyMissing: "{provider} のAPIキーはまだありません。",
    providerKeyExistsHint:
      "このプロバイダーにはキーがすでに保存されています。新しいキーを入力すると置き換わります。",
    noProviderApiKey:
      "{provider} のAPIキーが設定されていません。設定ページで追加してください。",
    removeKeyConfirmProvider:
      "{provider} 用に保存されたAPIキーを削除しますか？ 後で再度入力する必要があります。",
    testKeyBtn: "キーをテスト",
    testKeyOk: "キーは有効です — モデル {model} が応答しました。",
    testKeyFail: "キーのテストに失敗しました: {msg}",
    testKeyRunning: "テスト中…",
    legacyVaultNotice:
      "以前のバージョンのキーは移行できませんでした（パスフレーズで保護されていました）。削除されたため、キーを再度入力してください。",
  },

  ko: {
    // Popup
    popupTitle: "현재 동영상의 자막",
    popupDetecting: "현재 동영상 감지 중…",
    popupNoVideo:
      "지원되는 동영상이 감지되지 않았습니다. YouTube 또는 Bilibili 동영상을 열고 다시 시도하세요.",
    popupVideoDetected: "동영상 감지됨: {key}",
    captionAuto: "자동 감지 · 저장 안 함",
    captionVisible: "화면 자막 · 저장 안 함",
    captionLocal: "저장한 파일",
    captionLogin: "자막을 보려면 Bilibili에 로그인하세요.",
    captionNone: "자막이 없습니다. 자막을 켜거나 파일을 가져오세요.",
    captionReload: "자막을 감지하려면 동영상 탭을 새로고침하세요.",
    popupDropTitle: "여기에 자막 파일을 놓으세요",
    popupDropHint: "(SRT, VTT, TXT 또는 JSON)",
    popupPickButton: "파일 선택…",
    popupOptions: "설정",
    popupNoVideoKey: "유효한 동영상이 감지되지 않았습니다.",
    popupNoLines: "자막 줄을 추출할 수 없습니다.",
    popupSaved: "{key}의 자막을 저장했습니다({count}줄).",
    popupReadError: "파일을 읽는 중 오류가 발생했습니다.",
    popupTooLarge: "파일이 너무 큽니다(최대 1MB).",
    popupTooManyLines:
      "줄이 너무 많습니다(최대 5000줄). 처음 5000줄만 유지되었습니다.",
    popupStorageFull:
      "저장 공간이 가득 찼습니다. 먼저 오래된 자막을 삭제하세요(설정).",
    langLabel: "언어",

    // Options
    optionsTitle: "설정 — Video Subtitle Language Helper",
    sectionAi: "AI 설정",
    helpApiKey:
      "암호화되어 이 컴퓨터에만 저장됩니다(chrome.storage.local). 동기화되지 않으며 웹페이지로 전송되지 않습니다. 설명을 요청할 때만 선택한 AI 제공업체로 전송됩니다.",
    labelModel: "AI 모델",
    helpModel:
      "선택한 제공업체에서 유효한 모델이어야 합니다. 목록은 일반적인 모델을 제안합니다. 아무 모델 이름이나 입력할 수 있습니다.",
    labelNative: "설명 언어(모국어)",
    helpNative: "AI는 이 언어로 설명을 작성합니다.",
    labelLearning: "학습 중인 언어",
    helpLearning: "공부 중인 자막의 언어입니다.",
    labelLevel: "내 레벨(CEFR)",
    helpLevel: "레벨에 맞게 설명을 약간 조정합니다.",
    saveBtn: "설정 저장",
    savedStatus: "설정이 저장되었습니다.",
    saveErrorQuota:
      "저장 공간이 가득 찼습니다. 먼저 오래된 자막을 삭제해 보세요.",
    unsavedChanges: "● 저장되지 않은 변경 사항",
    sectionPrompt: "AI 프롬프트",
    helpPrompt:
      "AI 설명에 사용되는 프롬프트를 편집할 수 있습니다. 다음 자리 표시자는 자동으로 설정과 선택한 텍스트로 대체됩니다: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. 비워 두면 선택한 언어의 기본 프롬프트가 사용됩니다.",
    restorePromptBtn: "기본 프롬프트 복원",
    promptRestored:
      "기본 프롬프트가 복원되었습니다. 적용하려면 설정을 저장하세요.",
    sectionSubs: "저장된 로컬 자막",
    helpSubs:
      "자막은 팝업(도구 모음의 확장 프로그램 아이콘)에서 추가됩니다. 여기에서 로컬 자막이 있는 각 동영상을 확인하고 삭제할 수 있습니다.",
    subsLoading: "불러오는 중…",
    subsEmpty:
      "아직 저장된 로컬 자막이 없습니다. 동영상에서 팝업으로 추가하세요.",
    subsSummary: "자막이 있는 동영상: {n}개. 총 자막 줄 수: {m}.",
    colVideo: "동영상 키",
    colLines: "줄 수",
    colType: "유형",
    colUpdated: "마지막 업데이트",
    deleteBtnTitle: "이 자막 삭제",
    deleteOneConfirm: "{key}의 자막을 삭제할까요?",
    deletedStatus: "자막이 삭제되었습니다.",
    dangerTitle: "위험 구역",
    dangerHelp:
      "모든 동영상의 저장된 자막을 모두 삭제합니다. API 키나 설정에는 영향을 주지 않습니다.",
    clearAllBtn: "저장된 모든 자막 삭제",
    clearAllConfirm:
      "확실합니까? 모든 동영상의 자막 기록이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.",
    clearedStatus: "동영상 기록이 삭제되었습니다.",
    unknownType: "알 수 없음",

    // Panel (content script)
    panelTitle: "AI 설명",
    ankiBtn: "Anki",
    ankiBtnTitle: "Anki의 Meaning 필드에 추가",
    copyBtn: "복사",
    sectionPhrase: "문장",
    sectionWord: "단어",
    sectionExplanation: "설명",
    copiedToast: "복사됨",
    ankiAddedToast: "Anki에 추가됨!",
    ankiErrorToast: "오류: {msg}",
    menuExplain: "내 노트용으로 설명",

    // Background
    ankiNoNote: "먼저 Anki에서 리뷰어를 열거나 노트를 선택하세요",
    ankiTimeout: "시간 초과. Anki가 응답하지 않습니다.",
    errorPrefix: "오류: ",

    // Capture / selection
    noSelectionToast:
      "먼저 텍스트를 선택하거나 단어를 마우스 오른쪽 버튼으로 클릭하세요.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Anki 필드",
    helpAnkiField:
      "AI 설명이 추가되는 필드입니다. 노트에 이 필드가 있어야 합니다. 기본값: Meaning.",
    helpAnkiUsage:
      "설명 패널의 Anki 버튼을 사용하기 전에: Anki 리뷰어에서 카드를 열거나 브라우저에서 노트를 선택하세요. AnkiConnect가 설치되어 있어야 합니다.",
    testAnkiBtn: "Anki 연결 테스트",
    ankiTestOk: "연결됨. 감지된 카드/노트: {id}.",
    ankiTestNoNote:
      "Anki가 실행 중이지만 열린 카드가 없습니다. 리뷰어에서 카드를 열거나 브라우저에서 노트를 선택하세요.",
    ankiTestFail:
      "Anki(127.0.0.1:8765)에 연결할 수 없습니다. AnkiConnect가 설치된 Anki가 열려 있나요?",
    ankiFieldMissing: '감지된 노트에서 필드 "{field}"을(를) 찾을 수 없습니다.',

    // Providers
    labelProvider: "AI 제공업체",
    helpProvider:
      "사용할 AI 서비스입니다. 제공업체마다 API 키와 모델이 다릅니다.",

    keyRemoved: "저장된 키가 제거되었습니다.",
    removeKeyBtn: "저장된 키 제거",
    legacyKeyNotice:
      "동기화 저장소에서 이전 버전의 암호화되지 않은 키를 찾았습니다. 아래에 불러왔습니다 — 저장하면 로컬에서 암호화되고 클라우드에서 제거됩니다.",

    // Provider keys & status
    labelApiKeyProvider: "API 키 — {provider}",
    providerKeySaved:
      "{provider}용 키가 저장되어 있습니다(암호화됨, 로컬 전용).",
    providerKeyMissing: "{provider}용 API 키가 아직 없습니다.",
    providerKeyExistsHint:
      "이 제공업체에는 이미 키가 저장되어 있습니다. 새 키를 입력하면 교체됩니다.",
    noProviderApiKey:
      "{provider}용 API 키가 설정되지 않았습니다. 설정 페이지에서 추가하세요.",
    removeKeyConfirmProvider:
      "{provider}용으로 저장된 API 키를 삭제할까요? 나중에 다시 입력해야 합니다.",
    testKeyBtn: "키 테스트",
    testKeyOk: "키가 유효합니다 — 모델 {model}이(가) 응답했습니다.",
    testKeyFail: "키 테스트 실패: {msg}",
    testKeyRunning: "테스트 중…",
    legacyVaultNotice:
      "이전 버전의 키는 마이그레이션할 수 없었습니다(비밀번호로 보호되어 있음). 삭제되었으므로 키를 다시 입력하세요.",
  },

  ru: {
    // Popup
    popupTitle: "Субтитры текущего видео",
    popupDetecting: "Определение текущего видео…",
    popupNoVideo:
      "Поддерживаемое видео не найдено. Откройте видео на YouTube или Bilibili и попробуйте снова.",
    popupVideoDetected: "Видео обнаружено: {key}",
    captionAuto: "Автоматически · временно",
    captionVisible: "На экране · временно",
    captionLocal: "Сохранённый файл",
    captionLogin: "Войдите в Bilibili для доступа к субтитрам.",
    captionNone: "Субтитры не найдены. Включите их или загрузите файл.",
    captionReload: "Обновите вкладку с видео для поиска субтитров.",
    popupDropTitle: "Перетащите файл субтитров сюда",
    popupDropHint: "(SRT, VTT, TXT или JSON)",
    popupPickButton: "Выбрать файл…",
    popupOptions: "Настройки",
    popupNoVideoKey: "Действительное видео не обнаружено.",
    popupNoLines: "Не удалось извлечь строки субтитров.",
    popupSaved: "Субтитры сохранены ({count} строк) для {key}.",
    popupReadError: "Ошибка при чтении файла.",
    popupTooLarge: "Файл слишком большой (макс. 1 МБ).",
    popupTooManyLines:
      "Слишком много строк (макс. 5000). Сохранены только первые 5000.",
    popupStorageFull:
      "Хранилище заполнено. Сначала удалите старые субтитры (Настройки).",
    langLabel: "Язык",

    // Options
    optionsTitle: "Настройки — Video Subtitle Language Helper",
    sectionAi: "Настройки ИИ",
    helpApiKey:
      "Шифруется и хранится только на этом компьютере (chrome.storage.local). Никогда не синхронизируется и не отправляется на веб-страницы — отправляется только выбранному ИИ-провайдеру, когда вы запрашиваете объяснение.",
    labelModel: "Модель ИИ",
    helpModel:
      "Должна быть действительной моделью выбранного провайдера. Список предлагает распространённые модели; можно ввести любое название модели.",
    labelNative: "Язык объяснений (родной)",
    helpNative: "ИИ пишет объяснения на этом языке.",
    labelLearning: "Изучаемый язык",
    helpLearning: "Язык субтитров, которые вы изучаете.",
    labelLevel: "Ваш уровень (CEFR)",
    helpLevel: "Слегка адаптирует объяснение под ваш уровень.",
    saveBtn: "Сохранить настройки",
    savedStatus: "Настройки сохранены.",
    saveErrorQuota:
      "Хранилище заполнено. Попробуйте сначала удалить старые субтитры.",
    unsavedChanges: "● Несохранённые изменения",
    sectionPrompt: "Промпт ИИ",
    helpPrompt:
      "Вы можете редактировать промпт для объяснений ИИ. Эти заполнители автоматически заменяются вашими настройками и выделенным текстом: {nativeLanguage}, {learningLanguage}, {level}, {selectedText}, {targetWord}, {contextBefore}, {contextAfter}. Оставьте пустым, чтобы использовать промпт по умолчанию для выбранного языка.",
    restorePromptBtn: "Восстановить промпт по умолчанию",
    promptRestored:
      "Промпт по умолчанию восстановлен. Сохраните настройки, чтобы применить его.",
    sectionSubs: "Сохранённые локальные субтитры",
    helpSubs:
      "Субтитры добавляются из всплывающего окна (иконка расширения на панели инструментов). Здесь вы видите каждое видео с локальными субтитрами и можете их удалить.",
    subsLoading: "Загрузка…",
    subsEmpty:
      "Локальные субтитры ещё не сохранены. Добавьте их из всплывающего окна, находясь на видео.",
    subsSummary: "Видео с субтитрами: {n}. Всего строк субтитров: {m}.",
    colVideo: "Ключ видео",
    colLines: "Строки",
    colType: "Тип",
    colUpdated: "Последнее обновление",
    deleteBtnTitle: "Удалить эти субтитры",
    deleteOneConfirm: "Удалить субтитры для {key}?",
    deletedStatus: "Субтитры удалены.",
    dangerTitle: "Опасная зона",
    dangerHelp:
      "Удаляет ВСЕ сохранённые субтитры всех видео. Не влияет на ключ API и настройки.",
    clearAllBtn: "Удалить все сохранённые субтитры",
    clearAllConfirm:
      "Вы уверены? Это удалит историю субтитров ВСЕХ видео. Действие нельзя отменить.",
    clearedStatus: "История видео очищена.",
    unknownType: "неизвестно",

    // Panel (content script)
    panelTitle: "Объяснение ИИ",
    ankiBtn: "Anki",
    ankiBtnTitle: "Добавить в поле Meaning в Anki",
    copyBtn: "Копировать",
    sectionPhrase: "Фраза",
    sectionWord: "Слово",
    sectionExplanation: "Объяснение",
    copiedToast: "Скопировано",
    ankiAddedToast: "Добавлено в Anki!",
    ankiErrorToast: "Ошибка: {msg}",
    menuExplain: "Объяснить для моих заметок",

    // Background
    ankiNoNote: "Сначала откройте ревьюер или выберите заметку в Anki",
    ankiTimeout: "Тайм-аут. Anki не отвечает.",
    errorPrefix: "Ошибка: ",

    // Capture / selection
    noSelectionToast:
      "Сначала выделите текст или нажмите правой кнопкой мыши на слово.",

    // Anki section (options)
    sectionAnki: "Anki",
    labelAnkiField: "Поле Anki",
    helpAnkiField:
      "Поле, в которое добавляется объяснение ИИ. В заметке должно быть это поле. По умолчанию: Meaning.",
    helpAnkiUsage:
      "Перед использованием кнопки Anki на панели: откройте карточку в ревьюере Anki или выберите заметку в браузере. AnkiConnect должен быть установлен.",
    testAnkiBtn: "Проверить подключение к Anki",
    ankiTestOk: "Подключено. Обнаружена карточка/заметка: {id}.",
    ankiTestNoNote:
      "Anki работает, но нет открытой карточки. Откройте карточку в ревьюере или выберите заметку в браузере.",
    ankiTestFail:
      "Не удаётся подключиться к Anki (127.0.0.1:8765). Открыт ли Anki с установленным AnkiConnect?",
    ankiFieldMissing: 'Поле "{field}" не найдено в обнаруженной заметке.',

    // Providers
    labelProvider: "ИИ-провайдер",
    helpProvider:
      "Какой ИИ-сервис использовать. У каждого провайдера свои ключ API и модели.",

    keyRemoved: "Сохранённый ключ удалён.",
    removeKeyBtn: "Удалить сохранённый ключ",
    legacyKeyNotice:
      "В синхронизированном хранилище найден незашифрованный ключ из предыдущей версии. Он загружен ниже — сохраните, чтобы зашифровать его локально и удалить из облака.",

    // Provider keys & status
    labelApiKeyProvider: "Ключ API — {provider}",
    providerKeySaved:
      "Ключ сохранён для {provider} (зашифрован, только локально).",
    providerKeyMissing: "Ключа API для {provider} пока нет.",
    providerKeyExistsHint:
      "Для этого провайдера уже сохранён ключ. Введите новый, чтобы заменить его.",
    noProviderApiKey:
      "Ключ API для {provider} не настроен. Добавьте его в настройках.",
    removeKeyConfirmProvider:
      "Удалить сохранённый ключ API для {provider}? Позже его придётся ввести заново.",
    testKeyBtn: "Проверить ключ",
    testKeyOk: "Ключ действителен — модель {model} ответила.",
    testKeyFail: "Ошибка проверки ключа: {msg}",
    testKeyRunning: "Проверка…",
    legacyVaultNotice:
      "Ключ из предыдущей версии не удалось перенести (он был защищён парольной фразой). Он удалён — введите ключ заново.",
  },
};

// Languages available in the "explanation language" and "learning language" selects.
// `en`/`es` fields are the display names in each UI language.
var LANGUAGE_OPTIONS = [
  { code: "en-US", en: "English (US)", es: "Inglés (EE. UU.)" },
  { code: "en-GB", en: "English (UK)", es: "Inglés (Reino Unido)" },
  { code: "es-ES", en: "Spanish", es: "Español" },
  { code: "fr-FR", en: "French", es: "Francés" },
  { code: "de-DE", en: "German", es: "Alemán" },
  { code: "it-IT", en: "Italian", es: "Italiano" },
  { code: "pt-PT", en: "Portuguese (Portugal)", es: "Portugués (Portugal)" },
  { code: "pt-BR", en: "Portuguese (Brazil)", es: "Portugués (Brasil)" },
  { code: "nl-NL", en: "Dutch", es: "Neerlandés" },
  { code: "ru-RU", en: "Russian", es: "Ruso" },
  { code: "ja-JP", en: "Japanese", es: "Japonés" },
  { code: "ko-KR", en: "Korean", es: "Coreano" },
  { code: "zh-CN", en: "Chinese (Simplified)", es: "Chino (simplificado)" },
  { code: "zh-TW", en: "Chinese (Traditional)", es: "Chino (tradicional)" },
  { code: "ar-SA", en: "Arabic", es: "Árabe" },
  { code: "tr-TR", en: "Turkish", es: "Turco" },
  { code: "pl-PL", en: "Polish", es: "Polaco" },
  { code: "sv-SE", en: "Swedish", es: "Sueco" },
  { code: "da-DK", en: "Danish", es: "Danés" },
  { code: "no-NO", en: "Norwegian", es: "Noruego" },
  { code: "fi-FI", en: "Finnish", es: "Finlandés" },
  { code: "cs-CZ", en: "Czech", es: "Checo" },
  { code: "el-GR", en: "Greek", es: "Griego" },
  { code: "he-IL", en: "Hebrew", es: "Hebreo" },
  { code: "hi-IN", en: "Hindi", es: "Hindi" },
  { code: "id-ID", en: "Indonesian", es: "Indonesio" },
  { code: "th-TH", en: "Thai", es: "Tailandés" },
  { code: "vi-VN", en: "Vietnamese", es: "Vietnamita" },
  { code: "ro-RO", en: "Romanian", es: "Rumano" },
  { code: "hu-HU", en: "Hungarian", es: "Húngaro" },
  { code: "uk-UA", en: "Ukrainian", es: "Ucraniano" },
  { code: "sk-SK", en: "Slovak", es: "Eslovaco" },
  { code: "bg-BG", en: "Bulgarian", es: "Búlgaro" },
  { code: "hr-HR", en: "Croatian", es: "Croata" },
  { code: "sr-RS", en: "Serbian", es: "Serbio" },
  { code: "lt-LT", en: "Lithuanian", es: "Lituano" },
  { code: "lv-LV", en: "Latvian", es: "Letón" },
  { code: "et-EE", en: "Estonian", es: "Estonio" },
  { code: "ca-ES", en: "Catalan", es: "Catalán" },
  { code: "eu-ES", en: "Basque", es: "Euskera" },
  { code: "gl-ES", en: "Galician", es: "Gallego" },
  { code: "fa-IR", en: "Persian", es: "Persa" },
  { code: "ur-PK", en: "Urdu", es: "Urdu" },
  { code: "ms-MY", en: "Malay", es: "Malayo" },
  { code: "ta-IN", en: "Tamil", es: "Tamil" },
  { code: "bn-BD", en: "Bengali", es: "Bengalí" },
  { code: "sw-KE", en: "Swahili", es: "Suajili" },
  { code: "af-ZA", en: "Afrikaans", es: "Afrikáans" },
];

// Languages available in the UI language selector (popup + options).
// `label` is the native name of the language, shown as-is.
var UI_LANGUAGE_OPTIONS = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "zh-CN", label: "中文（简体）" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "pt-BR", label: "Português (Brasil)" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "ru", label: "Русский" },
];

// Translate a key for the given UI language (falls back to English, then to the key itself).
function t(key, lang) {
  const l = String(lang || "en").toLowerCase();
  const dict = I18N[l] || I18N.en;
  if (dict && dict[key] !== undefined) return dict[key];
  if (I18N.en[key] !== undefined) return I18N.en[key];
  return key;
}

// Replace {placeholders} in a translated string: formatMessage(t("popupSaved", lang), { count: 5, key: "yt:xxx" })
function formatMessage(str, vars) {
  return String(str || "").replace(/\{(\w+)\}/g, (m, k) =>
    vars && vars[k] !== undefined ? vars[k] : m,
  );
}

// Apply the current UI language to every element marked with data-i18n / data-i18n-title inside a root.
function applyLanguage(root, lang) {
  const l = lang || "en";
  const nodes = (root || document).querySelectorAll("[data-i18n]");
  nodes.forEach((el) => {
    el.textContent = t(el.dataset.i18n, l);
  });
  const titled = (root || document).querySelectorAll("[data-i18n-title]");
  titled.forEach((el) => {
    el.title = t(el.dataset.i18nTitle, l);
  });
}

// Populate a <select> with the language list. Preserves the current selection.
function populateLanguageSelect(selectEl, lang, selectedCode) {
  if (!selectEl) return;
  selectEl.innerHTML = "";
  LANGUAGE_OPTIONS.forEach((opt) => {
    const option = document.createElement("option");
    option.value = opt.code;
    option.textContent = opt[lang] || opt.en;
    selectEl.appendChild(option);
  });
  if (selectedCode) selectEl.value = selectedCode;
}

// Populate the UI language <select> (popup/options) with the 10 available UI languages.
function populateUiLanguageSelect(selectEl, selectedCode) {
  if (!selectEl) return;
  selectEl.innerHTML = "";
  UI_LANGUAGE_OPTIONS.forEach((opt) => {
    const option = document.createElement("option");
    option.value = opt.code;
    option.textContent = opt.label;
    selectEl.appendChild(option);
  });
  if (selectedCode) selectEl.value = selectedCode;
}
