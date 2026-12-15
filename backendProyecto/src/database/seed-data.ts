import { createHash } from 'crypto';
import type {
  VelaDbCategory,
  VelaIllustration,
  PaymentMethod,
  SaleStatus,
  StockMovementType,
  UserAccountStatus,
  UserRole,
} from '../entities';
import {
  fromLaPazParts,
  getLaPazParts,
  laPazDayRange,
} from '../common/utils/datetime';
import { toDbCategory, type VelaCategory } from '../common/utils/category';
import { mulberry32, pick } from '../common/utils/random';

export const DEMO_PASSWORD = 'eden2026';
export const LOW_STOCK_THRESHOLD = 6;
export const SEED_SALES_START = 1001;

export interface SeedUser {
  key: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  status: UserAccountStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface SeedVela {
  key: string;
  name: string;
  aroma: string;
  category: VelaDbCategory;
  description: string;
  notes: string[];
  price: number;
  stock: number;
  minStock: number;
  weightGrams: number;
  burnHours: number;
  color: string;
  illustration: VelaIllustration;
  featured: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SeedSaleItem {
  key: string;
  velaKey: string;
  nombreVela: string;
  category: VelaCategory;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface SeedSale {
  key: string;
  code: string;
  sellerKey: string;
  sellerName: string;
  total: number;
  paymentMethod: PaymentMethod;
  note: string;
  status: SaleStatus;
  voidedAt: Date | null;
  voidedByKey: string | null;
  voidedByName: string | null;
  createdAt: Date;
  items: SeedSaleItem[];
}

export interface SeedMovement {
  key: string;
  velaKey: string;
  userKey: string | null;
  type: StockMovementType;
  quantity: number;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  note: string | null;
  createdAt: Date;
}

export interface SeedData {
  users: SeedUser[];
  velas: SeedVela[];
  sales: SeedSale[];
  movements: SeedMovement[];
}

/**
 * UUID determinista para que un reinicio del seeder produzca los mismos IDs.
 * No necesita ser un UUID RFC válido: la columna es CHAR(36).
 */
export function seedUuid(key: string): string {
  const hex = createHash('sha1').update(`eden-velas:${key}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

interface VelaSeed {
  key: string;
  name: string;
  aroma: string;
  category: VelaCategory;
  description: string;
  notes: string[];
  price: number;
  stock: number;
  minStock?: number;
  weightGrams: number;
  burnHours: number;
  color: string;
  illustration: VelaIllustration;
  featured: boolean;
}

const VELA_SEEDS: VelaSeed[] = [
  {
    key: 'brisa-de-lavanda',
    name: 'Brisa de Lavanda',
    aroma: 'Lavanda y hierba buena',
    category: 'Relajante',
    description:
      'Una vela suave y envolvente, pensada para cerrar el día. La lavanda se mezcla con un toque de hierba buena y manzanilla para crear un ambiente de calma en el dormitorio o al final de una jornada larga.',
    notes: ['Lavanda', 'Hierba buena', 'Manzanilla'],
    price: 65,
    stock: 24,
    minStock: 8,
    weightGrams: 240,
    burnHours: 45,
    color: '#b7a4d4',
    illustration: 'jar',
    featured: true,
  },
  {
    key: 'vainilla-suave',
    name: 'Vainilla Suave',
    aroma: 'Vainilla y cashmere',
    category: 'Amaderado',
    description:
      'Cálida y cremosa, con un fondo de cashmere que deja una estela dulce sin ser empalagosa. Ideal para las noches frías de La Paz y para acompañar una lectura tranquila.',
    notes: ['Vainilla', 'Cashmere', 'Haba tonka'],
    price: 74.5,
    stock: 18,
    minStock: 8,
    weightGrams: 240,
    burnHours: 46,
    color: '#d8c0a0',
    illustration: 'single',
    featured: true,
  },
  {
    key: 'citrica-manana',
    name: 'Cítrica Mañana',
    aroma: 'Limón y menta',
    category: 'Energizante',
    description:
      'Una chispa de limón y menta para empezar el día con energía. Su aroma fresco despierta el ambiente de la cocina o del escritorio sin resultar invasivo.',
    notes: ['Limón', 'Menta', 'Hierba limón'],
    price: 62,
    stock: 30,
    minStock: 10,
    weightGrams: 235,
    burnHours: 42,
    color: '#b6d6ac',
    illustration: 'trio',
    featured: true,
  },
  {
    key: 'jardin-de-rosas',
    name: 'Jardín de Rosas',
    aroma: 'Rosa mosqueta',
    category: 'Romántico',
    description:
      'Rosa mosqueta con un velo de peonía: romántica, limpia y apenas dulce. Perfecta para regalar o para acompañar una cena íntima en casa.',
    notes: ['Rosa mosqueta', 'Peonía', 'Almizcle suave'],
    price: 89,
    stock: 12,
    weightGrams: 245,
    burnHours: 48,
    color: '#e0b3bf',
    illustration: 'jar',
    featured: true,
  },
  {
    key: 'cedro-nocturno',
    name: 'Cedro Nocturno',
    aroma: 'Cedro y vetiver',
    category: 'Amaderado',
    description:
      'Maderas secas y vetiver para un ambiente profundo, como el olor de un cuarto de libros. Una vela para conversaciones largas y noches de introspección.',
    notes: ['Cedro', 'Vetiver', 'Pimienta negra'],
    price: 82,
    stock: 9,
    weightGrams: 240,
    burnHours: 45,
    color: '#ab8466',
    illustration: 'single',
    featured: false,
  },
  {
    key: 'naranja-canela',
    name: 'Naranja & Canela',
    aroma: 'Naranja dulce y canela',
    category: 'Cítrico',
    description:
      'Naranja dulce, canela y un clavo apenas perceptible. Evoca las tardes de invierno y las bebidas calientes; llena la sala de un aroma cálido y hogareño.',
    notes: ['Naranja', 'Canela', 'Clavo de olor'],
    price: 68,
    stock: 21,
    weightGrams: 240,
    burnHours: 44,
    color: '#e3ad7e',
    illustration: 'trio',
    featured: false,
  },
  {
    key: 'eucalipto-sereno',
    name: 'Eucalipto Sereno',
    aroma: 'Eucalipto y romero',
    category: 'Energizante',
    description:
      'Eucalipto y romero con un fondo fresco de menta. Un aroma limpio que ayuda a renovar el aire del baño o del espacio de trabajo.',
    notes: ['Eucalipto', 'Romero', 'Menta'],
    price: 64,
    stock: 16,
    weightGrams: 235,
    burnHours: 43,
    color: '#a4c4b6',
    illustration: 'jar',
    featured: false,
  },
  {
    key: 'sandalo-de-altura',
    name: 'Sándalo de Altura',
    aroma: 'Sándalo y ámbar',
    category: 'Amaderado',
    description:
      'Sándalo cremoso, ámbar y un toque de musgo: una vela intensa y elegante para espacios amplios. Su estela permanece en el ambiente después de apagarla.',
    notes: ['Sándalo', 'Ámbar', 'Musgo'],
    price: 92,
    stock: 7,
    minStock: 5,
    weightGrams: 245,
    burnHours: 48,
    color: '#c0976e',
    illustration: 'single',
    featured: false,
  },
  {
    key: 'flor-de-azahar',
    name: 'Flor de Azahar',
    aroma: 'Azahar y neroli',
    category: 'Floral',
    description:
      'Azahar, neroli y jazmín en una composición luminosa y floral. Como abrir la ventana en primavera: fresca, femenina y serena.',
    notes: ['Azahar', 'Neroli', 'Jazmín'],
    price: 78,
    stock: 14,
    weightGrams: 240,
    burnHours: 45,
    color: '#ecdcb2',
    illustration: 'jar',
    featured: false,
  },
  {
    key: 'chocolate-vainilla',
    name: 'Chocolate & Vainilla',
    aroma: 'Cacao y vainilla',
    category: 'Romántico',
    description:
      'Cacao amargo y vainilla se encuentran en una vela golosa, cálida y reconfortante. Ideal para la sobremesa o para un rincón de lectura.',
    notes: ['Cacao', 'Vainilla', 'Avellana'],
    price: 71,
    stock: 11,
    minStock: 5,
    weightGrams: 240,
    burnHours: 44,
    color: '#b48670',
    illustration: 'trio',
    featured: false,
  },
  {
    key: 'menta-fresca',
    name: 'Menta Fresca',
    aroma: 'Menta y bergamota',
    category: 'Energizante',
    description:
      'Menta y bergamota con un final de limón: la vela más fresca de la casa. Perfecta para estudiar, trabajar o recibir visitas.',
    notes: ['Menta', 'Bergamota', 'Limón'],
    price: 55,
    stock: 26,
    weightGrams: 235,
    burnHours: 42,
    color: '#afd6cb',
    illustration: 'single',
    featured: false,
  },
  {
    key: 'incienso-andino',
    name: 'Incienso Andino',
    aroma: 'Incienso y palo santo',
    category: 'Amaderado',
    description:
      'Incienso, palo santo y mirra: un aroma ceremonial que conecta con las tardes de copal y las casas de altura. Para rituales pequeños y momentos de pausa.',
    notes: ['Incienso', 'Palo santo', 'Mirra'],
    price: 88,
    stock: 5,
    minStock: 4,
    weightGrams: 245,
    burnHours: 47,
    color: '#c5a686',
    illustration: 'jar',
    featured: false,
  },
];

const SALE_NOTES = [
  'Para regalo, con bolsa de papel.',
  'La clienta probó el aroma antes de llevar.',
  'Pedido para un cumpleaños.',
  'Venta en la feria, sector Litoral.',
  'Cliente recurrente del taller.',
  'Llevó dos unidades para regalo.',
  'Coordinamos entrega para el fin de semana.',
];

const PAYMENT_POOL: PaymentMethod[] = [
  'efectivo',
  'efectivo',
  'efectivo',
  'qr',
  'qr',
  'transferencia',
];

const DAY_MS = 24 * 60 * 60 * 1000;

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function buildUsers(now: Date): SeedUser[] {
  const created = new Date(now.getTime() - 120 * DAY_MS);
  const core: Array<Pick<SeedUser, 'username' | 'fullName' | 'role'>> = [
    { username: 'genesis', fullName: 'Genesis Perez', role: 'owner' },
    { username: 'mireya', fullName: 'Mireya Ticona', role: 'seller' },
    { username: 'rosa', fullName: 'Rosa Mamani', role: 'seller' },
  ];

  const users: SeedUser[] = core.map((account) => ({
    key: account.username,
    username: account.username,
    fullName: account.fullName,
    email: `${account.username}@edenvelas.bo`,
    role: account.role,
    active: true,
    status: 'approved',
    createdAt: created,
    updatedAt: created,
  }));

  const extras: Array<{
    username: string;
    fullName: string;
    status: UserAccountStatus;
    daysAgo: number;
  }> = [
    { username: 'valeria', fullName: 'Valeria Mamani', status: 'pending', daysAgo: 3 },
    { username: 'rosana', fullName: 'Rosa Nina', status: 'rejected', daysAgo: 2 },
  ];

  extras.forEach((extra) => {
    const createdAt = new Date(now.getTime() - extra.daysAgo * DAY_MS);
    users.push({
      key: extra.username,
      username: extra.username,
      fullName: extra.fullName,
      email: `${extra.username}@edenvelas.bo`,
      role: 'seller',
      active: extra.status !== 'rejected',
      status: extra.status,
      createdAt,
      updatedAt: createdAt,
    });
  });

  return users;
}

function buildVelas(now: Date): SeedVela[] {
  return VELA_SEEDS.map((seed, index) => {
    const created = new Date(now.getTime() - (45 - index) * DAY_MS);
    return {
      key: seed.key,
      name: seed.name,
      aroma: seed.aroma,
      category: toDbCategory(seed.category),
      description: seed.description,
      notes: seed.notes,
      price: seed.price,
      stock: seed.stock,
      minStock: seed.minStock ?? LOW_STOCK_THRESHOLD,
      weightGrams: seed.weightGrams,
      burnHours: seed.burnHours,
      color: seed.color.toLowerCase(),
      illustration: seed.illustration,
      featured: seed.featured,
      active: true,
      createdAt: created,
      updatedAt: created,
    };
  });
}

function buildSales(users: SeedUser[], velas: SeedVela[], now: Date): SeedSale[] {
  const sellers = users.filter((user) => user.role === 'seller');
  const owner = users.find((user) => user.role === 'owner');
  const random = mulberry32(20260524);
  const sales: SeedSale[] = [];
  const hourSlots = [9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 15, 16, 16, 17, 17, 18, 18, 19];
  const today = laPazDayRange(now);
  const nowTime = now.getTime();
  let codeNumber = SEED_SALES_START;

  for (let offset = 59; offset >= 0; offset -= 1) {
    const day = new Date(now.getTime() - offset * DAY_MS);
    const parts = getLaPazParts(day);
    const weekday = new Date(Date.UTC(parts.year, parts.month, parts.day)).getUTCDay();
    const isWeekend = weekday === 0 || weekday === 6;
    if (random() < 0.05) continue;

    const base = isWeekend ? 4 : 2;
    const dayCount = base + Math.floor(random() * 3);
    const isToday = laPazDayRange(day).dateKey === today.dateKey;

    for (let index = 0; index < dayCount; index += 1) {
      const hour = pick(hourSlots, random);
      const minute = Math.floor(random() * 12) * 5;
      const createdAt = fromLaPazParts(parts.year, parts.month, parts.day, hour, minute);
      if (createdAt.getTime() > nowTime) continue;
      if (isToday && hour > getLaPazParts(now).hour) continue;

      const seller = pick(sellers, random);
      const itemCount = 1 + Math.floor(random() * 3);
      const chosen = new Set<number>();
      const items: SeedSaleItem[] = [];
      for (let itemIndex = 0; itemIndex < itemCount; itemIndex += 1) {
        let velaIndex = Math.floor(random() * velas.length);
        let guard = 0;
        while (chosen.has(velaIndex) && guard < 20) {
          velaIndex = Math.floor(random() * velas.length);
          guard += 1;
        }
        if (chosen.has(velaIndex)) continue;
        chosen.add(velaIndex);
        const vela = velas[velaIndex];
        const quantity = random() < 0.08 ? 3 : random() < 0.28 ? 2 : 1;
        items.push({
          key: `sale-${codeNumber}-${vela.key}`,
          velaKey: vela.key,
          nombreVela: vela.name,
          category: seedCategoryOf(vela),
          quantity,
          unitPrice: vela.price,
          subtotal: roundMoney(vela.price * quantity),
        });
      }
      if (items.length === 0) continue;

      const total = roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0));
      const isVoided = offset > 1 && random() < 0.035;
      const voidedAt = isVoided
        ? new Date(Math.min(createdAt.getTime() + 60 * 60 * 1000, nowTime))
        : null;

      sales.push({
        key: `sale-${codeNumber}`,
        code: `V-${codeNumber}`,
        sellerKey: seller.key,
        sellerName: seller.fullName,
        total,
        paymentMethod: pick(PAYMENT_POOL, random),
        note: random() < 0.2 ? pick(SALE_NOTES, random) : '',
        status: isVoided ? 'voided' : 'completed',
        voidedAt,
        voidedByKey: isVoided ? (owner?.key ?? null) : null,
        voidedByName: isVoided ? (owner?.fullName ?? null) : null,
        createdAt,
        items,
      });
      codeNumber += 1;
    }
  }

  return sales.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

/** La categoría de la venta se guarda tal como la consume el frontend. */
function seedCategoryOf(vela: SeedVela): VelaCategory {
  const seed = VELA_SEEDS.find((item) => item.key === vela.key);
  return seed?.category ?? 'Relajante';
}

interface PendingMovement {
  velaKey: string;
  type: StockMovementType;
  delta: number;
  reason: string;
  note?: string;
  userKey?: string | null;
  createdAt: Date;
}

function buildMovements(
  users: SeedUser[],
  velas: SeedVela[],
  sales: SeedSale[],
  now: Date,
): SeedMovement[] {
  const owner = users.find((user) => user.role === 'owner');
  const pending: PendingMovement[] = [];

  velas.forEach((vela, index) => {
    if (index % 4 !== 0) return;
    pending.push({
      velaKey: vela.key,
      type: 'entrada',
      delta: 12,
      reason: 'Producción de taller',
      note: 'Tanda nueva elaborada en el taller de Munaypata.',
      userKey: owner?.key ?? null,
      createdAt: new Date(now.getTime() - (55 - index) * DAY_MS),
    });
    pending.push({
      velaKey: vela.key,
      type: 'salida',
      delta: -3,
      reason: 'Muestra para la feria',
      note: 'Unidades destinadas a probar el aroma en el puesto.',
      userKey: owner?.key ?? null,
      createdAt: new Date(now.getTime() - (48 - index) * DAY_MS),
    });
  });

  sales.forEach((sale) => {
    sale.items.forEach((item) => {
      pending.push({
        velaKey: item.velaKey,
        type: 'venta',
        delta: -item.quantity,
        reason: `Venta ${sale.code}`,
        userKey: sale.sellerKey,
        createdAt: sale.createdAt,
      });
      if (sale.status === 'voided' && sale.voidedAt) {
        pending.push({
          velaKey: item.velaKey,
          type: 'anulacion',
          delta: item.quantity,
          reason: `Anulación ${sale.code}`,
          userKey: sale.voidedByKey,
          createdAt: sale.voidedAt,
        });
      }
    });
  });

  const byVela = new Map<string, PendingMovement[]>();
  pending.forEach((movement) => {
    const list = byVela.get(movement.velaKey) ?? [];
    list.push(movement);
    byVela.set(movement.velaKey, list);
  });

  const movements: SeedMovement[] = [];
  let counter = 0;
  byVela.forEach((list, velaKey) => {
    const vela = velas.find((item) => item.key === velaKey);
    if (!vela) return;
    const net = list.reduce((sum, item) => sum + item.delta, 0);
    let previousStock = vela.stock - net;
    list
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .forEach((movement) => {
        const newStock = previousStock + movement.delta;
        counter += 1;
        movements.push({
          key: `movement-${counter}`,
          velaKey: vela.key,
          userKey: movement.userKey ?? null,
          type: movement.type,
          quantity: Math.abs(movement.delta),
          delta: movement.delta,
          previousStock,
          newStock,
          reason: movement.reason,
          note: movement.note ?? null,
          createdAt: movement.createdAt,
        });
        previousStock = newStock;
      });
  });

  return movements.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export function buildSeedData(now: Date = new Date()): SeedData {
  const users = buildUsers(now);
  const velas = buildVelas(now);
  const sales = buildSales(users, velas, now);
  return {
    users,
    velas,
    sales,
    movements: buildMovements(users, velas, sales, now),
  };
}
