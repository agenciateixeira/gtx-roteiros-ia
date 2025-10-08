import React, { useState } from 'react';
import { Film, Clock, Sparkles, Copy, Download, Loader2, AlertCircle, CheckCircle2, Link as LinkIcon, FileText, Video } from 'lucide-react';

export default function App() {
  const [modo, setModo] = useState('noticia'); // 'noticia' ou 'manual'
  const [linkNoticia, setLinkNoticia] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [estilo, setEstilo] = useState('');
  const [tempo, setTempo] = useState('60');
  
  // Campos modo manual
  const [anuncio, setAnuncio] = useState('');
  const [destino, setDestino] = useState('');
  const [acao, setAcao] = useState('');
  const [persona, setPersona] = useState('');
  
  const [roteiro, setRoteiro] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const estilosNoticia = [
    'Viral/Impactante',
    'Jornalístico',
    'Educacional',
    'Polêmico/Opinião',
    'Humor/Meme',
    'Storytelling Dramático',
    'Análise Profunda',
    'Call to Action'
  ];

  const tempos = [
    '30 segundos',
    '60 segundos',
    '90 segundos',
    '2-3 minutos'
  ];

  const gerarRoteiro = async () => {
    if (modo === 'noticia' && (!linkNoticia && !videoFile) || !estilo || !tempo) {
      setError('Por favor, forneça um link ou faça upload de um vídeo, e selecione estilo e duração!');
      setTimeout(() => setError(''), 4000);
      return;
    }

    if (modo === 'manual' && (!anuncio || !destino || !acao || !persona || !tempo)) {
      setError('Por favor, preencha todos os campos obrigatórios!');
      setTimeout(() => setError(''), 4000);
      return;
    }

    setLoading(true);
    setRoteiro('');
    setError('');

    try {
      let prompt = '';

      if (modo === 'noticia') {
        // Se houver vídeo uploadado
        if (videoFile) {
          // Converter vídeo para base64
          const reader = new FileReader();
          const base64Video = await new Promise((resolve, reject) => {
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(videoFile);
          });

          prompt = `Você é um especialista em criar roteiros virais para vídeos curtos.

INSTRUÇÕES CRÍTICAS:
1. ASSISTA e ANALISE completamente este vídeo que fiz upload
2. TRANSCREVA todo o áudio/narração
3. IDENTIFIQUE os elementos visuais principais
4. EXTRAIA a mensagem central, gancho usado, estrutura
5. Liste os FATOS e pontos-chave apresentados

APÓS ANALISAR O VÍDEO, crie um roteiro VIRAL no estilo "${estilo}" com duração de ${tempo}

ESTRUTURA OBRIGATÓRIA:

━━━━━━━━━━━━━━━━━━━━━━━━━━
📹 ANÁLISE DO VÍDEO ORIGINAL
━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Duração: [duração real]
✅ Tema principal: [tema identificado]

📋 TRANSCRIÇÃO COMPLETA:
[Transcreva TUDO que foi dito no vídeo]

🎬 ELEMENTOS VISUAIS:
[Liste os elementos visuais principais: texto na tela, transições, etc]

📊 ESTRUTURA IDENTIFICADA:
[Como o vídeo foi estruturado: gancho, desenvolvimento, CTA]

━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 ROTEIRO VIRAL APRIMORADO - ${estilo.toUpperCase()}
━━━━━━━━━━━━━━━━━━━━━━━━━━

[Crie um roteiro MELHORADO baseado no vídeo analisado, mantendo a essência mas otimizando para viralização]

📌 TÍTULO MAGNÉTICO
[Título irresistível baseado no conteúdo real]

🎯 GANCHO (0-5s)
[VISUAL]: [Baseado no vídeo original]
[TEXTO NA TELA]: "[Frase impactante]"
[NARRAÇÃO]: "[Gancho otimizado]"

🔥 DESENVOLVIMENTO (5-50s)
[Estruture com base no conteúdo REAL do vídeo]

💡 ENCERRAMENTO (50-${tempo.replace(' segundos', '')}s)
[CTA baseado no original mas otimizado]

#️⃣ HASHTAGS (15-20)
[Baseadas no tema REAL do vídeo]

IMPORTANTE: Base TUDO no conteúdo REAL que você identificou no vídeo.`;

          const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
          
          if (!API_KEY) {
            throw new Error('Configure VITE_GEMINI_API_KEY no arquivo .env');
          }

          // Gemini com vídeo em base64
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    {
                      inline_data: {
                        mime_type: videoFile.type,
                        data: base64Video
                      }
                    },
                    {
                      text: prompt
                    }
                  ]
                }],
                generationConfig: {
                  temperature: 0.9,
                  topK: 40,
                  topP: 0.95,
                  maxOutputTokens: 8192,
                }
              })
            }
          );

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `Erro: ${response.status}`);
          }

          const data = await response.json();
          if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
            throw new Error('Resposta inválida da API');
          }

          setRoteiro(data.candidates[0].content.parts[0].text);
          setLoading(false);
          return;
        }

        // Se for link (comportamento atual)
        try {
          new URL(linkNoticia);
        } catch {
          throw new Error('Por favor, insira um link válido (exemplo: https://...)');
        }

        prompt = `Você é um especialista em criar roteiros virais para vídeos curtos baseados em notícias e vídeos.

INSTRUÇÕES CRÍTICAS:
1. Acesse e analise COMPLETAMENTE o conteúdo deste link: ${linkNoticia}
2. Se for um vídeo (Instagram, TikTok, YouTube, etc), ASSISTA e TRANSCREVA o vídeo completo
3. Se for uma notícia, leia TODO o texto
4. Extraia APENAS os FATOS REAIS apresentados - NUNCA invente informações
5. Se não conseguir acessar o conteúdo, informe claramente ao usuário

VALIDAÇÃO OBRIGATÓRIA:
- Se for vídeo: transcreva o áudio/legendas
- Se for notícia: extraia título, subtítulo e corpo
- Liste os FATOS principais encontrados ANTES de criar o roteiro
- Se o link não funcionar ou não tiver conteúdo, PARE e informe

APÓS VALIDAR O CONTEÚDO, crie um roteiro VIRAL no estilo "${estilo}" com duração de ${tempo}

ESTRUTURA OBRIGATÓRIA:

━━━━━━━━━━━━━━━━━━━━━━━━━━
📰 ANÁLISE DO CONTEÚDO ORIGINAL
━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Tipo de conteúdo: [Vídeo/Notícia]
✅ Fonte: [Nome do site/canal]
✅ Título/Tema: [Título real]

📋 FATOS EXTRAÍDOS:
1. [Fato principal]
2. [Fato secundário]
3. [Outros dados relevantes]

⚠️ Se não conseguiu acessar, escreva: "Não foi possível acessar o conteúdo do link fornecido"

━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 ROTEIRO VIRAL - ${estilo.toUpperCase()}
━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 TÍTULO MAGNÉTICO
[Título irresistível baseado nos FATOS REAIS]

🎯 GANCHO (0-5s)
[VISUAL]: [Imagem/corte do vídeo original]
[TEXTO NA TELA]: "[Frase curta baseada em FATO REAL]"
[NARRAÇÃO]: "[Primeira frase que prende - use DADO REAL do conteúdo]"

🔥 DESENVOLVIMENTO (5-50s)
[Desenvolva usando APENAS informações REAIS do link]

💡 ENCERRAMENTO (50-${tempo.replace(' segundos', '')}s)
[Conclusão + CTA]

#️⃣ HASHTAGS (15-20)
[Baseadas no tema REAL do conteúdo]

IMPORTANTE: Use APENAS informações que você conseguiu extrair do link. Se não acessou, INFORME claramente.`;

      } else {
        // Modo Manual - Estilo Fernando Miranda
        prompt = `Você é um ESPECIALISTA em criar roteiros de storytelling viral no estilo FERNANDO MIRANDA (cases de negócios com narrativa cinematográfica).

INFORMAÇÕES DO CASE:
━━━━━━━━━━━━━━━━━━━━━━━━━━
📢 Produto/Serviço: ${anuncio}
🎯 Destino: ${destino}
✅ Ação desejada: ${acao}
👤 Persona: ${persona}
⏱️ Duração: ${tempo}

━━━━━━━━━━━━━━━━━━━━━━━━━━

IMPORTANTE: Crie 4 roteiros COMPLETOS no estilo STORYTELLING DE NEGÓCIOS (Fernando Miranda), cada um com um GANCHO diferente.

ESTRUTURA PROFISSIONAL DE CADA ROTEIRO:

━━━━━━━━━━━━━━━━━━━━━━━━━━
🎬 ROTEIRO [N] – Gancho [TIPO]
━━━━━━━━━━━━━━━━━━━━━━━━━━

👉 **Gatilho emocional**: [Qual gatilho: dor, inveja, medo, aspiração, etc]

**[CENA 1 - GANCHO]** (0-5s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Descreva a imagem/cena que abre]
[TEXTO NA TELA]: "[Frase de impacto em texto]"
[VOZ OFF]: 
"[Frase inicial que PARALISA o scroll - use dado chocante, pergunta impossível de ignorar, ou afirmação contra-intuitiva]"

**[CENA 2 - CONTEXTO]** (5-15s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Imagens do negócio/situação]
[TEXTO NA TELA]: "O Cenário"
[VOZ OFF]:
"[Apresente o protagonista (empresa/pessoa) e a situação ANTES do problema - crie identificação]"

**[CENA 3 - O PROBLEMA]** (15-30s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Gráficos caindo, calendário vazio, frustração]
[TEXTO NA TELA]: "[Número do prejuízo ou problema]"
[VOZ OFF]:
"[Descreva o INFERNO que viviam - use NÚMEROS específicos, emoção real, consequências graves. Faça o público SENTIR a dor]"

**[CENA 4 - A VIRADA]** (30-40s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Momento decisivo - reunião, planejamento]
[TEXTO NA TELA]: "O Ponto de Virada"
[VOZ OFF]:
"[O momento em que TUDO MUDOU - o que foi decidido, que estratégia aplicaram. Crie tensão dramática]"

**[CENA 5 - A SOLUÇÃO]** (40-50s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Ação, implementação, trabalho]
[TEXTO NA TELA]: "Em Ação"
[VOZ OFF]:
"[O que foi FEITO na prática - seja específico com as ações. Mostre o PROCESSO sem revelar tudo]"

**[CENA 6 - RESULTADOS]** (50-${tempo === '30 segundos' ? '25' : tempo === '60 segundos' ? '55' : '80'}s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Gráficos subindo, negócio lotado, sucesso]
[TEXTO NA TELA]: "[Resultado em número grande]"
[VOZ OFF]:
"[Resultados ESPECÍFICOS com NÚMEROS REAIS - faturamento, crescimento %, tempo. Crie inveja positiva]"

**[CENA 7 - CTA CONSULTIVO]** (${tempo === '30 segundos' ? '25-30' : tempo === '60 segundos' ? '55-60' : '80-90'}s)
━━━━━━━━━━━━━━━━━━━━
[VISUAL]: [Você falando para câmera OU logo]
[TEXTO NA TELA]: "Sua história começa agora"
[VOZ OFF]:
"[CTA NATURAL e CONSULTIVO - não seja vendedor. Posicione-se como ESPECIALISTA que pode ajudar casos similares. Use 'Se você está passando por algo parecido...' ou 'Se essa história te lembra seu negócio...']"

━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 ELEMENTOS TÉCNICOS DO VÍDEO:
━━━━━━━━━━━━━━━━━━━━
▸ **Cortes**: A cada 3-4 segundos (ritmo RÁPIDO)
▸ **Música**: Começa introspectiva/tensa, fica épica na virada
▸ **Transições**: Whoosh nas mudanças de cena
▸ **Texto na tela**: SEMPRE presente, tipografia bold, destaque em números
▸ **B-roll**: Gráficos animados, imagens reais do negócio
▸ **Tom**: Jornalístico + Cinematográfico (não pareça propaganda)

🎯 STORYTELLING - REGRAS DE OURO:
━━━━━━━━━━━━━━━━━━━━
1. HISTÓRIA LINEAR: Antes → Crise → Virada → Depois
2. NÚMEROS ESPECÍFICOS: Nunca diga "muito", diga "347% de crescimento"
3. EMOÇÃO REAL: Faça o público SENTIR a dor e a vitória
4. CREDIBILIDADE: Soe como documentário da Netflix, não como propaganda
5. CTA SUTIL: Não venda, CONSULTE. Seja o especialista, não o vendedor

#️⃣ HASHTAGS ESTRATÉGICAS (12-15):
━━━━━━━━━━━━━━━━━━━━
[Mix estratégico:
- 2-3 mega hashtags (milhões de visualizações)
- 5-6 médias (100k-1M)
- 5-6 nichadas (10k-100k)
Todas relacionadas a empreendedorismo, negócios, marketing]

━━━━━━━━━━━━━━━━━━━━━━━━━━

OS 4 TIPOS DE GANCHO (um para cada roteiro):

**ROTEIRO 1 - GANCHO PERGUNTA:**
Faça uma pergunta que PARALISA o scroll - algo que o público pense "como assim??"
Exemplo: "Você sabia que 73% das pizzarias fecham em menos de 2 anos... e o motivo não é a pizza?"

**ROTEIRO 2 - GANCHO HISTÓRIA:**
Conte o INÍCIO de uma história tão interessante que é impossível não continuar
Exemplo: "Em 2022, o José estava com R$ 47 na conta e 3 funcionários para pagar no dia seguinte..."

**ROTEIRO 3 - GANCHO CONTRA-INTUITIVO:**
Quebre uma crença comum - surpreenda
Exemplo: "Se você acha que para vender mais pizza precisa baixar o preço... você está enterrando seu negócio."

**ROTEIRO 4 - GANCHO SEGMENTADO:**
Fale DIRETAMENTE com quem está passando pela dor
Exemplo: "Este vídeo é só para donos de restaurante que trabalham 14 horas por dia e ainda assim não sobra dinheiro no fim do mês..."

━━━━━━━━━━━━━━━━━━━━━━━━━━

AGORA CRIE OS 4 ROTEIROS COMPLETOS seguindo EXATAMENTE esta estrutura profissional, mantendo o tom de storytelling cinematográfico do Fernando Miranda.`;
      }

      const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
      
      if (!API_KEY) {
        throw new Error('Configure VITE_GEMINI_API_KEY no arquivo .env. Obtenha gratuitamente em: https://aistudio.google.com/app/apikey');
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: prompt
              }]
            }],
            generationConfig: {
              temperature: 0.9,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 8192,
            }
          })
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 429) {
          throw new Error('Limite de requisições atingido (1.500/dia). Aguarde ou crie outra conta Google.');
        }
        throw new Error(errorData.error?.message || `Erro na API: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
        throw new Error('Resposta inválida da API. Tente novamente.');
      }

      const roteiroGerado = data.candidates[0].content.parts[0].text;
      
      // Verificar se a IA conseguiu acessar o conteúdo
      if (modo === 'noticia' && roteiroGerado.includes('Não foi possível acessar')) {
        throw new Error('❌ Link inacessível. Instagram/TikTok/Facebook são bloqueados. Use o MODO MANUAL para criar roteiros desses vídeos.');
      }
      
      setRoteiro(roteiroGerado);
    } catch (error) {
      console.error('Erro ao gerar roteiro:', error);
      setError(error.message || 'Erro ao gerar roteiro. Verifique sua conexão e tente novamente!');
    } finally {
      setLoading(false);
    }
  };

  const copiarRoteiro = () => {
    navigator.clipboard.writeText(roteiro);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const baixarRoteiro = () => {
    const blob = new Blob([roteiro], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const nomeArquivo = modo === 'noticia' 
      ? linkNoticia.split('/').pop().substring(0, 30) || 'roteiro'
      : anuncio.substring(0, 30) || 'roteiro';
    a.download = `roteiro-${nomeArquivo}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const limparFormulario = () => {
    setLinkNoticia('');
    setVideoFile(null);
    setAnuncio('');
    setDestino('');
    setAcao('');
    setPersona('');
    setEstilo('');
    setTempo('60');
    setRoteiro('');
    setError('');
    
    // Limpar input de arquivo
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <a href="https://agenciagtx.com.br" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-80">
            <img src="/assets/logo.png" alt="A|GTX - Agência de Marketing Digital e Criação de Conteúdo" className="h-10" />
          </a>
          <div className="flex items-center gap-2 text-gray-600">
            <Sparkles className="w-5 h-5 text-lime-500" />
            <span className="font-semibold">Gerador de Roteiros Virais</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Título */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            Crie Roteiros Virais Profissionais
          </h1>
          <p className="text-gray-600 text-lg">
            Analise notícias/vídeos OU crie anúncios personalizados
          </p>
        </div>

        {/* Seletor de Modo */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="bg-white rounded-xl shadow-lg p-2 flex gap-2">
            <button
              onClick={() => setModo('noticia')}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                modo === 'noticia'
                  ? 'bg-gradient-to-r from-lime-400 to-lime-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Video className="w-5 h-5" />
              Analisar Notícia/Vídeo
            </button>
            <button
              onClick={() => setModo('manual')}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                modo === 'manual'
                  ? 'bg-gradient-to-r from-lime-400 to-lime-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FileText className="w-5 h-5" />
              Criar Anúncio Manual
            </button>
          </div>
        </div>

        {/* Alertas */}
        {error && (
          <div className="max-w-3xl mx-auto mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3 shadow-lg">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 mb-1">Erro</h3>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {copied && (
          <div className="max-w-3xl mx-auto mb-6 bg-lime-50 border-2 border-lime-200 rounded-xl p-4 flex items-center gap-3 shadow-lg">
            <CheckCircle2 className="w-6 h-6 text-lime-600" />
            <p className="font-semibold text-lime-900">Roteiro copiado!</p>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Formulário */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-lime-400 to-lime-600 rounded"></div>
              {modo === 'noticia' ? 'Analisar Conteúdo' : 'Informações do Anúncio'}
            </h2>

            <div className="space-y-5">
              {modo === 'noticia' ? (
                <>
                  {/* Upload de Vídeo/Áudio */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Video className="w-4 h-4" />
                      Vídeo/Áudio para Analisar
                    </label>
                    
                    {/* Área de Upload estilizada */}
                    <div className="relative">
                      <input
                        type="file"
                        id="videoUpload"
                        accept="video/*,audio/*"
                        onChange={(e) => {
                          setVideoFile(e.target.files[0]);
                          setLinkNoticia('');
                        }}
                        className="hidden"
                      />
                      <label
                        htmlFor="videoUpload"
                        className="w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-lime-500 hover:bg-lime-50 transition cursor-pointer flex flex-col items-center justify-center gap-2 group"
                      >
                        {videoFile ? (
                          <>
                            <CheckCircle2 className="w-8 h-8 text-lime-600" />
                            <span className="text-sm font-semibold text-lime-700">
                              {videoFile.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setVideoFile(null);
                                document.getElementById('videoUpload').value = '';
                              }}
                              className="mt-2 text-xs text-red-600 hover:text-red-700 font-semibold"
                            >
                              ✕ Remover arquivo
                            </button>
                          </>
                        ) : (
                          <>
                            <Film className="w-8 h-8 text-gray-400 group-hover:text-lime-600 transition" />
                            <span className="text-sm font-semibold text-gray-700 group-hover:text-lime-700">
                              Clique para fazer upload
                            </span>
                            <span className="text-xs text-gray-500">
                              MP4, MOV, AVI, WEBM, MP3 (máx. 20MB)
                            </span>
                          </>
                        )}
                      </label>
                    </div>
                    <p className="text-xs text-lime-700 mt-2 font-semibold">
                      ✅ Baixe vídeos do Instagram/TikTok e faça upload aqui!
                    </p>
                  </div>

                  {/* Divisor OU */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-3 bg-white text-gray-500 font-semibold">OU</span>
                    </div>
                  </div>

                  {/* Link */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <LinkIcon className="w-4 h-4" />
                      Link de Notícia/Vídeo Público
                    </label>
                    <input
                      type="url"
                      value={linkNoticia}
                      onChange={(e) => {
                        setLinkNoticia(e.target.value);
                        setVideoFile(null);
                        document.getElementById('videoUpload').value = '';
                      }}
                      placeholder="Link da sua noticia..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                      disabled={videoFile}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      ✅ Funciona: <strong>G1</strong>, UOL, Folha<br/>
                      ❌ NÃO funciona: Youtube, Instagram, TikTok, Facebook (faça upload)
                    </p>
                  </div>

                  {/* Estilo */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Estilo do Roteiro
                    </label>
                    <select
                      value={estilo}
                      onChange={(e) => setEstilo(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none transition"
                    >
                      <option value="">Selecione...</option>
                      {estilosNoticia.map(e => (
                        <option key={e} value={e}>{e}</option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <>
                  {/* Campos Modo Manual */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      O que você está anunciando? *
                    </label>
                    <textarea
                      value={anuncio}
                      onChange={(e) => setAnuncio(e.target.value)}
                      placeholder="Descreva seu produto/serviço com o máximo de detalhes..."
                      rows="3"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none resize-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Para onde vai após o clique? *
                    </label>
                    <input
                      type="text"
                      value={destino}
                      onChange={(e) => setDestino(e.target.value)}
                      placeholder="Ex: WhatsApp, Landing Page, Site..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Qual ação deseja que a pessoa faça? *
                    </label>
                    <input
                      type="text"
                      value={acao}
                      onChange={(e) => setAcao(e.target.value)}
                      placeholder="Ex: Enviar mensagem, Comprar, Agendar..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Detalhamento da Persona *
                    </label>
                    <textarea
                      value={persona}
                      onChange={(e) => setPersona(e.target.value)}
                      placeholder="Idade, profissão, dores, desejos, objeções..."
                      rows="4"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none resize-none transition"
                    />
                  </div>
                </>
              )}

              {/* Duração (comum aos dois modos) */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Duração do Vídeo
                </label>
                <select
                  value={tempo}
                  onChange={(e) => setTempo(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-lime-500 focus:outline-none transition"
                >
                  {tempos.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Info Box */}
              {modo === 'manual' && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-blue-900 text-sm mb-1">Método GCC</h3>
                      <p className="text-xs text-blue-700">
                        Você receberá 4 roteiros completos com ganchos diferentes: Pergunta, História, Contra-intuitivo e Segmentado
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Botões */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={gerarRoteiro}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-lime-400 to-lime-600 text-white py-4 rounded-lg font-semibold hover:from-lime-500 hover:to-lime-700 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {modo === 'noticia' ? 'Analisando...' : 'Gerando...'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Gerar Roteiro{modo === 'manual' ? 's' : ''}
                    </>
                  )}
                </button>
                <button
                  onClick={limparFormulario}
                  className="px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Limpar
                </button>
              </div>

              {loading && (
                <p className="text-xs text-center text-gray-500">
                  {modo === 'noticia' ? 'Acessando e analisando o conteúdo...' : 'Criando 4 roteiros completos...'}
                </p>
              )}
            </div>
          </div>

          {/* Resultado */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-lime-400 to-lime-600 rounded"></div>
                {modo === 'manual' ? 'Roteiros Gerados' : 'Roteiro Gerado'}
              </h2>
              {roteiro && (
                <div className="flex gap-2">
                  <button
                    onClick={copiarRoteiro}
                    className="p-2 bg-lime-50 text-lime-700 rounded-lg hover:bg-lime-100 transition border border-lime-200"
                    title="Copiar"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                  <button
                    onClick={baixarRoteiro}
                    className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition border border-gray-300"
                    title="Baixar"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 min-h-[500px] max-h-[600px] overflow-y-auto border border-gray-200">
              {!roteiro && !loading && (
                <div className="h-full flex items-center justify-center text-gray-400 text-center">
                  <div>
                    <Film className="w-16 h-16 mx-auto mb-4 opacity-30" />
                    <p className="text-lg text-gray-500">
                      {modo === 'noticia' ? 'Cole um link e gere o roteiro' : 'Preencha os campos e gere os roteiros'}
                    </p>
                  </div>
                </div>
              )}
              
              {loading && (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-lime-600 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">
                      {modo === 'noticia' ? 'Analisando conteúdo...' : 'Criando seus roteiros...'}
                    </p>
                    <p className="text-gray-500 text-sm mt-2">Aguarde 15-30 segundos</p>
                  </div>
                </div>
              )}

              {roteiro && (
                <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed text-[15px]">
                  {roteiro}
                </pre>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
            <Sparkles className="w-4 h-4 text-lime-600" />
            <span className="text-gray-600 text-sm">
              © 2025 GTX Marketing e Vendas. Todos os direitos reservados.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}