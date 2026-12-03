'use client';

import React, { createContext, useContext, useState } from 'react';
import createClient, { type Client } from 'openapi-fetch';
import type { Token } from '@computerwwwizards/dependency-injection';
import {
  createAssembler,
  POLICIES,
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { MockItemAclService, ServerMockItemAclService } from '../services/item-acl';
import type { ItemAclService } from '../services/item-acl';
import {
  MockItemDetailAclService,
  ServerMockItemDetailAclService,
} from '../services/item-detail-acl';
import type { ItemDetailAclService } from '../services/item-detail-acl';
import type { ApiPaths } from '../services/api-paths';
import { RestItemAclService } from '../services/rest-item-acl';
import { RestItemDetailAclService } from '../services/rest-item-detail-acl';

export type ServiceCondition = 'mock' | 'default';

type RuntimeCondition = 'client' | 'server';
type RegistrationModule = (assembler: Assembler) => void;
type RegistrationModuleFactory = (tokens: AppServiceTokens) => RegistrationModule;

export interface AppServiceTokens {
  httpClient: Token<Client<ApiPaths>>;
  itemService: Token<ItemAclService>;
  itemDetailService: Token<ItemDetailAclService>;
}

export interface AppIoc {
  assembler: Assembler;
  tokens: AppServiceTokens;
}

export const IocContext = createContext<AppIoc | null>(null);

function registerHttpClientModule(
  tokens: AppServiceTokens,
  apiBaseUrl: string,
): RegistrationModule {
  return (assembler) => {
    assembler.registerFn(tokens.httpClient, singleton(), () =>
      createClient<ApiPaths>({ baseUrl: apiBaseUrl }),
    );
  };
}

const registerMockServices: RegistrationModuleFactory = (tokens) => (assembler) => {
  assembler.registerFn(tokens.itemService, singleton(), () => new MockItemAclService());
  assembler.registerFn(tokens.itemDetailService, singleton(), () => new MockItemDetailAclService());
};

const registerServerFallbackServices: RegistrationModuleFactory = (tokens) => (assembler) => {
  assembler.registerFn(
    tokens.itemService,
    singleton(),
    () => new ServerMockItemAclService(),
  );
  assembler.registerFn(
    tokens.itemDetailService,
    singleton(),
    () => new ServerMockItemDetailAclService(),
  );
};

const registerDefaultServices: RegistrationModuleFactory = (tokens) => (assembler) => {
  assembler.registerFn(
    tokens.itemService,
    singleton({ inject: [tokens.httpClient] }),
    (httpClient) => new RestItemAclService(httpClient),
  );
  assembler.registerFn(
    tokens.itemDetailService,
    singleton({ inject: [tokens.httpClient] }),
    (httpClient) => new RestItemDetailAclService(httpClient),
  );
};

const serviceRegistrationImportMap = {
  mock: {
    client: registerMockServices,
    server: registerServerFallbackServices,
  },
  default: {
    client: registerDefaultServices,
    server: registerServerFallbackServices,
  },
} satisfies Record<
  ServiceCondition,
  Record<RuntimeCondition, RegistrationModuleFactory>
>;

function createAppIoc(
  condition: ServiceCondition,
  apiBaseUrl: string,
): AppIoc {
  const assembler = createAssembler();
  const tokens: AppServiceTokens = {
    httpClient: assembler.createToken<Client<ApiPaths>>('HttpClient'),
    itemService: assembler.createToken<ItemAclService>('ItemService'),
    itemDetailService: assembler.createToken<ItemDetailAclService>('ItemDetailService'),
  };
  const runtime: RuntimeCondition = typeof window === 'undefined' ? 'server' : 'client';

  assembler.use(registerHttpClientModule(tokens, apiBaseUrl));
  assembler.use(serviceRegistrationImportMap[condition][runtime](tokens));
  assembler.assertVerified(POLICIES.strict);

  return { assembler, tokens };
}

export interface IocProviderProps {
  children: React.ReactNode;
  condition?: ServiceCondition;
  apiBaseUrl?: string;
}

export function IocProvider({
  children,
  condition = 'default',
  apiBaseUrl = '',
}: IocProviderProps) {
  const [ioc] = useState(() => createAppIoc(condition, apiBaseUrl));

  return <IocContext value={ioc}>{children}</IocContext>;
}

export function useIoc(): AppIoc {
  const ioc = useContext(IocContext);
  if (!ioc) {
    throw new Error('useIoc must be used within an IocProvider');
  }
  return ioc;
}
