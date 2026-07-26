import {HttpUtils} from "../utils/http-utils";
import {CommonUtils} from "../utils/common-utils";
import type {FilterParamsType} from "../types/filter-params.type";
import type {DefaultResponseType} from "../types/default-response.type";
import type {OperationsResponseType} from "../types/operations-response.type";
import Chart from 'chart.js/auto';
import type { ChartData, ChartOptions } from 'chart.js/auto';

export class MainPage {

    private dateFromInputElements: HTMLInputElement | null;
    private dateToInputElements: HTMLInputElement | null;
    private filterButtonElements: NodeListOf<Element>;
    private filterParams: FilterParamsType;
    private operations: OperationsResponseType[] | null  = null;
    private incomeData: ChartData<'pie'> | null = null;
    private expenseData: ChartData<'pie'> | null = null;
    private incomeChart: Chart | null = null;
    private expenseChart: Chart | null = null;

    constructor() {
        this.dateFromInputElements = document.getElementById('dateFrom') as HTMLInputElement;
        this.dateToInputElements = document.getElementById('dateTo') as HTMLInputElement;;
        this.filterButtonElements = document.querySelectorAll('.form .btn');

        this.filterParams = {
            period: 'all'
        };

        this.dateFromInputElements.setAttribute('disabled', 'true');
        this.dateFromInputElements.style.cursor = 'not-allowed'
        this.dateToInputElements.setAttribute('disabled', 'true');
        this.dateToInputElements.style.cursor = 'not-allowed'

        for (const button of this.filterButtonElements) {
            button.addEventListener('click', (e: Event) => {



                if (this.dateToInputElements && this.dateFromInputElements) {
                    this.dateToInputElements.value = '';
                    this.dateFromInputElements.value = '';
                    this.dateFromInputElements.setAttribute('disabled', 'true');
                    this.dateFromInputElements.style.cursor = 'not-allowed';
                    this.dateToInputElements.setAttribute('disabled', 'true');
                    this.dateToInputElements.style.cursor = 'not-allowed';
                }
                e.preventDefault();

                // Снимаем active со всех кнопок фильтра
                for (const btn of this.filterButtonElements) {
                    btn.classList.remove('active');
                }
                if (e.target) {
                    (e.target as HTMLElement).classList.add('active');
                }

                this.filterParams.period = button.getAttribute('period') as string;

                if (this.filterParams.period === 'interval') {

                    if (this.dateFromInputElements && this.dateToInputElements) {
                        this.dateFromInputElements.removeAttribute('disabled');
                        this.dateFromInputElements.style.cursor = 'pointer';
                        this.dateToInputElements.removeAttribute('disabled');
                        this.dateToInputElements.style.cursor = 'pointer';
                    }

                    let dateFrom: string = '';
                    let dateTo: string = '';
                    if (this.dateToInputElements && this.dateFromInputElements) {
                        dateFrom = this.dateFromInputElements.value;
                        dateTo = this.dateToInputElements.value;
                    }

                    // Если обе даты уже заполнены - сразу делаем запрос
                    if (dateFrom && dateTo) {
                        this.filterParams.dateFrom = dateFrom;
                        this.filterParams.dateTo = dateTo;
                        this.getOperations().then();
                    }
                    // Иначе ждём ввода дат (запрос сработает через обработчик change)
                } else {
                    // Для других периодов сразу делаем запрос
                    this.getOperations().then();
                }
            });
        }

        // Обработчик изменения дат для периода interval
        this.dateFromInputElements.addEventListener('change', this.handleDateChange.bind(this));
        this.dateToInputElements.addEventListener('change', this.handleDateChange.bind(this));


        CommonUtils.initCalendar();

        this.getOperations().then;
    }

    private handleDateChange(): void {
        const activeButton = document.querySelector('.btn.active[period="interval"]');
        if (!activeButton) return;

        let dateFrom: string = '';
        let dateTo: string = '';
        if (this.dateToInputElements && this.dateFromInputElements) {
            dateFrom = this.dateFromInputElements.value;
            dateTo = this.dateToInputElements.value;
        }

        // Делаем запрос только когда обе даты заполнены
        if (dateFrom && dateTo) {
            this.filterParams.dateFrom = dateFrom;
            this.filterParams.dateTo = dateTo;
            this.getOperations().then();
        }
    }


    private async getOperations(): Promise<void>{
        let url: string = '';
        if (this.filterParams.period === 'today') {
            url = '/operations'
        } else {
            url = '/operations?period=' + this.filterParams.period;
            if (this.filterParams.period === 'interval') {
                url += '&dateFrom=' + this.filterParams.dateFrom + '&dateTo=' + this.filterParams.dateTo;
            }
        }

        const result: DefaultResponseType | OperationsResponseType[] = await HttpUtils.request(url);

        if (!result) {
            return alert('Возникла ошибка при запросе операций. Обратитесь в поддержку');
        }

        if ((result as DefaultResponseType).error) {
            return alert('Возникла ошибка при запросе операций. Обратитесь в поддержку');
        }

        this.operations = (result as OperationsResponseType[]);
        this.prepareChartData();
    }

