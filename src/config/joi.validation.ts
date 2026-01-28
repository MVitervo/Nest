import * as Joi from 'joi'

export const JoiValidationSchema = Joi.object({
    MONGODB: Joi.required(), // este campo es obligatorio
    PORT: Joi.number().default(3005), // de tipo numerico y por defecto 3005
    DEFAULT_LIMIT: Joi.number().default(6) // de tipo numerico y por defecto 6
})

