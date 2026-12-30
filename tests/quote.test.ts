import { SoroswapSDK } from '../src';
import { QuoteBelowMinimumError, QuoteRequest, QuoteResponse, SupportedAssetLists, SupportedNetworks, SupportedPlatforms, SupportedProtocols, TradeType } from '../src/types';

describe('SoroswapSDK - Quote Functions', () => {
  let sdk: SoroswapSDK;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Create SDK instance
    sdk = new SoroswapSDK({
      apiKey: 'sk_test_api_key_123'
    });
  });

  describe('constructor', () => {
    it('should use default baseUrl when not provided', () => {
      const defaultSdk = new SoroswapSDK({
        apiKey: 'sk_test_key'
      });
      
      expect(defaultSdk).toBeDefined();
    });

    it('should use custom baseUrl when provided', () => {
      const customSdk = new SoroswapSDK({
        apiKey: 'sk_test_key',
        baseUrl: 'http://localhost:3000'
      });
      
      expect(customSdk).toBeDefined();
    });
  });

  describe('quote with a minimum of the caller', () => {
    // A real swap of 24 December 2026: 383.81 EURC was worth 409.63 USDC, and the pool offered 388.35.
    const request: QuoteRequest = {
      assetIn: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
      assetOut: 'CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75',
      amount: 3838130228n,
      tradeType: TradeType.EXACT_IN,
      protocols: [SupportedProtocols.SOROSWAP],
      slippageBps: 50
    };
    const minAmountOut = 4075785794n;

    /** Answers the way the API does: the threshold is the offer less the slippage. */
    const offer = (amountOut: bigint) => {
      const post = jest.fn(async (_url: string, body: QuoteRequest) => ({
        amountOut: `${amountOut}`,
        otherAmountThreshold: `${(amountOut * BigInt(10_000 - (body.slippageBps ?? 50))) / 10_000n}`
      }));
      (sdk as any).httpClient.post = post;
      return post;
    };

    it('refuses a quote that is already bad', async () => {
      const post = offer(3883502212n);
      const error = await sdk.quote({ ...request, minAmountOut }).catch(e => e);
      expect(error).toBeInstanceOf(QuoteBelowMinimumError);
      expect(error).toMatchObject({ amountOut: 3883502212n, minAmountOut });
      expect(post).toHaveBeenCalledTimes(1);
    });

    it('tightens the slippage until the threshold reaches the minimum', async () => {
      const post = offer(4090000000n);
      const quote = await sdk.quote({ ...request, minAmountOut });
      expect(BigInt(quote.otherAmountThreshold)).toBeGreaterThanOrEqual(minAmountOut);
      expect(post.mock.calls.map(([, body]) => body.slippageBps)).toEqual([50, 34]);
    });

    it('asks once when the threshold is high enough', async () => {
      const post = offer(4200000000n);
      await sdk.quote({ ...request, minAmountOut });
      expect(post).toHaveBeenCalledTimes(1);
    });

    it('refuses when the price moved between the two requests', async () => {
      const post = offer(4090000000n);
      post.mockResolvedValueOnce({ amountOut: '4090000000', otherAmountThreshold: '4069550000' });
      post.mockResolvedValueOnce({ amountOut: '4080000000', otherAmountThreshold: '4066128000' });
      await expect(sdk.quote({ ...request, minAmountOut })).rejects.toBeInstanceOf(QuoteBelowMinimumError);
    });

    it('never sends the minimum, and changes nothing without one', async () => {
      const post = offer(4090000000n);
      await sdk.quote({ ...request, minAmountOut });
      await sdk.quote(request);
      for (const [, body] of post.mock.calls) expect(body).not.toHaveProperty('minAmountOut');
      expect(post.mock.calls[2]?.[1]).toEqual(request);
    });

    it('only knows EXACT_IN', async () => {
      const post = offer(4090000000n);
      await expect(sdk.quote({ ...request, tradeType: TradeType.EXACT_OUT, minAmountOut })).rejects.toThrow('EXACT_IN');
      expect(post).not.toHaveBeenCalled();
    });
  });

  describe('quote', () => {
    it('should get quote for swap', async () => {
      const mockQuoteRequest: QuoteRequest = {
        assetIn: 'CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA',
        assetOut: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
        amount: 10000000n,
        tradeType: 'EXACT_IN' as TradeType,
        protocols: ['soroswap', 'aqua'] as SupportedProtocols[]
      };

      const mockQuoteResponse: QuoteResponse = {
        assetIn: 'CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA',
        amountIn: "10000000",
        assetOut: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
        amountOut: 8559560,
        otherAmountThreshold: 8559560,
        priceImpactPct: "0.00",
        platform: SupportedPlatforms.AGGREGATOR,
        routePlan: [{
          protocol: SupportedProtocols.SOROSWAP,
          path: ['CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA', 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV'],
          percentage: "100.00"
        }],
        tradeType: TradeType.EXACT_IN,
        rawTrade: {
          amountIn: "10000000",
          amountOutMin: 8559560,
          distribution: [{
            protocol_id: SupportedProtocols.SOROSWAP,
            path: ['CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA', 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV'],
            parts: 10,
            is_exact_in: true,
            poolIds: ['pool_1', 'pool_2']
          }]
        }
      } as any;

      // Mock the HTTP client
      (sdk as any).httpClient.post = jest.fn().mockResolvedValue(mockQuoteResponse);

      const result = await sdk.quote(mockQuoteRequest, SupportedNetworks.MAINNET);

      expect(result).toEqual(mockQuoteResponse);
      expect((sdk as any).httpClient.post).toHaveBeenCalledWith(
        '/quote?network=mainnet',
        mockQuoteRequest
      );
    });

    it('should transform assetList enum to string array for API call', async () => {
      const mockQuoteRequest: QuoteRequest = {
        assetIn: 'CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA',
        assetOut: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
        amount: 10000000n,
        tradeType: 'EXACT_IN' as TradeType,
        protocols: ['soroswap'] as SupportedProtocols[],
        assetList: [SupportedAssetLists.SOROSWAP, SupportedAssetLists.AQUA]
      };

      const mockQuoteResponse: QuoteResponse = {
        assetIn: 'CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA',
        amountIn: "10000000",
        assetOut: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
        amountOut: 8559560,
        otherAmountThreshold: 8559560,
        priceImpactPct: "0.00",
        platform: SupportedPlatforms.AGGREGATOR,
        routePlan: [],
        tradeType: TradeType.EXACT_IN,
        rawTrade: {
          amountIn: "10000000",
          amountOutMin: 8559560,
          path: ['CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA', 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV']
        }
      } as any;

      // Mock the HTTP client
      (sdk as any).httpClient.post = jest.fn().mockResolvedValue(mockQuoteResponse);

      const result = await sdk.quote(mockQuoteRequest, SupportedNetworks.MAINNET);

      expect(result).toEqual(mockQuoteResponse);
      expect((sdk as any).httpClient.post).toHaveBeenCalledWith(
        '/quote?network=mainnet',
        {
          ...mockQuoteRequest,
          assetList: ['soroswap', 'aqua']
        }
      );
    });

    it('should handle mixed enum and string array for assetList', async () => {
      const mockQuoteRequest: QuoteRequest = {
        assetIn: 'CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA',
        assetOut: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
        amount: 10000000n,
        tradeType: 'EXACT_IN' as TradeType,
        protocols: ['soroswap'] as SupportedProtocols[],
        assetList: [SupportedAssetLists.SOROSWAP, 'custom_list']
      };

      const mockQuoteResponse: QuoteResponse = {
        assetIn: 'CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA',
        amountIn: "10000000",
        assetOut: 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV',
        amountOut: 8559560,
        otherAmountThreshold: 8559560,
        priceImpactPct: "0.00",
        platform: SupportedPlatforms.AGGREGATOR,
        routePlan: [],
        tradeType: TradeType.EXACT_IN,
        rawTrade: {
          amountIn: "10000000",
          amountOutMin: 8559560,
          path: ['CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA', 'CDTKPWPLOURQA2SGTKTUQOWRCBZEORB4BWBOMJ3D3ZTQQSGE5F6JBQLV']
        }
      } as any;

      // Mock the HTTP client
      (sdk as any).httpClient.post = jest.fn().mockResolvedValue(mockQuoteResponse);

      const result = await sdk.quote(mockQuoteRequest, SupportedNetworks.MAINNET);

      expect(result).toEqual(mockQuoteResponse);
      expect((sdk as any).httpClient.post).toHaveBeenCalledWith(
        '/quote?network=mainnet',
        {
          ...mockQuoteRequest,
          assetList: ['soroswap', 'custom_list']
        }
      );
    });
  });
});