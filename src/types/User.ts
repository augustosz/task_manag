export interface User{
    id?:number;
    nombre:string;
    email:string;
    password:string;
    created_at?:Date;
}

export interface UserLogin{
    email: string;
    password: string;
}

export interface UserResponse{
    id:number;
    nombre:string;
    email:string;
    created_at:Date;
}