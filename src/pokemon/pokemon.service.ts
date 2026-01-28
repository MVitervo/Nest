import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PokemonService {

  private defaultLimit;

  constructor(
    @InjectModel( Pokemon.name )
    private readonly pokemonModel: Model<Pokemon>,

    private readonly configService: ConfigService
  ){
    this.defaultLimit = this.configService.get<number>('defaultLimit') 
    console.log({defaultLimit: this.configService.get<number>('defaultLimit')})
  }

  async create(createPokemonDto: CreatePokemonDto) {
    // return 'This action adds a new pokemon';
    createPokemonDto.name = createPokemonDto.name.toLocaleLowerCase(); // solo pone todas las letras en minusculas

    try{
      const pokemon = await this.pokemonModel.create( createPokemonDto );
      return pokemon;
    }
    catch(error) {
      this.handleExceptions(error);
      /*
      if ( error.code === 11000 ) {
        throw new BadRequestException(`Pokemon already exists ${JSON.stringify(error.keyValue)}`);
      }
      console.log(error);
      throw new BadRequestException(`Cant't create Pokemon - check server logs`);
      */
    }
  }

  findAll(paginationDto: PaginationDto) {

    const {limit = this.defaultLimit ?? 0, offset = 0} = paginationDto;

    return this.pokemonModel.find().limit(limit).skip(offset)
    .sort({
      no: 1
    })
    .select('-__v')
  }

  async findOne(term: string) {

    let pokemon: Pokemon | null = null;

    // validacion para saber si es un numero
    if (!isNaN(+term)) {
      pokemon = await this.pokemonModel.findOne({no: term})
    }

    // MongoID
    // el isValidObjectId se usa para validar id propios de mongo
    if (isValidObjectId(term)) {
      pokemon = await this.pokemonModel.findById(term);
    }

    // Name
    if (!pokemon) {
      pokemon = await this.pokemonModel.findOne({name: term.toLowerCase().trim()});
    }

    // en caso de no encontrar ningun pokemon con las busquedas de arriba
    if (!pokemon) {
      throw new NotFoundException(`Not found pokemon with ${term}`);
    }

    return pokemon;
    
  }

  async update(term: string, updatePokemonDto: UpdatePokemonDto) {

    // la funcion ya revisa si existe en la base de datos el dato que se le envio
    // revisar si existe el registro
    const pokemon = await this.findOne(term);

    // si pasa de aqui quiere decir que si encontro un registro

    // como los datos son opcionales podemos revisar si esw que se recibio un name
    if (updatePokemonDto.name) {
      updatePokemonDto.name = updatePokemonDto.name.toLowerCase(); // se reasginar todo el name en minusculas
    }

    try{
      await pokemon.updateOne(updatePokemonDto, {new: true});
      return { ...pokemon.toJSON(), ...updatePokemonDto };
    }
    catch(error) {
      this.handleExceptions(error);
      /*
      if ( error.code === 11000 ) {
        throw new BadRequestException(`Pokemon already exists ${JSON.stringify(error.keyValue)}`);
      }
      console.log(error);
      throw new BadRequestException(`Cant't create Pokemon - check server logs`);
      */
    }
  }

  async remove(id: string) {
    // const pokemon = await this.findOne(id);
    // await pokemon.deleteOne();

    //return {id};
    // const result = this.pokemonModel.findByIdAndDelete(id);
    const {deletedCount} = await this.pokemonModel.deleteOne({_id: id});

    if (deletedCount === 0) {
      throw new BadRequestException(`Invalid register ${id}`)
    }

    return {id};
  }

  private handleExceptions (error: any) {
    if ( error.code === 11000 ) {
      throw new BadRequestException(`Pokemon already exists ${JSON.stringify(error.keyValue)}`);
    }
    console.log(error);
    throw new BadRequestException(`Cant't create Pokemon - check server logs`);
  }
}

