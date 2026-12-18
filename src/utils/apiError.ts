export class apiError extends Error{

  public statusCode:number;
  public errors:any[] = [];
  public success:boolean;

    constructor(
        statusCode:number,
        message:string,
        error:any[] = []
    ){
      super(message)
    
       this.statusCode = statusCode;
       this.message = message;
       this.success = false
       this.errors = error

    }
}