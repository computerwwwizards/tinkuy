// @vitest-environment jsdom

import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { MockItemAclService, INITIAL_MOCK_ITEMS } from '../services/item-acl';
import { MockItemDetailAclService, ServerMockItemDetailAclService, INITIAL_MOCK_ITEM_DETAILS } from '../services/item-detail-acl';
import { RestItemAclService } from '../services/rest-item-acl';
import { RestItemDetailAclService } from '../services/rest-item-detail-acl';
import type { ApiPaths } from '../services/api-paths';
import type { Client } from 'openapi-fetch';
import { IocProvider, useIoc } from './ioc';
import {
  httpClientToken,
  itemDetailServiceToken,
  itemServiceToken,
} from './tokens';
import { ItemSearchSection } from '../components/ItemSearchSection';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('MockItemAclService', () => {
  it('returns initial items list', async () => {
    const service = new MockItemAclService(INITIAL_MOCK_ITEMS, 0);
    const result = await service.getItems();
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items[0].name).toBe('Jarjacha');
  });

  it('filters items by name search query', async () => {
    const service = new MockItemAclService(INITIAL_MOCK_ITEMS, 0);
    const result = await service.getItems({ search: 'muqui' });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].name).toBe('Muqui');
  });

  it('filters items by number query', async () => {
    const service = new MockItemAclService(INITIAL_MOCK_ITEMS, 0);
    const result = await service.getItems({ search: '4' });
    expect(result.items.some((p) => p.name === 'Pishtaco')).toBe(true);
  });

  it('supports cursor based pagination', async () => {
    const service = new MockItemAclService(INITIAL_MOCK_ITEMS, 0);
    const page1 = await service.getItems({ limit: 2 });
    expect(page1.items).toHaveLength(2);
    expect(page1.nextCursor).toBe('4');

    const page2 = await service.getItems({ cursor: page1.nextCursor, limit: 2 });
    expect(page2.items[0].id).toBeGreaterThan(4);
  });
});

describe('MockItemDetailAclService', () => {
  it('returns item details by id', async () => {
    const service = new MockItemDetailAclService(INITIAL_MOCK_ITEM_DETAILS, 0);
    const item = await service.getItemById(1);
    expect(item).not.toBeNull();
    expect(item?.name).toBe('Jarjacha');
    expect(item?.formattedNumber).toBe('#001');
    expect(item?.category).toBe('Andean legend');
    expect(item?.description).toContain('two-headed llama-like creature');
  });

  it('returns null for non-existent item id', async () => {
    const service = new MockItemDetailAclService(INITIAL_MOCK_ITEM_DETAILS, 0);
    const item = await service.getItemById(9999);
    expect(item).toBeNull();
  });

  it('throws bailout error in ServerMockItemDetailAclService', async () => {
    const service = new ServerMockItemDetailAclService();
    await expect(service.getItemById(1)).rejects.toThrow('Bail out to client-side rendering');
  });
});

describe('RestItemAclService', () => {
  it('fetches items from openapi client and maps DTOs', async () => {
    const mockClient = {
      GET: vi.fn().mockImplementation((path: string) => {
        if (path === '/api/v2/creatures.json') {
          return Promise.resolve({
            data: {
              results: [
                {
                  id: 1,
                  name: 'Jarjacha',
                  category: 'Andean legend',
                  region: 'Andes',
                  emoji: '🦙',
                },
              ],
              count: 1,
              next: null,
              previous: null,
            },
          });
        }
        return Promise.resolve({ data: null });
      }),
    } as unknown as Client<ApiPaths>;

    const service = new RestItemAclService(mockClient);
    const result = await service.getItems();
    expect(result.items).toHaveLength(1);
    expect(result.items[0].name).toBe('Jarjacha');
    expect(result.items[0].category).toBe('Andean Legend');
    expect(result.items[0].region).toBe('Andes');
    expect(result.items[0].emoji).toBe('🦙');
  });
});

