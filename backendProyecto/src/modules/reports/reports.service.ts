import { BadRequestException, Injectable, StreamableFile } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  saleItemCategory,
  toVelaDto,
  toSaleDto,
  type VelaDto,
  type SaleDto,
} from '../../common/mappers';
import {
  enumerateDateKeys,
  formatDateKeyLong,
  formatDateKeyShort,
  formatHourLabel,
  formatMonthLabel,
  getLaPazParts,
  laPazDateKey,
  laPazDayRange,
  laPazDayRangeFromKey,
  laPazMonthRange,
  previousPeriod,
} from '../../common/utils/datetime';
import { roundMoney } from '../../common/utils/money';
import { Vela, Sale, SaleItem, type PaymentMethod } from '../../entities';
import type { ReportQueryDto } from './dto/reports.dto';

const DAY_MS = 24 * 60 * 60 * 1000;
const PAYMENT_METHODS: PaymentMethod[] = ['efectivo', 'qr', 'transferencia'];
const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  qr: 'QR',
  transferencia: 'Transferencia',
};

interface ReportMetricDto {
  totalSold: number;
  salesCount: number;
  averageTicket: number;
  candlesSold: number;
}

interface ReportPeriodDto {
  from: string;
  to: string;
  label: string;
}

interface ComparisonDto {
  current: ReportMetricDto;
  previous: ReportMetricDto;
  totalSoldPct: number | null;
  salesCountPct: number | null;
  averageTicketPct: number | null;
}

interface SalesByDayDto {
  date: string;
  label: string;
  total: number;
  count: number;
}

interface TopVelaDto {
  candleId: string;
  name: string;
  category: string;
  quantity: number;
  total: number;
}

interface SalesByHourDto {
  hour: number;
  label: string;
  total: number;
  count: number;
}

interface SalesBySellerDto {
  sellerId: string;
  sellerName: string;
  salesCount: number;
  quantity: number;
  total: number;
}

interface SalesByCategoryDto {
  category: string;
  quantity: number;
  total: number;
}

interface SalesByPaymentMethodDto {
  method: PaymentMethod;
  label: string;
  count: number;
  total: number;
}

export interface ReportDto {
  period: ReportPeriodDto;
  previousPeriod: ReportPeriodDto;
  summary: ReportMetricDto;
  comparison: ComparisonDto;
  salesByDay: SalesByDayDto[];
  topCandles: TopVelaDto[];
  salesByHour: SalesByHourDto[];
  bySeller: SalesBySellerDto[];
  byCategory: SalesByCategoryDto[];
  byPaymentMethod: SalesByPaymentMethodDto[];
  lowStock: VelaDto[];
  generatedAt: string;
}

export interface DashboardDto {
  today: ReportMetricDto;
  month: ReportMetricDto;
  lowStock: VelaDto[];
  activeCandles: number;
  totalCandles: number;
  recentSales: SaleDto[];
  todayBySeller: SalesBySellerDto[];
}

interface ResolvedPeriod {
  start: Date;
  end: Date;
  label: string;
}

