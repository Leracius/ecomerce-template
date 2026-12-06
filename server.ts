import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import {
  type Content,
  type FunctionDeclaration,
  GoogleGenAI,
  type Part,
  ThinkingLevel,
  Type,
} from '@google/genai';

interface CatalogSpec {
  label: string;
  value: string;
}

interface CatalogProduct {
  id: string;
  name: string;
  brand: string;
  category: 'laptops' | 'smartphones' | 'cameras' | 'accessories';
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  isNew: boolean;
  isTopSelling: boolean;
  isHotDeal?: boolean;
  rating: number;
  reviewCount: number;
  stock: number;
  shortDescription: string;
  specs: CatalogSpec[];
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface CartItemContext {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

type AssistantAction =
  | { type: 'add_to_cart'; productId: string; quantity: number }
  | { type: 'open_product_details'; productId: string }
  | {
      type: 'filter_storefront';
      category: 'all' | 'laptops' | 'smartphones' | 'cameras' | 'accessories' | 'hot-deal';
      query?: string;
    }
  | { type: 'open_cart' };

const catalogPath = path.resolve(process.cwd(), 'src/data/catalog.json');
const CATALOG: CatalogProduct[] = JSON.parse(fs.readFileSync(catalogPath, 'utf-8')) as CatalogProduct[];
const CATALOG_BY_ID = new Map<string, CatalogProduct>(CATALOG.map((p) => [p.id, p]));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const searchProductsTool: FunctionDeclaration = {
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

const recommendByBudgetTool: FunctionDeclaration = {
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

const addToCartTool: FunctionDeclaration = {
  name: 'add_to_cart',
  description:
    'Agrega inmediatamente uno o más productos específicos del catálogo al carrito de compras del usuario cuando el usuario lo solicita explícitamente.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      productId: {
        type: Type.STRING,
        description: 'ID exacto del producto en el catálogo.',
      },
      quantity: {
        type: Type.NUMBER,
        description: 'Cantidad a agregar (por defecto 1).',
      },
    },
    required: ['productId'],
  },
};

const openProductDetailsTool: FunctionDeclaration = {
  name: 'open_product_details',
  description:
    'Abre el modal de vista rápida con todas las especificaciones técnicas, reseñas y stock de un producto específico.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      productId: {
        type: Type.STRING,
        description: 'ID exacto del producto del catálogo a inspeccionar.',
      },
    },
    required: ['productId'],
  },
};

const filterStorefrontTool: FunctionDeclaration = {
  name: 'filter_storefront',
  description:
    'Filtra o desplaza la tienda principal hacia una categoría o búsqueda para que el usuario vea los resultados directamente en la grilla de la tienda.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        description: 'Categoría destino: all, laptops, smartphones, cameras, accessories o hot-deal.',
      },
      query: {
        type: Type.STRING,
        description: 'Texto opcional para filtrar el buscador principal de la tienda.',
      },
    },
    required: ['category'],
  },
};

const openCartTool: FunctionDeclaration = {
  name: 'open_cart',
  description: 'Abre el panel lateral del carrito de compras para que el usuario revise su pedido o finalice la compra.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: {
        type: Type.STRING,
        description: 'Motivo breve para abrir el carrito.',
      },
    },
  },
};

const FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  searchProductsTool,
  recommendByBudgetTool,
  addToCartTool,
  openProductDetailsTool,
  filterStorefrontTool,
  openCartTool,
];

function buildCatalogPromptText(): string {
  return CATALOG.map((p) => {
    const specsText = p.specs.map((s) => `${s.label}: ${s.value}`).join(' | ');
    const discount = p.discountPercent ? ` (-${p.discountPercent}%, antes $${p.oldPrice})` : '';
    return `- ID: ${p.id} | Nombre: ${p.name} | Marca: ${p.brand} | Categoría: ${p.category} | Precio: $${p.price}${discount} | Rating: ${p.rating} (${p.reviewCount} reseñas) | Stock: ${p.stock} | Resumen: ${p.shortDescription} | Specs: ${specsText}`;
  }).join('\n');
}

