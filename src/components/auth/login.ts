import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";
import type {DefaultResponseType} from "../../types/default-response.type";
import type {LoginResponseType} from "../../types/login-response.type";
import type {AuthInfoType} from "../../types/auth-info-type";
import type {LoginRequestBodyType} from "../../types/login-request-body.type";

export class Login {

    readonly emailElement: HTMLInputElement | null;
    readonly passwordElement: HTMLInputElement | null;
    readonly rememberMeElement: HTMLInputElement | null;
    readonly commonErrorElement: HTMLInputElement | null;

    constructor() {

        const authInfo: AuthInfoType | null = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
        if (authInfo && authInfo[AuthUtils.accessTokenKey]) {
            window.location.href = '/#'
        }


        this.emailElement = document.getElementById("email") as HTMLInputElement;
        this.passwordElement = document.getElementById("password") as HTMLInputElement;
        this.rememberMeElement = document.getElementById("remember-me") as HTMLInputElement;
        this.commonErrorElement = document.getElementById("common-error") as HTMLInputElement;

        const processButtonElement = document.getElementById('process-button');
        if (processButtonElement) {
            processButtonElement.addEventListener('click', this.login.bind(this));
        }

    }

    private validateForm(): boolean {

        let isValid = true;

        if (this.emailElement) {
            if (this.emailElement.value && this.emailElement.value.match(/^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/)) {
                this.emailElement.classList.remove('is-invalid');
            } else {
                this.emailElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.passwordElement) {
            if (this.passwordElement.value) {
                this.passwordElement.classList.remove('is-invalid');
            } else {
                this.passwordElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async login(): Promise<void> {

        if (this.commonErrorElement) {
            this.commonErrorElement.classList.add('d-none');
        }

        if (this.validateForm()) {
            // request

            if (this.emailElement && this.passwordElement && this.rememberMeElement) {
                const result: DefaultResponseType | LoginResponseType = await HttpUtils.request('/login', 'POST', false, {
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    rememberMe: this.rememberMeElement.checked
                })

                if (!result || (result && (result as DefaultResponseType).error) ||
                    (result && !(result as LoginResponseType).tokens) || (result && !(result as LoginResponseType).user)) {
                    if (this.commonErrorElement) {
                        this.commonErrorElement.classList.remove('d-none');
                    }
                    return;
                }

                AuthUtils.setAuthInfo((result as LoginResponseType).tokens.accessToken, (result as LoginResponseType).tokens.refreshToken, {
                    id: (result as LoginResponseType).user.id,
                    name: (result as LoginResponseType).user.name + ' ' + (result as LoginResponseType).user.lastName
                });
            }

            window.location.hash = '#/';
        }
    }
}