    prepareChartData() {
        // Функция для генерации массива уникальных цветов
        const generateColors = (count: number) => {
            const colors = [];
            for (let i = 0; i < count; i++) {
                const hue = Math.round((i * (360 / count)) % 360);
                colors.push(`hsl(${hue}, 70%, 60%)`);
            }
            return colors;
        };

        // Функция для агрегации данных
        const aggregateByCategory = (ops: OperationsResponseType[]): ChartData<'pie'> => {
            const categoryMap: { [key: string]: number } = {};

            ops.forEach((op: OperationsResponseType) => {
                categoryMap[op.category] = (categoryMap[op.category] ?? 0) + op.amount;
            });

            const sortedEntries = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
            const labels = sortedEntries.map(entry => entry[0]);
            const data = sortedEntries.map(entry => entry[1]);

            return {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: generateColors(labels.length),
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            };
        };

        // Разделяем операции на доходы и расходы
        let incomeOps: OperationsResponseType[] = [];
        let expenseOps: OperationsResponseType[] = [];

        if (this.operations) {
            incomeOps = this.operations.filter(op => op.type === 'income');
            expenseOps = this.operations.filter(op => op.type === 'expense');
        }

        // Присваиваем данные свойствам объекта
        this.incomeData = aggregateByCategory(incomeOps);
        this.expenseData = aggregateByCategory(expenseOps);

        // Сразу вызываем отрисовку графиков
        this.initCharts();
    }

    initCharts() {
        // Уничтожаем старые графики, если они уже существуют
        // (чтобы при перерисовке не накладывались друг на друга на canvas)
        if (this.incomeChart) {
            this.incomeChart.destroy();
        }
        if (this.expenseChart) {
            this.expenseChart.destroy();
        }

        // Плагин для добавления отступа под легендой
        const legendSpacingPlugin = {
            id: 'legendSpacingPlugin',
            beforeInit(chart: Chart) {
                //  Проверяем, что легенда существует
                if (!chart.legend) {
                    return;
                }

                const originalFit = chart.legend.fit;
                chart.legend.fit = function fit() {
                    originalFit.bind(chart.legend)();
                    this.height += 40;
                }
            }
        };

        // Функция для определения размеров в зависимости от ширины экрана
        const getChartSize = () => {
            if (window.innerWidth < 576) {
                return {width: 337, height: 367};
            }
            return {width: 437, height: 467};
        };

        // Хранилище для функций resize
        const resizeHandlers = new WeakMap<Chart, () => void>();

        // Плагин для адаптивного изменения размера графиков
        const resizePlugin = {
            id: 'resizePlugin',
            afterInit(chart: Chart) {
                const updateSize = () => {
                    const size = getChartSize();
                    chart.resize(size.width, size.height);
                };

                updateSize();
                window.addEventListener('resize', updateSize);

                // Сохраняем в WeakMap
                resizeHandlers.set(chart, updateSize);
            },
            beforeDestroy(chart: Chart) {
                // Получаем и удаляем из WeakMap
                const handler = resizeHandlers.get(chart);
                if (handler) {
                    window.removeEventListener('resize', handler);
                    resizeHandlers.delete(chart);
                }
            }
        };

        // Общие настройки с заголовком
        const createOptions = (titleText: string): ChartOptions<'pie'> => ({
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        boxWidth: 35,
                        boxHeight: 10,
                        padding: 10,
                        font: {
                            family: "'roboto-medium', sans-serif",
                            size: 12,
                        },
                        color: '#000000',
                    }
                },
                title: {
                    display: true,
                    text: titleText,
                    font: {
                        family: "'roboto-medium', sans-serif",
                        size: 28
                    },
                    color: '#4c1d95',
                    padding: {
                        bottom: 20
                    }
                }
            }
        });

        // Создаём графики и сохраняем ссылки на них
        this.incomeChart = new Chart(document.getElementById('income-chart') as HTMLCanvasElement, {
            type: 'pie',
            data: this.incomeData as ChartData<'pie'>,
            options: createOptions('Доходы'),
            plugins: [legendSpacingPlugin, resizePlugin]
        });

        this.expenseChart = new Chart(document.getElementById('expense-chart') as HTMLCanvasElement, {
            type: 'pie',
            data: this.expenseData as ChartData<'pie'>,
            options: createOptions('Расходы'),
            plugins: [legendSpacingPlugin, resizePlugin]
        });
    }
}