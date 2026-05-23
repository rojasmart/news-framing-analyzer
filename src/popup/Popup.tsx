import { useEffect, useState } from "react";
import type { Article } from "../types/article";
import { analyzeFraming, type AnalysisResult } from "../analyzers/framingAnalyzer";

export default function Popup() {
  const [data, setData] = useState<Article | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    chrome.storage.local.get("articleData", (result: { articleData?: Article }) => {
      const articleData = result.articleData ?? null;
      setData(articleData);

      if (articleData?.body) {
        const analysisResult = analyzeFraming(articleData.body, articleData.title);
        setAnalysis(analysisResult);
      }
    });
  }, []);

  const getInflammatoryDisplay = () => {
    if (!analysis) return { level: "Desconhecido", color: "#999" };

    switch (analysis.level) {
      case "high":
        return { level: "Altamente Inflamável", color: "#ff4444" };
      case "moderate":
        return { level: "Moderadamente Inflamável", color: "#ffaa00" };
      case "neutral":
        return { level: "Neutro", color: "#44aa44" };
      default:
        return { level: "Desconhecido", color: "#999" };
    }
  };

  const inflammatoryStatus = getInflammatoryDisplay();

  return (
    <div style={{ width: 420, padding: 16, fontFamily: "system-ui" }}>
      <h2 style={{ margin: "0 0 16px 0", display: "flex", alignItems: "center", gap: 8 }}>🔍 Analisador de Framing</h2>

      {!data ? (
        <p style={{ color: "#666", textAlign: "center", padding: "20px 0" }}>Nenhum artigo encontrado. Visite uma página de notícias.</p>
      ) : (
        <>
          <div
            style={{
              backgroundColor: inflammatoryStatus.color,
              padding: 16,
              borderRadius: 8,
              color: "white",
              marginBottom: 16,
              fontWeight: "bold",
              textAlign: "center",
              fontSize: 18,
            }}
          >
            {inflammatoryStatus.level}
            {analysis && <div style={{ fontSize: 14, marginTop: 4, opacity: 0.9 }}>Score: {analysis.score}/100</div>}
          </div>

          <h3 style={{ fontSize: 16, marginBottom: 12, lineHeight: 1.4 }}>{data.title}</h3>

          {analysis && (
            <>
              <div
                style={{
                  backgroundColor: "#f5f5f5",
                  padding: 14,
                  borderRadius: 8,
                  marginBottom: 12,
                }}
              >
                <h4 style={{ margin: "0 0 10px 0", fontSize: 14, color: "#333" }}>📊 Análise Heurística (PT)</h4>
                <div style={{ fontSize: 13, lineHeight: 1.8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>🔴 Frases exclamativas:</span>
                    <strong>{analysis.exclamations}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>😡 Palavras emocionais:</span>
                    <strong>{analysis.emotionCount}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>❓ Pontos de interrogação:</span>
                    <strong>{analysis.questionMarks}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>🎯 Padrões clickbait:</span>
                    <strong>{analysis.clickbaitPatterns}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>🔠 Maiúsculas:</span>
                    <strong>{analysis.capsRatio}%</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>🔢 Números no título:</span>
                    <strong>{analysis.numbersInTitle ? "Sim" : "Não"}</strong>
                  </div>
                  <hr style={{ margin: "8px 0", border: "none", borderTop: "1px solid #ddd" }} />
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>📝 Total de frases:</span>
                    <strong>{analysis.totalSentences}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>🔤 Total de palavras:</span>
                    <strong>{analysis.totalWords}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>📏 Média palavras/frase:</span>
                    <strong>{analysis.avgSentenceLength}</strong>
                  </div>
                </div>
              </div>

              {/* Seção de Conteúdo Reciclado */}
              <div
                style={{
                  backgroundColor: analysis.recycledContent > 40 ? "#fff3cd" : "#f5f5f5",
                  padding: 14,
                  borderRadius: 8,
                  marginBottom: 12,
                  border: analysis.recycledContent > 40 ? "2px solid #ffc107" : "none",
                }}
              >
                <h4 style={{ margin: "0 0 10px 0", fontSize: 14, color: "#333", display: "flex", alignItems: "center", gap: 6 }}>
                  ♻️ Conteúdo Reciclado
                  {analysis.recycledContent > 40 && <span style={{ fontSize: 12, color: "#856404" }}>(⚠️ Suspeito)</span>}
                </h4>
                <div style={{ fontSize: 13, lineHeight: 1.8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>📊 Score reciclado:</span>
                    <strong style={{ color: analysis.recycledContent > 40 ? "#d9534f" : "inherit" }}>{analysis.recycledContent}/100</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>📖 Diversidade lexical:</span>
                    <strong style={{ color: analysis.lexicalDiversity < 40 ? "#d9534f" : "#5cb85c" }}>{analysis.lexicalDiversity}%</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>🗣️ Frases de atribuição:</span>
                    <strong>{analysis.attributionPhrases}</strong>
                  </div>
                  <div style={{ fontSize: 11, marginTop: 8, color: "#666", fontStyle: "italic" }}>
                    {analysis.recycledContent > 40
                      ? "⚠️ Possível conteúdo copiado/preenchido"
                      : analysis.attributionPhrases > 2
                        ? "ℹ️ Artigo cita muitas fontes externas"
                        : "✓ Conteúdo aparenta ser original"}
                  </div>
                </div>
              </div>
            </>
          )}

          <p style={{ fontSize: 12, color: "#666", lineHeight: 1.6, marginTop: 12 }}>{data.body.slice(0, 250)}...</p>
        </>
      )}
    </div>
  );
}
