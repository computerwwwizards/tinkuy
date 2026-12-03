import type {
  GetPokemonData,
  GetPokemonResponses,
  GetPokemonSpeciesData,
  GetPokemonSpeciesResponses,
  ListPokemonData,
  ListPokemonResponses,
} from './api/types.gen';

type JsonResponse<T> = {
  content: {
    'application/json': T;
  };
};

type ErrorResponse = {
  description?: string;
};

export interface ApiPaths {
  '/api/v2/pokemon.json': {
    get: {
      parameters: {
        query?: NonNullable<ListPokemonData['query']>;
      };
      responses: {
        200: JsonResponse<ListPokemonResponses[200]>;
      };
    };
  };
  '/api/v2/pokemon/{id}.json': {
    get: {
      parameters: {
        path: GetPokemonData['path'];
      };
      responses: {
        200: JsonResponse<GetPokemonResponses[200]>;
        404: ErrorResponse;
      };
    };
  };
  '/api/v2/pokemon-species/{id}.json': {
    get: {
      parameters: {
        path: GetPokemonSpeciesData['path'];
      };
      responses: {
        200: JsonResponse<GetPokemonSpeciesResponses[200]>;
        404: ErrorResponse;
      };
    };
  };
}
