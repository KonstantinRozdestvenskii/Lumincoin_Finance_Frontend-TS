import {CommonUtils} from "../../utils/common-utils";
import {HttpUtils} from "../../utils/http-utils";
import type {HashParamsType} from "../../types/hash-params.type";
import type {DefaultResponseType} from "../../types/default-response.type";

export class OperationsDelete {
    constructor() {

        const urlParams: HashParamsType = CommonUtils.getHashParams();

        const id: number = Number(urlParams.id);

        if (!id) {
            window.location.hash = '#/operations';
            return;
        }

        this.deleteOperations(id).then();

    }

    async deleteOperations(id: number) {
        const result: DefaultResponseType = await HttpUtils.request('/operations/' + id, 'DELETE', true);

        if (!result || (result && result.error)) {
            return alert('Возникла ошибка при удалении операции. Обратитесь в поддержку');
        }

        return window.location.hash = '#/operations';
    }
}