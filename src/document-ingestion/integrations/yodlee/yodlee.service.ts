export interface YodleeConfig {
    apiKey: string;
    apiUrl: string;
    cobrandName: string;
    cobrandPassword: string;
}

export interface YodleeAccessToken {
    accessToken: string;
    tokenType: string;
    expiresIn: number;
}

export interface YodleeAccount {
    id: string;
    accountName: string;
    accountNumber: string;
    accountType: string;
    balance: number;
    availableBalance: number | null;
    currency: string;
    institutionName: string;
    institutionId: string;
}

export interface YodleeTransaction {
    id: string;
    accountId: string;
    amount: number;
    date: string;
    description: string;
    merchant: string | null;
    category: string;
    categoryId: string;
    pending: boolean;
    type: 'debit' | 'credit';
}

export interface YodleeInstitution {
    id: string;
    name: string;
    logo: string | null;
    primaryColor: string | null;
}

export interface YodleeLinkSession {
    sessionId: string;
    linkUrl: string;
    expiresAt: string;
}

export class YodleeApiError extends Error {
    constructor(
        public errorCode: string,
        public errorMessage: string,
        public referenceId: string | null
    ) {
        super(errorMessage);
        this.name = 'YodleeApiError';
    }
}

export class YodleeService {
    private readonly config: YodleeConfig;
    private accessToken: string | null = null;
    private tokenExpiresAt: Date | null = null;

    constructor(config: YodleeConfig) {
        this.config = config;
    }

    async authenticate(): Promise<YodleeAccessToken> {
        const response = await this.request('/v1/authentication/login', {
            cobrandName: this.config.cobrandName,
            cobrandPassword: this.config.cobrandPassword
        });

        this.accessToken = response.cobrandConversationCredentials.accessToken;
        this.tokenExpiresAt = new Date(Date.now() + (response.session.expiresIn * 1000));

        return {
            accessToken: this.accessToken!,
            tokenType: response.cobrandConversationCredentials.tokenType,
            expiresIn: response.session.expiresIn
        };
    }

    async createLinkSession(userId: string): Promise<YodleeLinkSession> {
        await this.ensureAuthenticated();

        const response = await this.request('/v1/link/login', {
            userId
        });

        return {
            sessionId: response.session.sessionId,
            linkUrl: response.session.linkUrl,
            expiresAt: response.session.expiresAt
        };
    }

    async getUserAccessToken(userSessionId: string): Promise<YodleeAccessToken> {
        const response = await this.request('/v1/authentication/user', {
            userSessionId
        });

        return {
            accessToken: response.user.accessTokens[0].accessToken,
            tokenType: response.user.accessTokens[0].tokenType,
            expiresIn: response.user.accessTokens[0].expiresIn
        };
    }

    async getAccounts(accessToken: string): Promise<YodleeAccount[]> {
        await this.ensureAuthenticated();

        const response = await this.request('/v1/accounts', null, accessToken);

        return response.account.map((acc: any) => ({
            id: acc.id,
            accountName: acc.accountName,
            accountNumber: acc.accountNumber || '',
            accountType: acc.accountType || 'depository',
            balance: acc.balance.amount || 0,
            availableBalance: acc.balance.availableBalance || null,
            currency: acc.balance.currency || 'USD',
            institutionName: acc.providerAccount?.institutionName || '',
            institutionId: acc.providerAccount?.institutionId || ''
        }));
    }

    async getTransactions(
        accessToken: string,
        accountId: string,
        startDate: string,
        endDate: string,
        options?: { skip?: number; top?: number }
    ): Promise<{ transactions: YodleeTransaction[]; totalCount: number }> {
        await this.ensureAuthenticated();

        const params = new URLSearchParams({
            accountId,
            fromDate: startDate,
            toDate: endDate
        });

        if (options?.skip) params.append('skip', options.skip.toString());
        if (options?.top) params.append('top', options.top.toString());

        const response = await this.request(`/v1/transactions?${params.toString()}`, null, accessToken);

        return {
            transactions: response.transaction.map((txn: any) => ({
                id: txn.id,
                accountId: txn.accountId,
                amount: Math.abs(txn.amount) || 0,
                date: txn.date,
                description: txn.description || '',
                merchant: txn.merchant || null,
                category: txn.category?.name || 'Uncategorized',
                categoryId: txn.category?.id || '',
                pending: txn.pendingTransaction || false,
                type: txn.amount < 0 ? 'credit' : 'debit'
            })),
            totalCount: response.transaction.length
        };
    }

    async getBalance(accessToken: string, accountId: string): Promise<YodleeAccount | null> {
        await this.ensureAuthenticated();

        const response = await this.request(`/v1/accounts/${accountId}`, null, accessToken);

        if (!response.account || response.account.length === 0) {
            return null;
        }

        const acc = response.account[0];
        return {
            id: acc.id,
            accountName: acc.accountName,
            accountNumber: acc.accountNumber || '',
            accountType: acc.accountType || 'depository',
            balance: acc.balance.amount || 0,
            availableBalance: acc.balance.availableBalance || null,
            currency: acc.balance.currency || 'USD',
            institutionName: acc.providerAccount?.institutionName || '',
            institutionId: acc.providerAccount?.institutionId || ''
        };
    }

    async getInstitutions(searchTerm: string): Promise<YodleeInstitution[]> {
        await this.ensureAuthenticated();

        const response = await this.request('/v1/institutions', {
            search: searchTerm,
            countryCode: 'US'
        });

        return response.institution.map((inst: any) => ({
            id: inst.id,
            name: inst.name,
            logo: inst.logo || null,
            primaryColor: inst.primaryColor || null
        }));
    }

    async unlinkAccount(accessToken: string, accountId: string): Promise<boolean> {
        await this.ensureAuthenticated();

        await this.request(`/v1/accounts/${accountId}`, null, accessToken, 'DELETE');
        return true;
    }

    async refreshAccountData(accessToken: string, accountId: string): Promise<void> {
        await this.ensureAuthenticated();
        await this.request(`/v1/accounts/${accountId}/refresh`, null, accessToken, 'POST');
    }

    private async ensureAuthenticated(): Promise<void> {
        if (!this.accessToken || !this.tokenExpiresAt || new Date() >= this.tokenExpiresAt) {
            await this.authenticate();
        }
    }

    private async request(
        endpoint: string,
        body: any,
        accessToken?: string,
        method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'POST'
    ): Promise<any> {
        const url = `${this.config.apiUrl}${endpoint}`;

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Api-Key': this.config.apiKey
        };

        if (accessToken) {
            headers['Authorization'] = `Bearer ${accessToken}`;
        }

        const options: RequestInit = {
            method,
            headers
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        const data = await response.json();

        if (!response.ok) {
            throw new YodleeApiError(
                (data as any).errorCode || 'API_ERROR',
                (data as any).errorMessage || 'An error occurred',
                (data as any).referenceId || null
            );
        }

        return data;
    }
}

export const createYodleeService = (config: YodleeConfig) => new YodleeService(config);
