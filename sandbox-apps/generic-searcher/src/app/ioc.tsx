'use client';

import React, { createContext, useContext, useState } from 'react';
import createClient, { type Client } from 'openapi-fetch';
import type { Assembler } from '@computerwwwizards/dependency-injection/presets';
import {
  createAssembler,
  POLICIES,
  singleton,
} from '@computerwwwizards/dependency-injection/presets';
import type { ApiPaths } from '../services/api-paths';
import type { ItemAclService } from '../services/item-acl';
import type { ItemDetailAclService } from '../services/item-detail-acl';
import { registerServiceModule } from '#service-registration';
import type { AppServiceTokens, RegistrationModule } from './ioc-types';
export type { AppServiceTokens } from './ioc-types';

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

function createAppIoc(apiBaseUrl: string): AppIoc {
  const assembler = createAssembler();
  const tokens: AppServiceTokens = {
    httpClient: assembler.createToken<Client<ApiPaths>>('HttpClient'),
    itemService: assembler.createToken<ItemAclService>('ItemService'),
    itemDetailService: assembler.createToken<ItemDetailAclService>('ItemDetailService'),
  };
  assembler.use(registerHttpClientModule(tokens, apiBaseUrl));
  assembler.use(registerServiceModule(tokens));
  assembler.assertVerified(POLICIES.strict);

  return { assembler, tokens };
}

export interface IocProviderProps {
  children: React.ReactNode;
  apiBaseUrl?: string;
}

export function IocProvider({
  children,
  apiBaseUrl = '',
}: IocProviderProps) {
  const [ioc] = useState(() => createAppIoc(apiBaseUrl));

  return <IocContext value={ioc}>{children}</IocContext>;
}

export function useIoc(): AppIoc {
  const ioc = useContext(IocContext);
  if (!ioc) {
    throw new Error('useIoc must be used within an IocProvider');
  }
  return ioc;
}
