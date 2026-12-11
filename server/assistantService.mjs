import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { CATALOG } from '../src/data/catalog.mjs';

const CATALOG_BY_ID = new Map(CATALOG.map((p) => [p.id, p]));

const searchProductsTool = {
  name: 'search_products',
  description:
    'Busca y filtra productos del catálogo de Electro según necesidad del usuario, categoría o características técnicas, devolviendo coincidencias reales para mostrar tarjetas interactivas en el chat.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: 'Palabras clave técnicas o de uso (ej: edición video, OLED, silencioso, 5G, ANC, liviana).',
      },
      category: {
        type: Type.STRING,
        description: 'Categoría opcional: all, laptops, smartphones, cameras, accessories.',
      },
      maxPrice: {
        type: Type.NUMBER,
        description: 'Precio máximo opcional en dólares ($).',
      },
      onlyDeals: {
        type: Type.BOOLEAN,
        description: 'Si true, prioriza productos en oferta o con descuento.',
      },
      productIds: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'IDs exactos de productos del catálogo que mejor responden a la consulta.',
      },
    },
  },
};

const recommendByBudgetTool = {
  name: 'recommend_by_budget',
  description:
    'Recomienda productos individuales o combinaciones de productos que entren dentro de un presupuesto máximo en dólares ($) indicado por el usuario.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      budget: {
        type: Type.NUMBER,
        description: 'Presupuesto máximo disponible del usuario en dólares ($).',
      },
      goal: {
        type: Type.STRING,
        description: 'Objetivo o uso deseado (ej: estudio, fotografía, streaming, setup completo).',
      },
      category: {
        type: Type.STRING,
        description: 'Categoría preferida opcional: all, laptops, smartphones, cameras, accessories.',
      },
      selectedProductIds: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Lista de IDs de productos elegidos cuya suma sea menor o igual al presupuesto.',
      },
    },
    required: ['budget'],
  },
};

const FUNCTION_DECLARATIONS = [searchProductsTool, recommendByBudgetTool];

function buildCatalogPromptText() {
  return CATALOG.map((p) => {
    const specsText = p.specs.map((s) => `${s.label}: ${s.value}`).join(' | ');
    const discount = p.discountPercent ? ` (-${p.discountPercent}%, antes $${p.oldPrice})` : '';
    return `- ID: ${p.id} | Nombre: ${p.name} | Marca: ${p.brand} | Categoría: ${p.category} | Precio: $${p.price}${discount} | Rating: ${p.rating} (${p.reviewCount} reseñas) | Stock: ${p.stock} | Resumen: ${p.shortDescription} | Specs: ${specsText}`;
  }).join('\n');
}

function searchCatalogFallback(params) {
  const q = (params.query || '').trim().toLowerCase();
  const cat = params.category && params.category !== 'all' ? params.category : null;

  return CATALOG.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (typeof params.maxPrice === 'number' && p.price > params.maxPrice) return false;
    if (params.onlyDeals && !p.discountPercent && !p.isHotDeal) return false;
    if (!q) return true;
    const haystack = [
      p.name,
      p.brand,
      p.category,
      p.shortDescription,
      ...p.specs.map((s) => `${s.label} ${s.value}`),
    ]
      .join(' ')
      .toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    return terms.some((t) => haystack.includes(t));
  }).slice(0, 4);
}

function normalizeValidProductIds(ids) {
  if (!Array.isArray(ids)) return [];
  const seen = new Set();
  const matched = [];
  for (const rawId of ids) {
    if (typeof rawId !== 'string') continue;
    const item = CATALOG_BY_ID.get(rawId);
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      matched.push(item);
    }
  }
  return matched;
}

function executeToolCall(name, args, recommendedIds) {
  if (name === 'search_products') {
    const explicit = normalizeValidProductIds(args.productIds);
    const query = typeof args.query === 'string' ? args.query : '';
    const category = typeof args.category === 'string' ? args.category : 'all';
    const maxPrice = typeof args.maxPrice === 'number' ? args.maxPrice : undefined;
    const onlyDeals = args.onlyDeals === true;

    const results =
      explicit.length > 0
        ? explicit.filter((p) => (typeof maxPrice === 'number' ? p.price <= maxPrice : true) &&
            (category === 'all' || p.category === category) &&
            (!onlyDeals || p.discountPercent || p.isHotDeal)).slice(0, 4)
        : searchCatalogFallback({ query, category, maxPrice, onlyDeals });

    for (const item of results) {
      recommendedIds.add(item.id);
    }

    return {
      count: results.length,
      products: results.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        category: p.category,
        stock: p.stock,
      })),
    };
  }

  if (name === 'recommend_by_budget') {
    const budget = typeof args.budget === 'number' && args.budget > 0 ? args.budget : 0;
    const category = typeof args.category === 'string' ? args.category : 'all';
    const matches = (p) => (category === 'all' || p.category === category) && p.price <= budget;
    const explicit = normalizeValidProductIds(args.selectedProductIds).filter(matches);
    const candidates = explicit.length ? explicit : CATALOG.filter(matches).sort((a, b) => b.price - a.price);
    const chosen = [];
    let running = 0;
    for (const product of candidates) {
      if (chosen.length === 4) break;
      if (running + product.price <= budget) {
        chosen.push(product);
        running += product.price;
      }
    }
    for (const p of chosen) {
      recommendedIds.add(p.id);
    }

    const cheapest = [...CATALOG].sort((a, b) => a.price - b.price)[0];
    const comboTotal = chosen.reduce((sum, p) => sum + p.price, 0);

    return {
      budget,
      foundCount: chosen.length,
      chosenProducts: chosen.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        category: p.category,
        stock: p.stock,
      })),
      combinedTotal: comboTotal,
      remainingBudget: Math.max(0, budget - comboTotal),
      cheapestProductInStore: cheapest ? { id: cheapest.id, name: cheapest.name, price: cheapest.price } : null,
    };
  }

  return { error: 'Herramienta no permitida.' };
}

