import { Response } from 'express';
export declare class AuthController {
    vulnerableLoginEndpoint(body: {
        username: string;
        password: string;
    }, res: Response): Promise<Response<any, Record<string, any>>>;
    secureLoginEndpoint(body: {
        username: string;
        password: string;
    }, res: Response): Promise<Response<any, Record<string, any>>>;
}
export declare class UsersController {
    vulnerableGetUser(id: string, res: Response): Promise<Response<any, Record<string, any>>>;
    secureGetUser(id: string, res: Response): Promise<Response<any, Record<string, any>>>;
}
