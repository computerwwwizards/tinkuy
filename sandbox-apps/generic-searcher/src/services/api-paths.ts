import type {
  GetCreatureData,
  GetCreatureResponses,
  ListCreaturesData,
  ListCreaturesResponses,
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
  '/api/v2/creatures.json': {
    get: {
      parameters: {
        query?: NonNullable<ListCreaturesData['query']>;
      };
      responses: {
        200: JsonResponse<ListCreaturesResponses[200]>;
      };
    };
  };
  '/api/v2/creatures/{id}.json': {
    get: {
      parameters: {
        path: GetCreatureData['path'];
      };
      responses: {
        200: JsonResponse<GetCreatureResponses[200]>;
        404: ErrorResponse;
      };
    };
  };
}
