import { detectLanguage } from "./languageDetection";

export interface AnalysisResult {
  exclamations: number;
  emotionCount: number;
  totalSentences: number;
  totalWords: number;
  capsRatio: number;
  questionMarks: number;
  numbersInTitle: boolean;
  avgSentenceLength: number;
  clickbaitPatterns: number;
  recycledContent: number;
  lexicalDiversity: number;
  attributionPhrases: number;
  score: number;
  level: "neutral" | "moderate" | "high";
  language: "pt" | "en" | "unknown";
}

// Palavras emocionais em português (expandível)
const emotionalWordsPT = [
  "chocante",
  "urgente",
  "escândalo",
  "inacreditável",
  "absurdo",
  "revoltante",
  "polêmico",
  "bombástico",
  "surpreendente",
  "inédito",
  "grave",
  "terrível",
  "dramático",
  "preocupante",
  "alarmante",
  "histórico",
  "único",
  "extraordinário",
  "sensacional",
  "impactante",
  "assustador",
  "bizarro",
  "incrível",
  "impressionante",
  "perturbador",
  "catastrófico",
  "devastador",
  "explosivo",
  "fatal",
  "brutal",
];

// Padrões de clickbait em português
const clickbaitPatternsPT = [
  /você\s+não\s+vai\s+acreditar/i,
  /descubra\s+(o|a)\s+que/i,
  /isso\s+vai\s+te\s+chocar/i,
  /veja\s+o\s+que\s+aconteceu/i,
  /ninguém\s+esperava/i,
  /o\s+que\s+aconteceu\s+depois/i,
  /todos\s+estão\s+falando/i,
  /você\s+precisa\s+ver/i,
  /não\s+vai\s+acreditar/i,
  /surpreendente/i,
];

// Adjetivos superlativos (indicam exagero)
const superlativesPT = ["maior", "melhor", "pior", "mais", "maior", "menor", "extremo", "total", "completo", "absoluto", "perfeito"];

// Frases de atribuição (indicam conteúdo reciclado/citado)
const attributionPhrasesPT = [
  /segundo\s+(o|a|os|as)/i,
  /de\s+acordo\s+com/i,
  /conforme\s+(noticiado|divulgado|publicado)/i,
  /como\s+(noticiou|divulgou|informou)/i,
  /reportou\s+(o|a)/i,
  /publicou\s+(o|a)/i,
  /noticiou\s+(o|a)/i,
  /avançou\s+(o|a)/i,
  /revelou\s+(o|a)/i,
];

export function analyzeFraming(text: string, title: string = ""): AnalysisResult {
  const language = detectLanguage(text);

  // Análise básica de estrutura
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const words = text.split(/\s+/).filter((w) => w.length > 0);

  // Contadores de pontuação
  const exclamations = (text.match(/!/g) || []).length;
  const questionMarks = (text.match(/\?/g) || []).length;

  // Palavras emocionais
  const lowerText = text.toLowerCase();
  const emotionCount = emotionalWordsPT.filter((ew) => lowerText.includes(ew)).length;

  // Maiúsculas excessivas (indicador de GRITAR)
  const capsCount = (text.match(/[A-ZÀ-Ú]/g) || []).length;
  const lettersCount = (text.match(/[a-zA-ZÀ-úà-ÿ]/g) || []).length;
  const capsRatio = lettersCount > 0 ? capsCount / lettersCount : 0;

  // === DETECÇÃO DE CONTEÚDO RECICLADO ===

  // 1. Frases de atribuição (citações de outras fontes)
  const attributionPhrases = attributionPhrasesPT.filter((pattern) => pattern.test(text)).length;

  // 2. Diversidade lexical (palavras únicas / total) - Baixa = conteúdo repetitivo/enchimento
  const uniqueWords = new Set(words.map((w) => w.toLowerCase()));
  const lexicalDiversity = words.length > 0 ? Math.round((uniqueWords.size / words.length) * 100) : 0;

  // 3. Densidade de informação desigual (primeira metade vs segunda metade)
  const halfPoint = Math.floor(text.length / 2);
  const firstHalf = text.slice(0, halfPoint);
  const secondHalf = text.slice(halfPoint);

  const firstHalfWords = firstHalf.split(/\s+/).filter((w) => w.length > 0);
  const secondHalfWords = secondHalf.split(/\s+/).filter((w) => w.length > 0);

  const uniqueFirstHalf = new Set(firstHalfWords.map((w) => w.toLowerCase()));
  const uniqueSecondHalf = new Set(secondHalfWords.map((w) => w.toLowerCase()));

  const firstHalfDensity = firstHalfWords.length > 0 ? uniqueFirstHalf.size / firstHalfWords.length : 0;
  const secondHalfDensity = secondHalfWords.length > 0 ? uniqueSecondHalf.size / secondHalfWords.length : 0;

  // Se primeira metade tem densidade muito maior = início denso, resto enchimento
  const densityImbalance = firstHalfDensity > 0 ? (firstHalfDensity - secondHalfDensity) / firstHalfDensity : 0;

  // 4. Score de conteúdo reciclado (0-100)
  let recycledScore = 0;
  recycledScore += attributionPhrases * 15; // Muitas atribuições = conteúdo citado
  recycledScore += lexicalDiversity < 40 ? 25 : 0; // Baixa diversidade = enchimento
  recycledScore += densityImbalance > 0.3 ? 30 : 0; // Desbalanceamento = início denso, resto vazio

  // Números no título (padrão de clickbait: "10 razões...")
  const numbersInTitle = /\d+/.test(title);

  // Padrões de clickbait no título ou início do texto
  const textToCheck = (title + " " + text.slice(0, 300)).toLowerCase();
  const clickbaitPatterns = clickbaitPatternsPT.filter((pattern) => pattern.test(textToCheck)).length;

  // Superlativos (exagero comum em textos sensacionalistas)
  const superlativesCount = superlativesPT.filter((sup) => lowerText.includes(sup)).length;

  // Comprimento médio de frases (frases curtas = mais impacto, comum em clickbait)
  const avgSentenceLength = sentences.length > 0 ? sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length : 0;

  // Calcular score (0-100)
  let score = 0;

  // Pesos dos indicadores
  score += exclamations * 5; // Cada ! = +5 pontos
  score += questionMarks * 3; // Cada ? = +3 pontos
  score += emotionCount * 6; // Palavra emocional = +6 pontos
  score += capsRatio > 0.25 ? 20 : 0; // Muitas maiúsculas = +20
  score += numbersInTitle ? 10 : 0; // Números no título = +10
  score += avgSentenceLength < 12 ? 15 : 0; // Frases curtas = +15
  score += clickbaitPatterns * 20; // Padrão de clickbait = +20 cada
  score += superlativesCount * 3; // Superlativo = +3 cada
  score += Math.min(recycledScore * 0.5, 25); // Conteúdo reciclado = até +25

  // Classificação por níveis
  const level = score > 50 ? "high" : score > 25 ? "moderate" : "neutral";

  return {
    exclamations,
    emotionCount,
    totalSentences: sentences.length,
    totalWords: words.length,
    capsRatio: Math.round(capsRatio * 100),
    questionMarks,
    numbersInTitle,
    avgSentenceLength: Math.round(avgSentenceLength),
    recycledContent: Math.min(recycledScore, 100),
    lexicalDiversity,
    attributionPhrases,
    clickbaitPatterns,
    score: Math.min(score, 100),
    level,
    language,
  };
}
