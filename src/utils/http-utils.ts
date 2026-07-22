import {AuthUtils} from "./auth-utils";
import config from "../config/config";
import type {AuthInfoType} from "../types/auth-info-type";

export class HttpUtils {
    static async request(url: string, method: string = 'GET', useAuth: boolean = true, body: any = null): Promise<any> {
        const params: any = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
        };

        let token: string | null = null;
        if (useAuth) {
            const AuthInfoToken: AuthInfoType | null = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey)
            if (AuthInfoToken)
            token = AuthInfoToken[AuthUtils.accessTokenKey]!;
            if (token) {
                params.headers['x-auth-token'] = token;
            }
        }

        if (body) {
            params.body = JSON.stringify(body);
        }

        const response: Response = await fetch(config.api + url, params);

        if (response.status < 200 || response.status >= 300) {
            if (useAuth && response.status === 401) {
                // 1 - токена нет
                if (!token) {
                    window.location.hash = '#/login';
                    return null
                } else {
                    // 2 - токен устарел/невалидный (надо обновить)
                    const updateTokenResult: boolean = await AuthUtils.updateRefreshToken();
                    if (updateTokenResult) {
                        // Запрос повторно
                        return this.request(url, method, useAuth, body);
                    } else {
                        window.location.hash = '#/login';
                        return null
                    }
                }

            }
            return null;
        }

        return response.json();
    }
}