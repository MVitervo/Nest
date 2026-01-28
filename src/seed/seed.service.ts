import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { PokeResponse } from './interfaces/poke-response.interface';
import { PokemonService } from 'src/pokemon/pokemon.service';
import { CreatePokemonDto } from 'src/pokemon/dto/create-pokemon.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Pokemon } from 'src/pokemon/entities/pokemon.entity';
import { AxiosAdapter } from 'src/common/adapters/axios.adapter';

@Injectable()
export class SeedService {

  constructor(
    @InjectModel( Pokemon.name )
    private readonly pokemonModel: Model<Pokemon>,

    private readonly http: AxiosAdapter
  ){}

  
  async executeSeed() {

    await this.pokemonModel.deleteMany({});
    const data = await this.http.get<PokeResponse>('https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF43718/datos/2025-01-01/2025-01-31?token=ed63055a50b93526653927b21c80e4f28fdeca46b2448446cd5454d61f05a71a');
    const pokemonToInsert: {name: string, no: number}[] = [];
    
    data.bmx.series[0].datos.forEach(async ({fecha, dato}) => {
      const segment = fecha.split('/');
      const no: number = +segment[segment.length - 3];

      pokemonToInsert.push({name: dato, no});
      
    });

    this.pokemonModel.insertMany(pokemonToInsert)

    return 'Seed executed';
  }
}
