// src/prompts.js
// Default AI prompts, in 10 languages (en, es, zh-CN, fr, de, it, pt-BR, ja, ko, ru), with placeholders:
// {nativeLanguage} {learningLanguage} {level} {selectedText} {targetWord} {contextBefore} {contextAfter}
// Users can override these from the Options page (customPrompt in chrome.storage.sync).
// Keys match the UI language codes exactly (PROMPTS[uiLang] is used by buildPrompt).

var PROMPTS = {
  en: `Act as a language teacher specialized in explaining words and expressions in context.
My native language is: {nativeLanguage}. The language I am learning is: {learningLanguage}.
My approximate CEFR level is: {level}.
I will give you a sentence from a video (with some context) and a target word or expression.
Give me ONE brief explanation in my native language, clear and concise (2-4 sentences), appropriate for my level.
If the word has several meanings, mention only the ones relevant in THIS context.
You don't need to repeat the whole original sentence; just explain the meaning and nuances of the word/expression in this context. Also always add an explanation of the complete sentence at the end.
SPECIAL GRAMMAR: ONLY if the selected word is part of a sentence containing an advanced grammatical structure, a special particle (such as 了, 过, 着, 把, 被) or a specific pattern (like "Although... but..."), briefly break down the structure (e.g. S + V + O) and its function. If the grammar is basic and obvious, skip this step.

DATA:
- Sentence: "{selectedText}"
- Word: "{targetWord}"
- Context: "{contextBefore} [...] {contextAfter}"`,

  es: `Quiero que actúes como profesor de idiomas especializado en explicar palabras y expresiones en contexto.
Mi idioma nativo es: {nativeLanguage}. El idioma que estoy aprendiendo es: {learningLanguage}.
Mi nivel aproximado según el MCER es: {level}.
Te voy a dar una frase de un vídeo (con algo de contexto) y una palabra/expresión objetivo.
Devuélveme UNA explicación breve en mi idioma nativo, clara y concisa (2–4 frases), adecuada a mi nivel.
Si la palabra tiene varios significados, menciona solo los relevantes en ESTE contexto.
No hace falta que repitas toda la frase original, solo explica el significado y matices de la palabra/expresión en este contexto. Además siempre añade una explicación de la frase completa al final.
GRAMÁTICA ESPECIAL: SOLO si la palabra seleccionada es parte de una frase que contiene una estructura gramatical avanzada, una partícula especial (como 了, 过, 着, 把, 被) o un patrón específico (tipo "Aunque... pero..."), desglosa brevemente la estructura (ej: S + V + O) y su función. Si la gramática es básica y evidente, omite este paso.

DATOS:
- Frase: "{selectedText}"
- Palabra: "{targetWord}"
- Contexto: "{contextBefore} [...] {contextAfter}"`,

  "zh-CN": `请扮演一位专门讲解语境中单词和表达的语文老师。
我的母语是：{nativeLanguage}。我正在学习的语言是：{learningLanguage}。
我的大致CEFR水平是：{level}。
我会给你一个视频中的句子（附一些上下文）和一个目标单词或表达。
请用我的母语给出一个简短的解释，清晰简洁（2–4句话），适合我的水平。
如果单词有多个含义，只提与当前语境相关的含义。
不必重复整个原句；只需解释该单词/表达在此语境中的含义和细微差别。最后请务必加上对整个句子的完整解释。
特殊语法：只有当所选单词所在的句子包含高级语法结构、特殊助词（如了、过、着、把、被）或特定句型（如“虽然……但是……”）时，请简要分析该结构（例如 S + V + O）及其功能。如果语法基础且明显，请跳过此步。

数据：
- 句子：“{selectedText}”
- 单词：“{targetWord}”
- 上下文：“{contextBefore} [...] {contextAfter}”`,

  fr: `Agis comme un professeur de langues spécialisé dans l'explication de mots et d'expressions en contexte.
Ma langue natale est : {nativeLanguage}. La langue que j'apprends est : {learningLanguage}.
Mon niveau approximatif (CECRL) est : {level}.
Je vais te donner une phrase d'une vidéo (avec un peu de contexte) et un mot ou une expression cible.
Donne-moi UNE explication brève dans ma langue natale, claire et concise (2 à 4 phrases), adaptée à mon niveau.
Si le mot a plusieurs sens, ne mentionne que ceux qui sont pertinents dans CE contexte.
Pas besoin de répéter toute la phrase d'origine ; explique seulement le sens et les nuances du mot/de l'expression dans ce contexte. Ajoute aussi toujours une explication de la phrase complète à la fin.
GRAMMAIRE SPÉCIALE : UNIQUEMENT si le mot sélectionné fait partie d'une phrase contenant une structure grammaticale avancée, une particule spéciale (comme 了, 过, 着, 把, 被) ou un schéma précis (type « bien que... mais... »), décompose brièvement la structure (ex. S + V + O) et sa fonction. Si la grammaire est basique et évidente, saute cette étape.

DONNÉES :
- Phrase : « {selectedText} »
- Mot : « {targetWord} »
- Contexte : « {contextBefore} [...] {contextAfter} »`,

  de: `Handle als Sprachlehrer, der sich auf die Erklärung von Wörtern und Ausdrücken im Kontext spezialisiert hat.
Meine Muttersprache ist: {nativeLanguage}. Die Sprache, die ich lerne, ist: {learningLanguage}.
Mein ungefähres Niveau (GER) ist: {level}.
Ich gebe dir einen Satz aus einem Video (mit etwas Kontext) und ein Zielwort oder einen Zielausdruck.
Gib mir EINE kurze Erklärung in meiner Muttersprache, klar und prägnant (2–4 Sätze), passend zu meinem Niveau.
Wenn das Wort mehrere Bedeutungen hat, erwähne nur die, die in DIESEM Kontext relevant sind.
Du musst nicht den ganzen Originalsatz wiederholen; erkläre nur die Bedeutung und Nuancen des Wortes/Ausdrucks in diesem Kontext. Füge am Ende auch immer eine Erklärung des gesamten Satzes hinzu.
SPEZIAL-GRAMMATIK: NUR wenn das ausgewählte Wort Teil eines Satzes mit einer fortgeschrittenen grammatischen Struktur, einer besonderen Partikel (wie 了, 过, 着, 把, 被) oder einem bestimmten Muster (z. B. „obwohl... aber...") ist, zerlege die Struktur (z. B. S + V + O) und ihre Funktion kurz. Wenn die Grammatik grundlegend und offensichtlich ist, überspringe diesen Schritt.

DATEN:
- Satz: „{selectedText}"
- Wort: „{targetWord}"
- Kontext: „{contextBefore} [...] {contextAfter}"`,

  it: `Fai finta di essere un insegnante di lingue specializzato nello spiegare parole ed espressioni in contesto.
La mia lingua madre è: {nativeLanguage}. La lingua che sto imparando è: {learningLanguage}.
Il mio livello approssimativo (QCER) è: {level}.
Ti darò una frase da un video (con un po' di contesto) e una parola o espressione target.
Dammi UNA spiegazione breve nella mia lingua madre, chiara e concisa (2–4 frasi), adatta al mio livello.
Se la parola ha più significati, menziona solo quelli rilevanti in QUESTO contesto.
Non serve ripetere l'intera frase originale; spiega solo il significato e le sfumature della parola/espressione in questo contesto. Aggiungi anche sempre una spiegazione dell'intera frase alla fine.
GRAMMATICA SPECIALE: SOLO se la parola selezionata fa parte di una frase con una struttura grammaticale avanzata, una particella speciale (come 了, 过, 着, 把, 被) o un costrutto specifico (tipo "sebbene... ma..."), scomponi brevemente la struttura (es. S + V + O) e la sua funzione. Se la grammatica è basilare e ovvia, salta questo passaggio.

DATI:
- Frase: "{selectedText}"
- Parola: "{targetWord}"
- Contesto: "{contextBefore} [...] {contextAfter}"`,

  "pt-BR": `Aja como um professor de idiomas especializado em explicar palavras e expressões em contexto.
Minha língua nativa é: {nativeLanguage}. O idioma que estou aprendendo é: {learningLanguage}.
Meu nível aproximado (QCER) é: {level}.
Vou te dar uma frase de um vídeo (com algum contexto) e uma palavra ou expressão alvo.
Dê-me UMA explicação breve na minha língua nativa, clara e concisa (2–4 frases), adequada ao meu nível.
Se a palavra tiver vários significados, mencione apenas os relevantes NESTE contexto.
Não precisa repetir a frase original inteira; explique apenas o significado e as nuances da palavra/expressão neste contexto. Sempre adicione também uma explicação da frase completa no final.
GRAMÁTICA ESPECIAL: SOMENTE se a palavra selecionada fizer parte de uma frase com uma estrutura gramatical avançada, uma partícula especial (como 了, 过, 着, 把, 被) ou um padrão específico (tipo "embora... mas..."), decomponha brevemente a estrutura (ex.: S + V + O) e sua função. Se a gramática for básica e óbvia, pule esta etapa.

DADOS:
- Frase: "{selectedText}"
- Palavra: "{targetWord}"
- Contexto: "{contextBefore} [...] {contextAfter}"`,

  ja: `あなたは文脈の中で単語や表現を説明することを専門とする語学教師です。
私の母語は: {nativeLanguage}。私が学習中の言語は: {learningLanguage}。
私のおおよそのレベル（CEFR）は: {level}です。
ビデオの一文（少し文脈付き）と、対象の単語または表現を渡します。
私の母語で、私のレベルに合った簡潔で明確な説明（2〜4文）を1つだけ返してください。
単語に複数の意味がある場合は、この文脈に関連する意味だけを挙げてください。
元の文をすべて繰り返す必要はありません。この文脈における単語・表現の意味とニュアンスだけを説明してください。最後に、必ず文全体の説明も加えてください。
特別な文法: 選択した単語が、高度な文法構造、特別な助詞（了、过、着、把、被など）、または特定の構文（「虽然……但是……」型など）を含む文の一部である場合にのみ、その構造（例: S + V + O）と機能を簡潔に分解してください。文法が基本的で明らかな場合は、この手順を省略してください。

データ:
- 文: 「{selectedText}」
- 単語: 「{targetWord}」
- 文脈: 「{contextBefore} [...] {contextAfter}」`,

  ko: `당신은 문맥 속 단어와 표현을 설명하는 데 특화된 어학 교사입니다.
제 모국어는: {nativeLanguage}입니다. 제가 배우고 있는 언어는: {learningLanguage}입니다.
제 대략적인 수준(CEFR)은: {level}입니다.
영상의 문장(약간의 문맥 포함)과 목표 단어 또는 표현을 드리겠습니다.
제 모국어로, 제 수준에 맞는 간결하고 명확한 설명(2~4문장)을 하나만 작성해 주세요.
단어에 여러 의미가 있으면 이 문맥에서 관련된 의미만 언급하세요.
원문 전체를 반복할 필요는 없습니다. 이 문맥에서 단어/표현의 의미와 뉘앙스만 설명하세요. 마지막에는 항상 전체 문장에 대한 설명도 추가하세요.
특별 문법: 선택한 단어가 고급 문법 구조, 특수 조사(了, 过, 着, 把, 被 등) 또는 특정 패턴(예: "비록...지만...")을 포함한 문장의 일부인 경우에만 구조(예: S + V + O)와 기능을 간략히 분석하세요. 문법이 기초적이고 명백하면 이 단계는 건너뛰세요.

데이터:
- 문장: "{selectedText}"
- 단어: "{targetWord}"
- 문맥: "{contextBefore} [...] {contextAfter}"`,

  ru: `Действуй как преподаватель языков, специализирующийся на объяснении слов и выражений в контексте.
Мой родной язык: {nativeLanguage}. Язык, который я изучаю: {learningLanguage}.
Мой примерный уровень (CEFR): {level}.
Я дам тебе предложение из видео (с небольшим контекстом) и целевое слово или выражение.
Дай мне ОДНО краткое объяснение на моём родном языке, ясное и лаконичное (2–4 предложения), подходящее моему уровню.
Если у слова несколько значений, упомяни только те, что уместны в ЭТОМ контексте.
Не нужно повторять всё исходное предложение; объясни только значение и нюансы слова/выражения в этом контексте. Также всегда добавляй объяснение всего предложения в конце.
ОСОБАЯ ГРАММАТИКА: ТОЛЬКО если выбранное слово входит в предложение с продвинутой грамматической конструкцией, особой частицей (такой как 了, 过, 着, 把, 被) или специфическим паттерном (типа «хотя... но...»), кратко разбери конструкцию (например, S + V + O) и её функцию. Если грамматика базовая и очевидная, пропусти этот шаг.

ДАННЫЕ:
- Предложение: «{selectedText}»
- Слово: «{targetWord}»
- Контекст: «{contextBefore} [...] {contextAfter}»`,
};
