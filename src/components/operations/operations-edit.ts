import {CommonUtils} from "../../utils/common-utils";
import {HttpUtils} from "../../utils/http-utils";
import config from "../../config/config";
import type {CategoriesResponseType} from "../../types/categories-response.type";
import type {OperationsResponseType} from "../../types/operations-response.type";
import type {DefaultResponseType} from "../../types/default-response.type";

export class OperationsEdit {

    private typeSelectElement: HTMLSelectElement | null;
    private categorySelectElement: HTMLSelectElement | null;
    private amountInputElement: HTMLInputElement | null;
    private dateInputElement: HTMLInputElement | null;
    private commentInputElement: HTMLInputElement | null;
    private originalOperation: OperationsResponseType | null = null;
    private categories: CategoriesResponseType[] | null = null;

    constructor() {

        this.typeSelectElement = document.getElementById("type") as HTMLSelectElement;
        this.categorySelectElement = document.getElementById('category') as HTMLSelectElement;
        this.amountInputElement = document.getElementById('amount') as HTMLInputElement;
        this.dateInputElement = document.getElementById('date') as HTMLInputElement;
        this.commentInputElement = document.getElementById('comment') as HTMLInputElement;

        const id: number = Number(CommonUtils.getHashParams().id);

        if (!id) {
            window.location.hash = '#/operations';
        }


        const saveButtonElement: HTMLElement | null = document.getElementById('create');
        if (saveButtonElement) {
            saveButtonElement.addEventListener("click", e => {
                e.preventDefault();
                this.editOperation().then();
            });
        }

        const cancelButtonElement: HTMLElement | null = document.getElementById('cancel');
        if (cancelButtonElement) {
            cancelButtonElement.addEventListener("click", e => {
                e.preventDefault();
                window.location.hash = '#/operations';
            });
        }


        CommonUtils.initCalendar();

        this.getOperation(id).then();
    }

    private async getOperation(id: number): Promise<void> {
        const result: DefaultResponseType | OperationsResponseType = await HttpUtils.request('/operations/' + id);

        if (!result || (result && (result as DefaultResponseType).error)) {
            alert('Возникла ошибка при запросе операции. Обратитесь в поддержку');
            return;
        }

        this.originalOperation = (result as OperationsResponseType);
        this.getCategories(this.originalOperation.type).then();

    }

    private async getCategories(target: string): Promise<void> {
        let url: string | null = null;
        switch (target) {
            case config.categoryType.income:
                url = '/categories/income';
                break;
            case config.categoryType.expense:
                url = '/categories/expense';
                break;
            default:
                break;
        }

        if (url) {
            const result: DefaultResponseType | CategoriesResponseType[] = await HttpUtils.request(url);

            if (!result || (result && (result as DefaultResponseType).error)) {
                alert('Возникла ошибка при запросе категорий. Обратитесь в поддержку');
                return;
            }

            this.categories = (result as CategoriesResponseType[]);
            this.showForm(target);
        }
    }

    private showForm(target: string): void {

        if (!this.originalOperation) return;

        if (this.typeSelectElement) {
            switch (target) {
                case config.categoryType.income:
                    this.typeSelectElement.value = config.categoryType.income;
                    break;
                case config.categoryType.expense:
                    this.typeSelectElement.value = config.categoryType.expense;
                    break;
                default:
                    break;
            }
        }

        if (this.typeSelectElement) {
            this.typeSelectElement.disabled = true;
            if (this.categorySelectElement) {
                while (this.categorySelectElement.firstChild) {
                    this.categorySelectElement.removeChild(this.categorySelectElement.firstChild);
                }
            }
        }

        if (this.categories && this.categorySelectElement)
        for (const category of this.categories) {
            const option = document.createElement("option");
            option.innerText = category.title;
            option.value = category.id.toString();
            if (category.title === this.originalOperation.category) {
                option.selected = true;
            }
            this.categorySelectElement.appendChild(option);
        }

        if (this.amountInputElement) {
            this.amountInputElement.value = this.originalOperation.amount.toString();
        }
        if (this.dateInputElement) {
            this.dateInputElement.value = this.originalOperation.date;
        }
        if (this.commentInputElement) {
            this.commentInputElement.value = this.originalOperation.comment;
        }

    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.amountInputElement) {
            if (this.amountInputElement.value) {
                this.amountInputElement.classList.remove('is-invalid');
            } else {
                this.amountInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.dateInputElement) {
            if (this.dateInputElement.value) {
                this.dateInputElement.classList.remove('is-invalid');
            } else {
                this.dateInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.commentInputElement) {
            if (this.commentInputElement.value) {
                this.commentInputElement.classList.remove('is-invalid');
            } else {
                this.commentInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async editOperation(): Promise<void> {
        if (!this.originalOperation) return;

        let requestBody: any = {};
        if (this.typeSelectElement && this.amountInputElement && this.dateInputElement &&
            this.commentInputElement && this.categorySelectElement) {
            requestBody = {
                type: this.typeSelectElement.value,
                amount: this.amountInputElement.value,
                date: this.dateInputElement.value,
                comment: this.commentInputElement.value,
                category_id: Number(this.categorySelectElement.value)
            };
        }

        if (this.validateForm()) {

            const result: DefaultResponseType | OperationsResponseType = await HttpUtils.request('/operations/' + this.originalOperation.id, 'PUT', true, requestBody)

            if (!result || (result && (result as DefaultResponseType).error)) {
                return alert('Возникла ошибка при запросе категорий. Обратитесь в поддержку');
            }
            window.location.hash = '#/operations';
        }
    }


}