interface LoadedSale {
  sale: Sale;
  items: SaleItem[];
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Sale) private readonly sales: Repository<Sale>,
    @InjectRepository(SaleItem) private readonly saleItems: Repository<SaleItem>,
    @InjectRepository(Vela) private readonly velas: Repository<Vela>,
  ) {}

  async getDashboard(): Promise<DashboardDto> {
    const todayRange = laPazDayRange();
    const monthRange = laPazMonthRange();
    const [todaySales, monthSales, velas, recent] = await Promise.all([
      this.completedSales(todayRange.start, todayRange.end),
      this.completedSales(monthRange.start, monthRange.end),
      this.velas.find(),
      this.sales.find({ order: { createdAt: 'DESC' }, take: 6 }),
    ]);

    return {
      today: this.metricOf(todaySales),
      month: this.metricOf(monthSales),
      lowStock: this.lowStockOf(velas),
      activeCandles: velas.filter((vela) => vela.active).length,
      totalCandles: velas.length,
      recentSales: await this.withItems(recent),
      todayBySeller: this.groupBySeller(todaySales),
    };
  }

  async getReport(query: ReportQueryDto): Promise<ReportDto> {
    const period = this.resolvePeriod(query);
    const previousRange = previousPeriod(period.start, period.end);
    const [currentSales, previousSales, velas] = await Promise.all([
      this.completedSales(period.start, period.end),
      this.completedSales(previousRange.start, previousRange.end),
      this.velas.find(),
    ]);

    const summary = this.metricOf(currentSales);
    const previousSummary = this.metricOf(previousSales);

    const dayKeys = enumerateDateKeys(period.start, period.end);
    const byDayMap = new Map<string, SalesByDayDto>();
    dayKeys.forEach((key) => {
      byDayMap.set(key, {
        date: key,
        label: formatDateKeyShort(key),
        total: 0,
        count: 0,
      });
    });
    currentSales.forEach(({ sale }) => {
      const entry = byDayMap.get(laPazDateKey(sale.createdAt));
      if (entry) {
        entry.total = roundMoney(entry.total + Number(sale.total));
        entry.count += 1;
      }
    });

    const velaMap = new Map<string, TopVelaDto>();
    currentSales.forEach(({ items }) => {
      items.forEach((item) => {
        const entry = velaMap.get(item.velaId) ?? {
          candleId: item.velaId,
          name: item.nombreVela,
          category: saleItemCategory(item.category),
          quantity: 0,
          total: 0,
        };
        entry.quantity += item.quantity;
        entry.total = roundMoney(entry.total + Number(item.subtotal));
        velaMap.set(item.velaId, entry);
      });
    });
    const topCandles = [...velaMap.values()]
      .sort((a, b) => b.quantity - a.quantity || b.total - a.total)
      .slice(0, 8);

    const hourMap = new Map<number, SalesByHourDto>();
    for (let hour = 8; hour <= 21; hour += 1) {
      hourMap.set(hour, { hour, label: formatHourLabel(hour), total: 0, count: 0 });
    }
    currentSales.forEach(({ sale }) => {
      const entry = hourMap.get(getLaPazParts(sale.createdAt).hour);
      if (entry) {
        entry.total = roundMoney(entry.total + Number(sale.total));
        entry.count += 1;
      }
    });

    const categoryMap = new Map<string, SalesByCategoryDto>();
    currentSales.forEach(({ items }) => {
      items.forEach((item) => {
        const category = saleItemCategory(item.category);
        const entry = categoryMap.get(category) ?? {
          category,
          quantity: 0,
          total: 0,
        };
        entry.quantity += item.quantity;
        entry.total = roundMoney(entry.total + Number(item.subtotal));
        categoryMap.set(category, entry);
      });
    });

    const byPaymentMethod: SalesByPaymentMethodDto[] = PAYMENT_METHODS.map((method) => {
      const matching = currentSales.filter(({ sale }) => sale.paymentMethod === method);
      return {
        method,
        label: PAYMENT_LABELS[method],
        count: matching.length,
        total: roundMoney(
          matching.reduce((sum, { sale }) => sum + Number(sale.total), 0),
        ),
      };
    });

    const previousPeriodDto: ReportPeriodDto = {
      from: previousRange.start.toISOString(),
      to: previousRange.end.toISOString(),
      label: `${formatDateKeyShort(laPazDateKey(previousRange.start))} – ${formatDateKeyShort(
        laPazDateKey(previousRange.end),
      )}`,
    };

    return {
      period: {
        from: period.start.toISOString(),
        to: period.end.toISOString(),
        label: period.label,
      },
      previousPeriod: previousPeriodDto,
      summary,
      comparison: this.buildComparison(summary, previousSummary),
      salesByDay: [...byDayMap.values()],
      topCandles,
      salesByHour: [...hourMap.values()],
      bySeller: this.groupBySeller(currentSales),
      byCategory: [...categoryMap.values()].sort((a, b) => b.total - a.total),
      byPaymentMethod,
      lowStock: this.lowStockOf(velas),
      generatedAt: new Date().toISOString(),
    };
  }

  private resolvePeriod(query: ReportQueryDto): ResolvedPeriod {
    if (query.range === 'day') {
      const range = laPazDayRange();
      return {
        start: range.start,
        end: range.end,
        label: `Hoy · ${formatDateKeyLong(range.dateKey)}`,
      };
    }

    if (query.range === 'month') {
      const range = laPazMonthRange();
      return {
        start: range.start,
        end: range.end,
        label: formatMonthLabel(range.start.toISOString()),
      };
    }

    const fromRange = query.from ? laPazDayRangeFromKey(query.from) : null;
    const toRange = query.to ? laPazDayRangeFromKey(query.to) : null;
    if (!fromRange || !toRange) {
      throw new BadRequestException(
        'Selecciona una fecha inicial y una fecha final válidas.',
      );
    }
    if (fromRange.start.getTime() > toRange.start.getTime()) {
      throw new BadRequestException(
        'La fecha inicial no puede ser posterior a la fecha final.',
      );
    }
    const days = Math.floor(
      (toRange.start.getTime() - fromRange.start.getTime()) / DAY_MS,
    );
    if (days > 366) {
      throw new BadRequestException(
        'El rango personalizado puede abarcar como máximo un año.',
      );
    }
    return {
      start: fromRange.start,
      end: toRange.end,
      label: `${formatDateKeyShort(fromRange.dateKey)} – ${formatDateKeyShort(toRange.dateKey)}`,
    };
  }

  private async completedSales(start: Date, end: Date): Promise<LoadedSale[]> {
    const rows = await this.sales
      .createQueryBuilder('sale')
      .where('sale.status = :status', { status: 'completed' })
      .andWhere('sale.createdAt >= :start', { start })
      .andWhere('sale.createdAt <= :end', { end })
      .orderBy('sale.createdAt', 'ASC')
      .getMany();
    return this.loadItems(rows);
  }

  private async withItems(rows: Sale[]): Promise<SaleDto[]> {
    const loaded = await this.loadItems(rows);
    return loaded.map(({ sale, items }) => toSaleDto(sale, items));
  }

  private async loadItems(rows: Sale[]): Promise<LoadedSale[]> {
    if (rows.length === 0) return [];
    const items = await this.saleItems.find({
      where: { saleId: In(rows.map((sale) => sale.id)) },
    });
    const bySale = new Map<string, SaleItem[]>();
    items.forEach((item) => {
      const list = bySale.get(item.saleId) ?? [];
      list.push(item);
      bySale.set(item.saleId, list);
    });
    return rows.map((sale) => ({ sale, items: bySale.get(sale.id) ?? [] }));
  }

  private metricOf(sales: LoadedSale[]): ReportMetricDto {
    const totalSold = roundMoney(
      sales.reduce((sum, { sale }) => sum + Number(sale.total), 0),
    );
    const salesCount = sales.length;
    const candlesSold = sales.reduce(
      (sum, { items }) => sum + items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0,
    );
    return {
      totalSold,
      salesCount,
      candlesSold,
      averageTicket: salesCount > 0 ? roundMoney(totalSold / salesCount) : 0,
    };
  }

  private buildComparison(
    current: ReportMetricDto,
    previous: ReportMetricDto,
  ): ComparisonDto {
    return {
      current,
      previous,
      totalSoldPct: this.pctChange(current.totalSold, previous.totalSold),
      salesCountPct: this.pctChange(current.salesCount, previous.salesCount),
      averageTicketPct: this.pctChange(current.averageTicket, previous.averageTicket),
    };
  }

  private pctChange(current: number, previous: number): number | null {
    if (previous === 0) return current === 0 ? 0 : null;
    return ((current - previous) / previous) * 100;
  }

  private groupBySeller(sales: LoadedSale[]): SalesBySellerDto[] {
    const map = new Map<string, SalesBySellerDto>();
    sales.forEach(({ sale, items }) => {
      const sellerId = sale.sellerId ?? '';
      const current = map.get(sellerId) ?? {
        sellerId,
        sellerName: sale.sellerName,
        salesCount: 0,
        quantity: 0,
        total: 0,
      };
      current.salesCount += 1;
      current.quantity += items.reduce((sum, item) => sum + item.quantity, 0);
      current.total = roundMoney(current.total + Number(sale.total));
      map.set(sellerId, current);
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  }

  private lowStockOf(velas: Vela[]): VelaDto[] {
    return velas
      .filter(
        (vela) =>
          !vela.deletedAt && vela.active && vela.stock <= vela.minStock,
      )
      .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, 'es'))
      .map(toVelaDto);
  }

  async exportPdf(query: ReportQueryDto): Promise<StreamableFile> {
    const report = await this.getReport(query);
    return this.generatePdf(report);
  }

  private async generatePdf(report: ReportDto): Promise<StreamableFile> {
    // PDFKit solo se necesita al exportar un reporte; cargarlo aquí reduce la
    // memoria que usa el proceso durante el arranque.
    const { default: PDFKit } = await import('pdfkit');
    const formatMoneda = (valor: number) => roundMoney(valor);
    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFKit({
        margin: 40,
        size: 'A4',
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('error', (err) => reject(err));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc.fontSize(20).text('Reporte de Ventas', { align: 'center' });
      doc.moveDown(2);

      // Period info
      doc
        .fontSize(12)
        .text(`Periodo: ${report.period.label}`, { align: 'center' });
      doc
        .fontSize(12)
        .text(`Generado: ${new Date(report.generatedAt).toLocaleString()}`, {
          align: 'center',
        });
      doc.moveDown(2);

      // Summary
      doc.fontSize(14).text('Resumen', { underline: true });
      doc.moveDown();
      doc.fontSize(12).text(`Total vendido: ${formatMoneda(report.summary.totalSold)}`);
      doc.fontSize(12).text(`Número de ventas: ${report.summary.salesCount}`);
      doc.fontSize(12).text(`Ticket promedio: ${formatMoneda(report.summary.averageTicket)}`);
      doc.moveDown();

      // Sales by day
      doc.fontSize(14).text('Ventas por día', { underline: true });
      doc.moveDown();
      report.salesByDay.forEach((item) => {
        doc.fontSize(12).text(`${item.label}: ${formatMoneda(item.total)} (${item.count} ventas)`);
      });
      doc.moveDown();

      // Top velas
      doc.fontSize(14).text('Velas más vendidas', { underline: true });
      doc.moveDown();
      report.topCandles.forEach((vela, index) => {
        doc.fontSize(12).text(`${index + 1}. ${vela.name} - ${vela.quantity} velas - ${formatMoneda(vela.total)}`);
      });
      doc.moveDown();

      // By seller
      doc.fontSize(14).text('Ventas por vendedora', { underline: true });
      doc.moveDown();
      report.bySeller.forEach((seller) => {
        doc.fontSize(12).text(
          `${seller.sellerName}: ${seller.quantity} velas - ${formatMoneda(seller.total)} (${seller.salesCount} ventas)`,
        );
      });
      doc.moveDown();

      // By category
      doc.fontSize(14).text('Ventas por categoría', { underline: true });
      doc.moveDown();
      report.byCategory.forEach((category) => {
        doc.fontSize(12).text(`${category.category}: ${formatMoneda(category.total)}`);
      });
      doc.moveDown();

      // By payment method
      doc.fontSize(14).text('Ventas por método de pago', { underline: true });
      doc.moveDown();
      report.byPaymentMethod.forEach((method) => {
        doc.fontSize(12).text(`${method.label}: ${method.count} ventas - ${formatMoneda(method.total)}`);
      });

      doc.end();
    });

    const filename = `reporte_ventas_${new Date().toISOString()}.pdf`;
    return new StreamableFile(buffer, {
      type: 'application/pdf',
    });
  }
}
