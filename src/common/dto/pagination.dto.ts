import { IsOptional, IsPositive, Min } from "class-validator";

export class PaginationDto { 
    
    @IsOptional()
    @IsPositive()
    @Min(1) // se especifica que el valor minimo es 1
    // de esta forma no sera valido poner 0 como limite
    limit?: number;

    @IsOptional()
    @IsPositive()
    offset?: number;
}

