import {AuthUtils} from "../utils/auth-utils";

export type AuthInfoType = {
    [AuthUtils.accessTokenKey]?: string | null,
    [AuthUtils.refreshTokenKey]?: string | null,
    [AuthUtils.userInfoKey]?: string | null
}