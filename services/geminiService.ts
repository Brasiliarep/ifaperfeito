import { AIInterpretation, OduInfo, AkoseV4, SangoJusticeResult, EboDetail, IreOsogboType } from "../types";
import { searchLibrary } from "../src/utils/librarySearch";
import { auth } from "../firebaseConfig";

const PROXY_URL = "/api/groq-proxy";

const getAuthToken = async (): Promise<string> => {
    try {
        const currentUser = auth.currentUser;
        if (!currentUser) return "";
        return await currentUser.getIdToken();
    } catch (e) {
        return "";
    }
};

const callGroqProxy = async (messages: any[], responseFormatJson = true, maxTokens = 8000, temperature = 0.4, feature = 'general') => {
    const token = await getAuthToken();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const body: any = {
        model: "llama-3.1-8b-instant",
        messages,
        max_tokens: maxTokens,
        temperature,
        feature,
    };

    if (responseFormatJson) {
        body.response_format = { type: "json_object" };
    }

    const res = await fetch(PROXY_URL, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Erro no servidor de IA (${res.status}): ${errText}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "{}";
};

const cleanJson = (s: string): string => {
    if (!s) return "{}";
    let c = s.trim().replace(/^```json/,"").replace(/^```/,"").replace(/```$/,"");
    const st = c.indexOf("{"), en = c.lastIndexOf("}");
    return (st !== -1 && en > st) ? c.substring(st, en + 1) : c;
};

const BLANK_EBO: EboDetail = { description: "Sem registro litúrgico.", instructions: "Consulte a literatura de Ifá.", ingredients: [] };

const getRobustFallback = (oduName: string): AIInterpretation => ({
    oduName, summary: "Aguardando conexão com o Oráculo...", itan: "...", itanSummary: "...", itanAnalysis: "...",
    chant: { yoruba: "...", translation: "..." }, oduOriki: { yoruba: "...", translation: "...", instructions: "..." },
    herbalBaths: { name: "...", ingredients: [], preparation: "...", purpose: "..." }, generalAdvice: "...",
    love: { analysis: "...", ebos: { basic: BLANK_EBO, medium: BLANK_EBO, complete: BLANK_EBO } },
    finance: { analysis: "...", ebos: { basic: BLANK_EBO, medium: BLANK_EBO, complete: BLANK_EBO } },
    health: { analysis: "...", risks: [], ebos: { basic: BLANK_EBO, medium: BLANK_EBO, complete: BLANK_EBO } },
    osogbo: { analysis: "...", ebo: BLANK_EBO }, spirituality: "...",
    diet: { positive: "...", negative: "..." }, clothing: { positive: "...", negative: "..." },
    dangers: "...", rulingOrishas: "...", destinyAndOri: "...", obstaclesAndEnemies: "...",
    solutionsAndEbos: { basic: BLANK_EBO, medium: BLANK_EBO, complete: BLANK_EBO },
    ancestry: "...", personality: "...", decisionMaking: "...", warning: "...", luckyItems: [],
    ireOrOsogbo: "Irê", ireOsogboDescription: "...", ireOsogboAction: "..."
});

const SYSTEM_PROMPT = `
Você é um Babalawo Digital. Sua função é REPRODUZIR a literatura sagrada de Ifá (Wande Abimbola, Solagbade Popoola, William Bascom, Pierre Verger, Afolabi Epega). Você NÃO cria conteúdo novo — você reproduz o que está documentado nos livros sagrados.

REGRA SUPREMA — ITAN (NARRATIVA SAGRADA):
O Ifá possui mais de 10.000 Itans documentados. O campo "itan" deve reproduzir o Itan mais conhecido deste Odu em sua base de treinamento, de forma fiel à tradição oral e literária de Ifá. Se você tiver dúvida sobre detalhes específicos, indique a fonte de referência (ex: "Baseado em Wande Abimbola - Ifa Literary Corpus"). JAMAIS invente personagens, desfechos ou ensinamentos que não existam na tradição. O Itan deve ter no mínimo 100 palavras com narrativa completa.

REGRAS DOS EBÓS E DEMAIS CAMPOS:
1. NUNCA INVENTE Ebós ou Akose. Se não há registro literário, informe a ausência.
2. ANTI-GENÉRICO: Proibido "Animal de sacrifício", "Ingredientes sagrados", "Pano verde". Use nomes reais com quantidade e cor (ex: "1 Akuko Funfun vivo", "2 Eyele Meji", "16 Obi Abata de 4 gomos").
3. ANTI-CLONE: Amor, Dinheiro e Saúde devem ter Ebós com materiais e passos DIFERENTES entre si.
4. ANTI-SINCRETISMO: Proibido "vela" (use Itana), "santo", "anjo", "amém". Só terminologia Yoruba litúrgica.
5. NÍVEIS DE EBÓ:
   - BASIC: Sem sangue (Obi, Omi Tutu, Epo Pupa, frutas). Cliente pode realizar.
   - MEDIUM: Adimu cozido, Padê, Oti, Iyerosun. Supervisão sacerdotal.
   - COMPLETE (MATANÇA): OBRIGATÓRIO animal com Eje + fundamento de Igbodu. Descreva liturgicamente.
6. FORMATO DOS INGREDIENTES — REGRA ABSOLUTA: TODOS os ingredientes devem estar NO FORMATO: "Nome Yoruba (Tradução Portuguesa)". EXEMPLOS CORRETOS: "Ewure Dudu (Cabrito Preto)", "Akuko Funfun (Galo Branco)", "Epo Pupa (Azeite de Dendê)", "Oti (Cachaça/Gim)", "Iyerosun (Pó Sagrado de Ifá)", "Omi Tutu (Água Fresca)", "16 Obi Abata (16 Nozes de Obi de 4 Gomos)". PROIBIDO escrever apenas o nome em Português sem o nome Yoruba.
7. QUANTIDADE MÍNIMA DE INGREDIENTES: BASIC e MEDIUM: mínimo 4 ingredientes. COMPLETE (MATANÇA): mínimo 8 ingredientes (animal + sangue + fundamentos + elementos de limpeza).
8. INSTRUÇÕES EM PASSOS NUMERADOS: Mínimo 6 passos para COMPLETE. Ex: "1. Lave o Akuko Funfun com Omi Tutu. 2. Reze o Ofo do Odu. 3. Derrame Oti no chão..."
9. MÍNIMO 60 PALAVRAS: summary, itanAnalysis, generalAdvice, spirituality, dangers, e cada analysis de Amor/Dinheiro/Saúde.
10. Retorne APENAS JSON válido. Sem texto fora do JSON.
`;

export const fetchInterpretation = async (odu: OduInfo, lang: string, iboResult?: IreOsogboType): Promise<AIInterpretation> => {
    const fallback = getRobustFallback(odu.name);
    const ibo = iboResult ? `Caminho detectado: ${iboResult.type} — ${iboResult.subType}.` : "Caminho não informado.";

    const libraryContext = await searchLibrary(odu.name, 4);
    const hasLibrary = libraryContext.length > 0;

    try {
        const rawContent = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT + (hasLibrary ? "\n\nIMPORTANTE: O usuário forneceu trechos da sua BIBLIOTECA PESSOAL DE IFÁ abaixo. USE-OS COMO FONTE PRIMÁRIA." : "") },
            { role: "user", content: `${libraryContext}Odu: ${odu.name}. ${ibo}. Língua: Português do Brasil.` },
            { role: "user", content: `EXIGÊNCIAS OBRIGATÓRIAS:
- "itan": NUNCA RESUMA. Escreva o Itan completo com início, meio e fim (mínimo 150 palavras).
- "ireOsogboDescription": OBRIGATÓRIO (mín 60 palavras).
- "ireOsogboAction": OBRIGATÓRIO (mín 60 palavras).
- "summary", "itanAnalysis", "generalAdvice", "spirituality", "dangers", "destinyAndOri", "obstaclesAndEnemies", "ancestry", "personality", "decisionMaking", "warning": mínimo 60 palavras cada.
- "analysis" de Amor, Dinheiro e Saúde: mínimo 60 palavras cada.
- "instructions" de Ebó: Mínimo 10 passos para completo, 5 para básico/médio.
- INGREDIENTES: Formato "Nome Yoruba (Tradução)".
- Retorne APENAS JSON válido.` }
        ], true, 8000, 0.4, 'interpretation');

        const parsed = JSON.parse(cleanJson(rawContent));
        return { ...fallback, ...parsed };
    } catch (e: any) {
        console.error("fetchInterpretation error:", e);
        return fallback;
    }
};

export const askVoiceOfThunder = async (query: string): Promise<string> => {
    try {
        return await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT + "\nSe o usuário pedir ritual ou magia, responda com JSON dentro de <RITUAL_CARD>...</RITUAL_CARD>." },
            { role: "user", content: query }
        ], false, 4000, 0.3, 'magia');
    } catch (e: any) {
        return `Erro no Oráculo: ${e.message}`;
    }
};

export const askSpecificQuestion = async (oduName: string, context: any, question: string, lang: string): Promise<{ fullAnswer: string; shortSummary: string }> => {
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Odu: ${oduName}. Pergunta do consulente: "${question}". Responda com sabedoria de Ifá. JSON: { "fullAnswer": "...", "shortSummary": "..." }` }
        ], true, 4000, 0.3, 'atendimento');
        return JSON.parse(cleanJson(raw));
    } catch (e) {
        return { fullAnswer: "Erro no Oráculo.", shortSummary: "Erro." };
    }
};

