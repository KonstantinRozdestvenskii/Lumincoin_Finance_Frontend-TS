import {CommonUtils} from "../../../utils/common-utils";
import {HttpUtils} from "../../../utils/http-utils";
import type {HashParamsType} from "../../../types/hash-params.type";
import type {DefaultResponseType} from "../../../types/default-response.type";

export class CategoriesExpenseDelete {
    constructor() {

        const urlParams: HashParamsType = CommonUtils.getHashParams();

        const id: number = Number(urlParams.id);

        if (!id) {
            window.location.hash = '#/categories/expense';
            return;
        }

        this.deleteCategory(id).then();

    }

    private async deleteCategory(id: number): Promise<void> {
        const result: DefaultResponseType = await HttpUtils.request('/categories/expense/' + id, 'DELETE', true);

        if (!result || (result && result.error)) {
            alert('Возникла ошибка при удалении категории. Обратитесь в поддержку');
            return;
        }
        window.location.hash = '#/categories/expense';
        return;
    }
}