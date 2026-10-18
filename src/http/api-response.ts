export interface ApiSuccess<T> {
    success: true;
    data: T;
}

export interface ApiFailure {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
}

export const apiSuccess = <T>(data: T): ApiSuccess<T> => ({ success: true, data });
