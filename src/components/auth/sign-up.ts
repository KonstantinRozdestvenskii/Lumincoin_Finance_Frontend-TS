import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";
import type {DefaultResponseType} from "../../types/default-response.type";
import type {SignupResponseType} from "../../types/signup-response.type";
import type {AuthInfoType} from "../../types/auth-info-type";

export class SignUp {

    private nameElement: HTMLInputElement | null;
    private lastNameElement: HTMLInputElement | null;
    private emailElement: HTMLInputElement | null;
    private passwordElement: HTMLInputElement | null;
    private repeatPasswordElement: HTMLInputElement | null;
    private agreeElement: HTMLInputElement | null;
    private commonErrorElement: HTMLInputElement | null;

    constructor() {

        const authInfo: AuthInfoType | null = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
        if (authInfo && authInfo[AuthUtils.accessTokenKey]) {
            window.location.href = '/#'
        }

        this.nameElement = document.getElementById("name") as HTMLInputElement;
        this.lastNameElement = document.getElementById("lastName") as HTMLInputElement;
        this.emailElement = document.getElementById("email") as HTMLInputElement;
        this.passwordElement = document.getElementById("password") as HTMLInputElement;
        this.repeatPasswordElement = document.getElementById("repeatPassword") as HTMLInputElement;
        this.agreeElement = document.getElementById("agree") as HTMLInputElement;
        this.commonErrorElement = document.getElementById("common-error") as HTMLInputElement;

        const processButtonElement =  document.getElementById('process-button');
        if (processButtonElement) {
            processButtonElement.addEventListener('click', this.signUp.bind(this));
        }

    }

    private validateForm(): boolean {

        let isValid = true;

        if (this.nameElement) {
            if (this.nameElement.value) {
                this.nameElement.classList.remove('is-invalid');
            } else {
                this.nameElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.lastNameElement) {
            if (this.lastNameElement.value) {
                this.lastNameElement.classList.remove('is-invalid');
            } else {
                this.lastNameElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.emailElement) {
            if (this.emailElement.value && this.emailElement.value.match(/^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/)) {
                this.emailElement.classList.remove('is-invalid');
            } else {
                this.emailElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.passwordElement) {
            if (this.passwordElement.value && this.passwordElement.value.match(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{8,}$/)) {
                this.passwordElement.classList.remove('is-invalid');
            } else {
                this.passwordElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.repeatPasswordElement && this.passwordElement) {
            if (this.repeatPasswordElement.value && this.repeatPasswordElement.value === this.passwordElement.value) {
                this.repeatPasswordElement.classList.remove('is-invalid');
            } else {
                this.repeatPasswordElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        if (this.agreeElement) {
            if (this.agreeElement.checked) {
                this.agreeElement.classList.remove('is-invalid');
            } else {
                this.agreeElement.classList.add('is-invalid');
                isValid = false;
            }
        }

        return isValid;
    }

    private async signUp(): Promise<void> {

        if (this.commonErrorElement) {
            this.commonErrorElement.classList.add('d-none');
        }

        if (this.validateForm()) {
            // request

            let requestBody: any = {};
            if (this.nameElement && this.lastNameElement && this.emailElement
                && this.passwordElement && this.repeatPasswordElement) {
                requestBody = {
                    name: this.nameElement.value,
                    lastName: this.lastNameElement.value,
                    email: this.emailElement.value,
                    password: this.passwordElement.value,
                    passwordRepeat: this.repeatPasswordElement.value
                }
            }

            const result: DefaultResponseType | SignupResponseType = await HttpUtils.request('/signup', 'POST', false, requestBody)

            if (!result || (result && (result as DefaultResponseType).error) || (result && !(result as SignupResponseType).user)) {
                if (this.commonErrorElement) {
                    this.commonErrorElement.classList.remove('d-none');
                }
                return;
            }

            window.location.hash = '#/login';
        }
    }
}