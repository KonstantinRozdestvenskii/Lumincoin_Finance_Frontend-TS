import {HttpUtils} from "../../../utils/http-utils";
import type {DefaultResponseType} from "../../../types/default-response.type";
import type {CategoriesResponseType} from "../../../types/categories-response.type";

export class CategoriesIncomeCreate {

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
                return window.location.href = '#/categories/income';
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

            let requestBody: {title: string} | null = null;
            if (this.nameInputElement) {
                requestBody = {
                    title: this.nameInputElement.value,
                }
            }

            if (this.nameInputElement) {
                const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/income', 'POST', true, {
                    title: this.nameInputElement.value,
                })

                if (!result || (result && (result as DefaultResponseType).error)) {
                    alert('Возникла ошибка при запросе категорий. Обратитесь в поддержку');
                    return;
                }
            }

            window.location.hash = '#/categories/income';
            return;
        }
    }
}