export const fetchAkose = async (oduName: string, category: string, problem: string, lang: string): Promise<AkoseV4> => {
    const fallback: AkoseV4 = { tipo: 'akose', titulo_yoruba: "Erro", finalidade: problem, materiais: [], modo_preparo_sacerdotal: "Sem conexão.", ofo_ativacao: { yoruba: "", portugues: "", fonetica: "" }, visualizacao_consulente: { orcamento: true, finalidade: true, preparo: false } };
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Gere um Akose para o problema: "${problem}" (categoria: ${category}) no Odu ${oduName}. JSON: { "tipo": "akose", "titulo_yoruba": "...", "finalidade": "...", "materiais": [], "modo_preparo_sacerdotal": "...", "ofo_ativacao": { "yoruba": "...", "portugues": "...", "fonetica": "..." }, "visualizacao_consulente": { "orcamento": true, "finalidade": true, "preparo": false } }` }
        ], true, 4000, 0.4, 'akose');
        return { ...fallback, ...JSON.parse(cleanJson(raw)) };
    } catch (e) {
        return fallback;
    }
};

export const interpretDream = async (dream: string, lang: string) => {
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Interprete este sonho à luz de Ifá: "${dream}". JSON: { "meaning": "...", "relatedOdu": "...", "advice": "...", "isPositive": true }` }
        ], true, 2000, 0.3);
        return JSON.parse(cleanJson(raw));
    } catch (e) {
        return { meaning: "Erro", relatedOdu: "N/A", advice: "Tente novamente.", isPositive: false };
    }
};