function validMessage(message) {
  return message && typeof message === 'object' &&
    (message.role === 'user' || message.role === 'assistant') &&
    typeof message.text === 'string' && message.text.length <= 1500 &&
    message.text.trim().length > 0;
}

export async function handleAssistantRequest(body) {
  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 16 ||
      !messages.every(validMessage) || messages.at(-1).role !== 'user') {
    return { status: 400, payload: { error: 'Conversación inválida.' } };
  }

  if (!process.env.GEMINI_API_KEY) {
    return { status: 503, payload: { error: 'El asistente no está disponible en este momento.' } };
  }

  const systemInstruction = `Sos el asistente experto de compras de "Electro", una tienda de tecnología y hardware en español (rioplatense/neutro claro, amable, directo y preciso).

CATÁLOGO OFICIAL VERIFICADO (precios en dólares $):
${buildCatalogPromptText()}

CONDICIONES DE LA TIENDA:
- Envío asegurado sin cargo desde $200 ($18 debajo de $200).
- Hasta 12 cuotas sin interés con tarjetas bancarias seleccionadas y 6 cuotas sin interés en Laptops y Cámaras.
- 15% OFF adicional por Transferencia Bancaria.
- Medios de pago: Visa, Mastercard, Amex, Transferencia Bancaria, Mercado Pago y Efectivo contra entrega.
- Garantía oficial de 12 meses en todos los equipos.

REGLAS ESTRICTAS:
1. Respondé siempre en español claro y conciso (máximo 2-4 oraciones o lista breve sin markdown complejo).
2. Solo recomendá productos que existan en el CATÁLOGO OFICIAL arriba y respetá exactamente sus precios y stock.
3. Usá las herramientas de solo lectura para recomendar productos. Para compras o detalles, ofrecé las tarjetas oficiales. Nunca afirmes que modificaste el carrito.
4. Si el presupuesto del usuario es menor al producto más barato ($149), informalo con transparencia y sugerí la opción más cercana.
5. Nunca inventes precios, cuotas no listadas ni productos inexistentes.`;

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      retryOptions: { attempts: 1 },
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Client-supplied history is untrusted, including purported assistant turns.
  const contents = [{
    role: 'user',
    parts: [{ text: JSON.stringify(messages.map(({ role, text }) => ({
      speaker: role === 'assistant' ? 'respuesta previa no verificada' : 'usuario',
      text: text.trim(),
    }))) }],
  }];

  const recommendedIds = new Set();

  const signal = AbortSignal.timeout(12_000);
  try {
    let currentContents = [...contents];
    let finalReply = '';

    for (let round = 0; round < 3; round++) {
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
        contents: currentContents,
        config: {
          systemInstruction,
          abortSignal: signal,
          maxOutputTokens: 512,
          tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const candidateContent = response.candidates?.[0]?.content;
      const functionCalls = response.functionCalls;

      if (functionCalls && functionCalls.length > 0 && candidateContent) {
        if (functionCalls.length > 4) break;
        const responseParts = functionCalls.map((call) => {
          const result = executeToolCall(
            call.name ?? '',
            call.args ?? {},
            recommendedIds
          );
          return {
            functionResponse: {
              id: call.id,
              name: call.name ?? '',
              response: result,
            },
          };
        });

        currentContents = [
          ...currentContents,
          candidateContent,
          {
            role: 'user',
            parts: responseParts,
          },
        ];
        continue;
      }

      finalReply = (response.text ?? '').trim().slice(0, 1500);
      break;
    }

    if (!finalReply) {
      finalReply = 'Contame qué equipo estás buscando o qué presupuesto tenés.';
    }

    return {
      status: 200,
      payload: {
        reply: finalReply,
        recommendedProductIds: Array.from(recommendedIds).slice(0, 4),
      },
    };
  } catch (err) {
    const upstreamStatus = Number(err?.status);
    if (signal.aborted) {
      return { status: 504, payload: { error: 'El asistente tardó demasiado. Intentá nuevamente.' } };
    }
    if (upstreamStatus === 429) {
      return { status: 429, payload: { error: 'El asistente alcanzó su límite temporal.' } };
    }
    console.error('Assistant provider request failed', Number.isInteger(upstreamStatus) ? upstreamStatus : 'unknown');
    return { status: 503, payload: { error: 'El asistente no está disponible en este momento.' } };
  }
}
