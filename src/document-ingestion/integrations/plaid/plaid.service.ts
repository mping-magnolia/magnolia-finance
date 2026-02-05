export interface PlaidConfig {
    clientId: string;
    secret: string;
    environment: 'sandbox' | 'development' | 'production';
    products?: string[];
    countryCodes?: string[];
}

export interface PlaidLinkToken {
    linkToken: string;
    expiration: string;
    requestId: string;
}

export interface PlaidAccessToken {
    accessToken: string;
    itemId: string;
}

export interface PlaidAccount {
    accountId: string;
    name: string;
    officialName?: string;
    type: PlaidAccountType;
    subtype: string;
    mask?: string;
    balances: {
        available: number | null;
        current: number | null;
        limit: number | null;
        isoCurrencyCode: string;
    };
}

export type PlaidAccountType = 'depository' | 'credit' | 'loan' | 'investment' | 'other';

export interface PlaidTransaction {
    transactionId: string;
    accountId: string;
    amount: number;
    date: string;
    name: string;
    merchantName?: string;
    category?: string[];
    categoryId?: string;
    pending: boolean;
    paymentChannel: 'online' | 'in store' | 'other';
    location?: {
        address?: string;
        city?: string;
        region?: string;
        postalCode?: string;
        country?: string;
        lat?: number;
        lon?: number;
    };
}

export interface PlaidInstitution {
    institutionId: string;
    name: string;
    products: string[];
    countryCodes: string[];
    logo?: string;
    primaryColor?: string;
}

export class PlaidApiError extends Error {
    constructor(
        public errorType: string,
        public errorCode: string,
        public errorMessage: string,
        public displayMessage: string
    ) {
        super(errorMessage);
        this.name = 'PlaidApiError';
    }
}

export class PlaidService {
    private readonly config: PlaidConfig;
    private readonly baseUrl: string;

    constructor(config: PlaidConfig) {
        this.config = config;
        this.baseUrl = this.getBaseUrl();
    }

    private getBaseUrl(): string {
        const urls: Record<string, string> = {
            sandbox: 'https://sandbox.plaid.com',
            development: 'https://development.plaid.com',
            production: 'https://production.plaid.com'
        };
        return urls[this.config.environment] || urls.sandbox;
    }

    async createLinkToken(userId: string, clientName: string): Promise<PlaidLinkToken> {
        const response = await this.request('/link/token/create', {
            client_name: clientName,
            user: { client_user_id: userId },
            products: this.config.products || ['transactions'],
            country_codes: this.config.countryCodes || ['US'],
            language: 'en'
        });

        return {
            linkToken: response.link_token,
            expiration: response.expiration,
            requestId: response.request_id
        };
    }

    async exchangePublicToken(publicToken: string): Promise<PlaidAccessToken> {
        const response = await this.request('/item/public_token/exchange', {
            public_token: publicToken
        });

        return {
            accessToken: response.access_token,
            itemId: response.item_id
        };
    }

    async getAccounts(accessToken: string): Promise<PlaidAccount[]> {
        const response = await this.request('/accounts/get', {
            access_token: accessToken
        });

        return response.accounts.map((acc: any) => ({
            accountId: acc.account_id,
            name: acc.name,
            officialName: acc.official_name,
            type: acc.type,
            subtype: acc.subtype,
            mask: acc.mask,
            balances: {
                available: acc.balances.available,
                current: acc.balances.current,
                limit: acc.balances.limit,
                isoCurrencyCode: acc.balances.iso_currency_code
            }
        }));
    }

    async getTransactions(
        accessToken: string,
        startDate: string,
        endDate: string,
        options?: { count?: number; offset?: number }
    ): Promise<{ transactions: PlaidTransaction[]; totalTransactions: number }> {
        const response = await this.request('/transactions/get', {
            access_token: accessToken,
            start_date: startDate,
            end_date: endDate,
            options: {
                count: options?.count || 500,
                offset: options?.offset || 0
            }
        });

        return {
            transactions: response.transactions.map((txn: any) => ({
                transactionId: txn.transaction_id,
                accountId: txn.account_id,
                amount: txn.amount,
                date: txn.date,
                name: txn.name,
                merchantName: txn.merchant_name,
                category: txn.category,
                categoryId: txn.category_id,
                pending: txn.pending,
                paymentChannel: txn.payment_channel,
                location: txn.location
            })),
            totalTransactions: response.total_transactions
        };
    }

    async getBalance(accessToken: string): Promise<PlaidAccount[]> {
        const response = await this.request('/accounts/balance/get', {
            access_token: accessToken
        });

        return response.accounts.map((acc: any) => ({
            accountId: acc.account_id,
            name: acc.name,
            officialName: acc.official_name,
            type: acc.type,
            subtype: acc.subtype,
            mask: acc.mask,
            balances: {
                available: acc.balances.available,
                current: acc.balances.current,
                limit: acc.balances.limit,
                isoCurrencyCode: acc.balances.iso_currency_code
            }
        }));
    }

    async getInstitution(institutionId: string): Promise<PlaidInstitution> {
        const response = await this.request('/institutions/get_by_id', {
            institution_id: institutionId,
            country_codes: ['US']
        });

        const institution = response.institution;
        return {
            institutionId: institution.institution_id,
            name: institution.name,
            products: institution.products,
            countryCodes: institution.country_codes,
            logo: institution.logo,
            primaryColor: institution.primary_color
        };
    }

    async removeItem(accessToken: string): Promise<boolean> {
        await this.request('/item/remove', {
            access_token: accessToken
        });
        return true;
    }

    private async request(endpoint: string, body: any): Promise<any> {
        const url = `${this.baseUrl}${endpoint}`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                client_id: this.config.clientId,
                secret: this.config.secret,
                ...body
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new PlaidApiError(
                (data as any).error_type || 'API_ERROR',
                (data as any).error_code || 'UNKNOWN',
                (data as any).error_message || 'An error occurred',
                (data as any).display_message || 'An error occurred'
            );
        }

        return data;
    }
}

export const createPlaidService = (config: PlaidConfig) => new PlaidService(config);
