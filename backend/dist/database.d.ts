import * as mysql from 'mysql2/promise';
export declare function initializeDatabase(): Promise<void>;
export declare function vulnerableLogin(username: string, password: string): Promise<any>;
export declare function secureLogin(username: string, password: string): Promise<any>;
export declare function vulnerableGetUserData(userId: string): Promise<mysql.QueryResult>;
export declare function secureGetUserData(userId: number): Promise<mysql.QueryResult>;
export declare function getPool(): mysql.Pool;
