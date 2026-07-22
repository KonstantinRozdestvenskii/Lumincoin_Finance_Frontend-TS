import config from "../config/config";
import type {HashParamsType} from "../types/hash-params.type";
import flatpickr from "flatpickr";
import 'flatpickr/dist/l10n/ru.js';

export class CommonUtils {
    public static getHashParams(): HashParamsType {
        const qs: string = window.location.hash.split('+').join(' ');

        let params: HashParamsType = {},
            tokens: RegExpExecArray | null,
            re: RegExp = /[?&]([^=]+)=([^&]*)/g;

        while (tokens = re.exec(qs)) {
            params[decodeURIComponent(tokens[1]!)] = decodeURIComponent(tokens[2]!);
        }

        return params;
    }

    public static getCategoryTypeHtml(type: string): string | null {
        let typeHtml: string | null = null;
        switch (type) {
            case config.categoryType.expense:
                typeHtml = '<span class="text-danger">Расход</span>';
                break;
            case config.categoryType.income:
                typeHtml = '<span class="text-success">Доход</span>';
                break;
            default:
                typeHtml = '';
                break;
        }

        return typeHtml;
    }

    static initCalendar() {
        flatpickr('.date-input', {
            locale: 'ru',           // Русский язык
            dateFormat: 'Y.m.d',    // Формат гггг.мм.дд
            allowInput: false,      // Только через календарь
            position: 'auto',       // Автоматическое позиционирование
            static: false           // Позиционируется относительно input
        });
    }
}