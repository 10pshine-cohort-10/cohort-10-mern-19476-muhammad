let accessToken = null;
let authEpoch = 0;

export const getAccessToken = () => accessToken;
export const getAuthEpoch = () => authEpoch;

export const setAccessToken = (token) => {
    authEpoch += 1;
    accessToken = token;
};

export const clearAccessToken = () => {
    authEpoch += 1;
    accessToken = null;
};