describe('RestItemDetailAclService', () => {
  it('fetches Peruvian creature details from the openapi client', async () => {
    const mockClient = {
      GET: vi.fn().mockImplementation((path: string) => {
        if (path === '/api/v2/creatures/{id}.json') {
          return Promise.resolve({
            data: {
              id: 25,
              name: 'Muqui',
              category: 'Andean mine spirit',
              region: 'Andean mines',
              emoji: '⛏️',
              description: 'A mischievous dwarf goblin inhabiting Andean mines.',
              traits: ['Mine-dweller', 'Guards mineral veins', 'Mischievous'],
            },
          });
        }
        return Promise.resolve({ data: null });
      }),
    } as unknown as Client<ApiPaths>;

    const service = new RestItemDetailAclService(mockClient);
    const item = await service.getItemById(25);
    expect(item).not.toBeNull();
    expect(item?.name).toBe('Muqui');
    expect(item?.formattedNumber).toBe('#025');
    expect(item?.category).toBe('Andean mine spirit');
    expect(item?.region).toBe('Andean mines');
    expect(item?.description).toContain('Andean mines');
  });
});

describe('IocProvider and useIoc hook', () => {
  function TestConsumer() {
    const { assembler } = useIoc();
    const httpClient = assembler.get(httpClientToken);
    const itemService = assembler.get(itemServiceToken);
    const itemDetailService = assembler.get(itemDetailServiceToken);
    return (
      <div data-testid="resolved">
        {httpClient && itemService && itemDetailService ? (
          <>
            <span>Services Resolved</span>
            <span data-testid="item-service">{itemService.constructor.name}</span>
            <span data-testid="item-detail-service">{itemDetailService.constructor.name}</span>
          </>
        ) : 'Missing Service'}
      </div>
    );
  }

  it('resolves mock services selected by the package import condition', () => {
    render(
      <IocProvider>
        <TestConsumer />
      </IocProvider>
    );

    expect(screen.getByTestId('resolved').textContent).toBe(
      'Services ResolvedMockItemAclServiceMockItemDetailAclService',
    );
    expect(screen.getByTestId('item-service').textContent).toBe('MockItemAclService');
    expect(screen.getByTestId('item-detail-service').textContent).toBe(
      'MockItemDetailAclService',
    );
  });

  it('throws error when used outside IocProvider', () => {
    const suppressConsole = () => {};
    const spy = vi.spyOn(console, 'error').mockImplementation(suppressConsole);

    expect(() => render(<TestConsumer />)).toThrow('useIoc must be used within an IocProvider');

    spy.mockRestore();
  });
});

describe('ItemSearchSection', () => {
  it('shows a network error fallback and retries the failed request', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const getItems = vi
      .spyOn(MockItemAclService.prototype, 'getItems')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue({
        items: INITIAL_MOCK_ITEMS,
        nextCursor: undefined,
      });

    await act(async () => {
      render(
        <IocProvider>
          <ItemSearchSection />
        </IocProvider>
      );
    });

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('Check your connection and try again.');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    });

    expect(getItems).toHaveBeenCalledTimes(2);
    expect(await screen.findByText('Jarjacha')).toBeDefined();
  });

  it('renders search input and initial items via Suspense + use(promise)', async () => {
    await act(async () => {
      render(
        <IocProvider>
          <ItemSearchSection />
        </IocProvider>
      );
    });

    expect(screen.getByPlaceholderText('Search')).toBeDefined();
    expect(await screen.findByText('Jarjacha')).toBeDefined();
  });

  it('filters results when search input changes', async () => {
    vi.useFakeTimers();

    await act(async () => {
      render(
        <IocProvider>
          <ItemSearchSection />
        </IocProvider>
      );
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    const input = screen.getByPlaceholderText('Search');
    expect(screen.getByText('Jarjacha')).toBeDefined();

    await act(async () => {
      fireEvent.change(input, { target: { value: 'Pishtaco' } });
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(screen.getByText('Pishtaco')).toBeDefined();
    expect(screen.queryByText('Jarjacha')).toBeNull();

    vi.useRealTimers();
  });
});
