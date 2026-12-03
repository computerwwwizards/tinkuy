'use client';

import React, { createContext, useContext, useState } from 'react';
import {
  POLICIES,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { registerServiceModule } from '#service-registration';
import { registerHttpClientModule } from './service-registration/http-client';
import { apiBaseUrlToken, createAppAssembler } from './tokens';

export interface AppIoc {
  assembler: Assembler;
}

export const IocContext = createContext<AppIoc | null>(null);

function createAppIoc(apiBaseUrl: string): AppIoc {
  const assembler = createAppAssembler();
  assembler.registerValue(apiBaseUrlToken, apiBaseUrl);
  assembler.use(registerHttpClientModule);
  assembler.use(registerServiceModule);
  assembler.assertVerified(POLICIES.strict);

  return { assembler };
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
