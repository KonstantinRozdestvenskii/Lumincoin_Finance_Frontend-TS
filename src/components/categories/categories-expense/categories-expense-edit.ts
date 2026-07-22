import {CommonUtils} from "../../../utils/common-utils";
import {HttpUtils} from "../../../utils/http-utils";
import type {HashParamsType} from "../../../types/hash-params.type";
import type {DefaultResponseType} from "../../../types/default-response.type";
import type {CategoriesResponseType} from "../../../types/categories-response.type";

export class CategoriesExpenseEdit {

    readonly nameInputElement: HTMLInputElement | null;
    private originalCategory: CategoriesResponseType | undefined;

    constructor() {
        this.nameInputElement = document.getElementById("name") as HTMLInputElement;

        const urlParams: HashParamsType = CommonUtils.getHashParams();

        const id: number = Number(urlParams.id);

        if (!id) {
            window.location.hash = '#/categories/expense';
            return;
        }

        const saveButtonElement: HTMLElement | null = document.getElementById("save");
        if (saveButtonElement) {
            saveButtonElement.addEventListener("click", this.saveIncomeCategory.bind(this));
        }

        const cancelButtonElement: HTMLElement | null = document.getElementById("cancel");
        if (cancelButtonElement) {
            cancelButtonElement.addEventListener("click", e => {
                e.preventDefault();
                window.location.hash = '#/categories/expense';
            });
        }

        this.getCategory(id).then();

    }

    private async getCategory(id: number): Promise<void> {
        const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/expense/' + id);

        if (!result && (result as DefaultResponseType).error) {
            return alert('Возникла ошибка при запросе категории. Обратитесь в поддержку');
        }

        if (this.nameInputElement) {
            this.nameInputElement.value = (result as CategoriesResponseType).title;
        }

        this.originalCategory = result as CategoriesResponseType;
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

    private async saveIncomeCategory(e: PointerEvent): Promise<void> {
        e.preventDefault();
        if (this.validateForm()) {

            if (this.originalCategory && this.nameInputElement) {
                if (this.originalCategory.title !== this.nameInputElement.value) {
                    const result = await HttpUtils.request('/categories/expense/' + this.originalCategory.id, 'PUT', true, {
                        title: this.nameInputElement.value,
                    });

                    if (!result || (result && result.error)) {
                        alert('Возникла ошибка при изменении категории. Обратитесь в поддержку');
                        return;
                    }
                }
            }
            window.location.hash = '#/categories/expense';
            return;
        }



    }
}