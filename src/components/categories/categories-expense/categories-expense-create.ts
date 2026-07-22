import {HttpUtils} from "../../../utils/http-utils";
import type {DefaultResponseType} from "../../../types/default-response.type";
import type {CategoriesResponseType} from "../../../types/categories-response.type";

export class CategoriesExpenseCreate {

    readonly nameInputElement: HTMLInputElement | null;

    constructor() {
        this.nameInputElement = document.getElementById("name") as HTMLInputElement;
        const createButtonElement: HTMLElement | null = document.getElementById("create");
        if (createButtonElement) {
            createButtonElement.addEventListener("click", this.createCategory.bind(this));
        }

        const cancelButtonElement: HTMLElement | null = document.getElementById("cancel");
        if (cancelButtonElement) {
            cancelButtonElement.addEventListener("click", e => {
                e.preventDefault();
                return window.location.href = '#/categories/expense';
            });
        }


    }

    private validateForm(): boolean {
        let isValid = true;

        if (this.nameInputElement) {
            if (this.nameInputElement.value) {
                this.nameInputElement.classList.remove('is-invalid');
            } else {
                this.nameInputElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async createCategory(e: PointerEvent): Promise<void> {
        e.preventDefault();
        if (this.validateForm()) {
            let requestBody: any = {};
            if (this.nameInputElement) {
                requestBody = {
                    title: this.nameInputElement.value,
                }
            }

            const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/expense', 'POST', true, requestBody)

            if (!result || (result && (result as DefaultResponseType).error)) {
                alert('Возникла ошибка при запросе категорий. Обратитесь в поддержку');
                return;
            }

            window.location.hash = '#/categories/expense';
            return
        }
    }
}