function searchCatalogFallback(params: {
  query?: string;
  category?: string;
  maxPrice?: number;
  onlyDeals?: boolean;
}): CatalogProduct[] {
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

function normalizeValidProductIds(ids: unknown): CatalogProduct[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<string>();
  const matched: CatalogProduct[] = [];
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

function executeToolCall(
  name: string,
  args: Record<string, unknown>,
  actions: AssistantAction[],
  recommendedIds: Set<string>
): Record<string, unknown> {
  if (name === 'search_products') {
    const explicit = normalizeValidProductIds(args.productIds);
    const query = typeof args.query === 'string' ? args.query : '';
    const category = typeof args.category === 'string' ? args.category : 'all';
    const maxPrice = typeof args.maxPrice === 'number' ? args.maxPrice : undefined;
    const onlyDeals = Boolean(args.onlyDeals);

    const results =
      explicit.length > 0
        ? explicit.filter((p) => (typeof maxPrice === 'number' ? p.price <= maxPrice : true)).slice(0, 4)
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
    const explicit = normalizeValidProductIds(args.selectedProductIds).filter(
      (p) => p.price <= budget
    );

    let chosen: CatalogProduct[] = [];
    if (explicit.length > 0) {
      let running = 0;
      for (const p of explicit) {
        if (running + p.price <= budget) {
          chosen.push(p);
          running += p.price;
        }
      }
      if (chosen.length === 0) {
        chosen = [explicit[0]];
      }
    } else {
      chosen = CATALOG.filter(
        (p) => (category === 'all' || p.category === category) && p.price <= budget
      )
        .sort((a, b) => b.price - a.price)
        .slice(0, 4);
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

  if (name === 'add_to_cart') {
    const productId = typeof args.productId === 'string' ? args.productId : '';
    const product = CATALOG_BY_ID.get(productId);
    if (!product) {
      return { success: false, error: 'Producto no encontrado en el catálogo.' };
    }
    if (product.stock <= 0) {
      return { success: false, error: `${product.name} está sin stock actualmente.` };
    }
    const rawQty = typeof args.quantity === 'number' && Number.isFinite(args.quantity) ? Math.round(args.quantity) : 1;
    const quantity = Math.max(1, Math.min(product.stock, rawQty));

    actions.push({ type: 'add_to_cart', productId: product.id, quantity });
    recommendedIds.add(product.id);

    return {
      success: true,
      productId: product.id,
      productName: product.name,
      quantity,
      unitPrice: product.price,
      subtotalAdded: product.price * quantity,
    };
  }

  if (name === 'open_product_details') {
    const productId = typeof args.productId === 'string' ? args.productId : '';
    const product = CATALOG_BY_ID.get(productId);
    if (!product) {
      return { success: false, error: 'Producto no encontrado para abrir detalles.' };
    }
    actions.push({ type: 'open_product_details', productId: product.id });
    recommendedIds.add(product.id);

    return {
      success: true,
      productId: product.id,
      productName: product.name,
      price: product.price,
    };
  }

  if (name === 'filter_storefront') {
    const allowed = new Set(['all', 'laptops', 'smartphones', 'cameras', 'accessories', 'hot-deal']);
    const rawCat = typeof args.category === 'string' ? args.category : 'all';
    const category = (allowed.has(rawCat) ? rawCat : 'all') as
      | 'all'
      | 'laptops'
      | 'smartphones'
      | 'cameras'
      | 'accessories'
      | 'hot-deal';
    const query = typeof args.query === 'string' ? args.query.slice(0, 80) : undefined;

    actions.push({ type: 'filter_storefront', category, query });
    return { success: true, category, query: query || '' };
  }

  if (name === 'open_cart') {
    actions.push({ type: 'open_cart' });
    return { success: true };
  }

  return { success: false, error: `Herramienta desconocida: ${name}` };
}

function getFriendlyGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message: 'No se pudo autenticar con Gemini. Verificá tu clave en el panel Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'Se alcanzó temporalmente el límite de consultas del asistente. Intentá nuevamente en unos segundos.',
    };
  }
  return {
    status: 500,
    message: 'Hubo un problema al consultar el asistente de compras. Por favor intentá de nuevo.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assistant', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Falta configurar GEMINI_API_KEY en el panel Settings > Secrets para usar el asistente.',
      });
      return;
    }

    const body = req.body as {
      messages?: unknown;
      cartSummary?: { count?: number; subtotal?: number; items?: CartItemContext[] };
    };

    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Se requiere al menos un mensaje para el asistente.' });
      return;
    }

    const sanitizedMessages: IncomingMessage[] = body.messages
      .slice(-16)
      .filter((m): m is IncomingMessage => {
        if (!m || typeof m !== 'object') return false;
        const candidate = m as Record<string, unknown>;
        return (
          (candidate.role === 'user' || candidate.role === 'assistant') &&
          typeof candidate.text === 'string' &&
          candidate.text.trim().length > 0
        );
      })
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 1500),
      }));

    if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'El último mensaje debe ser del usuario.' });
      return;
    }

    const cartItemsText = Array.isArray(body.cartSummary?.items) && body.cartSummary.items.length > 0
      ? body.cartSummary.items
          .slice(0, 20)
          .map((i) => `${i.quantity}x ${i.name} ($${i.price} c/u)`)
          .join(', ')
      : 'Carrito vacío';

    const systemInstruction = `Sos el asistente experto de compras de "Electro", una tienda de tecnología y hardware en español (rioplatense/neutro claro, amable, directo y preciso).

CATÁLOGO OFICIAL VERIFICADO (precios en dólares $):
${buildCatalogPromptText()}

CONDICIONES DE LA TIENDA:
- Envío asegurado sin cargo desde $200 ($18 debajo de $200).
- Hasta 12 cuotas sin interés con tarjetas bancarias seleccionadas y 6 cuotas sin interés en Laptops y Cámaras.
- 15% OFF adicional por Transferencia Bancaria.
- Medios de pago: Visa, Mastercard, Amex, Transferencia Bancaria, Mercado Pago y Efectivo contra entrega.
- Garantía oficial de 12 meses en todos los equipos.

ESTADO ACTUAL DEL CARRITO DEL USUARIO:
- Ítems: ${cartItemsText}
- Subtotal: $${Number(body.cartSummary?.subtotal || 0)}

REGLAS ESTRICTAS:
1. Respondé siempre en español claro y conciso (máximo 2-4 oraciones o lista breve sin markdown complejo).
2. Solo recomendá productos que existan en el CATÁLOGO OFICIAL arriba y respetá exactamente sus precios y stock.
3. Cuando el usuario busque productos, pida recomendaciones por presupuesto ("por la plata que tengo", "tengo $X"), pida agregar al carrito, pida ver más detalles de un producto, o pida filtrar la tienda/abrir el carrito, USÁ SIEMPRE las herramientas disponibles en lugar de responder solo texto.
4. Si el presupuesto del usuario es menor al producto más barato ($149), informalo con transparencia y sugerí la opción más cercana.
5. Nunca inventes precios, cuotas no listadas ni productos inexistentes.`;

    const contents: Content[] = sanitizedMessages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }));

    const actions: AssistantAction[] = [];
    const recommendedIds = new Set<string>();

    try {
      let currentContents = [...contents];
      let finalReply = '';

      for (let round = 0; round < 3; round++) {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: currentContents,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });

        const candidateContent = response.candidates?.[0]?.content;
        const functionCalls = response.functionCalls;

        if (functionCalls && functionCalls.length > 0 && candidateContent) {
          const responseParts: Part[] = functionCalls.map((call) => {
            const result = executeToolCall(
              call.name ?? '',
              (call.args ?? {}) as Record<string, unknown>,
              actions,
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

        finalReply = (response.text ?? '').trim();
        break;
      }

      if (!finalReply) {
        finalReply =
          actions.length > 0
            ? 'Listo, ejecuté esa acción en la tienda por vos.'
            : 'Contame qué equipo estás buscando o de qué presupuesto disponés para ayudarte.';
      }

      res.json({
        reply: finalReply,
        actions,
        recommendedProductIds: Array.from(recommendedIds).slice(0, 4),
      });
    } catch (err) {
      console.error('Error en /api/assistant:', err);
      const friendly = getFriendlyGeminiError(err);
      res.status(friendly.status).json({ error: friendly.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Electro server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
