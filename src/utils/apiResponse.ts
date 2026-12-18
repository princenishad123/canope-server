export class apiResponse<T=any> {
    public statusCode:number;
    public data:T;
    public message:string;
    public success:boolean;

    constructor(
        statusCode:number,
        data:T,
        message:string,
    ){
        
        this.statusCode = statusCode;
        this.data = data;
        this.message = message;
        this.success = true
    }

    
}