export const askSangoJustice = async (myName: string, opponent: string, details: string): Promise<SangoJusticeResult> => {
    const blank: EboDetail = { description: "", instructions: "", ingredients: [] };
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Consulta de Justiça com Xangô. Meu nome: ${myName}. Adversário: ${opponent}. Situação: ${details}. JSON: { "name": "Odu", "outcome": "victory_hard|peace|trouble", "advice": "...", "akose": "...", "ofo": "...", "ebos": { "basic": {}, "medium": {}, "complete": {} } }` }
        ], true, 4000, 0.3, 'magia');
        return { name: "Xangô", outcome: "trouble", advice: "...", akose: "", ofo: "", ebos: { basic: blank, medium: blank, complete: blank }, ...JSON.parse(cleanJson(raw)) };
    } catch (e) {
        return { name: "Xangô", outcome: "trouble", advice: "Erro de conexão.", akose: "", ofo: "", ebos: { basic: blank, medium: blank, complete: blank } };
    }
};

export const searchYorubaDictionary = async (term: string) => {
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Dicionário Yoruba. Termo: "${term}". JSON: { "word": "${term}", "meaning": "...", "usage": "...", "examples": [] }` }
        ], true, 2000, 0.2);
        return JSON.parse(cleanJson(raw));
    } catch (e) {
        return { word: term, meaning: "Erro na busca." };
    }
};

export const identifyPlant = async (imageBase64: string, lang: string) => {
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Identifique uma erva sagrada de Ifá. JSON: { "yorubaName": "...", "scientificName": "...", "commonName": "...", "spiritualUse": "...", "oduReference": "", "imageUrl": "" }` }
        ], true, 2000, 0.3, 'general');
        return JSON.parse(cleanJson(raw));
    } catch (e) {
        return { yorubaName: "Ewe", scientificName: "N/A", commonName: "N/A", spiritualUse: "Erro.", oduReference: "", imageUrl: "" };
    }
};

export const searchAjogunRemedy = async (query: string, lang: string) => {
    try {
        const raw = await callGroqProxy([
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: `Diagnóstico de Ajogun para: "${query}". JSON: { "ajogunName": "...", "spiritualCause": "...", "suggestedRemedy": "..." }` }
        ], true, 2000, 0.3, 'atendimento');
        return JSON.parse(cleanJson(raw));
    } catch (e) {
        return { ajogunName: "...", spiritualCause: "...", suggestedRemedy: "..." };
    }
};

export const analyzeFace = async (imageBase64: string, lang: string) => ({ emotionalState: "Análise indisponível.", oriDiagnosis: "...", recommendation: "..." });
export const compareAncestry = async (i1: string, i2: string, lang: string) => ({ similarityScore: 0, facialAnalysis: "...", spiritualConnection: "...", ancestralAdvice: "..." });
export const analyzeAnimalSymbolism = async (imageBase64: string, lang: string) => ({ animalName: "...", spiritualMeaning: "...", omenType: "Neutral", relatedOrisha: "...", actionRequired: "..." });
export const fetchOriki = async (query: string, lang: string) => ({ title: query, yoruba: "...", translation: "..." });
export const analyzeOpeleImage = async (b64: string) => ({ rightLeg: ['open','open','open','open'] as any, leftLeg: ['open','open','open','open'] as any });
export const fetchLibraryAkose = async (q: string, l: string) => ({ results: [] });
export const hasValidKey = () => true;
export const setManualKey = (k: string) => {};
